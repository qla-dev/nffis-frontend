"""Real local History legends, language changes, errors and mobile layout."""
import json, re, subprocess
from pathlib import Path
from playwright.sync_api import sync_playwright

OUT=Path(__file__).resolve().parent
ROOT=OUT.parents[2]
bootstrap=r'''<?php
require 'vendor/autoload.php'; $app=require 'bootstrap/app.php';
$app->loadEnvironmentFrom('.env.pdrdev');
$app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();
if (!app()->environment('pdrdev')) throw new RuntimeException('Development environment required');
echo json_encode(['password'=>env('PDR_DEV_PASSWORD')]);
'''
credentials=json.loads(subprocess.check_output([r'C:\xampp\php\php.exe'],input=bootstrap.encode(),cwd=ROOT/'nffis-backend'))
result={'checks':[],'errors':[]}
with sync_playwright() as p:
    browser=p.chromium.launch(headless=True)
    page=browser.new_page(viewport={'width':1440,'height':1050})
    page.on('pageerror',lambda error:result['errors'].append(str(error)))
    page.goto('http://127.0.0.1:3000/#/pdr/history')
    page.locator('#session-username').fill('pdr.admin')
    page.locator('#session-password').fill(credentials['password'])
    with page.expect_response('**/api/login') as response: page.locator('#session-password').press('Enter')
    assert response.value.status==200
    page.wait_for_function("() => !document.querySelector('#session-username')")
    page.evaluate("() => {location.hash='/pdr/history';dispatchEvent(new HashChangeEvent('hashchange'))}")
    page.get_by_test_id('pdr-history').wait_for(timeout=60000)
    labels=['地図の凡例','Legenda karte','Map legend']
    catalogue=page.evaluate("async()=> (await fetch('/api/time-series?days=365',{headers:{Accept:'application/json'}})).json()")
    assert catalogue['meta']['environment']=='pdrdev'
    layers=catalogue['data']
    result['latest_vegetation']={layer['key']:layer['dates'][-1] for layer in layers if layer['group']=='vegetation' and layer['dates']}
    def select(key):
        index=next(i for i,l in enumerate(layers) if l['key']==key)
        page.locator('[data-testid=pdr-history] aside button').nth(index).click()
        page.get_by_test_id('history-map-legend').wait_for()
        page.wait_for_function("()=>document.querySelector('[data-testid=pdr-history] [aria-busy]')?.getAttribute('aria-busy')==='false'",timeout=90000)
    for language in ['bs','en','ja']:
        for _ in range(3):
            if page.evaluate("localStorage.getItem('nffis.language')")==language: break
            page.get_by_role('button',name=re.compile(r': (EN|BS|JA)$')).click()
        assert page.locator('html').get_attribute('lang')==language
        for key in ['ndvi','ndii','vegetation-dryness','fwi','angstrom','gfdi','kbdi']:
            select(key)
            legend=page.get_by_test_id('history-map-legend')
            assert labels[['ja','bs','en'].index(language)] in legend.inner_text()
            assert page.get_by_test_id('history-legend-gradient').count()==1
            assert page.locator('.leaflet-image-layer').count()==1
            if key=='vegetation-dryness':
                age=result['latest_vegetation'][key].get('quality',{}).get('fallback_age_days')
                if age:
                    template={'bs':'Starost snimaka za popunu praznina: {newest}–{oldest} dana.', 'en':'Gap-fill imagery age: {newest}–{oldest} days.', 'ja':'欠損補完に使った画像の経過日数：{newest}～{oldest}日。'}[language]
                    expected_age=template.format(**age)
                    page.get_by_text(expected_age,exact=True).scroll_into_view_if_needed()
                    page.screenshot(path=str(OUT/f'gap-fill-{language}.png'),full_page=True)
                    result['checks'].append(f'{language}: real gap-fill age {age} visible')
                legend.scroll_into_view_if_needed()
                box=legend.bounding_box()
                mapbox=page.locator('.leaflet-container').bounding_box()
                assert box['x']>=mapbox['x'] and box['x']+box['width']<=mapbox['x']+mapbox['width']+1
                page.screenshot(path=str(OUT/f'legend-{language}-desktop.png'),full_page=True)
            result['checks'].append(f'{language}: {key} real raster and legend')
        # Simulated storage failure uses the real UI error handling, not data writes.
        page.route('**/api/time-series/ndvi/*/raster',lambda route:route.fulfill(status=404,json={'message':'Not Found'}))
        page.reload()
        page.get_by_test_id('pdr-history').wait_for(timeout=60000)
        select_index=next(i for i,l in enumerate(layers) if l['key']=='ndvi')
        page.locator('[data-testid=pdr-history] aside button').nth(select_index).click()
        page.locator('[role=alert]').wait_for(timeout=30000)
        expected_error={'bs':('Raster datoteka nedostaje', 'Raster nije moguće prikazati'), 'en':('The raster file is missing', 'Unable to display this raster'), 'ja':('このバックエンドにラスターファイルがありません', 'ラスターを表示できません')}[language]
        actual_error=page.locator('[role=alert]').inner_text()
        assert any(message in actual_error for message in expected_error), (language, actual_error)
        assert page.get_by_test_id('history-map-legend').count()==0
        result['checks'].append(f'{language}: missing-raster error localized and legend hidden')
        page.unroute('**/api/time-series/ndvi/*/raster')
        select('vegetation-dryness')
        page.set_viewport_size({'width':390,'height':844})
        legend=page.get_by_test_id('history-map-legend')
        legend.scroll_into_view_if_needed()
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
        assert legend.evaluate('(el)=>el.scrollWidth<=el.clientWidth')
        page.screenshot(path=str(OUT/f'legend-{language}-mobile.png'),full_page=True)
        result['checks'].append(f'{language}: mobile legend fits viewport')
        page.set_viewport_size({'width':1440,'height':1050})
        failed_run={'id':1,'source':'vegetation:bih','status':'failed','started_at':'2026-11-10T04:00:00Z','finished_at':'2026-11-10T04:01:00Z','duration_ms':60000,'records_fetched':0,'records_stored':0,'summary':None,'error':'vegetation_coverage_regression: Vegetation coverage fell from 75% to 66%; keeping previous raster'}
        page.route('**/api/data-sync-runs*',lambda route:route.fulfill(json={'sources':[],'data':[failed_run]}))
        page.evaluate("()=>{location.hash='/pdr/sync';dispatchEvent(new HashChangeEvent('hashchange'))}")
        expected_guard={'bs':'Nova obrada satelitskih snimaka izgubila je previše valjane pokrivenosti. Prethodni raster je sačuvan.', 'en':'New satellite processing lost too much valid coverage. The previous raster was retained.', 'ja':'新しい衛星処理で有効なデータの範囲が大幅に減少したため、以前のラスターを保持しました。'}[language]
        page.get_by_text(expected_guard,exact=True).wait_for()
        assert 'vegetation_coverage_regression' not in page.get_by_test_id('pdr-sync').inner_text()
        page.screenshot(path=str(OUT/f'coverage-guard-{language}.png'),full_page=True)
        page.unroute('**/api/data-sync-runs*')
        result['checks'].append(f'{language}: simulated coverage rejection explains retention without technical traceback')
        page.evaluate("()=>{location.hash='/pdr/history';dispatchEvent(new HashChangeEvent('hashchange'))}")
        page.get_by_test_id('pdr-history').wait_for(timeout=60000)
    page.reload()
    page.get_by_test_id('pdr-history').wait_for(timeout=60000)
    assert page.locator('html').get_attribute('lang')=='ja'
    result['checks'].append('Japanese language persisted after reload')
    browser.close()
(OUT/'legend-live-result.json').write_text(json.dumps(result,ensure_ascii=False,indent=2),encoding='utf-8')
assert not result['errors'],result['errors']
print(json.dumps(result,ensure_ascii=False,indent=2))

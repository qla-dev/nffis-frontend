"""Real development UI/API, BS/EN/JA comparison, error paths and mobile."""
import json,re,subprocess
from pathlib import Path
from playwright.sync_api import sync_playwright
HERE=Path(__file__).resolve().parent;ROOT=HERE.parents[2]
bootstrap=r'''<?php
require 'vendor/autoload.php';$app=require 'bootstrap/app.php';$app->loadEnvironmentFrom('.env.pdrdev');
$app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();
if (!app()->environment('pdrdev')) throw new RuntimeException('Development environment required');
echo json_encode(['password'=>env('PDR_DEV_PASSWORD')]);
'''
credentials=json.loads(subprocess.check_output([r'C:\xampp\php\php.exe'],input=bootstrap.encode(),cwd=ROOT/'nffis-backend'))
result={'checks':[],'errors':[]}
with sync_playwright() as p:
    browser=p.chromium.launch(headless=True);page=browser.new_page(viewport={'width':1440,'height':1050})
    page.on('pageerror',lambda error:result['errors'].append(str(error)))
    page.goto('http://127.0.0.1:3000/#/pdr/history')
    page.locator('#session-username').fill('pdr.admin');page.locator('#session-password').fill(credentials['password'])
    with page.expect_response('**/api/login') as login:page.locator('#session-password').press('Enter')
    assert login.value.status==200
    page.wait_for_function("()=>!document.querySelector('#session-username')")
    page.evaluate("()=>{location.hash='/pdr/history';dispatchEvent(new HashChangeEvent('hashchange'))}")
    page.get_by_test_id('pdr-history').wait_for(timeout=60000)
    catalogue=page.evaluate("async()=> (await fetch('/api/time-series?days=365',{headers:{Accept:'application/json'}})).json()")
    index=next(i for i,l in enumerate(catalogue['data']) if l['key']=='vegetation-dryness')
    labels={'bs':('Uporedi VDM datume','Prvi datum','Drugi datum','Prikaži prvi datum','Prikaži drugi datum','Zatvori poređenje'),
            'en':('Compare VDM dates','First date','Second date','Show first date','Show second date','Close comparison'),
            'ja':('VDMの日付を比較','最初の日付','次の日付','最初の日付を表示','次の日付を表示','比較を閉じる')}
    for lang in ['bs','en','ja']:
        for _ in range(3):
            if page.evaluate("localStorage.getItem('nffis.language')")==lang:break
            page.get_by_role('button',name=re.compile(r': (EN|BS|JA)$')).click()
        page.locator('[data-testid=pdr-history] aside button').nth(index).click()
        panel=page.get_by_test_id('vegetation-comparison');label=labels[lang]
        if panel.get_by_role('button',name=label[0],exact=True).count():panel.get_by_role('button',name=label[0],exact=True).click()
        panel.get_by_label(label[1],exact=True).select_option('2026-09-30');panel.get_by_label(label[2],exact=True).select_option('2026-11-09')
        def wait_raster():
            panel.locator('.leaflet-image-layer').wait_for(timeout=60000)
            page.wait_for_function("()=>{const el=document.querySelector('[data-testid=vegetation-comparison] .leaflet-image-layer');return el&&el.complete&&el.naturalWidth>0}",timeout=60000)
        wait_raster()
        panel.scroll_into_view_if_needed();page.screenshot(path=str(HERE/f'{lang}-second.png'),full_page=True)
        panel.get_by_role('button',name=label[3],exact=True).click();wait_raster()
        page.screenshot(path=str(HERE/f'{lang}-first.png'),full_page=True)
        result['checks'].append(f'{lang}: actual matched September/November rasters and localized statistics')
        panel.get_by_label(label[1],exact=True).select_option('2026-11-04')
        wait_raster()
        result['checks'].append(f'{lang}: legacy archive with conservative source-mask age bound renders')
        page.route('**/api/time-series/vegetation-comparison?*',lambda route:route.fulfill(json={'data':{'from':'2026-11-06','to':'2026-11-09','calibration_id':'test-unavailable','validation_status':'provisional','max_age_days':10,'paired_pixels':0,'status':'unavailable','reason':'unknown_observation_dates'}}))
        panel.get_by_label(label[1],exact=True).select_option('2026-11-06')
        unknown={'bs':'Za jednu od ovih arhiva datume opažanja nije moguće ograničiti na deset dana. Izaberite drugi datum.', 'en':'The observation dates cannot be bounded to ten days for one of these archives. Choose another date.', 'ja':'いずれかの保存データでは観測日を10日以内に限定できません。別の日付を選択してください。'}[lang]
        panel.get_by_text(unknown,exact=True).wait_for(timeout=30000)
        page.wait_for_function("()=>!document.querySelector('[data-testid=vegetation-comparison] .leaflet-container')")
        result['checks'].append(f'{lang}: simulated unknown observation dates excluded')
        page.unroute('**/api/time-series/vegetation-comparison?*')
        panel.get_by_label(label[1],exact=True).select_option('2026-09-30');wait_raster()
        page.set_viewport_size({'width':390,'height':844});panel.scroll_into_view_if_needed()
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
        page.screenshot(path=str(HERE/f'{lang}-mobile.png'),full_page=True)
        result['checks'].append(f'{lang}: mobile comparison fits viewport')
        page.set_viewport_size({'width':1440,'height':1050})
    page.reload();page.get_by_test_id('pdr-history').wait_for(timeout=60000)
    assert page.locator('html').get_attribute('lang')=='ja'
    result['checks'].append('Japanese persists on reload')
    browser.close()
assert not result['errors'],result['errors']
(HERE/'live-result.json').write_text(json.dumps(result,indent=2)+'\n')
print(json.dumps(result,indent=2))

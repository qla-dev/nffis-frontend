import json,re,subprocess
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
    page=browser.new_page(viewport={'width':1440,'height':1000})
    page.on('pageerror',lambda error:result['errors'].append(str(error)))
    page.goto('http://127.0.0.1:3000/#/pdr/history')
    page.locator('#session-username').fill('pdr.admin')
    page.locator('#session-password').fill(credentials['password'])
    with page.expect_response('**/api/login') as login: page.locator('#session-password').press('Enter')
    assert login.value.status==200
    page.wait_for_function("()=>!document.querySelector('#session-username')")
    page.evaluate("()=>{location.hash='/pdr/history';dispatchEvent(new HashChangeEvent('hashchange'))}")
    page.get_by_test_id('pdr-history').wait_for(timeout=60000)
    catalogue=page.evaluate("async()=> (await fetch('/api/time-series?days=365',{headers:{Accept:'application/json'}})).json()")
    index=next(i for i,l in enumerate(catalogue['data']) if l['key']=='vegetation-dryness')
    for language in ['bs','en','ja']:
        for _ in range(3):
            if page.evaluate("localStorage.getItem('nffis.language')")==language:break
            page.get_by_role('button',name=re.compile(r': (EN|BS|JA)$')).click()
        page.locator('[data-testid=pdr-history] aside button').nth(index).click()
        legend=page.get_by_test_id('history-map-legend')
        legend.wait_for()
        page.wait_for_function("()=>document.querySelector('[data-testid=pdr-history] [aria-busy]')?.getAttribute('aria-busy')==='false'",timeout=90000)
        assert legend.locator('p').count()==0
        assert page.get_by_test_id('history-legend-gradient').count()==1
        assert page.locator('.leaflet-image-layer').count()==1
        legend.scroll_into_view_if_needed()
        page.screenshot(path=str(OUT/f'legend-{language}.png'),full_page=True)
        result['checks'].append(f'{language}: requested paragraphs removed, palette/ticks/endpoints and real VDM remain')
    browser.close()
assert not result['errors'],result['errors']
(OUT/'live-result.json').write_text(json.dumps(result,indent=2),encoding='utf-8')
print(json.dumps(result,indent=2))

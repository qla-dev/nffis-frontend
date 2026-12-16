"""Read-only BS/EN/JA acceptance checks against the local pdrdev API.

Uses the configured development account; never prints or stores its password.
Starts no jobs, creates no reports, and saves screenshots plus check results.
"""
import json
import re
import subprocess
from datetime import datetime, timedelta
from urllib.parse import parse_qs, urlparse
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / 'nffis-frontend/docs/localization-review'
OUT.mkdir(parents=True, exist_ok=True)
bootstrap = r'''<?php
require 'vendor/autoload.php'; $app=require 'bootstrap/app.php';
$app->loadEnvironmentFrom('.env.pdrdev');
$app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();
if (!app()->environment('pdrdev')) throw new RuntimeException('Development environment required');
echo json_encode(['password'=>env('PDR_DEV_PASSWORD')]);
'''
credentials = json.loads(subprocess.check_output([r'C:\xampp\php\php.exe'], input=bootstrap.encode(), cwd=ROOT / 'nffis-backend'))
assert credentials['password'], 'Missing development account configuration'
result = {'checks': [], 'javascript_errors': [], 'screenshots': []}
with sync_playwright() as p:
    browser = p.chromium.launch(headless=True)
    page = browser.new_page(viewport={'width': 1440, 'height': 1000})
    page.on('pageerror', lambda error: result['javascript_errors'].append(str(error)))
    page.goto('http://127.0.0.1:3000/#/pdr')
    page.locator('#session-username').fill('pdr.admin')
    page.locator('#session-password').fill(credentials['password'])
    with page.expect_response('**/api/login') as response:
        page.locator('#session-password').press('Enter')
    assert response.value.status == 200, 'Development login failed'
    page.wait_for_function("() => !document.querySelector('#session-username')")

    # Only calculator weather is a deterministic, visibly labelled test fixture.
    # PDR routes, authentication, catalogue and archive availability use the real API.
    def calculator_weather(request):
        query = parse_qs(urlparse(request.request.url).query)
        date = query['date'][0]
        end = datetime.fromisoformat(date + 'T12:00')
        times = [(end - timedelta(hours=23-i)).isoformat(timespec='minutes') for i in range(24)]
        weather = {'current': {'time': date+'T12:00'}, 'hourly': {'time': times, 'temperature_2m':[25]*24,
                   'relative_humidity_2m':[40]*24, 'wind_speed_10m':[15]*24, 'precipitation':[0]*24},
                   'daily': {'time':[date], 'precipitation_sum':[0]}}
        request.fulfill(json={'date':date, 'historical':True, 'timezone':'Europe/Sarajevo',
                             'source':'LOCALIZATION TEST FIXTURE',
                             'data':[weather]*len(query.get('latitude[]', ['one']))})
    page.route('**/api/admin/fwi/weather?*', calculator_weather)

    def route(path):
        page.evaluate("path => { location.hash=path; window.dispatchEvent(new HashChangeEvent('hashchange')); }", path)
        page.get_by_test_id('pdr-module').wait_for()
        page.wait_for_timeout(100)
        page.wait_for_function("() => !document.querySelector('[data-testid=pdr-module] .animate-spin')", timeout=45000)
        page.wait_for_timeout(150)

    expected = {'en': 'Damage reports (PDR)', 'bs': 'Izvještaji o šteti (PDR)', 'ja': '被害報告（PDR）'}
    for language in ['en', 'bs', 'ja']:
        current = page.evaluate("localStorage.getItem('nffis.language') || 'en'")
        for _ in range(3):
            if current == language: break
            page.get_by_role('button', name=re.compile(r': (EN|BS|JA)$')).click()
            page.wait_for_timeout(100)
            current = page.evaluate("localStorage.getItem('nffis.language')")
        assert current == language
        assert page.locator('html').get_attribute('lang') == language
        for name, path in [('reports','/pdr'), ('coefficients','/pdr/coefficients'), ('aoi','/pdr/aoi'),
                           ('incidents','/pdr/incidents'), ('history','/pdr/history'), ('sync','/pdr/sync')]:
            route(path)
            body = page.get_by_test_id('pdr-module').inner_text()
            assert body.strip(), (language, path)
            if language == 'ja':
                assert re.search(r'[\u3040-\u30ff\u3400-\u9fff]', body), path
                for forbidden in ['Damage reports (PDR)', 'No preliminary damage reports yet.', 'Run damage calculation',
                                  'Grassland fire danger', 'NDVI vegetation greenness', 'NDII vegetation moisture', 'Satellite hotspot detections']:
                    assert forbidden not in body, (path, forbidden)
            if name in ['reports', 'history', 'coefficients']:
                filename = f'{language}-{name}.png'
                page.screenshot(path=str(OUT / filename), full_page=True)
                result['screenshots'].append(filename)
            result['checks'].append(f'{language}: {path} rendered')
        print(f'{language}: six PDR routes verified', flush=True)
        labels = {
            'en': ['Map', 'FWI calculations', 'National overview', 'Formula comparison', 'Calculations'],
            'bs': ['Mapa', 'FWI proračuni', 'Državni pregled', 'Poređenje formula', 'Proračuni'],
            'ja': ['地図', 'FWI計算', '全国概要', '計算式の比較', '計算'],
        }[language]
        page.get_by_role('button', name=labels[0], exact=True).click()
        sidebar = page.locator('aside').filter(has=page.get_by_role('tablist'))
        if not sidebar.count():
            page.get_by_role('button', name=labels[1], exact=True).click()
        sidebar.get_by_role('button', name=labels[2], exact=True).click()
        sidebar.get_by_text('LOCALIZATION TEST FIXTURE', exact=False).first.wait_for()
        sidebar.get_by_role('tab', name=labels[3], exact=True).click()
        sidebar.get_by_role('table').first.wait_for()
        filename = f'{language}-calculator.png'
        page.screenshot(path=str(OUT / filename), full_page=True)
        result['screenshots'].append(filename)
        result['checks'].append(f'{language}: calculator comparison and supplementary indices rendered with labelled weather fixture')
        sidebar.get_by_role('tab', name=labels[4], exact=True).click()
        result['checks'].append(f'{language}: calculator tabs work')
        # Return to the real PDR API before the next language switch.
        route('/pdr')
    page.reload()
    page.get_by_test_id('pdr-module').wait_for()
    assert page.locator('html').get_attribute('lang') == 'ja'
    result['checks'].append('Japanese language persists after reload')
    page.set_viewport_size({'width': 390, 'height': 844})
    route('/pdr')
    page.screenshot(path=str(OUT / 'ja-mobile.png'), full_page=True)
    result['screenshots'].append('ja-mobile.png')
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'), 'Mobile page overflow'
    result['checks'].append('Japanese mobile page fits the viewport')
    browser.close()
(OUT / 'live-result.json').write_text(json.dumps(result, ensure_ascii=False, indent=2), encoding='utf-8')
assert not result['javascript_errors'], result['javascript_errors']
print(json.dumps({'checks':len(result['checks']), 'javascript_errors':result['javascript_errors']}, ensure_ascii=False))

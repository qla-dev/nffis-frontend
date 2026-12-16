"""Exercise the real local development API, sessions and History raster UI.

Uses the pre-existing pdr.admin development account, without exposing its
password or changing application data. Requires the pdrdev API and Vite.
"""
import json
import re
import subprocess
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / 'nffis-frontend/docs/history-review'
OUT.mkdir(parents=True, exist_ok=True)
bootstrap = r'''<?php
require 'vendor/autoload.php'; $app=require 'bootstrap/app.php';
$app->loadEnvironmentFrom('.env.pdrdev');
$app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();
if (!app()->environment('pdrdev')) throw new RuntimeException('Development environment required');
echo json_encode(['password'=>env('PDR_DEV_PASSWORD')]);
'''
credentials = json.loads(subprocess.check_output(
    [r'C:\xampp\php\php.exe'], input=bootstrap.encode(), cwd=ROOT / 'nffis-backend'))
assert credentials['password'], 'Missing development account configuration'
result = {'checks': [], 'javascript_errors': [], 'failed_artifacts': []}
with sync_playwright() as p:
    browser = p.chromium.launch(headless=True)
    page = browser.new_page(viewport={'width': 1440, 'height': 1000})
    page.on('pageerror', lambda error: result['javascript_errors'].append(str(error)))
    page.on('response', lambda response: result['failed_artifacts'].append(
        {'status': response.status, 'url': response.url})
        if ('/artifact/cog' in response.url or response.url.endswith('/raster')) and response.status >= 400 else None)
    page.goto('http://127.0.0.1:3000/#/pdr/history')
    page.locator('#session-username').fill('pdr.admin')
    page.locator('#session-password').fill(credentials['password'])
    with page.expect_response('**/api/login') as login_response:
        page.locator('#session-password').press('Enter')
    assert login_response.value.status == 200, ('Login failed', login_response.value.status, login_response.value.text())
    # Login may reset the navigation view; reopen the requested deep link.
    page.wait_for_function("() => !document.querySelector('#session-username')")
    page.evaluate("() => { location.hash='/pdr/history'; window.dispatchEvent(new HashChangeEvent('hashchange')); }")
    try:
        page.locator('[data-testid=pdr-history]').wait_for(timeout=30000)
    except Exception:
        page.screenshot(path=str(OUT / 'failure.png'), full_page=True)
        print('History did not open:', page.locator('body').inner_text()[:1400], result['javascript_errors'])
        raise
    catalogue = page.evaluate("async () => (await fetch('/api/time-series?days=365', {credentials:'include',headers:{Accept:'application/json'}})).json()")
    assert catalogue['meta']['environment'] == 'pdrdev'
    result['environment'] = catalogue['meta']['environment']
    result['dates'] = {layer['key']: len(layer['dates']) for layer in catalogue['data']}
    result['vegetation_refresh'] = catalogue['meta'].get('vegetation_refresh')
    result['vegetation'] = {layer['key']: layer['dates'][-1] for layer in catalogue['data']
                            if layer['group'] == 'vegetation' and layer['dates']}
    for key in ['fwi', 'angstrom', 'gfdi', 'kbdi', 'ndvi', 'ndii', 'vegetation-dryness']:
        layer = next(layer for layer in catalogue['data'] if layer['key'] == key)
        assert layer['dates'], key
        # Match either localized label; translation happens before the archive count.
        label = re.compile('|'.join(re.escape(label) for label in layer['label'].values()))
        previous = page.locator('.leaflet-image-layer').get_attribute('src') if page.locator('.leaflet-image-layer').count() else None
        button = page.locator('[data-testid=pdr-history] aside button').filter(has_text=label)
        if button.get_attribute('aria-pressed') == 'true': previous = None
        button.click()
        page.wait_for_function("previous => {const image=document.querySelector('.leaflet-image-layer');return image && image.complete && image.naturalWidth>0 && image.src !== previous}", arg=previous, timeout=60000)
        result['checks'].append(key + ': real authenticated raster rendered')
        print(key + ': rendered', flush=True)
        if key in ['fwi', 'ndvi']:
            if key == 'ndvi':
                page.get_by_text(re.compile('Newest imagery age|Starost najnovijih snimaka')).wait_for()
            page.screenshot(path=str(OUT / (key + '-desktop.png')), full_page=True)
            if key == 'ndvi':
                page.get_by_text(re.compile('Newest imagery age|Starost najnovijih snimaka')).scroll_into_view_if_needed()
                page.screenshot(path=str(OUT / 'ndvi-freshness.png'), full_page=True)
        if key == 'fwi':
            held = []
            def hold_raster(route): held.append(route)
            page.route('**/api/fire-intelligence/products/*/artifact/cog', hold_raster)
            old_image = page.locator('.leaflet-image-layer').get_attribute('src')
            page.locator('[data-testid=pdr-history] input[type=range]').fill('0')
            page.wait_for_timeout(500)
            assert held, 'Expected an uncached historical raster request'
            assert page.locator('.leaflet-image-layer').get_attribute('src') == old_image
            result['checks'].append('Previous day stays visible while next raster request is held')
            for request in held:
                request.fulfill(response=request.fetch())
            page.unroute('**/api/fire-intelligence/products/*/artifact/cog', hold_raster)
            page.wait_for_function("old => {const img=document.querySelector('.leaflet-image-layer');return img && img.complete && img.naturalWidth>0 && img.src !== old}", arg=old_image)
            assert page.locator('.leaflet-image-layer').count() == 1
            result['checks'].append('FWI oldest date selected')
    aws = next(layer for layer in catalogue['data'] if layer['key'] == 'fwi_aws')
    page.locator('[data-testid=pdr-history] aside button').filter(has_text=re.compile('AWS')).click()
    assert not aws['dates']
    assert page.locator('[data-testid=pdr-history] [role=status]').count() >= 1
    assert page.locator('.leaflet-image-layer').count() == 0
    result['checks'].append('AWS explanation displayed; no false raster')
    page.set_viewport_size({'width': 390, 'height': 844})
    page.screenshot(path=str(OUT / 'aws-mobile.png'), full_page=True)
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'), 'Mobile overflow'
    result['checks'].append('Mobile fits viewport')
    assert not result['failed_artifacts'], result['failed_artifacts']
    assert not result['javascript_errors'], result['javascript_errors']
    browser.close()
(OUT / 'live-result.json').write_text(json.dumps(result, indent=2), encoding='utf-8')
print(json.dumps(result))

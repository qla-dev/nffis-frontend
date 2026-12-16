"""Read-only, authenticated timings against real local vegetation rasters."""
import json
import re
import subprocess
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / 'nffis-frontend/docs/vegetation-performance'
OUT.mkdir(parents=True, exist_ok=True)
stage = sys.argv[1] if len(sys.argv) > 1 else 'optimized'
bootstrap = r'''<?php
require 'vendor/autoload.php'; $app=require 'bootstrap/app.php';
$app->loadEnvironmentFrom('.env.pdrdev');
$app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();
if (!app()->environment('pdrdev')) throw new RuntimeException('pdrdev required');
echo json_encode(['password'=>env('PDR_DEV_PASSWORD')]);
'''
credentials = json.loads(subprocess.check_output([r'C:\xampp\php\php.exe'], input=bootstrap.encode(), cwd=ROOT / 'nffis-backend'))
result = {'stage':stage, 'measurements':[], 'javascript_errors':[]}
with sync_playwright() as p:
    browser = p.chromium.launch(headless=True)
    page = browser.new_page(viewport={'width':1440,'height':1000})
    page.on('pageerror', lambda error: result['javascript_errors'].append(str(error)))
    page.goto('http://127.0.0.1:3000/#/pdr/history')
    page.locator('#session-username').fill('pdr.admin')
    page.locator('#session-password').fill(credentials['password'])
    page.locator('#session-password').press('Enter')
    page.wait_for_function("() => !document.querySelector('#session-username')")
    page.evaluate("() => {location.hash='/pdr/history';window.dispatchEvent(new HashChangeEvent('hashchange'));}")
    page.get_by_test_id('pdr-history').wait_for()
    page.wait_for_function("() => document.querySelector('.leaflet-image-layer')?.complete", timeout=60000)
    for name, pattern in [('ndvi','NDVI'), ('ndii','NDII'), ('dryness','VDM'), ('ndvi-warm','NDVI')]:
        before = page.locator('.leaflet-image-layer').get_attribute('src')
        started = page.evaluate('performance.now()')
        page.get_by_test_id('pdr-history').locator('aside button').filter(has_text=re.compile(pattern)).click()
        page.wait_for_function("old => {const img=document.querySelector('.leaflet-image-layer');return img && img.src!==old && img.complete && img.naturalWidth>0}", arg=before, timeout=120000)
        elapsed = page.evaluate('performance.now()') - started
        transfers = page.evaluate("start => performance.getEntriesByType('resource').filter(e=>e.startTime>=start && e.name.includes('/raster')).map(e=>({bytes:e.encodedBodySize,duration_ms:e.duration,status:e.responseStatus}))", started)
        item = {'layer':name,'load_ms':round(elapsed),'bytes':sum(t['bytes'] for t in transfers),'requests':len(transfers),'statuses':[t['status'] for t in transfers]}
        result['measurements'].append(item)
        print(json.dumps(item), flush=True)
    if stage != 'baseline':
        page.screenshot(path=str(OUT / 'optimized-overview.png'), full_page=True)
        for step in range(2):
            old = page.locator('.leaflet-image-layer').get_attribute('src')
            page.locator('.leaflet-control-zoom-in').click()
            page.wait_for_function("old => {const i=document.querySelector('.leaflet-image-layer');return i&&i.complete&&i.naturalWidth>0&&i.src!==old}", arg=old, timeout=60000)
        result['zoom_detail_verified'] = True
        # A date change must produce a replacement raster, not the previous date's cache.
        slider = page.get_by_test_id('pdr-history').locator('input[type=range]')
        if int(slider.get_attribute('max')) > 0:
            old = page.locator('.leaflet-image-layer').get_attribute('src')
            slider.fill('0')
            page.wait_for_function("old => {const i=document.querySelector('.leaflet-image-layer');return i&&i.complete&&i.naturalWidth>0&&i.src!==old}", arg=old, timeout=60000)
            result['date_change_verified'] = True
    page.screenshot(path=str(OUT / f'{stage}.png'), full_page=True)
    browser.close()
(OUT / f'{stage}.json').write_text(json.dumps(result, indent=2), encoding='utf-8')
assert not result['javascript_errors'], result['javascript_errors']

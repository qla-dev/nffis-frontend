"""Full-resolution, read-only check of registered calibration and comparisons."""
import json,os,sys,hashlib,subprocess
from pathlib import Path
import numpy as np
import rasterio
import importlib.util
from unittest.mock import patch
HERE=Path(__file__).resolve().parent;ROOT=HERE.parents[2]
os.environ['PROJ_DATA']=str(Path(rasterio.__file__).parent/'proj_data');os.environ['PROJ_LIB']=os.environ['PROJ_DATA']
sys.path.insert(0,str(ROOT/'nffis-backend/scripts'))
from vegetation_calibration import load_profile,apply_reference,NODATA
bootstrap=r'''<?php
require 'vendor/autoload.php';$app=require 'bootstrap/app.php';$app->loadEnvironmentFrom('.env.pdrdev');
$app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();
if (!app()->environment('pdrdev')) throw new RuntimeException('Development environment required');
echo json_encode(App\Models\LayerTimeSeriesEntry::whereIn('layer_key',['ndvi','ndii','vegetation-dryness'])->orderBy('observed_on')->get()->toArray());
'''
entries=json.loads(subprocess.check_output([r'C:\xampp\php\php.exe'],input=bootstrap.encode(),cwd=ROOT/'nffis-backend'))
disk=ROOT/'nffis-backend/storage/app/private';work=ROOT/'gis/fire-intelligence/vegetation-calibration'
profile=load_profile(work/'current.json')
with rasterio.open(work/profile['landcover_artifact']) as ds:cover=ds.read(1).astype(np.uint8)
results=[]
spec=importlib.util.spec_from_file_location('calibration_archive',ROOT/'nffis-backend/scripts/recalibrate-vegetation-archive.py')
archive_module=importlib.util.module_from_spec(spec);spec.loader.exec_module(archive_module)
for entry in entries:
    if entry['layer_key']!='vegetation-dryness':continue
    date=entry['observed_on'];meta=entry['metadata'];assert meta['calibration']['id']==profile['id']
    with rasterio.open(disk/entry['artifact_path']) as ds:actual=ds.read(1)
    arrays=[]
    for key in ['ndvi','ndii']:
        source=next(e for e in entries if e['layer_key']==key and e['observed_on']==date)
        with rasterio.open(disk/source['artifact_path']) as ds:arrays.append(ds.read(1))
    expected=apply_reference(*arrays,cover,profile);np.testing.assert_array_equal(actual,expected)
    sha=hashlib.sha256((disk/entry['artifact_path']).read_bytes()).hexdigest();assert sha==meta['sha256']
    for revision in meta['revisions']:assert (disk/revision['artifact_path']).is_file()
    if meta['comparison']['dating']=='bounded_scl_exclusion':
        original=next(e for e in entries if e['layer_key']=='ndvi' and e['observed_on']==date)
        with rasterio.open(disk/original['artifact_path']) as template:
            with patch('urllib.request.urlopen',side_effect=AssertionError('verification must use retained source masks')):
                bounded,_=archive_module.legacy_observation_bound({'date':date,'metadata':meta},work,template)
        for other,pair in meta['comparison']['pairs'].items():
            pth=pair['from_path'] if pair['from']==date else pair['to_path']
            if pth:
                with rasterio.open(disk/pth) as ds:valid_pair=ds.read(1)!=NODATA
                assert not (valid_pair&~bounded).any()
    valid=actual!=NODATA
    results.append({'date':date,'profile':profile['id'],'pixels':int(valid.sum()),'mean':float(actual[valid].mean(dtype=np.float64)),
                    'formula_error':0,'original_revisions_retained':len(meta['revisions']),'dating':meta['comparison']['dating'],'eligible_pixels':meta['comparison']['eligible_pixels']})
latest=next(e for e in entries if e['layer_key']=='vegetation-dryness' and e['observed_on']=='2026-11-09')
pair=latest['metadata']['comparison']['pairs']['2026-09-30'];report=json.loads((disk/pair['report']).read_text())
with rasterio.open(disk/pair['from_path']) as ds:a=ds.read(1)
with rasterio.open(disk/pair['to_path']) as ds:b=ds.read(1)
mask=a!=NODATA;np.testing.assert_array_equal(mask,b!=NODATA)
assert int(mask.sum())==report['paired_pixels']
assert abs(float((b[mask]-a[mask]).mean(dtype=np.float64))-report['mean_delta'])<1e-8
with rasterio.open(disk/latest['metadata']['pixel_provenance']['artifact_path']) as ds:provenance=ds.read(1)
from datetime import date
allowed=[s['value'] for s in latest['metadata']['pixel_provenance']['sources'] if 0<=(date(2026,11,9)-date.fromisoformat(s['acquired_at'][:10])).days<=10]
assert np.isin(provenance[mask],allowed).all()
assert hashlib.sha256((ROOT/'gis/fire-intelligence/vegetation-dryness-bih/bih-vegetation-dryness.tif').read_bytes()).hexdigest()==latest['metadata']['sha256']
output={'profile_id':profile['id'],'validation_status':profile['validation_status'],'training_dates':profile['training_dates'],
        'held_out_dates':profile['held_out_dates'],'limitations':profile['limitations'],'dates':results,'matched_pair':report,
        'same_pixel_masks':True,'all_matched_november_pixels_age_at_most_10_days':True,'active_matches_latest_archive':True}
all_pairs=[]
for item in json.loads((work/'result.json').read_text())['pairs']:
    info=json.loads(Path(item['report']).read_text())
    assert info['status']=='available'
    with rasterio.open(item['from_path']) as ds:left=ds.read(1)
    with rasterio.open(item['to_path']) as ds:right=ds.read(1)
    cohort=left!=NODATA;np.testing.assert_array_equal(cohort,right!=NODATA)
    assert int(cohort.sum())==info['paired_pixels']
    all_pairs.append({'from':info['from'],'to':info['to'],'paired_pixels':info['paired_pixels'],'mean_delta':info['mean_delta']})
output['all_pairs']=all_pairs
(HERE/'data-result.json').write_text(json.dumps(output,indent=2)+'\n')
print(json.dumps(output,indent=2))

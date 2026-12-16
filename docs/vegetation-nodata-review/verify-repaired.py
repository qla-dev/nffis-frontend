"""Compare published repaired TIFFs to retained original archives; verify provenance."""
import json, os, zlib, struct, subprocess, hashlib
from pathlib import Path
import numpy as np
import rasterio
from rasterio.features import rasterize
from rasterio.warp import transform_geom
HERE=Path(__file__).resolve().parent
ROOT=HERE.parents[2]
os.environ['PROJ_DATA']=str(Path(rasterio.__file__).parent/'proj_data')
os.environ['PROJ_LIB']=os.environ['PROJ_DATA']
out=ROOT/'gis/fire-intelligence/vegetation-dryness-bih'
metadata=json.loads((out/'metadata.json').read_text())
assert metadata['pipeline_version']==2
assert metadata['pixel_provenance']['overview_resampling']=='NEAREST'
with rasterio.open(out/'bih-vegetation-dryness.tif') as ds:
    current=ds.read(1); grid=(ds.shape,ds.transform,ds.crs)
    valid=current!=ds.nodata
with rasterio.open(out/'bih-source-scene.tif') as ds:
    assert (ds.shape,ds.transform,ds.crs)==grid
    source=ds.read(1)
sources={s['value']:s for s in metadata['pixel_provenance']['sources']}
assert set(np.unique(source[valid]).astype(int)).issubset(sources)
counts=np.bincount(source[valid].astype(np.int32),minlength=max(sources)+1)
assert all(sources[i]['vdm_pixels']==int(counts[i]) for i in sources)
assert int(valid.sum())==metadata['valid_vegetation_pixels']
assert metadata['quality']['fallback_vegetation_pixels']>0
entries=json.loads((HERE/'entries.json').read_text(encoding='utf-8-sig'))
checks={}
for date in ['2026-09-30','2026-11-07']:
    entry=next(e for e in entries if e['layer_key']=='vegetation-dryness' and e['observed_on']==date)
    with rasterio.open(ROOT/'nffis-backend/storage/app/private'/entry['artifact_path']) as ds:
        assert (ds.shape,ds.transform,ds.crs)==grid
        previous=ds.read(1)!=ds.nodata
    checks[date]={'restored_pixels':int(np.count_nonzero(~previous&valid)), 'lost_pixels':int(np.count_nonzero(previous&~valid)), 'retained_pixels':int(np.count_nonzero(previous&valid))}
point=json.loads((HERE/'comparison.json').read_text())['sample_points'][0]
row,col=point['row'],point['col']
assert valid[row,col], 'Previously proven clear location must be restored'
idx=int(source[row,col])
report={'coverage_pct':100*valid.sum()/metadata['boundary_pixels'], 'acquisition_date_range':metadata['acquisition_date_range'], 'quality':metadata['quality'], 'compared_to_original':checks, 'restored_sample':{'lon':point['lon'],'lat':point['lat'],'value':float(current[row,col]),'source':sources[idx]}, 'source_index_checked_pixels':int(valid.sum())}
bootstrap=r'''<?php
require 'vendor/autoload.php'; $app=require 'bootstrap/app.php';
$app->loadEnvironmentFrom('.env.pdrdev');
$app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();
if (!app()->environment('pdrdev')) throw new RuntimeException('Development environment required');
echo json_encode(App\Models\LayerTimeSeriesEntry::where('layer_key','vegetation-dryness')->orderBy('observed_on')->get()->toArray());
'''
registered=json.loads(subprocess.check_output([r'C:\xampp\php\php.exe'],input=bootstrap.encode(),cwd=ROOT/'nffis-backend'))
published=next(e for e in registered if e['observed_on']==metadata['acquisition_date'])
provenance_path=ROOT/'nffis-backend/storage/app/private'/published['metadata']['pixel_provenance']['artifact_path']
assert provenance_path.is_file()
assert hashlib.sha256(provenance_path.read_bytes()).digest()==hashlib.sha256((out/'bih-source-scene.tif').read_bytes()).digest()
for original in entries:
    if original['layer_key']=='vegetation-dryness' and original['observed_on']!=metadata['acquisition_date']:
        assert next(e for e in registered if e['observed_on']==original['observed_on'])['artifact_path']==original['artifact_path']
report['registered_provenance_artifact']=published['metadata']['pixel_provenance']['artifact_path']
report['original_archive_paths_unchanged']=True
(HERE/'repaired-result.json').write_text(json.dumps(report,indent=2)+'\n')
def png(path,pixels):
    h,w,_=pixels.shape
    def chunk(tag,data): return struct.pack('!I',len(data))+tag+data+struct.pack('!I',zlib.crc32(tag+data)&0xffffffff)
    raw=b''.join(b'\0'+row.tobytes() for row in pixels)
    path.write_bytes(b'\x89PNG\r\n\x1a\n'+chunk(b'IHDR',struct.pack('!2I5B',w,h,8,2,0,0,0))+chunk(b'IDAT',zlib.compress(raw))+chunk(b'IEND',b''))
colors=np.array([[22,101,52],[163,201,87],[250,204,21],[249,115,22],[185,28,28]])
a=current[::5,::5]; v=valid[::5,::5]
t=np.clip(a/.3,0,1)*4; lo=np.minimum(t.astype(int),3); f=(t-lo)[...,None]
image=np.full((*a.shape,3),245,np.uint8)
boundary=json.loads((ROOT/'gis/fire-intelligence/bih-boundary.geojson').read_text())
inside=rasterize([(transform_geom('EPSG:4326',grid[2],f['geometry']),1) for f in boundary['features']],out_shape=grid[0],transform=grid[1]).astype(bool)
image[inside[::5,::5]]=218
ramp=(colors[lo]*(1-f)+colors[lo+1]*f).astype(np.uint8)
image[v]=ramp[v]
png(HERE/'repaired-vdm.png',image)
print(json.dumps(report,indent=2))

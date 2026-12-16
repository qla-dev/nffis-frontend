"""Inspect source Sentinel SCL at real pixels missing from the latest composite."""
import os, json, urllib.request
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
import rasterio
from rasterio.warp import transform

HERE=Path(__file__).resolve().parent
os.environ['PROJ_DATA']=str(Path(rasterio.__file__).parent/'proj_data')
os.environ['PROJ_LIB']=os.environ['PROJ_DATA']
report=json.loads((HERE/'comparison.json').read_text())
points=report['sample_points'][:3]
entries=json.loads((HERE/'entries.json').read_text(encoding='utf-8-sig'))
latest=next(e for e in entries if e['layer_key']=='vegetation-dryness' and e['observed_on']=='2026-11-07')
previous=next(e for e in entries if e['layer_key']=='vegetation-dryness' and e['observed_on']=='2026-11-06')
ids=sorted(set(latest['metadata']['selected_source_items']+previous['metadata']['selected_source_items']))
def inspect(item_id):
    url='https://earth-search.aws.element84.com/v1/collections/sentinel-2-c1-l2a/items/'+item_id
    try:
        with urllib.request.urlopen(url,timeout=60) as response: scene=json.load(response)
        bbox=scene['bbox']; relevant=[(i,p) for i,p in enumerate(points) if bbox[0]<=p['lon']<=bbox[2] and bbox[1]<=p['lat']<=bbox[3]]
        record={'id':item_id,'bbox':bbox,'cloud_pct':scene['properties'].get('eo:cloud_cover'),'selected_latest':item_id in latest['metadata']['selected_source_items'],'selected_previous':item_id in previous['metadata']['selected_source_items'],'samples':[]}
        if relevant:
            with rasterio.Env(GDAL_DISABLE_READDIR_ON_OPEN='EMPTY_DIR', CPL_VSIL_CURL_ALLOWED_EXTENSIONS='.tif', GDAL_HTTP_TIMEOUT='60'):
                with rasterio.open(scene['assets']['scl']['href']) as ds:
                    for i,p in relevant:
                        x,y=transform('EPSG:4326',ds.crs,[p['lon']],[p['lat']])
                        value=int(next(ds.sample([(x[0],y[0])]))[0])
                        record['samples'].append({'point':i,'scl':value})
            record['scl_href']=scene['assets']['scl']['href']
        print(item_id,record['samples'],flush=True)
        return record
    except Exception as error:
        print(item_id,str(error),flush=True)
        return {'id':item_id,'error':str(error)}
with ThreadPoolExecutor(max_workers=5) as pool: result=list(pool.map(inspect,ids))
(HERE/'source-scl-samples.json').write_text(json.dumps({'points':points,'scenes':result},indent=2)+'\n')

"""Read-only paired-pixel audit; never rebuilds or changes satellite data."""
import json, os, urllib.request
from pathlib import Path
import numpy as np
import rasterio

HERE=Path(__file__).resolve().parent
ROOT=HERE.parents[2]
os.environ['PROJ_DATA']=str(Path(rasterio.__file__).parent/'proj_data')
os.environ['PROJ_LIB']=os.environ['PROJ_DATA']
entries=json.loads((HERE.parent/'vegetation-nodata-review/entries.json').read_text(encoding='utf-8-sig'))
oldmeta=next(e['metadata'] for e in entries if e['layer_key']=='vegetation-dryness' and e['observed_on']=='2026-09-30')
out=ROOT/'gis/fire-intelligence/vegetation-dryness-bih'
newmeta=json.loads((out/'metadata.json').read_text())
arrays={}
grid=None
for date,meta in [('september',oldmeta),('november',newmeta)]:
    for key in ['ndvi','ndii','vegetation-dryness']:
        path=out/f'bih-{key}.tif' if date=='november' else ROOT/'nffis-backend/storage/app/private'/next(e['artifact_path'] for e in entries if e['layer_key']==key and e['observed_on']=='2026-09-30')
        with rasterio.open(path) as ds:
            if grid: assert (ds.shape,ds.transform,ds.crs)==grid
            grid=(ds.shape,ds.transform,ds.crs)
            arrays[date,key]=ds.read(1)
paired=(arrays['september','vegetation-dryness']!=-9999)&(arrays['november','vegetation-dryness']!=-9999)
def stats(a):
    return {'mean':float(np.mean(a,dtype=np.float64)),'quantiles':dict(zip(['p05','p25','p50','p75','p95'],map(float,np.quantile(a,[.05,.25,.5,.75,.95]))))}
report={'paired_pixels':int(paired.sum()),'dates':{}}
for date,meta in [('september',oldmeta),('november',newmeta)]:
    n=arrays[date,'ndvi'][paired]; m=arrays[date,'ndii'][paired]; d=arrays[date,'vegetation-dryness'][paired]
    a,b=meta['wet_edge']['slope'],meta['wet_edge']['intercept']
    predicted=np.maximum(0,a*n+b-m)
    report['dates'][date]={'period':meta['acquisition_date_range'],'wet_edge':meta['wet_edge'],'ndvi':stats(n),'ndii':stats(m),'vdm':stats(d),'formula_max_abs_error':float(np.max(np.abs(predicted-d))), 'palette_at_or_above_03_pct':100*float(np.mean(d>=.3)), 'palette_at_or_above_015_pct':100*float(np.mean(d>=.15))}
n0=arrays['september','ndvi'][paired]; m0=arrays['september','ndii'][paired]; d0=arrays['september','vegetation-dryness'][paired]
n1=arrays['november','ndvi'][paired]; m1=arrays['november','ndii'][paired]; d1=arrays['november','vegetation-dryness'][paired]
a0,b0=oldmeta['wet_edge']['slope'],oldmeta['wet_edge']['intercept']
a1,b1=newmeta['wet_edge']['slope'],newmeta['wet_edge']['intercept']
fixed=np.maximum(0,a0*n1+b0-m1)
report['calibration_counterfactual']={'old_mean':stats(d0)['mean'],'new_actual_mean':stats(d1)['mean'],'new_with_september_reference_mean':stats(fixed)['mean'],'calibration_contribution_to_mean_delta':float(np.mean(d1-fixed,dtype=np.float64)),'observations_contribution_with_fixed_reference':float(np.mean(fixed-d0,dtype=np.float64)),'new_with_fixed_reference_at_or_above_015_pct':100*float(np.mean(fixed>=.15))}
report['unclipped_delta_components']={'reference_change':float(np.mean((a1-a0)*n1+(b1-b0),dtype=np.float64)),'ndvi_change':float(np.mean(a0*(n1-n0),dtype=np.float64)),'ndii_change':float(np.mean(-(m1-m0),dtype=np.float64))}
report['paired_vdm_increased_pct']=100*float(np.mean(d1>d0))
# Provider metadata confirms exactly which physical reflectance bands/scaling are used.
samples=[]
for item_id in [oldmeta['source_items'][-1],newmeta['source_items'][0],newmeta['source_items'][-1]]:
    url='https://earth-search.aws.element84.com/v1/collections/sentinel-2-c1-l2a/items/'+item_id
    with urllib.request.urlopen(url,timeout=45) as response: scene=json.load(response)
    samples.append({'id':item_id,'url':url,'assets':{key:{k:v for k,v in scene['assets'][key].items() if k in ['href','raster:bands','eo:bands']} for key in ['red','nir','swir16']}})
report['provider_scaling_samples']=samples
(HERE/'result.json').write_text(json.dumps(report,indent=2)+'\n',encoding='utf-8')
print(json.dumps({k:v for k,v in report.items() if k!='provider_scaling_samples'},indent=2))

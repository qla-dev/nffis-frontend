"""Read-only comparison of the actual archived vegetation grids (no resampling)."""
import os, json, zlib, struct
from pathlib import Path
import numpy as np
import rasterio
from rasterio.features import rasterize
from rasterio.warp import transform_geom, transform

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]
os.environ['PROJ_DATA'] = str(Path(rasterio.__file__).parent / 'proj_data')
os.environ['PROJ_LIB'] = os.environ['PROJ_DATA']
entries = json.loads((HERE/'entries.json').read_text(encoding='utf-8-sig'))
arrays = {}
for entry in entries:
    path = ROOT/'nffis-backend/storage/app/private'/entry['artifact_path']
    with rasterio.open(path) as ds:
        if arrays:
            assert ds.shape == shape and ds.transform == affine and ds.crs == crs
        shape, affine, crs, nodata = ds.shape, ds.transform, ds.crs, ds.nodata
        arrays[(entry['observed_on'], entry['layer_key'])] = ds.read(1)
geo = json.loads((ROOT/'gis/fire-intelligence/bih-boundary.geojson').read_text())
inside = rasterize([(transform_geom('EPSG:4326', crs, f['geometry']), 1) for f in geo['features']], out_shape=shape, transform=affine).astype(bool)
assert int(inside.sum()) == 15629389
def count(a): return int(np.count_nonzero(a))
def valid(a): return np.isfinite(a) & (a != nodata) & inside
report = {'grid': {'shape':shape, 'crs':str(crs), 'transform':list(affine), 'nodata':nodata, 'boundary_pixels':count(inside)}, 'dates':{}, 'comparisons':{}}
dates = sorted({d for d,k in arrays})
for date in dates:
    v = valid(arrays[date,'vegetation-dryness'])
    n = valid(arrays[date,'ndvi'])
    report['dates'][date] = {'vdm_pixels':count(v), 'vdm_coverage_pct':100*count(v)/count(inside), 'ndvi_pixels':count(n), 'ndvi_below_02':count(n & (arrays[date,'ndvi'] < .2))}
old = valid(arrays[dates[0],'vegetation-dryness'])
new = valid(arrays[dates[-1],'vegetation-dryness'])
newndvi = arrays[dates[-1],'ndvi']
lost = old & ~new
threshold = lost & valid(newndvi) & (newndvi < .2)
missing = lost & ~valid(newndvi)
for date in dates[:-1]:
    prev = valid(arrays[date,'vegetation-dryness'])
    removed = prev & ~new
    report['comparisons'][date+' -> '+dates[-1]] = {'lost_pixels':count(removed), 'gained_pixels':count(new & ~prev), 'lost_with_missing_ndvi':count(removed & ~valid(newndvi)), 'lost_with_ndvi_below_02':count(removed & valid(newndvi) & (newndvi < .2))}
# Locate representative lost pixels in coarse map regions; record real coordinates.
points=[]
for label, mask in [('missing_ndvi',missing),('ndvi_below_02',threshold)]:
    cells=[]
    for y in range(0,shape[0],400):
        for x in range(0,shape[1],400):
            cells.append((count(mask[y:y+400,x:x+400]),y,x))
    for n,y,x in sorted(cells, reverse=True)[:3]:
        yy,xx=np.nonzero(mask[y:y+400,x:x+400]); mid=len(yy)//2
        row,col=y+int(yy[mid]),x+int(xx[mid])
        px,py=affine*(col+.5,row+.5)
        lon,lat=transform(crs,'EPSG:4326',[px],[py])
        points.append({'reason':label,'lon':lon[0],'lat':lat[0],'row':row,'col':col,'lost_pixels_in_400px_cell':n, 'old_ndvi':float(arrays[dates[0],'ndvi'][row,col]),'new_ndvi':float(newndvi[row,col])})
report['sample_points']=points
(HERE/'comparison.json').write_text(json.dumps(report,indent=2)+'\n')
# PNG encoder uses stdlib only; no modifications to analytical rasters.
def png(path, pixels):
    h,w,_=pixels.shape
    def chunk(tag,data): return struct.pack('!I',len(data))+tag+data+struct.pack('!I',zlib.crc32(tag+data)&0xffffffff)
    raw=b''.join(b'\0'+row.tobytes() for row in pixels)
    path.write_bytes(b'\x89PNG\r\n\x1a\n'+chunk(b'IHDR',struct.pack('!2I5B',w,h,8,2,0,0,0))+chunk(b'IDAT',zlib.compress(raw))+chunk(b'IEND',b''))
colors=np.array([[22,101,52],[163,201,87],[250,204,21],[249,115,22],[185,28,28]])
for date in [dates[0],dates[-1]]:
    a=arrays[date,'vegetation-dryness'][::5,::5]; v=valid(arrays[date,'vegetation-dryness'])[::5,::5]
    t=np.clip(a/.3,0,1)*4; low=np.minimum(t.astype(int),3); frac=(t-low)[...,None]
    image=np.full((*a.shape,3),245,np.uint8)
    image[inside[::5,::5]]=218
    ramp=(colors[low]*(1-frac)+colors[low+1]*frac).astype(np.uint8)
    image[v]=ramp[v]
    png(HERE/(date+'.png'),image)
image=np.full((*inside[::5,::5].shape,3),245,np.uint8)
image[inside[::5,::5]]=[218,218,218]
image[(old & new)[::5,::5]]=[22,101,52]
image[missing[::5,::5]]=[190,35,150]
image[threshold[::5,::5]]=[245,140,30]
image[(new & ~old)[::5,::5]]=[30,120,220]
png(HERE/'lost-coverage.png',image)
print(json.dumps(report,indent=2))

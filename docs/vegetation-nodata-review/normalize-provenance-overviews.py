"""Finish provenance encoding for the build started before the overview fix.

Changes overview encoding only; verifies full-resolution pixel bytes unchanged.
Future builds already select NEAREST and this script becomes a no-op.
"""
import hashlib, json
from pathlib import Path
from osgeo import gdal

gdal.UseExceptions()
ROOT=Path(__file__).resolve().parents[3]
out=ROOT/'gis/fire-intelligence/vegetation-dryness-bih'
metadata_path=out/'metadata.json'
metadata=json.loads(metadata_path.read_text(encoding='utf-8'))
assert metadata.get('pipeline_version')==2
if metadata['pixel_provenance'].get('overview_resampling')!='NEAREST':
    path=out/'bih-source-scene.tif'
    source=gdal.Open(str(path))
    before=hashlib.sha256(source.ReadAsArray().tobytes()).digest()
    temporary=path.with_suffix('.nearest.tif')
    result=gdal.Translate(str(temporary),source,format='COG',creationOptions=['COMPRESS=DEFLATE','OVERVIEWS=IGNORE_EXISTING','OVERVIEW_RESAMPLING=NEAREST'])
    assert hashlib.sha256(result.ReadAsArray().tobytes()).digest()==before
    result=None
    source=None
    temporary.replace(path)
    metadata['pixel_provenance']['overview_resampling']='NEAREST'
    staged=metadata_path.with_suffix('.next.json')
    staged.write_text(json.dumps(metadata,indent=2)+'\n',encoding='utf-8')
    staged.replace(metadata_path)
print('Provenance overviews use NEAREST; full-resolution pixels unchanged.')

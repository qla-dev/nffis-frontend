# Local History environment

The frontend `.env.local` selects `http://127.0.0.1:8100`.
Start that API with `powershell -File scripts/dev/start-history-api.ps1`
from `nffis-backend`. It sets APP_ENV=pdrdev before HTTP bootstrap, matching
the existing historical backfill and weather-worker configuration.
The older native API on 8099 had no APP_ENV and loaded `.env`, which pointed
at a different database. Do not mix the default database with pdrdev artifacts.
Users may need to sign in again with their development-environment account.

Read-only catalogue verification on 2026-11-04 found 308 dates each for FWI,
ANGSTROM, GFDI and KBDI, and existing latest rasters for all four. This count
alone does not certify provenance of each historical product; older demo
products remain in the development database alongside real reanalysis.

Validation: seven PDR frontend tests passed and production build passed.
A Chromium component check used actual latest local TIFFs with intercepted
catalogue/artifact responses; all four index overlays rendered without JS
errors. This verifies rendering, not the user's existing login/session.

The 2026-11-04 follow-up registered all three existing national vegetation
products for acquisition interval 2026-09-20 to 2026-09-30. Original TIFFs are
unchanged. Validated copies repair their legacy LOCAL_CS Pseudo-Mercator tags
to EPSG:3857 without changing pixel values or affine transforms. The dated
registry uses immutable SHA-256 paths and retains previous same-day revisions.
Running vegetation:build-bih --env=pdrdev --register-only is idempotent.
The builder archives the previous composite before rebuilding and the new
composite after a successful build; failures are recorded as vegetation:bih
in Data synchronisation. The existing daily 05:00 Laravel schedule calls this
same command. As with other scheduled updates, a scheduler must be running.
On Windows, raw satellite processing uses the existing backend container's
GDAL Python and its shared /data mount; registration uses the local GIS venv.

Only one real national vegetation acquisition interval exists locally. HNK
rasters are a separate pilot and were not mislabelled as national history.
No older vegetation dates or AWS observations were invented.

The archive catalogue excludes flagged demo runs, prefers real historical
reanalysis for duplicate dates and checks that offered raster files exist.
Provenance is queried without loading full run manifests. Read-only verification
confirmed 294 real continuous reanalysis dates per index (2026-01-01 through
2026-10-21), plus subsequent model dates through 2026-11-04, 308 total per index.

Final verification: 11 backend tests / 63 assertions, 13 frontend PDR/history
tests and production build passed. scripts/verify-history-live.py signed in
using the existing development account and rendered all seven real rasters
through the actual API, with no intercepted responses. It verified the oldest
FWI date, missing AWS explanation and mobile viewport. Evidence is in
docs/history-review/live-result.json and the desktop/mobile screenshots.

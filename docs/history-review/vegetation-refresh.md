# Fresh vegetation and automatic checks — 2026-11-04

Board task: vegetation-freshness-auto-refresh-20261104.

The actual Sentinel-2 build completed successfully, using imagery acquired
2026-10-20 through 2026-11-04. Valid vegetation with NDVI >= 0.2 occupies
11,752,308 of 15,629,389 country pixels (75.19%). This is a valid-vegetation
fraction, not a claim of 100% cloud-free coverage or measured fuel moisture.
The configured minimum publication fraction is 0.10; scene cloud cover is at
most 65%, with per-pixel Sentinel SCL=4 masking. No scenes failed to load.

NDVI, NDII and relative dryness now each have two real acquisition intervals:
2026-09-20–2026-09-30 and 2026-10-20–2026-11-04. Previous archive files remain.
Source pixel ages, source period and latest check status appear below the map.
The newest imagery is 0 days old and the oldest 15 days old on 2026-11-04.
An imagery-age threshold of 14 days is a display policy, configurable through
VEGETATION_STALE_AFTER_DAYS, not a scientific validity threshold.

Relative dryness recalibrates its wet-edge for each composite. The UI warns
that cross-date differences are not direct measured fuel-moisture changes.

Windows Task Scheduler: **NFFIS Vegetation Daily Refresh**, daily at 05:00 CET
(Central European local time), first scheduled run 2026-11-05. Runs hidden as
the signed-in PCS user, with StartWhenAvailable, duplicate suppression, a
five-hour execution limit, and two retries 30 minutes apart. The computer
must be on, PCS signed in and Docker available. Missed runs are allowed to
start later. The entry point is backend/scripts/dev/start-vegetation-refresh.ps1.
Launcher output: storage/logs/pdr-vegetation-refresh.log. Results/errors also
appear as vegetation:bih in the PDR Data synchronisation view.

The native command executes current repository Python through the existing
Docker GDAL interpreter on stdin; it does not rely on a stale image copy.
An output lock prevents simultaneous builders. Identical selected scenes are
not rebuilt, older provider results cannot regress the published mosaic,
empty scenes cannot falsely advance the acquisition date, and low coverage
or other failures retain the previous published archive. Build/check timestamps
alone do not count as new source data.

Validation: seven backend tests / 39 assertions, seven frontend History tests,
five Python source-change tests, production build, launcher syntax and scheduled
task inspection. The authenticated browser check rendered all seven real rasters,
confirmed two dates for each vegetation layer, visible source age, and no
JavaScript errors or failed artifact requests. See live-result.json and screenshots.

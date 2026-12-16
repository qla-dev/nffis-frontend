# History review — 2026-11-04

Open http://127.0.0.1:3000/#/pdr/history and use the existing development
environment account. The explicit pdrdev label distinguishes its users/data
from production. No user or incident records were migrated or overwritten.

1. FWI, Angström, GFDI and KBDI each offer 308 dates. Select each, change the
   date and use the timeline/arrows/play/pause. The old reanalysis interval
   2026-01-01–2026-10-21 has been audited for continuous dates and real files.
2. NDVI, NDII and vegetation dryness each show one real national composite,
   acquired 2026-09-20–2026-09-30. Check alignment over BiH, source and acquisition
   interval. There is no invented multi-date vegetation archive.
3. Select AWS FWI. It explains missing station observations instead of showing
   zero danger or leaving a disabled unexplained button.
4. Missing files, forbidden access and expired sessions show distinct messages.
   Dates without files are not offered as available. Layer changes clear stale
   raster errors and remove the previous raster.
5. Repeat on mobile and in BS/EN/JA. Archive count means available dates,
   not an index value. Model products and satellite composites show provenance.

The initial scripts/dev/start-history-api.ps1 launcher in the backend selects
the matching development API on port 8100. The production Laravel daily
vegetation schedule remains 05:00; updates require the scheduler to run.

Reproducible authenticated browser check: python scripts/verify-history-live.py
from nffis-frontend. It reads the configured development account password in
memory and does not print credentials or change incident data.

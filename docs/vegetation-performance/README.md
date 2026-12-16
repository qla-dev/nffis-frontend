# Vegetation raster loading — review follow-up

## Zoom transition regression

Human review found a darker viewport-shaped patch while zooming. The old
350 ms opacity animation drew the replacement semi-transparent image over the
previous image. Replaced that cross-fade with an atomic swap after the new image
loads: remove the old image, reveal the new one in the same JavaScript turn.
Leaflet's normal zoom transform remains; the old raster stays visible while
new detail loads. Failed or superseded replacements retain the last good image
and release pending overlays.

Three lifecycle regression tests cover opacity stacking, rapid-zoom cancellation
and replacement failure. The relevant four test files passed (22 tests), as did
the localization check and production build. Live EN/BS/JA FWI zoom/pan and NDVI
zoom checks sampled 591 browser frames: maximum combined opacity 0.78, no opacity
animations, one visible raster after settling (at most one additional hidden
pending image). No JavaScript exceptions. Evidence:
`zoom-transition-result.json`, `zoom-stable-overlay.png`. The original annotated
chat image was not uploaded because its source bytes were unavailable.

## Timeline layout follow-up

Long NDVI greenness titles now share the desktop row with date controls and
the slider. A constrained grid prevents wrapping from moving the entire map;
long titles truncate with their full text in a hover title. Mobile controls
stack deliberately without horizontal overflow. Live checks at desktop widths
1,024 and 1,280 verified the same map top (413 px) for NDVI, NDII and VDM in
EN/BS/JA; a 390 px mobile check passed. See `timeline-layout.json`,
`timeline-inline-ndvi.png` and `timeline-mobile.png`. Production build passed.
The original two user images were visible in chat but their file bytes were
unavailable for board upload; generated after-fix evidence is stored separately.

Measured on the local authenticated pdrdev API and Vite frontend, using the
actual archived BiH NDVI, NDII and VDM TIFFs. No fixture rasters, original-file
changes, database edits or new satellite processing were used.

## Cause and change

The viewer downloaded each 54–59 MB TIFF and decoded/rendered its full native
resolution even for the country overview. Revisiting a cached TIFF still
repeated CPU rendering and PNG encoding.

- Local archived-raster responses now support authenticated HTTP byte ranges.
  Authorization is still checked before serving file data; remote storage keeps
  its existing download fallback. Private cache responses require validation.
- The viewer reads COG overview blocks and the visible map footprint. Display
  images are limited to 1,024 pixels on the long edge; moving/zooming reads a
  new footprint at the appropriate overview or native resolution. This is a
  display optimization; source rasters, NoData, ranges, legends and analytical
  values are preserved.
- Four-MiB source blocks avoid hundreds of small authenticated PHP requests.
  Open raster sources and per-source rendered PNGs have bounded LRU caches.
  Cached pixels have separate object URLs for each overlay's lifecycle.
- A server without byte-range support falls back to one full download and local
  slicing. Access-denied, expired-session and non-TIFF responses remain errors.

## Measurements

| Layer | Before | After (verified run) | Network before → after |
|---|---:|---:|---:|
| NDVI | 3,995 ms | 771 ms | 55,318,601 → 4,194,304 bytes |
| NDII | 4,240 ms | 630 ms | 59,057,621 → 4,194,304 bytes |
| VDM | 3,831 ms | 628 ms | 53,739,474 → 4,194,304 bytes |
| NDVI, revisited | 3,492 ms | 60 ms | 0 → 0 bytes |

`baseline.json` and `optimized.json` contain reproducible timings; later runs
may vary. Each cold optimized load returned one HTTP 206 response. Real-browser
checks also verified two zoom steps, switching to an older archived date and
absence of JavaScript exceptions. Screenshots show the country overview and
zoomed historical detail.

## Validation and reproduce

- 23 frontend tests: overview selection, native viewport detail, cache/style
  invalidation, URL lifetime, error retry, auth/forbidden/missing-file handling,
  non-range fallback, History loading and raster contracts.
- 8 backend TimeSeries tests, 47 assertions, including byte-range responses and
  authorization. Frontend localization check and production build passed.
- With local pdrdev on 8100 and Vite on 3000, run
  `python scripts/benchmark-vegetation-loading.py optimized` from the frontend.
  The script uses the existing configured development account without exposing
  its password and changes no project data.

For manual acceptance, refresh PDR → History, select NDVI/NDII/VDM, revisit NDVI,
zoom/pan and change the archive date. Check alignment, coverage/transparency,
legend and retained previous-image behavior during replacement. Deployment to
production has not been performed; the measured timings apply to this local
environment and its real data.

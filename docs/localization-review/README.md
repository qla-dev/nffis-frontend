# PDR F10 — BS / EN / JA review

## Human-review follow-up: Statistics

The user's review found API-supplied `FIRE` / `FLOOD` and `Clear Sky` /
`Heavy Rain` displayed without translation. The statistics distributions now
resolve incident types and all standard WMO descriptions to the selected
BS/EN/JA labels, including weather descriptions stored in another supported
language. Raw values, aggregation counts, percentages and free-form notes are
preserved. English incident labels display as Fire / Flood.

Validation: 12 targeted statistics/localization tests passed; localization
prebuild check and production build passed. Authenticated local-browser checks
passed on EN, BS and JA with no JavaScript exceptions. See
`statistics-result.json` and `en-statistics-review.png`,
`bs-statistics-review.png`, `ja-statistics-review.png`. The original user
screenshot is visible in chat, but its source file bytes were unavailable for
upload; the user was asked for the original file. Generated after-fix evidence
is attached separately on the same task.

Implemented locally on 6 November 2026. The task is ready for human testing;
final acceptance remains a manual board action.

## Changes

- Completed the existing uncommitted localization work instead of replacing it.
  The effective catalogue now contains 1,258 complete BS/JA counterparts to
  English messages, including calculator help, API-supplied History labels,
  layer-editor fields and lazy-loading/accessibility labels.
- Fixed whitespace in message keys, Bosnian legacy-label resolution, templated
  API messages and calculator audit labels. Language switching preserves edited
  calculator inputs; number formatting follows BS/EN/JA.
- Added required three-language policies to the workspace and each repository's
  `AGENTS.md`. The frontend prebuild checks JSX text, label catalogue coverage,
  placeholders and the synchronized backend catalogue.
- PDR PDF/JSON exports accept `?lang=bs|en|ja`; JSON keeps existing schema keys
  and includes localized/Japanese land-cover labels. Incident PDFs accept the
  same query or the UI's `Accept-Language`. Daily report PDF requests now also
  accept `language=ja`; scheduled recipients and existing two-attachment mail
  behavior remain unchanged.
- Japanese PDFs embed a locally bundled SIL-OFL Noto Sans JP font. Font metrics
  storage is created automatically on first use. User text is preserved.

## Verification

| Check | Result |
|---|---|
| `npm run i18n:check` | 1,258 messages, 82 UI files, no reported gaps |
| `npm test -- --reporter=dot` | 56 files, 218 tests passed |
| `npm run build` | Passed, including localization prebuild check |
| Backend PDR / incident / daily report tests | 29 tests, 227 assertions passed |
| Authenticated browser check | 26 checks, no JavaScript exceptions |
| Japanese PDF inspection | Font embedded, Japanese text extracts, fixture user text preserved |

`live-result.json` records six real PDR routes in each language (reports,
coefficients, AOI, incidents, History, synchronization), calculator tabs in each
language, persistence after reload and Japanese mobile layout. Screenshots are
named by language and view. The calculator weather request alone uses a
deterministic response labelled **LOCALIZATION TEST FIXTURE**; authentication,
PDR routes, catalogues and raster availability use the real local pdrdev API.
Sample PDFs are unsaved, clearly labelled fixtures, not actual incident reports.
`pdf-result.json` records extracted Japanese text and preserved user content.

The repository-wide `tsc --noEmit` check initially found existing errors in map,
dataset and test types (for example AWSData table narrowing, GL map engine types,
and DatasetLayer fixture properties). The missing Japanese `fwiBosnian` and AWS
dictionary keys discovered by localization tests were fixed. This task does not
claim a clean repository-wide TypeScript check. Existing React act warnings and
Vite bundle-size warnings are recorded but do not fail the passing checks above.

## Reproduce

From the frontend: `npm run i18n:export`, `npm run i18n:check`, `npm test`, and
`npm run build`. For browser evidence, run the local pdrdev API on 8100 and Vite
on 3000, then `python scripts/verify-localization-live.py`; it uses the existing
development account without printing or persisting its password or creating data.
From the backend, run `php ../nffis-frontend/scripts/verify-localization-pdfs.php`
to regenerate the unsaved fixture PDFs.

## Human review

Use the globe button to cycle EN → BS → JA. Review calculator tabs, edited
parameters, FFMC/DMC/DC help, supplementary indices and saved-audit states.
Check PDR tabs, forms, errors and downloads in each language, and open the
Japanese PDF samples. Scientific symbols, provider/proper names, map attribution
and original user content intentionally retain their original form. Browser
date-input chrome follows the browser/OS locale; application labels and formatted
values follow the selected app language. No production deployment was performed.

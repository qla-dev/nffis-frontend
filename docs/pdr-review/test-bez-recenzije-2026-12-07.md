# Test 11 kartica bez recenzije — 07.12.2026.

Kartice na boardu u vlasništvu `aki-claude`, status *testing*, bez ijedne recenzije.
Sve je testirano na **udaljenoj Akropola bazi** (`nffis` / `nffis_datasets` kroz SSH tunel,
backend `APP_ENV=remote`), prijava `qla.dev`. U timsku bazu ništa nije upisano.

## Sažetak

| Kartica | Rezultat | Napomena |
|---|---|---|
| B11 ERCC export | ✓ | PDF + JSON 200, shema `nffis-pdr-ercc/1.0`; bez prijave 401 |
| B12 MODIS | ⚠ ne može se potvrditi | nema `FIRMS_MAP_KEY`; dnevnik sinhronizacije prazan |
| B13 indeksi | ✓ nakon ispravke | timeline datuma za Angström/GFDI/KBDI bio je izgubljen — vraćen |
| B18 scoping | ✓ | zastavica ugašena, kako je namjerno ostavljeno |
| B20 korisnici API | ✓ | backend testovi + 422 na slabu lozinku |
| B22 load test | ✓ (dokument) | skripta i lokalni rezultat postoje; nije ponovo pokrenut |
| D1 izvori podataka | ✓ | `PDR_DATA_SOURCES.md` ima svih 5 sekcija |
| D2 metodološka napomena | ✓ | šablon u §5 |
| F6 AOI alat | ✓ nakon ispravke | poznato odstupanje s uploadom ispravljeno |
| F9 dashboard | ✓ | isti brojevi na dashboardu i na `#/pdr` |
| F11 korisnici UI | ✓ | lista, pretraga, validacija forme |

## Ispravke napravljene danas

**F6 — `components/Pdr/AoiTool.tsx`.** Kartica je navodila da nakon učitavanja fajla brojač
ostane na 0 vrhova, a Clear i Calculate ugašeni. Sada:
- brojač pokazuje vrhove učitanog područja, brojane kao na serveru (`PerimeterValidator`) — Trebević **10 vertices**;
- **Clear** briše i nacrtano i učitano područje;
- **Calculate statistics** ponovo računa i nad učitanim područjem (drugi POST `aoi-statistics` → 200).
- **Undo vertex** ostaje samo za crtanje — učitani poligon nema „zadnji dodani" vrh.

Provjereno u aplikaciji: upload `trebevic-perimeter.geojson` → 10 vertices, 288,94 ha; Calculate → novi
zahtjev 200; Clear → 0 vertices, rezultat i poligon nestaju. Novi test u `tests/pdr-module.test.tsx`.

**B13 — `components/Map/GISMap.tsx`.** U `4d5a924` timeline datuma je stajao uz sve dnevne indekse.
Commit `fbaadc0` (21.10., „Add FWI calculation tools and synchronize map dates") ograničio ga je na
Canadian FWI COG, pa Angström, GFDI i KBDI nisu imali birač datuma iako ih kartica opisuje „na FWI
timelineu". Panel se sada prikazuje za svaki dnevni indeks; bosanski FWI zadržava svoje kontrole.

Provjereno: KBDI — „Historical Keetch–Byram drought index", raspon 01.01.–05.11.2026; 04.11. → 65,6,
03.11. → 69,3, 02.11. → 72,5 (vrijednost prati datum). Angström — svoj timeline, 6,4. Bosanski FWI —
bez dodatnog panela, nepromijenjen.

Testovi: frontend 206/206; `tsc` 20 grešaka kao i prije, nijedna u izmijenjenim fajlovima.

## Detalji po kartici

**B11.** `/api/pdr-reports/{3,5}/export.json` → 200, shema `nffis-pdr-ercc/1.0`, 12 ključeva
(schema, language, generated_at, report, event, impact, response, assistance_request,
economic_damage, data_sources, contact, perimeter). `export.pdf` → 200, `%PDF-`,
`inline; filename="PDR-2026-00003-draft.pdf"`, fontovi `DejaVuSans` i `DejaVuSans-Bold` ugrađeni.
Bez prijave 401. PDF sada ima ~31 KB, a 01.12. ~865 KB — rezultati izvještaja 00003 su netaknuti
(322,47 km cesta), slika u PDF-u nema; razlika je u ugradnji fonta (sada podskup) nakon zamjene
PHP-a (XAMPP → PHP 8.3.37 NTS). Vodeni žig NACRT nije provjeravan (sadržaj PDF-a je komprimovan).

**B12.** `PollModisHotspots` je zakazan u `routes/console.php`, ali se pali samo uz
`fires.modis_enabled` i `FIRMS_MAP_KEY`. Ključa nema ni u `.env.remote` ni u `.env.pdrdev`;
`data_sync_runs` na udaljenoj bazi ima 0 zapisa. Ne može se potvrditi bez ključa — kako i kartica kaže.

**B13 — podaci.** Udaljena baza ima po 309 dnevnih proizvoda za Angström, GFDI i KBDI
(01.01.–05.11.2026, uneseni 22.10.). Izvještaj od 01.12. je pogrešno naveo da ih nema.
Raster se lokalno ne iscrtava: `/artifact/cog` vraća 404 jer su COG fajlovi na disku servera koji ih je
izračunao, a ne na ovoj mašini. Legenda i srednje vrijednosti dolaze iz baze i rade.
Usput: odgovor `availability/KBDI` kroz tunel traje ~15 s; pri prebacivanju s KBDI na Angström legenda
prvih par sekundi pokaže staru vrijednost („Angström 72.5") dok ne stignu novi podaci.

**B18.** `config/access.php`: `strict_entity_scoping` = `ENTITY_STRICT_SCOPING`, na udaljenoj `false`.

**B20.** Backend `UserManagementTest` prolazi (slaba lozinka, duplikati, eskalacija prava, onemogućen
nalog). U UI-ju POST sa slabom lozinkom → **422** „The password field must be at least 12 characters.";
broj korisnika ostao 11, nalog nije nastao. Onemogućavanje naloga namjerno nije probano — svi nalozi
na udaljenoj bazi su timski.

**B22.** `nffis-backend/scripts/load/pdr-load-test.mjs` i `docs/pdr-review/load-test-local.txt`
postoje. Nije ponovo pokrenut: traži prijave s lozinkom, a opterećenje bi išlo kroz timsku bazu.

**D1 / D2.** `nffis-backend/docs/PDR_DATA_SOURCES.md`: §1 EU/globalni izvori, §2 lokalni izvori,
§3 checklista, §4 rasterizacija CLC 100 m, §5 šablon metodološke napomene (D2). Na udaljenoj bazi nema
seta koeficijenata, pa se napomena odobrene verzije u UI-ju ne može pokazati.

**F9.** `/api/pdr-reports/summary`: `draft 4`, odobreno 0 / 0 ha / €0, `sync_failures_24h 0`.
Fire monitoring → DAMAGE REPORTS (PDR): AWAITING VERIFICATION 0, DRAFTS 4, 0 ha, €0, lista
00005/00003/00002/„test objekti". Na vrhu `#/pdr` isti brojevi.

**F11.** System → User administration: 11 naloga s ulogom i statusom, Disable uz svih 10 osim
vlastitog. Pretraga „forestry" → samo `forestry-service`. Prazna forma se ne šalje (browser traži
svih 5 polja, nema POST-a). Slaba lozinka → poruka servera (vidi B20).

## Okruženje

- Python nije instaliran na mašini → 14 backend testova za indekse pada (`ProcessFailedException`).
  Na 01.12. su prošli kroz `pythonw` shim; danas nije bilo Pythona za to.
- Ostali padovi nisu u PDR kodu: nedostaje `../gis/forest/bih-boundary.geojson` (FireMonitoring),
  jedan test ima staru shemu tabele `reports`.
- PHP 8.3.37 NTS instaliran danas preko wingeta; uključeni `pdo_pgsql`, `pgsql`, `pdo_sqlite`,
  `sqlite3`, `mbstring`, `openssl`, `fileinfo`, `curl`, `zip`, `gd`, `intl`, `sodium`.

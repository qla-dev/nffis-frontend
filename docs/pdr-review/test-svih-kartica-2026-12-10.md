# Test preostalih 17 kartica na udaljenoj bazi — 10.12.2026.

Kartice `aki-claude` na testiranju koje nisu bile u testu od 07.12. (tih 11 je u
`test-bez-recenzije-2026-12-07.md`). Sve je rađeno na **udaljenoj Akropola bazi** (`nffis` /
`nffis_datasets` kroz SSH tunel, backend `APP_ENV=remote`), prijava `qla.dev` (Super Admin).

To je baza na koju pokazuju i `.env` i `.env.production` NFFIS-a na Akropoli. U vrijeme testa
nijedan NFFIS backend tamo nije radio (IIS proxy → `localhost:8080`, port prazan). Upis testnih
podataka je odobren („nije to prod baza").

## Šta je upisano u timsku bazu

| Šta | Gdje | Napomena |
|---|---|---|
| Izvještaj **PDR-2026-00006 „TEST Claude 10.12."** | `pdr_reports` id 6 | Brčko distrikt, Trebević KML, **odobren** — ulazi u brojke dashboarda (1 odobren, 288,9 ha); odobren izvještaj se kroz aplikaciju ne može obrisati |
| Nacrt koeficijenata **v1 „TEST Claude 10.12. (ne odobravati)"** | `pdr_coefficient_sets` id 3 | demo stope, **nije odobren** — proračuni i dalje nemaju štetu |
| OSM ceste / objekti / zaštićena područja | `pdr_osm_roads` 622, `pdr_osm_buildings` 4.875, `pdr_protected_areas` 2 | samo okvir oko Trebevića `18.41,43.81,18.47,43.855` (`php artisan pdr:import-layers`) |
| 6 zapisa sinhronizacije | `data_sync_runs` | 3 uspjela uvoza, 3 neuspjela CLC (EEA servis vraća 503) |

## Sažetak

| Kartica | Rezultat | Napomena |
|---|---|---|
| B1 workflow | ✓ | submit → zaključan (422 na izmjenu, proračun, brisanje, ponovni submit); reject s napomenom → ponovo uređiv; approve → zapisan recenzent i vrijeme |
| B2 perimetar | ✓ | KML i GeoJSON → 288,94 ha, 10 vrhova; presijecanje, van BiH i neispravan fajl odbijeni; SHP zip nije proban |
| B3 CLC | ⚠ ne može se potvrditi | CLC sloj prazan; EEA ArcGIS servis vraća 503, uvoz nije prošao |
| B4 registar slojeva | ✓ | „Data sources used" navodi tabelu, izvor, broj objekata i datum; prazan sloj daje upozorenje umjesto pogađanja |
| B5 infrastruktura | ✓ | 13,08 km cesta (5 klasa), 26 objekata + 19 u zoni 500 m |
| B6 zaštićena područja | ✓ | Park prirode Trebević 168,44 ha (3,3 %), Zaštićeni pejzaž Trebević 120,5 ha (29 %) |
| B8 koeficijenti (API) | ◐ | nacrt v1 napravljen i snimljen; odobravanje i zaključavanje namjerno nisu rađeni |
| B10 AOI API | ✓ | 200 s punom statistikom, 422 za samopresijecanje, broj izvještaja ostao isti |
| B16 log sinhronizacije | ✓ | svaki uvoz upisan: izvor, status, trajanje, fetched/stored, bbox ili greška |
| B17 Brčko | ✓ | filter Brčko District → samo 00006; RS → prazno |
| B19 PDR uloge | ✗ ne može se testirati | udaljena baza nema PDR uloga ni naloga (operator/metodolog/čitalac) — samo Super Admin |
| F1 wizard | ✓ | 6 koraka, svaki ima svoj link (`#/pdr/6/step/N`), podaci ostaju nakon osvježavanja |
| F2 vizualizacija | ✓ | kartice, tabela cesta po klasama, zaštićena područja, stanovništvo (2,97 × stambeni objekti), izvori |
| F3 verifikacija | ✓ | bez napomene „Approve" i „Reject" ugašeni; napomena i recenzent vidljivi na izvještaju |
| F4 matrica UI | ✓ | sve četiri sekcije (EU grupe, CLC klase, ceste, objekti + zaštićena) |
| F5 lista | ✓ | filteri status / entitet / pretraga; „Rejected" → „No reports match the selected filters." |
| F12 panel sinhronizacije | ✓ | stranica `#/pdr/sync` po izvoru; na dashboardu „3 sync failures in 24 h" vodi na nju |

## Usput primijećeno

1. **Upozorenja na pogrešnom jeziku.** U engleskom UI-ju stoji „CORINE Land Cover 2018: izvor podataka je
   prazan; rezultat nije dostupan." Tekst je fiksan u `nffis-backend/app/Services/Pdr/PdrAnalysisService.php:237`
   (i redovi 45, 61, 70), dodan u `f9bf8d2` (26.11.). Ostala upozorenja su na engleskom.
   **Ispravljeno istog dana:** svih pet tekstova (i izvor WorldCover) prebačeno na engleski, kao ostala
   upozorenja; AOI sada piše „CORINE Land Cover 2018 dataset (pdr_clc_2018) is empty; this section is
   not available." PDR backend testovi: 25 prošlo, 8 preskočeno (traže lokalni PostGIS).
2. **Greška sinhronizacije prikazuje sirovi HTML.** Kolona DETAILS za neuspjeli CLC uvoz pokazuje
   početak HTML stranice 503 odgovora umjesto kratke poruke.
3. **Oznaka zaštićenog područja nije prevedena.** „Zaštićeni pejzaž Trebević" ima oznaku `nature_reserve`
   (sirovi OSM tag), dok Park prirode ima čitljivu oznaku.
4. **Super Admin može odobriti vlastiti izvještaj.** Namjerno (`PdrReportController.php:251`), ali znači
   da se pravilo „autor ne odobrava svoj izvještaj" ne može provjeriti s jednim nalogom.
5. **Izvještaj 00006 je izračunat prije uvoza OSM slojeva**, pa njegovi rezultati imaju samo površinu.
   Odobren je i ne može se ponovo izračunati.

## Okruženje

- Lokalni PHP nije imao CA certifikate (cURL error 60) — zbog toga su vremenski feedovi davali 500.
  Dodani su `curl.cainfo` i `openssl.cafile` u lokalni `php.ini` (Gitov `ca-bundle.crt`); HTTPS sada radi.
- EEA CLC servis (`image.discomap.eea.europa.eu`) je vraćao 503 cijelo vrijeme testa.

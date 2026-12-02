# Test naših taskova na udaljenoj (Akropola) bazi — 01.12.2026.

Aplikacija je prebačena s lokalne demo baze na timsku bazu na Akropoli i svi naši
taskovi su ponovo provjereni na njoj.

| Šta | Vrijednost |
|---|---|
| Tunel | `ssh -N -L 15432:127.0.0.1:5432 akropola` (Tailscale) |
| Backend | `APP_ENV=remote` → `http://127.0.0.1:8001` |
| Frontend | `http://localhost:3000` (Vite proxy na 8001) |
| Baza | PostgreSQL 18.4 — `nffis` (korisnici, uloge) + `nffis_datasets` (PDR, slojevi) |
| Migracije | sve 50 iz repoa su izvršene na udaljenoj bazi |

## Kratko

Lanac koda radi i na udaljenoj bazi — validacija perimetra daje iste brojeve kao u demu
(288,94 ha, 10 vrhova), analiza se izvrši u 0,8 s, ERCC export radi za sva tri izvještaja.
Ali **udaljena baza nema PDR podatke ni PDR prava**: analitički slojevi su prazne tabele,
nema ni jednog seta koeficijenata, a moduli `pdr-reports` i `pdr-methodology` ne postoje u
tabeli `modules`, pa u PDR modul može ući samo `qla.dev` (super-admin). Zato se brojevi iz
demo recenzije na njoj ne mogu reprodukovati — ne zbog koda, nego zbog podataka.

Prolazom kroz aplikaciju nađene su i **dvije greške** koje nemaju veze s bazom: prelazak
Mapa → PDR → Mapa ruši aplikaciju u bijeli ekran, a tri indeksa iz B13/F7 (Angström, GFDI,
KBDI) su merge-om ispala iz menija FWI. Obje su opisane u §6.

---

## 1. Dokazano da radi na udaljenoj bazi

| Task | Šta je provjereno | Rezultat |
|---|---|---|
| B2 | `trebevic-perimeter.geojson`, `.kml` i `trebevic.kmz` kroz parser i validator (PostGIS na udaljenoj) | sva tri **288,94 ha i 10 vrhova** |
| B2 | `self-intersection.geojson` | odbijen: *Polygon 1 is self-intersecting.* |
| B2 | `outside-bih.geojson` | odbijen: *The perimeter extends outside Bosnia and Herzegovina.* |
| B3 | klasifikacija nad praznim CLC slojem | ne izmišlja klase: grupa *Nije pokriveno podacima o pokrovu*, 288,94 ha, 100 % |
| B4 | registar izvora | svaki izvor ispisan s tabelom i brojem elemenata (`pdr_clc_2018`, `pdr_osm_roads`, `pdr_protected_areas` — 0) |
| B5 | broj objekata bez pokrivenosti uvoza | `null` i upozorenje *Building data coverage is not verified…*, a ne nula |
| B6 | zaštićena područja | 0 ha uz upozorenje da rezultat ne znači da ih nema |
| B7 | procjena stanovništva | `null` kad nema objekata poznate namjene, uz navedenu metodu (2,97) |
| B9 | proračun bez odobrene matrice | **nema iznosa**, razlog: *No coefficient set has been approved by the methodological team.* |
| B9 | trajanje analize | **0,84 s** (CRD traži ispod 2 min) |
| B11 | ERCC export za sva 3 udaljena izvještaja | shema **`nffis-pdr-ercc/1.0`**, 11 sekcija, PDF **oko 865 KB**, imena `PDR-…-draft.pdf` |
| B11 | SVG karta i legenda | generiše se, legenda 7 klasa |
| B1, B19, B20 | API testovi (sqlite) | `PdrReportTest`, `PdrAnalysisPostgisTest`, `UserManagementTest`, `PdrImportCoverageTest`, `ModisHotspotTest`, `ApiSecurityTest` → **49/49 prolazi** |
| — | zaštita API-ja bez prijave | 8/8 endpointa vraća **401**: `/api/pdr-reports`, `…/export.pdf`, `…/export.json`, `…/summary`, `/api/data-sync-runs`, `/api/pdr-coefficient-sets`, `/api/admin/users` |
| — | frontend | `vite build` prolazi, **205/205** vitest testova, `tsc` bez greške u našim izmijenjenim fajlovima |

Time je zatvoreno i staro otvoreno pitanje s kartice **b11**: export radi, a `401` se dobije
samo kad korisnik nije prijavljen — što je ispravno ponašanje.

## 2. Ne može se testirati na udaljenoj bazi

| Task | Zašto |
|---|---|
| B19 (uloge) | ~~moduli ne postoje~~ **riješeno 02.12.** (vidi §8); ostaje da nema `qa.*` naloga — testira se postojećim ulogama |
| B17 (Brčko) | modul `bd` ne postoji na udaljenoj; postoje samo `fbih` i `rs` |
| B3 (CLC) | `pdr_clc_2018` ima 0 redova |
| B5 (ceste, objekti) | `pdr_osm_roads` i `pdr_osm_buildings` imaju 0 redova |
| B6 | `pdr_protected_areas` ima 0 redova |
| B8, F4 | `pdr_coefficient_sets` ima **0** setova — nema ni nacrta ni odobrene verzije |
| B9 (iznos) | bez koeficijenata nema štete, pa ni dashboard ne može pokazati iznos |
| B16, F12 | `data_sync_runs` je **prazna** — dnevnik sinhronizacije nema ni jedan red |
| B12 (MODIS) | nema `FIRMS_MAP_KEY` i nema MODIS unosa u dnevniku |
| B13, F7 | dvostruko: u `fire_weather_products` postoji samo FWI familija (FFMC, DMC, DC, ISI, BUI, FWI, DSR), **nema ANGSTROM, GFDI ni KBDI** proizvoda — a i da ih ima, slojevi se ne mogu uključiti jer nisu u meniju (§6.2) |
| F9 | 0 odobrenih izvještaja, pa su sve kartice sažetka nule |
| B22 | load test traži prijavu (vlastita Sanctum sesija po korisniku) |
| B18 | i dalje namjerno ugašeno, čeka odluku koja uloga dobija koji entitet |

## 3. Zatečeno stanje udaljene baze

**Izvještaji (`nffis_datasets.pdr_reports`) — sva tri su nacrti:**

| # | Referenca | Entitet | Površina | Proračun |
|---|---|---|---|---|
| 1 | — | shared | 3.490,23 ha | 23.10.2026. |
| 2 | PDR-2026-00002 | fbih | nema perimetra | nema |
| 3 | PDR-2026-00003 | fbih | 17.833,32 ha | 26.11.2026. |

**Nalozi (11, svi aktivni):** `qla.dev` (super-admin), `jica`, `ministry-of-security`,
`editor`, `civil-protection`, `hydrometeorological-institute`, `forestry-service`,
`emergency-services`, `public`, `ministry-of-fbih`, `ministry-of-rs`.
Svaka uloga je imala 16 prava, ni jedno PDR; od 02.12. ih ima 18 (vidi §8).

**Slojevi:** `bih_administrative_boundaries` 142 reda (osnova za planirani autofill
općina i kantona), sve `pdr_*` analitičke tabele 0 redova.

## 4. Nalazi koje treba riješiti

1. **PDR moduli i prava nisu na udaljenoj bazi.** Nisu dio migracija nego seedera
   `RoleAndModuleSeeder`, a njega niko nije pokrenuo tamo. Dok se ne pokrene, PDR modul je
   dostupan samo super-adminu.
   **Pažnja:** taj seeder uz module i prava radi i `syncDatasetEntityMetadata()`, koji
   **prepisuje `jurisdiction` svakom redu u `nffis_dataset_layers`** (klasifikuje ga iz
   imena sloja). Na timskoj bazi ga zato ne treba pokretati naslijepo — ili prvo dogovor s
   Vedadom, ili ubaciti samo redove za module i prava.
2. **Izvještaj #3 je računat kodom kojeg nema u našem repou.** Njegovi zapisani izvori
   glase *„OpenStreetMap — postojeći NFFIS GIS sloj cesta (id 38)"*, a tabele
   `gis osm roads free 1`, `gis osm buildings a free 1` i `Zasticena podrucja pol` — taj
   tekst ne postoji ni u jednoj grani `nffis-backend`. Znači postoji verzija analize koja
   PDR skupove mapira na postojeće NFFIS slojeve umjesto na `pdr_*` tabele. To treba
   razjasniti s Vedadom; to je i razlog zašto njegov proračun ima 322 km cesta i 2.102
   objekta, a naš nad istom bazom 0.
3. **Python na ovoj mašini je pokvaren.** `…\Python312\python.exe` je od **22.10.2026.**
   tekstualni fajl od **29 bajta** sa sadržajem `graphify-out\.graphify_python`. Zbog toga
   pada **12 backend testova** (Angström, GFDI, KBDI, FWI worker) i ne može se pokrenuti
   fire-intelligence worker. `pythonw.exe`, `python312.dll` i `Lib` su neoštećeni, pa je
   popravka *Repair* instalacije Python 3.12.
4. **Nema `../gis/forest/bih-boundary.geojson`** na ovoj mašini, pa pada 10 testova u
   `FireMonitoringTest`.
5. **Tri testa padaju na sqlite shemi** (`table reports has no column named status`):
   `FireIntelligenceTest` (2) i `FireMonitoringTest` (1). Nije PDR, ali treba pogledati.

6. **Aplikacija se ruši na putanji Mapa → PDR → Mapa** (vidi §6).
7. **Angström, GFDI i KBDI nisu u meniju FWI** — merge `22b5bd6` ih je izgubio (vidi §6).

Nalazi 3–5 nisu u našim taskovima i ne tiču se koda PDR modula — to je stanje mašine.

## 5. UI provjeren u aplikaciji (prijava kao `qla.dev`, 01.12.)

| Task | Rezultat |
|---|---|
| F1 | ✓ svih 6 koraka se otvara na izvještaju #3; podaci se čuvaju između koraka (općina, kanton, lokalitet, intervencija). Korak 4 javlja *Geometry is valid and inside Bosnia and Herzegovina · 17.833,32 ha · 4 vertices*, korak 6 daje pregled i dugme za predaju |
| F2 | ✓ sve sekcije popunjene stvarnim podacima: 17.833,32 ha, 322,47 km cesta (+64,7 km bafer), 2.102 objekta (+624), tabela po klasama cesta, izvori s tabelama i brojem elemenata, *Calculated in 1.7 s* |
| F5 | ✓ lista 3 nacrta s referencom, entitetom i površinom; filter FBiH → 2 zapisa, *Approved* → **No reports match the selected filters.** |
| B17 | ✓ *Brčko District* postoji i u filteru liste i u izboru entiteta na koraku 1 (prazan rezultat jer nema takvih izvještaja) |
| F9 | ✓ sažetak na vrhu `#/pdr` i na Fire monitoring dashboardu: AWAITING VERIFICATION 0, DRAFTS 3, APPROVED BURNT AREA 0 ha, APPROVED DAMAGE €0 — tačno prema bazi. Na dashboardu se učita sa zakašnjenjem (poslije podataka o požarima) |
| B9, B3, B6, B7 | ✓ zaštite su vidljive i u UI-ju: *Economic damage is not available: No coefficient set has been approved…*, *Not covered by land-cover data 100 %*, stanovništvo i objekti kao `—`, uz upozorenje o pokrivenosti uvoza |
| B11 | ✓ oba exporta kroz prijavljenu sesiju: PDF **200, 865 KB**, `inline; filename="PDR-2026-00003-draft.pdf"`; JSON **200**, shema `nffis-pdr-ercc/1.0`, 11 sekcija |
| B10, F6 | ✓ crtanje po mapi: brojač 0 → 4 vrha, **Undo vertex** vraća na 3, **Calculate statistics** vraća punu analizu (308.277,32 ha), **Clear** briše i poligon i rezultat. Nakon proračuna u listi su i dalje 3 izvještaja — AOI ne upisuje ništa |
| F4 | ✓ ekran se otvara s objašnjenjem i dugmetom *New draft version*; nema verzija jer baza nema ni jedan set |
| F12 | ✓ *No synchronisation runs recorded yet.* i zaglavlje tabele — prazno stanje uredno |
| F11 | ✓ 11 naloga s imenom, korisničkim imenom, e-mailom, ulogom i statusom; filteri po ulozi i statusu, pretraga, *New user*. Vlastiti red (`qla.dev`) nema dugme **Disable** i ima zaključan izbor uloge — pravilo iz B20 se vidi u UI-ju |
| F7 | **✗ pada** — u meniju FWI su samo *Off*, *Bosnian NFFIS FWI (original)*, *Canadian FWI COG (EFFIS scale)* i *Pyretechnics spread (test)*. Nema Angström, GFDI ni KBDI |

Timeline (datumi, ←/→, Play/Pause, klizač) i legenda *Bosnian NFFIS FWI · original formula*
rade; `BH FWI` natpis je ispravan.

Nije testirano jer traži prava kojih na udaljenoj bazi nema ili upis u timsku bazu:
**F3** (verifikacija), **B1** (workflow predaja/odobravanje), **B19** (uloge), **B8**
(nova verzija koeficijenata), **B22** (load test).

## 6. Dvije greške nađene u aplikaciji — **obje popravljene 01.12.**

### 6.1 Mapa → PDR → Mapa ruši aplikaciju (bijeli ekran)

Ponovljeno dva puta od dva pokušaja. `#root` ostane prazan, pomaže samo F5.

```
Uncaught TypeError: Cannot read properties of undefined (reading 'appendChild')
  at NewClass._initContainer (leaflet)
  at NewClass.onAdd → _layerAdd → addLayer (react-leaflet)
  at commitHookPassiveMountEffects
```

Uzrok: panes se prave u `useEffect` u [`components/Map/GISMap.tsx`](../../components/Map/GISMap.tsx)
(`ensurePane(DATASET_LAYER_PANE, …)`), a React efekte djece pokreće **prije** roditeljskih.
Pri prvom učitavanju podaci sloja još nisu stigli pa pane postoji na vrijeme; pri povratku
na mapu podaci su u kešu, sloj se montira odmah i `map.getPane(DATASET_LAYER_PANE)` vrati
`undefined`. Pogađa naloge koji imaju aktivan dataset sloj — `qla.dev` ima sloj 3296.
**Nije iz naših izmjena** — ni jedna od njih ne dira panes ni dataset slojeve.

**Popravljeno:** pravljenje panea je izdvojeno u funkciju `ensureMapPanes(map)` i poziva se
iz `ref` callbacka na `<MapContainer>`. Taj callback React izvršava u commit fazi, prije
pasivnih efekata djece, pa panes uvijek postoje kad se sloj montira. Efekt na `[map]` je
ostao kao zaštita. Provjereno u aplikaciji: Mapa → PDR → Mapa sada prolazi, mapa se vrati
sa sva četiri panea i konzola je čista (prije: pad 2 od 2 puta).

### 6.2 Tri indeksa su ispala iz menija FWI

[`components/Map/MapControls.tsx`](../../components/Map/MapControls.tsx) uvozi
`SUPPLEMENTARY_INDICES` i nigdje ga ne koristi; niz s opcijama menija ima samo *Off*,
`FWI_BOSNIAN` i `FIRE_INTELLIGENCE_FWI`. U commitu `4d5a924` (B13/F7) su na linijama
388–390 bila i tri unosa — `MapLayer.FWI_ANGSTROM`, `FWI_GFI` i `FWI_KBDI`. Broj
pojavljivanja `SUPPLEMENTARY_INDICES` po commitima: `4d5a924` → 4, `fbaadc0` → 0,
merge `22b5bd6` → **1** (ostao samo import). Isti merge koji je zadržao import odbacio je
tijelo menija, pa se ta tri sloja ne mogu uključiti iz aplikacije — iako su komponente
(`AngstromHeatLayer`, `GFIHeatLayer`, `KBDIHeatLayer`), skale i serverski proizvodi tu.
Ista vrsta gubitka kao `FWI_LEGEND_SCALE` u `fbaadc0`.

**Popravljeno:** tri reda su vraćena u niz menija, s natpisima iz `SUPPLEMENTARY_INDICES`
(dvojezično). Provjereno u aplikaciji: meni sada nudi *Angström index*, *Grass fire index
(GFDI)* i *Keetch–Byram drought index*; odabir KBDI prebaci legendu na
*Keetch–Byram drought index · Keetch & Byram 1968 · mm* sa skalom **0–203,2**, bez greške.
Slojevi su prazni jer udaljena baza nema te proizvode (§2).

### Usput potvrđeno: naša ispravka legende je neophodna

Kad se naše četiri nekomitovane izmjene privremeno sklone (`git stash`), mapa se **uopšte
ne učita**: `Uncaught TypeError: Cannot read properties of undefined (reading 'map')` u
`GISMap.tsx`. To je tačno onaj bijeli ekran zbog izgubljenog `FWI_LEGEND_SCALE`. Znači
svako ko danas povuče `main` s GitHuba dobije mapu koja ne radi. Izmjene su vraćene
(`git stash pop`), radno stablo je u istom stanju kao prije testa.

## 7. Proba cijelog toka na udaljenoj bazi (02.12.2026.)

Prošli smo cijeli put kojim ide prezentacija, klikom kroz aplikaciju, prijavljeni kao
`qla.dev`. **Mehanika radi od početka do kraja, bez ijedne greške.**

| Korak | Rezultat |
|---|---|
| Novi izvještaj (`#/pdr/new`) | kreiran **PDR-2026-00004**, FBiH, DRAFT; numeracija se nastavila na postojeća tri |
| Upload perimetra | `trebevic-perimeter.geojson` kroz input komponente → *Geometry is valid and inside Bosnia and Herzegovina.* **288,94 ha · 10 vrhova** |
| Spremanje perimetra | zaglavlje prešlo na „FBiH · 288.94 ha"; korak 4 zapisao izvor `upload_geojson · trebevic-perimeter.geojson · v1` |
| Metapodaci | svih 19 polja primljeno i sačuvano; korak 6 ih prikazuje |
| Proračun | izvršen za **0,6 s** |
| Matrica koeficijenata | *New draft version* otvara uređivač s **39 polja** u četiri sekcije; snimanje radi |
| Predaja | status **AWAITING VERIFICATION**, pojavio se panel verifikacije |
| Verifikacija | **Approve** i **Reject** zaključani dok je napomena prazna, otključaju se čim se upiše |
| Odobravanje | status **APPROVED**, nestala sva dugmad za izmjenu |
| Export odobrenog | PDF **200**, ime `PDR-2026-00004-approved.pdf` (bez „draft"); JSON **200**, shema `nffis-pdr-ercc/1.0`, status `approved` |
| Dashboard | odmah pokazao 1 odobren izvještaj i 288,94 ha |

**Ali brojeva nema.** Čim je proračun pokrenut, ekran je ispisao četiri reda:

> CORINE Land Cover 2018: izvor podataka je prazan; rezultat nije dostupan.
> Road network: izvor podataka je prazan; rezultat nije dostupan.
> Buildings: izvor podataka je prazan; rezultat nije dostupan.
> Protected areas: izvor podataka je prazan; rezultat nije dostupan.

Ispod toga 288,94 ha i svuda crtica — ceste, objekti, stanovništvo, zaštićena područja i
šteta. Dashboard je pokazao **€0**. PDF odobrenog izvještaja ima **31 KB** umjesto 865 KB
kao onaj Vedadov, jer karta nema šta da iscrta. Zaključak: za prezentaciju treba lokalna
baza (CLC, ceste, objekti, odobrena matrica v3), a udaljena služi kao dokaz da modul radi
i nad timskim podacima.

Tri zapažanja iz probe:

1. Poruke o praznim izvorima dolaze sa servera **na bosanskom** iako je UI na engleskom.
2. Odobravanje je prošlo jer je `qla.dev` super-admin — **pravilo četiri oka se tako
   zaobilazi**. Za demo tog pravila treba drugi nalog s `pdr-methodology` pravom, kojeg na
   ovoj bazi nema.
3. Odobren izvještaj se **ne može obrisati kroz aplikaciju** (`destroy` dozvoljava samo
   nacrte), pa čišćenje ide direktno u bazi.

**Počišćeno:** probni izvještaj i nacrt koeficijenata (`PROBA 02.12. — ilustrativne stope`)
su obrisani uz provjeru po id-u i nazivu. Baza je vraćena na zatečeno stanje: tri nacrta,
nula setova koeficijenata, dashboard na nuli. Postojeća tri izvještaja nisu dirana.

## 8. PDR moduli i prava dodani na udaljenu bazu (02.12.2026.)

Odluka je da se **sve testira na udaljenoj bazi**, pa je nedostatak PDR prava postao
prepreka: bez njih je modul vidio samo super-admin, a uloge, ekran verifikacije i pravilo
četiri oka nisu se mogli provjeriti ni na koji način.

U `modules` su dodana dva reda — `pdr-reports` (#17) i `pdr-methodology` (#18), grupa PDR — i
22 reda u `role_permissions`, po dva za svaku od 11 uloga. Matrica je **prepisana iz
`RoleAndModuleSeeder::defaultPermissions()`**, dakle iz vašeg vlastitog raspored po CRD-u;
sam seeder **nije** pokrenut jer usput prepisuje `jurisdiction` svim redovima u
`nffis_dataset_layers`.

| Uloga | `pdr-reports` | `pdr-methodology` |
|---|---|---|
| `civil-protection`, `emergency-services` | pregled, kreiranje, izmjena, brisanje | — |
| `editor`, `forestry-service` | pregled, kreiranje, izmjena, brisanje | pregled i izmjena (odobravanje) |
| `jica`, `ministry-of-security`, `ministry-of-fbih`, `ministry-of-rs` | samo pregled | — |
| `hydrometeorological-institute`, `public` | — | — |
| `super-admin` | sve | sve |

Provjereno poslije upisa: svaka uloga ima 18 prava umjesto 16; PDR modul može otvoriti devet
uloga, a odobravati `editor`, `forestry-service` i super-admin. Postojeća prava nisu dirana —
skripta dodaje samo ono čega nema.

**Posljedica za tim:** PDR modul se od sada vidi i ostalim nalozima na toj bazi, ne samo
`qla.dev`. Ako treba vratiti, briše se 22 reda iz `role_permissions` i dva iz `modules`.

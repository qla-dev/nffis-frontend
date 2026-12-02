# Novi opisi kartica za board (06.11.2026.)

Svaka kartica dobija isti raspored: **Problem → Prije → Sada → Gdje testirati → Očekivano**.
Blokovi su razdvojeni HTML komentarom s imenom kartice da ih skripta
`board-update-descriptions.mjs` može upisati bez prepravljanja rukom.

Obuhvat: 17 kartica agenta `aki-claude` na traci *Na testiranju* koje još nemaju recenziju.

<!-- TASK: pdr-f01-wizard -->
**Problem:** PDR izvještaj se radio van sistema, u Wordu i Excelu. Nije bilo vođenog unosa od incidenta do gotovog izvještaja, pa je svaki izvještaj izgledao drukčije i lako se preskakao obavezan podatak.

**Prije:** nije postojao ni jedan PDR ekran. Aplikacija je imala mapu, požare i prijave incidenata.

**Sada:** wizard od 6 koraka — Incident → Perimetar → Metapodaci → Validacija → Proračun → Izvještaj. Svaki korak ima svoj URL i pamti unos, pa se posao može prekinuti i nastaviti.

**Gdje testirati:** nalog `qa.operator` → `http://localhost:3000/#/pdr/new`, pa kroz `#/pdr/{id}/step/2` do `step/6`.

**Očekivano:** svih 6 koraka prolazi; vraćanje nazad ne gubi unesene podatke; 6. korak prikaže kompletan pregled s dugmetom za predaju.

---
Kod: grana `feature/pdr-module`. Nalozi `qa.admin`, `qa.operator`, `qa.methodologist`, `qa.reader` — lozinka nije u repou (lokalna `pdrdev` baza). Puni log: `nffis-frontend/docs/pdr-review/README.md`.

<!-- TASK: pdr-b01-izvjestaj-workflow -->
**Problem:** nije bilo evidencije PDR izvještaja ni njihovog stanja. Nije se znalo koji je izvještaj nacrt, koji je predan i ko ga je odobrio, niti je postojala zabrana da autor sam odobri svoj izvještaj.

**Prije:** nije postojala tabela `pdr_reports` ni API. Izvještaji su živjeli kao fajlovi po mailovima.

**Sada:** tabela i API `/api/pdr-reports` (lista, kreiranje, izmjena, brisanje nacrta, predaja, verifikacija). Status ide nacrt → računat → predan → odobren/odbijen. Princip četiri oka: autor ne može odobriti vlastiti izvještaj (osim super-admina). Sve je ograničeno na entitet korisnika.

**Gdje testirati:** `qa.operator` napravi i preda izvještaj → `qa.methodologist` ga odobri na `http://localhost:3000/#/pdr/{id}`.

**Očekivano:** poslije predaje operater nema više ni jedno dugme za izmjenu. Kad se istim nalogom (`qa.operator`) pokuša odobriti vlastiti izvještaj, sistem to odbije.

---
Kod: grana `feature/pdr-module`. Nalozi `qa.admin`, `qa.operator`, `qa.methodologist`, `qa.reader` — lozinka nije u repou (lokalna `pdrdev` baza). Puni log: `nffis-frontend/docs/pdr-review/README.md`.

<!-- TASK: pdr-f03-metodoloska-verifikacija -->
**Problem:** odobravanje izvještaja je bilo neformalno — bez ekrana na kojem metodolog vidi šta odobrava i bez pisanog obrazloženja. Poslije se nije moglo rekonstruisati zašto je neki iznos prihvaćen.

**Prije:** nije postojao ekran verifikacije; odobravanje se dogovaralo mailom ili telefonom.

**Sada:** ekran za Ulogu 3 s rezultatima proračuna, korištenim izvorima podataka i poligonom. Napomena je **obavezna** i za odobravanje i za odbijanje; uz odluku se zapisuje ime metodologa i vrijeme.

**Gdje testirati:** nalog `qa.methodologist` → `http://localhost:3000/#/pdr/{id}` na izvještaju koji je u statusu *predan*.

**Očekivano:** dok je polje napomene prazno, dugmad **Approve** i **Reject** su ugašena. Kad se napomena upiše, odobravanje radi i na izvještaju se vidi ko je i kada odobrio.

---
Kod: grana `feature/pdr-module`. Nalozi `qa.admin`, `qa.operator`, `qa.methodologist`, `qa.reader` — lozinka nije u repou (lokalna `pdrdev` baza). Puni log: `nffis-frontend/docs/pdr-review/README.md`.

<!-- TASK: pdr-b19-pdr-uloge -->
**Problem:** CRD traži tri nivoa pristupa PDR-u: Uloga 2 (operativa) kreira, Uloga 3 (metodologija) odobrava, Uloga 5 (donosilac odluka, MoS) čita **samo odobrene** izvještaje. Tog razdvajanja nije bilo, pa bi svako s pristupom vidio i tuđe nacrte.

**Prije:** RBAC je postojao za požare i slojeve, ali PDR modul i njegova prava nisu postojali.

**Sada:** moduli `pdr-reports` (Uloga 2 kreira, Uloga 5 vidi samo odobrene) i `pdr-methodology` (Uloga 3 odobrava ili odbija), provučeni i kroz API i kroz UI.

**Gdje testirati:** nalog `qa.reader` → `http://localhost:3000/#/pdr`, pa probaj otvoriti nacrt direktnim linkom `#/pdr/5`.

**Očekivano:** lista prikazuje samo odobrene izvještaje i nema dugmeta **New report**. Nacrt se ni preko direktnog linka ne otvori (404), a pokušaj kreiranja vrati 403 — podaci se ne kreiraju.

---
Kod: grana `feature/pdr-module`. Nalozi `qa.admin`, `qa.operator`, `qa.methodologist`, `qa.reader` — lozinka nije u repou (lokalna `pdrdev` baza). Puni log: `nffis-frontend/docs/pdr-review/README.md`.

<!-- TASK: pdr-b02-perimetar-upload -->
**Problem:** perimetar opožarenog područja dolazi s terena kao SHP ili KML, a sistem ga nije mogao primiti. Još gore, neispravna geometrija (samopresijecanje, pogrešan koordinatni sistem) daje besmislenu površinu, a na njoj se računa šteta u milionima eura.

**Prije:** perimetar se mogao samo crtati u aplikaciji. Nije bilo uploada, nije bilo validacije ni provjere da je poligon unutar BiH.

**Sada:** prima zipovani SHP (+`.prj`), KML, KMZ, GeoJSON i nacrtani poligon → 4326 MultiPolygon. Automatski zatvara prstenove; odbija samopresijecanje, rupe van vanjske granice, preklapanje dijelova, koordinate koje nisu lon/lat i poligone van BiH. Na PostGIS-u radi reprojekciju (`source_srid`) i `ST_IsValid`. Površina je geodetska, u ha. Dodana i zaštita od zip-bombe (maks. 50 MB po datoteci u arhivi).

**Gdje testirati:** `qa.operator` → `http://localhost:3000/#/pdr/{id}/step/2` → **Upload file**. Testni fajlovi: `docs/pdr-review/fixtures/trebevic-perimeter.geojson` i `.kml`, a za negativne slučajeve `docs/pdr-review/browser-qa-2026-10-22/self-intersection.geojson` i `outside-bih.geojson`.

**Očekivano:** oba ispravna fajla daju **288,94 ha i 10 vrhova**. Oba neispravna budu odbijena uz jasnu poruku, bez spremanja. Provjeri i **Draw on map** (minimalno 3 tačke).

---
Kod: grana `feature/pdr-module`. Nalozi `qa.admin`, `qa.operator`, `qa.methodologist`, `qa.reader` — lozinka nije u repou (lokalna `pdrdev` baza). Puni log: `nffis-frontend/docs/pdr-review/README.md`.

<!-- TASK: pdr-b10-aoi-endpoint -->
**Problem:** tražena je brza procjena za proizvoljno područje — npr. „šta je sve u ovoj zoni" prije nego se zna hoće li uopšte biti izvještaja. Svaka analiza je morala biti vezana na postojeći izvještaj, pa su se kreirali prazni izvještaji samo da bi se nešto izračunalo.

**Prije:** nije postojalo. `FireImpactService` je radio isključivo nad perimetrom evidentiranog požara.

**Sada:** endpoint koji za ad-hoc poligon vrati istu analizu kao izvještaj (CLC klase, ceste, objekti, stanovništvo, zaštićena područja, šteta), **bez ikakvog upisa** u bazu izvještaja.

**Gdje testirati:** nalog `qa.admin` → `http://localhost:3000/#/pdr/aoi` → nacrtaj poligon ili učitaj fajl → **Calculate statistics**. Pa otvori `#/pdr` i pogledaj listu.

**Očekivano:** statistika se prikaže u panelu, a u listi izvještaja se **ne pojavi** novi zapis. Neispravna geometrija bude odbijena istom validacijom kao u wizardu.

---
Kod: grana `feature/pdr-module`. Nalozi `qa.admin`, `qa.operator`, `qa.methodologist`, `qa.reader` — lozinka nije u repou (lokalna `pdrdev` baza). Puni log: `nffis-frontend/docs/pdr-review/README.md`.

<!-- TASK: pdr-f06-aoi-alat -->
**Problem:** analitičaru treba alat na mapi: nacrtaj područje i odmah vidi statistiku, bez ikakve procedure i bez kreiranja izvještaja.

**Prije:** nije postojao.

**Sada:** ekran AOI s crtanjem po mapi (brojač vrhova, Undo vertex, Clear), uploadom datoteke i panelom statistike ispod mape.

**⚠ Poznato odstupanje — ovo je glavna stvar koju treba potvrditi:** kad se područje **učita iz datoteke** (KML/KMZ/GeoJSON), analiza se prikaže i površina je tačna, ali brojač ostane `0 vertices`, a dugmad **Clear**, **Undo vertex** i **Calculate statistics** ostanu ugašena. Učitani poligon se tim kontrolama ne može ni obrisati ni ponovo proračunati — jedino klikom na mapu. Crtanje po mapi radi ispravno. Mjesto u kodu: `components/Pdr/AoiTool.tsx`.

**Gdje testirati:** nalog `qa.admin` → `http://localhost:3000/#/pdr/aoi`.
1. Nacrtaj poligon s 3+ vrha → brojač raste, Undo i Clear rade, Calculate daje rezultat.
2. Učitaj `docs/pdr-review/fixtures/trebevic-perimeter.kml`.

**Očekivano:** korak 1 prolazi. U koraku 2 analiza se prikaže (288,94 ha), ali kontrole ostanu ugašene — ako je tako, to zapiši i kartica ide na ispravku.

---
Kod: grana `feature/pdr-module`. Nalozi `qa.admin`, `qa.operator`, `qa.methodologist`, `qa.reader` — lozinka nije u repou (lokalna `pdrdev` baza). Puni log: `nffis-frontend/docs/pdr-review/README.md`.

<!-- TASK: pdr-b11-ercc-export -->
**Problem:** izvještaj za ERCC/UCPM ima propisana obavezna polja i mora biti dvojezičan, a radio se ručno u Wordu za svaki slučaj iznova. Osim toga nije postojao mašinski čitljiv oblik koji bi se mogao poslati dalje.

**Prije:** postojao je samo PDF prijave incidenta (dompdf), bez ERCC strukture, bez karte i bez JSON-a.

**Sada:** `export.pdf` i `export.json` (shema `nffis-pdr-ercc/1.0`). PDF sadrži sve obavezne sekcije — događaj, kartu, CLC tabelu, infrastrukturu, stanovništvo, zaštićena područja, štetu, intervenciju, traženu pomoć, kontakt i **izvore podataka** — plus SVG kartu perimetra preko CLC-a, cesta i zaštićenih područja. Dvojezično BS + EN. Dok izvještaj nije odobren, PDF nosi vodeni žig **NACRT**.

**Gdje testirati:** nalog `qa.reader` ili `qa.admin` → `http://localhost:3000/#/pdr/{id}` odobrenog izvještaja → dugmad **ERCC report (PDF)** i **ERCC data (JSON)**. Gotov primjer za uporedbu: `docs/pdr-review/exports/PDR-2026-00001-approved.pdf` i `.json`.

**⚠ Provjeriti prvo ovo:** 22.10.2026. su oba linka otvarala novi tab s odgovorom `{"message":"Unauthenticated."}` i fajl se nije dobio. Istu grešku je 04.11. prijavio i Vedad na PDF-u incidenta (kartica `pdr-pdf-unauthenticated-20261104`, sada u *Done*), ali **ni u jednom repou nema commita koji to rješava** — pa je vrlo vjerovatno da i dalje ne radi. Ako se ponovi, kartica ide na ispravku i sadržaj PDF-a se ne može ni ocijeniti.

---
Kod: grana `feature/pdr-module`. Nalozi `qa.admin`, `qa.operator`, `qa.methodologist`, `qa.reader` — lozinka nije u repou (lokalna `pdrdev` baza). Puni log: `nffis-frontend/docs/pdr-review/README.md`.

<!-- TASK: pdr-b20-upravljanje-korisnicima -->
**Problem:** nalozi su se dodavali ručno u bazi, a nije postojao način da se nalog **onemogući** — zaposlenik koji ode zadržava pristup. Nije bilo ni zaštite da korisnik ne može sam sebi mijenjati ulogu.

**Prije:** korisnici su postojali, ali bez admin API-ja. Svaka promjena je išla kroz SQL.

**Sada:** `/api/admin/users` — lista, kreiranje, izmjena, onemogući/omogući, dodjela uloge. Jaka lozinka (min. 12 znakova, slova i brojevi). Samo super-admin može dodijeliti ulogu super-admina ili mijenjati super-admin naloge. Korisnik ne može onemogućiti sebe niti promijeniti vlastitu ulogu. Onemogućenom nalogu se **odmah prekida i otvorena sesija** (middleware `active-user`).

**Gdje testirati:** nalog `qa.admin` → zupčanik **System** u lijevoj traci.
1. Onemogući nalog `qa.reader` (**Disable**).
2. Odjavi se i probaj se prijaviti kao `qa.reader`.
3. Vrati ga na **Active** i prijavi se ponovo.

**Očekivano:** u koraku 2 prijava bude odbijena s porukom da je nalog onemogućen; u koraku 3 prijava prolazi normalno. Nalog `qa.disabled` je već onemogućen, pa služi za brzu provjeru bez diranja ostalih.

---
Kod: grana `feature/pdr-module`. Nalozi `qa.admin`, `qa.operator`, `qa.methodologist`, `qa.reader` — lozinka nije u repou (lokalna `pdrdev` baza). Puni log: `nffis-frontend/docs/pdr-review/README.md`.

<!-- TASK: pdr-f11-korisnici-ui -->
**Problem:** administracija korisnika je postojala samo kao API — bez ekrana je svaka promjena naloga tražila programera.

**Prije:** nije postojao ekran za korisnike.

**Sada:** lista korisnika s pretragom i prikazom uloge, forma za novi nalog s validacijom (prazna polja i slaba lozinka se odbijaju uz poruku) i **Disable/Enable** direktno iz liste.

**Gdje testirati:** nalog `qa.admin` → zupčanik **System** → **Users**.
1. Pretraži korisnika po imenu.
2. **New user** → pošalji praznu formu, pa probaj kratku lozinku (npr. `abc`).
3. Klikni **Disable** na nekom nalogu, pa **Enable**.

**Očekivano:** prazna forma se ne pošalje; slaba lozinka bude odbijena uz objašnjenje šta se traži; status naloga se promijeni odmah u listi, bez osvježavanja stranice.

---
Kod: grana `feature/pdr-module`. Nalozi `qa.admin`, `qa.operator`, `qa.methodologist`, `qa.reader` — lozinka nije u repou (lokalna `pdrdev` baza). Puni log: `nffis-frontend/docs/pdr-review/README.md`.

<!-- TASK: pdr-b13-indeksi-server -->
**Problem:** Angström, GFDI i KBDI su se računali **u browseru**, po heuristici, iz nekoliko AWS tačaka. To znači: rezultat zavisi od toga ko i kad otvori mapu, nema historije, ne pokriva cijelu BiH i ne odgovara objavljenim naučnim formulama. Takav broj se ne može staviti u izvještaj.

**Prije:** `GISMap.tsx` je računao indekse na klijentu i iz browsera vukao Open-Meteo. Nije bilo rastera ni arhive — jučerašnja vrijednost se nije mogla ponovo dobiti.

**Sada:** dnevni **serverski** proizvodi za cijelu BiH (mreža 0,1°), svaki kao zapis u `fire_weather_products` s COG i GeoJSON artefaktom i historijom, isto kao FWI. Objavljene formule: Angström (Chandler i sar. 1983), GFDI (McArthur Mk3; Noble, Bary i Gill 1980), KBDI (Keetch i Byram 1968, metrički 0–203,2 mm, **stateful** — stanje po tački se prenosi na sljedeći dan). Nema novog povlačenja s Open-Meteo: koriste iste satne podatke koje FWI već skida. Pretpostavke (stepen sušenja trave, godišnje padavine) su u `config/fire_intelligence.php` i svaki proizvod nosi upozorenje o njima.

**Gdje testirati:** nalog `qa.admin` → mapa → meni **FWI** u gornjoj traci → **Angströmov indeks**, **Indeks požara trave (GFDI)**, **Keetch–Byram indeks suše**.

**Očekivano:** u jednom trenutku je aktivan jedan sloj opasnosti, a svi dijele isti timeline datuma. Legenda prikazuje skalu i klase izabranog indeksa (KBDI 0–203,2 mm). Promjena datuma mijenja srednju vrijednost i boju rastera; **Play** animira datume.

**Napomena:** lokalni podaci su **sintetički** (demo worker, na ovoj mašini nema GDAL-a), pa brojevi nisu stvarno vrijeme — provjerava se da lanac radi, ne tačnost prognoze.

---
Kod: grana `feature/pdr-module`. Nalozi `qa.admin`, `qa.operator`, `qa.methodologist`, `qa.reader` — lozinka nije u repou (lokalna `pdrdev` baza). Puni log: `nffis-frontend/docs/pdr-review/README.md`.

<!-- TASK: pdr-f09-dashboard -->
**Problem:** rukovodilac nije imao jedan ekran sa stanjem PDR-a. Da bi se saznalo koliko izvještaja čeka verifikaciju i kolika je ukupna šteta ove godine, moralo se otvarati izvještaj po izvještaj i sabirati ručno.

**Prije:** dashboard je prikazivao požare i satelitske detekcije, ali ništa o izvještajima o šteti.

**Sada:** `/api/pdr-reports/summary` → broj izvještaja po statusu, odobrena površina i šteta ove godine, lista posljednjih izvještaja i greške sinhronizacije u 24 h. Uvijek ograničeno na entitet korisnika. Isti sažetak se prikazuje na **Fire monitoring** dashboardu i na vrhu liste PDR izvještaja.

**Gdje testirati:** nalog `qa.methodologist` ili `qa.admin` → ikona plamena (**Fire monitoring**) → sekcija **DAMAGE REPORTS (PDR)**. Pa `http://localhost:3000/#/pdr`.

**Očekivano:**
- AWAITING VERIFICATION — **0**
- DRAFTS — **2**
- APPROVED BURNT AREA (THIS YEAR) — **866,8 ha**
- APPROVED DAMAGE (THIS YEAR) — **€4.086.430**

Brojevi se moraju moći izvesti: 3 odobrena izvještaja × 288,94 ha = 866,82 ha; 3 × €1.362.143 = €4.086.429 (prikazano zaokruženo). Ispod kartica je lista posljednjih izvještaja, od najnovijeg. **Isti brojevi moraju stajati i na vrhu `#/pdr`** — ako se razlikuju, to je greška.

---
Kod: grana `feature/pdr-module`. Nalozi `qa.admin`, `qa.operator`, `qa.methodologist`, `qa.reader` — lozinka nije u repou (lokalna `pdrdev` baza). Puni log: `nffis-frontend/docs/pdr-review/README.md`.

<!-- TASK: pdr-d01-izvori-podataka -->
**Problem:** nije bilo odluke koji se izvor koristi za šta — EU/globalni (CLC 2018, DEM GLO-30, WorldCover) ili lokalni visoke rezolucije (entitetske karte sastojina, katastar, registri). Bez tog popisa svaka analiza je mogla biti rađena po drugom ulazu, a rezultati se ne bi mogli uporediti.

**Prije:** slojevi su se birali pogađanjem po imenu tabele. Nije postojao ni inventar izvora ni ocjena njihovog kvaliteta.

**Sada:** dokument `nffis-backend/docs/PDR_DATA_SOURCES.md` s pet sekcija: (1) EU/globalni izvori kao osnova, (2) lokalni izvori visoke rezolucije koji ih mogu zamijeniti ili obogatiti, (3) checklista za metodološki tim, (4) `gdal_rasterize` recept za CLC 2018 na 100 m, (5) šablon metodološke napomene. Objašnjeno je i kako se lokalni sloj uključuje preko env varijable (`PDR_LAND_COVER_TABLE`).

**Gdje testirati:** ne treba aplikacija — čita se dokument. U aplikaciji se konkretno korišteni izvori vide na `http://localhost:3000/#/pdr/{id}/step/5`, sekcija **Data sources used**.

**Očekivano:** dokument ima svih pet sekcija, a za svaki sloj navodi izvor, godinu i rezoluciju. U aplikaciji sekcija izvora navodi stvarno korištene tabele, broj elemenata i datum.

**Napomena:** službena ocjena kvaliteta izvora je na metodološkom timu — ovaj task daje inventar i checklistu, ne i konačnu odluku.

---
Kod: grana `feature/pdr-module`. Nalozi `qa.admin`, `qa.operator`, `qa.methodologist`, `qa.reader` — lozinka nije u repou (lokalna `pdrdev` baza). Puni log: `nffis-frontend/docs/pdr-review/README.md`.

<!-- TASK: pdr-d02-metodoloska-napomena -->
**Problem:** setovi ekonomskih koeficijenata su se odobravali bez pisanog obrazloženja. Kad neko kasnije pita zašto je hektar šume vrednovan tako kako jest, nije bilo dokumenta na koji se može pokazati.

**Prije:** nije postojao ni šablon ni obavezan tekst uz odobravanje.

**Sada:** šablon metodološke napomene u `PDR_DATA_SOURCES.md` §5. Kopira se u napomenu seta koeficijenata prije odobravanja, a napomena se čuva uz tu verziju — pa svaki izvještaj računat po njoj ima i obrazloženje.

**Gdje testirati:** dokument `nffis-backend/docs/PDR_DATA_SOURCES.md` §5; u aplikaciji nalog `qa.methodologist` → `http://localhost:3000/#/pdr/coefficients` → izabrana verzija → polje napomene.

**Očekivano:** šablon u dokumentu postoji i pokriva izvore, metodu, pretpostavke i datum. Napomena odobrene verzije se vidi na kartici te verzije i ne može se mijenjati nakon odobravanja.

**Napomena:** stvarne stope i zvanično metodološko prihvatanje su na metodološkom timu (CRD PDR04). Ovaj task daje šablon i mjesto za upis, a vrijednosti u bazi su još ilustrativne.

---
Kod: grana `feature/pdr-module`. Nalozi `qa.admin`, `qa.operator`, `qa.methodologist`, `qa.reader` — lozinka nije u repou (lokalna `pdrdev` baza). Puni log: `nffis-frontend/docs/pdr-review/README.md`.

<!-- TASK: pdr-b12-modis-hotspoti -->
**Problem:** CRD (PDR07) traži da se u FireWatch uvedu i MODIS Terra/Aqua detekcije (MOD14/MYD14). Bez njih se propuštaju požari koje drugi senzori ne uhvate u tom prolazu.

**Prije:** polling je imao MTG, FIRMS VIIRS i Sentinel-3. MODIS-a nije bilo.

**Sada:** `PollModisHotspots` se izvršava svakih 20 min i šalje MODIS_NRT detekcije (označene kao Terra/Aqua) u postojeći FireWatch. Svaki run se upisuje u `data_sync_runs`, pa se vidi kada je zadnji put uspio i koliko je zapisa donio.

**Gdje testirati:** `http://localhost:3000/#/pdr/sync` (dnevnik sinhronizacije) i ikona plamena → zdravlje izvora.

**⚠ Za test je potreban `FIRMS_MAP_KEY`.** Bez njega MODIS ne dolazi: u dnevniku nema ni jednog MODIS unosa, a na dashboardu izvori stoje `unknown`. Lokalno se ovo **ne može potvrditi** — ako ključa nema, to i zapiši u recenziju, pa kartica ide na ispravku ili na staging.

**Očekivano (s ključem):** u dnevniku se pojavi MODIS izvor s vremenom zadnjeg uspjeha, trajanjem i brojem zapisa; detekcije se vide u FireWatch sloju.

---
Kod: grana `feature/pdr-module`. Nalozi `qa.admin`, `qa.operator`, `qa.methodologist`, `qa.reader` — lozinka nije u repou (lokalna `pdrdev` baza). Puni log: `nffis-frontend/docs/pdr-review/README.md`.

<!-- TASK: pdr-b18-strogi-scoping -->
**Problem:** korisnik koji nema ni jedan entitetski modul je viđao podatke **svih** entiteta, jer je sistem u tom slučaju padao na „pokaži sve". To je suprotno CRD-u (C6/PDR8): ko nema dodijeljen entitet ne smije vidjeti ni FBiH ni RS podatke.

**Prije:** nema entitetskog modula → vidi sve. Praktično je to značilo da se pristup nije mogao ograničiti bez brisanja korisnika.

**Sada:** zastavica `ENTITY_STRICT_SCOPING`. Kad je uključena, takav korisnik vidi samo zajedničke (državne) podatke, a pravilo je provučeno kroz požare, perimetre i PDR izvještaje. JICA i MoS imaju sve entitetske module, pa nastavljaju vidjeti cijelu BiH.

**⚠ Zastavica je namjerno ostavljena UGAŠENA.** Da je uključena, uloge poput Civilne zaštite bi istog trenutka izgubile pristup FBiH i RS podacima. Prije uključivanja treba **odluka: koja uloga dobija koji entitet.**

**Gdje testirati:** u ovom stanju se lokalno ne testira. Nakon odluke o matrici prava: na stagingu, s posebno podešenim nalozima po entitetu — nalog bez entiteta ne smije vidjeti entitetske požare, perimetre ni izvještaje.

**Očekivano za sada:** potvrditi da je zastavica ugašena i da s ugašenom zastavicom ništa nije izgubilo pristup. Odluka o matrici prava je na naručiocu.

---
Kod: grana `feature/pdr-module`. Nalozi `qa.admin`, `qa.operator`, `qa.methodologist`, `qa.reader` — lozinka nije u repou (lokalna `pdrdev` baza). Puni log: `nffis-frontend/docs/pdr-review/README.md`.

<!-- TASK: pdr-b22-load-test -->
**Problem:** CRD (PDR11) traži dokaz da API izdrži očekivano opterećenje, a nije postojao način da se to izmjeri. Nije se znalo ni koliko traje proračun pod paralelnim zahtjevima ni gdje je granica.

**Prije:** nije postojao test opterećenja. Brzina se procjenjivala „na oko", iz jednog browsera.

**Sada:** `nffis-backend/scripts/load/pdr-load-test.mjs`, bez vanjskih zavisnosti. Svaki virtualni korisnik ima vlastitu Sanctum sesiju. Mjeri p50/p95, propusnost i stopu grešaka; opcije `--report=1` (detalj + JSON export) i `--aoi=1` (puna PostGIS analiza).

**Gdje testirati:** komandna linija, ne aplikacija. Lokalni rezultat s 3 korisnika je u `nffis-frontend/docs/pdr-review/load-test-local.txt` — **0 % grešaka**.

**⚠ Prava mjera ide na staging** (php-fpm), npr. `--users=50 --duration=120`. Lokalni `php artisan serve` je jednonitni, pa lokalni brojevi ne govore ništa o kapacitetu. Prijava je ograničena na 5 pokušaja u minuti po IP adresi, što treba uzeti u obzir pri broju korisnika.

**Očekivano:** skripta se pokreće i daje izvještaj s p50/p95 i stopom grešaka. Ocjena kapaciteta se ne može dati iz lokalnog pokretanja — to zapiši u recenziju.

---
Kod: grana `feature/pdr-module`. Nalozi `qa.admin`, `qa.operator`, `qa.methodologist`, `qa.reader` — lozinka nije u repou (lokalna `pdrdev` baza). Puni log: `nffis-frontend/docs/pdr-review/README.md`.

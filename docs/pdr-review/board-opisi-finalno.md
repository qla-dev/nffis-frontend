# Opisi kartica za board — finalno (19.11.2026.)

Izvedeno iz REVIEW-SVIH-TASKOVA.md. Po kartici: zašto smo radili, prethodno stanje, novo stanje (šta i kako) i kako provjeriti.

Blokovi su razdvojeni HTML komentarom s imenom kartice; upisuje ih board-update-descriptions.mjs.

> **Upisano na board 19.11.2026.** (agent `admin-aki`, svih 31). Board ne renderuje Markdown
> i guta prazne redove, pa je tamo isti tekst upisan kao `• LABELA: ...` bez zvjezdica.
> Ovdje ostaje Markdown verzija, za čitanje u repou.

<!-- TASK: pdr-b01-izvjestaj-workflow -->
### B1 — Izvještaj: entitet, workflow i uloge

**Zašto smo ovo radili:** sistem mora znati šta je PDR izvještaj, u kojem je stanju i ko smije šta s njim.
Bez toga nema ni evidencije ni odgovornosti.

**Prethodno stanje:** nije postojala tabela `pdr_reports` ni API. Izvještaji su bili fajlovi po mailovima,
pa se nije znalo koji je verzija važeća ni ko ju je odobrio.

**Novo stanje — šta smo uradili i kako:** tabelu i API `/api/pdr-reports` (lista, kreiranje, izmjena, brisanje nacrta,
predaja, verifikacija). Status ide **nacrt → računat → predan → odobren/odbijen**.
Ugrađen je princip četiri oka: autor ne može odobriti vlastiti izvještaj (osim super-admina).
Svaki upit je ograničen na entitet korisnika.

**Kako provjeriti i kako treba da izgleda:** `qa.operator` napravi izvještaj i preda ga; poslije predaje nema
više ni jedno dugme za izmjenu. `qa.methodologist` ga odobri. Ako `qa.operator` pokuša
odobriti svoj izvještaj, sistem odbije.

---
Aplikacija: http://localhost:3000 (backend APP_ENV=pdrdev na 8001). Nalozi qa.admin, qa.operator, qa.methodologist, qa.reader — lozinka nije u repou (lokalna pdrdev baza). Kod: grana feature/pdr-module. Puni pregled svih taskova: nffis-frontend/docs/pdr-review/REVIEW-SVIH-TASKOVA.md

<!-- TASK: pdr-f01-wizard -->
### F1 — Wizard od 6 koraka

**Zašto smo ovo radili:** vođen unos od incidenta do gotovog izvještaja, da svaki izvještaj ima isti
sadržaj i da se ne preskoči obavezan podatak.

**Prethodno stanje:** nije postojao ni jedan PDR ekran — aplikacija je imala mapu, požare i prijave.

**Novo stanje — šta smo uradili i kako:** Incident → Perimetar → Metapodaci → Validacija → Proračun → Izvještaj.
Svaki korak ima svoj URL (`#/pdr/{id}/step/N`) i pamti unos, pa se posao može prekinuti
i nastaviti kasnije.

**Kako provjeriti i kako treba da izgleda:** svih 6 koraka prolazi; vraćanje nazad ne gubi podatke;
6. korak pokaže kompletan pregled s dugmetom za predaju.

---
Aplikacija: http://localhost:3000 (backend APP_ENV=pdrdev na 8001). Nalozi qa.admin, qa.operator, qa.methodologist, qa.reader — lozinka nije u repou (lokalna pdrdev baza). Kod: grana feature/pdr-module. Puni pregled svih taskova: nffis-frontend/docs/pdr-review/REVIEW-SVIH-TASKOVA.md

<!-- TASK: pdr-b02-perimetar-upload -->
### B2 — Upload i validacija perimetra

**Zašto smo ovo radili:** perimetar dolazi s terena kao SHP ili KML. Neispravna geometrija daje besmislenu
površinu, a na toj površini se računa šteta u milionima eura — zato je validacija ključna.

**Prethodno stanje:** perimetar se mogao samo crtati u aplikaciji. Nije bilo uploada, validacije ni
provjere da je poligon uopšte u BiH.

**Novo stanje — šta smo uradili i kako:** parser za zipovani SHP (+`.prj`), KML, KMZ, GeoJSON i nacrtani poligon →
4326 MultiPolygon. Automatski zatvara prstenove; odbija samopresijecanje, rupe van vanjske
granice, preklapanje dijelova, koordinate koje nisu lon/lat i poligone van BiH. Na PostGIS-u
radi reprojekciju (`source_srid`, npr. 3908) i `ST_IsValid`. Površina je geodetska, u ha.
Dodana je i zaštita od zip-bombe: veličina svake datoteke u arhivi se provjerava prije
raspakivanja (maks. 50 MB).

**Kako provjeriti i kako treba da izgleda:** `trebevic-perimeter.geojson` i `.kml` daju **288,94 ha i 10 vrhova**.
`self-intersection.geojson` i `outside-bih.geojson` budu odbijeni uz jasnu poruku, bez spremanja.
Crtanje po mapi radi od 3 tačke naviše.

---
Aplikacija: http://localhost:3000 (backend APP_ENV=pdrdev na 8001). Nalozi qa.admin, qa.operator, qa.methodologist, qa.reader — lozinka nije u repou (lokalna pdrdev baza). Kod: grana feature/pdr-module. Puni pregled svih taskova: nffis-frontend/docs/pdr-review/REVIEW-SVIH-TASKOVA.md

<!-- TASK: pdr-b19-pdr-uloge -->
### B19 — PDR uloge

**Zašto smo ovo radili:** tri nivoa pristupa iz CRD-a: Uloga 2 kreira, Uloga 3 odobrava, Uloga 5 (MoS)
čita **samo odobrene** izvještaje. Donosilac odluka ne smije vidjeti tuđe nacrte.

**Prethodno stanje:** RBAC je postojao za požare i slojeve, ali PDR modul i njegova prava nisu postojali.

**Novo stanje — šta smo uradili i kako:** module `pdr-reports` (Uloga 2 kreira, Uloga 5 vidi odobrene) i
`pdr-methodology` (Uloga 3 odobrava ili odbija), provučene i kroz API i kroz UI.

**Kako provjeriti i kako treba da izgleda:** `qa.reader` vidi samo odobrene izvještaje i nema dugme **New report**.
Nacrt mu se ni preko direktnog linka ne otvori (404), a pokušaj kreiranja vrati 403.

---
Aplikacija: http://localhost:3000 (backend APP_ENV=pdrdev na 8001). Nalozi qa.admin, qa.operator, qa.methodologist, qa.reader — lozinka nije u repou (lokalna pdrdev baza). Kod: grana feature/pdr-module. Puni pregled svih taskova: nffis-frontend/docs/pdr-review/REVIEW-SVIH-TASKOVA.md

<!-- TASK: pdr-f03-metodoloska-verifikacija -->
### F3 — Ekran metodološke verifikacije

**Zašto smo ovo radili:** metodolog mora vidjeti šta odobrava i mora ostaviti pisano obrazloženje, da se
kasnije zna zašto je iznos prihvaćen.

**Prethodno stanje:** nije postojao ekran verifikacije; odobravanje se dogovaralo mailom ili telefonom.

**Novo stanje — šta smo uradili i kako:** panel s rezultatima proračuna, korištenim izvorima i poligonom. Napomena je
**obavezna** i za odobravanje i za odbijanje; uz odluku se zapisuje ime metodologa i vrijeme.

**Kako provjeriti i kako treba da izgleda:** dok je napomena prazna, **Approve** i **Reject** su ugašeni.
Kad se upiše, odobravanje radi i na izvještaju piše ko je i kada odobrio.

---
Aplikacija: http://localhost:3000 (backend APP_ENV=pdrdev na 8001). Nalozi qa.admin, qa.operator, qa.methodologist, qa.reader — lozinka nije u repou (lokalna pdrdev baza). Kod: grana feature/pdr-module. Puni pregled svih taskova: nffis-frontend/docs/pdr-review/REVIEW-SVIH-TASKOVA.md

<!-- TASK: pdr-b03-clc-klasifikacija -->
### B3 — Klasifikacija zemljišta (CLC 2018)

**Zašto smo ovo radili:** šteta se ne računa po hektaru „šume" paušalno — svaka klasa zemljišta ima svoju
vrijednost. Zato opožareno područje mora biti razvrstano po CLC klasama i EU grupama.

**Prethodno stanje:** nije postojala CLC klasifikacija; `FireImpactService` je presijecao samo zone
težine požara s grubo imenovanim slojevima.

**Novo stanje — šta smo uradili i kako:** uvoz CLC 2018 za BiH (vektor + 100 m raster preko `gdal_rasterize`),
presijecanje perimetra → ha po klasi, grupisano po EU pravilima (privredne šume, poljoprivredno
zemljište, niska vegetacija, ostalo). **Površina klase je unija**, pa se preklopljeni izvorni
poligoni ne broje dvaput — to dokazuje i PostGIS test nad poligonom poznate površine.

**Kako provjeriti i kako treba da izgleda:** tabela *Burnt area by land cover* s pet CLC klasa i EU grupama.
Zbir klasa je 288,93 ha prema ukupnih 288,94 ha — razlika je zaokruživanje na dvije decimale,
nije greška.

---
Aplikacija: http://localhost:3000 (backend APP_ENV=pdrdev na 8001). Nalozi qa.admin, qa.operator, qa.methodologist, qa.reader — lozinka nije u repou (lokalna pdrdev baza). Kod: grana feature/pdr-module. Puni pregled svih taskova: nffis-frontend/docs/pdr-review/REVIEW-SVIH-TASKOVA.md

<!-- TASK: pdr-b04-registar-slojeva -->
### B4 — Registar slojeva za analizu

**Zašto smo ovo radili:** analiza mora znati **tačno** iz koje tabele je šta uzeto. Ako se sloj bira
pogađanjem po imenu, ista analiza sutra može dati drugi rezultat.

**Prethodno stanje:** `FireImpactService` je slojeve pronalazio po imenu tabele. Zamjena ili preimenovanje
sloja je tiho mijenjalo rezultat.

**Novo stanje — šta smo uradili i kako:** `config/pdr.php` eksplicitno navodi tabelu za svaki skup podataka. Lokalni
sloj visoke rezolucije se uključuje preko env varijable (`PDR_LAND_COVER_TABLE`), bez diranja
koda. Svaki izvještaj pamti korištene izvore.

**Kako provjeriti i kako treba da izgleda:** sekcija **Data sources used** na koraku 5 navodi konkretne tabele,
izvor, broj elemenata i datum podataka.

---
Aplikacija: http://localhost:3000 (backend APP_ENV=pdrdev na 8001). Nalozi qa.admin, qa.operator, qa.methodologist, qa.reader — lozinka nije u repou (lokalna pdrdev baza). Kod: grana feature/pdr-module. Puni pregled svih taskova: nffis-frontend/docs/pdr-review/REVIEW-SVIH-TASKOVA.md

<!-- TASK: pdr-b05-infrastruktura -->
### B5 — Ugroženost infrastrukture

**Zašto smo ovo radili:** šteta nije samo izgorjelo zemljište — ceste i objekti u zoni požara su zaseban
trošak, a i pojas oko perimetra je ugrožen.

**Prethodno stanje:** nije postojalo. Infrastruktura se nije vezivala za perimetar.

**Novo stanje — šta smo uradili i kako:** dužinu cesta (km po klasi) i broj objekata unutar perimetra **i** u tampon
zoni od 500 m (`PDR_EXPOSURE_BUFFER_M`, podesivo).

**Kako provjeriti i kako treba da izgleda:** za demo perimetar **13,13 km cesta i 26 objekata** u perimetru,
**10,6 km i 19 objekata** u tamponu. Tampon mora biti prikazan odvojeno od perimetra.

---
Aplikacija: http://localhost:3000 (backend APP_ENV=pdrdev na 8001). Nalozi qa.admin, qa.operator, qa.methodologist, qa.reader — lozinka nije u repou (lokalna pdrdev baza). Kod: grana feature/pdr-module. Puni pregled svih taskova: nffis-frontend/docs/pdr-review/REVIEW-SVIH-TASKOVA.md

<!-- TASK: pdr-b06-zasticena-podrucja -->
### B6 — Zaštićena područja

**Zašto smo ovo radili:** požar u zaštićenom području ima drugu težinu i ide u zaseban izvještaj prema EU.

**Prethodno stanje:** nije postojalo.

**Novo stanje — šta smo uradili i kako:** uvoz sloja zaštićenih područja i presjek s perimetrom — ha po lokalitetu
**i procenat samog lokaliteta** koji je zahvaćen.

**Kako provjeriti i kako treba da izgleda:** dva lokaliteta, ukupno 288,94 ha, uz procenat za svaki lokalitet.

---
Aplikacija: http://localhost:3000 (backend APP_ENV=pdrdev na 8001). Nalozi qa.admin, qa.operator, qa.methodologist, qa.reader — lozinka nije u repou (lokalna pdrdev baza). Kod: grana feature/pdr-module. Puni pregled svih taskova: nffis-frontend/docs/pdr-review/REVIEW-SVIH-TASKOVA.md

<!-- TASK: pdr-b07-stanovnistvo -->
### B7 — Procjena stanovništva

**Zašto smo ovo radili:** broj ugroženih ljudi je obavezno polje u ERCC izvještaju.

**Prethodno stanje:** nije postojalo.

**Novo stanje — šta smo uradili i kako:** procjenu iz broja stambenih objekata × **2,97** osobe po domaćinstvu
(popis 2013). Metoda je ispisana u samom izvještaju, da se broj ne čita kao mjerenje.

**Kako provjeriti i kako treba da izgleda:** **59 osoba** u perimetru, **36** u tamponu, uz jasno navedenu
metodu. Ovo je procjena, ne stvarni broj stanovnika — bolje rješenje bi bio GHS-POP raster
ili popisni krugovi, to je ostavljeno kao prijedlog.

---
Aplikacija: http://localhost:3000 (backend APP_ENV=pdrdev na 8001). Nalozi qa.admin, qa.operator, qa.methodologist, qa.reader — lozinka nije u repou (lokalna pdrdev baza). Kod: grana feature/pdr-module. Puni pregled svih taskova: nffis-frontend/docs/pdr-review/REVIEW-SVIH-TASKOVA.md

<!-- TASK: pdr-b08-matrica-koeficijenata -->
### B8 — Matrica ekonomskih koeficijenata

**Zašto smo ovo radili:** iznos štete ne smije zavisiti od toga ko je i kad promijenio stopu. Mora se znati
po kojim je stopama svaki izvještaj računat, i te stope smije mijenjati samo metodologija.

**Prethodno stanje:** nije postojalo — stope bi bile zakucane u kodu ili unesene ručno u SQL.

**Novo stanje — šta smo uradili i kako:** verzionisane setove koeficijenata sa životnim ciklusom **nacrt → odobren →
povučen**. Uređuje ih i odobrava samo Uloga 3. Stope su po EU grupi, s posebnim stopama po
pojedinoj CLC klasi, po klasi ceste i po objektu. Prazno polje znači „koristi zadanu stopu
grupe". Svaki izvještaj pamti **po kojoj je verziji** računat.

**Kako provjeriti i kako treba da izgleda:** u listi su tri verzije — v3 odobrena, v2 nacrt, v1 povučena.
Samo jedna smije biti APPROVED. Nacrt se može uređivati, odobrena i povučena ne.
**Ključna provjera:** na koraku 5 starog izvještaja ispod tabele štete piše `Coefficient set v1`,
iako je v1 danas povučena — izvještaj pamti po čemu je računat.

---
Aplikacija: http://localhost:3000 (backend APP_ENV=pdrdev na 8001). Nalozi qa.admin, qa.operator, qa.methodologist, qa.reader — lozinka nije u repou (lokalna pdrdev baza). Kod: grana feature/pdr-module. Puni pregled svih taskova: nffis-frontend/docs/pdr-review/REVIEW-SVIH-TASKOVA.md

<!-- TASK: pdr-f04-matrica-ui -->
### F4 — UI matrice koeficijenata

**Zašto smo ovo radili:** metodološki tim mora unositi stope **bez programera**.

**Prethodno stanje:** nije postojao ekran; promjena stope bi značila SQL.

**Novo stanje — šta smo uradili i kako:** uređivač sa četiri sekcije i ukupno 39 polja: EU grupe (EUR/ha), posebne
stope po CLC klasi, ceste (EUR/km po klasi), objekti i ekološka vrijednost zaštićenog
područja. Dugmad **New draft version**, **Save**, **Approve this version**.

**Kako provjeriti i kako treba da izgleda:** sve četiri sekcije vidljive; spremanje radi; odobravanje zaključa
verziju; nova verzija kreće kao nacrt.

---
Aplikacija: http://localhost:3000 (backend APP_ENV=pdrdev na 8001). Nalozi qa.admin, qa.operator, qa.methodologist, qa.reader — lozinka nije u repou (lokalna pdrdev baza). Kod: grana feature/pdr-module. Puni pregled svih taskova: nffis-frontend/docs/pdr-review/REVIEW-SVIH-TASKOVA.md

<!-- TASK: pdr-b09-proracun-stete -->
### B9 — Proračun štete

**Zašto smo ovo radili:** CRD traži da proračun bude gotov ispod 2 minute i da rezultat bude ponovljiv,
s zapisanim ulazima.

**Prethodno stanje:** nije postojalo.

**Novo stanje — šta smo uradili i kako:** `POST /pdr-reports/{id}/calculate` koji pokreće B3–B8 nad perimetrom i sprema
rezultat zajedno s izvorima podataka i verzijom koeficijenata. Ako nema odobrenog seta
koeficijenata, šteta se **ne prikazuje** i piše zašto — da se ilustrativne stope ne bi
pročitale kao stvarne.

**Kako provjeriti i kako treba da izgleda:** demo proračun traje **0,1–0,7 s** i daje **€1.362.143**.
Bez odobrene matrice nema iznosa, nego objašnjenje.

---
Aplikacija: http://localhost:3000 (backend APP_ENV=pdrdev na 8001). Nalozi qa.admin, qa.operator, qa.methodologist, qa.reader — lozinka nije u repou (lokalna pdrdev baza). Kod: grana feature/pdr-module. Puni pregled svih taskova: nffis-frontend/docs/pdr-review/REVIEW-SVIH-TASKOVA.md

<!-- TASK: pdr-f02-vizualizacija-stete -->
### F2 — Vizualizacija štete

**Zašto smo ovo radili:** rezultat mora biti čitljiv bez otvaranja baze.

**Prethodno stanje:** nije postojalo.

**Novo stanje — šta smo uradili i kako:** ekran s karticama sažetka (površina, šteta), grafikonom i tabelom po CLC
klasama, infrastrukturom, zaštićenim područjima, stanovništvom i izvorima podataka.

**Kako provjeriti i kako treba da izgleda:** sve sekcije popunjene nakon proračuna; kartice iste visine s
poravnatim brojevima; iznosi se slažu s tabelom ispod.

---
Aplikacija: http://localhost:3000 (backend APP_ENV=pdrdev na 8001). Nalozi qa.admin, qa.operator, qa.methodologist, qa.reader — lozinka nije u repou (lokalna pdrdev baza). Kod: grana feature/pdr-module. Puni pregled svih taskova: nffis-frontend/docs/pdr-review/REVIEW-SVIH-TASKOVA.md

<!-- TASK: pdr-f05-lista-izvjestaja -->
### F5 — Lista izvještaja i filteri

**Zašto smo ovo radili:** različite institucije gledaju različite podskupove — po statusu i po entitetu.

**Prethodno stanje:** nije postojala lista PDR izvještaja.

**Novo stanje — šta smo uradili i kako:** listu s filterom po statusu i entitetu (FBiH, RS, Brčko distrikt, državni
nivo), jasnom porukom kad nema rezultata, i bez dugmeta za kreiranje za Ulogu 5.

**Kako provjeriti i kako treba da izgleda:** *Draft* → 00006 i 00005. *Rejected* → prazno, uz poruku
„No reports match the selected filters." *Approved* → 00004, 00002, 00001.

---
Aplikacija: http://localhost:3000 (backend APP_ENV=pdrdev na 8001). Nalozi qa.admin, qa.operator, qa.methodologist, qa.reader — lozinka nije u repou (lokalna pdrdev baza). Kod: grana feature/pdr-module. Puni pregled svih taskova: nffis-frontend/docs/pdr-review/REVIEW-SVIH-TASKOVA.md

<!-- TASK: pdr-b17-brcko-distrikt -->
### B17 — Brčko distrikt

**Zašto smo ovo radili:** Brčko distrikt nije ni FBiH ni RS, a sistem ga nije poznavao kao zaseban entitet —
pa bi njegovi izvještaji završili pod pogrešnom nadležnošću.

**Prethodno stanje:** postojali su samo FBiH i RS.

**Novo stanje — šta smo uradili i kako:** novi entitet/modul `bd`, provučen kroz klasifikaciju regija, slojeva i požara,
kroz filter u listi i kroz izbor u wizardu.

**Kako provjeriti i kako treba da izgleda:** filter *Brčko District* → 00005 i 00002. *Republika Srpska* → prazno.
U `#/pdr/new` je **Brčko District** ponuđen uz FBiH, RS i državni nivo.

---
Aplikacija: http://localhost:3000 (backend APP_ENV=pdrdev na 8001). Nalozi qa.admin, qa.operator, qa.methodologist, qa.reader — lozinka nije u repou (lokalna pdrdev baza). Kod: grana feature/pdr-module. Puni pregled svih taskova: nffis-frontend/docs/pdr-review/REVIEW-SVIH-TASKOVA.md

<!-- TASK: pdr-b11-ercc-export -->
### B11 — ERCC dvojezični PDF + JSON

**Zašto smo ovo radili:** izvještaj prema ERCC/UCPM ima propisana obavezna polja i mora biti dvojezičan;
radio se ručno u Wordu. Trebao je i mašinski čitljiv oblik za dalje slanje.

**Prethodno stanje:** postojao je samo PDF prijave incidenta (dompdf), bez ERCC strukture, karte i JSON-a.

**Novo stanje — šta smo uradili i kako:** `export.pdf` i `export.json` (shema `nffis-pdr-ercc/1.0`) sa svim obaveznim
sekcijama — događaj, karta, CLC, infrastruktura, stanovništvo, zaštićena područja, šteta,
intervencija, tražena pomoć, kontakt i izvori podataka — plus SVG karta perimetra preko CLC-a,
cesta i zaštićenih područja. Dvojezično BS + EN. Dok izvještaj nije odobren, PDF nosi vodeni
žig **NACRT**.

**Kako provjeriti i kako treba da izgleda:** PDF se otvori i sadrži sve navedeno, sa **288,94 ha** i **€1.362.143**;
uporedi s `exports/PDR-2026-00001-approved.pdf`. JSON počinje shemom `nffis-pdr-ercc/1.0`.
Nacrt 00006 mora imati žig NACRT.

**Provjereno 01.12.2026:** export radi, ranije otvoreno pitanje je zatvoreno. Kroz prijavljenu
sesiju JSON vraća **200** sa shemom `nffis-pdr-ercc/1.0` i svih 11 sekcija, a PDF **200** i oko
**865 KB** (`inline; filename="PDR-2026-00003-draft.pdf"`). Bez prijave oba linka vraćaju **401**,
što je ispravno ponašanje — `Unauthenticated` od 22.10. je bila istekla sesija u browseru, a ne
greška u exportu. Provjereno i na udaljenoj (timskoj) bazi, na sva tri izvještaja.

---
Aplikacija: http://localhost:3000 (backend APP_ENV=pdrdev na 8001). Nalozi qa.admin, qa.operator, qa.methodologist, qa.reader — lozinka nije u repou (lokalna pdrdev baza). Kod: grana feature/pdr-module. Puni pregled svih taskova: nffis-frontend/docs/pdr-review/REVIEW-SVIH-TASKOVA.md

<!-- TASK: pdr-b10-aoi-endpoint -->
### B10 — AOI endpoint

**Zašto smo ovo radili:** brza procjena proizvoljnog područja, bez kreiranja izvještaja — da se ne prave
prazni izvještaji samo da bi se nešto izračunalo.

**Prethodno stanje:** nije postojalo; analiza je radila isključivo nad perimetrom evidentiranog požara.

**Novo stanje — šta smo uradili i kako:** endpoint koji za ad-hoc poligon vrati istu analizu (CLC, ceste, objekti,
stanovništvo, zaštićena, šteta), bez ikakvog upisa u bazu izvještaja.

**Kako provjeriti i kako treba da izgleda:** statistika se prikaže, a u `#/pdr` se **ne pojavi** novi zapis.
Neispravna geometrija bude odbijena istom validacijom kao u wizardu.

---
Aplikacija: http://localhost:3000 (backend APP_ENV=pdrdev na 8001). Nalozi qa.admin, qa.operator, qa.methodologist, qa.reader — lozinka nije u repou (lokalna pdrdev baza). Kod: grana feature/pdr-module. Puni pregled svih taskova: nffis-frontend/docs/pdr-review/REVIEW-SVIH-TASKOVA.md

<!-- TASK: pdr-f06-aoi-alat -->
### F6 — AOI alat na mapi

**Zašto smo ovo radili:** nacrtaj područje i odmah vidi statistiku.

**Prethodno stanje:** nije postojalo.

**Novo stanje — šta smo uradili i kako:** ekran s crtanjem po mapi (brojač vrhova, Undo vertex, Clear), uploadom
datoteke i panelom statistike ispod mape.

**Kako provjeriti i kako treba da izgleda:** crtanje s 3+ vrha → brojač raste, Undo i Clear rade, Calculate daje
rezultat.

**⚠ Poznato odstupanje:** kad se područje **učita iz datoteke**, analiza se prikaže i površina
je tačna (288,94 ha), ali brojač ostane `0 vertices`, a **Clear**, **Undo vertex** i
**Calculate statistics** ostanu ugašeni — učitani poligon se tim kontrolama ne može obrisati
ni ponovo proračunati. Mjesto u kodu: `components/Pdr/AoiTool.tsx`. Ovo treba potvrditi i
kartica ide na ispravku.

---
Aplikacija: http://localhost:3000 (backend APP_ENV=pdrdev na 8001). Nalozi qa.admin, qa.operator, qa.methodologist, qa.reader — lozinka nije u repou (lokalna pdrdev baza). Kod: grana feature/pdr-module. Puni pregled svih taskova: nffis-frontend/docs/pdr-review/REVIEW-SVIH-TASKOVA.md

<!-- TASK: pdr-f09-dashboard -->
### F9 — PDR sažetak na dashboardu

**Zašto smo ovo radili:** rukovodilac treba jedan ekran: koliko čeka verifikaciju, koliko je odobreno ove
godine, kolika je površina i šteta.

**Prethodno stanje:** dashboard je imao požare i detekcije, ali ništa o izvještajima o šteti.

**Novo stanje — šta smo uradili i kako:** `/api/pdr-reports/summary` → broj po statusu, odobrena površina i šteta ove
godine, posljednji izvještaji, greške sinhronizacije u 24 h. Uvijek ograničeno na entitet
korisnika. Ista komponenta stoji na Fire monitoring dashboardu i na vrhu `#/pdr`.

**Kako provjeriti i kako treba da izgleda:** AWAITING VERIFICATION **0**, DRAFTS **2**, APPROVED BURNT AREA
**866,8 ha**, APPROVED DAMAGE **€4.086.430**. Brojevi se moraju izvesti: 3 × 288,94 = 866,82 ha;
3 × 1.362.143 = 4.086.429 (prikaz zaokružen). **Isti brojevi moraju stajati i na vrhu `#/pdr`.**

---
Aplikacija: http://localhost:3000 (backend APP_ENV=pdrdev na 8001). Nalozi qa.admin, qa.operator, qa.methodologist, qa.reader — lozinka nije u repou (lokalna pdrdev baza). Kod: grana feature/pdr-module. Puni pregled svih taskova: nffis-frontend/docs/pdr-review/REVIEW-SVIH-TASKOVA.md

<!-- TASK: pdr-b16-log-sinhronizacije -->
### B16 — Dnevnik sinhronizacije

**Zašto smo ovo radili:** kad podatak zastari, mora se moći vidjeti kada je koji uvoz zadnji put uspio i
koliko je zapisa donio. Bez toga se tiho radi sa starim podacima.

**Prethodno stanje:** cron poslovi su se izvršavali bez traga; stanje se znalo samo iz logova na serveru.

**Novo stanje — šta smo uradili i kako:** tabelu `data_sync_runs` koja bilježi svaki FireWatch, MODIS i PDR uvoz
(izvor, status, trajanje, broj zapisa, greška) i API `/api/data-sync-runs`.

**Kako provjeriti i kako treba da izgleda:** tabela s vremenom zadnjeg uspjeha, trajanjem i brojem zapisa;
klik na izvor filtrira listu.

---
Aplikacija: http://localhost:3000 (backend APP_ENV=pdrdev na 8001). Nalozi qa.admin, qa.operator, qa.methodologist, qa.reader — lozinka nije u repou (lokalna pdrdev baza). Kod: grana feature/pdr-module. Puni pregled svih taskova: nffis-frontend/docs/pdr-review/REVIEW-SVIH-TASKOVA.md

<!-- TASK: pdr-f12-status-sinhronizacije -->
### F12 — Status sinhronizacije (UI)

**Zašto smo ovo radili:** isto, ali da čovjek ne mora tražiti po logovima — jedan tab pokazuje stanje svih
izvora.

**Prethodno stanje:** nije postojalo.

**Novo stanje — šta smo uradili i kako:** tab **Data synchronisation** (`#/pdr/sync`) s listom izvora, vremenom zadnjeg
uspjeha, trajanjem, brojem zapisa i filterom.

**Kako provjeriti i kako treba da izgleda:** dva postojeća izvora (CLC i zaštićena područja) s podacima;
kolone poravnate; filter radi.

---
Aplikacija: http://localhost:3000 (backend APP_ENV=pdrdev na 8001). Nalozi qa.admin, qa.operator, qa.methodologist, qa.reader — lozinka nije u repou (lokalna pdrdev baza). Kod: grana feature/pdr-module. Puni pregled svih taskova: nffis-frontend/docs/pdr-review/REVIEW-SVIH-TASKOVA.md

<!-- TASK: pdr-b12-modis-hotspoti -->
### B12 — MODIS Terra/Aqua žarišne tačke

**Zašto smo ovo radili:** CRD (PDR07) traži i MODIS detekcije — bez njih se propuštaju požari koje drugi
senzori ne uhvate u tom prolazu.

**Prethodno stanje:** polling je imao MTG, FIRMS VIIRS i Sentinel-3, bez MODIS-a.

**Novo stanje — šta smo uradili i kako:** `PollModisHotspots` svakih 20 min šalje MODIS_NRT detekcije (Terra/Aqua
označene) u postojeći FireWatch; svaki run se upisuje u `data_sync_runs`.

**⚠ Ne može se potvrditi lokalno:** treba `FIRMS_MAP_KEY`. Bez njega nema MODIS unosa u
dnevniku, a izvori na dashboardu stoje `unknown`. To i treba zapisati u recenziju.

---
Aplikacija: http://localhost:3000 (backend APP_ENV=pdrdev na 8001). Nalozi qa.admin, qa.operator, qa.methodologist, qa.reader — lozinka nije u repou (lokalna pdrdev baza). Kod: grana feature/pdr-module. Puni pregled svih taskova: nffis-frontend/docs/pdr-review/REVIEW-SVIH-TASKOVA.md

<!-- TASK: pdr-b20-upravljanje-korisnicima -->
### B20 — Upravljanje korisnicima (API)

**Zašto smo ovo radili:** nalozi su se dodavali ručno u bazi, a nije postojao način da se nalog onemogući —
zaposlenik koji ode zadržava pristup.

**Prethodno stanje:** korisnici su postojali, ali bez admin API-ja; svaka promjena je išla kroz SQL.

**Novo stanje — šta smo uradili i kako:** `/api/admin/users` (lista, kreiranje, izmjena, disable/enable, dodjela uloge),
jaku lozinku (min. 12 znakova, slova i brojevi), pravilo da samo super-admin dira super-admin
naloge, zabranu da korisnik onemogući sebe ili promijeni vlastitu ulogu, i prekid već otvorene
sesije onemogućenom nalogu (middleware `active-user`).

**Kako provjeriti i kako treba da izgleda:** onemogućen nalog se ne može prijaviti („This account has been
disabled."), a kad se vrati na Active prijava radi. `qa.disabled` je tu za brzu provjeru.

---
Aplikacija: http://localhost:3000 (backend APP_ENV=pdrdev na 8001). Nalozi qa.admin, qa.operator, qa.methodologist, qa.reader — lozinka nije u repou (lokalna pdrdev baza). Kod: grana feature/pdr-module. Puni pregled svih taskova: nffis-frontend/docs/pdr-review/REVIEW-SVIH-TASKOVA.md

<!-- TASK: pdr-f11-korisnici-ui -->
### F11 — Upravljanje korisnicima (UI)

**Zašto smo ovo radili:** administracija bez programera.

**Prethodno stanje:** nije postojao ekran za korisnike.

**Novo stanje — šta smo uradili i kako:** listu s pretragom i prikazom uloge, formu za novi nalog s validacijom i
**Disable/Enable** iz liste.

**Kako provjeriti i kako treba da izgleda:** prazna forma se ne pošalje; slaba lozinka odbijena uz objašnjenje;
status se mijenja odmah u listi.

---
Aplikacija: http://localhost:3000 (backend APP_ENV=pdrdev na 8001). Nalozi qa.admin, qa.operator, qa.methodologist, qa.reader — lozinka nije u repou (lokalna pdrdev baza). Kod: grana feature/pdr-module. Puni pregled svih taskova: nffis-frontend/docs/pdr-review/REVIEW-SVIH-TASKOVA.md

<!-- TASK: pdr-b18-strogi-scoping -->
### B18 — Strogo razdvajanje po entitetima

**Zašto smo ovo radili:** korisnik bez entitetskog modula je viđao podatke **svih** entiteta, jer je sistem
padao na „pokaži sve". To je suprotno CRD-u (C6/PDR8).

**Prethodno stanje:** nema entitetskog modula → vidi sve.

**Novo stanje — šta smo uradili i kako:** zastavicu `ENTITY_STRICT_SCOPING` koja takvom korisniku ostavlja samo
zajedničke podatke, provučenu kroz požare, perimetre i PDR izvještaje. JICA i MoS imaju sve
entitetske module, pa nastavljaju vidjeti cijelu BiH.

**⚠ Namjerno ugašeno i čeka odluku:** da je uključeno, uloge poput Civilne zaštite bi odmah
izgubile pristup FBiH i RS podacima. Prije uključivanja treba odluka **koja uloga dobija koji
entitet**. Testira se tek na stagingu, nakon te odluke.

---
Aplikacija: http://localhost:3000 (backend APP_ENV=pdrdev na 8001). Nalozi qa.admin, qa.operator, qa.methodologist, qa.reader — lozinka nije u repou (lokalna pdrdev baza). Kod: grana feature/pdr-module. Puni pregled svih taskova: nffis-frontend/docs/pdr-review/REVIEW-SVIH-TASKOVA.md

<!-- TASK: pdr-b13-indeksi-server -->
### B13 — Angström, GFDI i KBDI kao serverski proizvodi

**Zašto smo ovo radili:** ti indeksi su se računali **u browseru**, po heuristici, iz nekoliko AWS tačaka.
Rezultat je zavisio od toga ko i kad otvori mapu, nije bilo historije, nije pokrivalo cijelu
BiH i nije odgovaralo objavljenim formulama. Takav broj se ne može staviti u izvještaj.

**Prethodno stanje:** `GISMap.tsx` je računao indekse na klijentu i iz browsera vukao Open-Meteo; nije
bilo rastera ni arhive, pa se jučerašnja vrijednost nije mogla ponovo dobiti.

**Novo stanje — šta smo uradili i kako:** dnevne serverske proizvode za cijelu BiH (mreža 0,1°), svaki kao zapis u
`fire_weather_products` s COG i GeoJSON artefaktom i historijom, isto kao FWI. Objavljene
formule: **Angström** (Chandler i sar. 1983), **GFDI** (McArthur Mk3; Noble, Bary i Gill 1980),
**KBDI** (Keetch i Byram 1968, metrički 0–203,2 mm, *stateful* — stanje po tački se prenosi na
sljedeći dan). **Bez novog povlačenja s Open-Meteo** — koriste iste satne podatke koje FWI već
skida. Pretpostavke (stepen sušenja trave, godišnje padavine) su u configu i svaki proizvod
nosi upozorenje o njima.

**Kako provjeriti i kako treba da izgleda:** tri nova sloja u meniju FWI; legenda pokazuje skalu i klase tog
indeksa; promjena datuma mijenja srednju vrijednost. KBDI skala je 0–203,2 mm.
**Napomena:** lokalni podaci su sintetički (nema GDAL-a na mašini), pa brojevi nisu stvarno
vrijeme — provjerava se da lanac radi.

---
Aplikacija: http://localhost:3000 (backend APP_ENV=pdrdev na 8001). Nalozi qa.admin, qa.operator, qa.methodologist, qa.reader — lozinka nije u repou (lokalna pdrdev baza). Kod: grana feature/pdr-module. Puni pregled svih taskova: nffis-frontend/docs/pdr-review/REVIEW-SVIH-TASKOVA.md

<!-- TASK: pdr-f07-rasteri-indeksa -->
### F7 — Slojevi indeksa s timelineom

**Zašto smo ovo radili:** svaki indeks mora biti zaseban sloj sa svojom skalom, ali s istim kalendarom,
da se dani mogu uporediti.

**Prethodno stanje:** indeksi su bili dio jednog heurističkog prikaza, bez timelinea.

**Novo stanje — šta smo uradili i kako:** tri sloja u meniju **FWI**; u jednom trenutku je uključen jedan sloj opasnosti,
a svi dijele isti timeline datuma, s **Play/Pause** animacijom.

**Kako provjeriti i kako treba da izgleda:** prebacivanje između indeksa mijenja legendu i skalu, a datum ostaje;
Play mijenja datum i vrijednost, Pause zaustavlja.

---
Aplikacija: http://localhost:3000 (backend APP_ENV=pdrdev na 8001). Nalozi qa.admin, qa.operator, qa.methodologist, qa.reader — lozinka nije u repou (lokalna pdrdev baza). Kod: grana feature/pdr-module. Puni pregled svih taskova: nffis-frontend/docs/pdr-review/REVIEW-SVIH-TASKOVA.md

<!-- TASK: pdr-d01-izvori-podataka -->
### D1 — Evaluacija izvora podataka

**Zašto smo ovo radili:** trebalo je odlučiti koji se izvor koristi za šta — EU/globalni (CLC 2018, DEM
GLO-30, WorldCover) ili lokalni visoke rezolucije (sastojine, katastar, registri). Bez tog
popisa svaka analiza može biti rađena po drugom ulazu.

**Prethodno stanje:** slojevi su se birali pogađanjem; nije bilo ni inventara ni ocjene kvaliteta.

**Novo stanje — šta smo uradili i kako:** `nffis-backend/docs/PDR_DATA_SOURCES.md` s pet sekcija: EU/globalni izvori,
lokalni izvori visoke rezolucije, checklista za metodološki tim, `gdal_rasterize` recept za
CLC 100 m i šablon metodološke napomene. Opisano je i kako se lokalni sloj uključuje preko
env varijable.

**Kako provjeriti i kako treba da izgleda:** dokument ima svih pet sekcija i za svaki sloj navodi izvor, godinu
i rezoluciju. Službena ocjena kvaliteta ostaje na metodološkom timu.

---
Aplikacija: http://localhost:3000 (backend APP_ENV=pdrdev na 8001). Nalozi qa.admin, qa.operator, qa.methodologist, qa.reader — lozinka nije u repou (lokalna pdrdev baza). Kod: grana feature/pdr-module. Puni pregled svih taskova: nffis-frontend/docs/pdr-review/REVIEW-SVIH-TASKOVA.md

<!-- TASK: pdr-d02-metodoloska-napomena -->
### D2 — Šablon metodološke napomene

**Zašto smo ovo radili:** koeficijenti su se odobravali bez pisanog obrazloženja — kad neko pita zašto je
hektar šume vrednovan tako, nije bilo dokumenta.

**Prethodno stanje:** nije bilo ni šablona ni obaveznog teksta.

**Novo stanje — šta smo uradili i kako:** šablon u `PDR_DATA_SOURCES.md` §5 koji se kopira u napomenu seta koeficijenata
prije odobravanja; napomena se čuva uz verziju, pa svaki izvještaj računat po njoj ima i
obrazloženje.

**Kako provjeriti i kako treba da izgleda:** šablon pokriva izvore, metodu, pretpostavke i datum; napomena
odobrene verzije se vidi i ne može se mijenjati nakon odobravanja. Stvarne stope i zvanično
prihvatanje su na metodološkom timu (PDR04).

---
Aplikacija: http://localhost:3000 (backend APP_ENV=pdrdev na 8001). Nalozi qa.admin, qa.operator, qa.methodologist, qa.reader — lozinka nije u repou (lokalna pdrdev baza). Kod: grana feature/pdr-module. Puni pregled svih taskova: nffis-frontend/docs/pdr-review/REVIEW-SVIH-TASKOVA.md

<!-- TASK: pdr-b22-load-test -->
### B22 — Test opterećenja

**Zašto smo ovo radili:** CRD (PDR11) traži dokaz da API izdrži očekivano opterećenje.

**Prethodno stanje:** nije postojao test; brzina se procjenjivala iz jednog browsera.

**Novo stanje — šta smo uradili i kako:** `nffis-backend/scripts/load/pdr-load-test.mjs` bez vanjskih zavisnosti.
Svaki virtualni korisnik ima vlastitu Sanctum sesiju; mjere se p50/p95, propusnost i stopa
grešaka; opcije `--report=1` i `--aoi=1`.

**Kako provjeriti i kako treba da izgleda:** lokalni rezultat s 3 korisnika je **0 % grešaka**
(`docs/pdr-review/load-test-local.txt`). **Prava mjera ide na staging** (php-fpm), npr.
`--users=50 --duration=120` — `artisan serve` je jednonitni pa lokalni brojevi ne govore
o kapacitetu. Prijava je ograničena na 5 pokušaja u minuti po IP.

---
Aplikacija: http://localhost:3000 (backend APP_ENV=pdrdev na 8001). Nalozi qa.admin, qa.operator, qa.methodologist, qa.reader — lozinka nije u repou (lokalna pdrdev baza). Kod: grana feature/pdr-module. Puni pregled svih taskova: nffis-frontend/docs/pdr-review/REVIEW-SVIH-TASKOVA.md

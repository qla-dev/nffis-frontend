# PDR modul — pregled svih naših taskova za manuelni review

Za svaki task: **poenta** (zašto postoji), **prije** (kako je bilo), **uradili smo**
(šta i kako), **kako treba da izgleda** (gdje se gleda i koji broj mora pisati).

**Obuhvat:** 31 task koji je radio agent `aki-claude`. Taskovi B14, B15, B21, F8, F10 i F13
pripadaju agentu `vedo-codex-nffis` i nisu u ovom pregledu — popisani su na kraju.

---

## Prije nego počneš

| Šta | Vrijednost |
|---|---|
| Backend | `APP_ENV=pdrdev php artisan serve --host=127.0.0.1 --port=8001` |
| Frontend | `npm run dev` → <http://localhost:3000> |
| Nalozi | `qa.admin` (super-admin), `qa.operator` (Uloga 2), `qa.methodologist` (Uloga 3), `qa.reader` (Uloga 5), `qa.disabled` (onemogućen, za probu) |
| Lozinka | ista za sve; nije u repou (lokalna `pdrdev` baza) |
| Testni fajlovi | `docs/pdr-review/fixtures/` i `docs/pdr-review/browser-qa-2026-10-22/` |
| Gotov export za uporedbu | `docs/pdr-review/exports/PDR-2026-00001-approved.pdf` i `.json` |

**Zatečeni podaci u bazi:**

| Referenca | Status | Entitet | Proračun |
|---|---|---|---|
| PDR-2026-00006 | nacrt | FBiH | ima |
| PDR-2026-00005 | nacrt | Brčko | nema |
| PDR-2026-00004 | odobren | FBiH | ima |
| PDR-2026-00002 | odobren | Brčko | ima |
| PDR-2026-00001 | odobren | FBiH | ima |

Sva tri odobrena imaju istu površinu (288,94 ha) i istu štetu (€1.362.143), jer su rađena
nad istim demo perimetrom — zato dashboard pokazuje 866,8 ha i €4.086.430.

---

## Sadržaj po redu testiranja

| # | ID | Task | Gdje se testira |
|---|---|---|---|
| 1 | B1 | Izvještaj: entitet, workflow, uloge | `#/pdr/new` → `#/pdr/{id}` |
| 2 | F1 | Wizard od 6 koraka | `#/pdr/new` |
| 3 | B2 | Upload i validacija perimetra | `#/pdr/{id}/step/2` |
| 4 | B19 | PDR uloge | `#/pdr` kao `qa.reader` |
| 5 | F3 | Ekran metodološke verifikacije | `#/pdr/{id}` kao `qa.methodologist` |
| 6 | B3 | Klasifikacija zemljišta (CLC 2018) | `#/pdr/{id}/step/5` |
| 7 | B4 | Registar slojeva za analizu | `#/pdr/{id}/step/5`, sekcija izvora |
| 8 | B5 | Ugroženost infrastrukture | `#/pdr/{id}/step/5` |
| 9 | B6 | Zaštićena područja | `#/pdr/{id}/step/5` |
| 10 | B7 | Procjena stanovništva | `#/pdr/{id}/step/5` |
| 11 | B8 | Matrica koeficijenata | `#/pdr/coefficients` |
| 12 | F4 | UI matrice koeficijenata | `#/pdr/coefficients` |
| 13 | B9 | Proračun štete | `#/pdr/{id}/step/5` |
| 14 | F2 | Vizualizacija štete | `#/pdr/{id}/step/5` |
| 15 | F5 | Lista izvještaja i filteri | `#/pdr` |
| 16 | B17 | Brčko distrikt | `#/pdr` filter + `#/pdr/new` |
| 17 | B11 | ERCC PDF + JSON export | `#/pdr/{id}` dugmad |
| 18 | B10 | AOI endpoint | `#/pdr/aoi` |
| 19 | F6 | AOI alat na mapi | `#/pdr/aoi` |
| 20 | F9 | PDR sažetak na dashboardu | ikona plamena + `#/pdr` |
| 21 | B16 | Dnevnik sinhronizacije | `#/pdr/sync` |
| 22 | F12 | Status sinhronizacije (UI) | `#/pdr/sync` |
| 23 | B12 | MODIS žarišne tačke | `#/pdr/sync` — **treba FIRMS ključ** |
| 24 | B20 | Upravljanje korisnicima (API) | System → Users |
| 25 | F11 | Upravljanje korisnicima (UI) | System → Users |
| 26 | B18 | Strogo razdvajanje entiteta | **ne testira se lokalno** |
| 27 | B13 | Angström, GFDI, KBDI na serveru | mapa → meni FWI |
| 28 | F7 | Slojevi indeksa s timelineom | mapa → meni FWI |
| 29 | D1 | Evaluacija izvora podataka | dokument |
| 30 | D2 | Šablon metodološke napomene | dokument + `#/pdr/coefficients` |
| 31 | B22 | Test opterećenja | komandna linija |

---

# A — Osnova izvještaja

## 1. B1 — Izvještaj: entitet, workflow i uloge

**Poenta:** sistem mora znati šta je PDR izvještaj, u kojem je stanju i ko smije šta s njim.
Bez toga nema ni evidencije ni odgovornosti.

**Prije:** nije postojala tabela `pdr_reports` ni API. Izvještaji su bili fajlovi po mailovima,
pa se nije znalo koji je verzija važeća ni ko ju je odobrio.

**Uradili smo:** tabelu i API `/api/pdr-reports` (lista, kreiranje, izmjena, brisanje nacrta,
predaja, verifikacija). Status ide **nacrt → računat → predan → odobren/odbijen**.
Ugrađen je princip četiri oka: autor ne može odobriti vlastiti izvještaj (osim super-admina).
Svaki upit je ograničen na entitet korisnika.

**Kako treba da izgleda:** `qa.operator` napravi izvještaj i preda ga; poslije predaje nema
više ni jedno dugme za izmjenu. `qa.methodologist` ga odobri. Ako `qa.operator` pokuša
odobriti svoj izvještaj, sistem odbije.

## 2. F1 — Wizard od 6 koraka

**Poenta:** vođen unos od incidenta do gotovog izvještaja, da svaki izvještaj ima isti
sadržaj i da se ne preskoči obavezan podatak.

**Prije:** nije postojao ni jedan PDR ekran — aplikacija je imala mapu, požare i prijave.

**Uradili smo:** Incident → Perimetar → Metapodaci → Validacija → Proračun → Izvještaj.
Svaki korak ima svoj URL (`#/pdr/{id}/step/N`) i pamti unos, pa se posao može prekinuti
i nastaviti kasnije.

**Kako treba da izgleda:** svih 6 koraka prolazi; vraćanje nazad ne gubi podatke;
6. korak pokaže kompletan pregled s dugmetom za predaju.

## 3. B2 — Upload i validacija perimetra

**Poenta:** perimetar dolazi s terena kao SHP ili KML. Neispravna geometrija daje besmislenu
površinu, a na toj površini se računa šteta u milionima eura — zato je validacija ključna.

**Prije:** perimetar se mogao samo crtati u aplikaciji. Nije bilo uploada, validacije ni
provjere da je poligon uopšte u BiH.

**Uradili smo:** parser za zipovani SHP (+`.prj`), KML, KMZ, GeoJSON i nacrtani poligon →
4326 MultiPolygon. Automatski zatvara prstenove; odbija samopresijecanje, rupe van vanjske
granice, preklapanje dijelova, koordinate koje nisu lon/lat i poligone van BiH. Na PostGIS-u
radi reprojekciju (`source_srid`, npr. 3908) i `ST_IsValid`. Površina je geodetska, u ha.
Dodana je i zaštita od zip-bombe: veličina svake datoteke u arhivi se provjerava prije
raspakivanja (maks. 50 MB).

**Kako treba da izgleda:** `trebevic-perimeter.geojson` i `.kml` daju **288,94 ha i 10 vrhova**.
`self-intersection.geojson` i `outside-bih.geojson` budu odbijeni uz jasnu poruku, bez spremanja.
Crtanje po mapi radi od 3 tačke naviše.

## 4. B19 — PDR uloge

**Poenta:** tri nivoa pristupa iz CRD-a: Uloga 2 kreira, Uloga 3 odobrava, Uloga 5 (MoS)
čita **samo odobrene** izvještaje. Donosilac odluka ne smije vidjeti tuđe nacrte.

**Prije:** RBAC je postojao za požare i slojeve, ali PDR modul i njegova prava nisu postojali.

**Uradili smo:** module `pdr-reports` (Uloga 2 kreira, Uloga 5 vidi odobrene) i
`pdr-methodology` (Uloga 3 odobrava ili odbija), provučene i kroz API i kroz UI.

**Kako treba da izgleda:** `qa.reader` vidi samo odobrene izvještaje i nema dugme **New report**.
Nacrt mu se ni preko direktnog linka ne otvori (404), a pokušaj kreiranja vrati 403.

## 5. F3 — Ekran metodološke verifikacije

**Poenta:** metodolog mora vidjeti šta odobrava i mora ostaviti pisano obrazloženje, da se
kasnije zna zašto je iznos prihvaćen.

**Prije:** nije postojao ekran verifikacije; odobravanje se dogovaralo mailom ili telefonom.

**Uradili smo:** panel s rezultatima proračuna, korištenim izvorima i poligonom. Napomena je
**obavezna** i za odobravanje i za odbijanje; uz odluku se zapisuje ime metodologa i vrijeme.

**Kako treba da izgleda:** dok je napomena prazna, **Approve** i **Reject** su ugašeni.
Kad se upiše, odobravanje radi i na izvještaju piše ko je i kada odobrio.

---

# B — Analiza opožarenog područja

Sve četiri analize se pokreću jednim **Recalculate** na koraku 5 i prikazuju na istom ekranu.

## 6. B3 — Klasifikacija zemljišta (CLC 2018)

**Poenta:** šteta se ne računa po hektaru „šume" paušalno — svaka klasa zemljišta ima svoju
vrijednost. Zato opožareno područje mora biti razvrstano po CLC klasama i EU grupama.

**Prije:** nije postojala CLC klasifikacija; `FireImpactService` je presijecao samo zone
težine požara s grubo imenovanim slojevima.

**Uradili smo:** uvoz CLC 2018 za BiH (vektor + 100 m raster preko `gdal_rasterize`),
presijecanje perimetra → ha po klasi, grupisano po EU pravilima (privredne šume, poljoprivredno
zemljište, niska vegetacija, ostalo). **Površina klase je unija**, pa se preklopljeni izvorni
poligoni ne broje dvaput — to dokazuje i PostGIS test nad poligonom poznate površine.

**Kako treba da izgleda:** tabela *Burnt area by land cover* s pet CLC klasa i EU grupama.
Zbir klasa je 288,93 ha prema ukupnih 288,94 ha — razlika je zaokruživanje na dvije decimale,
nije greška.

## 7. B4 — Registar slojeva za analizu

**Poenta:** analiza mora znati **tačno** iz koje tabele je šta uzeto. Ako se sloj bira
pogađanjem po imenu, ista analiza sutra može dati drugi rezultat.

**Prije:** `FireImpactService` je slojeve pronalazio po imenu tabele. Zamjena ili preimenovanje
sloja je tiho mijenjalo rezultat.

**Uradili smo:** `config/pdr.php` eksplicitno navodi tabelu za svaki skup podataka. Lokalni
sloj visoke rezolucije se uključuje preko env varijable (`PDR_LAND_COVER_TABLE`), bez diranja
koda. Svaki izvještaj pamti korištene izvore.

**Kako treba da izgleda:** sekcija **Data sources used** na koraku 5 navodi konkretne tabele,
izvor, broj elemenata i datum podataka.

## 8. B5 — Ugroženost infrastrukture

**Poenta:** šteta nije samo izgorjelo zemljište — ceste i objekti u zoni požara su zaseban
trošak, a i pojas oko perimetra je ugrožen.

**Prije:** nije postojalo. Infrastruktura se nije vezivala za perimetar.

**Uradili smo:** dužinu cesta (km po klasi) i broj objekata unutar perimetra **i** u tampon
zoni od 500 m (`PDR_EXPOSURE_BUFFER_M`, podesivo).

**Kako treba da izgleda:** za demo perimetar **13,13 km cesta i 26 objekata** u perimetru,
**10,6 km i 19 objekata** u tamponu. Tampon mora biti prikazan odvojeno od perimetra.

## 9. B6 — Zaštićena područja

**Poenta:** požar u zaštićenom području ima drugu težinu i ide u zaseban izvještaj prema EU.

**Prije:** nije postojalo.

**Uradili smo:** uvoz sloja zaštićenih područja i presjek s perimetrom — ha po lokalitetu
**i procenat samog lokaliteta** koji je zahvaćen.

**Kako treba da izgleda:** dva lokaliteta, ukupno 288,94 ha, uz procenat za svaki lokalitet.

## 10. B7 — Procjena stanovništva

**Poenta:** broj ugroženih ljudi je obavezno polje u ERCC izvještaju.

**Prije:** nije postojalo.

**Uradili smo:** procjenu iz broja stambenih objekata × **2,97** osobe po domaćinstvu
(popis 2013). Metoda je ispisana u samom izvještaju, da se broj ne čita kao mjerenje.

**Kako treba da izgleda:** **59 osoba** u perimetru, **36** u tamponu, uz jasno navedenu
metodu. Ovo je procjena, ne stvarni broj stanovnika — bolje rješenje bi bio GHS-POP raster
ili popisni krugovi, to je ostavljeno kao prijedlog.

---

# C — Novac: koeficijenti i proračun

## 11. B8 — Matrica ekonomskih koeficijenata

**Poenta:** iznos štete ne smije zavisiti od toga ko je i kad promijenio stopu. Mora se znati
po kojim je stopama svaki izvještaj računat, i te stope smije mijenjati samo metodologija.

**Prije:** nije postojalo — stope bi bile zakucane u kodu ili unesene ručno u SQL.

**Uradili smo:** verzionisane setove koeficijenata sa životnim ciklusom **nacrt → odobren →
povučen**. Uređuje ih i odobrava samo Uloga 3. Stope su po EU grupi, s posebnim stopama po
pojedinoj CLC klasi, po klasi ceste i po objektu. Prazno polje znači „koristi zadanu stopu
grupe". Svaki izvještaj pamti **po kojoj je verziji** računat.

**Kako treba da izgleda:** u listi su tri verzije — v3 odobrena, v2 nacrt, v1 povučena.
Samo jedna smije biti APPROVED. Nacrt se može uređivati, odobrena i povučena ne.
**Ključna provjera:** na koraku 5 starog izvještaja ispod tabele štete piše `Coefficient set v1`,
iako je v1 danas povučena — izvještaj pamti po čemu je računat.

## 12. F4 — UI matrice koeficijenata

**Poenta:** metodološki tim mora unositi stope **bez programera**.

**Prije:** nije postojao ekran; promjena stope bi značila SQL.

**Uradili smo:** uređivač sa četiri sekcije i ukupno 39 polja: EU grupe (EUR/ha), posebne
stope po CLC klasi, ceste (EUR/km po klasi), objekti i ekološka vrijednost zaštićenog
područja. Dugmad **New draft version**, **Save**, **Approve this version**.

**Kako treba da izgleda:** sve četiri sekcije vidljive; spremanje radi; odobravanje zaključa
verziju; nova verzija kreće kao nacrt.

## 13. B9 — Proračun štete

**Poenta:** CRD traži da proračun bude gotov ispod 2 minute i da rezultat bude ponovljiv,
s zapisanim ulazima.

**Prije:** nije postojalo.

**Uradili smo:** `POST /pdr-reports/{id}/calculate` koji pokreće B3–B8 nad perimetrom i sprema
rezultat zajedno s izvorima podataka i verzijom koeficijenata. Ako nema odobrenog seta
koeficijenata, šteta se **ne prikazuje** i piše zašto — da se ilustrativne stope ne bi
pročitale kao stvarne.

**Kako treba da izgleda:** demo proračun traje **0,1–0,7 s** i daje **€1.362.143**.
Bez odobrene matrice nema iznosa, nego objašnjenje.

## 14. F2 — Vizualizacija štete

**Poenta:** rezultat mora biti čitljiv bez otvaranja baze.

**Prije:** nije postojalo.

**Uradili smo:** ekran s karticama sažetka (površina, šteta), grafikonom i tabelom po CLC
klasama, infrastrukturom, zaštićenim područjima, stanovništvom i izvorima podataka.

**Kako treba da izgleda:** sve sekcije popunjene nakon proračuna; kartice iste visine s
poravnatim brojevima; iznosi se slažu s tabelom ispod.

---

# D — Lista, entiteti i export

## 15. F5 — Lista izvještaja i filteri

**Poenta:** različite institucije gledaju različite podskupove — po statusu i po entitetu.

**Prije:** nije postojala lista PDR izvještaja.

**Uradili smo:** listu s filterom po statusu i entitetu (FBiH, RS, Brčko distrikt, državni
nivo), jasnom porukom kad nema rezultata, i bez dugmeta za kreiranje za Ulogu 5.

**Kako treba da izgleda:** *Draft* → 00006 i 00005. *Rejected* → prazno, uz poruku
„No reports match the selected filters." *Approved* → 00004, 00002, 00001.

## 16. B17 — Brčko distrikt

**Poenta:** Brčko distrikt nije ni FBiH ni RS, a sistem ga nije poznavao kao zaseban entitet —
pa bi njegovi izvještaji završili pod pogrešnom nadležnošću.

**Prije:** postojali su samo FBiH i RS.

**Uradili smo:** novi entitet/modul `bd`, provučen kroz klasifikaciju regija, slojeva i požara,
kroz filter u listi i kroz izbor u wizardu.

**Kako treba da izgleda:** filter *Brčko District* → 00005 i 00002. *Republika Srpska* → prazno.
U `#/pdr/new` je **Brčko District** ponuđen uz FBiH, RS i državni nivo.

## 17. B11 — ERCC dvojezični PDF + JSON

**Poenta:** izvještaj prema ERCC/UCPM ima propisana obavezna polja i mora biti dvojezičan;
radio se ručno u Wordu. Trebao je i mašinski čitljiv oblik za dalje slanje.

**Prije:** postojao je samo PDF prijave incidenta (dompdf), bez ERCC strukture, karte i JSON-a.

**Uradili smo:** `export.pdf` i `export.json` (shema `nffis-pdr-ercc/1.0`) sa svim obaveznim
sekcijama — događaj, karta, CLC, infrastruktura, stanovništvo, zaštićena područja, šteta,
intervencija, tražena pomoć, kontakt i izvori podataka — plus SVG karta perimetra preko CLC-a,
cesta i zaštićenih područja. Dvojezično BS + EN. Dok izvještaj nije odobren, PDF nosi vodeni
žig **NACRT**.

**Kako treba da izgleda:** PDF se otvori i sadrži sve navedeno, sa **288,94 ha** i **€1.362.143**;
uporedi s `exports/PDR-2026-00001-approved.pdf`. JSON počinje shemom `nffis-pdr-ercc/1.0`.
Nacrt 00006 mora imati žig NACRT.

**⚠ Otvoreno:** 22.10. su oba linka davala `{"message":"Unauthenticated."}`. Vedad je 04.11.
prijavio istu grešku na PDF-u incidenta (`pdr-pdf-unauthenticated-20261104`, sada u *Done*),
ali ni u jednom repou nema commita koji to rješava. U međuvremenu su linkovi postali relativni
(`/api/pdr-reports/1/export.pdf`, isti origin kroz Vite proxy), pa je moguće da je greška
nestala sama. **Ovo treba kliknuti prvo.**

---

# E — AOI alat

## 18. B10 — AOI endpoint

**Poenta:** brza procjena proizvoljnog područja, bez kreiranja izvještaja — da se ne prave
prazni izvještaji samo da bi se nešto izračunalo.

**Prije:** nije postojalo; analiza je radila isključivo nad perimetrom evidentiranog požara.

**Uradili smo:** endpoint koji za ad-hoc poligon vrati istu analizu (CLC, ceste, objekti,
stanovništvo, zaštićena, šteta), bez ikakvog upisa u bazu izvještaja.

**Kako treba da izgleda:** statistika se prikaže, a u `#/pdr` se **ne pojavi** novi zapis.
Neispravna geometrija bude odbijena istom validacijom kao u wizardu.

## 19. F6 — AOI alat na mapi

**Poenta:** nacrtaj područje i odmah vidi statistiku.

**Prije:** nije postojalo.

**Uradili smo:** ekran s crtanjem po mapi (brojač vrhova, Undo vertex, Clear), uploadom
datoteke i panelom statistike ispod mape.

**Kako treba da izgleda:** crtanje s 3+ vrha → brojač raste, Undo i Clear rade, Calculate daje
rezultat.

**⚠ Poznato odstupanje:** kad se područje **učita iz datoteke**, analiza se prikaže i površina
je tačna (288,94 ha), ali brojač ostane `0 vertices`, a **Clear**, **Undo vertex** i
**Calculate statistics** ostanu ugašeni — učitani poligon se tim kontrolama ne može obrisati
ni ponovo proračunati. Mjesto u kodu: `components/Pdr/AoiTool.tsx`. Ovo treba potvrditi i
kartica ide na ispravku.

---

# F — Dashboard i sinhronizacija

## 20. F9 — PDR sažetak na dashboardu

**Poenta:** rukovodilac treba jedan ekran: koliko čeka verifikaciju, koliko je odobreno ove
godine, kolika je površina i šteta.

**Prije:** dashboard je imao požare i detekcije, ali ništa o izvještajima o šteti.

**Uradili smo:** `/api/pdr-reports/summary` → broj po statusu, odobrena površina i šteta ove
godine, posljednji izvještaji, greške sinhronizacije u 24 h. Uvijek ograničeno na entitet
korisnika. Ista komponenta stoji na Fire monitoring dashboardu i na vrhu `#/pdr`.

**Kako treba da izgleda:** AWAITING VERIFICATION **0**, DRAFTS **2**, APPROVED BURNT AREA
**866,8 ha**, APPROVED DAMAGE **€4.086.430**. Brojevi se moraju izvesti: 3 × 288,94 = 866,82 ha;
3 × 1.362.143 = 4.086.429 (prikaz zaokružen). **Isti brojevi moraju stajati i na vrhu `#/pdr`.**

## 21. B16 — Dnevnik sinhronizacije

**Poenta:** kad podatak zastari, mora se moći vidjeti kada je koji uvoz zadnji put uspio i
koliko je zapisa donio. Bez toga se tiho radi sa starim podacima.

**Prije:** cron poslovi su se izvršavali bez traga; stanje se znalo samo iz logova na serveru.

**Uradili smo:** tabelu `data_sync_runs` koja bilježi svaki FireWatch, MODIS i PDR uvoz
(izvor, status, trajanje, broj zapisa, greška) i API `/api/data-sync-runs`.

**Kako treba da izgleda:** tabela s vremenom zadnjeg uspjeha, trajanjem i brojem zapisa;
klik na izvor filtrira listu.

## 22. F12 — Status sinhronizacije (UI)

**Poenta:** isto, ali da čovjek ne mora tražiti po logovima — jedan tab pokazuje stanje svih
izvora.

**Prije:** nije postojalo.

**Uradili smo:** tab **Data synchronisation** (`#/pdr/sync`) s listom izvora, vremenom zadnjeg
uspjeha, trajanjem, brojem zapisa i filterom.

**Kako treba da izgleda:** dva postojeća izvora (CLC i zaštićena područja) s podacima;
kolone poravnate; filter radi.

## 23. B12 — MODIS Terra/Aqua žarišne tačke

**Poenta:** CRD (PDR07) traži i MODIS detekcije — bez njih se propuštaju požari koje drugi
senzori ne uhvate u tom prolazu.

**Prije:** polling je imao MTG, FIRMS VIIRS i Sentinel-3, bez MODIS-a.

**Uradili smo:** `PollModisHotspots` svakih 20 min šalje MODIS_NRT detekcije (Terra/Aqua
označene) u postojeći FireWatch; svaki run se upisuje u `data_sync_runs`.

**⚠ Ne može se potvrditi lokalno:** treba `FIRMS_MAP_KEY`. Bez njega nema MODIS unosa u
dnevniku, a izvori na dashboardu stoje `unknown`. To i treba zapisati u recenziju.

---

# G — Korisnici i pristup

## 24. B20 — Upravljanje korisnicima (API)

**Poenta:** nalozi su se dodavali ručno u bazi, a nije postojao način da se nalog onemogući —
zaposlenik koji ode zadržava pristup.

**Prije:** korisnici su postojali, ali bez admin API-ja; svaka promjena je išla kroz SQL.

**Uradili smo:** `/api/admin/users` (lista, kreiranje, izmjena, disable/enable, dodjela uloge),
jaku lozinku (min. 12 znakova, slova i brojevi), pravilo da samo super-admin dira super-admin
naloge, zabranu da korisnik onemogući sebe ili promijeni vlastitu ulogu, i prekid već otvorene
sesije onemogućenom nalogu (middleware `active-user`).

**Kako treba da izgleda:** onemogućen nalog se ne može prijaviti („This account has been
disabled."), a kad se vrati na Active prijava radi. `qa.disabled` je tu za brzu provjeru.

## 25. F11 — Upravljanje korisnicima (UI)

**Poenta:** administracija bez programera.

**Prije:** nije postojao ekran za korisnike.

**Uradili smo:** listu s pretragom i prikazom uloge, formu za novi nalog s validacijom i
**Disable/Enable** iz liste.

**Kako treba da izgleda:** prazna forma se ne pošalje; slaba lozinka odbijena uz objašnjenje;
status se mijenja odmah u listi.

## 26. B18 — Strogo razdvajanje po entitetima

**Poenta:** korisnik bez entitetskog modula je viđao podatke **svih** entiteta, jer je sistem
padao na „pokaži sve". To je suprotno CRD-u (C6/PDR8).

**Prije:** nema entitetskog modula → vidi sve.

**Uradili smo:** zastavicu `ENTITY_STRICT_SCOPING` koja takvom korisniku ostavlja samo
zajedničke podatke, provučenu kroz požare, perimetre i PDR izvještaje. JICA i MoS imaju sve
entitetske module, pa nastavljaju vidjeti cijelu BiH.

**⚠ Namjerno ugašeno i čeka odluku:** da je uključeno, uloge poput Civilne zaštite bi odmah
izgubile pristup FBiH i RS podacima. Prije uključivanja treba odluka **koja uloga dobija koji
entitet**. Testira se tek na stagingu, nakon te odluke.

---

# H — Indeksi opasnosti i mape

## 27. B13 — Angström, GFDI i KBDI kao serverski proizvodi

**Poenta:** ti indeksi su se računali **u browseru**, po heuristici, iz nekoliko AWS tačaka.
Rezultat je zavisio od toga ko i kad otvori mapu, nije bilo historije, nije pokrivalo cijelu
BiH i nije odgovaralo objavljenim formulama. Takav broj se ne može staviti u izvještaj.

**Prije:** `GISMap.tsx` je računao indekse na klijentu i iz browsera vukao Open-Meteo; nije
bilo rastera ni arhive, pa se jučerašnja vrijednost nije mogla ponovo dobiti.

**Uradili smo:** dnevne serverske proizvode za cijelu BiH (mreža 0,1°), svaki kao zapis u
`fire_weather_products` s COG i GeoJSON artefaktom i historijom, isto kao FWI. Objavljene
formule: **Angström** (Chandler i sar. 1983), **GFDI** (McArthur Mk3; Noble, Bary i Gill 1980),
**KBDI** (Keetch i Byram 1968, metrički 0–203,2 mm, *stateful* — stanje po tački se prenosi na
sljedeći dan). **Bez novog povlačenja s Open-Meteo** — koriste iste satne podatke koje FWI već
skida. Pretpostavke (stepen sušenja trave, godišnje padavine) su u configu i svaki proizvod
nosi upozorenje o njima.

**Kako treba da izgleda:** tri nova sloja u meniju FWI; legenda pokazuje skalu i klase tog
indeksa; promjena datuma mijenja srednju vrijednost. KBDI skala je 0–203,2 mm.
**Napomena:** lokalni podaci su sintetički (nema GDAL-a na mašini), pa brojevi nisu stvarno
vrijeme — provjerava se da lanac radi.

## 28. F7 — Slojevi indeksa s timelineom

**Poenta:** svaki indeks mora biti zaseban sloj sa svojom skalom, ali s istim kalendarom,
da se dani mogu uporediti.

**Prije:** indeksi su bili dio jednog heurističkog prikaza, bez timelinea.

**Uradili smo:** tri sloja u meniju **FWI**; u jednom trenutku je uključen jedan sloj opasnosti,
a svi dijele isti timeline datuma, s **Play/Pause** animacijom.

**Kako treba da izgleda:** prebacivanje između indeksa mijenja legendu i skalu, a datum ostaje;
Play mijenja datum i vrijednost, Pause zaustavlja.

---

# I — Dokumentacija

## 29. D1 — Evaluacija izvora podataka

**Poenta:** trebalo je odlučiti koji se izvor koristi za šta — EU/globalni (CLC 2018, DEM
GLO-30, WorldCover) ili lokalni visoke rezolucije (sastojine, katastar, registri). Bez tog
popisa svaka analiza može biti rađena po drugom ulazu.

**Prije:** slojevi su se birali pogađanjem; nije bilo ni inventara ni ocjene kvaliteta.

**Uradili smo:** `nffis-backend/docs/PDR_DATA_SOURCES.md` s pet sekcija: EU/globalni izvori,
lokalni izvori visoke rezolucije, checklista za metodološki tim, `gdal_rasterize` recept za
CLC 100 m i šablon metodološke napomene. Opisano je i kako se lokalni sloj uključuje preko
env varijable.

**Kako treba da izgleda:** dokument ima svih pet sekcija i za svaki sloj navodi izvor, godinu
i rezoluciju. Službena ocjena kvaliteta ostaje na metodološkom timu.

## 30. D2 — Šablon metodološke napomene

**Poenta:** koeficijenti su se odobravali bez pisanog obrazloženja — kad neko pita zašto je
hektar šume vrednovan tako, nije bilo dokumenta.

**Prije:** nije bilo ni šablona ni obaveznog teksta.

**Uradili smo:** šablon u `PDR_DATA_SOURCES.md` §5 koji se kopira u napomenu seta koeficijenata
prije odobravanja; napomena se čuva uz verziju, pa svaki izvještaj računat po njoj ima i
obrazloženje.

**Kako treba da izgleda:** šablon pokriva izvore, metodu, pretpostavke i datum; napomena
odobrene verzije se vidi i ne može se mijenjati nakon odobravanja. Stvarne stope i zvanično
prihvatanje su na metodološkom timu (PDR04).

---

# J — Opterećenje

## 31. B22 — Test opterećenja

**Poenta:** CRD (PDR11) traži dokaz da API izdrži očekivano opterećenje.

**Prije:** nije postojao test; brzina se procjenjivala iz jednog browsera.

**Uradili smo:** `nffis-backend/scripts/load/pdr-load-test.mjs` bez vanjskih zavisnosti.
Svaki virtualni korisnik ima vlastitu Sanctum sesiju; mjere se p50/p95, propusnost i stopa
grešaka; opcije `--report=1` i `--aoi=1`.

**Kako treba da izgleda:** lokalni rezultat s 3 korisnika je **0 % grešaka**
(`docs/pdr-review/load-test-local.txt`). **Prava mjera ide na staging** (php-fpm), npr.
`--users=50 --duration=120` — `artisan serve` je jednonitni pa lokalni brojevi ne govore
o kapacitetu. Prijava je ograničena na 5 pokušaja u minuti po IP.

---

# Šta je popravljeno poslije prvog testiranja

Ovo nisu zasebne kartice nego ispravke nađene tokom provjere — vrijedi ih spomenuti na reviewu:

| Šta | Zašto |
|---|---|
| Legenda FWI je rušila mapu (bijeli ekran) | commit `fbaadc0` je ispustio `FWI_LEGEND_SCALE`, pa je `ticks` bio `undefined` — mapa je padala na `ticks.map`. Vraćeno. |
| Heurističke formule indeksa u `GISMap.tsx` | tri kopije mrtvog koda koji je računao stare KBDI/GFI vrijednosti; obrisano, ostaju serverski proizvodi (B13). |
| Broj objekata bez pokrivenosti uvoza | ako uvoz ne pokriva područje, broj objekata je bio 0 umjesto „nema podataka" — sada je zaštićeno. |
| Ilustrativne i nepotpune sume štete | šteta se više ne prikazuje kao konačna ako je matrica ilustrativna ili analiza nepotpuna. |
| Paginacija liste i dnevnika sinhronizacije | duge liste su se učitavale u cijelosti. |
| Kartice sažetka i ikone (F2) | različite visine i neporavnati brojevi; ujednačeno. |
| Kolone u tabeli sinhronizacije | *Started* i *Status* nisu bili vertikalno centrirani. |
| `BH FWI` natpis na japanskom | prikazivalo se `undefined`. |

---

# Nije naše (agent `vedo-codex-nffis`)

Ovo su kartice drugog agenta — nisu u ovom pregledu i ne testiramo ih:
**B14** (FWI iz AWS stanica), **B15** (registar slojeva kao vremenska serija),
**B21** (atributi incidenta), **F8** (historijski pregled), **F10** (prevod starijih ekrana),
**F13** (forma atributa incidenta).

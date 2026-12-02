# PDR browser QA — 22.10.2026.

Testirao Codex na zahtjev korisnika. Ovo je samoprovjera implementacije, a ne ljudsko prihvatanje zadataka.

## Okruženje i obuhvat

- Lokalni frontend: http://127.0.0.1:3000; backend: 127.0.0.1:8001, APP_ENV=pdrdev.
- Odvojene lokalne PDR baze iz postojeće konfiguracije. Produkcija nije testirana niti mijenjana.
- Stvarne browser interakcije u odvojenom Codex browseru: operater, metodolog, čitalac i administrator.
- Procijenjen je svaki od 31 zadatka prethodno prebačenog u testing. Nije svaki kriterij svakog zadatka moguće potvrditi browserom; ograničenja su navedena ispod.
- Testovi nisu mijenjali izvorni kod aplikacije. Postojeće lokalne izmjene su sačuvane.

## Potvrđeni nedostaci

### 1. B11 — PDF i JSON export ne rade kroz browser

Reprodukcija: prijava kao pdr.reader → odobren izvještaj PDR-2026-00004 → ERCC data (JSON), odnosno ERCC report (PDF).

Oba linka otvore novi tab s odgovorom `{"message":"Unauthenticated."}`. Ista sesija normalno prikazuje sadržaj izvještaja. Nije dobijen PDF, pa sadržaj i izgled generisanog PDF-a nisu provjereni u ovom prolazu.

Dokazi: [JSON](08-json-export-unauthenticated.jpg), [PDF](09-pdf-export-unauthenticated.jpg).

### 2. F6 — AOI upload ostavi neusklađene kontrole

AOI statistics → Upload file → trebevic-perimeter.kml (ponovljeno i s KMZ).

Analiza i nacrtani perimetar se prikažu, površina je 288,94 ha. Međutim, brojač ostane `0 vertices`, a Clear, Undo vertex i Calculate statistics su onemogućeni. Korisnik ne može tim kontrolama obrisati učitani poligon ili ponoviti proračun. Crtanje poligona radi i ispravno ažurira broj vrhova.

Dokazi: [KML](03-aoi-kml.jpg), [KMZ](15-aoi-kmz.jpg).

### 3. Manji UI nedostatak u provjeri pristupa

Čitaocu nije prikazano dugme New report u listi. Direktan URL `#/pdr/new` ipak prikazuje formu i omogućava pokušaj kreiranja. Backend ispravno odbije zahtjev s 403; podaci nisu kreirani. Bilo bi jasnije blokirati i taj ekran za čitaoca.

Dokaz: [odbijeno kreiranje](07-reader-create-denied.jpg).

## Rezultat po zadatku

Prolazi znači da je navedeni scenarij provjeren sada; nije potvrda svih mogućih ulaza ili produkcijske spremnosti.

| Task | Rezultat | Sada provjereno / ograničenje |
|---|---|---|
| B1 workflow | Prolazi osnovni tok | Operater kreira, sprema i predaje; metodolog s obaveznom napomenom odobrava; operater poslije predaje nema kontrole za izmjenu. |
| B2 perimetar | Djelimično | GeoJSON i KML u wizardu: 288,94 ha, 10 vrhova. KML i KMZ u AOI daju isti rezultat. Samopresijecanje odbijeno i u wizardu. AOI odbija geometriju van BiH. SHP, projektovani CRS, rupe, višedijelni poligoni i zip-bomb granice nisu provjereni. |
| B3 CLC klasifikacija | Prolazi primjer | Novi proračun vraća pet CLC klasa i EU grupe. Zaokružene klase ukupno 288,93 ha prema ukupnih 288,94 ha; razlika odgovara prikazu na dvije decimale. Preklapanje ulaznih slojeva nije zasebno testirano. |
| B4 konfiguracija slojeva | Djelimično | UI bilježi konkretne korištene tabele, izvor, broj elemenata i datum. Zamjena sloja konfiguracijom nije testirana. |
| B5 infrastruktura | Prolazi primjer | Novi proračun: 13,13 km cesta i 26 objekata u perimetru; 10,6 km i 19 objekata u tamponu. |
| B6 zaštićena područja | Prolazi primjer | Dva lokaliteta, ukupno 288,94 ha i udjeli lokaliteta prikazani. |
| B7 stanovništvo | Prolazi primjer | 59 osoba u perimetru, 36 u tamponu; jasno navedena metoda stambeni objekti × 2,97. Nije provjera stvarnog broja stanovnika. |
| B8 koeficijenti | Prolazi osnovni tok | Metodolog kreira v3, mijenja naslov i napomenu, sprema i odobrava; v1 postaje retired, v3 se zaključava; AOI koristi v3. Stope ostale ilustrativne. |
| B9 proračun štete | Prolazi primjer | Stvarno pokrenut na novom izvještaju: 0,1 s, 1.362.143 EUR; sačuvani izvori i koeficijenti. Slučaj bez odobrene matrice nije ponovljen. |
| B10 AOI endpoint | Prolazi osnovni tok | Upload i crtanje vraćaju analizu bez kreiranja izvještaja; neispravne geometrije odbijene. UI nedostatak evidentiran pod F6. |
| B11 ERCC export | NE PROLAZI | PDF i JSON linkovi daju Unauthenticated. |
| B12 MODIS | Nije potvrđeno | Lokalni dnevnik ima samo stare CLC i protected uvoze. Dashboard prikazuje MTG/FIRMS/S3 kao unknown i nema vidljiv MODIS status. Stvarni FIRMS unos i periodično izvršavanje nisu potvrđeni. |
| B13 server indeksi | Djelimično | Historijski Angström, GFDI i KBDI se biraju, mijenjaju datum i daju različite srednje vrijednosti; KBDI raster vizuelno potvrđen. Naučna tačnost formula i izvor podataka nisu dokazani browserom. |
| B16 dnevnik sinhronizacije | Prolazi prikaz | Tabela, trajanje, broj zapisa i filtriranje klikom na CLC izvor rade. Novi zakazani uvoz nije pokretan. |
| B17 Brčko | Prolazi UI tok | Filter izdvoji Brčko izvještaj; novi nacrt PDR-2026-00005 sačuva Brčko District. Nije potpuna provjera geografskog scoping-a. |
| B18 strogi scoping | Nije potvrđeno | Zahtijeva posebno podešeno okruženje i provjeru matrice entitetskih prava; nije uključivan u ovom prolazu. |
| B19 uloge | Prolazi provjerene scenarije | Čitalac vidi odobrene izvještaje, ne vidi nacrt 5, direktan URL nacrta daje 404; pokušaj kreiranja daje 403. Samoodobravanje istog autora nije zasebno testirano. |
| B20 administracija korisnika | Djelimično | Pretraga, prikaz uloga, onemogućavanje i ponovno omogućavanje demo čitaoca rade. Onemogućeni nalog ne može se prijaviti. Kreiranje stvarnog novog naloga, promjena uloge i prekid već otvorene sesije nisu provjereni. |
| B22 load test | Nije potvrđeno | Jedan browser nije test konkurentnog opterećenja. Staging test s više korisnika nije izvršen. |
| D1 izvori podataka | Pregled dokumenta | Postojeći PDR_DATA_SOURCES.md ima inventar i lokalne izvore; browser prikazuje korištene izvore. Službena ocjena kvaliteta izvora nije provedena. |
| D2 metodološka napomena | Djelimično | Napomena matrice spremljena i odobrena; službeno metodološko prihvatanje i primjena dokumentacijskog šablona nisu potvrđeni. |
| F1 wizard | Prolazi | Svih šest koraka prođeno na novom izvještaju 4; metapodaci sačuvani i vidljivi na završnom pregledu. |
| F2 rezultati | Prolazi prikaz | Površina, šteta, grafikoni, CLC tabela, infrastruktura, stanovništvo i izvori prikazani nakon novog proračuna. |
| F3 verifikacija | Prolazi | Bez napomene odobravanje i odbijanje onemogućeni; s napomenom odobravanje radi i bilježi metodologa. Grana odbijanja nije izvršena. |
| F4 matrica UI | Prolazi osnovni tok | Nova verzija, spremanje napomene/naslova, odobravanje i zaključavanje odobrene verzije. |
| F5 lista | Prolazi osnovni tok | Status Rejected vraća praznu listu s jasnom porukom; Brčko filter vraća samo odgovarajući izvještaj; čitalac nema New report. Export dio ne prolazi zbog B11. |
| F6 AOI UI | NE PROLAZI u potpunosti | Crtanje, undo, tri minimalna vrha, analiza i clear rade. KML/KMZ upload ostavlja neusklađene kontrole. |
| F7 rasteri | Prolazi osnovni UI tok | Odabir tri indeksa, prethodni datum, promjena srednjih vrijednosti, KBDI raster na mapi. Play mijenja datum i vrijednost; Pause zaustavlja. Nije potvrda formula. |
| F9 dashboard | Djelimično | Novi odobreni izvještaj se pojavi u sažetku; ukupna odobrena površina 866,8 ha i šteta 4.086.430 EUR. MODIS dio nije vidljiv/potvrđen u lokalnoj sesiji. |
| F11 korisnici UI | Djelimično | Pretraga, forma, blokiranje prazne forme, disable/enable i odbijena prijava onemogućenog demo naloga. Kreiranje novog naloga nije izvršeno. |
| F12 sinhronizacija UI | Prolazi prikaz | Dva postojeća izvora, zadnji uspjeh, trajanje, broj zapisa i filter. Slučaj novog neuspjelog importa nije izazivan. |

## Lokalni testni podaci koji su ostali

- PDR-2026-00004: Browser QA 22.10.2026 – perimeter and workflow, FBiH, odobren od drugog testnog korisnika.
- PDR-2026-00005: Browser QA 22.10.2026 – private Brčko draft, nacrt bez spremljenog perimetra; korišten za provjeru skrivenosti nacrta.
- Matrica v3: Browser QA 22.10.2026 – illustrative rates only, odobrena isključivo u lokalnoj testnoj bazi; prethodna v1 je retired. Numeričke stope nisu mijenjane.
- pdr.reader: privremeno onemogućen, provjerena zabrana prijave, zatim vraćen na Active i ponovo uspješno prijavljen.

## Board

Statusi nisu mijenjani u done niti je korišten pass. Pokušaj zapisivanja nalaza preko API-ja odbijen je pravilima boarda za ovu člansku sesiju: agent ne može pisati ljudski komentar, a korisnički komentar mora biti ručno unesen bez lijepljenja. To pravilo nije zaobilaženo. Nalazi i slike sačuvani su ovdje.

## Preporučeni redoslijed daljnjeg rada

1. Ispraviti i ponoviti browser test PDF/JSON izvoza.
2. Uskladiti AOI kontrolno stanje nakon učitavanja fajla.
3. Zatvoriti preostale provjere: SHP/reprojekcija, prava samoodobravanja i aktivne sesije, MODIS unos/raspored, strogi scoping i staging opterećenje.

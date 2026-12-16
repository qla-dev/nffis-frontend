# PDR modul: 31 kartica u devet cjelina

Ovo je podsjetnik za prezentaciju. Kartice su složene u devet manjih cjelina. Za svaku cjelinu
stoji šta je i čemu služi, kako treba da radi, kako se to pokazuje i šta je test pokazao.

Svi rezultati su s **udaljene Akropola baze**: kartice B1–F12 testirane su 10.12., a B11–F11
07.12. Detalji su u [test-svih-kartica-2026-12-10.md](test-svih-kartica-2026-12-10.md) i
[test-bez-recenzije-2026-12-07.md](test-bez-recenzije-2026-12-07.md). Iznosi štete i razrada po
stavkama su u [PREZENTACIJA-BROJEVI.md](PREZENTACIJA-BROJEVI.md).

---

## Prije nego počneš (10 minuta ranije)

1. Provjeri da je Akropola dostupna preko Tailscalea, pa otvori tunel:
   `ssh -N -L 15432:127.0.0.1:5432 -L 8011:127.0.0.1:8001 akropola`
2. Pokreni backend s konfiguracijom `nffis-backend-remote` (port 8001) i frontend (port 3000).
3. Otvori <http://localhost:3000> i prijavi se kao `qla.dev`. Lozinku ukucaj sam.
4. Pri ruci drži fajl `docs/pdr-review/fixtures/trebevic-perimeter.geojson` (to je demo perimetar)
   i `browser-qa-2026-10-22/self-intersection.geojson` (on služi za pokazivanje odbijanja).

**Šta udaljena baza ima, a šta nema (stanje 16.12.):**
- OSM ceste, objekti, zaštićena područja i **zemljišni pokrov** postoje za okvir oko Trebevića.
  Zato koristi Trebević perimetar.
- **Zemljišni pokrov je privremeno iz OpenStreetMapa**, preslikan u CLC klase. Pravi CLC se ne
  može uvesti, jer EEA servis vraća 503. U izvještaju to piše pod *Data sources used*: „Land cover
  from OpenStreetMap (temporary CLC substitute)". Reci to naglas.
- **Odobrena je matrica „OKVIRNE STOPE za prezentaciju (16.12.2026.) – nisu zvanične"**. Zato se
  sada prikazuje iznos štete. Trebević daje **€1.597.542**: šuma 269,3 ha × 2.500 €/ha = €673.165,
  objekti €560.000, zaštićena područja €288.939 i ceste €66.308.
- Postoji samo jedan nalog, Super Admin. Nema posebnih naloga za operatora, metodologa ni čitaoca.

---

## 1. Izvještaj i njegov tok: od nacrta do odobrenja
**Kartice:** B1, F1, B2, F3, B19

**Šta je.** Svaki požar dobija svoj PDR izvještaj (Post-Disaster Report). Operativac ga pravi
kroz čarobnjak (wizard) od šest koraka. Metodolog ga zatim pregleda i odobri ili vrati.

**Kako treba da radi:**
- **F1 wizard.** Ima šest koraka i svaki korak ima svoj link (`#/pdr/6/step/3`). Unos ostaje
  sačuvan i kad osvježiš stranicu.
- **Korak 3 se sam popuni iz perimetra.** Popunjavaju se općina, kanton ili regija, naselje (samo
  u RS, jer za FBiH nema sloja naselja) i nacrt opisa. Ako u perimetru ima satelitskih detekcija,
  popunjava se i vrijeme otkrivanja. Popunjena polja su zeleno označena s „From the perimeter".
  Uzrok, intervencija i stradali ostaju ručni unos, jer se ne mogu zaključiti s karte.
- **B2 perimetar.** Opožareno područje se učitava kao KML, KMZ, GeoJSON ili SHP zip, ili se
  nacrta. Sistem odmah izračuna površinu i broj vrhova. Odbija poligon koji sam sebe siječe,
  poligon van BiH i neispravan fajl, i za svaki slučaj daje jasnu poruku.
- **B1 tok statusa:** nacrt → izračunat → predan → odobren ili odbijen.
  - Predan izvještaj je zaključan. Izmjena, ponovni proračun i brisanje vraćaju grešku.
  - Odbijen izvještaj (uz napomenu) ponovo postaje uređiv.
  - Kod odobrenog izvještaja zapisano je ko ga je odobrio i kada.
- **F3 verifikacija.** Dugmad *Approve* i *Reject* ugašena su dok se ne upiše napomena.
  Napomena i ime recenzenta vide se na izvještaju.
- **B19 uloge.** Postoje tri nivoa iz CRD-a: operativac pravi izvještaj, metodolog ga odobrava,
  a čitalac vidi samo odobrene izvještaje i nema dugme *New report*.

**Kako pokazati:**
1. Otvori `#/pdr/new`, upiši naslov i entitet i pokaži da se link mijenja po koraku.
2. Na koraku 2 učitaj Trebević perimetar. Treba pisati **288,94 ha, 10 vrhova**.
3. Učitaj `self-intersection.geojson` i pokaži da je odbijen.
4. Na koraku 6 klikni *Submit* i pokaži da su dugmad za izmjenu nestala.
5. Pokaži da su *Approve* i *Reject* ugašeni bez napomene, pa upiši napomenu.

**Šta reći.** „Operativac ne mora znati ništa o bazi. Kad preda izvještaj, više ga ne može
mijenjati, a svako odobrenje ima ime i vrijeme."

**Status.** B1, F1, B2 i F3 su prošli. SHP zip nije proban. **B19 se na udaljenoj bazi ne može
pokazati**, jer tamo nema naloga po ulogama. Kod i backend testovi za uloge postoje.

> Super Admin smije odobriti i svoj izvještaj (`PdrReportController.php:251`). Zato se pravilo
> „autor ne odobrava svoj izvještaj" s jednim nalogom ne vidi. Reci to ako pitaju.

---

## 2. Šta je izgorjelo: analiza područja
**Kartice:** B3, B4, B5, B6, B7

**Šta je.** Kad postoji perimetar, sistem ga presiječe s prostornim slojevima i izračuna šta
se nalazi unutar njega i u pojasu (tamponu) od 500 m oko njega.

**Kako treba da radi:**
- **B3 CLC.** Pokazuje površinu svake klase zemljišnog pokrova (CORINE 2018) i zbir po EU
  grupama: šume, niska vegetacija, poljoprivredno.
- **B4 registar slojeva.** Sistem zna tačno koju tabelu koristi za koji sloj i ne pogađa po
  imenu. U sekciji *Data sources used* navedeni su tabela, izvor, broj objekata i datum.
  Ako je sloj prazan, sistem daje upozorenje umjesto izmišljene nule.
- **B5 infrastruktura.** Daje dužinu cesta po klasi i broj objekata, i u perimetru i u tamponu.
- **B6 zaštićena područja.** Daje opožarenu površinu svakog lokaliteta i koliki je to procenat
  tog lokaliteta.
- **B7 stanovništvo.** Procjena je 2,97 osoba po stambenom objektu i metoda je ispisana uz broj.
  Ako u zoni ima objekata nepoznate namjene, sistem upozori da procjena nije pouzdana.

**Kako pokazati:** korak 5 izvještaja s Trebević perimetrom, sekcija po sekcija.

**Brojevi s udaljene baze:**
- Ceste: 13,08 km u 5 klasa.
- Objekti: 26 u perimetru i 19 u tamponu.
- Park prirode Trebević: 168,44 ha (3,3 % lokaliteta).
- Zaštićeni pejzaž Trebević: 120,5 ha (29 % lokaliteta).

**Status.** B4, B5, B6 i B7 su prošli. **B3 se pokazuje s OSM zamjenom za CLC.** Za Trebević je
93 % šuma (269,3 ha), zatim travnjaci, poljoprivreda i grmlje. 3,7 ha nije pokriveno i tako je i
označeno. Kad EEA servis proradi, uvozi se pravi CLC i vraća se `pdr_clc_2018`.
Upozorenja su do 10.12. bila na bosanskom; sada su na engleskom kao i ostatak aplikacije.

> Izvještaj PDR-2026-00006 izračunat je prije uvoza OSM slojeva, pa ima samo površinu. Za demo
> napravi **novi** izvještaj ili otvori neki nacrt i klikni *Recalculate*.

---

## 3. Koliko je šteta: koeficijenti i proračun
**Kartice:** B8, F4, B9, F2, D2

**Šta je.** Šteta u eurima je količina pomnožena sa stopom (npr. hektari crnogorične šume ×
€/ha). Stope se nalaze u matrici koeficijenata koju vodi metodolog.

**Kako treba da radi:**
- **B8 matrica.** Matrica ima verzije sa životnim ciklusom nacrt → odobrena → povučena. U jednom
  trenutku smije biti samo jedna odobrena verzija. Odobrena verzija je zaključana.
- **F4 uređivač.** Ima četiri sekcije: EU grupe, CLC klase, ceste, te objekti i zaštićena
  područja. Nacrt se može uređivati, odobrena verzija ne može.
- **B9 proračun.** Proračun pamti sve ulaze i **broj verzije stopa** po kojoj je rađen. Stari
  izvještaj zato i dalje pokazuje „v1", čak i kad je v1 povučena. CRD traži proračun ispod
  2 minute, a on traje djelić sekunde.
- **F2 prikaz rezultata.** Na jednom ekranu su kartice sažetka, grafikon, tabele po kategorijama
  i izvori podataka.
- **D2 metodološka napomena.** Uz svaku verziju matrice ide napomena. Šablon je u
  `PDR_DATA_SOURCES.md` §5.

**Kako pokazati:**
1. Otvori tab *Coefficient matrix* i nacrt „TEST Claude 10.12.", pa pokaži četiri sekcije.
2. Otvori korak 5 novog izvještaja s Trebević perimetrom i klikni *Recalculate*. Treba da piše
   **€1.597.542** i da je računato po matrici „OKVIRNE STOPE…".

**Šta reći.** „Stope ne izmišlja sistem. Unosi ih i odobrava metodološki tim (CRD PDR04), a
sistem garantuje da se za svaki izvještaj zna po kojoj je verziji računat. Dok matrica nije
odobrena, sistem ne prikazuje iznos."

**Status.** F2, F4 i B8 su prošli. Okvirne stope su odobrene 16.12. kako bi se iznos prikazao.
Nisu zvanične i treba ih zamijeniti stopama metodološkog tima. Izvještaji 00006 i 00007 su
odobreni prije toga, pa se ne mogu ponovo izračunati. **Za iznos napravi novi izvještaj.**

---

## 4. Lista izvještaja, entiteti i export za EU
**Kartice:** F5, B17, B11

**Kako treba da radi:**
- **F5 lista.** Izvještaji se filtriraju po statusu i entitetu, a postoji i pretraga. Kad nema
  rezultata, stoji poruka „No reports match the selected filters."
- **B17 Brčko distrikt.** Brčko je zaseban entitet u cijelom sistemu, ravnopravan s FBiH i RS.
- **B11 ERCC export.** Izvještaj se izvozi u dva oblika:
  - dvojezični PDF s kartom perimetra, tabelama i izvorima;
  - JSON po shemi `nffis-pdr-ercc/1.0` za EU centar za koordinaciju odgovora na hitne situacije
    (ERCC). Bez prijave export vraća 401.

**Kako pokazati:**
1. Na `#/pdr` izaberi *Brčko District*, treba ostati samo 00006. Izaberi *Republika Srpska*,
   lista treba biti prazna.
2. Izaberi *Rejected* i pokaži poruku za prazan rezultat.
3. Otvori izvještaj i klikni *ERCC report (PDF)* i *ERCC data (JSON)*.

**Status.** Sve tri kartice su prošle.

---

## 5. Brza procjena bez izvještaja: AOI alat
**Kartice:** B10, F6

**Šta je.** Brza procjena bilo kojeg područja („šta bi izgorjelo da požar dođe dovde") bez
pravljenja zvaničnog izvještaja.

**Kako treba da radi:**
- **F6 alat.** Područje se nacrta ili učita iz fajla. Brojač pokazuje broj vrhova, a postoje
  dugmad *Undo*, *Clear* i *Calculate statistics*.
- **B10 endpoint.** Vraća istu punu analizu kao izvještaj, ali **ne upisuje ništa** u listu
  izvještaja. Poligon koji sam sebe siječe vraća 422.

**Kako pokazati:**
1. Otvori tab *AOI statistics* i učitaj Trebević fajl. Treba pisati **10 vertices**.
2. Klikni *Calculate statistics* i pokaži rezultat.
3. Otvori listu izvještaja i pokaži da je broj izvještaja ostao isti.
4. Klikni *Clear* i pokaži da je sve obrisano.

**Status.** Obje kartice su prošle. Greška „poslije uploada piše 0 vertices i dugmad su ugašena"
**ispravljena je 07.12.** Starija bilješka u `PREZENTACIJA-REDOSLIJED.md` je zastarjela, pa to
više ne treba najavljivati kao grešku.

---

## 6. Nadzor: dashboard i sinhronizacija podataka
**Kartice:** F9, B16, F12, B12

**Kako treba da radi:**
- **F9 dashboard.** Na ekranu *Fire monitoring* je sekcija *Damage reports (PDR)*. Pokazuje
  koliko izvještaja čeka verifikaciju, broj nacrta, odobrenu površinu i štetu. Brojevi su isti
  kao na vrhu `#/pdr`.
- **B16 dnevnik sinhronizacije.** Svaki uvoz vanjskih podataka (OSM, CLC, MODIS) se zapisuje:
  izvor, status, trajanje, broj preuzetih i snimljenih zapisa, te okvir ili greška.
- **F12 panel.** Stranica `#/pdr/sync` prikazuje stanje po izvoru. Ako je bilo grešaka u
  zadnja 24 sata, dashboard to javlja i vodi na tu stranicu.
- **B12 MODIS.** Sistem automatski povlači satelitske detekcije požara iz NASA FIRMS servisa.

**Kako pokazati:**
1. Na *Fire monitoring* pokaži sekciju PDR: 1 odobren izvještaj, 288,9 ha.
2. Na `#/pdr/sync` pokaži uspjele OSM uvoze i neuspjele CLC uvoze s greškom 503.

**Status.** F9, B16 i F12 su prošli. **B12 se ne može pokazati**, jer nema `FIRMS_MAP_KEY`. Kod
je gotov, a ključ treba dati naručilac.

> Upozorenje „3 sync failures in 24 h" vidjelo se 10.12. Na dan prezentacije tih grešaka više
> nema u zadnja 24 sata, pa dashboard neće prikazati upozorenje. Uvozi su i dalje vidljivi na
> stranici sinhronizacije.
> Za neuspjeli uvoz kolona DETAILS pokazuje sirovi HTML umjesto kratke poruke. To je poznato i
> čeka ispravku.

---

## 7. Korisnici i pristup
**Kartice:** F11, B20, B18

**Kako treba da radi:**
- **F11 ekran.** U *System → User administration* je lista naloga s ulogom i statusom, uz
  pretragu i formu za novi nalog.
- **B20 pravila.** Server odbija:
  - slabu lozinku (ispod 12 znakova);
  - duplikat naloga;
  - dodjelu prava većih od vlastitih.

  Onemogućen nalog ne može se prijaviti.
- **B18 strogo razdvajanje entiteta.** Kad je uključeno, korisnik vidi samo podatke svog
  entiteta. **Namjerno je ugašeno** (zastavica `ENTITY_STRICT_SCOPING`) dok se ne odluči koja
  uloga dobija koji entitet.

**Kako pokazati:**
1. Otvori listu naloga i probaj pretragu.
2. Pokušaj napraviti nalog s kratkom lozinkom. Server odgovara „The password field must be at
   least 12 characters."

**Status.** Sve tri kartice su prošle. **Ne onemogućavaj nijedan nalog na udaljenoj bazi**, jer
su to stvarni timski nalozi.

**Šta reći za B18.** „To je pitanje za naručioca, ne propust. Mehanizam postoji i uključuje se
jednom zastavicom."

---

## 8. Indeksi požarne opasnosti
**Kartice:** B13, F7

**Šta je.** Indeksi su ranije računati u browseru, pa se rezultat nije mogao ponoviti. Sada su
Angström, GFDI (McArthur Mk3) i KBDI (Keetch–Byram) dnevni proizvodi za cijelu BiH. Računa ih
server po objavljenim formulama i čuva historiju.

**Kako treba da radi:**
- **B13 slojevi.** Na mapi, u meniju **FWI**, nalaze se tri sloja.
- **F7 timeline.** Za svaki indeks se bira datum. Kad promijeniš indeks, mijenjaju se legenda i
  skala, a datum ostaje isti. *Play* animira dane.

**Kako pokazati:**
1. Izaberi KBDI. Vrijednost se mijenja s datumom: 04.11. je 65,6, 03.11. je 69,3, a 02.11. je
   72,5.
2. Prebaci na Angström i pokaži da i on ima svoj timeline.

**Status.** Obje kartice su prošle. Timeline za ova tri indeksa bio je izgubljen i **vraćen je
07.12.** Udaljena baza ima po 309 dnevnih proizvoda za svaki indeks, od 01.01. do 05.11.2026.

> Sama slika rastera se lokalno ne iscrtava, jer su COG fajlovi na disku servera koji ih je
> izračunao. Legenda i vrijednosti rade. Kroz tunel prvo učitavanje traje i do 15 sekundi:
> sačekaj, nemoj klikati dalje.

---

## 9. Dokumentacija i test opterećenja (bez aplikacije)
**Kartice:** D1, B22

**Šta postoji:**
- **D1 izvori podataka.** Dokument `nffis-backend/docs/PDR_DATA_SOURCES.md` ima ove sekcije:
  - §1 EU i globalni izvori;
  - §2 lokalni izvori;
  - §3 checklista;
  - §4 rasterizacija CLC na 100 m;
  - §5 šablon napomene (D2).
- **B22 opterećenje.** Postoje skripta `nffis-backend/scripts/load/pdr-load-test.mjs` i rezultat
  `docs/pdr-review/load-test-local.txt`. Lokalno su bila 3 korisnika i 0 % grešaka.

**Šta reći.** „Pravo mjerenje opterećenja traži staging okruženje. Na timskoj bazi ga nismo
pokretali, da ne opteretimo bazu koju koriste drugi."

---

## Tri stvari koje reci prije nego ih pitaju

1. **Stope su ilustrativne.** Stvarne stope daje metodološki tim, i dok one nisu odobrene,
   sistem ne prikazuje iznos štete.
2. **CLC i MODIS** zavise od vanjskih servisa: EEA servis je bio nedostupan (503), a za MODIS
   nema FIRMS ključa. Kod je gotov u oba slučaja.
3. **Uloge (B19) i razdvajanje entiteta (B18)** čekaju odluku koji nalog dobija koju ulogu i koji
   entitet.

## Ako nešto zapne

- **Stranica se ne učitava ili prijava ne prolazi.** Vjerovatno je pao tunel. Provjeri Tailscale
  i ponovo pokreni `ssh` komandu s vrha dokumenta.
- **Indeks se sporo učitava.** Kroz tunel je to normalno, sačekaj do 15 sekundi.
- **Iznos štete je crtica.** Provjeri da je izvještaj izračunat poslije 16.12. i da je perimetar
  u području gdje postoje OSM slojevi (Trebević).

# Prezentacija na Akropoli: perimetar se crta po mapi

Ovaj vodič je za prezentaciju **sa samog Akropola računara**, bez GeoJSON fajla: perimetar se
crta mišem. Šta koja kartica radi objašnjeno je u [PREZENTACIJA-CJELINE.md](PREZENTACIJA-CJELINE.md).
Ovdje su samo razlike za Akropolu.

Stanje je provjereno 16.12.2026. na Akropolinom backendu: kod je povučen na najnoviji `main`, a
proračun Trebevića je probno pokrenut bez upisa u bazu.

---

## 1. Pokretanje

Na Akropoli tunel nije potreban, jer je baza lokalna (`127.0.0.1:5432`). To je ista baza
`nffis_datasets` na koju se mi spajamo izvana.

| Šta | Gdje | Stanje 16.12. |
|---|---|---|
| Backend | `C:\xampp\php\php.exe` na `127.0.0.1:8100`, koristi `nffis-backend\.env` | radi |
| Frontend | Vite na portu 3000 (`nffis-frontend`) | radi |
| Aplikacija | <http://localhost:3000> | prijava kao `qla.dev`, lozinku kucaš sam |

Ako je računar restartovan, pokreni ih iz PowerShella:

```powershell
cd C:\xampp\htdocs\nffis\nffis-backend; C:\xampp\php\php.exe artisan serve --host=127.0.0.1 --port=8100
```

```powershell
cd C:\xampp\htdocs\nffis\nffis-frontend; npm run dev -- --port 3000
```

> **Disk C: je skoro pun** (oko 540 MB slobodno). Ništa veliko ne spremaj na C:, jer može
> zakočiti Postgres.

---

## 2. Crtanje perimetra (korak 2)

1. Na *Damage reports (PDR)* klikni *New report*. Upiši naslov, npr. „DEMO Trebević",
   i entitet, pa klikni *Create draft report*.
2. Na koraku 2 klikni **Draw on map**.
3. Zumiraj na **Trebević**, jugoistočno od centra Sarajeva, iznad Starog Grada.
4. Klikom dodaj 8–10 tačaka oko šumovitog područja veličine oko **2 × 1,5 km**, što je
   otprilike 200–400 ha. Potrebne su najmanje tri tačke. *Undo vertex* briše zadnju tačku,
   a *Clear* briše sve.
5. Klikni **Validate perimeter**. Treba pisati „Geometry is valid and inside Bosnia and
   Herzegovina." uz površinu i broj vrhova.
6. Klikni **Save perimeter**, pa *Continue*.

**Savjeti:**
- **Ne crtaj ogroman poligon.** Izvještaj 00007 ima 44.315 ha i proračun je spor, a brojke
  nisu uvjerljive.
- **Ne crtaj preko samog sebe.** Linije koje se sijeku sistem odbije, i to je ujedno dobar
  trenutak da pokažeš validaciju.
- **Trebević je najbolji primjer**, jer se vidi i FBiH i RS u koraku 3. Proračun radi i bilo
  gdje drugo u BiH.

---

## 3. Korak 3: metapodaci se sami popune

Kad otvoriš korak 3, sistem iz nacrtanog perimetra popuni prazna polja. Za Trebević to izgleda
ovako:

| Polje | Vrijednost |
|---|---|
| Municipality | Istočni Stari Grad / Stari Grad |
| Canton / region | Istočno Sarajevo Region / Kanton Sarajevo |
| Locality | Sarajevo Dio- Dio Starog Grada / Studenkovici |
| Situation description | „Wildfire with a mapped burnt perimeter of … ha in …" |

- Popunjena polja su zeleno označena s **„From the perimeter"**. Ispravi ih ako treba.
- Trebević je na granici FBiH i RS, pa se vide obje općine. To je dobar primjer za pokazati.
- Uzrok, intervenciju i stradale upiši sam, ili klikni žuto dugme *Demo podaci*.
- Polja za datume ne dozvoljavaju budućnost ni pogrešan redoslijed.

**Šta reći:** „Operativac nacrta požar, a sistem sam kaže u kojoj je općini, kantonu i naselju.
On samo provjeri i dopuni ono što se s karte ne vidi."

---

## 4. Korak 5: šta će pisati na Akropoli

Akropola za zemljišni pokrov koristi **ESA WorldCover** (raster 10 m, uzorkovan na 100 m), a
ceste i objekte uzima iz NFFIS slojeva za cijelu BiH. Zato **proračun radi bilo gdje u BiH**, ne
samo na Trebeviću.

WorldCover klase se cijene po EU grupnim stopama iz odobrene matrice:

| WorldCover klasa | EU grupa | Stopa |
|---|---|---|
| 10 drveće | šuma | 2.500 €/ha |
| 20 grmlje, 30 travnjak, 100 mahovina | niska vegetacija | 300 €/ha |
| 40 usjevi | poljoprivredno | 1.200 €/ha |
| 50 izgrađeno | izgrađeno | 8.000 €/ha |
| 60 golo tlo, 70 snijeg | golo i opožareno | 150 €/ha |
| 80 voda, 90 i 95 močvara | vode i močvare | 400 €/ha |

Probni proračuni na Akropolinom backendu, 16.12., bez upisa u bazu:

| Perimetar | Površina | Šteta | Od toga pokrov / ceste / objekti |
|---|---|---|---|
| Trebević | 288,9 ha | **€1.058.737** | €704.021 / €104.716 / €250.000 |
| Izvještaj 00005 | 891,1 ha | €2.562.488 | €2.127.920 / €119.568 / €315.000 |
| Izvještaj 00001 (kod Mostara, naselje) | 3.490 ha | €115.905.539 | mnogo objekata |

Za Trebević WorldCover daje **280,6 ha drveća** i 8,3 ha travnjaka. Ceste su 22,7 km.

**Šta treba znati:**
- **Zaštićena područja su 0 ha.** Akropolin sloj `Zasticena podrucja pol` (19 poligona) ne pokriva
  Trebević, i sistem to prikazuje kao upozorenje. Ako pitaju, reci to naglas.
- **Stanovništvo nije dostupno**, jer u zoni ima objekata nepoznate namjene. Ni to sistem ne pogađa.
- **Stope su okvirne**, iz matrice „OKVIRNE STOPE za prezentaciju (16.12.2026.) – nisu zvanične".
- **Izvor piše „ESA WorldCover 2021; not a CLC classification"**, a uz štetu stoji kako je pokrov
  cijenjen: „ESA WorldCover classes priced at the EU group rates".

**Šta reći:** „Zvanično ćemo računati po CLC-u. Dok evropski CLC servis ne radi, sistem koristi
satelitsku kartu WorldCover i cijeni je po istim EU grupama, uz jasnu oznaku izvora. Kad se CLC
uveze, isti proračun ide po CLC klasama."

---

## 5. Kad se uveze pravi CLC

U `C:\xampp\htdocs\nffis\nffis-backend\.env` se postavi `PDR_WORLDCOVER_ENABLED=false`, a CLC
se uveze u `pdr_clc_2018`. Ništa drugo nije potrebno.

---

## 6. Ostatak prezentacije

Ostatak je isti kao u [PREZENTACIJA-CJELINE.md](PREZENTACIJA-CJELINE.md), od cjeline 4 nadalje:
lista i filteri, ERCC export, AOI alat (i tamo se crta po mapi), dashboard i sinhronizacija,
korisnici i indeksi požarne opasnosti.

Na Akropoli je **`FIRMS_MAP_KEY` postavljen**, pa se MODIS (B12) možda može pokazati u dnevniku
sinhronizacije. Prije prezentacije otvori `#/pdr/sync` i provjeri ima li MODIS unosa.

## Ako nešto zapne

- **Stranica se ne učitava.** Provjeri da backend radi na 8100 i frontend na 3000 (tačka 1).
- **„Geometry is invalid".** Linije se sijeku. Klikni *Clear* i nacrtaj ponovo, redom oko područja.
- **Korak 3 se nije popunio.** Perimetar nije sačuvan. Vrati se na korak 2 i klikni *Save perimeter*.

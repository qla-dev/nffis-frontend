# Prezentacija — brojevi i šta je napravljeno

Svaki broj u ovom dokumentu je **izvučen iz baze 02.12.2026.**, nije prepisan iz starijih
bilješki. Ako se na ekranu pojavi nešto drugo, nešto nije u redu — ne improvizuj, nego
provjeri po ovom popisu.

Redoslijed izlaganja je u [PREZENTACIJA-REDOSLIJED.md](PREZENTACIJA-REDOSLIJED.md), detalj
po tasku u [REVIEW-SVIH-TASKOVA.md](REVIEW-SVIH-TASKOVA.md). Ovo je podsjetnik s brojevima.

---

## 1. Na čemu se prezentuje

| Šta | Vrijednost |
|---|---|
| Baza | **lokalna** `nffis_pdr_dev` + `nffis_pdr_dev_datasets` |
| Backend | `APP_ENV=pdrdev`, port 8001 (konfiguracija `nffis-backend-pdrdev`) |
| Frontend | <http://localhost:3000> (konfiguracija `nffis-frontend`) |
| Nalozi | `qa.admin` (super-admin), `qa.operator` (Uloga 2), `qa.methodologist` (Uloga 3), `qa.reader` (Uloga 5), `qa.disabled` (onemogućen) |
| Lozinka | ista za sve, nije u repou |

**Ne prezentuj na udaljenoj (Akropola) bazi.** Tamo nema CLC-a, cesta, objekata, zaštićenih
područja ni koeficijenata, pa svaki iznos ispadne crtica. Detaljno u
[test-udaljena-baza-2026-12-01.md](test-udaljena-baza-2026-12-01.md).

## 2. Brojevi koje ćeš izgovoriti

| Veličina | Vrijednost |
|---|---|
| Opožarena površina (demo perimetar) | **288,94 ha** |
| Vrhova u perimetru | **10** |
| **Procijenjena šteta** | **€1.362.143** |
| Trajanje proračuna | **55 ms** (CRD traži ispod 2 minute) |
| Ceste u perimetru | **13,13 km** (+ 10,60 km u tamponu od 500 m) |
| Objekti u perimetru | **26** (+ 19 u tamponu) |
| Procjena stanovništva | **59 osoba** (+ 36 u tamponu), 2,97 po domaćinstvu |
| Zaštićena područja | **288,94 ha**, dva lokaliteta |
| Dashboard: odobrena površina | **866,8 ha** (3 × 288,94) |
| Dashboard: odobrena šteta | **€4.086.430** (3 × 1.362.143) |
| Dashboard: nacrta / čeka verifikaciju | **2 / 0** |

## 3. Odakle €1.362.143 — ako neko pita

Suma je zbir četiri kategorije, po stopama iz **odobrene matrice koeficijenata**:

| Kategorija | Iznos |
|---|---|
| Zemljišni pokrov (CLC) | 458.696,47 € |
| Objekti | 548.000,00 € |
| Zaštićena područja (ekološka vrijednost) | 288.938,70 € |
| Ceste | 66.508,00 € |
| **Ukupno** | **1.362.143,17 €** |

Razrada po stavkama, tačno kako stoji u izvještaju:

| Stavka | Količina | Stopa | Iznos |
|---|---|---|---|
| Crnogorična šuma (CLC 312) | 159,6711 ha | 2.500 €/ha | 399.177,75 € |
| Prijelazno područje šuma i grmlja (324) | 104,9093 ha | 300 €/ha | 31.472,79 € |
| Poljoprivreda s prirodnom vegetacijom (243) | 20,102 ha | 1.200 €/ha | 24.122,40 € |
| Prirodni travnjaci (321) | 3,0526 ha | 300 €/ha | 915,78 € |
| Mješovita šuma (313) | 1,2031 ha | 2.500 €/ha | 3.007,75 € |
| Objekti `yes` | 19 kom | 25.000 € | 475.000,00 € |
| Objekti `ruins` | 6 kom | 8.000 € | 48.000,00 € |
| Objekti `house` | 1 kom | 25.000 € | 25.000,00 € |
| Cesta `unclassified` | 7,337 km | 4.000 €/km | 29.348,00 € |
| Cesta `track` | 3,604 km | 4.000 €/km | 14.416,00 € |
| Cesta `secondary` | 1,747 km | 12.000 €/km | 20.964,00 € |
| Cesta `service` | 0,358 km | 4.000 €/km | 1.432,00 € |
| Cesta `residential` | 0,087 km | 4.000 €/km | 348,00 € |
| Ekološka vrijednost zaštićenog područja | 288,9387 ha | 1.000 €/ha | 288.938,70 € |

**Važno da kažeš naglas:** ove stope su **ilustrativne**. Sistem ih ne izmišlja — one su
unesene i odobrene kroz ekran matrice, a stvarne stope i njihovo zvanično prihvatanje su
posao metodološkog tima (PDR04). Sistem garantuje da se zna **po kojoj je verziji** svaki
izvještaj računat.

## 4. Zemljišni pokrov i zaštićena područja

| CLC | Klasa | Površina | Udio |
|---|---|---|---|
| 312 | Crnogorična šuma | 159,67 ha | 55,3 % |
| 324 | Prijelazno područje šuma i grmlja | 104,91 ha | 36,3 % |
| 243 | Poljoprivreda s prirodnom vegetacijom | 20,10 ha | 7,0 % |
| 321 | Prirodni travnjaci | 3,05 ha | 1,1 % |
| 313 | Mješovita šuma | 1,20 ha | 0,4 % |

EU grupe: šume **160,87 ha**, niska vegetacija **107,96 ha**, poljoprivredno **20,10 ha**.
Zbir klasa je 288,93 prema ukupnih 288,94 ha — razlika je zaokruživanje na dvije decimale.

Zaštićena područja, dva lokaliteta:

| Lokalitet | Opožareno | Udio lokaliteta |
|---|---|---|
| Park prirode Trebević | 168,44 ha | 3,3 % |
| Zaštićeni pejzaž Trebević | 120,50 ha | 29,0 % |

## 5. Izvještaji i verzije koje ćeš vidjeti u listi

| Referenca | Status | Entitet | Površina | Šteta |
|---|---|---|---|---|
| PDR-2026-00001 | odobren | FBiH | 288,94 ha | €1.362.143 |
| PDR-2026-00002 | odobren | Brčko distrikt | 288,94 ha | €1.362.143 |
| PDR-2026-00004 | odobren | FBiH | 288,94 ha | €1.362.143 |
| PDR-2026-00005 | nacrt | Brčko distrikt | nema perimetra | — |
| PDR-2026-00006 | nacrt | FBiH | 288,94 ha | — |

Filteri: *Draft* → 00006 i 00005. *Approved* → 00004, 00002, 00001. *Rejected* → prazno uz
poruku „No reports match the selected filters." *Brčko District* → 00005 i 00002.
*Republika Srpska* → prazno.

Matrica koeficijenata, tri verzije:

| Verzija | Status | Naziv | Odobrio |
|---|---|---|---|
| v1 | povučena | Initial placeholder matrix | GIS Methodologist, 20.10.2026. |
| v2 | nacrt | Initial placeholder matrix (revision) | — |
| v3 | **odobrena** | Browser QA 22.10.2026 – illustrative | GIS Methodologist, 22.10.2026. |

**Najjača tačka za pokazati:** otvori odobreni izvještaj i na koraku 5 ispod tabele štete
piše da je računat po **v1**, iako je v1 danas povučena. Izvještaj pamti po čemu je računat
— to je cijela poenta verzionisanja.

## 6. Šta smo napravili — 31 kartica u sedam rečenica

1. **Osnova izvještaja (B1, F1, B2, B19, F3):** tabela i API za PDR izvještaje sa statusima
   nacrt → računat → predan → odobren/odbijen, wizard od šest koraka s vlastitim URL-om po
   koraku, upload i validacija perimetra (SHP/KML/KMZ/GeoJSON/crtanje), tri nivoa pristupa
   iz CRD-a i ekran metodološke verifikacije s obaveznom napomenom.
2. **Analiza područja (B3–B7):** CLC 2018 klasifikacija s EU grupama, eksplicitni registar
   slojeva umjesto pogađanja po imenu tabele, dužina cesta i broj objekata u perimetru i u
   tamponu od 500 m, zaštićena područja s procentom lokaliteta i procjena stanovništva.
3. **Novac (B8, F4, B9, F2):** verzionisana matrica koeficijenata s životnim ciklusom i
   uređivačem od 39 polja, proračun koji pamti ulaze i verziju stopa, i ekran rezultata.
4. **Lista i export (F5, B17, B11):** lista s filterima po statusu i entitetu, Brčko distrikt
   kao zaseban entitet kroz cijeli sistem, te dvojezični ERCC PDF i JSON (`nffis-pdr-ercc/1.0`)
   s kartom perimetra.
5. **AOI alat (B10, F6):** procjena proizvoljnog područja bez kreiranja izvještaja.
6. **Nadzor i pristup (F9, B16, F12, B12, B20, F11, B18):** PDR sažetak na dashboardu,
   dnevnik sinhronizacije, MODIS detekcije, upravljanje korisnicima s onemogućavanjem naloga
   i strogo razdvajanje po entitetima.
7. **Indeksi i dokumentacija (B13, F7, D1, D2, B22):** Angström, GFDI i KBDI kao dnevni
   serverski proizvodi za cijelu BiH umjesto računanja u browseru, s timelineom; evaluacija
   izvora podataka, šablon metodološke napomene i test opterećenja.

## 7. Čega se čuvati

- **Ne pokazuj na udaljenoj bazi.** Nema podataka, svi iznosi ispadnu crtica.
- **MODIS (B12)** se ne može pokazati bez `FIRMS_MAP_KEY` — dnevnik će biti bez MODIS unosa.
- **Strogo razdvajanje entiteta (B18)** je namjerno ugašeno dok se ne odluči koja uloga dobija
   koji entitet. Ako pitaju, to je svjesna odluka, ne propust.
- **Indeksi lokalno koriste sintetičke podatke** (nema GDAL-a na mašini), pa brojevi nisu
   stvarno vrijeme — pokazuje se da lanac radi, ne vrijednost za taj dan.
- **Python na ovoj mašini je pokvaren** od 22.10., pa se fire-intelligence worker ne može
   pokrenuti uživo. Postojeći proizvodi u bazi se prikazuju normalno.
- **Stope su ilustrativne** — reci to prije nego neko pita.

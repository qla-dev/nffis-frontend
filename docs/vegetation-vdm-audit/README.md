# VDM: audit poređenja 30.09. i 09.11.2026.

Zahtjev: ukloniti tri komentara iz legende i provjeriti zašto novembar izgleda
suši od septembra uprkos lokalnoj kiši/oblačnosti. Nema ponovnog preuzimanja
nacionalnih rastera niti promjene naučne kalibracije u ovoj istrazi.

## Glavni nalaz

Paleta boja i legenda koriste iste pragove i raspone 0–0,3, uz zelenu za niže
i crvenu za više vrijednosti. Nije pronađena greška preslikavanja vrijednosti
u boju. **Vrijednost koja se boji nije jednako kalibrirana kroz vrijeme.**

Builder za svaki kompozit ponovo određuje regresijsku liniju vlažne reference
(90. percentil NDII u NDVI razredima). Prikazani VDM je razlika od te reference,
sa negativnim razlikama postavljenim na nulu:

`VDM = max(0, a × NDVI + b − NDII)`

Septembar: `a=0.6738802908`, `b=-0.2525474999`.
Novembar: `a=0.8271382417`, `b=-0.2477720295`.

Audit istih **13.571.853** piksela, validnih na oba datuma:

| Izračun | Prosječni VDM | Udio sa VDM ≥0,15 |
|---|---:|---:|
| Septembar, njegova referenca | 0,06403 | 11,41% |
| Novembar, njegova nova referenca | 0,14455 | 50,38% |
| Novembarski NDVI/NDII, septembarska referenca | 0,06357 | 12,72% |

Kontrolni proračun sa istom referencom ne pokazuje skok prosječne suhoće.
Razlika srednjih vrijednosti izvornih mapa iznosi +0,08052. U ovom redoslijedu
kontrolnog proračuna promjena reference doprinosi +0,08099, a promjena opažanja
pri fiksnoj referenci −0,000465. To je matematička atribucija implementiranog
indeksa, a ne dokaz fizičke vlažnosti ili nezavisno potvrđena ispravnost
septembarske reference. Ne znači da je svaka pojedinačna lokacija jednako vlažna.

Formula tačno reproducira oba pohranjena VDM rastera (maksimalna razlika 0 na
punoj rezoluciji). Samo 2,25% zajedničkih novembarskih piksela prelazi gornju
granicu prikaza 0,3; problem nije prvenstveno zasićenje palete.

## Šta mapa može reći o kiši

Oznaka 09.11. nije mjerenje cijele BiH tog dana. Novembarski kompozit sadrži
snimke **26.09–09.11.**, a starija popuna je na dan audita stara 4–45 dana.
Oblaci i sjene nisu prihvaćeni kao vegetacijska mjerenja. Ako je jučer bilo
oblačno, odgovarajući piksel može i dalje dolaziti iz znatno starijeg snimka.
Iz ovog rastera zato nije moguće provjeriti učinak jučerašnje lokalne kiše.
Kiša koju je korisnik naveo nije nezavisno meteorološki provjeravana jer lokacija
i tačan period nisu zadani.

NDII koristi odnos NIR/SWIR reflektanse kao pokazatelj stanja vlage vegetacije;
ne unosi dnevne padavine. Vegetacijsko zelenilo/struktura se također mijenjaju
tokom sezone. Na zajedničkim pikselima srednji NDVI pada 0,74898→0,64068, a NDII
0,20273→0,14212. To samo po sebi ne razdvaja sušu, fenologiju, pokrivenost i
razlike u vremenu opažanja. Ne treba zaključiti da je razlog dokazano suša
niti tvrditi da je izmjerena vlažnost goriva.

## Radiometrija i izvor

Provjerena su tri stvarna STAC zapisa koja obuhvataju septembarske,
novembarske i starije snimke popune. RED/NIR/SWIR16 imaju `scale=0.0001` i
`offset=-0.1`; kod primjenjuje oba iz metapodataka prije računanja indeksa.
Ovaj uzorak nije pokazao grešku skale/offseta. Cijela zbirka nije ponovo
preuzimana. Tačni URL-ovi i metapodaci su u `result.json`.

Primarni izvori:

- [USGS: NDMI, odnos NIR/SWIR i voda u vegetaciji](https://www.usgs.gov/landsat-missions/normalized-difference-moisture-index).
- [USGS: terminologija NDII/NDMI i srodnih spektralnih indeksa](https://www.usgs.gov/publications/terminology-spectral-vegetation-index-nir-swirnir-swir).
- [NASA HLS: oblačnost, broj čistih opažanja i maske](https://hls.gsfc.nasa.gov/data-products/). HLS je ovdje metodološki izvor za ograničenja optičkih opažanja; NFFIS ulaz je Earth Search Sentinel-2 L2A, ne HLS.
- [USGS: NDVI kao osnova praćenja fenologije](https://www.usgs.gov/special-topics/remote-sensing-phenology/science/ndvi-foundation-remote-sensing-phenology).

## Preporuka

Za temporalno poređenje potrebna je ista, dokumentirana i validirana referenca
kroz datume, uz kontrolu tipa vegetacije/sezone i datuma pojedinačnih opažanja.
Jednostavna zamjena sa septembarskom referencom bila bi proizvoljna; kontrolni
izračun iznad služi dokazivanju uzroka, a ne kao spremna naučna kalibracija.
Za praćenje reakcije na nedavnu kišu treba odvojeno prikazati datirana dovoljno
svježa opažanja i meteorološke podatke. Proširenje raspona boja na 0–1 ne
rješava promjenu definicije indeksa između kompozita.

Tražena tri komentara su uklonjena iz vidljive legende u svim jezicima.
Paleta, brojevi, krajnje oznake i KBDI jedinica mm ostali su sačuvani.
Relevantnih 14 frontend testova, lokalizacijska provjera i build prošli su.
`audit.py` i `result.json` čuvaju ponovljiv proračun; `verify-legend.py` provjerava
stvarni prikaz BS/EN/JA bez izmjene aplikacijskih podataka.

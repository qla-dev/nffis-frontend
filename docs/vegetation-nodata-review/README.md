# VDM: istraga praznina, 10.11.2026.

Task: `vegetation-november-nodata-investigation-20261110`.
Legenda je zaseban backlog task: `history-map-legend-20261110`.

## Rezultat

Praznine postoje u izvornim arhiviranim TIFF-ovima kao NoData=-9999.
Nisu samo problem bojenja ili prikaza u pregledniku. Svih 12 pregledanih
arhivskih rastera ima identičnu mrežu, transformaciju, dimenzije 5425×5243
i EPSG:3857. Poređenje ne resamplira podatke.

| Kraj perioda snimanja | VDM pikseli | Udio površine BiH s VDM podacima |
|---|---:|---:|
| 30.09.2026. | 13.572.294 | 86,84% |
| 04.11.2026. | 11.752.308 | 75,19% |
| 06.11.2026. | 11.695.289 | 74,83% |
| 07.11.2026. | 10.446.412 | 66,84% |

Od septembra do najnovijeg kompozita 3.346.558 ranije validnih piksela
postalo je prazno, dok je 220.676 drugih piksela dobilo podatke.
Od izgubljenih piksela njih 3.346.480 nema ni NDVI podatak; samo 78
otpada zbog dodatnog VDM praga NDVI<0,2. To isključuje NDVI prag kao
glavni uzrok ovih velikih rupa. U najnovijim metapodacima nema neuspjelih
preuzimanja scena (`failed_source_items=[]`).

## Dokazan mehanizam gubitka pokrivenosti

`scripts/build-bih-vegetation-dryness.py` bira samo tri najnovije scene po
MGRS segmentu (`select_scenes`, `per_tile=3`, oblačnost cijele scene do 65%).
Svaki kompozit gradi iznova, ne popunjava ga prethodnim kompozitom.
Prihvata samo SCL=4, pozitivne spektralne vrijednosti i dovoljne imenioce;
VDM dodatno traži NDVI>=0,2. Oblaci i drugi neprihvaćeni pikseli ostaju NoData.
Dolaskom novog djelimično oblačnog snimka stariji jasni snimak može ispasti
iz skupa od tri, iako je još unutar 45-dnevnog prozora.

Direktan dokaz na lokaciji 18,042123 E / 43,936108 N:

| Scena segmenta 33TYJ | SCL na lokaciji | Izbor za 06.11. | Izbor za 07.11. |
|---|---:|---|---|
| S2A, 27.10.2026. | 4 — vegetacija | da | ne |
| S2C, 28.10.2026. | 8 — oblaci, srednja vjerovatnoća | da | da |
| S2A, 06.11.2026. | 9 — oblaci, visoka vjerovatnoća | da | da |
| S2C, 07.11.2026. | 9 — oblaci, visoka vjerovatnoća | ne | da |

Scena od 27.10. ima 13,40% ukupne oblačnosti, a nova od 07.11. ima
63,42%. Obje prolaze prag od 65%, ali izbor prioritizira datum.
Za druge dvije uzorkovane praznine noviji izvori daju oblake, sjenu ili
nepokrivenost scene. Uzorci potvrđuju mehanizam; nisu klasifikacija uzroka
svakog izgubljenog piksela. Za razliku septembar–novembar mogu doprinositi
i sezonska promjena vegetacijske klasifikacije i nepokrivenost pojedinih scena.

SCL značenja: [službena Copernicus dokumentacija](https://documentation.v1.dataspace.copernicus.eu/APIs/SentinelHub/Data/S2L2A.html).
Tačni STAC ID-jevi, oblačnost, URL-ovi SCL rastera i direktno očitani uzorci
sačuvani su u `source-scl-samples.json`.

## Slike za poređenje

Izvorni rasteri su prikazani istom paletom 0–0,3, istim prostornim obuhvatom,
bez podloge karte. Siva unutar BiH znači NoData. Bijelo izvan BiH nije podatak.
PNG prikazi koriste svaki peti piksel radi veličine; sve statistike računaju
svaki piksel pune rezolucije.

| Septembar | Najnoviji kompozit |
|---|---|
| ![VDM 30.09.2026.](2026-09-30.png) | ![VDM 07.11.2026.](2026-11-07.png) |

![Prostorna razlika pokrivenosti](lost-coverage.png)

Legenda razlike: **zelena** = podaci na oba datuma; **ljubičasta** = u septembru
postoje, sada nema ni NDVI; **narandžasta** = NDVI ispod 0,2 (samo 78 piksela,
uglavnom nevidljivo na ovom smanjenju); **plava** = novi validni pikseli;
**siva** = bez VDM na oba datuma.

## Preporuka za popravku

Birati i starije čiste piksele unutar dozvoljenog perioda, umjesto ograničenja
na tri najnovije scene. Čuvati datum/porijeklo po pikselu i prikazati starost
popune. Uvesti kontrolu naglog pada pokrivenosti u odnosu na prethodni proizvod;
trenutni apsolutni minimum od 10% dopušta objavu ovog pada.
Ne prikazivati septembarske vrijednosti kao novembarske i ne zamjenjivati
NoData nulom. Za ovaj zahtjev urađena je istraga, bez izmjene buildera ili podataka.

Dodatni odvojen nalaz: provjera osvježavanja 10.11. u 05:00 završila je greškom
jer `nffis-backend-app-1` nije pokrenut. To objašnjava neuspjelu današnju provjeru,
ali ne rupe u uspješno napravljenom kompozitu od 08.11.

## Ponovljivost

`entries.json` je read-only izvod registara za NDVI/NDII/VDM iz pdrdev baze.
`comparison.json` sadrži tačne brojeve. Pokrenuti iz korijena workspacea:

```powershell
& nffis-backend/storage/pdr-gis-venv/Scripts/python.exe nffis-frontend/docs/vegetation-nodata-review/compare.py
& nffis-backend/storage/pdr-gis-venv/Scripts/python.exe nffis-frontend/docs/vegetation-nodata-review/sample_scl.py
```

Drugi poziv čita javni Earth Search STAC i SCL rastere preko HTTP-a.
Nisu mijenjani aplikacijski kod, prevodi, izvorni rasteri ni registar.
Build i aplikacijski regresijski testovi nisu pokretani za ovu dokumentacijsku istragu.

## Implementacija nakon odobrenja

Vedo je nakon istrage odobrio implementaciju oba zadatka. Legenda Historije je
u donjem lijevom uglu, koristi iste palete kao renderer i ažurira se pri promjeni
sloja i jezika. Prikazuje raspon, značenje indeksa i razliku između prozirnog
NoData i nulte vrijednosti. BS/EN/JA provjera u stvarnom pregledniku uključuje
svih sedam rastera, simuliranu grešku nedostajuće datoteke, mobilni prikaz
i pamćenje japanskog jezika poslije osvježavanja (`legend-live-result.json`).

Builder sada zadržava prednost najnovijih valjanih opažanja, a ostalim čistim
snimcima unutar 45 dana popunjava samo praznine. Ne prenosi piksele iz ranijeg
kompozita bez datuma. Za svaki piksel čuva indeks izvorne scene u zasebnom COG-u,
uz mapiranje na STAC ID i vrijeme snimanja. Prateći raster se trajno arhivira
po hash-u sadržaja zajedno s metapodacima. Historija objašnjava udio starije
popune i posebno starost snimaka za popunu na sva tri jezika. Naslov kompozita
i datumi perioda prate izabrani jezik i lokalni format.

Pad pokrivenosti veći od pet procentnih poena blokira objavu prije zamjene
trenutnih datoteka. Windows obrada može koristiti lokalni QGIS/GDAL; time
dnevna provjera više ne zavisi od ugašenog Docker kontejnera kada je taj
lokalni runtime dostupan.

Provjere koda: deset Python regresija za izbor, verzioniranje, popunu,
porijeklo i zaštitu pokrivenosti; osam backend testova / 50 assertions;
32 frontend testa legende, Historije, rastera i statusa sinhronizacije; lokalizacija bez nedostataka
i uspješan produkcijski frontend build. Ova funkcija nema PDF/izvoznu putanju;
postojeći izvozi nisu mijenjani. Ranije arhive ostaju sačuvane.

Obrada stvarnih podataka i završno poređenje bilježe se u `repaired-result.json`
nakon objave novog kompozita; `verify-repaired.py` provjerava sve validne
piksele prema indeksu porijekla i ranije dokazanu praznu lokaciju.

## Rezultat objavljenog popravljenog kompozita

Najnoviji datum je **09.11.2026.**, sa stvarnim snimcima iz perioda
**26.09–09.11.2026.** Obrada svih 248 kandidata završila je bez grešaka
preuzimanja. Pokrivenost mreže BiH porasla je sa **66,84% na 91,04%**.
Stariji čisti snimci vratili su **4.680.411** piksela u odnosu na izbor samo
tri novije scene po segmentu (32,89% validnih piksela završnog kompozita).

U odnosu na objavljeni kompozit od 07.11, sada **3.782.606** ranije praznih
piksela ima podatke. **138** ranije validnih piksela sada ne zadovoljava masku;
novija valjana mjerenja se ne zamjenjuju starijima radi umjetnog povećanja
pokrivenosti. U odnosu na septembar vraćeno je 657.027 piksela, uz gubitak 441.
Preostali NoData ostaje proziran; vrijednosti nisu izmišljane niti pretvarane u nulu.

Dokazana prazna lokacija **18,042123 E / 43,936108 N** sada ima VDM
**0,09510896**, direktno iz snimka `S2A_T33TYJ_20261027T094330_L2A`.
Provjerena je ispravnost indeksa porijekla za svih **14.228.880** validnih
piksela. Njihov kategorialni prateći COG koristi NEAREST umanjene prikaze;
promjena kodiranja nije mijenjala izvorne piksele. Arhivska kopija odgovara
trenutnom rasteru po SHA-256, a putanje svih ranijih VDM arhiva su nepromijenjene.

| Original 07.11. | Popravljeni kompozit 09.11. |
|---|---|
| ![VDM prije popravke](2026-11-07.png) | ![VDM poslije popravke](repaired-vdm.png) |

Za pregled osvježiti Historiju, izabrati VDM i najnoviji datum 09.11.2026.
Stari datumi ostaju dostupni kao ranije objavljene arhive.

Završna provjera stvarnog preglednika nakon objave prošla je **34 provjere**,
bez JavaScript grešaka, na BS/EN/JA. Stvarna starost popune **4–45 dana**
prikazana je na sva tri jezika (`gap-fill-bs.png`, `gap-fill-en.png`,
`gap-fill-ja.png`). Legenda i popravka predaju se za ljudsko prihvatno testiranje;
zadaci nisu označeni kao Done.

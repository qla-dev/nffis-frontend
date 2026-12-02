# Recenzije — ostatak (04.11.2026.)

**Jučerašnji dug:** `pdr-f09-dashboard`. Od grupe 2 prošli su `f04`, `b08`, `f05` i `b17`,
dashboard je jedini ostao.

**Stanje:** 29 kartica je `aki-claude`, 11 ima recenziju, **17 na testiranju je bez nje**.
Osamnaesta (`provjera-posljednjeg-srednjeg-fwi-20261020`) je *active*, ručno vraćena iz
for_fix i bez sažetka — nije za recenziju dok se ne vrati na testiranje.

**Nalozi:** `qa.admin`, `qa.operator`, `qa.methodologist`, `qa.reader`, `qa.disabled` —
lozinka za sve je ista i nije u repou (lokalna `pdrdev` baza).

**Pokretanje:**

```bash
cd C:/Users/armin/Documents/Github/nffis-backend && APP_ENV=pdrdev php artisan serve --host=127.0.0.1 --port=8001
```

```bash
cd C:/Users/armin/Documents/Github/nffis-frontend && npm run dev
```

Recenzija se piše u polje **„Recenzija korisnika"**, rukom — paste je blokiran.

---

## Sesija A — workflow i wizard (5 kartica, jedan prolaz)

Jedan izvještaj od nule pokriva svih pet. Kreni kao `qa.operator`.

### `pdr-f01-wizard` — `#/pdr/new`

```
prosao sam sve 6 koraka wizarda incident perimetar metapodaci validacija proracun i izvjestaj
svaki korak ima svoj link i sve sto upisem ostane sacuvano do kraja
```

### `pdr-b01-izvjestaj-workflow` — submit kao operater, odobri kao metodolog

```
operater napravi i posalje izvjestaj a metodolog ga odobri uz napomenu
poslije slanja operater vise nista ne moze mijenjati i svoj izvjestaj ne moze sam odobriti
```

### `pdr-f03-metodoloska-verifikacija` — `#/pdr/{id}` kao `qa.methodologist`

```
bez napomene su dugmad odobri i odbij ugasena
kad upisem napomenu odobravanje radi i zapise koji metodolog je odobrio i kada
```

### `pdr-b19-pdr-uloge` — prijavi se kao `qa.reader`

```
citalac vidi samo odobrene izvjestaje
nacrt mu se ni preko linka ne otvori nego dobije 404 a kad proba napraviti novi dobije 403
```

### `pdr-b02-perimetar-upload` — korak 2, fajlovi su u `docs/pdr-review/fixtures/`

```
ucitao sam geojson i kml i oba daju 288,94 ha i 10 vrhova
poligon koji sam sebe presjeca i onaj van bih su odbijeni uz jasnu poruku
```

Ako hoćeš biti precizan dodaj i treći red — SHP zip niko nije probao:

```
shp zip nisam probao
```

---

## Sesija B — AOI (`#/pdr/aoi`)

### `pdr-b10-aoi-endpoint`

```
na aoi alatu dobijem punu statistiku a u listi izvjestaja se nista ne kreira
neispravnu geometriju odbije
```

### `pdr-f06-aoi-alat` — **ovdje postoji greška, kartica ide u for_fix**

Nacrtaj poligon (radi), pa učitaj `docs/pdr-review/fixtures/trebevic-perimeter.kml`. Analiza se prikaže i
površina je tačna, ali brojač ostane `0 vertices`, a **Clear**, **Undo vertex** i
**Calculate statistics** ostanu ugašeni — učitani poligon se tim dugmadima ne može ni
obrisati ni ponovo proračunati. Potvrđeno u kodu, `components/Pdr/AoiTool.tsx:28-31`.

```
crtanje undo clear i proracun rade kad poligon nacrtam na mapi
ali kad ucitam kml analiza se prikaze a brojac ostane 0 vertices i clear undo i calculate ostanu ugaseni pa ucitani poligon ne mogu obrisati
```

---

## Sesija C — export (`pdr-b11-ercc-export`)

Otvori odobren izvještaj → **ERCC report (PDF)** i **ERCC data (JSON)**.
Codex je 22.10. dobio `Unauthenticated` u novom tabu; to nije dirano od tada, pa vrlo
vjerovatno i dalje ne radi. Zato dvije verzije — upiši onu koju vidiš.

Ako **ne radi** (kartica ide u for_fix):

```
pdf i json se otvore u novom tabu ali pise unauthenticated i fajl ne dobijem
sadrzaj izvjestaja u aplikaciji se normalno vidi
```

Ako **radi**:

```
izvezao sam pdf i json sa odobrenog izvjestaja
pdf je dvojezican i ima kartu clc tabelu infrastrukturu stanovnistvo zasticena podrucja stetu i izvore podataka
```

---

## Sesija D — korisnici (zupčanik **System**, nalog `qa.admin`)

### `pdr-b20-upravljanje-korisnicima`

```
onemogucio sam qa citaoca i nije se mogao prijaviti pise da je nalog onemogucen
kad ga vratim na active prijavi se normalno
```

### `pdr-f11-korisnici-ui`

```
forma za novog korisnika ne pusta prazna polja i trazi jacu lozinku
pretraga radi i disable enable se vidi odmah u listi
```

---

## Sesija E — indeksi (`pdr-b13-indeksi-server`)

Mapa → meni **FWI** → Angström / GFDI / Keetch–Byram.

```
angstrom gfdi i kbdi se biraju u fwi meniju i rasteri se vuku sa servera
kad promijenim datum na timelineu mijenja se i srednja vrijednost indeksa
```

---

## Sesija F — jučerašnji dug (`pdr-f09-dashboard`)

Ikona plamena → sekcija **DAMAGE REPORTS (PDR)**.

```
pogledao sam na dashboardu sekciju damage reports
2 drafta 866,8 ha odobrene povrsine i 4.086.430 eur stete i isti brojevi stoje na vrhu pdr liste
```

---

## Sesija G — dokumentacija (bez aplikacije)

Fajl: `nffis-backend/docs/PDR_DATA_SOURCES.md`.

### `pdr-d01-izvori-podataka`

```
procitao sam dokument izvora podataka
ima popis eu izvora i lokalnih visoke rezolucije i pise kako se lokalni sloj ukljuci preko env varijable plus checklista za metodoloski tim
```

### `pdr-d02-metodoloska-napomena`

```
sablon napomene je u petoj sekciji dokumenta
kopira se u napomenu seta koeficijenata prije odobravanja a stvarne stope mora dati metodoloski tim
```

---

## Tri kartice koje se lokalno ne mogu potvrditi

Ne pišeš da prolaze — pišeš zašto se ne može provjeriti. Sve tri po ovome idu natrag,
`b12` u for_fix, `b18` i `b22` na staging.

### `pdr-b12-modis-hotspoti`

```
ovo lokalno ne mogu potvrditi jer nema firms kljuca pa modis detekcije ne dolaze
u dnevniku sinhronizacije nema ni jednog modis unosa a na dashboardu izvori stoje unknown
```

### `pdr-b18-strogi-scoping`

```
strogi scoping je ostavljen ugasen pa se ovako ne moze testirati
treba prvo odluciti koja uloga dobija koji entitet pa ga onda ukljuciti i testirati na stagingu
```

### `pdr-b22-load-test`

```
skripta postoji i lokalno sa 3 korisnika prodje bez greske
prava mjera se mora raditi na stagingu jer artisan serve ide u jednom procesu
```

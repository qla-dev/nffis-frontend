# Pregled rada agenta na Akropoli (16.–18.12.2026.)

Ovo je pregled rada agenta s Akropole i spisak za provjeru na produkciji (nffis.com).

**Odakle je šta:**
- Kartice su s boarda, projekat NFFIS. Pročitane su direktno iz baze boarda na Akropoli, bez ikakvih izmjena.
- Kod je na GitHubu na grani **`review/akropola-agent-2026-12-18`**, u oba repoa. Ovdje je ta grana otvorena (checkout).

## Kod

Agent je pushao **direktno na `main`** kao `qla-dev`. Grana `review/…` pokazuje na isto mjesto kao `main`.
Naš posljednji rad (backend `cf983ba` i frontend `3b8596e`) nalazi se ispod njegovog i ostao je sačuvan.

Komande za pregled razlika:

```powershell
cd C:\Users\armin\Documents\Github\nffis-frontend; git log --oneline 3b8596e..HEAD; git diff --stat 3b8596e..HEAD
```

```powershell
cd C:\Users\armin\Documents\Github\nffis-backend; git log --oneline cf983ba..HEAD; git diff --stat cf983ba..HEAD
```

| Repo | Commiti | Obim |
|---|---|---|
| backend | 9 (16.–18.12.) | 37 fajlova, +1181 / −44 |
| frontend | 14 (16.–18.12.) | 300 fajlova, +15640 / −3526 (dosta toga su JSON i docs dokazi) |

Na Akropoli je u backendu ostalo nekomitovano: obrisan `scripts/dev/refresh-local-fwi-archive.php`,
te folderi `gis/` i lock fajl. To **nije** pushano.

---

## A. Kartice 1–14 [aki] (zadane 16.12., status „waiting_test")

Kod za ove kartice je u frontend commitima `7e7d80b` (16.12.) i `2316ed5` (17.12.) i u backend commitu `168bded` (17.12.).

| # | Kartica | Šta agent kaže da je uradio | Kako provjeriti na produkciji |
|---|---|---|---|
| 1 | PDR New: puna širina sadržaja Incident | Uklonjeno ograničenje širine obrasca | PDR, New report, korak Incident: obrazac zauzima punu širinu |
| 2 | PDR New: ukloniti duplu navigaciju | Gornji PDR tabovi i podnaslov skriveni u prikazu izvještaja | Unutar izvještaja nema gornjih PDR tabova; koraci i „nazad na listu" rade |
| 3 | PDR New: unutrašnji scroll i fiksne akcije | Svaki korak ima svoj scroll, a dugmad su uvijek vidljiva pri dnu | Na malom ekranu skrolaj korak: stranica stoji, a Continue i Validate ostaju dolje |
| 4 | PDR: centrirani loaderi | Zajednički centrirani loader s natpisom | Lista, izvještaj, koeficijenti, sinhronizacija, historija: loader je na sredini |
| 5 | FWI historija premještena u Statistics | FWI historija je u Statistics, a PDR tab „Incidents" sada se zove „History" | Statistics ima FWI historiju; `#/pdr/history` i dalje radi |
| 6 | Obogatiti ekran Statistics | Kompaktnije kartice, FireWatch grafovi po kantonu i izvoru | Statistics: novi grafovi, rasporedom kao u Freightbooku |
| 7 | **PDR: lokalni fallback za CLC** | CLC je prvi izbor; ako ne pokriva ništa, koristi se WorldCover, uz napomenu u PDF/JSON-u | Izračunaj izvještaj: izvor je WorldCover, napomena o odstupanju je vidljiva, a iznos u eurima postoji |
| 8 | Fire Intelligence: DEM i fuel ulazi | Windows backend pronalazi lokalne GIS fajlove | Fire Intelligence za BiH više ne pokazuje „Missing: dem_terrain, fuel_input" |
| 9 | Fire Monitoring: tabovi | Odvojeni prikazi Operations, PDR i Fire Intelligence | Fire Monitoring ima tabove umjesto dugog scrolla |
| 10 | Detalj incidenta: tab Response Readiness | Spremnost je zaseban tab | Otvori incident: postoji tab Response Readiness |
| 11 | Response workflow: odabir lokacija | Ponuđene su 3 najbliže stanice pa ostale po udaljenosti, a izbor se sprema u snapshot | Odaberi stanicu, spremi plan, osvježi: izbor je ostao |
| 12 | Popraviti „Save new plan snapshot" | Ispravljeno zaključavanje kod brojanja verzija (SQLState greška) | Dvaput zaredom „Save new plan snapshot": nema greške, verzija +1, snapshot se ponovo učitava |
| 13 | Detalj incidenta: Observations kao 4. tab | Zaseban tab s praznim stanjem, datumi i FRP formatirani po jeziku | Incident ima tab Observations |
| 14 | Tabele po uzoru na Freightbook | Kompaktne ćelije, odvojena zaglavlja, brojevi poravnati desno | Pregledaj nekoliko tabela (PDR lista, korisnici, sinhronizacija) u svijetloj i tamnoj temi |

Agent je za skoro sve kartice napisao da **vizuelna provjera u browseru ostaje za prihvat**.
To je upravo ovaj spisak.

### Šta sam primijetio u kodu za karticu 7 (CLC fallback)

Promjena je u `168bded`, u fajlovima `PdrAnalysisService.php` i `config/pdr.php`.

- **WorldCover je sada uključen po defaultu** (`PDR_WORLDCOVER_ENABLED`, zadano `true`).
- **Fallback se uključuje samo kad CLC ne pokriva ništa** (`covered_ha <= 0`). Ako CLC pokriva pola
  perimetra, druga polovina ostaje „Not covered" i ne puni se iz WorldCovera.
  Opis kartice traži fallback „gdje CLC nema pokrivenost".
- Kad fallback uskoči, upozorenje da CLC sloj nije dostupan ostaje u listi upozorenja, pored WorldCover izvora.
  To je tačno, ali može zbuniti.
- Fallback se lijepo slaže s našim `cf983ba`: WorldCover klase se cijene po EU grupnim stopama, pa iznos u eurima postoji.

---

## B. Kartice od 17.–18.12. (FWI, vjetar, Mapbox)

| Kartica | Status | Šta provjeriti na produkciji |
|---|---|---|
| FWI raster regresija, dnevni keš za Bosnian FWI, Mapbox token | waiting_test | FWI karte za stare datume se učitavaju; Mapbox prikaz radi |
| Live Wind Vector ostaje vidljiv pri pomjeranju karte | waiting_test | Uključi vjetar, pa pomjeraj i zumiraj: čestice ne nestaju |
| Loader za Bosnian FWI i vrijednosti za odabranu lokaciju | waiting_test | Odabir tačke na karti prikazuje sve indekse; loader se vidi |
| Vjetar odsječen granicom BiH, gušći; vektorske pločice za mine | testing | Nema vjetra van BiH; sloj mina se prikazuje |
| Spremljeni Bosnian FWI bez računanja pri otvaranju karte | testing | Karta s FWI otvara se brzo, bez računanja |
| Unaprijed iscrtane dnevne slike Bosnian FWI | testing | Prebacivanje datuma je brzo |
| Centriran loader za sve FWI rastere | testing | Loader je na sredini i ne blokira kartu |
| [vedo] Postavke karte: prebacivanje Leaflet/Mapbox | testing | Ikona zupčanika: promjena renderera ostaje i nakon osvježavanja |

Kartice 15–27 [vedo] su na boardu „done" (Flatpickr, FWI playback, AWS historija, COG download i drugo).

---

## C. Naše kartice (PDR, aki-claude), zatvorene 16.12. u 15:23

Sve 31 PDR kartica (B1–B22, F1–F12, D1, D2) agent je 16.12. pomjerio u **done**, zajedno s četiri starije
kartice. Za provjeru na produkciji koristi [PREZENTACIJA-CJELINE.md](PREZENTACIJA-CJELINE.md): svaka
cjelina ima korake „kako pokazati", i oni važe i za produkciju.

Na produkciji posebno provjeri:
- **Demo dugmad su uklonjena** (`4dfa3cf`). U PDR formama više nema „Demo podaci".
- **Iznos štete postoji**, jer je WorldCover sada uključen po defaultu.
- **Korak 3 se sam popunjava** nakon crtanja perimetra. To zahtijeva da produkcijska baza ima
  `bih_administrative_boundaries` i `"Granice naselja"`.
- **Matrica koeficijenata:** na produkciji mora postojati odobrena matrica. Inače iznos stoji kao crtica.

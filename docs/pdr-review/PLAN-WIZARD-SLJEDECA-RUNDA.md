# Plan — sljedeća runda izmjena na PDR wizardu

**Status: ništa od ovoga nije implementirano.** Zapisano 26.11.2026. po dogovoru, da se zna
šta se planira prije nego se krene u kod.

Dodirnuti fajlovi kad se krene: `components/Pdr/PdrReportPage.tsx` (frontend),
`nffis-backend/app/Services/Pdr/PdrAnalysisService.php` i migracija za metapodatke (backend).

---

## 1. Layout — kolona na punu visinu, sljedeći korak na punu širinu

**Šta se traži:** kolona u wizardu da se rasteže do pune visine radne površine, a na
sljedećem koraku da ide punom širinom.

**Zatečeno stanje:**

| Korak | Element | Klasa danas | Problem |
|---|---|---|---|
| 1 — Incident | `IncidentStep` forma | `max-w-2xl space-y-4 rounded-xl border p-5` | kartica je uska i niska; ispod nje i desno ostaje velika prazna površina |
| 2 — Perimeter | `PerimeterStep` kontejner | `space-y-4 rounded-xl border p-4` | kontejner jeste pune širine, ali red za upload je `sm:grid-cols-[1fr_260px]`, a mapa (`PerimeterMap`) ima fiksnu visinu |
| 6 — verifikacija | `grid lg:grid-cols-[1fr_340px]` | desni panel (`ReviewPanel`) ne prati visinu lijeve kolone | |

**Kako bi se radilo:** kartica koraka 1 dobija `flex h-full flex-col` unutar roditelja koji
ima definisanu visinu (`min-h-[calc(100vh-…)]`), a `max-w-2xl` se skida ili zamjenjuje
`w-full`. Na koraku 2 mapa prelazi s fiksne visine na `flex-1`, da zauzme ono što ostane.

**Otvoreno pitanje:** da potvrdimo na ekranu **koju tačno kolonu** misliš — kartica koraka 1
ili desni panel `340px` na verifikaciji. Oba su kandidati i ne želim pogoditi pogrešno.

---

## 2. Autofill administrativnih polja iz izabranog područja

**Šta se traži:** kad se izabere/ucrta područje, na sljedećem koraku da se **sami popune**
Municipality i sve ostalo što se može izvesti iz same selekcije. Korisnik to ne kuca ručno.

**Zatečeno stanje:** korak 3 (`MetadataStep`) ima `municipality`, `canton` i `locality` kao
**slobodan tekst** — operater ih upisuje napamet, iako sistem već zna gdje je poligon.

**Podaci već postoje u bazi**, ništa se ne mora uvoziti. Tabela
`bih_administrative_boundaries` (konekcija `datasets`, uvezena migracijom
`2026_09_09_030000_import_bih_administrative_boundaries.php`):

| Kolona | Sadržaj |
|---|---|
| `shape_name` | ime općine/opštine (ADM3) |
| `entity_code` / `entity_name` | `fbih` / `rs` / `bd` |
| `admin_unit_code` / `admin_unit_name` | kanton za FBiH, odnosno RS / BD |
| `admin_unit_seat` | sjedište |
| `geom` | `MultiPolygon, 4326`, PostGIS |

**Kako bi se radilo:** pri snimanju perimetra (`savePerimeter`) ili unutar
`PdrAnalysisService::analyse`, jedan PostGIS upit:

```sql
SELECT shape_name, admin_unit_name, entity_code, entity_name,
       ST_Area(ST_Intersection(geom, :perimeter)::geography) / 10000 AS ha
FROM public.bih_administrative_boundaries
WHERE ST_Intersects(geom, :perimeter)
ORDER BY ha DESC;
```

Rezultat se sprema uz izvještaj, a korak 3 ga prikazuje kao već popunjeno polje koje
operater **može prepraviti** (prijedlog, ne zaključano) i koje je vidno označeno kao
automatski popunjeno.

**Nusproizvod koji bi se dobio badava** (prijedlog, nije traženo): entitet izabran u koraku 1
se može provjeriti protiv perimetra — ako je operater izabrao FBiH, a poligon leži u RS,
sistem to može prijaviti kao upozorenje umjesto da pusti pogrešan izvještaj.

---

## 3. Više zahvaćenih lokaliteta — popuni sve, ne jedan

**Šta se traži:** ako selekcija zahvata više lokaliteta, da se na sljedećem koraku autofilla
**sve što je zahvaćeno**, a ne samo prvo ili najveće.

**Zatečeno stanje:** polja su jednovrijednosna (jedan string), pa i kad požar pređe granicu
dvije općine u izvještaj uđe samo jedna.

**Kako bi se radilo:** upit iz tačke 2 ionako vraća **listu** — treba je samo zadržati cijelu.
Svaki red nosi i površinu presjeka, pa se može prikazati „Trnovo (62 %), Stari Grad (38 %)"
i sortirati po zahvaćenoj površini.

**Za lokalitete postoji gotov izvor:** `PdrAnalysisService::protectedAreas()` već vraća
`sites` s imenima zaštićenih područja i procentom svakog — to je isti oblik podatka.
(B6 na demou pokazuje dva lokaliteta.)

**Upozorenje — jedna rupa:** u bazi **nema sloja naselja**. Ako pod „lokalitet" misliš na
naselje/zaselak, taj podatak ne postoji i ne može se autofillati; može se popuniti samo iz
imena zaštićenog područja ili ostati ručno polje. To treba riješiti prije nego se krene.

---

## Šta ovo lomi ako se ne pazi

Prelazak `municipality` i `canton` iz teksta u listu mijenja shemu metapodataka, a ona ide u:

- **ERCC export** — shema `nffis-pdr-ercc/1.0` (`PdrExportService`); promjena oblika traži novu verziju sheme
- **PDF izvještaj** — `PdrMapRenderer` / blok s metapodacima
- **postojeće izvještaje** u bazi — migracija mora podnijeti i stari oblik (jedan string)
- **frontend tipove** — `PdrMetadata` u `services/pdrService.ts`

---

## Pitanja na koja treba odgovor prije koda

1. Koja kolona tačno treba na punu visinu — kartica koraka 1 ili desni panel na verifikaciji?
2. `municipality` / `canton`: prava lista (JSON), ili tekst s nabrajanjem kroz zarez? Prvo je
   čistije, drugo ne dira ERCC shemu.
3. Šta je „lokalitet" — zaštićeno područje, naselje (**nemamo sloj**), ili ostaje ručno?
4. Autofill prepisuje ono što je operater već ukucao, ili popunjava samo prazna polja?

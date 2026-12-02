# Redoslijed za prezentaciju šefu

**Pravilo:** jedna prijava, jedan ekran — i na njemu sve što se može pokazati.
Ukupno **4 prijave**, nijedan ekran se ne otvara dvaput. Trajanje oko **35 minuta**.

Aplikacija: <http://localhost:3000> · lozinka za sve naloge je ista i nije u repou (lokalna `pdrdev` baza)

**Zatečeno stanje prije demoa:** 5 izvještaja — 3 odobrena (866,8 ha, €4.086.430) i 2 nacrta.

**Brojevi koje ćeš izgovarati** — površina, šteta i razrada iznosa do zadnje stavke — su u
[PREZENTACIJA-BROJEVI.md](PREZENTACIJA-BROJEVI.md), provjereni u bazi 02.12.2026.

**Demo podaci:** na formama stoji žuto iscrtkano dugme **Demo podaci** koje ih popuni jednim
klikom — naslov i entitet (korak 1), Trebević perimetar (korak 2), svih 19 metapodataka
(korak 3), napomena verifikacije i stope u matrici. Privremeno je, vidi se samo u dev modu i
briše se poslije prezentacije.

---

## Blok 1 — `qa.operator` · nastanak izvještaja (10 taskova, ~10 min)

Jedan prolaz kroz wizard pokriva deset kartica (B1 se završava u bloku 2b). Ne izlazi iz wizarda dok ne završiš.

| Gdje | Task | Šta pokazati |
|---|---|---|
| `#/pdr/new` | **F1** wizard | šest koraka, svaki ima svoj link i pamti unos |
| korak 1 | **F1** | naslov i entitet — **izaberi FBiH** (da Brčko filter kasnije ostane čist) |
| korak 2 | **B2** perimetar | učitaj `docs/pdr-review/fixtures/trebevic-perimeter.geojson` → **288,94 ha, 10 vrhova**. Pa učitaj `browser-qa-2026-10-22/self-intersection.geojson` → odbijen uz poruku |
| korak 5 | **B3** CLC | tabela *Burnt area by land cover*, pet klasa i EU grupe |
| korak 5 | **B4** registar slojeva | sekcija *Data sources used* — konkretne tabele, broj elemenata, datum |
| korak 5 | **B5** infrastruktura | 13,13 km cesta i 26 objekata u perimetru, 10,6 km i 19 u tamponu od 500 m |
| korak 5 | **B6** zaštićena područja | dva lokaliteta, uz procenat svakog lokaliteta |
| korak 5 | **B7** stanovništvo | 59 osoba u perimetru, 36 u tamponu, uz ispisanu metodu |
| korak 5 | **B9** proračun | *Recalculate* → **€1.362.143** za 0,1–0,7 s, ispod tabele piše po kojoj verziji koeficijenata |
| korak 5 | **F2** vizualizacija | kartice sažetka, grafikon, tabele — sve na jednom ekranu |
| korak 6 → Submit | **B1** workflow | poslije predaje **nestanu sva dugmad za izmjenu** |
| ostani prijavljen | **B1** četiri oka | probaj odobriti vlastiti izvještaj → sistem odbije |

**Rečenica za šefa:** „Ovo je cijeli put od dojave do brojke — operativac ne mora znati ništa o bazi, a kad preda izvještaj više ga ne može mijenjati."

---

## Blok 2 — `qa.methodologist` · odobravanje i sve ostalo (14 taskova, ~15 min)

Ovaj nalog vidi **sve** PDR tabove, zato je ovdje najviše posla. Idi redom po tabovima,
slijeva nadesno — nijedan se ne vraća.

### 2a · tab **Coefficient matrix**
| Task | Šta pokazati |
|---|---|
| **B8** matrica | tri verzije: v3 odobrena, v2 nacrt, v1 povučena. Samo jedna smije biti APPROVED |
| **B8** trag | vrati se kasnije na stari izvještaj: piše `Coefficient set v1`, iako je v1 povučena |
| **F4** UI matrice | četiri sekcije, 39 polja; nacrt se uređuje, odobrena je zaključana |
| **D2** napomena | polje napomene uz verziju — šablon je u `PDR_DATA_SOURCES.md` §5 |

### 2b · tab **Reports** → otvori izvještaj iz bloka 1
| Task | Šta pokazati |
|---|---|
| **F3** verifikacija | bez napomene su *Approve* i *Reject* ugašeni; upiši napomenu → odobri |
| **B1** kraj toka | zapisano je ko je odobrio i kada |

### 2c · tab **Reports** (lista, poslije odobravanja)
| Task | Šta pokazati |
|---|---|
| **F5** lista i filteri | *Approved* → sada **4** izvještaja; *Rejected* → prazno uz poruku |
| **B17** Brčko | filter *Brčko District* → 00005 i 00002; *Republika Srpska* → prazno |

### 2d · tab **AOI statistics**
| Task | Šta pokazati |
|---|---|
| **B10** AOI endpoint | nacrtaj poligon → *Calculate statistics* → puna analiza, a u listi izvještaja **nema** novog zapisa |
| **F6** AOI alat | crtanje, Undo, Clear rade. **Poznata greška:** poslije uploada fajla brojač ostane `0 vertices` i dugmad ostanu ugašena — reci to sam, prije nego šef primijeti |

### 2e · tab **Data synchronisation**
| Task | Šta pokazati |
|---|---|
| **B16** dnevnik | svaki uvoz zapisan: izvor, vrijeme, trajanje, broj zapisa |
| **F12** status UI | klik na izvor filtrira listu |
| **B12** MODIS | **nema MODIS unosa jer nema `FIRMS_MAP_KEY`** — kod je tu, ključ nije; to je stvar naručioca |

### 2f · ikona plamena — **Fire monitoring**
| Task | Šta pokazati |
|---|---|
| **F9** dashboard | sekcija DAMAGE REPORTS (PDR). Pošto si upravo odobrio izvještaj, stoji **4 odobrena, ~1.155,8 ha, ~€5.448.573** umjesto jučerašnjih 866,8 ha i €4.086.430 |

> Ovo je najjači trenutak demoa: brojka se pomjerila jer ste maloprije odobrili izvještaj.
> Ako ne želiš dirati brojke, **nemoj odobriti** u koraku 2b — onda dashboard ostaje 866,8 ha.

### 2g · **Mapa** → meni **FWI**
| Task | Šta pokazati |
|---|---|
| **B13** serverski indeksi | tri nova sloja: Angström, GFDI, Keetch–Byram. Formule su objavljene (Chandler 1983; McArthur Mk3; Keetch–Byram 1968), ne heuristika iz browsera |
| **F7** timeline | prebaci indeks → mijenja se legenda i skala, datum ostaje. *Play* animira dane |

**Rečenica za šefa:** „Ovi indeksi su se ranije računali u browseru i nisu se mogli ponoviti. Sada su to dnevni serverski proizvodi s historijom, po objavljenim formulama."

---

## Blok 3 — `qa.reader` · dokaz ograničenja (2 taska, ~3 min)

| Gdje | Task | Šta pokazati |
|---|---|---|
| `#/pdr` | **B19** uloge | vidi **samo odobrene**, nema dugme *New report*. Zalijepi link nacrta `#/pdr/6` → **404** |
| `#/pdr/1` | **B11** ERCC export | *ERCC data (JSON)* → shema `nffis-pdr-ercc/1.0`; *ERCC report (PDF)* → dvojezični PDF s kartom, CLC tabelom, infrastrukturom, stanovništvom i izvorima. **Provjereno 26.11. — radi** |

---

## Blok 4 — `qa.admin` · korisnici (2 taska, ~4 min)

| Gdje | Task | Šta pokazati |
|---|---|---|
| zupčanik **System** → Users | **F11** UI | pretraga, uloge, forma za novi nalog odbija prazna polja i slabu lozinku |
| isto | **B20** API i pravila | klikni *Disable* na `qa.reader` |
| odjava → prijava kao `qa.disabled` | **B20** | prijava odbijena: *This account has been disabled.* Zatim vrati `qa.reader` na Active |

---

## Bez aplikacije (4 taska, ~3 min)

| Task | Gdje | Šta reći |
|---|---|---|
| **D1** izvori podataka | `nffis-backend/docs/PDR_DATA_SOURCES.md` | popis EU i lokalnih izvora, checklista, recept za CLC raster |
| **D2** metodološka napomena | isti dokument, §5 | šablon koji se kopira uz odobravanje koeficijenata |
| **B22** test opterećenja | `docs/pdr-review/load-test-local.txt` | lokalno 3 korisnika, 0 % grešaka; prava mjera traži staging |
| **B18** strogi scoping | — | **namjerno ugašeno**; čeka odluku koja uloga dobija koji entitet. To je pitanje za naručioca, ne propust |

---

## Tri stvari koje reci prije nego ih šef pita

1. **F6 AOI upload** — poznata greška, zapisana na kartici, ide na ispravku.
2. **B12 MODIS** — kod je gotov, ali bez `FIRMS_MAP_KEY` nema podataka.
3. **Koeficijenti su ilustrativni** — stvarne stope daje metodološki tim (CRD PDR04). Zato sistem i ne prikazuje štetu kao konačnu dok matrica nije odobrena.

## Ako nešto zapne

- Bijeli ekran na mapi → osvježi stranicu; legenda je popravljena, ali keš zna zasmetati.
- Mapa bez vremenskih podataka → lokalni PHP nema CA bundle pa stanice FHMZ/RHMZ vraćaju grešku. **Ne tiče se PDR-a**, samo početnog ekrana.
- Brojevi na dashboardu se ne slažu → provjeri jesi li odobrio izvještaj iz bloka 1.

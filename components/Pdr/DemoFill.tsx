/**
 * PRIVREMENO — dugmad „Demo podaci" za prezentaciju.
 *
 * UKLANJANJE POSLIJE PREZENTACIJE: obriši ovaj fajl i pet mjesta koja ga zovu.
 * Sva su označena komentarom `DEMO-FILL`, pa ih nađeš s:
 *
 *     git grep -n "DEMO-FILL\|DemoFill"
 *
 * Mjesta: `PdrReportPage.tsx` (korak 1 incident, korak 2 perimetar, korak 3
 * metapodaci, panel verifikacije) i `CoefficientMatrix.tsx` (matrica stopa).
 *
 * Dugme se iscrtava samo kad je `import.meta.env.DEV` — u produkcijskom buildu
 * ga nema ni ako zaboravimo obrisati fajl.
 */
import React from 'react';
import { Wand2 } from 'lucide-react';

/** Dugme koje popuni formu demo podacima. Nevidljivo izvan dev moda. */
export function DemoFillButton({ onFill, label = 'Demo podaci' }: { onFill: () => void; label?: string }) {
  if (!import.meta.env.DEV) return null;
  return (
    <button
      type="button"
      onClick={onFill}
      data-testid="demo-fill"
      title="Popuni demo podacima — privremeno, samo u dev modu"
      className="inline-flex items-center gap-1.5 rounded-lg border border-dashed border-amber-500/70 px-3 py-1.5 text-xs font-bold text-amber-600 transition-colors hover:bg-amber-500/10"
    >
      <Wand2 size={13} />
      {label}
    </button>
  );
}

export const DEMO_INCIDENT = {
  title: 'Požar na Trebeviću — demo',
  jurisdiction: 'fbih' as const,
};

/**
 * Demo perimetar: isti poligon kao `docs/pdr-review/fixtures/trebevic-perimeter.geojson`,
 * u [lng, lat] redoslijedu koji crtanje očekuje. Daje 288,94 ha i 10 vrhova.
 * Zadnja tačka se ne navodi — prsten zatvara `drawingToGeometry`.
 */
export const DEMO_PERIMETER: [number, number][] = [
  [18.4300, 43.8395],
  [18.4385, 43.8420],
  [18.4480, 43.8405],
  [18.4545, 43.8352],
  [18.4530, 43.8290],
  [18.4460, 43.8255],
  [18.4370, 43.8262],
  [18.4305, 43.8300],
  [18.4280, 43.8350],
];

/** Vremena su relativna na sada, da uvijek prođu pravilo „ne u budućnost i po redu". */
export function demoMetadata(): Record<string, string> {
  const pad = (value: number) => String(value).padStart(2, '0');
  const stamp = (hoursAgo: number) => {
    const date = new Date(Date.now() - hoursAgo * 3600_000);
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
  };

  return {
    started_at: stamp(52),
    detected_at: stamp(50),
    contained_at: stamp(27),
    municipality: 'Trnovo',
    canton: 'Sarajevo',
    locality: 'Trebević',
    cause: 'Nepoznat, u istrazi',
    description: 'Požar niskog rastinja i crnogorične šume na južnim padinama Trebevića. Širenje zaustavljeno drugog dana uz pomoć vjetra koji je oslabio.',
    personnel_deployed: '24',
    vehicles_deployed: '6',
    aerial_assets: '1',
    intervention: 'Gašenje s dva pravca, noćni prekid zbog vidljivosti, lokalizovano narednog dana u popodnevnim satima.',
    fatalities: '0',
    injured: '2',
    evacuated: '15',
    dangerous_substances: 'Nema',
    assistance_required: 'Nije tražena međunarodna pomoć.',
    contact_name: 'Operativni centar CZ Sarajevo',
    contact_phone: '+387 33 000 000',
  };
}

export const DEMO_REVIEW_NOTE =
  'Perimetar i korišteni izvori provjereni. Klasifikacija zemljišta i izračun štete odgovaraju odobrenoj matrici koeficijenata. Izvještaj se prihvata za prosljeđivanje prema ERCC-u.';

const GROUP_RATES: Record<string, number> = {
  forest: 2500, agricultural: 1200, low_vegetation: 300,
  bare_and_burnt: 150, artificial: 8000, wetlands_and_water: 400,
};
const ROAD_RATES: Record<string, number> = {
  motorway: 40000, trunk: 25000, primary: 18000, secondary: 12000, tertiary: 8000,
  residential: 4000, unclassified: 4000, service: 4000, track: 4000, path: 1500,
};
const BUILDING_RATES: Record<string, number> = {
  yes: 25000, house: 25000, residential: 25000, apartments: 60000,
  ruins: 8000, barn: 6000, shed: 3000, garage: 5000,
};

type Rates = {
  land_cover_groups: Record<string, number>;
  land_cover_codes: Record<string, number>;
  roads: Record<string, number | null>;
  buildings: Record<string, number>;
  protected_area_eur_per_ha: number;
};

/**
 * Popuni stope po ključevima koje nacrt već ima, pa radi i ako se katalog promijeni.
 * Posebne stope po CLC klasi ostaju prazne — nasljeđuju stopu svoje grupe.
 */
export function demoCoefficients<T extends Rates>(draft: T): T {
  const fill = <V,>(current: Record<string, V>, rates: Record<string, number>, fallback: number) =>
    Object.fromEntries(Object.keys(current).map(key => [key, rates[key] ?? fallback]));

  return {
    ...draft,
    land_cover_groups: fill(draft.land_cover_groups, GROUP_RATES, 500),
    roads: fill(draft.roads, ROAD_RATES, 4000),
    buildings: fill(draft.buildings, BUILDING_RATES, 10000),
    protected_area_eur_per_ha: 1000,
  };
}

export const DEMO_COEFFICIENT_NOTE =
  'Ilustrativne stope za prikaz toka. Izvori: EU EUSF smjernice i lokalne procjene vrijednosti šumskog fonda; konačne stope utvrđuje metodološki tim.';

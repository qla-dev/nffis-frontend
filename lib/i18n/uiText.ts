import { Language } from '../../types';
import { useSyncExternalStore } from 'react';
import existing from './existing-messages.json';
import { messages } from './messages';
import { japanese } from './japanese';
import { interfaceMessages } from './interfaceMessages';
import { reportMessages } from './reportMessages';

/**
 * Shared BS/EN/JA catalogue. Render through useTr() in components without a
 * language prop so mounted screens subscribe to language changes.
 */
const BS: Record<string, string> = {
  // Navigation and shell
  'Fire monitoring': 'Praćenje požara',
  'Fires': 'Požari',
  'Upload AWS data': 'Učitaj AWS podatke',
  'Sign out': 'Odjava',
  'User administration': 'Administracija korisnika',

  // Operational fire dashboard
  'Active events': 'Aktivni događaji',
  'New in 1 hour': 'Novo u 1 satu',
  'New in 24 hours': 'Novo u 24 sata',
  'High priority': 'Visok prioritet',
  'Extinguished (24h)': 'Ugašeno (24 h)',
  'Highest current FRP': 'Najveći trenutni FRP',
  'Event': 'Događaj',
  'Location': 'Lokacija',
  'Source': 'Izvor',
  'Reports': 'Prijave',
  'Suggested response': 'Preporučeni odgovor',
  'Last seen / reported': 'Zadnje viđeno / prijavljeno',
  'Operational status': 'Operativni status',
  'Loading fire monitoring...': 'Učitavanje praćenja požara...',
  'Fire monitoring unavailable.': 'Praćenje požara nije dostupno.',
  'Interpretation:': 'Tumačenje:',
  'Fuel class help': 'Pomoć za klase goriva',
  'Close fuel-class help': 'Zatvori pomoć za klase goriva',
  'BiH fuel-class catalogue': 'Katalog klasa goriva BiH',
  'FireWatch events and incident reports': 'FireWatch događaji i prijave incidenata',
  'Reported fire': 'Prijavljen požar',
  'Reported location': 'Prijavljena lokacija',
  'Incident reports': 'Prijave incidenata',
  'Satellite': 'Satelit',
  'Verify first': 'Prvo provjeriti',
  'No fire alerts.': 'Nema upozorenja o požarima.',
  'Review note:': 'Napomena pregleda:',
  'Alerts': 'Upozorenja',
  'satellite detections and public incident reports are grouped when they are within 3.5 km and 8 hours. They are not automatically confirmed fires.':
    'satelitske detekcije i prijave građana grupišu se kad su unutar 3,5 km i 8 sati. To nisu automatski potvrđeni požari.',
  'blocking gaps': 'blokirajućih nedostataka',
  'Missing:': 'Nedostaje:',
  'Day': 'Dan',
  'Pyretechnics-compatible proxy classes derived from ESA WorldCover. These descriptions support review; they are not local institutional approval.':
    'Proxy klase kompatibilne s Pyretechnics, izvedene iz ESA WorldCover. Opisi služe za pregled i nisu lokalno institucionalno odobrenje.',

  // Response readiness
  'Response readiness': 'Spremnost za odgovor',
  'Building response-readiness preview...': 'Priprema pregleda spremnosti za odgovor...',
  'Live preview · not saved': 'Pregled uživo · nije sačuvano',
  'Mapped road': 'Kartirana cesta',
  'Water source': 'Izvor vode',
  'Unavailable': 'Nedostupno',
  'Ranked stations': 'Rangirane stanice',
  'No verified station coordinates available.': 'Nema provjerenih koordinata stanica.',
  'Staging screening point': 'Tačka za okupljanje (provjera)',
  'Save new plan snapshot': 'Sačuvaj novu verziju plana',
  'Required review evidence or operational note': 'Obavezan dokaz pregleda ili operativna napomena',
  'Approve': 'Odobri',
  'Reject': 'Odbij',

  // Fire intelligence overview
  'National coverage · advisory': 'Državna pokrivenost · savjetodavno',
  'Bosnia and Herzegovina Fire Intelligence': 'Analitika požara Bosne i Hercegovine',
  'Inputs ready': 'Ulazni podaci spremni',
  'Loading BiH intelligence...': 'Učitavanje analitike za BiH...',
  'Today': 'Danas',
  'No product': 'Nema proizvoda',
  'EFFIS Europe scale': 'EFFIS evropska skala',
  'Build provisional BiH fuel model': 'Izradi privremeni model goriva BiH',
  'All entries begin as': 'Svi unosi počinju kao',
  'Awaiting institutional review': 'Čeka institucionalni pregled',
  'Approve entries and sign': 'Odobri unose i potpiši',
  'Evidence/reviewer note required': 'Obavezna napomena / dokaz recenzenta',
  'Final approval requires separate Forestry Service and Civil Protection sign-offs.': 'Konačno odobrenje traži odvojene potpise šumarske službe i civilne zaštite.',
  'Approved BiH FWI COG · today': 'Odobreni FWI COG za BiH · danas',
  'Download COG': 'Preuzmi COG',
  'No evidence note': 'Nema napomene o dokazu',

  // Fire event detail drawer
  'Fire incident details': 'Detalji požara',
  'Close': 'Zatvori',
  'Loading event...': 'Učitavanje događaja...',
  'Loading...': 'Učitavanje...',
  'Status': 'Status',
  'Priority': 'Prioritet',
  'Coordinates': 'Koordinate',
  'Confidence': 'Pouzdanost',
  'Peak / latest FRP': 'Najveći / zadnji FRP',
  'Sources': 'Izvori',
  'Nearest road': 'Najbliža cesta',
  'Forest / protected area': 'Šuma / zaštićeno područje',
  'Forest composition': 'Sastav šume',
  'Land cover': 'Zemljišni pokrov',
  'Protected areas': 'Zaštićena područja',
  'Potential exposure': 'Potencijalna izloženost',
  'Potentially exposed': 'Potencijalno izloženo',
  'Operational case': 'Operativni slučaj',
  'Response workflow': 'Tok odgovora',
  'Assign to me': 'Dodijeli meni',
  'Operational note': 'Operativna napomena',
  'Verification, resources, access or command note': 'Napomena o provjeri, resursima, pristupu ili komandi',
  'Save update': 'Sačuvaj izmjenu',
  'Operations': 'Operacije',
  'Operational audit': 'Operativni zapis',
  'Satellite lifecycle': 'Satelitski životni ciklus',
  'No activity recorded.': 'Nema zabilježenih aktivnosti.',
  'Unassigned': 'Nije dodijeljeno',
  'Unknown': 'Nepoznato',
  'Unresolved': 'Neriješeno',
  'Reporter': 'Prijavio',
  'System': 'Sistem',
  'Field report': 'Terenska prijava',
  'Fire Intelligence': 'Analitika požara',
  'Advisory intelligence.': 'Savjetodavna analitika.',
  'These products never change incident status, dispatch resources, or issue public warnings.': 'Ovi proizvodi nikad ne mijenjaju status incidenta, ne upućuju resurse i ne izdaju javna upozorenja.',
  'Fire Intelligence is available only within Bosnia and Herzegovina.': 'Analitika požara dostupna je samo unutar Bosne i Hercegovine.',
  'Verified perimeter and version history': 'Provjereni perimetar i historija verzija',
  'Paste GeoJSON Polygon or MultiPolygon': 'Zalijepite GeoJSON Polygon ili MultiPolygon',
  'Add perimeter version': 'Dodaj verziju perimetra',
  'No perimeter versions.': 'Nema verzija perimetra.',
  'Perimeter saved for review.': 'Perimetar sačuvan za pregled.',
  'Perimeter approved.': 'Perimetar odobren.',
  'Perimeter rejected.': 'Perimetar odbijen.',
  'Sentinel-2 burn severity': 'Sentinel-2 intenzitet opožarenosti',
  'Run severity assessment': 'Pokreni procjenu intenziteta',
  'Severity assessment queued.': 'Procjena intenziteta je u redu čekanja.',
  'No assessments.': 'Nema procjena.',
  'Assessment approved.': 'Procjena odobrena.',
  'Assessment rejected.': 'Procjena odbijena.',
  'Assessment pending. Run the fire GIS enrichment backfill for older events.': 'Procjena na čekanju. Za starije događaje pokrenite GIS dopunu podataka.',
  'Impact records': 'Zapisi o uticaju',
  'Recovery observations': 'Opažanja oporavka',
  'Pyretechnics spread scenarios': 'Pyretechnics scenariji širenja',
  'Run Pyretechnics test scenario': 'Pokreni Pyretechnics testni scenarij',
  'No Pyretechnics scenarios yet.': 'Još nema Pyretechnics scenarija.',
  'Arrival-time COG': 'COG vremena dolaska',
  'Perimeters GeoJSON': 'Perimetri GeoJSON',
};

export const LANGUAGE_STORAGE_KEY = 'nffis.language';
export const SUPPORTED_LANGUAGES = [Language.BS, Language.EN, Language.JA] as const;
export function savedLanguage(): Language {
  try { const value = localStorage.getItem(LANGUAGE_STORAGE_KEY); return SUPPORTED_LANGUAGES.includes(value as Language) ? value as Language : Language.EN; }
  catch { return Language.EN; }
}
let current: Language = savedLanguage();
const listeners = new Set<() => void>();
const catalogue: Record<string, readonly string[]> = Object.fromEntries(
  Object.entries({ ...existing, ...messages, ...interfaceMessages, ...reportMessages })
    .map(([key, values]) => [key.trim(), values.map(value => value.trim())]),
);
for (const [key, value] of Object.entries(japanese)) catalogue[key.trim()] = [catalogue[key.trim()]?.[0] || BS[key.trim()] || '', value.trim()];
// Some older map labels were authored in Bosnian. Resolve them to the same
// English message key so changing language works in both directions.
const sourceKeys = new Map<string, string>();
for (const [key, [bs]] of Object.entries(catalogue)) if (bs && !sourceKeys.has(bs)) sourceKeys.set(bs, key);
const templates = Object.keys(catalogue).filter(key => /\{\d+\}/.test(key)).map(key => {
  const indices: number[] = [];
  const pattern = key.split(/(\{\d+\})/).map(part => {
    if (/^\{\d+\}$/.test(part)) { indices.push(Number(part.slice(1, -1))); return '(.+?)'; }
    return part.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }).join('');
  return { key, indices, pattern: new RegExp(`^${pattern}$`) };
});
export const translationCatalogue = catalogue;
export const localeFor = (language: Language | string = current): string => language === Language.JA ? 'ja-JP' : language === Language.BS ? 'bs-BA' : 'en-GB';
export function formatUiDate(date: Date, language?: Language | string, options: Intl.DateTimeFormatOptions = {}): string {
  if ((language ?? current) === Language.BS) {
    return new Intl.DateTimeFormat('en-GB', {
      day: '2-digit', month: '2-digit', year: 'numeric', timeZone: options.timeZone,
    }).format(date);
  }
  return date.toLocaleDateString(language ? localeFor(language) : undefined, options);
}

export function formatUiDateTime(date: Date, language?: Language | string): string {
  return (language ?? current) === Language.BS
    ? `${formatUiDate(date, language)} ${date.toLocaleTimeString(localeFor(language))}`
    : date.toLocaleString(language ? localeFor(language) : undefined);
}

export const getUiLanguage = (): Language => current;
export function useUiLanguage(): Language {
  return useSyncExternalStore(listener => { listeners.add(listener); return () => listeners.delete(listener); }, getUiLanguage, () => Language.EN);
}
export function useTr() { useUiLanguage(); return tr; }

export function setUiLanguage(language: Language): void {
  if (!SUPPORTED_LANGUAGES.includes(language)) return;
  const changed = current !== language;
  current = language;
  try { localStorage.setItem(LANGUAGE_STORAGE_KEY, language); } catch { /* Storage may be disabled. */ }
  if (typeof document !== 'undefined') document.documentElement.lang = language;
  // App also synchronizes during render. Notify other roots after that render completes.
  if (changed) queueMicrotask(() => listeners.forEach(listener => listener()));
}

export function translate(english: string, language: Language, values: readonly unknown[] = []): string {
  const source = english.trim();
  let key = catalogue[source] || BS[source] || japanese[source] ? source : sourceKeys.get(source) || source;
  if (key === source && !catalogue[key] && !BS[key] && !japanese[key]) {
    // API messages can already contain values. Match only known sentence
    // templates, keeping names, dates, numbers and technical identifiers intact.
    for (const template of templates) {
      const match = source.match(template.pattern);
      if (!match) continue;
      key = template.key;
      const captured: unknown[] = [];
      template.indices.forEach((index, offset) => { captured[index] = match[offset + 1]; });
      values = captured;
      break;
    }
  }
  const entry = catalogue[key];
  const localized = language === Language.BS ? entry?.[0] || BS[key] : language === Language.JA ? entry?.[1] : key;
  const text = localized || key;
  return english.replace(source, () => text).replace(/\{(\d+)\}/g, (token, index) => index < values.length ? String(values[index]) : token);
}

export function formatUiNumber(value: number | null | undefined, digits = 3): string {
  return value == null ? '—' : new Intl.NumberFormat(localeFor(), {
    minimumFractionDigits: digits, maximumFractionDigits: digits, useGrouping: false,
  }).format(value);
}
export function tr(english: string, values?: readonly unknown[]): string;
export function tr<T>(value: T, values?: readonly unknown[]): T;
export function tr<T>(english: T, values: readonly unknown[] = []): T | string {
  return typeof english === 'string' ? translate(english, current, values) : english;
}

/** Translate the leaves of an existing UI dictionary without touching its keys. */
export function localizeDictionary<T>(value: T, language: Language): T {
  if (typeof value === 'string') return translate(value, language) as T;
  if (Array.isArray(value)) return value.map(item => localizeDictionary(item, language)) as T;
  if (value && typeof value === 'object') return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, localizeDictionary(item, language)])) as T;
  return value;
}

export function hasBosnianTranslation(english: string): boolean {
  return !!(catalogue[english]?.[0] || BS[english] || sourceKeys.has(english));
}

export function hasTranslation(english: string, language: Language): boolean {
  if (language === Language.EN) return true;
  const key = sourceKeys.has(english) && !catalogue[english] ? sourceKeys.get(english)! : english;
  return language === Language.BS ? hasBosnianTranslation(key) : !!(japanese[key] || catalogue[key]?.[1]);
}

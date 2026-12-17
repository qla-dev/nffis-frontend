import { LocalizedDateInput } from '../LocalizedDateInput';
import { formatUiDate, translate } from '../../lib/i18n/uiText';
import { Language } from '../../types';
import type { FireWeatherProduct } from '../../services/fireMonitoringService';
import { useEffect, useMemo, useState } from 'react';
import { Pause, Play } from 'lucide-react';

export interface FwiDateRange { from: string; to: string }
const DAY_MS = 86_400_000;

export function defaultFwiDateRange(): FwiDateRange {
  const now = new Date();
  const to = new Date(now.getTime() - now.getTimezoneOffset() * 60_000).toISOString().slice(0, 10);
  return { from: new Date(Date.parse(`${to}T12:00:00Z`) - 89 * DAY_MS).toISOString().slice(0, 10), to };
}

export function archiveFwiDateRange(products: FireWeatherProduct[]): FwiDateRange {
  const fallback = defaultFwiDateRange();
  if (!products.length) return fallback;
  return { from: products.reduce((first, product) => product.valid_at.slice(0, 10) < first ? product.valid_at.slice(0, 10) : first, products[0].valid_at.slice(0, 10)), to: fallback.to };
}

export function filterFwiProducts(products: FireWeatherProduct[], range: FwiDateRange): FireWeatherProduct[] {
  return products.filter(product => {
    const date = product.valid_at.slice(0, 10);
    return date >= range.from && date <= range.to;
  });
}

function formatDate(date: string, language: string, options: Intl.DateTimeFormatOptions) {
  return formatUiDate(new Date(`${date}T12:00:00Z`), language, { ...options, timeZone: 'UTC' });
}

export function FwiDateRangePicker({ range, onChange, language, maxDate, firstAvailableDate }: {
  range: FwiDateRange; onChange: (range: FwiDateRange) => void; language: string; maxDate?: string; firstAvailableDate?: string;
}) {
  const bosnian = language === 'bs';
  const tr = (text: string) => translate(text, language as Language);
  const inputClass = 'w-full min-w-0 rounded-md border border-slate-600 bg-slate-900 px-2 py-1.5 text-xs font-semibold text-white [color-scheme:dark] focus:border-orange-400 focus:outline-none';
  return <div>
    <div className="grid grid-cols-2 gap-2 text-slate-300">
      <label className="min-w-0"><span className="mb-1 block text-[10px] font-semibold uppercase tracking-wide text-slate-400">{bosnian ? tr("Prikaži od") : tr("Show from")}</span>
        <LocalizedDateInput language={language} type="date" value={range.from} max={maxDate} aria-label={bosnian ? tr("FWI od datuma") : tr("FWI from date")}
          onValueChange={from => { if (from) onChange({ from, to: from > range.to ? from : range.to }); }} className={inputClass} />
      </label>
      <label className="min-w-0"><span className="mb-1 block text-[10px] font-semibold uppercase tracking-wide text-slate-400">{bosnian ? tr("Prikaži do") : tr("Show to")}</span>
        <LocalizedDateInput language={language} type="date" value={range.to} max={maxDate} aria-label={bosnian ? tr("FWI do datuma") : tr("FWI to date")}
          onValueChange={to => { if (to) onChange({ from: to < range.from ? to : range.from, to }); }} className={inputClass} />
      </label>
    </div>
    {firstAvailableDate && range.from < firstAvailableDate && <p className="mt-2 text-[11px] text-amber-300" role="status">
      {bosnian ? tr("Najstariji sačuvani FWI: ") : tr("Earliest saved FWI: ")}
      {formatDate(firstAvailableDate, language, { day: 'numeric', month: 'long', year: 'numeric' })}.
    </p>}
  </div>;
}

interface Props {
  products: Pick<FireWeatherProduct, 'valid_at'>[]; range: FwiDateRange; index: number;
  onSelect: (index: number) => void; language: string;
  playing?: boolean; onTogglePlaying?: () => void;
}

export function BosnianFwiDateControls({ date, renderedDate, onChange, language, loading = false, onTimelineSelect = onChange }: {
  date?: string; renderedDate?: string; onChange?: (date: string) => void; language: string; loading?: boolean; onTimelineSelect?: (date: string) => void;
}) {
  const [range, setRange] = useState(defaultFwiDateRange);
  const [playing, setPlaying] = useState(false);
  useEffect(() => {
    if (date) setRange(current => date < current.from ? { ...current, from: date } : date > current.to ? { ...current, to: date } : current);
  }, [date]);
  const dates = useMemo(() => {
    const start = Date.parse(`${range.from}T12:00:00Z`);
    const end = Date.parse(`${range.to}T12:00:00Z`);
    return Array.from({ length: Math.max(0, Math.min(36600, Math.floor((end - start) / DAY_MS) + 1)) },
      (_, index) => ({ valid_at: new Date(start + index * DAY_MS).toISOString() }));
  }, [range]);
  const index = Math.max(0, dates.findIndex(item => item.valid_at.slice(0, 10) === (date ?? defaultFwiDateRange().to)));
  const renderedIndex = renderedDate ? dates.findIndex(item => item.valid_at.startsWith(renderedDate)) : -1;
  const previousFrame = renderedDate && renderedIndex < 0 ? { valid_at: `${renderedDate}T12:00:00Z` } : null;
  const previousBeforeRange = previousFrame && renderedDate! < range.from;
  const timelineDates = previousFrame ? (previousBeforeRange ? [previousFrame, ...dates] : [...dates, previousFrame]) : dates;
  const timelineIndex = previousFrame ? (previousBeforeRange ? 0 : dates.length) : renderedIndex < 0 ? index : renderedIndex;
  useEffect(() => {
    if (!playing || loading || dates.length < 2) return;
    const timer = window.setTimeout(() => onChange?.(dates[(index + 1) % dates.length].valid_at.slice(0, 10)), 3000);
    return () => window.clearTimeout(timer);
  }, [playing, loading, dates, index, onChange]);
  return <>
    <div className="mt-3"><FwiDateRangePicker range={range} language={language} maxDate={defaultFwiDateRange().to}
      onChange={next => { setPlaying(false); setRange(next); onChange?.(next.to); }} /></div>
    <FwiDateTimeline products={timelineDates} range={range} index={timelineIndex} language={language}
      playing={playing} onTogglePlaying={() => setPlaying(value => !value)}
      onSelect={next => { setPlaying(false); onTimelineSelect?.(timelineDates[next].valid_at.slice(0, 10)); }} />
  </>;
}

export function FwiDateTimeline({ products, index, onSelect, language, playing, onTogglePlaying }: Props) {
  const tr = (text: string) => translate(text, language as Language);
  const bosnian = language === 'bs';
  const selectedIndex = Math.max(0, Math.min(index, products.length - 1));
  if (!products.length) return <p className="mt-2 rounded-md border border-slate-700 bg-slate-900/70 px-3 py-2 text-xs text-slate-300" role="status">
    {bosnian ? tr("No saved FWI for these dates. Change the range above.") : tr("No saved FWI for these dates. Change the range above.")}
  </p>;

  const referenceIndices = [...new Set(Array.from({ length: 4 }, (_, position) =>
    Math.round(position * (products.length - 1) / 3)))];
  const selectedDate = products[selectedIndex].valid_at.slice(0, 10);
  const selectDate = (date: string) => {
    if (!date) return;
    const requestedTime = Date.parse(`${date}T12:00:00Z`);
    const nearestIndex = products.reduce((nearest, product, productIndex) => {
      const distance = Math.abs(Date.parse(product.valid_at) - requestedTime);
      const nearestDistance = Math.abs(Date.parse(products[nearest].valid_at) - requestedTime);
      return distance < nearestDistance ? productIndex : nearest;
    }, 0);
    onSelect(nearestIndex);
  };
  return <div className="mt-3 border-t border-slate-700/70 pt-3">
    <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
      <div className="flex min-w-0 flex-wrap items-center gap-2">
        <LocalizedDateInput language={language} type="date" value={selectedDate} min={products[0].valid_at.slice(0, 10)}
          max={products[products.length - 1].valid_at.slice(0, 10)} onValueChange={selectDate}
          aria-label={bosnian ? tr("Datum prikazan na mapi") : tr("Date shown on map")}
          className="min-w-0 rounded-md border border-slate-600 bg-slate-900 px-2 py-1.5 text-xs font-semibold text-orange-300 [color-scheme:dark] focus:border-orange-400 focus:outline-none" />
      </div>
      <div className="flex gap-1">
        <button type="button" onClick={() => onSelect(selectedIndex - 1)} disabled={selectedIndex === 0}
          aria-label={bosnian ? tr("Prethodni FWI datum") : tr("Previous FWI date")}
          className="rounded-md border border-slate-600 bg-slate-900 px-2.5 py-1.5 text-xs font-bold text-white hover:border-orange-400 disabled:cursor-not-allowed disabled:opacity-40">←</button>
        {onTogglePlaying && <button type="button" onClick={onTogglePlaying}
          aria-label={playing ? tr("Pause FWI animation") : tr("Play FWI animation")}
          title={playing ? tr("Pause") : tr("Play")}
          className="flex items-center justify-center rounded-md border border-slate-600 bg-slate-900 px-2.5 py-1.5 text-white hover:border-orange-400">
          {playing ? <Pause size={14} fill="currentColor" aria-hidden="true" /> : <Play size={14} fill="currentColor" aria-hidden="true" />}
        </button>}
        <button type="button" onClick={() => onSelect(selectedIndex + 1)} disabled={selectedIndex === products.length - 1}
          aria-label={bosnian ? tr("Sljedeći FWI datum") : tr("Next FWI date")}
          className="rounded-md border border-slate-600 bg-slate-900 px-2.5 py-1.5 text-xs font-bold text-white hover:border-orange-400 disabled:cursor-not-allowed disabled:opacity-40">→</button>
      </div>
    </div>
    <input type="range" min={0} max={Math.max(0, products.length - 1)} step={1} value={selectedIndex}
      onChange={event => onSelect(Number(event.target.value))}
      className="block w-full cursor-pointer accent-orange-500"
      aria-label={bosnian ? tr("Datum historijskog FWI rastera") : tr("Historical FWI raster date")} />
    <div className="mt-1 flex justify-between text-[10px] font-semibold text-slate-400">
      {referenceIndices.map((referenceIndex, position) => {
        const date = products[referenceIndex].valid_at.slice(0, 10);
        return <span key={referenceIndex} title={formatDate(date, language, { day: 'numeric', month: 'long', year: 'numeric' })}
          className={position === 0 ? "text-left" : position === referenceIndices.length - 1 ? "text-right" : "text-center"}>
          {formatDate(date, language, { day: 'numeric', month: 'short' })}
        </span>;
      })}
    </div>
  </div>;
}

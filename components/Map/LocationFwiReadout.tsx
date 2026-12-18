import { useEffect, useState } from 'react';
import { Flame } from 'lucide-react';
import { TRANSLATIONS } from '../../constants';
import { formatUiNumber, localeFor, useTr, useUiLanguage } from '../../lib/i18n/uiText';
import { classifyEffisFwi, EFFIS_FWI_CSS_GRADIENT, EFFIS_FWI_DISPLAY_MAX } from '../../lib/fwi/effisFwiScale';
import { calculateSupplementary, inspectSupplementaryWeather } from '../../lib/fwi/supplementaryCalculations';
import { classifyIndexValue } from '../../lib/fwi/supplementaryIndices';
import type { CanadianFwiStep } from '../../lib/fwi/canadianFwi';
import { fetchFwiWeather, inspectFwiWeather, sarajevoDate, type FwiLocation } from '../../services/fwiCalculationService';
import { FwiScaleLabels } from './FwiScaleLabels';

type Readout = {
  fwi: ReturnType<typeof inspectFwiWeather> | null;
  supplementary: ReturnType<typeof calculateSupplementary>;
};

function FwiGauge({ value, label }: { value?: number; label: string }) {
  const tr = useTr();
  const danger = value === undefined ? undefined : classifyEffisFwi(value);
  return <>
    <div className="flex flex-wrap items-baseline justify-between gap-2">
      <h4 className="text-sm font-bold text-white">{label}</h4>
      {danger && <span className="text-xs font-bold text-slate-300">{tr(danger.label)}</span>}
    </div>
    <div className="relative mt-4 h-3 rounded-full" style={{ background: EFFIS_FWI_CSS_GRADIENT }} aria-hidden="true">
      {value !== undefined && <span className="absolute -top-2 h-0 w-0 -translate-x-1/2 border-x-4 border-t-[6px] border-x-transparent border-t-white"
        style={{ left: `${Math.max(0, Math.min(value / EFFIS_FWI_DISPLAY_MAX, 1)) * 100}%` }} />}
    </div>
    <FwiScaleLabels />
    <div className="text-right text-lg font-black tabular-nums text-white">{formatUiNumber(value)}</div>
  </>;
}

function Values({ rows }: { rows: ReadonlyArray<readonly [string, number]> }) {
  return <dl className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
    {rows.map(([label, value]) => <div key={label} className="rounded-lg border border-slate-800 bg-slate-900 p-2">
      <dt className="text-xs text-slate-400">{label}</dt>
      <dd className="font-mono text-sm font-bold text-white">{formatUiNumber(value)}</dd>
    </div>)}
  </dl>;
}

function CanadianValues({ step }: { step: CanadianFwiStep }) {
  return <Values rows={[
    ['FFMC', step.ffmc], ['DMC', step.dmc], ['DC', step.dc], ['ISI', step.isi], ['BUI', step.bui], ['DSR', 0.0272 * step.fwi ** 1.77],
  ]} />;
}

export function LocationFwiReadout({ name, lat, lng }: FwiLocation) {
  const tr = useTr();
  const language = useUiLanguage();
  const date = sarajevoDate();
  const [result, setResult] = useState<Readout | null>();
  useEffect(() => {
    let active = true;
    setResult(undefined);
    fetchFwiWeather([{ name, lat, lng }], date)
      .then(response => {
        const weather = response.data[0];
        let fwi: Readout['fwi'] = null;
        try { fwi = inspectFwiWeather(weather, response); } catch { /* Supplementary inputs may still be available. */ }
        const supplementary = calculateSupplementary(fwi?.supplementaryInputs
          ?? inspectSupplementaryWeather(weather, response.date, response.supplementary_settings));
        if (active) setResult({ fwi, supplementary });
      })
      .catch(() => { if (active) setResult(null); });
    return () => { active = false; };
  }, [date, name, lat, lng]);

  const bosnian = result?.fwi?.bosnian;
  const canadian = result?.fwi?.currentCanadian;
  const daily = result?.fwi?.canadian?.steps.at(-1);
  const time = result?.fwi?.observationTime;
  const formatObservation = (value: string) => new Intl.DateTimeFormat(localeFor(language), {
    dateStyle: 'short', timeStyle: 'short', timeZone: 'UTC',
  }).format(new Date(`${value}Z`));
  const panel = 'rounded-xl border border-slate-800 bg-slate-950 p-4';

  return <section className="space-y-4 rounded-3xl border border-slate-800 bg-slate-900 p-4 sm:p-6" aria-busy={result === undefined}>
    <h3 className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-slate-400">
      <Flame size={14} className="text-red-500" aria-hidden="true" />{TRANSLATIONS[language].dashboard.fireRisk}
    </h3>
    <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
      <div className={panel}>
        <FwiGauge label={tr('Bosnian NFFIS FWI · original formula')} value={bosnian?.fwi} />
        {bosnian && <Values rows={[
          [tr('ISI estimate'), bosnian.isi], [tr('BUI estimate'), bosnian.bui],
          [tr('Dry days (< 2 mm)'), bosnian.dryDays], [tr('Drought function fD'), bosnian.droughtFunction],
          ['B', bosnian.initialSpread],
        ]} />}
      </div>
      <div className={panel}>
        <FwiGauge label={tr('Canadian FWI - current weather')} value={canadian?.fwi} />
        {canadian && <CanadianValues step={canadian} />}
      </div>
    </div>
    {daily && <details className={panel}>
      <summary className="cursor-pointer text-sm font-bold text-slate-200">
        {tr('Canadian point recalculation · ')} <time dateTime={daily.time}>{formatObservation(daily.time)}</time>
        <span className="ml-2 whitespace-nowrap font-mono">FWI {formatUiNumber(daily.fwi)}</span>
      </summary>
      <CanadianValues step={daily} />
    </details>}
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
      {([
        [tr('Angström index'), 'ANGSTROM', result?.supplementary.angstrom, ''],
        [tr('Keetch–Byram drought index (KBDI)'), 'KBDI', result?.supplementary.kbdi?.kbdi, ' mm'],
        [tr('Grassland fire danger (GFDI)'), 'GFDI', result?.supplementary.gfdi, ''],
      ] as const).map(([label, type, value, unit]) => <div className={panel} key={type}>
        <h4 className="text-xs font-bold text-slate-300">{label}</h4>
        <div className="mt-2 font-mono text-lg font-black text-white">{formatUiNumber(value)}{value != null && unit}</div>
        {value != null && <p className="text-xs text-slate-400">{tr(classifyIndexValue(type, value).label.en)}</p>}
      </div>)}
    </div>
    <div className="text-xs text-slate-400" role="status">{time
      ? <time dateTime={time}>{tr('Observation time')} {formatObservation(time)}</time>
      : result === undefined ? tr('Loading calculation inputs…') : tr('Unavailable')}</div>
  </section>;
}
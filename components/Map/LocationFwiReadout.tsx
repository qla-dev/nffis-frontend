import { useEffect, useState } from 'react';
import { formatUiNumber, useTr } from '../../lib/i18n/uiText';
import { fetchFwiWeather, inspectFwiWeather, sarajevoDate, type FwiLocation } from '../../services/fwiCalculationService';

export function LocationFwiReadout({ name, lat, lng }: FwiLocation) {
  const tr = useTr();
  const date = sarajevoDate();
  const [result, setResult] = useState<ReturnType<typeof inspectFwiWeather> | null>();

  useEffect(() => {
    let active = true;
    fetchFwiWeather([{ name, lat, lng }], date)
      .then(response => inspectFwiWeather(response.data[0], response))
      .then(inspection => { if (active) setResult(inspection); })
      .catch(() => { if (active) setResult(null); });
    return () => { active = false; };
  }, [date, name, lat, lng]);

  return <section className="space-y-3">
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      <div className="rounded-2xl border border-violet-400/50 bg-violet-500/10 p-5">
        <div className="text-sm font-bold text-violet-200">{tr('Bosnian NFFIS FWI · original formula')}</div>
        <div className="mt-2 text-4xl font-black tabular-nums text-white sm:text-5xl">{result ? formatUiNumber(result.bosnian.fwi) : '—'}</div>
      </div>
      <div className="rounded-2xl border border-amber-400/50 bg-amber-500/10 p-5">
        <div className="text-sm font-bold text-amber-200">{tr('Canadian FWI - current weather')}</div>
        <div className="mt-2 text-4xl font-black tabular-nums text-white sm:text-5xl">{result?.currentCanadian ? formatUiNumber(result.currentCanadian.fwi) : '—'}</div>
      </div>
    </div>
    <div className="text-xs text-slate-400" role="status">{result
      ? <time dateTime={result.observationTime}>{tr('Observation time')} {result.observationTime.replace('T', ' ')}</time>
      : result === null ? tr('Unavailable') : tr('Loading calculation inputs…')}</div>
  </section>;
}

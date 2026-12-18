import { useEffect, useMemo, useState } from 'react';
import { LocalizedDateInput } from '../LocalizedDateInput';
import { Language } from '../../types';
import { formatUiNumber, useTr } from '../../lib/i18n/uiText';
import { calculateCanadianFwi, deriveFwi, type CanadianFwiResult } from '../../lib/fwi/canadianFwi';
import { fetchFwiWeather, FWI_SAMPLE_LOCATIONS, sarajevoDate, type FwiLocation } from '../../services/fwiCalculationService';

const columns = ['Observation', 'Temperature (°C)', 'Humidity (%)', 'Wind (km/h)', 'Rain, previous 24 h (mm)',
  'Month', 'Previous FFMC', 'Previous DMC', 'Previous DC', 'Updated FFMC', 'Updated DMC', 'Updated DC',
  'Fine-fuel moisture m', 'Wind function fW', 'Fuel function fF', 'ISI', 'BUI', 'Drought function fD', 'B = 0.1 × ISI × fD', 'Point FWI'];

export default function CanadianFwiStatistics({ language, isDarkMode, initialDate, location }: {
  language: Language;
  isDarkMode: boolean;
  initialDate: string;
  location: FwiLocation | null;
}) {
  const tr = useTr();
  const locations = useMemo(() => location && !FWI_SAMPLE_LOCATIONS.some(item => item.lat === location.lat && item.lng === location.lng)
    ? [location, ...FWI_SAMPLE_LOCATIONS] : FWI_SAMPLE_LOCATIONS, [location]);
  const [index, setIndex] = useState(0);
  const [date, setDate] = useState(initialDate || sarajevoDate());
  const [result, setResult] = useState<CanadianFwiResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const selected = locations[index] ?? locations[0];
  const panel = isDarkMode ? 'border-slate-700 bg-slate-900' : 'border-slate-200 bg-white';
  const input = isDarkMode ? 'border-slate-700 bg-slate-950 text-slate-100' : 'border-slate-300 bg-white text-slate-900';

  useEffect(() => {
    let alive = true;
    setLoading(true);
    setFailed(false);
    setResult(null);
    fetchFwiWeather([selected], date, true).then(response => {
      if (!alive) return;
      const weather = response.data[0];
      const time = response.historical ? `${response.date}T12:00` : weather?.current?.time;
      setResult(weather && time ? calculateCanadianFwi(weather, time) : null);
    }).catch(() => { if (alive) setFailed(true); })
      .finally(() => { if (alive) setLoading(false); });
    return () => { alive = false; };
  }, [selected, date]);

  return <section className={`space-y-4 rounded-xl border p-4 ${panel}`}>
    <div className="flex flex-wrap items-end gap-3">
      <label className="flex min-w-52 flex-col gap-1 text-xs font-semibold">{tr('Location')}
        <select value={index} onChange={event => setIndex(Number(event.target.value))} className={`rounded-lg border px-3 py-2 text-sm ${input}`}>
          {locations.map((item, i) => <option key={`${item.lat},${item.lng}`} value={i}>{item.name}</option>)}
        </select>
      </label>
      <label className="flex flex-col gap-1 text-xs font-semibold">{tr('Calculation date')}
        <LocalizedDateInput language={language} calendarTheme={isDarkMode ? 'dark' : 'light'} value={date} min="1940-02-01" max={sarajevoDate()}
          onValueChange={value => { if (value) setDate(value); }} className={`w-36 rounded-lg border px-3 py-2 text-sm ${input}`} />
      </label>
    </div>
    <p className="text-xs text-slate-500">{tr("Independent replay of the available local-noon weather observations, initialized with FFMC 85, DMC 6 and DC 15. This is not the saved COG value; its weather window and initial state can differ.")}</p>
    {loading ? <p role="status" className="py-6 text-sm">{tr("Loading calculation inputs…")}</p>
      : failed ? <p role="alert" className="py-6 text-sm text-red-500">{tr("Unable to load Canadian FWI calculations.")}</p>
      : result ? <>
        <div className="flex flex-wrap items-baseline gap-3"><strong className="text-xl">FWI {formatUiNumber(result.fwi)}</strong>
          <span className="text-xs text-slate-500">{result.observationCount} {tr("daily updates. FFMC → DMC → DC → ISI → BUI → FWI.")}</span>
        </div>
        <div className="overflow-x-auto rounded-lg border border-slate-500/30">
          <table aria-label={tr("Canadian inputs and intermediate values")} className="w-full whitespace-nowrap text-xs">
            <thead className={isDarkMode ? 'bg-slate-800 text-slate-200' : 'bg-slate-100 text-slate-700'}>
              <tr>{columns.map(column => <th key={column} scope="col" className="px-3 py-3 text-left font-semibold">{tr(column)}</th>)}</tr>
            </thead>
            <tbody>{result.steps.map(step => {
              const d = deriveFwi(step.ffmc, step.dmc, step.dc, step.windKmh);
              const values = [step.time, step.temperatureC, step.humidityPct, step.windKmh, step.rainMm, step.month,
                step.previousFfmc, step.previousDmc, step.previousDc, step.ffmc, step.dmc, step.dc, d.fineFuelMoisture,
                d.windFunction, d.fuelFunction, step.isi, step.bui, d.droughtFunction, d.initialSpread, step.fwi];
              return <tr key={step.time} className="border-t border-slate-500/20 hover:bg-slate-500/5">
                {values.map((value, i) => <td key={columns[i]} className="px-3 py-2 tabular-nums">{typeof value === 'number' ? formatUiNumber(value, i === 5 ? 0 : 3) : value}</td>)}
              </tr>;
            })}</tbody>
          </table>
        </div>
      </> : <p role="status" className="py-6 text-sm text-slate-500">{tr("No daily Canadian FWI observations are available for the selected location and date.")}</p>}
  </section>;
}

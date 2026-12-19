import { useEffect, useMemo, useState } from 'react';
import { LocalizedDateInput } from '../LocalizedDateInput';
import { Language } from '../../types';
import { formatUiNumber, useTr } from '../../lib/i18n/uiText';
import { calculateCanadianFwi, deriveFwi, type CanadianFwiResult } from '../../lib/fwi/canadianFwi';
import { fetchFwiWeather, inspectFwiWeather, FWI_SAMPLE_LOCATIONS, sarajevoDate, type FwiLocation, type FwiWeatherResponse } from '../../services/fwiCalculationService';

import { calculateSupplementary, inspectSupplementaryWeather } from '../../lib/fwi/supplementaryCalculations';
import type { SupplementaryIndexType } from '../../lib/fwi/supplementaryIndices';

const canadianColumns = ['Observation', 'Temperature (°C)', 'Humidity (%)', 'Wind (km/h)', 'Rain, previous 24 h (mm)',
  'Month', 'Previous FFMC', 'Previous DMC', 'Previous DC', 'Updated FFMC', 'Updated DMC', 'Updated DC',
  'Fine-fuel moisture m', 'Wind function fW', 'Fuel function fF', 'ISI', 'BUI', 'Drought function fD', 'B = 0.1 × ISI × fD', 'Point FWI'];

export type FwiStatisticsIndex = 'canadian' | 'bosnian' | SupplementaryIndexType;

type Cell = number | string | null;
type CalculationTable = { value: number; columns: string[]; rows: Cell[][]; observationCount?: number };

function canadianTable(result: CanadianFwiResult): CalculationTable {
  return {
    value: result.fwi, columns: canadianColumns, observationCount: result.observationCount,
    rows: result.steps.map(step => {
      const d = deriveFwi(step.ffmc, step.dmc, step.dc, step.windKmh);
      return [step.time, step.temperatureC, step.humidityPct, step.windKmh, step.rainMm, step.month,
        step.previousFfmc, step.previousDmc, step.previousDc, step.ffmc, step.dmc, step.dc, d.fineFuelMoisture,
        d.windFunction, d.fuelFunction, step.isi, step.bui, d.droughtFunction, d.initialSpread, step.fwi];
    }),
  };
}

function pointTable(index: Exclude<FwiStatisticsIndex, 'canadian'>, response: FwiWeatherResponse): CalculationTable | null {
  const [weather] = response.data;
  if (!weather) return null;

  if (index === 'bosnian') {
    const { bosnian, observationTime } = inspectFwiWeather(weather, response);
    return {
      value: bosnian.fwi,
      columns: ['Observation', 'Temperature (°C)', 'Humidity (%)', 'Wind (km/h)', 'Dry days (< 2 mm)',
        'ISI estimate', 'BUI estimate', 'Drought function fD', 'B = 0.1 × ISI × fD', 'Point FWI'],
      rows: [[observationTime, bosnian.temperatureC, bosnian.humidityPct, bosnian.windKmh, bosnian.dryDays,
        bosnian.isi, bosnian.bui, bosnian.droughtFunction, bosnian.initialSpread, bosnian.fwi]],
    };
  }

  const inputs = inspectSupplementaryWeather(weather, response.date, response.supplementary_settings);
  const values = calculateSupplementary(inputs);
  if (index === 'ANGSTROM') return values.angstrom == null ? null : {
    value: values.angstrom,
    columns: ['Observation', '13:00 temperature (°C)', '13:00 humidity (%)', 'Angström index'],
    rows: [[response.date + ' 13:00', inputs.temperature13C, inputs.humidity13Pct, values.angstrom]],
  };
  if (index === 'GFDI') return values.gfdi == null ? null : {
    value: values.gfdi,
    columns: ['Observation', 'Noon temperature (°C)', 'Noon humidity (%)', 'Noon wind (km/h)', 'Grass curing (%)', 'Grass fire index (GFDI)'],
    rows: [[response.date + ' 12:00', inputs.noonTemperatureC, inputs.noonHumidityPct, inputs.noonWindKmh, inputs.curingPct, values.gfdi]],
  };
  if (!values.kbdi) return null;
  return {
    value: values.kbdi.kbdi,
    columns: ['Observation date', 'Previous KBDI (mm)', 'Daily maximum temperature (°C)', 'Noon-to-noon rainfall (mm)',
      'Mean annual rainfall (mm)', 'Remaining interception allowance (mm)', 'Intercepted rain (mm)', 'Effective rain (mm)',
      'Deficit after rain (mm)', 'Drying increment (mm)', 'Next interception allowance (mm)', 'KBDI (mm)'],
    rows: [[response.date, inputs.previousKbdiMm, inputs.maximumTemperatureC, inputs.rain24hMm, inputs.annualRainfallMm,
      inputs.runoffRemainingMm, values.kbdi.interception, values.kbdi.effectiveRain, values.kbdi.afterRain,
      values.kbdi.drying, values.kbdi.runoffRemainingMm, values.kbdi.kbdi]],
  };
}

export default function FwiIndexStatistics({ calculation = 'canadian', language, isDarkMode, initialDate, location }: {
  calculation?: FwiStatisticsIndex;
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
  const [response, setResponse] = useState<FwiWeatherResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const selected = locations[index] ?? locations[0];
  const panel = isDarkMode ? 'border-slate-700 bg-slate-900' : 'border-slate-200 bg-white';
  const input = isDarkMode ? 'border-slate-700 bg-slate-950 text-slate-100' : 'border-slate-300 bg-white text-slate-900';

  useEffect(() => {
    let alive = true;
    setLoading(true);
    setFailed(false);
    setResponse(null);
    fetchFwiWeather([selected], date, true).then(data => { if (alive) setResponse(data); })
      .catch(() => { if (alive) setFailed(true); })
      .finally(() => { if (alive) setLoading(false); });
    return () => { alive = false; };
  }, [selected, date]);

  const canadian = calculation === 'canadian';
  const result = useMemo(() => {
    if (!response) return null;
    if (calculation !== 'canadian') {
      try { return pointTable(calculation, response); } catch { return null; }
    }
    const weather = response.data[0];
    const time = response.historical ? `${response.date}T12:00` : weather?.current?.time;
    const computed = weather && time ? calculateCanadianFwi(weather, time) : null;
    return computed ? canadianTable(computed) : null;
  }, [calculation, response]);
  const resultLabel = calculation === 'ANGSTROM' ? tr('Angström index') : calculation === 'GFDI' ? 'GFDI' : calculation === 'KBDI' ? tr('KBDI (mm)') : 'FWI';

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
    <p className="text-xs text-slate-500">{canadian
      ? tr("Independent replay of the available local-noon weather observations, initialized with FFMC 85, DMC 6 and DC 15. This is not the saved COG value; its weather window and initial state can differ.")
      : tr("Point calculation from weather inputs for the selected date and location. Results may differ from the saved raster.")}</p>
    {loading ? <p role="status" className="py-6 text-sm">{tr("Loading calculation inputs…")}</p>
      : failed ? <p role="alert" className="py-6 text-sm text-red-500">{canadian ? tr("Unable to load Canadian FWI calculations.") : tr("Unable to load index calculations.")}</p>
      : result ? <>
        <div className="flex flex-wrap items-baseline gap-3"><strong className="text-xl">{resultLabel} {formatUiNumber(result.value)}</strong>
          {result.observationCount != null && <span className="text-xs text-slate-500">{result.observationCount} {tr("daily updates. FFMC → DMC → DC → ISI → BUI → FWI.")}</span>}
        </div>
        <div className="overflow-x-auto rounded-lg border border-slate-500/30">
          <table aria-label={canadian ? tr("Canadian inputs and intermediate values") : tr("Index inputs and intermediate values")} className="w-full whitespace-nowrap text-xs">
            <thead className={isDarkMode ? 'bg-slate-800 text-slate-200' : 'bg-slate-100 text-slate-700'}>
              <tr>{result.columns.map(column => <th key={column} scope="col" className="px-3 py-3 text-left font-semibold">{tr(column)}</th>)}</tr>
            </thead>
            <tbody>{result.rows.map((values, row) => <tr key={row} className="border-t border-slate-500/20 hover:bg-slate-500/5">
              {values.map((value, i) => <td key={result.columns[i]} className="px-3 py-2 tabular-nums">{typeof value === 'string' ? value : formatUiNumber(value, result.columns[i] === 'Month' ? 0 : 3)}</td>)}
            </tr>)}</tbody>
          </table>
        </div>
      </> : <p role="status" className="py-6 text-sm">{canadian
        ? tr("No daily Canadian FWI observations are available for the selected location and date.")
        : tr("The selected location and date have incomplete inputs for this index.")}</p>}
  </section>;
}

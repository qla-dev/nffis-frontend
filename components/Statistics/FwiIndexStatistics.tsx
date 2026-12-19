import { useEffect, useMemo, useState } from 'react';
import { LocalizedDateInput } from '../LocalizedDateInput';
import { Language } from '../../types';
import { formatUiDate, formatUiNumber, useTr } from '../../lib/i18n/uiText';
import { calculateCanadianFwi, deriveFwi, type CanadianFwiResult } from '../../lib/fwi/canadianFwi';
import { fetchFwiWeather, inspectFwiWeather, FWI_SAMPLE_LOCATIONS, sarajevoDate, type FwiLocation, type FwiWeatherResponse } from '../../services/fwiCalculationService';

import { calculateSupplementary, inspectSupplementaryWeather } from '../../lib/fwi/supplementaryCalculations';
import type { SupplementaryIndexType } from '../../lib/fwi/supplementaryIndices';

const canadianColumns = ['Observation', 'Temperature (°C)', 'Humidity (%)', 'Wind (km/h)', 'Rain, previous 24 h (mm)',
  'Month', 'Previous FFMC', 'Previous DMC', 'Previous DC', 'Updated FFMC', 'Updated DMC', 'Updated DC',
  'Fine-fuel moisture m', 'Wind function fW', 'Fuel function fF', 'ISI', 'BUI', 'Drought function fD', 'B = 0.1 × ISI × fD', 'Point FWI'];

export type FwiStatisticsIndex = 'canadian' | 'bosnian' | SupplementaryIndexType;

type Cell = number | string | null;
type CalculationTable = { value: number; columns: string[]; rows: Cell[][] };

function canadianTable(result: CanadianFwiResult): CalculationTable {
  return {
    value: result.fwi, columns: canadianColumns,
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

const earliestDate = '1940-02-01';

function addDays(date: string, days: number) {
  const value = new Date(date + 'T00:00:00Z');
  value.setUTCDate(value.getUTCDate() + days);
  return value.toISOString().slice(0, 10);
}

function weatherForDay(response: FwiWeatherResponse, date: string): FwiWeatherResponse {
  if (!response.historical) return response;
  const from = addDays(date, -30);
  return { ...response, date, data: response.data.map(weather => {
    const { daily, hourly } = weather;
    const dailyStart = daily.time.findIndex(time => time >= from);
    const dailyEnd = daily.time.findIndex(time => time > date);
    const hourlyStart = hourly?.time?.findIndex(time => time >= from);
    const hourlyEnd = hourly?.time?.findIndex(time => time >= addDays(date, 1));
    const sliceHours = <T,>(items?: T[]) => items?.slice(hourlyStart, hourlyEnd === -1 ? undefined : hourlyEnd);
    return {
      daily: {
        time: daily.time.slice(dailyStart, dailyEnd === -1 ? undefined : dailyEnd),
        precipitation_sum: daily.precipitation_sum.slice(dailyStart, dailyEnd === -1 ? undefined : dailyEnd),
      },
      hourly: {
        time: sliceHours(hourly?.time),
        temperature_2m: sliceHours(hourly?.temperature_2m),
        relative_humidity_2m: sliceHours(hourly?.relative_humidity_2m),
        wind_speed_10m: sliceHours(hourly?.wind_speed_10m),
        precipitation: sliceHours(hourly?.precipitation),
      },
    };
  }) };
}

function calculateTable(calculation: FwiStatisticsIndex, response: FwiWeatherResponse) {
  try {
    if (calculation !== 'canadian') return pointTable(calculation, response);
    const weather = response.data[0];
    const time = response.historical ? `${response.date}T12:00` : weather?.current?.time;
    const computed = weather && time ? calculateCanadianFwi(weather, time) : null;
    return computed?.observationTime.slice(0, 10) === response.date ? canadianTable(computed) : null;
  } catch {
    return null;
  }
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
  const today = sarajevoDate();
  const [from, setFrom] = useState(initialDate || today);
  const [to, setTo] = useState(initialDate || today);
  const [range, setRange] = useState({ from, to });
  const [days, setDays] = useState<FwiWeatherResponse[]>([]);
  const [unavailable, setUnavailable] = useState(0);
  const rangeTooLong = !!from && !!to && to >= addDays(from, 366);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const selected = locations[index] ?? locations[0];
  const panel = isDarkMode ? 'border-slate-700 bg-slate-900' : 'border-slate-200 bg-white';
  const input = isDarkMode ? 'border-slate-700 bg-slate-950 text-slate-100' : 'border-slate-300 bg-white text-slate-900';

  useEffect(() => {
    let alive = true;
    setLoading(true);
    setFailed(false);
    setDays([]);
    setUnavailable(0);

    async function loadRange() {
      const weather: FwiWeatherResponse[] = [];
      let missing = 0;
      for (let start = range.from; alive && start <= range.to;) {
        const historicalEnd = addDays(today, -1);
        const chunkEnd = addDays(start, 89);
        const end = start === today ? today : [range.to, historicalEnd, chunkEnd].sort()[0];
        try {
          const response = start === end
            ? await fetchFwiWeather([selected], end, true)
            : await fetchFwiWeather([selected], end, true, false, start);
          for (let day = start; day <= end; day = addDays(day, 1)) {
            weather.push(start === end ? response : weatherForDay(response, day));
          }
        } catch {
          for (let day = start; day <= end; day = addDays(day, 1)) missing++;
        }
        start = addDays(end, 1);
      }
      if (alive) {
        setDays(weather);
        setUnavailable(missing);
        setFailed(weather.length === 0 && missing > 0);
        setLoading(false);
      }
    }

    void loadRange();
    return () => { alive = false; };
  }, [selected, range, today]);

  const canadian = calculation === 'canadian';
  const singleDay = range.from === range.to;
  const { result, missingDays, summary } = useMemo(() => {
    const available = days.flatMap(day => {
      const table = calculateTable(calculation, day);
      return table ? [{ date: day.date, table }] : [];
    });
    const latest = available.at(-1)?.table;
    const result = !latest || singleDay ? latest : {
      ...latest,
      rows: available.flatMap(({ table }) => table.rows.slice(-1)),
    };
    let summary = null;
    if (canadian && available.length > 0) {
      const maximum = available.reduce((max, day) => day.table.value >= max.table.value ? day : max);
      const average = available.reduce((total, day) => total + day.table.value, 0) / available.length;
      summary = { maximum, average };
    }
    return { result, summary, missingDays: unavailable + days.length - available.length };
  }, [calculation, canadian, days, singleDay, unavailable]);
  const resultLabel = calculation === 'ANGSTROM' ? tr('Angström index') : calculation === 'GFDI' ? 'GFDI' : calculation === 'KBDI' ? tr('KBDI (mm)') : 'FWI';

  return <section className={`space-y-4 rounded-xl border p-4 ${panel}`}>
    <form className="flex flex-wrap items-end gap-3" onSubmit={event => {
      event.preventDefault();
      if (from && to && from <= to && !rangeTooLong) setRange({ from, to });
    }}>
      <label className="flex min-w-52 flex-col gap-1 text-xs font-semibold">{tr('Location')}
        <select value={index} onChange={event => setIndex(Number(event.target.value))} className={`rounded-lg border px-3 py-2 text-sm ${input}`}>
          {locations.map((item, i) => <option key={`${item.lat},${item.lng}`} value={i}>{item.name}</option>)}
        </select>
      </label>
      <label className="flex flex-col gap-1 text-xs font-semibold">{tr('Date from')}
        <LocalizedDateInput language={language} calendarTheme={isDarkMode ? 'dark' : 'light'} value={from} min={earliestDate} max={to || today}
          onValueChange={setFrom} className={`w-36 rounded-lg border px-3 py-2 text-sm ${input}`} />
      </label>
      <label className="flex flex-col gap-1 text-xs font-semibold">{tr('Date to')}
        <LocalizedDateInput language={language} calendarTheme={isDarkMode ? 'dark' : 'light'} value={to} min={from || earliestDate} max={today}
          onValueChange={setTo} className={`w-36 rounded-lg border px-3 py-2 text-sm ${input}`} />
      </label>
      <button type="submit" disabled={!from || !to || from > to || rangeTooLong}
        className="rounded-lg bg-blue-600 px-3 py-2 text-sm font-semibold text-white disabled:opacity-50">
        {tr('Apply filters')}
      </button>
    </form>
    {rangeTooLong && <p role="alert" className="text-sm text-red-500">{tr('Select a range of up to 366 days.')}</p>}
    {!canadian && <p className="text-xs text-slate-500">{tr("Point calculation from weather inputs for the selected date range and location. Results may differ from the saved raster.")}</p>}
    {loading ? <p role="status" className="py-6 text-sm">{tr("Loading calculation inputs…")}</p>
      : failed ? <p role="alert" className="py-6 text-sm text-red-500">{canadian ? tr("Unable to load Canadian FWI calculations.") : tr("Unable to load index calculations.")}</p>
      : result ? <>
        {summary ? <dl className="flex flex-wrap gap-x-8 gap-y-3 tabular-nums">
          <div>
            <dt className="text-xs font-semibold">{tr('Latest FWI')}</dt>
            <dd className="text-xl font-bold">{formatUiNumber(result.value)}</dd>
          </div>
          <div>
            <dt className="text-xs font-semibold">{tr('Maximum FWI')}</dt>
            <dd className="flex flex-wrap items-baseline gap-x-2">
              <strong className="text-xl">{formatUiNumber(summary.maximum.table.value)}</strong>
              <time className="text-sm" dateTime={summary.maximum.date}>
                {formatUiDate(new Date(summary.maximum.date + 'T00:00:00Z'), language, { timeZone: 'UTC' })}
              </time>
            </dd>
          </div>
          <div>
            <dt className="text-xs font-semibold">{tr('Average FWI')}</dt>
            <dd className="text-xl font-bold">{formatUiNumber(summary.average)}</dd>
          </div>
        </dl> : <strong className="text-xl">{!singleDay && tr("Latest available value") + " · "}{resultLabel} {formatUiNumber(result.value)}</strong>}
        {missingDays > 0 && <p role="status" className="text-sm">{tr('Some days in the selected range have no results.')}</p>}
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
        ? tr("No daily Canadian FWI observations are available for the selected location and date range.")
        : tr("No index results are available for the selected location and date range.")}</p>}
  </section>;
}

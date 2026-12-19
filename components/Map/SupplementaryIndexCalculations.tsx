import {tr, useTr, formatUiNumber } from '../../lib/i18n/uiText';
import { useId, useState, type ReactNode } from 'react';
import { Info } from 'lucide-react';
import { calculateSupplementary, type SupplementaryInputs } from '../../lib/fwi/supplementaryCalculations';
import { classifyIndexValue } from '../../lib/fwi/supplementaryIndices';

const fields = [
  ['temperature13C', '13:00 temperature (°C)', undefined, undefined],
  ['humidity13Pct', '13:00 humidity (%)', 0, 100],
  ['noonTemperatureC', 'Noon temperature (°C)', undefined, undefined],
  ['noonHumidityPct', 'Noon humidity (%)', 0, 100],
  ['noonWindKmh', 'Noon wind (km/h)', 0, undefined],
  ['rain24hMm', 'Noon-to-noon rainfall (mm)', 0, undefined],
  ['maximumTemperatureC', 'Daily maximum temperature (°C)', undefined, undefined],
  ['curingPct', 'Grass curing (%)', 0, 100],
  ['previousKbdiMm', 'Previous KBDI (mm)', 0, 203.2],
  ['runoffRemainingMm', 'Remaining interception allowance (mm)', 0, 5.08],
  ['annualRainfallMm', 'Mean annual rainfall (mm)', 0, undefined],
] as const;
type Field = typeof fields[number][0];
const format = formatUiNumber;

function FormulaInfo({ label, children }: { label: string; children: ReactNode }) {
  const id = useId();
  const [open, setOpen] = useState(false);

  return <div>
    <button type="button" aria-expanded={open} aria-controls={id} onClick={() => setOpen(value => !value)}
      className="inline-flex min-h-8 items-center gap-2 rounded-md px-2 py-1 text-left font-semibold text-emerald-200 hover:bg-emerald-400/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-300">
      <Info size={15} className="shrink-0" aria-hidden="true" />
      {label}
    </button>
    <div id={id} hidden={!open} className="px-2">{children}</div>
  </div>;
}
export function SupplementaryIndexSummary({ inputs }: { inputs: SupplementaryInputs }) {
  const tr = useTr();
  const result = calculateSupplementary(inputs);
  return <table aria-label={tr("Daily supplementary index results")} className="w-full text-xs [&_td]:py-2 [&_td:last-child]:text-right">
    <tbody>{([
      ['Angström', 'ANGSTROM', result.angstrom, ''], ['GFDI', 'GFDI', result.gfdi, ''], ['KBDI', 'KBDI', result.kbdi?.kbdi ?? null, ' mm'],
    ] as const).map(([name, type, value, unit]) => <tr key={type}><td>{name}</td><td>{format(value)}{unit}{value != null && <span className="ml-2 text-slate-400">{tr(classifyIndexValue(type, value).label.en)}</span>}</td></tr>)}</tbody>
  </table>;
}
export function SupplementaryIndexCalculations({ inputs, date }: { inputs: SupplementaryInputs; date: string }) {
  const tr = useTr();
  const id = useId();
  const initial = Object.fromEntries(fields.map(([key]) => [key, inputs[key] == null ? '' : String(inputs[key])])) as Record<Field, string>;
  const [values, setValues] = useState(initial);
  const parsed = { replayedDays: inputs.replayedDays } as SupplementaryInputs;
  fields.forEach(([key, , min, max]) => {
    const value = Number(values[key]);
    parsed[key] = values[key].trim() !== '' && Number.isFinite(value) && (min == null || value >= min) && (max == null || value <= max) ? value : null;
  });
  const result = calculateSupplementary(parsed);
  const changed = fields.some(([key]) => values[key] !== initial[key]);
  return <section aria-label={tr("Supplementary index formula comparison")} className="mt-5 rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-4">
    <h3 className="text-sm font-bold text-emerald-200">{tr("Angström, GFDI and KBDI calculations")}</h3>
    <p className="mt-2 text-xs text-slate-400">{date}{tr(" · Europe/Sarajevo · ")}{changed ? tr("Custom scenario") : tr("Loaded daily weather")}{tr(". Angström uses 13:00; GFDI uses noon; KBDI uses the daily maximum and complete noon-to-noon rainfall. These daily inputs differ from the current-hour FWI scenario above.")}</p>
    <div className="mt-3 grid grid-cols-2 gap-3">
      {fields.map(([key, label, min, max]) => (
        <label key={key} htmlFor={`${id}-${key}`} className="flex min-w-0 flex-col gap-1 text-[11px]">
          <span>{tr(label)}</span>
          <input
            id={`${id}-${key}`}
            aria-label={tr("Supplementary {0}", [tr(label)])}
            type="number"
            step="any"
            min={min}
            max={max}
            value={values[key]}
            onChange={event => setValues(current => ({ ...current, [key]: event.target.value }))}
            className="mt-auto w-full min-w-0 rounded border border-slate-600 bg-slate-900 p-2 text-white"
          />
        </label>
      ))}
    </div>
    <button type="button" onClick={() => setValues(initial)} className="mt-3 rounded border border-slate-600 px-3 py-1.5 text-xs">{tr("Reset supplementary inputs")}</button>
    <p className="mt-3 text-xs text-amber-200">{tr("Grass curing and annual rainfall are configured assumptions. Previous KBDI replays ")}{inputs.replayedDays}{tr(" available days from the configured initial state. This independent point calculation can differ from the saved grid's longer warm-up. Missing inputs remain blank.")}</p>
    <SupplementaryIndexSummary inputs={parsed} />
    <div className="mt-3 space-y-3 text-xs">
      <FormulaInfo label={tr("Angström formula and terms")}><p className="mt-2 font-mono">{tr("I = RH₁₃/20 + (27 − T₁₃)/10")}</p><p>{tr("Humidity term: ")}{format(parsed.humidity13Pct == null ? null : parsed.humidity13Pct / 20)}{tr("; temperature term: ")}{format(parsed.temperature13C == null ? null : (27 - parsed.temperature13C) / 10)}{tr(". Lower values mean greater danger.")}</p></FormulaInfo>
      <FormulaInfo label={tr("GFDI formula and assumptions")}><p className="mt-2 break-words font-mono">{tr("F = 2 × exp(−23.6 + 5.01 ln C + 0.0281 T − 0.226 √RH + 0.633 √V)")}</p><p>{tr("T in °C, RH and curing C in %, wind V in km/h. C = 0 produces zero. This is McArthur Mark 3, not a measured grass moisture value.")}</p></FormulaInfo>
      <FormulaInfo label={tr("KBDI water balance and drying")}><p className="mt-2 font-mono">{tr("Q = max(0, previous KBDI − effective rain)")}</p><p className="mt-2 break-words font-mono">{tr("D = (203.2 − Q) × max(0, 0.968 exp(0.0875 Tmax + 1.5552) − 8.30) / (1 + 10.88 exp(−0.001736 R)) × 0.001")}</p><p className="mt-2">{tr("Today = clamp(Q + D, 0, 203.2) mm. R is mean annual rainfall in mm. The first 5.08 mm of each rain spell is intercepted; unused allowance carries into consecutive wet days and resets after a dry day.")}</p><table aria-label={tr("KBDI calculation steps")} className="mt-2 w-full [&_td]:py-1 [&_td:last-child]:text-right"><tbody>{[
        ['Intercepted rain (mm)', result.kbdi?.interception], ['Effective rain (mm)', result.kbdi?.effectiveRain], ['Deficit after rain (mm)', result.kbdi?.afterRain], ['Drying increment (mm)', result.kbdi?.drying], ['Next interception allowance (mm)', result.kbdi?.runoffRemainingMm],
      ].map(([label, value]) => <tr key={label as string}><td>{tr(label)}</td><td>{format(value as number | undefined)}</td></tr>)}</tbody></table></FormulaInfo>
    </div>
  </section>;
}

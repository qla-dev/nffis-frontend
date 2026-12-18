import { formatUiDate, formatUiNumber, useTr, translationCatalogue } from '../lib/i18n/uiText';
import React, { useEffect, useId, useRef, useState } from 'react';
import { UploadCloud } from 'lucide-react';
import { inspectAwsFile, uploadAwsFile, type AwsUploadPreview } from '../services/awsUploadService';
import { apiRequest } from '../services/api';
import { LocalizedDateInput } from './LocalizedDateInput';

export function AwsUploadPanel({ isDarkMode }: { isDarkMode: boolean }) {
  const tr = useTr();
  const input = useRef<HTMLInputElement>(null);
  const inputId = useId();
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<AwsUploadPreview | null>(null);
  const [error, setError] = useState('');
  const [result, setResult] = useState<{ filename: string; id: number } | null>(null);
  const [section, setSection] = useState<'upload' | 'history'>('upload');
  const [busy, setBusy] = useState(false);
  const [dragging, setDragging] = useState(false);

  async function selectFile(candidate?: File) {
    setFile(null); setPreview(null); setError(''); setResult(null);
    if (!candidate) return;
    try { setPreview(await inspectAwsFile(candidate)); setFile(candidate); }
    catch (reason) {
      const message = reason instanceof Error ? reason.message : '';
      setError(translationCatalogue[message] ? message : 'Unable to inspect the AWS file. Check the file format and try again.');
    }
  }

  async function submit() {
    if (!file || !preview || busy) return;
    setBusy(true); setError('');
    try {
      const response = await uploadAwsFile(file);
      setResult({ filename: file.name, id: response.history_id });
      setFile(null); setPreview(null);
      if (input.current) input.current.value = '';
    } catch { setError('AWS upload failed. Please try again.'); }
    finally { setBusy(false); }
  }

  return <div>
    <div className="mb-4 flex gap-2">
      <button type="button" aria-pressed={section === 'upload'} onClick={() => setSection('upload')} className="rounded-lg border border-slate-500/40 px-4 py-2 aria-pressed:bg-blue-600 aria-pressed:text-white">{tr('Upload AWS data')}</button>
      <button type="button" aria-pressed={section === 'history'} onClick={() => setSection('history')} className="rounded-lg border border-slate-500/40 px-4 py-2 aria-pressed:bg-blue-600 aria-pressed:text-white">{tr('Daily AWS station readings')}</button>
    </div>
    {section === 'history' && <AwsStationReadings isDarkMode={isDarkMode} />}
    <section hidden={section !== 'upload'} className={`w-full rounded-xl border p-6 ${isDarkMode ? 'border-slate-700 bg-slate-900' : 'border-slate-200 bg-white'}`}>
      <p className="mb-4 text-sm text-slate-400">{tr("Upload station JSON, CSV or DAT. Each file is kept in AWS history; the map reads the newest upload.")}</p>
      <label htmlFor={inputId} tabIndex={0} onKeyDown={(event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); input.current?.click(); } }} onDragEnter={(event) => { event.preventDefault(); setDragging(true); }} onDragLeave={(event) => { event.preventDefault(); setDragging(false); }} onDragOver={(event) => event.preventDefault()} onDrop={(event) => { event.preventDefault(); setDragging(false); void selectFile(event.dataTransfer.files[0]); }} className={`block cursor-pointer rounded-xl border-2 border-dashed p-8 text-center transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-400 ${dragging ? 'border-blue-400 bg-blue-500/10' : 'border-slate-600 hover:border-blue-400 hover:bg-slate-800/50'}`}>
        <UploadCloud className="mx-auto mb-2 text-blue-400" size={32} />
        <p className="text-sm">{tr("Drop a JSON, CSV or DAT file here, or click to browse")}</p>
        <input id={inputId} ref={input} type="file" accept=".json,.csv,.dat,application/json,text/csv" className="sr-only" aria-label={tr("AWS JSON, CSV or DAT file")} onChange={(event) => void selectFile(event.target.files?.[0])} />
      </label>
      <p className="mt-3 text-xs text-slate-400">{tr("For FHMZ CSV, the station column identifies each station. For date/time sensor CSV and DAT, the filename identifies the station. Your account is recorded as the uploader; units remain unclassified.")}</p>
      {preview && <div className="mt-4 text-sm"><p className="font-semibold">{file?.name} · {preview.total}{tr(" entries")}</p><p className="text-slate-400">{preview.groups.map((group) => `${group.name}: ${group.count}`).join(' · ')}</p></div>}
      {error && <p role="alert" className="mt-4 text-sm text-red-300">{tr(error)}</p>}
      {result && <p role="status" className="mt-4 text-sm text-emerald-600 dark:text-emerald-300">{tr('Archived {0} as AWS file #{1}.', [result.filename, result.id])}</p>}
      <button type="button" disabled={!preview || busy} onClick={() => void submit()} className="mt-6 w-full rounded-lg bg-blue-600 px-4 py-3 text-sm font-bold text-white disabled:cursor-not-allowed disabled:opacity-50">{busy ? tr("Uploading…") : tr("Archive and display latest")}</button>
    </section>
  </div>;
}

interface AwsStation {
  station_key: string;
  source: 'fbih' | 'rs' | 'raw';
  station_type: string;
}

interface AwsReadings {
  date: string;
  previous_date: string | null;
  next_date: string | null;
  data: Array<{ time: string; values: Record<string, number | string | null> }>;
}

const sensorLabels: Record<string, string> = {
  tempC: 'Temperature (°C)', temperature: 'Temperature',
  humidityPct: 'Humidity (%)', humidity: 'Humidity',
  precipMm: 'Precipitation (mm)', precipitation: 'Precipitation',
  pressureHpa: 'Pressure (hPa)', windSpeedMs: 'Wind speed (m/s)', windDir: 'Wind direction',
  wind_speed: 'Wind speed',
};

function AwsStationReadings({ isDarkMode }: { isDarkMode: boolean }) {
  const tr = useTr();
  const dateId = useId();
  const [stations, setStations] = useState<AwsStation[] | null>(null);
  const [stationIndex, setStationIndex] = useState(0);
  const [date, setDate] = useState('');
  const [readings, setReadings] = useState<AwsReadings | null>(null);
  const [stationsFailed, setStationsFailed] = useState(false);
  const [readingsFailed, setReadingsFailed] = useState(false);
  const station = stations?.[stationIndex];

  useEffect(() => {
    const controller = new AbortController();
    void apiRequest<{ data: AwsStation[] }>('/aws/station-readings', { signal: controller.signal })
      .then(response => { if (!controller.signal.aborted) setStations(response.data); })
      .catch(() => { if (!controller.signal.aborted) setStationsFailed(true); });
    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (!station) return;
    const controller = new AbortController();
    const params = new URLSearchParams({ station: station.station_key, source: station.source, type: station.station_type });
    if (date) params.set('date', date);
    void apiRequest<AwsReadings>(`/aws/station-readings?${params}`, { signal: controller.signal })
      .then(response => { if (!controller.signal.aborted) setReadings(response); })
      .catch(() => { if (!controller.signal.aborted) setReadingsFailed(true); });
    return () => controller.abort();
  }, [station, date]);

  function selectDate(value: string) {
    if (!value || value === date) return;
    setReadings(null);
    setReadingsFailed(false);
    setDate(value);
  }

  const availableSensors = new Set(readings?.data.flatMap(row => Object.keys(row.values)));
  const columns = [...Object.keys(sensorLabels).filter(key => availableSensors.delete(key)), ...availableSensors];
  const controlTheme = isDarkMode ? 'bg-slate-900 text-white' : 'bg-white text-slate-950';
  const controlClass = `h-10 rounded-lg border border-slate-500/40 px-3 text-sm ${controlTheme}`;
  return <section className="space-y-4 rounded-xl border border-slate-500/30 p-4">
    {stationsFailed ? <p role="alert">{tr('Unable to load AWS station readings.')}</p> : !stations ? <p role="status">{tr('Loading...')}</p> : !station ? <p>{tr('No AWS stations with saved readings.')}</p> : <>
      <div className="flex flex-wrap items-end gap-3">
        <label className="grid gap-1 font-semibold">
          {tr('AWS station')}
          <select value={stationIndex} className={controlClass}
            style={{ colorScheme: isDarkMode ? 'dark' : 'light' }} onChange={event => {
            setStationIndex(Number(event.target.value));
            setDate('');
            setReadings(null);
            setReadingsFailed(false);
          }}>
            {stations.map(({ station_key, source, station_type }, index) =>
              <option key={index} value={index}>{station_key}{stations.some((other, otherIndex) => otherIndex !== index && other.station_key === station_key) ? ` (${source === 'raw' ? tr('Sensor data') : source === 'fbih' ? 'FBiH' : 'RS'}${source === 'raw' ? '' : ` / ${tr(station_type)}`})` : ''}</option>
            )}
          </select>
        </label>
        <div className="grid gap-1">
          <label htmlFor={dateId} className="font-semibold">{tr('Observation date')}</label>
          <LocalizedDateInput id={dateId} value={date || readings?.date || ''} onValueChange={selectDate} className={`w-36 ${controlClass}`} />
        </div>
        <button type="button" className={`${controlClass} disabled:opacity-50`} disabled={!readings?.previous_date} onClick={() => selectDate(readings?.previous_date ?? '')}>{tr('Previous day with readings')}</button>
        <button type="button" className={`${controlClass} disabled:opacity-50`} disabled={!readings?.next_date} onClick={() => selectDate(readings?.next_date ?? '')}>{tr('Next day with readings')}</button>
      </div>
      {readingsFailed ? <p role="alert">{tr('Unable to load AWS station readings.')}</p> : !readings ? <p role="status">{tr('Loading...')}</p> : readings.data.length === 0 ? <p>{tr('No station readings for this date.')}</p> :
        <div className="nffis-table-card">
          <table className="w-full text-left text-sm">
            <thead><tr><th scope="col" className="p-2">{tr('Observation time')}</th>{columns.map(key => <th scope="col" key={key} className="p-2">{tr(sensorLabels[key] ?? key)}</th>)}</tr></thead>
            <tbody>{readings.data.map(({ time, values }) => <tr key={time} className="border-t border-slate-500/20">
              <td className="p-2"><time dateTime={time}>{formatUiDate(new Date(station.source === 'raw' ? `${time}Z` : time), undefined, {
                timeZone: station.source === 'raw' ? 'UTC' : 'Europe/Sarajevo', hour: '2-digit', minute: '2-digit', second: '2-digit',
              })}</time></td>
              {columns.map(key => <td key={key} className="p-2">{typeof values[key] === 'number' ? formatUiNumber(values[key]) : values[key] ?? '—'}</td>)}
            </tr>)}</tbody>
          </table>
        </div>}
    </>}
  </section>;
}

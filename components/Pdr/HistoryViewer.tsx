import { PdrLoader } from './PdrLoader';
import { LocalizedDateInput } from '../LocalizedDateInput';
import {tr, useTr, localeFor } from '../../lib/i18n/uiText';
import React, { useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Loader2, Pause, Play } from 'lucide-react';
import { CircleMarker, MapContainer, TileLayer, Tooltip } from 'react-leaflet';
import { Language } from '../../types';
import { fetchHotspotsForDate, fetchTimeSeriesCatalogue, timeSeriesRasterUrl, type TimeSeriesLayer, type VegetationRefresh } from '../../services/timeSeriesService';
import { CogRasterLayer, FWI_COG_STYLE, preloadCogRaster, supplementaryIndexCogStyle, type CogRasterStyle } from '../Map/layers/Rasters/CogRasterLayer';
import type { SupplementaryIndexType } from '../../lib/fwi/supplementaryIndices';
import { bilingual, formatHistoryDate, formatNumber, pdrText } from '../../lib/pdr/i18n';
import { ErrorBox, errorText } from './PdrReportPage';
import { historyText } from '../../lib/pdr/historyText';
import { HistoryMapLegend } from './HistoryMapLegend';
import { VegetationComparison } from './VegetationComparison';

const BIH_BOUNDS: [[number, number], [number, number]] = [[42.55, 15.72], [45.28, 19.62]];

function rasterStyle(layer: TimeSeriesLayer): CogRasterStyle {
  // Model FWI and the station-interpolated FWI_AWS share the EFFIS scale.
  if (['fwi', 'fwi_aws', 'fwi_aws_mix'].includes(layer.key)) return FWI_COG_STYLE;
  if (layer.group === 'fire_danger') return supplementaryIndexCogStyle(layer.key.toUpperCase() as SupplementaryIndexType);
  return { scale: (layer.scale || 'dryness') as CogRasterStyle['scale'], min: layer.min ?? 0, max: layer.max ?? 1 };
}

/** Calendar/timeline inspection of historized rasters and hotspot detections (FC_PDR11, acceptance PDR5). */
export function HistoryViewer({ language, isDarkMode, onFwiTimelineSelect }: { language: Language; isDarkMode: boolean; onFwiTimelineSelect?: (date: string) => void }) {
  const tr = useTr();
  const t = pdrText(language);
  const text = historyText(language);
  const [environment, setEnvironment] = useState('');
  const [vegetationRefresh, setVegetationRefresh] = useState<VegetationRefresh | null>(null);
  const [layers, setLayers] = useState<TimeSeriesLayer[] | null>(null);
  const [layerKey, setLayerKey] = useState('');
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [hotspots, setHotspots] = useState<GeoJSON.FeatureCollection<GeoJSON.Point, { id: number; sensor: string | null; source: string; detected_at: string; frp: number | null; confidence: number | null }> | null>(null);
  const [error, setError] = useState('');
  const [rasterError, setRasterError] = useState<string | null>(null);
  const [rasterLoading, setRasterLoading] = useState(false);
  const panel = isDarkMode ? 'border-slate-800 bg-slate-900' : 'border-slate-200 bg-white';

  useEffect(() => {
    const controller = new AbortController();
    fetchTimeSeriesCatalogue(1095, controller.signal).then(response => {
      setLayers(response.data);
      setEnvironment(response.meta.environment || '');
      setVegetationRefresh(response.meta.vegetation_refresh || null);
      const first = response.data.find(layer => layer.dates.length > 0) || response.data[0];
      if (first) { setLayerKey(first.key); setIndex(Math.max(0, first.dates.length - 1)); }
    }).catch(reason => { if (reason.name !== 'AbortError') setError(errorText(reason)); });
    return () => controller.abort();
  }, []);

  const layer = useMemo(() => layers?.find(item => item.key === layerKey) || null, [layers, layerKey]);
  const entry = layer?.dates[index] || null;

  useEffect(() => {
    if (!playing || layer?.type !== 'raster' || layer.dates.length < 2) return;
    const next = layer.dates[(index + 1) % layer.dates.length];
    const url = timeSeriesRasterUrl(layer, next);
    if (url) preloadCogRaster(url);
  }, [playing, layer, index]);

  useEffect(() => {
    setHotspots(null);
    setRasterError(null);
    if (!layer || layer.type !== 'points' || !entry) return;
    const controller = new AbortController();
    fetchHotspotsForDate(entry.date, controller.signal).then(setHotspots).catch(reason => { if (reason.name !== 'AbortError') setError(errorText(reason)); });
    return () => controller.abort();
  }, [layer?.key, entry?.date]);

  useEffect(() => {
    if (!playing || !layer || rasterLoading) return;
    const timer = window.setInterval(() => setIndex(current => (current + 1) % Math.max(1, layer.dates.length)), 1500);
    return () => window.clearInterval(timer);
  }, [playing, layer, rasterLoading]);

  if (!layers) return error ? <ErrorBox message={error} /> : <PdrLoader />;
  const rasterUrl = layer && entry ? timeSeriesRasterUrl(layer, entry) : null;
  const groups: TimeSeriesLayer['group'][] = ['fire_danger', 'vegetation', 'detections'];
  const formatDate = (date: string) => formatHistoryDate(new Date(`${date}T00:00:00`), language);
  const period = entry?.acquisition_date_range?.map(formatDate);
  const selectDate = (date: string) => {
    const found = layer?.dates.findIndex(item => item.date === date) ?? -1;
    if (found < 0) {
      setError(text.unavailableDate);
      return;
    }
    setPlaying(false);
    setIndex(found);
    setError('');
  };
  const refreshTime = vegetationRefresh && new Date(vegetationRefresh.finished_at || vegetationRefresh.started_at);
  const summaryTitle = layer?.group === 'vegetation' && period
    ? text.compositeTitle.replace('{layer}', bilingual(layer.label, language)).replace('{start}', period[0]).replace('{end}', period[1])
    : entry?.title || '';

  return (
    <div className="space-y-4" data-testid="pdr-history">
      <p className="text-sm text-slate-500">{t.historyHelp}</p>
      {environment && <p className="text-xs text-slate-500">{text.environment}: <strong>{environment}</strong>{environment === 'pdrdev' && <> · {text.development}</>}</p>}
      <p className="text-xs text-slate-500">{text.demo}</p>
      {error && <ErrorBox message={error} />}
      {rasterError && <ErrorBox message={rasterError === 'auth_required' ? text.auth : rasterError === 'forbidden' ? text.forbidden : rasterError === 'missing_raster' ? text.notFound : text.failed} />}
      <div className="grid gap-4 lg:grid-cols-[260px_1fr]">
        <aside className={`space-y-3 rounded-xl border p-3 ${panel}`}>
          {groups.map(group => {
            const items = layers.filter(item => item.group === group);
            if (!items.length) return null;
            return (
              <div key={group}>
                <div className="mb-1 text-[11px] font-black uppercase tracking-wider text-slate-500">{t.historyGroups[group]}</div>
                {items.map(item => (
                  <button key={item.key} type="button" onClick={() => { setPlaying(false); setError(''); setLayerKey(item.key); setIndex(Math.max(0, item.dates.length - 1)); }}
                    className={`mb-1 flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2 text-left text-sm ${item.key === layerKey ? 'bg-blue-600 text-white' : "hover:bg-slate-500/10"}`} aria-pressed={item.key === layerKey}>
                    <span className="min-w-0 flex-1">{bilingual(item.label, language)}</span>
                    <span className="ml-auto shrink-0 text-right text-[11px] tabular-nums opacity-80"
                      title={item.dates.length ? `${item.dates.length} ${text.dates}` : text.noArchive}>
                      {item.dates.length}
                    </span>
                  </button>
                ))}
              </div>
            );
          })}
        </aside>

        <div className="min-w-0 space-y-3">
          {layer && layer.dates.length > 0 && entry ? (
            <div className={`grid grid-cols-[auto_auto_auto_minmax(0,1fr)] items-center gap-3 rounded-xl border p-3 lg:grid-cols-[auto_auto_auto_9rem_minmax(5rem,1fr)_minmax(0,auto)] ${panel}`}>
              <button type="button" aria-label={t.previous} onClick={() => { setError(''); setIndex(current => Math.max(0, current - 1)); }} disabled={index === 0} className="rounded-lg bg-slate-500/10 p-2 disabled:opacity-40"><ChevronLeft size={16} /></button>
              <button type="button" aria-label={playing ? tr("Pause") : tr("Play")} onClick={() => setPlaying(value => !value)} className="rounded-lg bg-blue-600 p-2 text-white">{playing ? <Pause size={16} /> : <Play size={16} />}</button>
              <button type="button" aria-label={t.next} onClick={() => { setError(''); setIndex(current => Math.min(layer.dates.length - 1, current + 1)); }} disabled={index >= layer.dates.length - 1} className="rounded-lg bg-slate-500/10 p-2 disabled:opacity-40"><ChevronRight size={16} /></button>
              {language === Language.BS ? (
                <select aria-label={t.historyDate} value={entry.date} onChange={event => selectDate(event.target.value)} className="pdr-input w-auto min-w-0">
                  {layer.dates.map(({ date }) => <option key={date} value={date}>{formatDate(date)}</option>)}
                </select>
              ) : (
                <LocalizedDateInput language={language} type="date" aria-label={t.historyDate} value={entry.date} min={layer.dates[0].date} max={layer.dates[layer.dates.length - 1].date}
                  onValueChange={value => { if (value) selectDate(value); }} className="pdr-input w-36 min-w-0" />
              )}
              <input type="range" aria-label={t.historyTimeline} min={0} max={layer.dates.length - 1} value={index} onChange={event => {
                setPlaying(false);
                setError('');
                const next = Number(event.target.value);
                setIndex(next);
                const selected = layer.dates[next];
                if (layer.group === 'fire_danger' && selected) onFwiTimelineSelect?.(selected.date);
              }} className="col-span-4 min-w-0 w-full lg:col-span-1" />
              <span className="col-span-4 min-w-0 truncate text-sm font-bold tabular-nums lg:col-span-1" title={summaryTitle || undefined} data-testid="history-summary">
                {layer.type === 'points'
                  ? `${formatNumber(hotspots?.features.length ?? entry.count ?? 0, 0, language)} ${t.historyDetections}`
                  : entry.mean !== undefined && entry.mean !== null ? `${t.historyMean}: ${formatNumber(entry.mean, 1, language)}` : summaryTitle}
              </span>
            </div>
          ) : <div role="status" className={`rounded-xl border border-dashed p-4 text-sm text-slate-500 ${panel}`}>{layer?.availability === 'missing_artifacts' ? text.missing : (layer?.key === 'fwi_aws' || layer?.key === 'fwi_aws_mix') ? text.stations : layer?.group === 'vegetation' ? text.vegetation : layer?.group === 'fire_danger' ? text.model : text.unavailable}</div>}
          {layer?.group !== 'vegetation' && entry?.source && <p className="text-xs text-slate-500">{text.source}: {tr(entry.source)}{entry.product_kind && entry.product_kind !== 'aws_model_hybrid' && <> · {entry.product_kind === 'historical_reanalysis' ? text.reanalysis : text.forecast}</>}</p>}

          {layer?.key === 'fwi_aws_mix' && entry?.grid_coverage != null && (
            <p className="text-xs text-slate-500">
              {tr('Grid coverage: {0}%', [formatNumber(entry.grid_coverage * 100, 1, language)])}
            </p>
          )}
          <div aria-busy={rasterLoading} className="relative overflow-hidden rounded-xl border border-slate-500/30" style={{ height: 'min(520px, 65vh)', minHeight: 280 }}>
            <MapContainer bounds={BIH_BOUNDS} className="h-full w-full" scrollWheelZoom>
              <TileLayer url="https://tile.openstreetmap.org/{z}/{x}/{y}.png" attribution="&copy; OpenStreetMap contributors" maxZoom={19} />
              {layer?.type === 'raster' && rasterUrl && <CogRasterLayer key={layer.key} url={rasterUrl} pane="overlayPane" style={rasterStyle(layer)} onError={setRasterError} onLoadingChange={setRasterLoading} />}
              {layer?.type === 'points' && hotspots?.features.map(feature => {
                const [lon, lat] = feature.geometry.coordinates;
                const frp = feature.properties.frp ?? 0;
                return (
                  <CircleMarker key={feature.properties.id} center={[lat, lon]} radius={Math.min(14, 4 + Math.sqrt(frp))} pathOptions={{ color: '#7f1d1d', weight: 1, fillColor: frp > 50 ? '#dc2626' : '#f97316', fillOpacity: 0.8 }}>
                    <Tooltip>{feature.properties.sensor || feature.properties.source} · {new Date(feature.properties.detected_at).toLocaleTimeString(localeFor(language))}{tr(" · FRP ")}{formatNumber(frp, 1, language)} MW</Tooltip>
                  </CircleMarker>
                );
              })}
            </MapContainer>
            {rasterLoading && <div role="status" className="pointer-events-none absolute left-1/2 top-3 z-[1000] flex -translate-x-1/2 items-center gap-2 rounded-lg bg-slate-900 px-3 py-2 text-sm text-white shadow"><Loader2 size={16} aria-hidden="true" className="animate-spin" />{text.loading}</div>}
            {layer && entry && !rasterError && <HistoryMapLegend layer={layer} language={language} />}
          </div>
          {layer?.group === 'vegetation' && <div className="space-y-2 text-xs text-slate-500">
            {layer?.key === 'vegetation-dryness' && entry?.calibration && <p>{text.comparison.uniform}</p>}
            {entry?.source && <p>{text.source}: {tr(entry.source)}</p>}
            {period && <p>{text.periodRange.replace('{start}', period[0]).replace('{end}', period[1])}</p>}
            {entry?.freshness && <p className={entry.freshness.state === 'stale' ? 'text-amber-600' : ''}>
              {entry.freshness.state === 'stale' ? text.stale : text.recent} · {text.newest}: {entry.freshness.newest_age_days} {text.daysOld} · {text.oldest}: {entry.freshness.oldest_age_days} {text.daysOld}
            </p>}
            {entry?.quality?.vegetation_coverage_fraction != null && <p>{text.coverage}: {formatNumber(entry.quality.vegetation_coverage_fraction * 100, 1, language)}%</p>}
            {entry?.quality?.fallback_fraction != null && <p>{text.gapFill.replace('{share}', formatNumber(entry.quality.fallback_fraction * 100, 1, language))}</p>}
            {entry?.quality?.fallback_age_days && <p>{text.gapFillAge
              .replace('{newest}', formatNumber(entry.quality.fallback_age_days.newest, 0, language))
              .replace('{oldest}', formatNumber(entry.quality.fallback_age_days.oldest, 0, language))}</p>}
            {vegetationRefresh && refreshTime && <p>
              {text.refresh}: {language === Language.BS ? `${formatHistoryDate(refreshTime, language)} ${refreshTime.toLocaleTimeString(localeFor(language))}` : refreshTime.toLocaleString(localeFor(language))}
              {' · '}{vegetationRefresh.status === 'running' ? text.refreshing : vegetationRefresh.status === 'failed' ? text.refreshFailed : text.refreshSuccess}
            </p>}
            {entry?.relative_dryness && <p>{entry.calibration ? text.comparison.provisional : text.relativeWarning}</p>}
          </div>}
          {layer?.key === 'vegetation-dryness' && <VegetationComparison key={layer.key} layer={layer} language={language} style={rasterStyle(layer)} />}
        </div>
      </div>
    </div>
  );
}

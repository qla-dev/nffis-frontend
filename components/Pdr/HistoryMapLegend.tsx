import React from 'react';
import { Language } from '../../types';
import { historyText } from '../../lib/pdr/historyText';
import { formatNumber } from '../../lib/pdr/i18n';
import { VEGETATION_RASTER_SCALES } from '../../lib/gis/vegetationRasterScales';
import { EFFIS_FWI_COLOR_STOPS, EFFIS_FWI_DISPLAY_MAX } from '../../lib/fwi/effisFwiScale';
import { indexColorStops, SUPPLEMENTARY_INDICES, type SupplementaryIndexType } from '../../lib/fwi/supplementaryIndices';
import type { TimeSeriesLayer } from '../../services/timeSeriesService';

/** Uses the renderer's actual colour anchors; no separate legend palette. */
export function HistoryMapLegend({ layer, language }: { layer: TimeSeriesLayer; language: Language }) {
  const text = historyText(language).legend;
  const key = ['fwi_aws', 'fwi_aws_mix'].includes(layer.key) ? 'fwi' : layer.key === 'vegetation-dryness' ? 'dryness' : layer.key;
  let min = layer.min ?? 0, max = layer.max ?? 1;
  let low = text.lower, high = text.higher;
  let stops: Array<{ position: number; color: string }> = [];
  if (key in VEGETATION_RASTER_SCALES) {
    const vegetationKey = key as keyof typeof VEGETATION_RASTER_SCALES;
    const definition = VEGETATION_RASTER_SCALES[vegetationKey];
    const ranges = { ndvi: [-.2, .9], ndii: [-.3, .6], dryness: [0, .3] };
    min = layer.min ?? ranges[vegetationKey][0]; max = layer.max ?? ranges[vegetationKey][1];
    stops = definition.colors.map((color, i) => ({ color, position: i / (definition.colors.length - 1) }));
    [low, high] = vegetationKey === 'ndvi' ? [text.low, text.high] : vegetationKey === 'ndii' ? [text.dry, text.moist] : [text.lessDry, text.dry];
  } else if (key === 'fwi') {
    max = EFFIS_FWI_DISPLAY_MAX;
    stops = [...EFFIS_FWI_COLOR_STOPS];
  } else if (key.toUpperCase() in SUPPLEMENTARY_INDICES) {
    const type = key.toUpperCase() as SupplementaryIndexType;
    const definition = SUPPLEMENTARY_INDICES[type];
    min = definition.displayMin; max = definition.displayMax;
    stops = indexColorStops(type);
    if (definition.inverted) [low, high] = [text.higher, text.lower];
    if (key === 'kbdi') [low, high] = [text.moist, text.dry];
  }
  const title = text.titles[key as keyof typeof text.titles] || text.hotspots;
  const unit = key === 'kbdi' ? text.deficit : text.unitless;
  const ticks = stops.length ? [...new Set(stops.map(stop => min + stop.position * (max - min)))] : [];
  return <section aria-label={text.title} data-testid="history-map-legend"
    className="absolute bottom-3 left-3 z-[1000] max-h-[45%] w-64 max-w-[calc(100%-1.5rem)] overflow-auto rounded-lg border border-slate-300 bg-white/95 p-3 text-[11px] leading-snug text-slate-800 shadow-md"
    onPointerDown={event => event.stopPropagation()} onWheel={event => event.stopPropagation()}>
    <h3 className="mb-1 font-bold">{text.title}: {title}{layer.key === 'fwi_aws' ? ' · AWS' : ''}</h3>
    {stops.length ? <>
      <div aria-hidden="true" data-testid="history-legend-gradient" className="h-3 rounded-sm"
        style={{ background: `linear-gradient(to right, ${stops.map(stop => `${stop.color} ${stop.position * 100}%`).join(', ')})` }} />
      <div className="relative mb-1 mt-1 h-4 tabular-nums" aria-label={unit}>
        {ticks.map((value, i) => <span key={value} className="absolute whitespace-nowrap" style={{ left: `${(value - min) / (max - min) * 100}%`, transform: i === 0 ? undefined : i === ticks.length - 1 ? 'translateX(-100%)' : 'translateX(-50%)' }}>{formatNumber(value, 3, language)}</span>)}
      </div>
      <div className="flex justify-between gap-2"><span>{low}</span><span className="text-right">{high}</span></div>
      {key === 'kbdi' && <p className="mt-1">{unit}</p>}
    </> : <><div className="my-1 flex items-center gap-2" aria-hidden="true"><span className="h-2 w-2 rounded-full bg-orange-500" /><span className="h-4 w-4 rounded-full bg-red-600" /></div><p>{text.frp}</p><p className="mt-1">{text.hotspotColors}</p></>}
  </section>;
}

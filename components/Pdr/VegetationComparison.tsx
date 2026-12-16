import React, { useEffect, useState } from 'react';
import { MapContainer, TileLayer } from 'react-leaflet';
import { Language } from '../../types';
import { historyText } from '../../lib/pdr/historyText';
import { formatHistoryDate, formatNumber } from '../../lib/pdr/i18n';
import { fetchVegetationComparison, timeSeriesRasterUrl, type TimeSeriesLayer, type VegetationComparisonResult } from '../../services/timeSeriesService';
import { CogRasterLayer, type CogRasterStyle } from '../Map/layers/Rasters/CogRasterLayer';
import { HistoryMapLegend } from './HistoryMapLegend';

const bounds: [[number, number], [number, number]] = [[42.55,15.72],[45.28,19.62]];
export function VegetationComparison({ layer, language, style }: { layer: TimeSeriesLayer; language: Language; style: CogRasterStyle }) {
  const text=historyText(language).comparison;
  const [open,setOpen]=useState(false);
  const [from,setFrom]=useState(layer.dates[0]?.date||'');
  const [to,setTo]=useState(layer.dates.at(-1)?.date||'');
  const [side,setSide]=useState<'from'|'to'>('to');
  const [result,setResult]=useState<VegetationComparisonResult|null>(null);
  const [loading,setLoading]=useState(false);
  const [error,setError]=useState<'failed'|'mismatch'|null>(null);
  const [rasterError,setRasterError]=useState<string|null>(null);
  const [rasterLoading,setRasterLoading]=useState(false);
  useEffect(()=>{
    setResult(null);setError(null);setRasterError(null);
    if(!open||!from||!to||from===to){setLoading(false);return;}
    const controller=new AbortController();setLoading(true);
    fetchVegetationComparison(from,to,controller.signal).then(response=>{if(!controller.signal.aborted)setResult(response.data);})
      .catch(reason=>{if(!controller.signal.aborted)setError(reason.status===409?'mismatch':'failed');})
      .finally(()=>{if(!controller.signal.aborted)setLoading(false);});
    return()=>controller.abort();
  },[open,from,to]);
  const formatDate=(date:string)=>formatHistoryDate(new Date(`${date}T00:00:00`), language);
  const activeDate=result?.[side]||'';
  const activeEntry = layer.dates.find(entry => entry.date === activeDate);
  const rasterUrl = activeEntry ? timeSeriesRasterUrl(layer, activeEntry) : null;
  return <section data-testid="vegetation-comparison" className="space-y-3 rounded-xl border border-slate-500/30 p-3">
    <button type="button" aria-expanded={open} onClick={()=>setOpen(value=>!value)} className="rounded-lg bg-blue-600 px-3 py-2 text-sm font-bold text-white">{open?text.close:text.open}</button>
    {open&&<>
      <p className="text-xs text-slate-500">{text.help}</p>
      <div className="flex flex-wrap gap-3">
        <label className="text-sm">{text.from}<select aria-label={text.from} className="pdr-input ml-2" value={from} onChange={e=>setFrom(e.target.value)}>{layer.dates.map(entry=><option key={entry.date} value={entry.date}>{formatDate(entry.date)}</option>)}</select></label>
        <label className="text-sm">{text.to}<select aria-label={text.to} className="pdr-input ml-2" value={to} onChange={e=>setTo(e.target.value)}>{layer.dates.map(entry=><option key={entry.date} value={entry.date}>{formatDate(entry.date)}</option>)}</select></label>
      </div>
      {from===to&&<p role="status">{text.same}</p>}
      {loading&&<p role="status">{text.loading}</p>}
      {error&&<p role="alert" className="text-sm text-red-600">{text[error]}</p>}
      {result?.status==='unavailable'&&<p role="status" className="text-sm text-amber-600">{result.reason==='unknown_observation_dates'?text.unknown:text.empty}</p>}
      {result?.status==='available'&&<>
        <p className="text-sm">{text.paired.replace('{count}',formatNumber(result.paired_pixels,0,language))}</p>
        <p className="text-sm">{text.means.replace('{from}',formatNumber(result.mean_from,4,language)).replace('{to}',formatNumber(result.mean_to,4,language)).replace('{delta}',formatNumber(result.mean_delta,4,language))}</p>
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" aria-pressed={side==='from'} onClick={()=>{setSide('from');setRasterError(null);}} className="rounded border border-slate-400 px-3 py-1 text-sm">{text.first}</button>
          <button type="button" aria-pressed={side==='to'} onClick={()=>{setSide('to');setRasterError(null);}} className="rounded border border-slate-400 px-3 py-1 text-sm">{text.second}</button>
          <span className="text-sm font-bold" data-testid="comparison-active-date">{formatDate(activeDate)}</span>
        </div>
        {rasterError&&<p role="alert" className="text-sm text-red-600">{text.failed}</p>}
        {rasterLoading&&<p role="status">{text.loading}</p>}
        <div aria-busy={rasterLoading} className="relative overflow-hidden rounded-xl" style={{height:'min(520px,65vh)',minHeight:280}}>
          <MapContainer bounds={bounds} className="h-full w-full" scrollWheelZoom>
            <TileLayer url="https://tile.openstreetmap.org/{z}/{x}/{y}.png" attribution="&copy; OpenStreetMap contributors" maxZoom={19}/>
            {rasterUrl&&<CogRasterLayer key={rasterUrl} url={rasterUrl} pane="overlayPane" style={style} onError={setRasterError} onLoadingChange={setRasterLoading}/>}
          </MapContainer>
          {!rasterError&&<HistoryMapLegend layer={layer} language={language}/>}
        </div>
      </>}
      <p className="text-xs text-slate-500">{text.provisional}</p>
    </>}
  </section>;
}

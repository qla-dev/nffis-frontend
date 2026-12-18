import { useEffect } from 'react';
import { X } from 'lucide-react';
import { useTr } from '../../lib/i18n/uiText';
import type { MapRendererName } from '../../lib/gis/mapRendererPoc';

interface Props {
  renderer: MapRendererName;
  mapboxAvailable: boolean;
  isDarkMode: boolean;
  onChange: (renderer: MapRendererName) => void;
  onClose: () => void;
}

export function MapSettings({ renderer, mapboxAvailable, isDarkMode, onChange, onClose }: Props) {
  const tr = useTr();
  useEffect(() => {
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, [onClose]);

  const theme = isDarkMode ? 'border-slate-700 bg-slate-900 text-white' : 'border-slate-200 bg-white text-slate-900';
  return <div className="fixed inset-0 z-[8000] flex items-center justify-center bg-slate-950/50 p-4" onClick={onClose}>
    <section role="dialog" aria-modal="true" aria-label={tr('Map settings')}
      className={`w-full max-w-sm rounded-xl border p-5 shadow-xl ${theme}`} onClick={event => event.stopPropagation()}>
      <header className="mb-5 flex items-center justify-between">
        <h2 className="text-lg font-bold">{tr('Map settings')}</h2>
        <button type="button" onClick={onClose} aria-label={tr('Close')} className="rounded-lg p-2 hover:bg-slate-500/10"><X size={18} /></button>
      </header>
      <fieldset>
        <legend className="mb-2 text-sm font-semibold">{tr('Map renderer')}</legend>
        <div className="grid grid-cols-2 gap-2">
          {(['leaflet', 'mapbox'] as const).map(option => <label key={option}
            className={`flex h-11 cursor-pointer items-center gap-2 rounded-lg border px-3 text-sm font-semibold ${renderer === option ? 'border-blue-500 bg-blue-500/10' : 'border-slate-500/40'} ${option === 'mapbox' && !mapboxAvailable ? 'cursor-not-allowed opacity-50' : ''}`}>
            <input type="radio" name="map-renderer" value={option} checked={renderer === option}
              disabled={option === 'mapbox' && !mapboxAvailable} onChange={() => onChange(option)} className="accent-blue-600" />
            {option === 'leaflet' ? 'Leaflet' : 'Mapbox'}
          </label>)}
        </div>
      </fieldset>
      {!mapboxAvailable && <p className="mt-3 text-xs text-slate-500">{tr('Mapbox requires a configured public access token.')}</p>}
    </section>
  </div>;
}

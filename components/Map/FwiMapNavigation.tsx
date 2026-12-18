import { Loader2, Minus, Navigation, Plus } from 'lucide-react';
import { Language } from '../../types';
import { useTr } from '../../lib/i18n/uiText';

const zoomLabels = {
  [Language.BS]: ['Približi kartu', 'Udalji kartu'],
  [Language.EN]: ['Zoom in', 'Zoom out'],
  [Language.JA]: ['拡大', '縮小'],
};

export function FwiMapNavigation({ language, disabled, locating, onLocate, onZoomIn, onZoomOut }: {
  language: Language;
  disabled: boolean;
  locating?: boolean;
  onLocate: () => void;
  onZoomIn: () => void;
  onZoomOut: () => void;
}) {
  const tr = useTr();
  const location = tr("My location");
  const [zoomIn, zoomOut] = zoomLabels[language];
  const buttonClass = 'pointer-events-auto flex h-10 w-10 items-center justify-center rounded-lg bg-white text-slate-950 shadow-lg hover:bg-blue-50 disabled:opacity-60';

  return (
    <div className="flex justify-end gap-1.5">
      <button type="button" className={buttonClass} disabled={disabled || locating} onClick={onLocate} title={location} aria-label={location}>
        {locating ? <Loader2 size={18} className="motion-safe:animate-spin" aria-hidden="true" /> : <Navigation size={18} aria-hidden="true" />}
      </button>
      <button type="button" className={`${buttonClass} leaflet-control-zoom-in`} disabled={disabled} onClick={onZoomIn} title={zoomIn} aria-label={zoomIn}><Plus size={18} aria-hidden="true" /></button>
      <button type="button" className={`${buttonClass} leaflet-control-zoom-out`} disabled={disabled} onClick={onZoomOut} title={zoomOut} aria-label={zoomOut}><Minus size={18} aria-hidden="true" /></button>
    </div>
  );
}

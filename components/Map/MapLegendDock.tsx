import { useId, useState, type ReactNode } from 'react';
import { ChevronUp, Info } from 'lucide-react';

interface MapLegendDockProps {
  label: string;
  showDesktopLegend: boolean;
  desktopPosition: string;
  children: ReactNode;
}

export function MapLegendDock({ label, showDesktopLegend, desktopPosition, children }: MapLegendDockProps) {
  const [expanded, setExpanded] = useState(false);
  const panelId = useId();

  return <div className={`pointer-events-none absolute bottom-[calc(env(safe-area-inset-bottom)+4.5rem)] left-3 z-[2000] flex w-max flex-col items-start gap-2 md:left-[4.5rem] ${desktopPosition}`}>
    <button
      type="button"
      className="pointer-events-auto order-2 flex min-h-11 items-center gap-2 rounded-lg border border-slate-700 bg-slate-950/95 px-3 text-sm font-semibold text-white shadow-lg md:hidden"
      aria-expanded={expanded}
      aria-controls={panelId}
      onClick={() => setExpanded(value => !value)}
    >
      <Info size={16} aria-hidden="true" />
      {label}
      <ChevronUp size={16} aria-hidden="true" className={expanded ? 'rotate-180' : ''} />
    </button>
    <div id={panelId} className={`pointer-events-auto w-[min(20rem,calc(100vw_-_1.5rem))] flex-col gap-2 overflow-y-auto overscroll-contain max-h-[min(50dvh,26rem)] md:max-h-none md:w-auto md:overflow-visible ${expanded ? 'flex' : 'hidden'} ${showDesktopLegend ? 'md:flex' : 'md:hidden'}`}>
      {children}
    </div>
  </div>;
}

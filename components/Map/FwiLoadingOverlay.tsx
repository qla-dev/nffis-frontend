import { Loader2 } from 'lucide-react';
import { useLayoutEffect, useState } from 'react';
import type { Map as LeafletMap } from 'leaflet';
import type { Map as GLMap } from 'maplibre-gl';
import { BH_FWI_RASTER_BOUNDS } from '../../lib/fwi/bhFwiColorScale';

export function FwiLoadingOverlay({ label, map = null }: { label: string; map?: LeafletMap | GLMap | null }) {
  const [center, setCenter] = useState<{ x: number; y: number }>();

  useLayoutEffect(() => {
    if (!map) return;
    const container = map.getContainer();
    const wasInert = container.inert;
    map.stop();
    container.inert = true;
    const { west, east, south, north } = BH_FWI_RASTER_BOUNDS;
    const position = (a: {x: number; y: number}, b: {x: number; y: number}) => {
      const clamp = (value: number, size: number, margin: number) => Math.min(size - margin, Math.max(margin, value));
      setCenter({
        x: clamp((a.x + b.x) / 2, container.clientWidth, Math.min(90, container.clientWidth / 2)),
        y: clamp((a.y + b.y) / 2, container.clientHeight, Math.min(24, container.clientHeight / 2)),
      });
    };
    const update = () => {
      if ('latLngToContainerPoint' in map) {
        position(map.latLngToContainerPoint([south, west]), map.latLngToContainerPoint([north, east]));
      } else {
        position(map.project([west, south]), map.project([east, north]));
      }
    };
    const resize = new ResizeObserver(update);
    resize.observe(container);
    if ('latLngToContainerPoint' in map) map.on('move', update);
    else map.on('move', update);
    update();
    return () => {
      resize.disconnect();
      if ('latLngToContainerPoint' in map) map.off('move', update);
      else map.off('move', update);
      container.inert = wasInert;
    };
  }, [map]);

  return (
    <div className="absolute inset-0 z-[1950] touch-none bg-slate-950/40" data-testid="fwi-map-scrim">
      <div role="status" style={center ? { left: center.x, top: center.y } : undefined}
        className="absolute left-1/2 top-1/2 flex max-w-[90%] -translate-x-1/2 -translate-y-1/2 items-center gap-2 rounded-lg bg-slate-950/95 px-4 py-2 text-sm text-white shadow-lg">
        <Loader2 aria-hidden="true" size={16} className="shrink-0 motion-safe:animate-spin" />
        {label}
      </div>
    </div>
  );
}

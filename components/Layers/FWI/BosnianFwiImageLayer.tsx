import { useEffect, useRef } from 'react';
import L from 'leaflet';
import { useMap } from 'react-leaflet';
import { BH_FWI_RASTER_BOUNDS as bounds } from '../../../lib/fwi/bhFwiColorScale';

export function BosnianFwiImageLayer({ image, pane, visible, onReady, onError }: {
  image?: Blob;
  pane: string;
  visible: boolean;
  onReady: () => void;
  onError: () => void;
}) {
  const map = useMap();
  const active = useRef<L.ImageOverlay | undefined>(undefined);
  const callbacks = useRef({ onReady, onError });
  callbacks.current = { onReady, onError };

  useEffect(() => () => {
    active.current?.remove();
    active.current = undefined;
  }, [map, visible]);

  useEffect(() => {
    if (!visible || !image) return;
    const url = URL.createObjectURL(image);
    const layer = L.imageOverlay(url, [[bounds.south, bounds.west], [bounds.north, bounds.east]], {
      opacity: 0, pane, interactive: false, className: 'nffis-raster-smooth',
    });
    layer.once('load', () => {
      active.current?.remove();
      active.current = layer;
      layer.setOpacity(.78);
      callbacks.current.onReady();
    });
    layer.once('error', () => {
      layer.remove();
      callbacks.current.onError();
    });
    layer.addTo(map);
    return () => {
      // Preserve Leaflet's internal remove listener, which unregisters
      // viewreset and zoom handlers when the previous image is detached.
      layer.off('load error');
      if (active.current !== layer) layer.remove();
      URL.revokeObjectURL(url);
    };
  }, [image, map, pane, visible]);

  return null;
}

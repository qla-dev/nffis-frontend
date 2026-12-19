import { useEffect } from 'react';
import type { PopupEvent } from 'leaflet';
import { useMap } from 'react-leaflet';

import { observeMapPopup } from '../../lib/gis/popupPlacement';
export { popupPosition } from '../../lib/gis/popupPlacement';

export function LeafletPopupPlacement() {
  const map = useMap();
  useEffect(() => {
    let cleanup = () => {};
    const open = ({ popup }: PopupEvent) => {
      cleanup();
      const element = popup.getElement();
      const container = map.getContainer();
      if (!element) return;
      cleanup = observeMapPopup(container, element, () => {
        const coordinate = popup.getLatLng();
        return coordinate ? map.latLngToContainerPoint(coordinate) : undefined;
      }, place => {
        map.on('move', place);
        return () => { map.off('move', place); };
      });
    };
    const close = () => cleanup();
    map.on('popupopen', open);
    map.on('popupclose', close);
    return () => {
      map.off('popupopen', open);
      map.off('popupclose', close);
      cleanup();
    };
  }, [map]);
  return null;
}

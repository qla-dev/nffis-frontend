import { useEffect } from 'react';
import { useMap } from 'react-leaflet';
import { mountWindParticles } from './windParticles';

export function LiveWindVectorLayer({ visible, mask }: { visible: boolean; mask?: GeoJSON.FeatureCollection }) {
  const map = useMap();
  useEffect(() => {
    if (!visible || !mask?.features.length) return;
    return mountWindParticles({
      container: map.getContainer(),
      size: () => {
        const { x, y } = map.getSize();
        return { width: x, height: y };
      },
      project: ({ lng, lat }) => map.latLngToContainerPoint([lat, lng]),
      unproject: (x, y) => map.containerPointToLatLng([x, y]),
    }, async () => mask, 400);
  }, [map, mask, visible]);
  return null;
}

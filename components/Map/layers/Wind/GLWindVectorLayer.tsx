import { useEffect } from 'react';
import type { Map as GLMap } from 'maplibre-gl';
import { fetchDatasetLayerFeatures } from '../../../../services/datasetService';
import { mountWindParticles } from './windParticles';

export function GLWindVectorLayer({ map, boundaryLayerId }: { map: GLMap; boundaryLayerId?: number }) {
  useEffect(() => mountWindParticles({
    container: map.getContainer(),
    size: () => {
      const { clientWidth, clientHeight } = map.getCanvas();
      return { width: clientWidth, height: clientHeight };
    },
    project: ({ lng, lat }) => map.project([lng, lat]),
    unproject: (x, y) => map.unproject([x, y]),
  }, async signal => boundaryLayerId === undefined ? undefined
    : fetchDatasetLayerFeatures(boundaryLayerId, { limit: 500, signal })), [map, boundaryLayerId]);
  return null;
}

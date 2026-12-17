import { expect, it } from 'vitest';
import { extendFwiBoundaryCells } from '../lib/gis/fwiRasterBoundary';

it('extends display coverage at a coarse border and preserves interior nodata', () => {
  const boundary: GeoJSON.FeatureCollection = {
    type: 'FeatureCollection',
    features: [{ type: 'Feature', properties: {}, geometry: {
      type: 'Polygon', coordinates: [[[-0.2, 0], [3, 0], [3, 1], [-0.2, 1], [-0.2, 0]]],
    } }],
  };
  const values = new Float32Array([3, -9999, 12]);
  const result = extendFwiBoundaryCells(values, 3, 1, { west: 0, east: 3, south: 0, north: 1 }, -9999, boundary);
  expect(result?.bounds).toEqual({ west: -1, east: 4, south: -1, north: 2 });
  expect(Array.from(result!.data.slice(5, 10))).toEqual([3, 3, -9999, 12, 12]);
  expect(Array.from(values)).toEqual([3, -9999, 12]);
});

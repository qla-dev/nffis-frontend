import type { RasterBounds } from './leafletRasterOverlay';
import { pointInPreparedMask, prepareMaskPolygons } from './geoMask';

export function extendFwiBoundaryCells(values: ArrayLike<number>, width: number, height: number, bounds: RasterBounds,
  noData: number, boundary: GeoJSON.FeatureCollection) {
  const polygons = prepareMaskPolygons(boundary);
  if (!polygons.length) return null;

  const dx = (bounds.east - bounds.west) / width;
  const dy = (bounds.north - bounds.south) / height;
  const stride = width + 2;
  const data = new Float32Array(stride * (height + 2)).fill(noData);
  const sample = (x: number, y: number) => x >= 0 && x < width && y >= 0 && y < height ? values[y * width + x] : noData;
  const valid = (value: number) => Number.isFinite(value) && value !== noData;

  for (let y = -1; y <= height; y++) {
    for (let x = -1; x <= width; x++) {
      const offset = (y + 1) * stride + x + 1;
      const value = sample(x, y);
      if (valid(value)) {
        data[offset] = value;
        continue;
      }
      // Preserve missing readings inside BiH. Only extend cells omitted by the
      // source's centre-point boundary test, and only by one neighbouring cell.
      if (pointInPreparedMask(bounds.west + (x + .5) * dx, bounds.north - (y + .5) * dy, polygons)) continue;
      const nearest = [
        sample(x - 1, y), sample(x + 1, y), sample(x, y - 1), sample(x, y + 1),
        sample(x - 1, y - 1), sample(x + 1, y - 1), sample(x - 1, y + 1), sample(x + 1, y + 1),
      ].find(valid);
      if (nearest !== undefined) data[offset] = nearest;
    }
  }

  return { data, width: stride, height: height + 2,
    bounds: { west: bounds.west - dx, east: bounds.east + dx, south: bounds.south - dy, north: bounds.north + dy } };
}

export function clipFwiDisplay(canvas: HTMLCanvasElement, bounds: RasterBounds, boundary?: GeoJSON.FeatureCollection): HTMLCanvasElement {
  const output = document.createElement('canvas');
  const factor = Math.max(1, 768 / Math.max(canvas.width, canvas.height));
  output.width = Math.round(canvas.width * factor);
  output.height = Math.round(canvas.height * factor);
  const context = output.getContext('2d');
  if (!context) return canvas;
  // Smooth the coarse index colours before clipping so the boundary stays sharp.
  context.imageSmoothingEnabled = true;
  context.imageSmoothingQuality = 'low';
  context.drawImage(canvas, 0, 0, output.width, output.height);
  if (boundary) applyBoundaryMask(output, bounds, boundary);
  return output;
}

export function applyBoundaryMask(canvas: HTMLCanvasElement, bounds: RasterBounds, boundary: GeoJSON.FeatureCollection): void {
  const mask = document.createElement('canvas');
  mask.width = canvas.width;
  mask.height = canvas.height;
  const context = mask.getContext('2d');
  const target = canvas.getContext('2d');
  if (!context || !target) return;

  const point = ([longitude, latitude]: GeoJSON.Position): [number, number] => [
    (longitude - bounds.west) / (bounds.east - bounds.west) * canvas.width,
    (bounds.north - latitude) / (bounds.north - bounds.south) * canvas.height,
  ];

  for (const feature of boundary.features) {
    const geometry = feature.geometry;
    if (!geometry || (geometry.type !== 'Polygon' && geometry.type !== 'MultiPolygon')) continue;
    const polygons = geometry.type === 'Polygon' ? [geometry.coordinates] : geometry.coordinates;
    for (const polygon of polygons) {
      context.beginPath();
      for (const ring of polygon) {
        ring.forEach((coordinate, index) => {
          const [x, y] = point(coordinate);
          if (index === 0) context.moveTo(x, y); else context.lineTo(x, y);
        });
        context.closePath();
      }
      context.fillStyle = '#fff';
      context.fill('evenodd');
    }
  }

  target.save();
  target.globalCompositeOperation = 'destination-in';
  target.drawImage(mask, 0, 0);
  target.restore();
}

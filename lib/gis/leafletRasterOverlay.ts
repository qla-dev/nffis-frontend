import L from 'leaflet';
import { fromArrayBuffer, type GeoTIFF } from 'geotiff';
import * as plotty from 'plotty';

export interface RasterBounds {
  west: number;
  south: number;
  east: number;
  north: number;
}

interface RasterOverlayOptions {
  colorScale: string;
  displayMin: number;
  displayMax: number;
  opacity: number;
  pane?: string;
  bounds?: RasterBounds;
  boundaryMask?: GeoJSON.FeatureCollection;
  smooth?: boolean;
  /** Read only the visible footprint, refining detail when the map moves. */
  viewport?: RasterBounds;
  maxSize?: number;
}

export interface RasterOverlayResult {
  layer: L.ImageOverlay;
  release: () => void;
}

function webMercatorToLongitude(x: number): number {
  return x * 180 / 20037508.34;
}

function webMercatorToLatitude(y: number): number {
  return 180 / Math.PI * (2 * Math.atan(Math.exp(y / 6378137)) - Math.PI / 2);
}

function geographicBounds(image: Awaited<ReturnType<Awaited<ReturnType<typeof fromArrayBuffer>>['getImage']>>): RasterBounds {
  const [west, south, east, north] = image.getBoundingBox();
  const keys = image.getGeoKeys() || {};
  const projectedCode = Number(keys.ProjectedCSTypeGeoKey || 0);
  const geographicCode = Number(keys.GeographicTypeGeoKey || 0);

  if (projectedCode === 3857 || projectedCode === 900913) {
    return {
      west: webMercatorToLongitude(west),
      south: webMercatorToLatitude(south),
      east: webMercatorToLongitude(east),
      north: webMercatorToLatitude(north),
    };
  }
  if (!projectedCode || geographicCode === 4326) return { west, south, east, north };

  throw new Error(`Unsupported GeoTIFF projection EPSG:${projectedCode}. Reproject the raster to EPSG:4326 or EPSG:3857.`);
}

function applyBoundaryMask(canvas: HTMLCanvasElement, bounds: RasterBounds, boundary: GeoJSON.FeatureCollection): void {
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

function canvasBlob(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise((resolve, reject) => canvas.toBlob(
    blob => blob ? resolve(blob) : reject(new Error('Unable to encode rendered raster.')),
    'image/png',
  ));
}

const renderedCache = new WeakMap<object, Map<string, Promise<{ blob: Blob; bounds: RasterBounds }>>>();

async function renderRaster(tiff: GeoTIFF, options: RasterOverlayOptions): Promise<{ blob: Blob; bounds: RasterBounds }> {
  const image = await tiff.getImage();
  const full = options.bounds ?? geographicBounds(image);
  const view = options.viewport ?? full;
  const bounds = { west: Math.max(full.west, view.west), south: Math.max(full.south, view.south),
    east: Math.min(full.east, view.east), north: Math.min(full.north, view.north) };
  const canvas = document.createElement('canvas');
  if (bounds.west >= bounds.east || bounds.south >= bounds.north) {
    canvas.width = canvas.height = 1;
    return { blob: await canvasBlob(canvas), bounds: full };
  }
  const native = image.getBoundingBox();
  const projection = Number(image.getGeoKeys()?.ProjectedCSTypeGeoKey || 0);
  const mercator = projection === 3857 || projection === 900913;
  const x = (longitude: number) => mercator ? longitude * 20037508.34 / 180 : longitude;
  const y = (latitude: number) => mercator ? 6378137 * Math.log(Math.tan(Math.PI / 4 + latitude * Math.PI / 360)) : latitude;
  const bbox = [x(bounds.west), y(bounds.south), x(bounds.east), y(bounds.north)];
  const nativeWidth = Math.max(1, Math.round(image.getWidth() * (bbox[2] - bbox[0]) / (native[2] - native[0])));
  const nativeHeight = Math.max(1, Math.round(image.getHeight() * (bbox[3] - bbox[1]) / (native[3] - native[1])));
  const ratio = Math.min(1, (options.maxSize ?? 1024) / Math.max(nativeWidth, nativeHeight));
  canvas.width = Math.max(1, Math.round(nativeWidth * ratio));
  canvas.height = Math.max(1, Math.round(nativeHeight * ratio));
  // GeoTIFF-level reads select embedded overviews; image.readRasters() always
  // decodes the full-resolution image, even for a small country overview.
  const rasters = await tiff.readRasters({ samples: [0], bbox, width: canvas.width, height: canvas.height, resampleMethod: 'nearest' });
  const renderer = new plotty.plot({
    canvas, data: rasters[0], width: canvas.width, height: canvas.height,
    domain: [options.displayMin, options.displayMax], colorScale: options.colorScale,
    clampLow: true, clampHigh: true, noDataValue: image.getGDALNoData(), useWebGL: false,
  });
  renderer.render();
  if (options.boundaryMask) applyBoundaryMask(canvas, bounds, options.boundaryMask);
  return { blob: await canvasBlob(canvas), bounds };
}

/** Render a single-band GeoTIFF as a standard Leaflet image overlay. */
export async function createLeafletRasterOverlay(
  buffer: ArrayBuffer | GeoTIFF,
  options: RasterOverlayOptions,
): Promise<RasterOverlayResult> {
  const tiff = buffer instanceof ArrayBuffer ? await fromArrayBuffer(buffer) : buffer;
  const cache = renderedCache.get(buffer) ?? new Map();
  renderedCache.set(buffer, cache);
  const key = JSON.stringify([options.colorScale, options.displayMin, options.displayMax, options.bounds, options.viewport, options.maxSize]);
  let pending = options.boundaryMask ? undefined : cache.get(key);
  if (!pending) {
    pending = renderRaster(tiff, options).catch(error => { cache.delete(key); throw error; });
    if (!options.boundaryMask) {
      cache.set(key, pending);
      while (cache.size > 4) cache.delete(cache.keys().next().value!);
    }
  } else {
    cache.delete(key); cache.set(key, pending);
  }
  const { blob, bounds } = await pending;
  // Cache pixels/PNG, not object URLs. Each overlay owns its own URL lifetime.
  const objectUrl = URL.createObjectURL(blob);
  const layer = L.imageOverlay(objectUrl, [[bounds.south, bounds.west], [bounds.north, bounds.east]], {
    opacity: options.opacity,
    pane: options.pane,
    interactive: false,
    className: options.smooth ? 'nffis-raster-smooth' : 'nffis-raster-crisp',
  });

  return { layer, release: () => URL.revokeObjectURL(objectUrl) };
}

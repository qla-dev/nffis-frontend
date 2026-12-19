import { useEffect, useRef, useState } from 'react';
import { fromCustomClient, type GeoTIFF } from 'geotiff';
import { useMap } from 'react-leaflet';
import * as plotty from 'plotty';
import { EFFIS_FWI_COLOR_STOPS, EFFIS_FWI_DISPLAY_MAX } from '../../../../lib/fwi/effisFwiScale';
import { ESA_WORLDCOVER_CLASSES } from '../../../../lib/gis/worldCoverLegend';
import { VEGETATION_RASTER_SCALES } from '../../../../lib/gis/vegetationRasterScales';
import { indexColorStops, SUPPLEMENTARY_INDICES, SUPPLEMENTARY_INDEX_TYPES, type SupplementaryIndexType } from '../../../../lib/fwi/supplementaryIndices';
import { createLeafletRasterOverlay } from '../../../../lib/gis/leafletRasterOverlay';
import { API_BASE_URL, AUTH_INVALIDATED_EVENT } from '../../../../services/api';

const EFFIS_SCALE = 'effis-fwi-cog-2021';
const WORLD_COVER_SCALE = 'esa-worldcover-2021';
const TERRAIN_SCALE = 'nffis-terrain';
const NDVI_SCALE = 'nffis-ndvi';
const NDII_SCALE = 'nffis-ndii';
const DRYNESS_SCALE = 'nffis-vegetation-dryness';
const RASTER_SOURCE_CACHE_LIMIT = 8;
const rasterSourceCache = new Map<string, Promise<GeoTIFF>>();

function registerScale(name: string, colors: string[], positions: number[]) {
  plotty.addColorScale(name, colors, positions);
}

registerScale(EFFIS_SCALE, EFFIS_FWI_COLOR_STOPS.map(item => item.color), EFFIS_FWI_COLOR_STOPS.map(item => item.position));
registerScale(WORLD_COVER_SCALE,
  ESA_WORLDCOVER_CLASSES.map(item => item.color),
  [0, 10 / 90, 20 / 90, 30 / 90, 40 / 90, 50 / 90, 60 / 90, 70 / 90, 80 / 90, 85 / 90, 1]);
registerScale(TERRAIN_SCALE, ['#0f172a', '#166534', '#a3a36b', '#e2e8f0', '#ffffff'], [0, .18, .45, .75, 1]);
registerScale(NDVI_SCALE, [...VEGETATION_RASTER_SCALES.ndvi.colors], [0, .25, .5, .75, 1]);
registerScale(NDII_SCALE, [...VEGETATION_RASTER_SCALES.ndii.colors], [0, .25, .5, .75, 1]);
registerScale(DRYNESS_SCALE, [...VEGETATION_RASTER_SCALES.dryness.colors], [0, .25, .5, .75, 1]);
const indexScaleName = (type: SupplementaryIndexType) => `nffis-${type.toLowerCase()}`;
for (const type of SUPPLEMENTARY_INDEX_TYPES) {
  const stops = indexColorStops(type);
  registerScale(indexScaleName(type), stops.map(stop => stop.color), stops.map(stop => stop.position));
}

function resolveRasterUrl(url: string) {
  return url.startsWith('/api/') ? `${API_BASE_URL}${url.slice('/api'.length)}` : url;
}

function fetchRasterSource(url: string): Promise<GeoTIFF> {
  const rasterUrl = resolveRasterUrl(url);
  const cached = rasterSourceCache.get(rasterUrl);
  if (cached) {
    rasterSourceCache.delete(rasterUrl);
    rasterSourceCache.set(rasterUrl, cached);
    return cached;
  }

  let fullBuffer: ArrayBuffer | undefined;
  // A few larger blocks avoid hundreds of authenticated PHP requests and
  // use a small compressed-block cache per open raster.
  const sourceOptions = { allowFullFile: true, maxRanges: 0, blockSize: 4 * 1024 * 1024, cacheSize: 4 };
  const request = fromCustomClient({
    url: rasterUrl,
    async request(options = {}) {
      const headers = new Headers(options.headers);
      const range = headers.get('Range')?.match(/^bytes=(\d+)-(\d+)$/);
      // Servers without Range support are downloaded once, then sliced locally.
      if (fullBuffer && range) {
        const start = Number(range[1]), end = Math.min(Number(range[2]), fullBuffer.byteLength - 1);
        return { ok: true, status: 206,
          getHeader: (name: string) => name.toLowerCase() === 'content-range' ? `bytes ${start}-${end}/${fullBuffer!.byteLength}` : name.toLowerCase() === 'content-type' ? 'image/tiff' : undefined,
          getData: async () => fullBuffer!.slice(start, end + 1),
        };
      }
      headers.set('Accept', 'application/json, image/tiff');
      headers.set('X-Requested-With', 'XMLHttpRequest');
      const response = await fetch(rasterUrl, { ...options, credentials: 'include', headers });
      if (response.status === 401 || response.status === 419) {
        window.dispatchEvent(new Event(AUTH_INVALIDATED_EVENT));
        throw new Error('auth_required');
      }
      if (response.status === 403) throw new Error('forbidden');
      if (response.status === 404) throw new Error('missing_raster');
      if (!response.ok) throw new Error(`COG request failed (${response.status})`);
      let data: Promise<ArrayBuffer> | undefined;
      return { ok: response.ok, status: response.status,
        getHeader: (name: string) => response.headers.get(name) ?? undefined,
        getData: () => data ??= response.arrayBuffer().then(buffer => {
          if (response.status === 200) fullBuffer = buffer;
          if (range && Number(range[1]) !== 0) return buffer;
          const header = new Uint8Array(buffer, 0, Math.min(buffer.byteLength, 4));
          const isTiff = header.length === 4 && (
            (header[0] === 0x49 && header[1] === 0x49 && (header[2] === 0x2a || header[2] === 0x2b) && header[3] === 0x00) ||
            (header[0] === 0x4d && header[1] === 0x4d && header[2] === 0x00 && (header[3] === 0x2a || header[3] === 0x2b))
          );
          if (!isTiff) {
            const contentType = response.headers.get('content-type') || 'unknown content type';
            throw new Error(`COG response is not a TIFF (${contentType}; ${buffer.byteLength} bytes).`);
          }
          return buffer;
        }),
      };
    },
  }, sourceOptions)
    .catch(error => {
      rasterSourceCache.delete(rasterUrl);
      throw error;
    });

  rasterSourceCache.set(rasterUrl, request);
  while (rasterSourceCache.size > RASTER_SOURCE_CACHE_LIMIT) {
    const oldest = rasterSourceCache.keys().next().value as string | undefined;
    if (!oldest) break;
    rasterSourceCache.delete(oldest);
  }
  return request;
}

export function preloadCogRaster(url: string) {
  void fetchRasterSource(url).catch(() => undefined);
}

export interface CogRasterStyle {
  scale: 'fwi' | 'worldcover' | 'terrain' | 'ndvi' | 'ndii' | 'dryness' | 'angstrom' | 'gfdi' | 'kbdi';
  min: number;
  max: number;
  smooth?: boolean;
  fullExtent?: boolean;
}

interface CogRasterLayerProps {
  url: string;
  pane: string;
  style: CogRasterStyle;
  opacity?: number;
  /** Polygons that retain raster pixels; everything outside is transparent. */
  boundaryMask?: GeoJSON.FeatureCollection;
  onLoadingChange?: (loading: boolean) => void;
  onError?: (message: string | null) => void;
  onFrameReady?: (url: string) => void;
}

export function CogRasterLayer({ url, pane, style, opacity = .78, boundaryMask, onLoadingChange, onError, onFrameReady }: CogRasterLayerProps) {
  const map = useMap();
  const [viewVersion, setViewVersion] = useState(0);
  const layerRef = useRef<any>(null);
  const releaseRef = useRef<(() => void) | null>(null);
  const requestVersionRef = useRef(0);
  const onFrameReadyRef = useRef(onFrameReady);
  onFrameReadyRef.current = onFrameReady;

  useEffect(() => {
    if (style.fullExtent) return;
    const update = () => setViewVersion(version => version + 1);
    map.on('moveend', update);
    return () => { map.off('moveend', update); };
  }, [map, style.fullExtent]);

  useEffect(() => {
    let cancelled = false;
    let pending: Awaited<ReturnType<typeof createLeafletRasterOverlay>> | null = null;
    const requestVersion = ++requestVersionRef.current;
    onLoadingChange?.(true);
    onError?.(null);
    fetchRasterSource(url)
      .then(async buffer => {
        if (cancelled || requestVersion !== requestVersionRef.current) return;
        const colorScale = {
          fwi: EFFIS_SCALE, worldcover: WORLD_COVER_SCALE, terrain: TERRAIN_SCALE,
          ndvi: NDVI_SCALE, ndii: NDII_SCALE, dryness: DRYNESS_SCALE,
          angstrom: indexScaleName('ANGSTROM'), gfdi: indexScaleName('GFDI'), kbdi: indexScaleName('KBDI'),
        }[style.scale];
        const rendered = await createLeafletRasterOverlay(buffer, {
          colorScale, displayMin: style.min, displayMax: style.max, pane, opacity: 0,
          boundaryMask, smooth: style.smooth, alignFwiBoundary: style.fullExtent,
          viewport: style.fullExtent ? undefined : (() => { const bounds = map.getBounds().pad(.15); return { west: bounds.getWest(), south: bounds.getSouth(), east: bounds.getEast(), north: bounds.getNorth() }; })(),
        });
        if (cancelled || requestVersion !== requestVersionRef.current) { rendered.release(); return; }
        pending = rendered;
        // Keep the last day until the browser has decoded the replacement
        // image, not just until its TIFF has been fetched and rendered.
        rendered.layer.once('load', () => {
          if (cancelled || requestVersion !== requestVersionRef.current) return;
          const previousLayer = layerRef.current;
          const previousRelease = releaseRef.current;
          // Transparent rasters must not cross-fade on top of one another:
          // their opacity adds up into a dark viewport-shaped patch. Keep the
          // previous decoded image during loading, then swap in one JS turn.
          previousLayer?.remove?.();
          const image = rendered.layer.getElement();
          if (style.fullExtent && image && !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
            rendered.layer.setOpacity(opacity * .8);
            image.style.transition = 'opacity 200ms ease';
            window.requestAnimationFrame(() => rendered.layer.setOpacity(opacity));
          } else {
            rendered.layer.setOpacity(opacity);
          }
          layerRef.current = rendered.layer;
          releaseRef.current = rendered.release;
          pending = null;
          previousRelease?.();
          onLoadingChange?.(false);
          onFrameReadyRef.current?.(url);
        });
        rendered.layer.once('error', () => {
          rendered.layer.remove();
          rendered.release();
          pending = null;
          if (!cancelled) { onLoadingChange?.(false); onError?.('Unable to display raster image'); }
        });
        rendered.layer.addTo(map);
      })
      .catch(error => { rasterSourceCache.delete(resolveRasterUrl(url)); if (!cancelled && requestVersion === requestVersionRef.current) { console.error('Unable to render COG raster.', error); onLoadingChange?.(false); onError?.(error instanceof Error ? error.message : 'Unable to render raster'); } });
    return () => {
      cancelled = true;
      if (pending) { pending.layer.off('load error'); pending.layer.remove(); pending.release(); pending = null; }
    };
  }, [boundaryMask, map, onError, onLoadingChange, opacity, pane, style.fullExtent, style.max, style.min, style.scale, style.smooth, url, viewVersion]);

  useEffect(() => () => {
    requestVersionRef.current += 1;
    layerRef.current?.remove?.();
    layerRef.current = null;
    releaseRef.current?.();
    releaseRef.current = null;
    onLoadingChange?.(false);
  }, [onLoadingChange]);

  return null;
}

export const FWI_COG_STYLE: CogRasterStyle = { scale: 'fwi', min: 0, max: EFFIS_FWI_DISPLAY_MAX, smooth: true, fullExtent: true };

export function supplementaryIndexCogStyle(type: SupplementaryIndexType): CogRasterStyle {
  const { displayMin, displayMax } = SUPPLEMENTARY_INDICES[type];
  return { scale: type.toLowerCase() as CogRasterStyle['scale'], min: displayMin, max: displayMax, smooth: true, fullExtent: true };
}

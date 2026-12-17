import React, { useEffect, useMemo, useRef } from 'react';
import { useMap } from 'react-leaflet';
import { writeArrayBuffer } from 'geotiff';
import {
  createFwiRasterSurface,
  FWI_NO_DATA_VALUE,
  FWI_RASTER_HEIGHT,
  FWI_RASTER_WIDTH,
  type FwiRasterPoint,
} from '../../../lib/fwi/fwiRasterSurface';
import { createLeafletRasterOverlay } from '../../../lib/gis/leafletRasterOverlay';
import { validateGeneratedRaster } from '../../../lib/gis/rasterValidation';

export type { FwiRasterPoint } from '../../../lib/fwi/fwiRasterSurface';

interface FWIGeoTiffLayerProps<TPoint extends FwiRasterPoint> {
  points: TPoint[];
  visible: boolean;
  valueAccessor: (point: TPoint) => number;
  cellValueTransform?: (value: number, lat: number, lng: number) => number;
  displayMin: number;
  displayMax: number;
  colorScaleName?: string;
  rasterBounds?: {
    west: number;
    east: number;
    south: number;
    north: number;
  };
  rasterMask?: GeoJSON.FeatureCollection;
  debugLabel?: string;
  opacity?: number;
  influenceRadius?: number;
  pane?: string;
  onRenderComplete?: () => void;
  onFrameReady?: () => void;
}

export const FWIGeoTiffLayer = <TPoint extends FwiRasterPoint>({
  points,
  visible,
  valueAccessor,
  cellValueTransform,
  displayMin,
  displayMax,
  colorScaleName,
  rasterBounds,
  rasterMask,
  debugLabel = colorScaleName || 'CustomScale',
  opacity = 0.72,
  influenceRadius = 0.42,
  pane,
  onRenderComplete,
  onFrameReady,
}: FWIGeoTiffLayerProps<TPoint>) => {
  const map = useMap();
  const layerRef = useRef<any>(null);
  const releaseRef = useRef<(() => void) | null>(null);
  const mountedRef = useRef(true);
  const onFrameReadyRef = useRef(onFrameReady);
  onFrameReadyRef.current = onFrameReady;
  const logPrefix = `[FWI DEBUG][${debugLabel}]`;
  const serializedPoints = useMemo(
    () =>
      points
        .map((point) => `${point.id}:${point.lat.toFixed(4)}:${point.lng.toFixed(4)}:${valueAccessor(point).toFixed(4)}`)
        .join('|'),
    [points, valueAccessor]
  );

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  useEffect(() => {
    if (!visible || points.length === 0) return;
    return () => {
      layerRef.current?.remove();
      layerRef.current = null;
      releaseRef.current?.();
      releaseRef.current = null;
    };
  }, [map, visible, points.length > 0]);

  useEffect(() => {
    if (!visible || points.length === 0) return;
    let cancelled = false;
    let pending: Awaited<ReturnType<typeof createLeafletRasterOverlay>> | null = null;

    const createRasterLayer = async () => {
      const values = points.map((point) => valueAccessor(point));
      console.info(logPrefix, 'createRasterLayer()', {
        visible,
        pointsLength: points.length,
        valueMin: Math.min(...values),
        valueMax: Math.max(...values),
        displayMin,
        displayMax,
        colorScaleName,
        influenceRadius,
        rasterBounds,
        mapSize: map.getSize(),
      });

      const rasterStartedAt = performance.now();
      const raster = createFwiRasterSurface(points, valueAccessor, influenceRadius, rasterBounds, rasterMask, cellValueTransform);
      // The underlying indices may legitimately exceed the legend maximum
      // (especially in test mode). Persist display-ready pixels in the GeoTIFF
      // so validation and the renderer agree on the declared colour range.
      for (let index = 0; index < raster.data.length; index += 1) {
        if (raster.data[index] !== FWI_NO_DATA_VALUE) {
          raster.data[index] = Math.min(displayMax, Math.max(displayMin, raster.data[index]));
        }
      }
      const rasterValidation = validateGeneratedRaster(
        raster.data,
        FWI_NO_DATA_VALUE,
        raster,
        [displayMin, displayMax],
      );
      if (!rasterValidation.valid) {
        throw new Error(`Generated raster validation failed: ${rasterValidation.errors.join(' ')}`);
      }
      let validCellCount = 0;
      let rasterMin = Infinity;
      let rasterMax = -Infinity;
      for (const value of raster.data) {
        if (value === FWI_NO_DATA_VALUE) continue;
        validCellCount += 1;
        if (value < rasterMin) rasterMin = value;
        if (value > rasterMax) rasterMax = value;
      }
      console.info(logPrefix, 'raster surface ready', {
        bounds: {
          west: raster.west,
          east: raster.east,
          south: raster.south,
          north: raster.north,
        },
        validCellCount,
        rasterMin: validCellCount ? rasterMin : null,
        rasterMax: validCellCount ? rasterMax : null,
        grid: `${raster.width}x${raster.height}`,
        generationMs: Math.round(performance.now() - rasterStartedAt),
      });

      const pixelWidth = (raster.east - raster.west) / FWI_RASTER_WIDTH;
      const pixelHeight = (raster.north - raster.south) / FWI_RASTER_HEIGHT;
      const arrayBuffer = await writeArrayBuffer(raster.data, {
        GeographicTypeGeoKey: 4326,
        GDAL_NODATA: String(FWI_NO_DATA_VALUE),
        height: FWI_RASTER_HEIGHT,
        width: FWI_RASTER_WIDTH,
        ModelPixelScale: [pixelWidth, pixelHeight, 0],
        ModelTiepoint: [0, 0, 0, raster.west, raster.north, 0],
      });

      if (cancelled || !mountedRef.current) {
        return;
      }

      const rendered = await createLeafletRasterOverlay(arrayBuffer, {
        colorScale: colorScaleName || 'viridis',
        displayMin,
        displayMax,
        opacity: 0,
        pane,
        bounds: { west: raster.west, east: raster.east, south: raster.south, north: raster.north },
        boundaryMask: rasterMask,
        smooth: true,
      });
      if (cancelled || !mountedRef.current) { rendered.release(); return; }
      pending = rendered;
      rendered.layer.once('load', () => {
        if (cancelled) return;
        layerRef.current?.remove();
        releaseRef.current?.();
        layerRef.current = rendered.layer;
        releaseRef.current = rendered.release;
        pending = null;
        rendered.layer.setOpacity(opacity * .8);
        const image = rendered.layer.getElement();
        if (image && !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
          image.style.transition = 'opacity 200ms ease';
          window.requestAnimationFrame(() => rendered.layer.setOpacity(opacity));
        } else {
          rendered.layer.setOpacity(opacity);
        }
        onRenderComplete?.();
        onFrameReadyRef.current?.();
      });
      rendered.layer.once('error', () => {
        rendered.layer.remove();
        rendered.release();
        pending = null;
        onRenderComplete?.();
      });
      rendered.layer.addTo(map);
    };

    createRasterLayer().catch((error) => {
      console.error(logPrefix, 'Failed to create FWI GeoTIFF layer.', error);
      if (!cancelled) onRenderComplete?.();
    });

    return () => {
      cancelled = true;
      if (pending) {
        pending.layer.off();
        pending.layer.remove();
        pending.release();
      }
    };
  }, [
    colorScaleName,
    cellValueTransform,
    displayMax,
    displayMin,
    influenceRadius,
    map,
    opacity,
    onRenderComplete,
    pane,
    points,
    rasterBounds,
    rasterMask,
    serializedPoints,
    valueAccessor,
    visible,
  ]);

  return null;
};

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { GeoJSON, useMap, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import type {
  DatasetLayer,
  DatasetLayerCategoryStyle,
  DatasetLayerFilterState,
} from '../../../../services/datasetService';
import { datasetStrokeDashArray, fetchDatasetLayerFeatures } from '../../../../services/datasetService';
import { scheduleGeoJsonRequest } from '../../../../lib/gis/datasetLayerLoading';

interface DatasetGeoJsonLayerProps {
  layer: DatasetLayer;
  filters?: DatasetLayerFilterState;
  pane: string;
  refreshKey?: number;
  onPolygonClick?: (layerId: number, feature: GeoJSON.Feature) => void;
  onLoadingChange?: (layerId: number, isLoading: boolean) => void;
  onFeaturesLoaded?: (layerId: number, features: GeoJSON.FeatureCollection | null) => void;
}

function bboxForMap(map: L.Map): string {
  const bounds = map.getBounds();

  return [
    bounds.getWest(),
    bounds.getSouth(),
    bounds.getEast(),
    bounds.getNorth(),
  ].map((value) => value.toFixed(6)).join(',');
}

const OPENSTREETMAP_ATTRIBUTION = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a> (ODbL)';

function viewportIntersectsLayer(map: L.Map, layer: DatasetLayer): boolean {
  const layerBounds = layer.bounds;
  if (!layerBounds) return true;

  const values = [layerBounds.minx, layerBounds.miny, layerBounds.maxx, layerBounds.maxy];
  if (!values.every(Number.isFinite)) return true;

  const viewport = map.getBounds();
  return !(
    viewport.getEast() < layerBounds.minx
    || viewport.getWest() > layerBounds.maxx
    || viewport.getNorth() < layerBounds.miny
    || viewport.getSouth() > layerBounds.maxy
  );
}

function toleranceForZoom(zoom: number): number {
  if (zoom <= 7) return 0.003;
  if (zoom <= 9) return 0.0012;
  if (zoom <= 11) return 0.00035;

  return 0;
}

function escapeHtml(value: unknown): string {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function propertyLabel(key: string): string {
  return key
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (character) => character.toUpperCase());
}

function categoryForFeature(layer: DatasetLayer, feature: GeoJSON.Feature): DatasetLayerCategoryStyle | null {
  const style = layer.style || {};
  if (style.renderer !== 'categorized' || !style.categorized?.field) {
    return null;
  }

  const properties = (feature.properties || {}) as Record<string, unknown>;
  const value = String(properties[style.categorized.field] ?? '');

  return style.categorized.categories.find((category) => String(category.value) === value) || null;
}

function visualColor(layer: DatasetLayer, feature: GeoJSON.Feature): string {
  const category = categoryForFeature(layer, feature);

  return category?.fillColor
    || category?.color
    || layer.style.markerColor
    || layer.style.color
    || layer.style.fillColor
    || '#60a5fa';
}

function pathStyleForFeature(layer: DatasetLayer, feature: GeoJSON.Feature, pane: string): L.PathOptions {
  const style = layer.style || {};
  const category = categoryForFeature(layer, feature);

  if (style.renderer === 'none' || category?.enabled === false) {
    return {
      pane,
      opacity: 0,
      fillOpacity: 0,
      weight: 0,
    };
  }

  const categoryColor = category?.color || category?.fillColor;
  const categoryFill = category?.fillColor || category?.color;
  const weight = category?.weight ?? style.weight ?? (layer.geometry_family === 'line' ? 2 : 1.4);

  return {
    pane,
    color: categoryColor || style.color || style.markerColor || '#2563eb',
    fillColor: categoryFill || style.fillColor || style.color || '#93c5fd',
    fillOpacity: category?.fillOpacity ?? style.fillOpacity ?? (layer.geometry_family === 'polygon' ? 0.22 : 0),
    opacity: category?.opacity ?? style.opacity ?? 0.86,
    weight,
    dashArray: datasetStrokeDashArray(style.strokePattern, weight),
  };
}

function tooltipHtml(layer: DatasetLayer, feature: GeoJSON.Feature): string {
  const properties = (feature.properties || {}) as Record<string, unknown>;
  const rows = Object.entries(properties)
    .filter(([key, value]) => key !== 'id' && value !== null && value !== undefined && String(value) !== '')
    .slice(0, 6)
    .map(([key, value]) => `
      <div style="display:grid;grid-template-columns:96px 1fr;gap:8px;font-size:11px;line-height:1.35;">
        <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:#64748b;font-weight:700;">${escapeHtml(propertyLabel(key))}</span>
        <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:#e2e8f0;">${escapeHtml(value)}</span>
      </div>
    `)
    .join('');

  const color = visualColor(layer, feature);

  return `
    <div style="min-width:192px;max-width:288px;border:1px solid #334155;background:#020617;color:#e2e8f0;padding:12px;border-radius:6px;box-shadow:0 20px 50px rgba(0,0,0,.45);">
      <div style="display:flex;align-items:center;gap:8px;border-bottom:1px solid #1e293b;padding-bottom:8px;margin-bottom:8px;">
        <span style="width:10px;height:10px;border-radius:999px;background:${escapeHtml(color)};flex:0 0 auto;"></span>
        <span style="font-size:11px;font-weight:900;letter-spacing:.16em;text-transform:uppercase;color:white;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${escapeHtml(layer.display_name)}</span>
      </div>
      <div style="display:flex;flex-direction:column;gap:4px;">${rows}</div>
    </div>
  `;
}

export const DatasetGeoJsonLayer: React.FC<DatasetGeoJsonLayerProps> = ({
  layer,
  filters,
  pane,
  refreshKey = 0,
  onPolygonClick,
  onLoadingChange,
  onFeaturesLoaded,
}) => {
  const map = useMap();
  const [bbox, setBbox] = useState(() => bboxForMap(map));
  const [zoom, setZoom] = useState(() => map.getZoom());
  const [featureCollection, setFeatureCollection] = useState<GeoJSON.FeatureCollection | null>(null);
  const [renderedRequest, setRenderedRequest] = useState(0);
  const requestSequence = useRef(0);
  const filterKey = useMemo(() => JSON.stringify(filters || {}), [filters]);
  const styleKey = useMemo(() => JSON.stringify(layer.style || {}), [layer.style]);

  useEffect(() => {
    if (!layer.source_driver?.includes('OpenStreetMap')) return;
    map.attributionControl?.addAttribution(OPENSTREETMAP_ATTRIBUTION);
    return () => map.attributionControl?.removeAttribution(OPENSTREETMAP_ATTRIBUTION);
  }, [layer.source_driver, map]);

  useMapEvents({
    moveend: () => setBbox(bboxForMap(map)),
    zoomend: () => {
      setZoom(map.getZoom());
      setBbox(bboxForMap(map));
    },
  });

  useEffect(() => {
    if ((layer.min_zoom != null && zoom < layer.min_zoom) || !viewportIntersectsLayer(map, layer)) {
      setFeatureCollection(null);
      onFeaturesLoaded?.(layer.id, null);
      onLoadingChange?.(layer.id, false);
      return;
    }

    const controller = new AbortController();
    const requestId = ++requestSequence.current;
    onLoadingChange?.(layer.id, true);

    const requestTimeoutId = window.setTimeout(() => controller.abort(), 20_000);
    const debounceTimeoutId = window.setTimeout(() => {
      scheduleGeoJsonRequest(() => fetchDatasetLayerFeatures(layer.id, {
        bbox,
        filters,
        limit: 1800,
        tolerance: toleranceForZoom(map.getZoom()),
        signal: controller.signal,
      }), controller.signal)
        .then((data) => {
          if (!controller.signal.aborted && requestSequence.current === requestId) {
            setFeatureCollection(data);
            setRenderedRequest(requestId);
            onFeaturesLoaded?.(layer.id, data);
          }
        })
        .catch((error) => {
          if (!controller.signal.aborted && requestSequence.current === requestId) {
            console.error(`Failed to fetch dataset layer ${layer.id}`, error);
          }
        })
        .finally(() => {
          window.clearTimeout(requestTimeoutId);
          if (!controller.signal.aborted && requestSequence.current === requestId) {
            onLoadingChange?.(layer.id, false);
          } else if (requestSequence.current === requestId) {
            onLoadingChange?.(layer.id, false);
          }
        });
    }, 140);

    return () => {
      controller.abort();
      window.clearTimeout(debounceTimeoutId);
      window.clearTimeout(requestTimeoutId);
      onLoadingChange?.(layer.id, false);
    };
  }, [bbox, filterKey, layer, map, filters, refreshKey, zoom, onLoadingChange, onFeaturesLoaded]);

  if (!featureCollection || featureCollection.features.length === 0) {
    return null;
  }

  return (
    <GeoJSON
      key={`${layer.id}-${renderedRequest}-${styleKey}`}
      data={featureCollection as any}
      pane={pane}
      style={(feature) => pathStyleForFeature(layer, feature as GeoJSON.Feature, pane)}
      pointToLayer={(feature, latlng) => {
        const category = categoryForFeature(layer, feature as GeoJSON.Feature);
        const hidden = layer.style.renderer === 'none' || category?.enabled === false;

        return L.circleMarker(latlng, {
          pane,
          radius: hidden ? 0 : layer.style.radius || 5,
          color: category?.color || layer.style.strokeColor || '#0f172a',
          weight: hidden ? 0 : category?.weight ?? 1.5,
          fillColor: category?.fillColor || category?.color || layer.style.markerColor || layer.style.color || '#2563eb',
          fillOpacity: hidden ? 0 : category?.fillOpacity ?? layer.style.opacity ?? 0.92,
          opacity: hidden ? 0 : layer.style.opacity ?? 0.92,
        }) as any;
      }}
      onEachFeature={(feature, leafletLayer) => {
        if (!onPolygonClick) {
          leafletLayer.bindPopup(tooltipHtml(layer, feature as GeoJSON.Feature), { autoPan: false });
        }

        if (onPolygonClick) {
          leafletLayer.on('click', (event: L.LeafletMouseEvent) => {
            L.DomEvent.stopPropagation(event.originalEvent);
            onPolygonClick(layer.id, feature as GeoJSON.Feature);
          });
        }
      }}
    />
  );
};

import { formatUiDate } from '../../lib/i18n/uiText';
import {tr, useTr } from '../../lib/i18n/uiText';

import React, { useEffect, useState, useCallback, useMemo, useRef } from 'react';
import { MapContainer, Marker, LayerGroup, GeoJSON, Popup, useMap, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet.heat';
import { Layers, Waves, Flame, Globe2, Sun, Moon, Wind, Thermometer, Loader2, Navigation as NavIcon, Settings2, Info, ChevronRight, Check, Settings, Map as MapIcon, Satellite, Mountain, Leaf, X, Trash2, Trees, ShieldCheck, LandPlot, ThermometerSun, CloudRain, Droplets, Zap, Umbrella, Cloud, Eye, ArrowUp, Calendar, Clock, AlertTriangle, Sunrise, Sunset, Gauge, Navigation, Fan, Layers as LayersIcon, Sprout, SunDim, MoveUp, Radar, MapPin } from 'lucide-react';
import { BIH_CENTER, MOCK_FORESTS, TRANSLATIONS, REGION_STYLES } from '../../constants';
import { PROTECTED_AREA_COLOR, protectedAreaCollection, protectedAreaLabel } from '../../lib/gis/protectedAreas';
import { IncidentReport, IncidentType, MapLayer, Language, RegionType, OpenMeteoResponse, ForestRegion } from '../../types';
import type { FirefighterStationType } from '../../firefighterData';
import { MapControls } from './MapControls';
import { MapScaleControl } from './MapScaleControl';
import { BosnianFwiDateControls, archiveFwiDateRange, defaultFwiDateRange, filterFwiProducts, FwiDateRangePicker, FwiDateTimeline, type FwiDateRange } from './FwiDateTimeline';
import { OperationalBaseLayers } from './OperationalBaseLayers';
import { ForestHoverCard } from './ForestHoverCard';
import { FIREFIGHTER_STATION_STYLE } from './firefighterStationUi';
import { AngstromHeatLayer } from '../Layers/FWI/AngstromHeatLayer';
import { GFIHeatLayer } from '../Layers/FWI/GFIHeatLayer';
import { KBDIHeatLayer } from '../Layers/FWI/KBDIHeatLayer';
import { BosnianFwiImageLayer } from '../Layers/FWI/BosnianFwiImageLayer';
import { FireIntelligenceCogLayer } from '../Layers/FWI/FireIntelligenceCogLayer';
import { AWSFBiHLayer } from './layers/AWS/AWSFBiHLayer';
import { AWSRsLayer } from './layers/AWS/AWSRsLayer';
import { DatasetGeoJsonLayer } from './layers/Datasets/DatasetGeoJsonLayer';
import { DatasetVectorTileLayer } from './layers/Datasets/DatasetVectorTileLayer';
import { DatasetRasterLayer } from './layers/Datasets/DatasetRasterLayer';
import { shouldUseVectorTiles } from '../../lib/gis/datasetLayerLoading';
import { DatasetGeoEditorLayer } from './layers/Datasets/DatasetGeoEditorLayer';
import { DatasetEditorDataLoader } from './layers/Datasets/DatasetEditorDataLoader';
import { LiveWindVectorLayer } from './layers/Wind/LiveWindVectorLayer';
import { FireMonitoringLayer } from '../Layers/Incidents/FireMonitoringLayer';
import { PyretechnicsScenarioLayer } from '../Layers/Incidents/PyretechnicsScenarioLayer';
import { fetchDailyIndexAvailability, type FireEventProperties, type FireWeatherProduct } from '../../services/fireMonitoringService';
import { indexCssGradient, indexTicks, SUPPLEMENTARY_INDICES, timelineIndexType, type DailyIndexType } from '../../lib/fwi/supplementaryIndices';
import { fetchDatasetLayerFeatures, type DatasetLayer, type DatasetLayerFilterState } from '../../services/datasetService';
import type { GeoEditorMode, Position } from '../../lib/gis/geoEditor';
import type { MapPerformanceMetrics } from '../../lib/gis/mapRendererPoc';
import { BH_FWI_CSS_GRADIENT } from '../../lib/fwi/bhFwiColorScale';
import './fwi-location-cursor.css';
import { LocationFwiReadout } from './LocationFwiReadout';
import { FwiLoadingOverlay } from './FwiLoadingOverlay';
import { FwiMapNavigation } from './FwiMapNavigation';
import { LeafletPopupPlacement } from './LeafletPopupPlacement';
import { weatherForecastIcon } from './weatherForecastIcon';
import { FwiScaleLabels, FWI_LEGEND_SCALE, IndexScaleLabels } from './FwiScaleLabels';
import { classifyEffisFwi, EFFIS_FWI_DISPLAY_MAX, EFFIS_FWI_TICKS } from '../../lib/fwi/effisFwiScale';
import { calculateBosnianFwi } from '../../lib/fwi/bosnianFwi';
import { fetchBosnianFwiImage, fetchBosnianFwiSurface, sarajevoDate } from '../../services/fwiCalculationService';
import { FOREST_RASTER_LAYERS } from '../../lib/gis/forestRasterLayers';
import { ValidatedForestWmsLayer } from '../Layers/Forest/ValidatedForestWmsLayer';
import {
  EXTERNAL_BASE_LAYERS,
  gibsObservationDate,
  usesPlainBaseLayer,
} from '../../lib/gis/externalMapLayers';

const GlobalLeaflet = (L as any).default || L;
const FIRE_HEAT_GRADIENT = {
  0.12: '#fde68a',
  0.32: '#fb923c',
  0.62: '#ef4444',
  1.0: '#7f1d1d',
};
const FLOOD_HEAT_GRADIENT = {
  0.2: '#60a5fa',
  0.45: '#3b82f6',
  0.7: '#2563eb',
  1.0: '#1e3a8a',
};
const FWI_OVERLAY_PANE = 'fwi-overlay-pane';
const METEOBLUE_OVERLAY_PANE = 'meteoblue-overlay-pane';
const DATASET_LAYER_PANE = 'dataset-layer-pane';
const FOREST_RASTER_PANE = 'forest-raster-pane';

/**
 * Creates the custom panes the map layers draw into.
 *
 * This must run before any child layer mounts. React flushes child effects
 * before the parent's, so creating the panes in a parent effect left dataset
 * layers calling `map.getPane(DATASET_LAYER_PANE)` on a pane that did not exist
 * yet: on a first visit the features were still loading and the pane won the
 * race, but on a return to the map the cached features mounted immediately and
 * Leaflet crashed in `_initContainer` (appendChild of undefined), blanking the
 * whole app. The map ref callback runs in the commit phase, before those
 * effects, so the panes are always there.
 */
const ensureMapPanes = (map: L.Map) => {
  const ensurePane = (name: string, zIndex: number, pointerEvents = 'none') => {
    const pane = map.getPane(name) ?? map.createPane(name);
    pane.style.zIndex = `${zIndex}`;
    pane.style.pointerEvents = pointerEvents;
  };

  // Interactive database vectors must remain above analytical heat/raster panes.
  // The former firefighter-density GeoJSON used Leaflet's overlay pane (z-index
  // 400); placing migrated dataset polygons below FWI made them appear missing.
  ensurePane(DATASET_LAYER_PANE, 410, 'auto');
  ensurePane(FOREST_RASTER_PANE, 350);
  ensurePane(FWI_OVERLAY_PANE, 360);
  ensurePane(METEOBLUE_OVERLAY_PANE, 380);
};

const WORLD_COUNTRIES_SERVICE_URL ='https://services.arcgis.com/P3ePLMYs2RVChkJx/arcgis/rest/services/World_Countries/FeatureServer/0/query';

const CountryBorderReference: React.FC<{ visible: boolean }> = ({ visible }) => {
  const map = useMap();
  const [countries, setCountries] = useState<GeoJSON.FeatureCollection | null>(null);

  useEffect(() => {
    if (!visible) {
      setCountries(null);
      return;
    }

    let controller: AbortController | null = null;
    let requestTimer: number | null = null;

    const loadCountries = () => {
      controller?.abort();
      controller = new AbortController();

      const bounds = map.getBounds();
      const longitudePerPixel = 360 / (256 * 2 ** map.getZoom());
      const params = new URLSearchParams({
        where: '1=1',
        geometry: `${bounds.getWest()},${bounds.getSouth()},${bounds.getEast()},${bounds.getNorth()}`,
        geometryType: 'esriGeometryEnvelope',
        inSR: '4326',
        spatialRel: 'esriSpatialRelIntersects',
        outFields: 'COUNTRY,ISO_CC',
        returnGeometry: 'true',
        outSR: '4326',
        maxAllowableOffset: String(Math.max(0.0001, longitudePerPixel * 0.5)),
        f: 'geojson',
      });

      fetch(`${WORLD_COUNTRIES_SERVICE_URL}?${params.toString()}`, { signal: controller.signal })
        .then((response) => {
          if (!response.ok) throw new Error(`Country border request failed (${response.status})`);
          return response.json() as Promise<GeoJSON.FeatureCollection>;
        })
        .then((data) => setCountries(data))
        .catch((error) => {
          if (error instanceof DOMException && error.name === 'AbortError') return;
          console.warn('Unable to load country border reference.', error);
        });
    };

    const queueLoad = () => {
      if (requestTimer !== null) window.clearTimeout(requestTimer);
      requestTimer = window.setTimeout(loadCountries, 150);
    };

    loadCountries();
    map.on('moveend', queueLoad);

    return () => {
      controller?.abort();
      if (requestTimer !== null) window.clearTimeout(requestTimer);
      map.off('moveend', queueLoad);
    };
  }, [map, visible]);

  if (!countries?.features.length) return null;

  return (
    <GeoJSON
      key={`country-borders-${countries.features.map((feature) => feature.properties?.ISO_CC).join('|')}`}
      data={countries as any}
      style={{ color: '#64748b', fillOpacity: 0, opacity: 0.9, weight: 1.25 }}
    />
  );
};

// --- ICONS & STYLES ---
const ICON_PATHS: Record<string, string> = {
  tree: `<path d="M12 19v3"/><path d="M12 19h-3a9 9 0 0 1 0-18h6a9 9 0 0 1 0 18h-3"/>`,
  pine: `<path d="m8 14 4-9 4 9"/><path d="m10 14-3 9"/><path d="m14 14 3 9"/>`,
  mixed: `<path d="M10 10v.2A3 3 0 0 1 8.9 16v0H5v0h0a3 3 0 0 1-1-5.8V10a3 3 0 0 1 6 0Z"/><path d="M7 16v6"/><path d="M13 19v3"/><path d="M12 19h8.3a1 1 0 0 0 .7-1.7L18 14h.3a1 1 0 0 0 .7-1.7L16 9h.2a1 1 0 0 0 .9-1.7l-2.6-5a1 1 0 0 0-1.8 0l-2.6 5a1 1 0 0 0 .9 1.7h.2l-1.4 2.5"/>`,
  shrub: `<path d="M12 22v-9"/><path d="M6.06 14a4 4 0 0 1 7.15-2.73"/><path d="M12.8 11.27a4 4 0 0 1 5.14 8.73"/><path d="M18.66 16.32a4 4 0 0 1-1.37 5.68"/><path d="M4.69 13.9a4 4 0 0 0-.25 7.84"/>`,
  sprout: `<path d="M7 20h10"/><path d="M10 20c5.5-2.5.8-6.4 3-10"/><path d="M9.5 9.4c1.1.8 1.8 2.2 2.3 3.7-2 .5-3.5 1.3-3.5 1.3s-.9-2.4 0-4.6c.9-2.1 2.2-2 2.2-2"/>`,
  trash: `<path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/><line x1="10" x2="10" y1="11" y2="17"/><line x1="14" x2="14" y1="11" y2="17"/>`,
  shield: `<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10"/><path d="m9 12 2 2 4-4"/>`
};

const getRegionIcon = (type: RegionType) => {
  const style = REGION_STYLES[type];
  const color = style.color;
  const path = ICON_PATHS[style.iconType] || ICON_PATHS.tree;
  const iconSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">${path}</svg>`;
  return GlobalLeaflet.divIcon({
    html: `<div class="flex items-center justify-center w-8 h-8 bg-slate-950 rounded-full border-2 border-[${color}] shadow-2xl hover:scale-110 transition-transform" style="border-color: ${color}">${iconSvg}</div>`,
    className: '',
    iconSize: [32, 32],
    iconAnchor: [16, 16],
  });
};

const UserIcon = GlobalLeaflet.divIcon({
  html: `<div class="relative flex items-center justify-center"><div class="absolute w-8 h-8 bg-blue-500 rounded-full animate-ping opacity-20"></div><div class="relative w-4 h-4 bg-blue-500 rounded-full border-2 border-white shadow-xl"></div></div>`,
  className: '',
  iconSize: [32, 32],
  iconAnchor: [16, 16]
});

const FIREFIGHTER_SVG_PATH = "M447.914,152.582c7.106-21.525-11.432-27.796-32.816-25.646c-13.67,1.371-34.454,10.077-44.728,5.034 c0,0-5.791-92.214-82.374-107.625v34.745h-7.524c-0.78-0.157-1.529-0.331-2.324-0.464V7.784c0-4.302-4.168-7.784-9.297-7.784H256 h-12.85c-5.129,0-9.297,3.482-9.297,7.784v50.843c-0.796,0.134-1.544,0.307-2.324,0.464h-7.524V24.346 c-76.582,15.41-82.374,107.625-82.374,107.625c-10.274,5.042-31.058-3.664-44.728-5.034c-21.384-2.151-39.923,4.12-32.816,25.646 c4.9,14.852,24.55,27.284,46.359,36.857c9.809,4.302,20.572,7.769,30.854,10.519c-0.433,2.032-0.678,4.215-0.678,6.555 c0,4.325,0.741,9.186,2.34,14.772c4.215,14.686,8.021,24.172,12.953,31.13c2.458,3.458,5.263,6.232,8.321,8.344 c1.851,1.292,3.773,2.285,5.712,3.16c4.436,20.524,13.914,34.95,22.36,45.295l-0.275-0.032c-4.46-0.007-8.588,1.142-12.031,3.026 c-5.193,2.853-8.833,7.138-11.228,11.566c-2.38,4.475-3.64,9.076-3.664,13.552c0,6.106,0,15.49,0,21.352 c-7.383,2.308-21.596,7.076-36.771,13.914c-10.96,4.956-22.407,10.976-32.24,18.106c-9.793,7.169-18.192,15.395-22.36,25.7 c-5.563,13.977-7.335,25.614-7.335,34.636c-0.008,13.536,3.986,21.052,4.49,21.903l0.733,1.3l1.198,0.899 c0.969,0.756,26.11,19.13,90.268,29.324c26.512,4.531,57.878,7.532,92.907,7.54c34.438,0,65.316-2.923,91.552-7.319 c65.166-10.156,90.647-28.79,91.616-29.546l1.206-0.899l0.732-1.3c0.504-0.858,4.492-8.367,4.484-21.903 c0.008-9.022-1.765-20.659-7.328-34.636c-4.168-10.305-12.566-18.531-22.36-25.7c-14.749-10.684-33.162-18.925-48.021-24.677 c-8.808-3.396-16.27-5.862-20.99-7.336c0-5.87,0-15.253,0-21.36c-0.008-2.994-0.59-6.012-1.663-9.045 c-1.622-4.522-4.348-9.1-8.54-12.787c-4.152-3.688-10.006-6.343-16.719-6.312l-0.276,0.032 c8.447-10.345,17.925-24.771,22.36-45.295c1.938-0.875,3.861-1.868,5.712-3.16c4.609-3.176,8.517-7.792,11.834-14.072 c3.333-6.303,6.287-14.371,9.439-25.401c1.6-5.594,2.332-10.447,2.332-14.78c0.008-2.332-0.244-4.523-0.67-6.555 c10.282-2.758,21.044-6.209,30.853-10.511C423.363,179.866,443.013,167.434,447.914,152.582z M221.672,113.298 C247.672,106.01,256,87.282,256,87.282s8.328,18.728,34.328,26.016v33.296c0,0-14.56,22.88-34.328,26.008 c-19.768-3.128-34.328-26.008-34.328-26.008V113.298z M150.738,185.965c-1.993,1.229-3.884,3.16-5.554,5.436 c-7.627-3.396-13.354-6.5-16.294-8.58c-9.384-6.642-3.948-12.661,11.677-4.412c4.175,2.206,8.375,4.302,12.63,6.287 C152.393,185.043,151.581,185.452,150.738,185.965z M246.16,492.121c-27.742-0.473-54.561-2.773-79.758-7.066 c-47.43-7.54-71.555-19.619-79.112-24.015c-0.551-2.001-1.197-5.358-1.197-9.999c0-7.366,1.678-15.529,4.83-24.235 c46.225,9.29,99.038,14.757,155.238,15.34V492.121z M246.16,375.83c-21.525-0.496-42.184-2.482-61.361-5.902v-32.602 c0.008-1.111,0.488-2.671,1.355-4.302c0.858-1.591,1.993-2.829,3.309-3.545c0.489-0.268,1.339-0.606,2.498-0.606 c0.85,0,2.088,0.134,3.806,0.74c5.112,1.804,11.582,2.93,16.104,3.561c5.058,0.701,10.935,1.276,17.444,1.686 c6.358,0.402,12.33,0.59,16.845,0.693V375.83z M421.086,426.798c3.136,8.682,4.821,16.852,4.821,24.219 c0,4.632-0.645,7.974-1.212,10.022c-7.628,4.444-32.083,16.695-80.176,24.188c-25.102,4.207-51.504,6.437-78.679,6.893v-49.975 C322.04,441.563,374.86,436.095,421.086,426.798z M319.914,328.872c1.993,0,3.254,0.945,3.702,1.347 c1.686,1.488,2.608,3.38,3.081,4.704c0.323,0.906,0.504,1.781,0.504,2.45v32.555c-19.178,3.42-39.836,5.406-61.361,5.902v-40.285 c8.698-0.189,22.636-0.732,34.328-2.379c4.499-0.623,10.991-1.757,16.12-3.577C317.581,329.132,318.866,328.872,319.914,328.872z M355.155,217.331c-3.978,14.008-7.548,22.171-10.826,26.694c-1.638,2.292-3.136,3.718-4.806,4.884 c-1.67,1.158-3.584,2.08-6.098,2.978l-3.956,1.402l-0.725,4.136c-4.617,25.867-17.948,40.426-27.796,51.386l-1.852,2.065v2.537 l-1.671,0.26c-11.487,1.615-25.787,2.095-34.21,2.237L256,315.966l-7.218-0.056c-4.727-0.071-11.306-0.26-18.231-0.701 c-5.389-0.339-10.976-0.843-15.978-1.536l-1.67-0.26v-2.537l-1.852-2.065c-9.849-10.96-23.18-25.519-27.797-51.386l-0.732-4.136 l-3.948-1.402c-2.513-0.899-4.428-1.82-6.099-2.978c-2.474-1.741-4.704-4.12-7.319-8.99c-2.584-4.846-5.318-12.086-8.312-22.588 c-1.315-4.601-1.78-8.17-1.78-10.818c0-3.081,0.591-4.877,1.198-6.012c0.906-1.654,2.025-2.363,3.435-2.93 c1.158-0.442,2.355-0.56,2.836-0.584l7.714,0.954v-6.036c23.731,8.919,50.448,14.276,85.754,14.276 c35.306,0,62.022-5.357,85.754-14.276v5.626l7.524-0.544c0.354-0.031,2.781,0.197,4.342,1.237c0.827,0.528,1.496,1.142,2.12,2.277 c0.598,1.135,1.189,2.931,1.197,6.004C356.936,209.168,356.463,212.73,355.155,217.331z M383.11,182.821 c-2.923,2.064-8.62,5.161-16.215,8.541c-2.364-3.262-5.334-5.405-8.107-6.658c4.262-1.993,8.462-4.089,12.646-6.295 C387.057,170.16,392.493,176.179,383.11,182.821z";

const FIREFIGHTER_STATION_ICONS = Object.fromEntries(
  (Object.keys(FIREFIGHTER_STATION_STYLE) as FirefighterStationType[]).map((type) => {
    const style = FIREFIGHTER_STATION_STYLE[type];
    const svgIcon = `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 512 512" fill="${style.color}"><path d="${FIREFIGHTER_SVG_PATH}"/></svg>`;
    return [
      type,
      GlobalLeaflet.divIcon({
        html: `<div class="flex items-center justify-center w-8 h-8 rounded-full border-2 shadow-xl cursor-pointer" style="background: rgba(15,23,42,0.96); border-color: ${style.color}; box-shadow: 0 0 0 4px ${style.glow}; pointer-events: auto;">${svgIcon}</div>`,
        className: 'firefighter-station-marker',
        iconSize: [32, 32],
        iconAnchor: [16, 16],
      }),
    ];
  })
) as Record<FirefighterStationType, L.DivIcon>;

// --- COMPONENTS ---

export interface GISMapProps {
  incidents: IncidentReport[];
  activeLayers: Set<MapLayer>;
  onReportClick: (lat: number, lng: number) => void;
  onCancelReport: () => void;
  isReporting: boolean;
  onToggleLayer: (layer: MapLayer) => void;
  onSetBaseLayer: (layer: MapLayer | null) => void;
  datasetLayers: DatasetLayer[];
  activeDatasetLayerIds: Set<number>;
  datasetLayerFilters: Record<number, DatasetLayerFilterState>;
  datasetLayerRefreshKey: number;
  onDatasetPolygonClick: (layerId: number, feature: GeoJSON.Feature) => void;
  onDatasetLayerLoadingChange: (layerId: number, isLoading: boolean) => void;
  isDarkMode: boolean;
  onToggleTheme: () => void;
  language: Language;
  onSetLanguage: (lang: Language) => void;
  canViewMapLayers: boolean;
  canViewFwi: boolean;
  canViewFireMonitoring: boolean;
  canViewAws: boolean;
  canViewFbih: boolean;
  canViewRs: boolean;
  useCyrillicStationNames: boolean;
  canAdjustAws: boolean;
  isSuperAdmin?: boolean;
  fwiDate?: string;
  onFwiDateChange?: (date: string, openCalculator?: boolean) => void;
  isPickingFwiLocation?: boolean;
  onFwiLocationSelect?: (location: { name: string; lat: number; lng: number }) => void;
  geoEditorMode: GeoEditorMode;
  geoEditorLayerId: number | null;
  geoEditorFeatures: GeoJSON.Feature[];
  geoEditorSelectedFeatureId: string | null;
  geoEditorDrawing: Position[];
  geoEditorSnappingEnabled: boolean;
  geoEditorShowDraft: boolean;
  onGeoEditorDrawingChange: (positions: Position[]) => void;
  onGeoEditorFeaturesChange: (features: GeoJSON.Feature[]) => void;
  onDatasetFeaturesLoaded: (layerId: number, features: GeoJSON.FeatureCollection | null) => void;
  onDatasetEditorFeaturesLoaded: (layerId: number, features: GeoJSON.FeatureCollection) => void;
  onDatasetEditorLoadError: (message: string) => void;
}

interface FireIndexWeatherData {
  current: {
    time: string;
  };
  hourly: {
    time: string[];
    temperature_2m: number[];
    relative_humidity_2m: number[];
    wind_speed_10m: number[];
    precipitation: number[];
  };
  daily: {
    precipitation_sum: number[];
  };
}

interface ForestFireIndexSnapshot {
  id: string;
  lat: number;
  lng: number;
  fwiBosnian: number;
  isi?: number;
  bui?: number;
}

const FWI_DEBUG_PREFIX = '[FWI DEBUG][GISMap]';

export const GISMap: React.FC<GISMapProps> = ({ 
  incidents,
  activeLayers,
  onReportClick,
  onCancelReport,
  isReporting,
  onToggleLayer,
  onSetBaseLayer,
  datasetLayers,
  activeDatasetLayerIds,
  datasetLayerFilters,
  datasetLayerRefreshKey,
  onDatasetPolygonClick,
  onDatasetLayerLoadingChange,
  isDarkMode,
  onToggleTheme,
  language,
  onSetLanguage,
  canViewMapLayers,
  canViewFwi,
  canViewFireMonitoring,
  canViewAws,
  canViewFbih,
  canViewRs,
  useCyrillicStationNames,
  canAdjustAws,
  isSuperAdmin, fwiDate, onFwiDateChange, isPickingFwiLocation, onFwiLocationSelect,
  geoEditorMode,
  geoEditorLayerId,
  geoEditorFeatures,
  geoEditorSelectedFeatureId,
  geoEditorDrawing,
  geoEditorSnappingEnabled,
  geoEditorShowDraft,
  onGeoEditorDrawingChange,
  onGeoEditorFeaturesChange,
  onDatasetFeaturesLoaded,
  onDatasetEditorFeaturesLoaded,
  onDatasetEditorLoadError,
}) => {
  const tr = useTr();
  const [map, setMap] = useState<L.Map | null>(null);
  // Panes are created here, not in an effect: see ensureMapPanes.
  const handleMapRef = useCallback((instance: L.Map | null) => {
    if (instance) {
      ensureMapPanes(instance);
    }
    setMap(instance);
  }, []);
  const focusedDatasetLayerIdsRef = useRef<Set<number>>(new Set());
  const mapMetricsStartRef = useRef(performance.now());
  const t = TRANSLATIONS[language];
  const isExtremeFwiTest = useMemo(
    () => new URLSearchParams(window.location.search).get('fwiTest') === 'extreme',
    [],
  );

  useEffect(() => {
    if (!map) return;

    const metrics: MapPerformanceMetrics = {
      renderer: 'leaflet',
      startedAt: mapMetricsStartRef.current,
      mapLoadMs: null,
      operationalMs: null,
      sourceErrors: 0,
      longTasks: 0,
      longTaskDurationMs: 0,
    };
    window.__NFFIS_MAP_METRICS__ = metrics;
    let quietTimer: number | null = null;

    const publish = () => {
      window.__NFFIS_MAP_METRICS__ = { ...metrics };
    };
    const scheduleOperational = () => {
      if (metrics.operationalMs !== null) return;
      if (quietTimer !== null) window.clearTimeout(quietTimer);
      quietTimer = window.setTimeout(() => {
        metrics.operationalMs = performance.now() - metrics.startedAt;
        publish();
      }, 750);
    };
    const markLoad = () => {
      if (metrics.mapLoadMs === null) {
        metrics.mapLoadMs = performance.now() - metrics.startedAt;
        publish();
      }
      scheduleOperational();
    };
    const markSourceError = () => {
      metrics.sourceErrors += 1;
      publish();
      scheduleOperational();
    };

    map.whenReady(markLoad);
    map.on('layeradd tileload load moveend zoomend', scheduleOperational);
    map.on('tileerror', markSourceError);

    let observer: PerformanceObserver | null = null;
    if ('PerformanceObserver' in window) {
      try {
        observer = new PerformanceObserver((list) => {
          const entries = list.getEntries();
          metrics.longTasks += entries.length;
          metrics.longTaskDurationMs += entries.reduce((sum, entry) => sum + entry.duration, 0);
          publish();
        });
        observer.observe({ type: 'longtask', buffered: true });
      } catch {
        observer = null;
      }
    }

    return () => {
      observer?.disconnect();
      if (quietTimer !== null) window.clearTimeout(quietTimer);
      map.off('layeradd tileload load moveend zoomend', scheduleOperational);
      map.off('tileerror', markSourceError);
    };
  }, [map]);

  useEffect(() => {
    if (!map) return;
    const focused = focusedDatasetLayerIdsRef.current;
    for (const layerId of focused) {
      if (!activeDatasetLayerIds.has(layerId)) focused.delete(layerId);
    }
    const candidates = datasetLayers.filter((layer) => {
      if (!activeDatasetLayerIds.has(layer.id) || focused.has(layer.id) || layer.layer_kind !== 'raster') return false;
      const bounds = layer.bounds;
      return bounds && [bounds.minx, bounds.miny, bounds.maxx, bounds.maxy]
        .every((value) => typeof value === 'number' && Number.isFinite(value));
    });
    const activated = candidates.find((layer) => layer.bounds?.pilot) ?? candidates[0];
    if (!activated?.bounds) return;
    candidates.forEach((layer) => focused.add(layer.id));
    const layerBounds = L.latLngBounds(
      [activated.bounds.miny!, activated.bounds.minx!],
      [activated.bounds.maxy!, activated.bounds.maxx!],
    );
    if (!activated.bounds.pilot && map.getBounds().intersects(layerBounds)) return;
    map.fitBounds(layerBounds, { padding: [48, 48], maxZoom: 9, animate: true });
  }, [activeDatasetLayerIds, datasetLayers, map]);

  // Helpers
  const fmtTime = (isoString: string) => new Date(isoString).toLocaleTimeString(language, { hour: '2-digit', minute: '2-digit' });
  const fmtDay = (isoString: string) => formatUiDate(new Date(isoString), language, { weekday: 'short', day: 'numeric' });

  // Get current hour index
  const getCurrentHourIndex = (weather: FireIndexWeatherData) => {
    if (!weather?.hourly?.time?.length) return -1;
    const currentHourStr = weather.current?.time?.slice(0, 13);
    if (!currentHourStr) return 0;
    const exactHourIndex = weather.hourly.time.findIndex(t => t.startsWith(currentHourStr));
    if (exactHourIndex !== -1) return exactHourIndex;
    const nextAvailableIndex = weather.hourly.time.findIndex(t => t >= weather.current.time);
    return nextAvailableIndex !== -1 ? nextAvailableIndex : 0;
  };

  // -- FIRE INDEX CALCULATIONS --
  const computeFireIndexMetrics = (weather: FireIndexWeatherData, hourIdx: number) => {
    const safeHourIdx = hourIdx >= 0 ? hourIdx : 0;
    const hourly: Partial<FireIndexWeatherData['hourly']> = weather.hourly ?? {};
    const daily: Partial<FireIndexWeatherData['daily']> = weather.daily ?? {};

    const temp = hourly.temperature_2m?.[safeHourIdx] ?? 0;
    const humidity = hourly.relative_humidity_2m?.[safeHourIdx] ?? 0;
    const windKmh = hourly.wind_speed_10m?.[safeHourIdx] ?? 0;
    const date = weather.current?.time?.slice(0, 10);
    const dryDays = date ? daily.time?.filter((day, index) => {
      const precipitation = daily.precipitation_sum?.[index];
      return day < date && typeof precipitation === 'number' && precipitation >= 0 && precipitation < 2;
    }).length ?? 0 : 0;

    // Angström, GFDI and KBDI are server products; the published equations live
    // in lib/fwi/supplementaryCalculations.ts and are shown in the FWI
    // calculation sidebar and the map rasters, not recomputed here.
    const original = calculateBosnianFwi({ temperatureC: temp, humidityPct: humidity, windKmh, dryDays });
    const isi = original?.isi ?? 0;
    const bui = original?.bui ?? 0;
    const fwiBosnian = original?.fwi ?? 0;

    return { fwiBosnian, isi, bui };
  };

  const calculateFireIndices = (weather: FireIndexWeatherData, hourIdx: number) => {
    const { fwiBosnian } = computeFireIndexMetrics(weather, hourIdx);

    const fwiClass = classifyEffisFwi(fwiBosnian);
    const fwiRisk = fwiClass.label;
    const fwiColor = {
      low: 'text-emerald-500', moderate: 'text-yellow-500', high: 'text-orange-500',
      very_high: 'text-red-500', extreme: 'text-red-800', very_extreme: 'text-purple-600',
    }[fwiClass.key];

    return { fwiBosnian, fwiRisk, fwiColor };
  };

  const buildFallbackFwiSnapshot = (forest: ForestRegion): ForestFireIndexSnapshot => {
    const typeBias: Record<RegionType, number> = {
      [RegionType.DECIDUOUS]: 0.04,
      [RegionType.CONIFEROUS]: 0.12,
      [RegionType.MIXED]: 0.08,
      [RegionType.MAQUIS]: 0.18,
      [RegionType.LOW_VEGETATION]: 0.15,
      [RegionType.LANDFILL]: 0.2,
    };
    const intensity = Math.max(0.08, Math.min(0.98, forest.riskScore + (typeBias[forest.type] ?? 0)));
    return {
      id: forest.id,
      lat: forest.coordinates[0],
      lng: forest.coordinates[1],
      fwiBosnian: intensity * 80,
    };
  };

  // Helper for dynamic header icon
  const getForestIconElement = (type: RegionType) => {
    const style = REGION_STYLES[type];
    const path = ICON_PATHS[style.iconType] || ICON_PATHS.tree;
    return (
       <div className={`p-3 rounded-2xl bg-slate-950 border shadow-[0_0_30px_-5px_rgba(0,0,0,0.3)]`} style={{ borderColor: style.color, boxShadow: `0 0 20px ${style.color}20` }}>
         <svg 
            xmlns="http://www.w3.org/2000/svg" 
            width="32" 
            height="32" 
            viewBox="0 0 24 24" 
            fill="none" 
            stroke={style.color} 
            strokeWidth="2.5" 
            strokeLinecap="round" 
            strokeLinejoin="round"
            dangerouslySetInnerHTML={{ __html: path }}
         />
       </div>
    );
  };

  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const hasAppliedInitialViewportRef = useRef(false);
  const administrativeLayer = useMemo(
    () => datasetLayers.find((layer) => layer.table_name === 'bih_administrative_boundaries') ?? null,
    [datasetLayers]
  );
  const [administrativeBoundaryData, setAdministrativeBoundaryData] = useState<GeoJSON.FeatureCollection | null>(null);
  const bihBounds = useMemo(
    () => administrativeBoundaryData?.features.length
      ? GlobalLeaflet.geoJSON(administrativeBoundaryData as any).getBounds()
      : GlobalLeaflet.latLngBounds([[42.5, 15.7], [45.4, 19.7]]),
    [administrativeBoundaryData]
  );
  const statusPanelRef = useRef<HTMLDivElement | null>(null);
  const mapControlsRef = useRef<HTMLDivElement | null>(null);
  const legendPanelRef = useRef<HTMLDivElement | null>(null);
  const gpsFabRef = useRef<HTMLDivElement | null>(null);
  const reportingBannerRef = useRef<HTMLDivElement | null>(null);
  const [userPos, setUserPos] = useState<[number, number] | null>(null);
  const [isLocating, setIsLocating] = useState(false);
  const [showLegend, setShowLegend] = useState(true);

  useEffect(() => {
    if (!administrativeLayer) {
      setAdministrativeBoundaryData(null);
      return;
    }

    const controller = new AbortController();
    fetchDatasetLayerFeatures(administrativeLayer.id, { limit: 500, signal: controller.signal })
      .then(setAdministrativeBoundaryData)
      .catch((error) => {
        if (!controller.signal.aborted) {
          console.error('Unable to load the PostGIS administrative boundary layer.', error);
          setAdministrativeBoundaryData(null);
        }
      });

    return () => controller.abort();
  }, [administrativeLayer]);

  // -- NEW DASHBOARD STATE --
  const [selectedForest, setSelectedForest] = useState<ForestRegion | null>(null);
  useEffect(() => {
    if (!selectedForest) return;
    const closeOnEscape = (event: KeyboardEvent) => { if (event.key === 'Escape') setSelectedForest(null); };
    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, [selectedForest]);
  const [forestWeather, setForestWeather] = useState<OpenMeteoResponse | null>(null);
  const [loadingWeather, setLoadingWeather] = useState(false);
  const [weatherError, setWeatherError] = useState<string | null>(null);
  const [forecastMode, setForecastMode] = useState<'hourly' | 'daily'>('hourly');
  const [forestFwiData, setForestFwiData] = useState<ForestFireIndexSnapshot[]>([]);
  const [bosnianFrame, setBosnianFrame] = useState<{date: string; image: Blob}>();
  const [renderedBosnianDate, setRenderedBosnianDate] = useState<string>();
  const [activeFireEvents, setActiveFireEvents] = useState<FireEventProperties[]>([]);
  const [isSpreadLegendExpanded, setIsSpreadLegendExpanded] = useState(false);
  const [isLoadingFwi, setIsLoadingFwi] = useState(false);
  const [bosnianFwiError, setBosnianFwiError] = useState<string>();
  const requestedBosnianDate = useRef<string | undefined>(undefined);
  requestedBosnianDate.current = fwiDate ?? sarajevoDate();
  const [allFwiArchive, setAllFwiArchive] = useState<FireWeatherProduct[]>([]);
  const [fwiRange, setFwiRange] = useState<FwiDateRange>(defaultFwiDateRange);
  const fwiArchive = useMemo(() => filterFwiProducts(allFwiArchive, fwiRange), [allFwiArchive, fwiRange]);
  const [selectedFwiArchiveIndex, setSelectedFwiArchiveIndex] = useState(0);
  const [isFwiTimelapsePlaying, setIsFwiTimelapsePlaying] = useState(false);
  const [isLoadingFwiArchive, setIsLoadingFwiArchive] = useState(true);
  const [fwiArchiveError, setFwiArchiveError] = useState<string | null>(null);
  const [isMeteoblueUnavailable, setIsMeteoblueUnavailable] = useState(false);
  const [isPickingLocation, setIsPickingLocation] = useState(false);
  // -- METEOBLUE DYNAMIC STATE --
  const [meteoblueUrl, setMeteoblueUrl] = useState<string>('');

  // Helper to get translated weather info
  const getWeatherInfo = (code: number) => {
    return { 
        label: t.weather[code as keyof typeof t.weather] || 'Unknown', 
        icon: weatherForecastIcon(code)
    };
  };

  const isMeteoblueActive = activeLayers.has(MapLayer.METEOBLUE);
  const isFireSpreadActive = canViewFireMonitoring
    && activeLayers.has(MapLayer.FWI_BOSNIAN)
    && activeLayers.has(MapLayer.FWI_FIRE_SPREAD);
  useEffect(() => {
    if (!isFireSpreadActive) setIsSpreadLegendExpanded(false);
  }, [isFireSpreadActive]);
  const gibsDate = useMemo(() => gibsObservationDate(), []);

  // Derive Active Base Layer Object
  const activeBaseLayerId = useMemo(() => {
    return Object.values(MapLayer).find(
      (layer) => layer !== MapLayer.METEOBLUE && activeLayers.has(layer) && EXTERNAL_BASE_LAYERS[layer]
    );
  }, [activeLayers]);
  
  const hasPlainBaseLayer = usesPlainBaseLayer(activeBaseLayerId);
  const fireIncidents = useMemo(
    () => incidents.filter(incident => incident.type === IncidentType.FIRE),
    [incidents]
  );
  const floodIncidents = useMemo(
    () => incidents.filter(incident => incident.type === IncidentType.FLOOD),
    [incidents]
  );
  const isAnyFwiLayerActive = useMemo(
    () => activeLayers.has(MapLayer.FIRE_INTELLIGENCE_FWI),
    [activeLayers]
  );
  // FWI, Angström, GFDI and KBDI share one date timeline; the active layer's
  // daily availability decides which dates it offers.
  const dailyIndexType = useMemo(() => activeLayers.has(MapLayer.FWI_BOSNIAN) ? null : timelineIndexType(activeLayers), [activeLayers]);
  type FwiMethod = DailyIndexType | 'bosnian';
  const [loadingFwiRasters, setLoadingFwiRasters] = useState<Partial<Record<DailyIndexType, boolean>>>({});
  const fwiRasterLoadingCallbacks = useMemo(() => {
    const track = (method: DailyIndexType) => (loading: boolean) => {
      setLoadingFwiRasters(current => current[method] === loading ? current : { ...current, [method]: loading });
    };
    return { FWI: track('FWI'), ANGSTROM: track('ANGSTROM'), GFDI: track('GFDI'), KBDI: track('KBDI') };
  }, []);
  const requestedFwi = canViewFwi ? (activeLayers.has(MapLayer.FWI_BOSNIAN) ? 'bosnian' : dailyIndexType) : null;
  const fwiMapLoading = requestedFwi === 'bosnian' ? isLoadingFwi
    : Boolean(requestedFwi && (isLoadingFwiArchive || loadingFwiRasters[requestedFwi]));
  const [displayedFrame, setDisplayedFrame] = useState<{ method: FwiMethod; productId?: number } | null>(null);
  useEffect(() => {
    if (!requestedFwi) setDisplayedFrame(null);
  }, [requestedFwi]);
  const frameReady = (method: FwiMethod, productId?: number) => {
    if (method === requestedFwi) {
      setDisplayedFrame(current => current?.method === method && current.productId === productId ? current : { method, productId });
    }
  };
  const keepFwiFrame = (method: FwiMethod) => requestedFwi === method || Boolean(requestedFwi && displayedFrame?.method === method);
  const dailyIndexName = dailyIndexType && dailyIndexType !== 'FWI'
    ? tr(SUPPLEMENTARY_INDICES[dailyIndexType].label.en)
    : 'FWI';
  useEffect(() => {
    if (!dailyIndexType) {
      setIsFwiTimelapsePlaying(false);
      setAllFwiArchive([]);
      return;
    }
    const controller = new AbortController();
    let retryTimeoutId: number | null = null;
    setIsFwiTimelapsePlaying(false);
    setIsLoadingFwiArchive(true);
    setFwiArchiveError(null);
    const scheduleRetry = () => {
      if (!controller.signal.aborted && retryTimeoutId === null) {
        retryTimeoutId = window.setTimeout(() => {
          retryTimeoutId = null;
          loadArchive(false);
        }, 15_000);
      }
    };
    const loadArchive = (showLoading: boolean) => {
      if (showLoading) setIsLoadingFwiArchive(true);
      fetchDailyIndexAvailability(dailyIndexType, controller.signal)
        .then(({ data }) => {
          const range = archiveFwiDateRange(data);
          setAllFwiArchive(data);
          setFwiRange(range);
          setSelectedFwiArchiveIndex(Math.max(0, filterFwiProducts(data, range).length - 1));
          setFwiArchiveError(null);
          if (data.length === 0) scheduleRetry();
        })
        .catch((error) => {
          if (error instanceof DOMException && error.name === 'AbortError') return;
          setFwiArchiveError(language === Language.BS ? `Povezivanje s historijskim podacima (${dailyIndexName}), ponovni pokušaj…` : `Connecting to historical ${dailyIndexName} data, retrying…`);
          scheduleRetry();
        })
        .finally(() => { if (!controller.signal.aborted) setIsLoadingFwiArchive(false); });
    };
    loadArchive(true);
    return () => {
      controller.abort();
      if (retryTimeoutId !== null) window.clearTimeout(retryTimeoutId);
    };
  }, [dailyIndexType, dailyIndexName, language]);
  const changeFwiRange = (range: FwiDateRange) => {
    setIsFwiTimelapsePlaying(false);
    setFwiRange(range);
    const products = filterFwiProducts(allFwiArchive, range);
    setSelectedFwiArchiveIndex(Math.max(0, products.length - 1));
    onFwiDateChange?.(products.at(-1)?.valid_at.slice(0, 10) ?? range.to);
  };
  const selectedFwiProduct = fwiDate ? allFwiArchive.find(product => product.valid_at.slice(0, 10) === fwiDate) ?? null : fwiArchive[selectedFwiArchiveIndex] ?? null;
  useEffect(() => {
    if (!fwiDate) return;
    setFwiRange(current => fwiDate < current.from ? { ...current, from: fwiDate }
      : fwiDate > current.to ? { ...current, to: fwiDate } : current);
    const index = fwiArchive.findIndex(product => product.valid_at.slice(0, 10) === fwiDate);
    if (index >= 0) setSelectedFwiArchiveIndex(index);
  }, [fwiDate, fwiArchive]);
  const nextFwiProduct = fwiArchive.length > 1
    ? fwiArchive[(selectedFwiArchiveIndex + 1) % fwiArchive.length]
    : null;
  const serverFwiFrame = (method: DailyIndexType) => ({
    visible: keepFwiFrame(method),
    boundaryMask: administrativeBoundaryData ?? undefined,
    productId: requestedFwi === method && selectedFwiProduct?.index_type === method
      ? selectedFwiProduct.id
      : displayedFrame?.method === method ? displayedFrame.productId : undefined,
    prefetchProductId: requestedFwi === method && nextFwiProduct?.index_type === method ? nextFwiProduct.id : undefined,
    onFrameReady: (productId: number) => frameReady(method, productId),
    onLoadingChange: fwiRasterLoadingCallbacks[method],
  });
  useEffect(() => {
    if (!isFwiTimelapsePlaying || fwiArchive.length < 2 || !dailyIndexType) return;
    const interval = window.setTimeout(() => {
      const next = (selectedFwiArchiveIndex + 1) % fwiArchive.length;
      setSelectedFwiArchiveIndex(next);
      onFwiDateChange?.(fwiArchive[next].valid_at.slice(0, 10));
    }, 1400);
    return () => window.clearTimeout(interval);
  }, [fwiArchive, selectedFwiArchiveIndex, isFwiTimelapsePlaying, onFwiDateChange, dailyIndexType]);
  const activeFwiValue = useMemo(() => {
    if (!selectedForest || !forestWeather) return null;
    const hIdx = getCurrentHourIndex(forestWeather);
    const risk = calculateFireIndices(forestWeather, hIdx);
    return risk.fwiBosnian;
  }, [selectedForest, forestWeather]);

  const activeFwiLayerInfo = useMemo(() => {
    if (activeLayers.has(MapLayer.FWI_BOSNIAN)) {
      return { 
        title: 'Bosnian NFFIS FWI · original formula',
        min: 0, 
        max: EFFIS_FWI_DISPLAY_MAX,
        gradient: BH_FWI_CSS_GRADIENT,
        iconGradient: BH_FWI_CSS_GRADIENT,
        currentValue: forestFwiData.length ? forestFwiData.reduce((sum, point) => sum + point.fwiBosnian, 0) / forestFwiData.length : activeFwiValue,
        // Supplies ticks and valueLabel; without them the legend crashes the map.
        ...FWI_LEGEND_SCALE,
      };
    }
    if (activeLayers.has(MapLayer.FIRE_INTELLIGENCE_FWI)) {
      return {
        title: 'Canadian FWI COG · EFFIS scale',
        min: 0,
        max: EFFIS_FWI_DISPLAY_MAX,
        gradient: BH_FWI_CSS_GRADIENT,
        iconGradient: BH_FWI_CSS_GRADIENT,
        currentValue: selectedFwiProduct?.statistics?.mean ?? null,
        ...FWI_LEGEND_SCALE,
      };
    }
    if (dailyIndexType && dailyIndexType !== 'FWI') {
      const index = SUPPLEMENTARY_INDICES[dailyIndexType];
      const gradient = indexCssGradient(dailyIndexType);
      return {
        title: `${tr(index.label.en)} · ${index.method}`,
        min: index.displayMin,
        max: index.displayMax,
        gradient,
        iconGradient: gradient,
        currentValue: selectedFwiProduct?.statistics?.mean ?? null,
        valueLabel: dailyIndexType === 'ANGSTROM' ? 'Angström' : dailyIndexType,
        ticks: indexTicks(dailyIndexType),
      };
    }
    return null;
  }, [activeLayers, t, activeFwiValue, selectedFwiProduct, forestFwiData, dailyIndexType, language]);
  const fwiSourceForests = useMemo(
    () => MOCK_FORESTS.filter((forest) => forest.type !== RegionType.LANDFILL),
    []
  );
  const handleMeteoblueTileError = useCallback(() => {
    setIsMeteoblueUnavailable(true);
  }, []);

  // Fetch Meteoblue Tile URL only when the layer is requested.
  useEffect(() => {
    if (!isMeteoblueActive || meteoblueUrl) {
      return;
    }

    const fetchMeteoblue = async () => {
        try {
            const apiKey = "be72f76237db";
            const response = await fetch(`https://maps-api.meteoblue.com/v1/time/hourly/ICONAUTO?lang=en&apikey=${apiKey}`);
            if (!response.ok) {
              throw new Error(`Meteoblue config request failed with status ${response.status}`);
            }
            const data = await response.json();
            const date = data.current;
            const url = `https://maps-api.meteoblue.com/v1/map/raster/ICONAUTO/${date}/` +
            "11~2%20m%20above%20gnd~hourly~none~contourSteps~" +
            "-10.0~rgba(52,140,237,1.0)~" +
            "-8.0~rgba(68,177,246,1.0)~" +
            "-6.0~rgba(81,203,250,1.0)~" +
            "-4.0~rgba(128,224,247,1.0)~" +
            "-2.0~rgba(160,234,247,1.0)~" +
            "0.0~rgba(0,239,124,1.0)~" +
            "2.0~rgba(0,228,82,1.0)~" +
            "4.0~rgba(0,200,72,1.0)~" +
            "6.0~rgba(16,184,122,1.0)~" +
            "8.0~rgba(41,123,93,1.0)~" +
            "10.0~rgba(0,114,41,1.0)~" +
            "12.0~rgba(60,161,44,1.0)~" +
            "14.0~rgba(121,208,48,1.0)~" +
            "16.0~rgba(181,255,51,1.0)~" +
            "18.0~rgba(216,247,161,1.0)~" +
            "20.0~rgba(255,246,0,1.0)~" +
            "22.0~rgba(248,223,11,1.0)~" +
            "24.0~rgba(253,202,12,1.0)~" +
            "26.0~rgba(252,172,5,1.0)~" +
            "28.0~rgba(248,141,0,1.0)~" +
            "30.0~rgba(255,102,0,1.0)~" +
            "/{z}/{x}/{y}" +
            "?temperatureUnit=C" +
            `&apikey=${apiKey}` +
            `&lastUpdate=${data.lastUpdate}`;
            setMeteoblueUrl(url);
        } catch (e) {
            console.error("Failed to fetch Meteoblue config", e);
            setIsMeteoblueUnavailable(true);
        }
    };
    fetchMeteoblue();
  }, [isMeteoblueActive, meteoblueUrl]);

  useEffect(() => {
    if (!isMeteoblueActive) {
      setIsMeteoblueUnavailable(false);
    }
  }, [isMeteoblueActive]);

  useEffect(() => {
    if (!isMeteoblueActive || !isMeteoblueUnavailable) {
      return;
    }

    console.warn('Meteoblue tiles unavailable; disabling Meteoblue overlay.');
    onToggleLayer(MapLayer.METEOBLUE);
  }, [isMeteoblueActive, isMeteoblueUnavailable, onToggleLayer]);

  // Kept as a safety net for a map instance that arrives without the ref callback.
  useEffect(() => {
    if (map) {
      ensureMapPanes(map);
    }
  }, [map]);

  // Fetch Weather from Open-Meteo with Advanced Params
  useEffect(() => {
    if (selectedForest) {
      setLoadingWeather(true);
      setWeatherError(null);
      setForestWeather(null);
      const controller = new AbortController();
      const latitude = selectedForest.coordinates[0];
      const longitude = selectedForest.coordinates[1];
      
      const params = [
        'temperature_2m', 'relative_humidity_2m', 'dew_point_2m', 'apparent_temperature',
        'precipitation_probability', 'precipitation', 'weather_code', 'pressure_msl',
        'surface_pressure', 'cloud_cover', 'cloud_cover_low', 'cloud_cover_mid', 'cloud_cover_high',
        'visibility', 'evapotranspiration', 'et0_fao_evapotranspiration', 'vapour_pressure_deficit',
        'wind_speed_10m', 'wind_speed_80m', 'wind_speed_120m', 'wind_speed_180m',
        'wind_direction_10m', 'wind_direction_80m', 'wind_direction_120m', 'wind_direction_180m',
        'wind_gusts_10m', 'temperature_80m', 'temperature_120m', 'temperature_180m',
        'soil_temperature_0cm', 'soil_temperature_6cm', 'soil_temperature_18cm', 'soil_temperature_54cm',
        'soil_moisture_0_to_1cm', 'soil_moisture_1_to_3cm', 'soil_moisture_3_to_9cm',
        'soil_moisture_9_to_27cm', 'soil_moisture_27_to_81cm', 'uv_index'
      ].join(',');

      const url = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,rain,showers,snowfall,weather_code,cloud_cover,pressure_msl,surface_pressure,wind_speed_10m,wind_direction_10m,wind_gusts_10m&hourly=${params}&daily=weather_code,temperature_2m_max,temperature_2m_min,apparent_temperature_max,apparent_temperature_min,sunrise,sunset,uv_index_max,precipitation_sum,rain_sum,showers_sum,snowfall_sum,precipitation_hours,precipitation_probability_max,wind_speed_10m_max,wind_gusts_10m_max,wind_direction_10m_dominant&past_days=30&timezone=auto`;
      
      fetch(url, { signal: controller.signal })
        .then(res => {
          if (!res.ok) throw new Error(`Weather request failed (${res.status})`);
          return res.json();
        })
        .then(data => {
            if (data.error) {
                 throw new Error(data.reason || 'Weather service rejected the request');
            } else {
                if (!controller.signal.aborted) setForestWeather(data);
            }
        })
        .catch(err => {
          if (controller.signal.aborted) return;
          console.error("Weather Fetch Error", err);
          setWeatherError('Weather data is unavailable right now. Please try again.');
        })
        .finally(() => {
          if (!controller.signal.aborted) setLoadingWeather(false);
        });

      return () => controller.abort();
    } else {
        setForestWeather(null);
        setWeatherError(null);
    }
  }, [selectedForest]);

  const handleLocateMe = useCallback(() => {
    if (!navigator.geolocation) return;
    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        setUserPos([latitude, longitude]);
        map?.flyTo([latitude, longitude], 13);
        setIsLocating(false);
      },
      () => setIsLocating(false),
      { enableHighAccuracy: true }
    );
  }, [map]);

  const fitBosnia = useCallback(() => {
    if (!map) return;

    map.invalidateSize({ animate: false });
    map.fitBounds(bihBounds, {
      padding: [36, 36],
      // Zoom 8 is approximately the requested 20–50 km scale on a desktop map
      // while always keeping the complete national border in view.
      maxZoom: 8,
      animate: true,
    });
  }, [bihBounds, map]);

  useEffect(() => {
    if (!map) return;

    const syncMapSize = () => {
      map.invalidateSize({ animate: false });
    };

    const applyInitialViewport = () => {
      if (hasAppliedInitialViewportRef.current) return;
      if (!mapContainerRef.current) return;

      const containerRect = mapContainerRef.current.getBoundingClientRect();
      const isMobile = window.innerWidth < 768;
      const edgeGap = isMobile ? 10 : 8;
      const padding = {
        top: edgeGap,
        right: edgeGap,
        bottom: edgeGap,
        left: edgeGap,
      };

      const applyOverlayPadding = (
        element: HTMLDivElement | null,
        edges: Array<'top' | 'right' | 'bottom' | 'left'>,
        multiplier = 1
      ) => {
        if (!element) return;

        const rect = element.getBoundingClientRect();

        if (edges.includes('top')) {
          padding.top = Math.max(padding.top, (Math.max(0, rect.bottom - containerRect.top) * multiplier) + edgeGap);
        }
        if (edges.includes('right')) {
          padding.right = Math.max(padding.right, (Math.max(0, containerRect.right - rect.left) * multiplier) + edgeGap);
        }
        if (edges.includes('bottom')) {
          padding.bottom = Math.max(padding.bottom, (Math.max(0, containerRect.bottom - rect.top) * multiplier) + edgeGap);
        }
        if (edges.includes('left')) {
          padding.left = Math.max(padding.left, (Math.max(0, rect.right - containerRect.left) * multiplier) + edgeGap);
        }
      };

      if (isMobile) {
        // On narrow screens, horizontal overlay padding over-constrains the fit and
        // shifts BiH off screen. Keep mobile padding vertical-only.
        applyOverlayPadding(statusPanelRef.current, ['top']);
        applyOverlayPadding(mapControlsRef.current, ['top']);
        applyOverlayPadding(legendPanelRef.current, ['bottom']);
        applyOverlayPadding(gpsFabRef.current, ['bottom']);
        // Bias the mobile first frame downward so BiH sits lower under the top UI.
        padding.top += 64;
      } else {
        applyOverlayPadding(statusPanelRef.current, ['top']);
        applyOverlayPadding(mapControlsRef.current, ['top']);
        applyOverlayPadding(legendPanelRef.current, ['left'], 0.4);
        // The map buttons sit above the FWI timeline card on desktop. Reserve
        // only the buttons' own strip at the bottom; measuring their top edge
        // would also reserve the card's height and push BiH towards the top.
        const gpsFab = gpsFabRef.current?.getBoundingClientRect();
        if (gpsFab) padding.bottom = Math.max(padding.bottom, gpsFab.height + 32 + edgeGap);
      }
      applyOverlayPadding(reportingBannerRef.current, ['top']);

      map.fitBounds(bihBounds, {
        paddingTopLeft: [padding.left, padding.top],
        paddingBottomRight: [padding.right, padding.bottom],
        maxZoom: isMobile ? 9 : 10,
        animate: false
      });

      // Keep the fitted zoom so the whole of BiH stays in view.

      hasAppliedInitialViewportRef.current = true;
    };

    let scheduledFrame = 0;
    const scheduleInitialViewport = () => {
      window.cancelAnimationFrame(scheduledFrame);
      scheduledFrame = window.requestAnimationFrame(() => {
        syncMapSize();
        applyInitialViewport();
      });
    };

    let firstFrame = 0;
    let secondFrame = 0;
    const timeoutId = window.setTimeout(() => {
      scheduleInitialViewport();
    }, 250);
    const settleTimeoutId = window.setTimeout(() => {
      scheduleInitialViewport();
    }, 700);

    firstFrame = window.requestAnimationFrame(() => {
      scheduleInitialViewport();
      secondFrame = window.requestAnimationFrame(() => {
        scheduleInitialViewport();
      });
    });

    const resizeObserver =
      typeof ResizeObserver !== 'undefined' && mapContainerRef.current
        ? new ResizeObserver(() => {
            scheduleInitialViewport();
          })
        : null;

    if (resizeObserver && mapContainerRef.current) {
      resizeObserver.observe(mapContainerRef.current);
    }

    window.addEventListener('resize', scheduleInitialViewport);

    return () => {
      window.cancelAnimationFrame(scheduledFrame);
      window.cancelAnimationFrame(firstFrame);
      window.cancelAnimationFrame(secondFrame);
      window.clearTimeout(timeoutId);
      window.clearTimeout(settleTimeoutId);
      window.removeEventListener('resize', scheduleInitialViewport);
      resizeObserver?.disconnect();
    };
  }, [bihBounds, map]);

  const activeFwiLayers = useMemo(
    () => [MapLayer.FWI_BOSNIAN].filter((layer) => activeLayers.has(layer)),
    [activeLayers]
  );

  const bosnianVisible = canViewFwi && activeLayers.has(MapLayer.FWI_BOSNIAN);
  useEffect(() => {
    setBosnianFwiError(undefined);
    if (!bosnianVisible) {
      setIsLoadingFwi(false);
      return;
    }
    const controller = new AbortController();
    setIsLoadingFwi(true);
    const requestedDate = fwiDate ?? sarajevoDate();
    fetchBosnianFwiImage(requestedDate, controller.signal).then(image => {
      if (!controller.signal.aborted) setBosnianFrame({ date: requestedDate, image });
    }).catch(error => {
      if (!controller.signal.aborted) {
        setBosnianFwiError(error instanceof Error ? error.message : 'Unable to load BH FWI.');
        setIsLoadingFwi(false);
      }
    });
    fetchBosnianFwiSurface(requestedDate).then(points => {
      if (!controller.signal.aborted) setForestFwiData(points.map(point => ({ ...point, fwiBosnian: point.fwi })));
    }).catch(() => {
      if (!controller.signal.aborted) setForestFwiData([]);
    });
    return () => controller.abort();
  }, [bosnianVisible, fwiDate]);

  const getIncidentIntensity = (incident: IncidentReport) => {
    if (incident.urgency === 'high') return 1;
    if (incident.urgency === 'medium') return 0.7;
    return 0.45;
  };

  const ReportLocationPicker = () => {
    useMapEvents({
      click(event) {
        if (!isReporting) return;
        onReportClick(event.latlng.lat, event.latlng.lng);
      },
    });

    return null;
  };

  const selectCustomLocation = useCallback((lat: number, lng: number) => {
    setIsPickingLocation(false);
    setForestWeather(null);
    setWeatherError(null);
    setLoadingWeather(true);
    const customForest: ForestRegion = {
      id: `custom-${Date.now()}`,
      name: tr('Selected location'),
      type: RegionType.MIXED,
      coordinates: [lat, lng],
      area: 0,
      riskScore: 0.5,
    };

    setSelectedForest(customForest);
  }, [tr]);

  const CustomLocationPicker = () => {
    const pickerMap = useMap();

    useEffect(() => {
      if (!isPickingLocation) return;

      const handleClick = (event: L.LeafletMouseEvent) => {
        selectCustomLocation(event.latlng.lat, event.latlng.lng);
      };
      const handleEscape = (event: KeyboardEvent) => {
        if (event.key === 'Escape') setIsPickingLocation(false);
      };

      pickerMap.on('click', handleClick);
      window.addEventListener('keydown', handleEscape);
      return () => {
        pickerMap.off('click', handleClick);
        window.removeEventListener('keydown', handleEscape);
      };
    }, [isPickingLocation, pickerMap]);

    return null;
  };

  const ThreatHeatmapLayer: React.FC<{
    data: IncidentReport[];
    gradient: Record<number, string>;
    radius: number;
    blur: number;
    visible: boolean;
    minOpacity?: number;
  }> = ({ data, gradient, radius, blur, visible, minOpacity = 0.35 }) => {
    const map = useMap();
    const heatLayerRef = useRef<L.HeatLayer | null>(null);
    const retryFrameRef = useRef<number | null>(null);

    useEffect(() => {
      const cancelLeafletHeatFrame = (layer: L.HeatLayer) => {
        const internalLayer = layer as L.HeatLayer & { _frame?: number | null };
        if (internalLayer._frame != null) {
          L.Util.cancelAnimFrame(internalLayer._frame);
          internalLayer._frame = null;
        }
      };

      const clearRetryFrame = () => {
        if (retryFrameRef.current !== null) {
          window.cancelAnimationFrame(retryFrameRef.current);
          retryFrameRef.current = null;
        }
      };

      const removeHeatLayer = () => {
        if (!heatLayerRef.current) return;
        cancelLeafletHeatFrame(heatLayerRef.current);
        heatLayerRef.current.remove();
        heatLayerRef.current = null;
      };

      const syncHeatLayer = () => {
        clearRetryFrame();

        if (!visible || data.length === 0) {
          removeHeatLayer();
          return;
        }

        const mapSize = map.getSize();
        if (mapSize.x <= 0 || mapSize.y <= 0) {
          retryFrameRef.current = window.requestAnimationFrame(syncHeatLayer);
          return;
        }

        const heatPoints: L.HeatLatLngTuple[] = data.map((incident) => [
          incident.lat,
          incident.lng,
          getIncidentIntensity(incident),
        ]);

        if (!heatLayerRef.current) {
          heatLayerRef.current = L.heatLayer([], {
            radius,
            blur,
            maxZoom: 10,
            minOpacity,
            gradient,
          });
        } else {
          heatLayerRef.current.setOptions({
            radius,
            blur,
            maxZoom: 10,
            minOpacity,
            gradient,
          });
        }

        const heatLayer = heatLayerRef.current;
        if (!heatLayer) {
          return;
        }

        heatLayer.setLatLngs(heatPoints);

        if (!map.hasLayer(heatLayer)) {
          try {
            heatLayer.addTo(map);
          } catch (error) {
            console.error('Heatmap layer failed to initialize; retrying after resize.', error);
            removeHeatLayer();
            retryFrameRef.current = window.requestAnimationFrame(syncHeatLayer);
          }
        }
      };

      const handleMapResize = () => {
        syncHeatLayer();
      };

      syncHeatLayer();
      map.on('resize', handleMapResize);

      return () => {
        clearRetryFrame();
        map.off('resize', handleMapResize);
        removeHeatLayer();
      };
    }, [blur, data, gradient, map, minOpacity, radius, visible]);

    return null;
  };

  return (
    <div ref={mapContainerRef} className={`w-full h-full min-h-0 relative ${isPickingLocation || isPickingFwiLocation ? 'fwi-location-picking' : ''}`}>
      
      {/* MAP CONTAINER */}
      <MapContainer
        center={BIH_CENTER}
        zoom={8}
        crs={L.CRS.EPSG3857}
        className="w-full h-full"
        style={{ background: isDarkMode ? '#0f172a' : '#f8fafc' }}
        ref={handleMapRef}
        zoomControl={false}
        zoomSnap={1}
        zoomDelta={1}
      >
        <ReportLocationPicker />
        <CustomLocationPicker />
        <FwiLocationPicker picking={Boolean(isPickingFwiLocation)} onSelect={onFwiLocationSelect} />
        <OperationalBaseLayers activeBaseLayerId={activeBaseLayerId} activeLayers={activeLayers} meteoblueUrl={meteoblueUrl} meteoblueAvailable={isMeteoblueActive && !isMeteoblueUnavailable} gibsDate={gibsDate} onMeteoblueTileError={handleMeteoblueTileError} />
        <FireMonitoringLayer
          visible={canViewFireMonitoring && activeLayers.has(MapLayer.ACTIVE_FIRES)}
          showSpreadWarnings={false}
          injectExtremeTestFire={isExtremeFwiTest}
          onEventsLoaded={setActiveFireEvents}
        />
        <ThreatHeatmapLayer
          data={fireIncidents}
          gradient={FIRE_HEAT_GRADIENT}
          radius={46}
          blur={34}
          minOpacity={0.58}
          visible={activeLayers.has(MapLayer.FIRE_RISK)}
        />
        <ThreatHeatmapLayer
          data={floodIncidents}
          gradient={FLOOD_HEAT_GRADIENT}
          radius={34}
          blur={28}
          visible={activeLayers.has(MapLayer.FLOOD_RISK)}
        />
        {canViewFwi && <AngstromHeatLayer
          pane={FWI_OVERLAY_PANE}
          {...serverFwiFrame('ANGSTROM')}
        />}
        {canViewFwi && <GFIHeatLayer
          pane={FWI_OVERLAY_PANE}
          {...serverFwiFrame('GFDI')}
        />}
        {canViewFwi && <KBDIHeatLayer
          pane={FWI_OVERLAY_PANE}
          {...serverFwiFrame('KBDI')}
        />}
        {canViewFwi && <BosnianFwiImageLayer
          image={bosnianFrame?.image}
          pane={FWI_OVERLAY_PANE}
          visible={keepFwiFrame('bosnian')}
          onReady={() => {
            setRenderedBosnianDate(bosnianFrame?.date);
            frameReady('bosnian');
            if (bosnianFrame?.date === requestedBosnianDate.current) setIsLoadingFwi(false);
          }}
          onError={() => {
            if (bosnianFrame?.date !== requestedBosnianDate.current) return;
            setBosnianFwiError('Unable to load BH FWI.');
            setIsLoadingFwi(false);
          }}
        />}
        <PyretechnicsScenarioLayer visible={isFireSpreadActive} events={activeFireEvents} pane={FWI_OVERLAY_PANE} />
        {canViewFwi && <FireIntelligenceCogLayer
          pane={FWI_OVERLAY_PANE}
          allowLatestFallback={!fwiDate && requestedFwi === 'FWI'}
          {...serverFwiFrame('FWI')}
        />}
        {canViewMapLayers && <LiveWindVectorLayer
          visible={activeLayers.has(MapLayer.WIND_VECTOR) || activeLayers.has(MapLayer.WINDY)}
          mask={administrativeBoundaryData ?? undefined}
        />}
        {/* AWS — FBiH and RS layers, filtered by the three typed sub-layers */}
        {canViewAws && (
          <>
            {canViewFbih && <AWSFBiHLayer activeTypes={activeLayers} canAdjust={canAdjustAws} useCyrillicStationNames={useCyrillicStationNames} />}
            {canViewRs && <AWSRsLayer activeTypes={activeLayers} canAdjust={canAdjustAws} useCyrillicStationNames={useCyrillicStationNames} />}
          </>
        )}
        {datasetLayers
          .filter((layer) => activeDatasetLayerIds.has(layer.id))
          .map((layer) => (
            layer.layer_kind === 'raster' ? <DatasetRasterLayer
              key={layer.id}
              layer={layer}
              pane={DATASET_LAYER_PANE}
              boundaryMask={administrativeBoundaryData ?? undefined}
              onLoadingChange={onDatasetLayerLoadingChange}
            /> : shouldUseVectorTiles(layer) ? <DatasetVectorTileLayer
              key={layer.id}
              layer={layer}
              filters={datasetLayerFilters[layer.id]}
              pane={DATASET_LAYER_PANE}
              onPolygonClick={!isReporting && !isPickingLocation && geoEditorMode !== 'draw' && geoEditorMode !== 'edit-shared' ? onDatasetPolygonClick : undefined}
              onLoadingChange={onDatasetLayerLoadingChange}
            /> : <DatasetGeoJsonLayer
              key={layer.id}
              layer={layer}
              filters={datasetLayerFilters[layer.id]}
              pane={DATASET_LAYER_PANE}
              refreshKey={datasetLayerRefreshKey}
              onPolygonClick={!isReporting && !isPickingLocation && geoEditorMode !== 'draw' && geoEditorMode !== 'edit-shared' ? onDatasetPolygonClick : undefined}
              onLoadingChange={onDatasetLayerLoadingChange}
              onFeaturesLoaded={onDatasetFeaturesLoaded}
            />
          ))}
        {canViewMapLayers && FOREST_RASTER_LAYERS.map((layer) => (
          <ValidatedForestWmsLayer
            key={layer.id}
            layerId={layer.id}
            visible={activeLayers.has(layer.id)}
            pane={FOREST_RASTER_PANE}
            boundary={administrativeBoundaryData}
          />
        ))}
        <DatasetGeoEditorLayer
          mode={geoEditorMode}
          features={geoEditorFeatures}
          selectedFeatureId={geoEditorSelectedFeatureId}
          drawing={geoEditorDrawing}
          snappingEnabled={geoEditorSnappingEnabled}
          showDraft={geoEditorShowDraft}
          onDrawingChange={onGeoEditorDrawingChange}
          onFeaturesChange={onGeoEditorFeaturesChange}
        />
        <DatasetEditorDataLoader
          layerId={geoEditorLayerId}
          mode={geoEditorMode}
          onFeaturesLoaded={onDatasetEditorFeaturesLoaded}
          onError={onDatasetEditorLoadError}
        />
        <CountryBorderReference visible={hasPlainBaseLayer} />

        {activeLayers.has(MapLayer.PROTECTED_AREAS) && (
          <GeoJSON
            key={`protected-areas-${language}`}
            data={protectedAreaCollection()}
            style={{ color: PROTECTED_AREA_COLOR, weight: 2, fillColor: PROTECTED_AREA_COLOR, fillOpacity: 0.22 }}
            onEachFeature={(feature, layer) => layer.bindTooltip(protectedAreaLabel(feature.properties), { sticky: true })}
          />
        )}

        {/* Forest markers open a detail card on click. */}
        <LayerGroup>
          {MOCK_FORESTS.map(forest => {
             if (forest.type === RegionType.LANDFILL && !activeLayers.has(MapLayer.LANDFILLS)) return null;
             if (forest.type !== RegionType.LANDFILL && !activeLayers.has(MapLayer.FORESTS)) return null;
             return (
               <Marker 
                 key={forest.id} 
                 position={forest.coordinates} 
                 icon={getRegionIcon(forest.type)}
                 eventHandlers={{
                   click: () => {
                     if (isReporting) {
                       onReportClick(forest.coordinates[0], forest.coordinates[1]);
                       return;
                     }
                     if (isPickingLocation) {
                       selectCustomLocation(forest.coordinates[0], forest.coordinates[1]);
                       return;
                     }
                     setSelectedForest(forest);
                   }
                 }}
               >
                 <Popup autoPan={false}>
                    <ForestHoverCard forest={forest} language={language} />
                 </Popup>
               </Marker>
             );
          })}
        </LayerGroup>

        {userPos && <Marker position={userPos} icon={UserIcon} />}
        <LeafletPopupPlacement />
      </MapContainer>

      {/* --- FULL SCREEN WEATHER DASHBOARD OVERLAY --- */}
      {selectedForest && (
        <div className="fixed inset-0 z-[3000] h-[100dvh] min-h-[100dvh] bg-slate-950/95 backdrop-blur-sm flex flex-col animate-in fade-in duration-300 md:pl-[60px]">
           {/* ... Dashboard Header & Content ... */}
           {/* Header - Centralized with Sidebar Padding */}
           <div className="flex-none flex items-center justify-center px-6 pt-[max(1.5rem,env(safe-area-inset-top))] pb-6 border-b border-slate-800 bg-slate-900/50 relative min-h-[120px]">
              
              {/* Centered Title Group */}
              <div className="flex flex-col items-center gap-4 animate-in slide-in-from-bottom-4 duration-500 max-w-4xl text-center">
                  <div className="flex items-center gap-5 justify-center flex-wrap">
                       {getForestIconElement(selectedForest.type)}
                       <h2 className="text-3xl md:text-5xl font-black text-white tracking-tight uppercase drop-shadow-[0_0_15px_rgba(0,0,0,0.5)] leading-tight">
                         {selectedForest.name}
                       </h2>
                  </div>
                  
                  {/* Metadata Pill */}
                  <div className="flex flex-wrap justify-center items-center gap-x-6 gap-y-2 text-[10px] md:text-xs font-bold text-slate-400 bg-slate-950/60 px-6 py-2 rounded-full border border-slate-800/60 shadow-inner backdrop-blur-md">
                      <span className="flex items-center gap-2 text-blue-300">
                        <MapIcon size={14} className="opacity-70"/> 
                        <span className="font-mono">{t.dashboard.coordinates}: {selectedForest.coordinates[0].toFixed(3)}, {selectedForest.coordinates[1].toFixed(3)}</span>
                      </span>
                      <div className="hidden md:block w-px h-3 bg-slate-800"></div>
                      <span className="flex items-center gap-2 text-emerald-400">
                        <LandPlot size={14} className="opacity-70"/> 
                        <span>{t.dashboard.area}: {selectedForest.area.toLocaleString(language)} ha</span>
                      </span>
                      <div className="hidden md:block w-px h-3 bg-slate-800"></div>
                      <span className="flex items-center gap-2 text-purple-400">
                        <Globe2 size={14} className="opacity-70"/> 
                        <span>{forestWeather?.timezone || 'Europe/Sarajevo'}</span>
                      </span>
                  </div>
              </div>

              {/* Close Button - Absolute Right */}
              <button 
                onClick={() => setSelectedForest(null)} 
                className="absolute right-6 top-6 md:top-1/2 md:-translate-y-1/2 w-12 h-12 flex items-center justify-center rounded-full bg-slate-900/80 text-slate-400 hover:text-white hover:bg-red-500/20 hover:border-red-500 border border-slate-800 transition-all shadow-2xl z-50 group backdrop-blur-sm"
              >
                 <X size={24} className="group-hover:rotate-90 transition-transform duration-300" />
              </button>
           </div>

           {/* Content */}
           <div className="flex-1 overflow-y-auto p-4 pb-[max(1rem,env(safe-area-inset-bottom))] md:p-8 scrollbar-thin scrollbar-thumb-slate-700">
              {weatherError ? (
                  <div className="h-full flex flex-col items-center justify-center text-center text-slate-400 gap-4 px-6">
                    <AlertTriangle size={48} className="text-amber-400" />
                    <p className="max-w-md font-semibold">{tr(weatherError)}</p>
                    <button
                      type="button"
                      onClick={() => setSelectedForest(null)}
                      className="rounded-lg border border-slate-700 bg-slate-900 px-4 py-2 text-sm font-bold text-white hover:border-slate-500"
                    >
                      {language === Language.BS ? tr("Odaberi drugu lokaciju") : tr("Choose another location")}
                    </button>
                  </div>
              ) : loadingWeather || !forestWeather ? (
                  <div className="h-full flex flex-col items-center justify-center text-slate-500 gap-4">
                      <Loader2 size={48} className="animate-spin text-blue-500" />
                      <p className="font-mono text-sm tracking-widest uppercase">{t.dashboard.loading}</p>
                  </div>
              ) : (
                <div className="max-w-[1600px] mx-auto space-y-6">
                    
                    {/* GRID LAYOUT FOR DATA */}
                    <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">

                        {/* LEFT COLUMN: Standard Weather */}
                        <div className="space-y-6">
                             {/* CURRENT CONDITIONS HERO */}
                            <div className="bg-gradient-to-br from-blue-950 to-slate-900 border border-slate-800 rounded-3xl p-8 relative overflow-hidden">
                                <div className="absolute top-0 right-0 p-8 opacity-20 text-white">
                                    {React.createElement(getWeatherInfo(forestWeather.current.weather_code).icon, { size: 160 })}
                                </div>
                                
                                <div className="relative z-10">
                                    <div className="flex items-start justify-between mb-8">
                                        <div>
                                            <div className="text-blue-400 font-bold uppercase tracking-widest text-xs mb-2">{t.dashboard.currentConditions}</div>
                                            <div className="flex gap-4">
                                                <span className="text-8xl font-black text-white tracking-tighter">{Math.round(forestWeather.current.temperature_2m)}°</span>
                                                <div className="flex flex-col">
                                                    <span className="text-2xl font-medium text-white capitalize">{getWeatherInfo(forestWeather.current.weather_code).label}</span>
                                                    <span className="text-slate-400">{t.dashboard.feelsLike} {Math.round(forestWeather.current.apparent_temperature)}°</span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                                        {[
                                            { label: t.dashboard.wind, val: tr("{0} km/h", [forestWeather.current.wind_speed_10m]), sub: `${forestWeather.current.wind_direction_10m}°`, icon: Wind, color: 'text-cyan-400' },
                                            { label: t.dashboard.humidity, val: `${forestWeather.current.relative_humidity_2m}%`, sub: 'Relative', icon: Droplets, color: 'text-blue-400' },
                                            { label: t.dashboard.pressure, val: tr("{0} hPa", [Math.round(forestWeather.current.pressure_msl)]), sub: 'MSL', icon: Gauge, color: 'text-emerald-400' },
                                            { label: t.dashboard.precipitation, val: `${forestWeather.current.precipitation} mm`, sub: 'Current', icon: Umbrella, color: 'text-blue-300' },
                                            { label: t.dashboard.uvIndex, val: `${forestWeather.hourly.uv_index[getCurrentHourIndex(forestWeather)]}`, sub: 'Scale', icon: SunDim, color: 'text-yellow-400' },
                                            { label: t.dashboard.windGusts, val: tr("{0} km/h", [forestWeather.current.wind_gusts_10m]), sub: 'Max', icon: Wind, color: 'text-orange-400' },
                                        ].map((stat, i) => (
                                            <div key={i} className="bg-slate-950/50 border border-slate-800/50 rounded-xl p-3 backdrop-blur-sm">
                                                <div className="flex items-center gap-2 mb-1">
                                                    <stat.icon size={14} className={stat.color} />
                                                    <span className="text-[10px] uppercase font-bold text-slate-500">{stat.label}</span>
                                                </div>
                                                <div className="text-lg font-bold text-white">{stat.val}</div>
                                                {stat.sub && <div className="text-[10px] text-slate-500 font-mono">{stat.sub}</div>}
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>

                             {/* FORECAST SECTION (TOGGLEABLE) */}
                             <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6">
                                <div className="flex items-center justify-between mb-4">
                                    <h3 className="text-slate-400 font-bold uppercase tracking-widest text-xs flex items-center gap-2">
                                        {forecastMode === 'daily' ? <Calendar size={14} /> : <Clock size={14} />} 
                                        {forecastMode === 'daily' ? t.dashboard.forecast7d : t.dashboard.forecast24h}
                                    </h3>
                                    <div className="flex bg-slate-950 rounded-lg p-1 border border-slate-800">
                                        <button 
                                            onClick={() => setForecastMode('hourly')}
                                            className={`px-3 py-1 rounded-md text-[10px] font-bold transition-all ${forecastMode === 'hourly' ? 'bg-blue-600 text-white' : 'text-slate-500 hover:text-slate-300'}`}
                                        >
                                            {t.dashboard.hourlyBtn}
                                        </button>
                                        <button 
                                            onClick={() => setForecastMode('daily')}
                                            className={`px-3 py-1 rounded-md text-[10px] font-bold transition-all ${forecastMode === 'daily' ? 'bg-blue-600 text-white' : 'text-slate-500 hover:text-slate-300'}`}
                                        >
                                            {t.dashboard.dailyBtn}
                                        </button>
                                    </div>
                                </div>
                                
                                <div className="flex gap-3 overflow-x-auto pb-4 scrollbar-thin scrollbar-thumb-slate-700 scrollbar-track-transparent">
                                    {forecastMode === 'daily' ? (
                                        // DAILY FORECAST CARDS (SQUARE)
                                        (() => {
                                          const todayIndex = Math.max(0, forestWeather.daily.time.indexOf(forestWeather.current.time.slice(0, 10)));
                                          return forestWeather.daily.time.slice(todayIndex, todayIndex + 7).map((timeStr, offset) => {
                                            const i = todayIndex + offset;
                                            const code = forestWeather.daily.weather_code[i];
                                            const max = forestWeather.daily.temperature_2m_max[i];
                                            const min = forestWeather.daily.temperature_2m_min[i];
                                            const prob = forestWeather.daily.precipitation_probability_max[i];
                                            const wInfo = getWeatherInfo(code);

                                            return (
                                                <div key={i} className="flex-shrink-0 w-32 h-32 flex flex-col items-center justify-between p-4 rounded-2xl bg-slate-950 border border-slate-800 hover:border-slate-600 transition-all group shadow-lg">
                                                    <span className="text-xs font-bold text-slate-400 group-hover:text-blue-400 transition-colors uppercase tracking-wider">{offset === 0 ? t.dashboard.today : fmtDay(timeStr)}</span>
                                                    
                                                    <wInfo.icon size={32} className="text-white" />
                                                    
                                                    <div className="flex flex-col items-center">
                                                        <div className="flex items-baseline gap-1">
                                                             <span className="text-white font-black text-lg">{Math.round(max)}°</span>
                                                             <span className="text-slate-600 text-xs font-bold">/ {Math.round(min)}°</span>
                                                        </div>
                                                    </div>
                                                    {prob > 0 ? (
                                                        <div className="flex items-center gap-1 text-[10px] font-bold text-blue-400 bg-blue-900/20 px-2 py-0.5 rounded-full w-full justify-center">
                                                            <Droplets size={10} /> {prob}%
                                                        </div>
                                                    ) : (
                                                         <div className="h-[22px]" /> // Spacer
                                                    )}
                                                </div>
                                            );
                                          });
                                        })()
                                    ) : (
                                        // HOURLY FORECAST CARDS (SQUARE)
                                        (() => {
                                            const startIdx = getCurrentHourIndex(forestWeather);
                                            if (startIdx === -1) return <div className="text-slate-500 text-xs p-4">{tr("No hourly data available")}</div>;
                                            
                                            return forestWeather.hourly.time.slice(startIdx, startIdx + 24).map((timeStr, i) => {
                                                const idx = startIdx + i;
                                                const temp = forestWeather.hourly.temperature_2m[idx];
                                                const code = forestWeather.hourly.weather_code[idx];
                                                const prob = forestWeather.hourly.precipitation_probability[idx];
                                                const wInfo = getWeatherInfo(code);

                                                return (
                                                    <div key={i} className="flex-shrink-0 w-32 h-32 flex flex-col items-center justify-between p-4 rounded-2xl bg-slate-950 border border-slate-800 hover:border-slate-600 transition-all group shadow-lg">
                                                        <span className="text-xs font-bold text-slate-500 group-hover:text-blue-400 transition-colors uppercase tracking-wider">{i === 0 ? t.dashboard.now : fmtTime(timeStr)}</span>
                                                        <wInfo.icon size={32} className="text-slate-300 group-hover:text-white transition-colors" />
                                                        <span className="text-white font-black text-2xl">{Math.round(temp)}°</span>
                                                        <div className={`text-[10px] font-bold flex items-center gap-1.5 px-2 py-1 rounded-full ${prob > 0 ? 'text-blue-400 bg-blue-500/10' : 'text-slate-700 bg-slate-900'}`}>
                                                            <Droplets size={10} /> {prob}%
                                                        </div>
                                                    </div>
                                                );
                                            });
                                        })()
                                    )}
                                </div>
                            </div>

                             {/* RAIN PROBABILITY GRAPH (Next 12 Hours) */}
                            <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 flex flex-col">
                                <h3 className="text-slate-400 font-bold uppercase tracking-widest text-xs mb-6 flex items-center gap-2">
                                    <Umbrella size={14} /> {t.dashboard.rainProb}
                                </h3>
                                {/* Explicit height is required for child percentage heights to work reliably in flex containers */}
                                <div className="h-40 flex items-end gap-1 w-full"> 
                                    {(() => {
                                    const startIdx = getCurrentHourIndex(forestWeather);
                                    // Show next 12 hours or fallback
                                    const hoursToShow = startIdx !== -1 ? forestWeather.hourly.precipitation_probability.slice(startIdx, startIdx + 12) : [];
                                    
                                    if (hoursToShow.length === 0) return <div className="text-slate-500 text-xs w-full text-center self-center">{tr("No hourly data")}</div>;

                                    return hoursToShow.map((prob, i) => (
                                        <div 
                                            key={i} 
                                            className="flex-1 bg-slate-950/50 rounded-t-sm relative group mx-0.5 flex flex-col justify-end h-full"
                                        >
                                            <div 
                                                className="w-full bg-blue-500 hover:bg-blue-400 transition-all duration-500 rounded-t-sm relative"
                                                style={{ 
                                                    height: `${Math.max(prob || 0, 4)}%`, // Ensure minimal visibility
                                                    minHeight: '4px',
                                                    opacity: prob > 0 ? 1 : 0.2
                                                }}
                                            >
                                                 {/* Tooltip */}
                                                 <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 bg-white text-slate-900 text-[10px] font-bold rounded opacity-0 group-hover:opacity-100 whitespace-nowrap z-10 shadow-xl pointer-events-none transition-opacity">
                                                    +{i}h: {prob}%
                                                </div>
                                            </div>
                                        </div>
                                    ));
                                    })()}
                                </div>
                                <div className="flex justify-between text-[10px] text-slate-600 font-mono mt-2 pt-2 border-t border-slate-800">
                                    <span>{t.dashboard.now}</span>
                                    <span>+6h</span>
                                    <span>+12h</span>
                                </div>
                            </div>
                        </div>

                        {/* RIGHT COLUMN: Advanced Analysis */}
                        <div className="space-y-6">
                            
                            {/* FIRE RISK INDICES */}
                            {selectedForest.id.startsWith('custom-') ? <LocationFwiReadout key={selectedForest.id}
                                name={selectedForest.name} lat={selectedForest.coordinates[0]} lng={selectedForest.coordinates[1]} /> : (() => {
                                const hIdx = getCurrentHourIndex(forestWeather);
                                const risk = calculateFireIndices(forestWeather, hIdx);
                                return (
                                    <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6">
                                        <h3 className="text-slate-400 font-bold uppercase tracking-widest text-xs mb-6 flex items-center gap-2">
                                            <Flame size={14} className="text-red-500" /> {t.dashboard.fireRisk}
                                        </h3>
                                        <div className="space-y-4">
                                            {/* Bosnian FWI */}
                                            <div className="bg-slate-950 p-4 rounded-xl border border-slate-800/50">
                                                <div className="flex justify-between items-center mb-3">
                                                    <div className="flex items-center gap-2">
                                                        <div className="w-2.5 h-2.5 rounded-full bg-purple-500 shadow-[0_0_10px_rgba(168,85,247,0.6)]"></div>
                                                        <span className="text-sm font-black text-white tracking-wide">{t.dashboard.fwiBosnian}</span>
                                                    </div>
                                                    <span className={`text-[11px] font-black uppercase tracking-widest px-2 py-0.5 rounded bg-slate-950/50 border border-white/5 ${risk.fwiColor}`}>{risk.fwiRisk}</span>
                                                </div>
                                                <div className="relative pt-6 pb-2">
                                                    {/* Value Indicator Arrow */}
                                                    <div 
                                                        className="absolute top-2 transition-all duration-1000 ease-out z-20"
                                                        style={{ 
                                                            left: `${Math.min(100, (risk.fwiBosnian / EFFIS_FWI_DISPLAY_MAX) * 100)}%`,
                                                            transform: 'translateX(-50%)' 
                                                        }}
                                                    >
                                                        <div className="w-0 h-0 border-l-[6px] border-l-transparent border-r-[6px] border-r-transparent border-t-[8px] border-t-white drop-shadow-[0_0_5px_rgba(0,0,0,0.8)]" />
                                                    </div>
                                                    
                                                    {/* Full Gradient Scale Bar */}
                                                    <div className="w-full h-4 rounded-full bg-gradient-to-r from-green-500 via-orange-500 to-red-500 shadow-[inset_0_2px_4px_rgba(0,0,0,0.3)] relative overflow-hidden border border-white/10">
                                                        {/* Scale Ticks */}
                                                        <div className="absolute inset-0 flex justify-between px-[1px]">
                                                            {[...Array(9)].map((_, i) => (
                                                                <div key={i} className="w-px h-full bg-slate-950/30" />
                                                            ))}
                                                        </div>
                                                    </div>

                                                    {/* Scale Labels */}
                                                    <div className="flex justify-between px-0.5 mt-1.5">
                                                        {EFFIS_FWI_TICKS.map(v => (
                                                            <span key={v} className="text-[10px] font-black text-slate-400 font-mono">
                                                                {v}
                                                            </span>
                                                        ))}
                                                    </div>
                                                </div>
                                                <div className="mt-2 text-[11px] text-slate-400 font-mono text-right flex justify-end items-center gap-1.5">
                                                    <span className="text-white font-black text-sm">{risk.fwiBosnian.toFixed(2)}</span>
                                                    <span className="opacity-40">{tr("EFFIS scale")}</span>
                                                </div>

                                                <div className="mt-4 pt-4 border-t border-white/5 space-y-5">
                                                    {/* Factors Grid */}
                                                    <div>
                                                        <div className="flex items-center gap-2 mb-3">
                                                            <div className="w-1 h-3 bg-blue-500 rounded-full"></div>
                                                            <span className="text-[10px] font-black text-slate-300 uppercase tracking-widest">
                                                                {language === Language.BS ? tr("INPUT PARAMETERS") : tr("INPUT PARAMETERS")}
                                                            </span>
                                                        </div>
                                                        <div className="grid grid-cols-4 gap-2">
                                                            {[
                                                                { i: Thermometer, l: 'Temp', c: 'text-orange-400' },
                                                                { i: Droplets, l: language === Language.BS ? tr("Humidity") : tr("Humi"), c: 'text-blue-400' },
                                                                { i: Wind, l: language === Language.BS ? tr("Vjetar") : tr("Wind"), c: 'text-emerald-400' },
                                                                { i: CloudRain, l: language === Language.BS ? tr("Kiša") : tr("Rain"), c: 'text-indigo-400' }
                                                            ].map((item, idx) => (
                                                                <div key={idx} className="flex flex-col items-center gap-1.5 p-2 rounded-xl bg-white/[0.03] border border-white/5 transition-all hover:bg-white/[0.08]">
                                                                    <item.i size={14} className={item.c} />
                                                                    <span className="text-[8px] font-bold text-slate-500 uppercase tracking-tighter">{item.l}</span>
                                                                </div>
                                                            ))}
                                                        </div>
                                                    </div>

                                                    {/* Formula Deep Dive */}
                                                    <div>
                                                        <div className="flex items-center gap-2 mb-3">
                                                            <div className="w-1 h-3 bg-purple-500 rounded-full shadow-[0_0_8px_rgba(168,85,247,0.5)]"></div>
                                                            <span className="text-[10px] font-black text-slate-300 uppercase tracking-widest">
                                                                {language === Language.BS ? tr("STRUKTURA FORMULE") : tr("FORMULA STRUCTURE")}
                                                            </span>
                                                        </div>
                                                        <div className="space-y-3">
                                                            {[
                                                                { label: 'FFMC', name: language === Language.BS ? tr("Surface moisture") : tr("Fine Fuel Moisture"), p: 45, color: 'bg-blue-500', desc: language === Language.BS ? tr("Odziv na promjene < 1h") : tr("Responds in < 1h") },
                                                                { label: 'DMC', name: language === Language.BS ? tr("Srednji sloj") : tr("Duff Moisture"), p: 30, color: 'bg-emerald-500', desc: language === Language.BS ? tr("Odziv 12-15 dana") : tr("12-15 day response") },
                                                                { label: 'DC', name: language === Language.BS ? tr("Deep drought") : tr("Drought Code"), p: 25, color: 'bg-orange-500', desc: language === Language.BS ? tr("Dugoročni deficit") : tr("Long-term deficit") }
                                                            ].map((code, idx) => (
                                                                <div key={idx} className="space-y-1.5 group">
                                                                    <div className="flex justify-between items-end">
                                                                        <div className="flex flex-col">
                                                                            <span className="text-[10px] font-black text-white leading-none mb-0.5">{code.label} <span className="text-slate-500 font-bold ml-1">| {code.name}</span></span>
                                                                            <span className="text-[8px] text-slate-500 font-bold italic">{code.desc}</span>
                                                                        </div>
                                                                        <span className="text-[10px] font-black text-white opacity-40 group-hover:opacity-100 transition-opacity">{code.p}%</span>
                                                                    </div>
                                                                    <div className="w-full h-1.5 bg-slate-900 rounded-full overflow-hidden border border-white/5">
                                                                        <div className={`h-full ${code.color} rounded-full transition-all duration-1000 delay-300 shadow-[0_0_8px] shadow-current`} style={{ width: `${code.p}%` }}></div>
                                                                    </div>
                                                                </div>
                                                            ))}
                                                        </div>
                                                    </div>

                                                    {/* Vegetation Factor */}
                                                    <div>
                                                        <div className="flex items-center gap-2 mb-3">
                                                            <div className="w-1 h-3 bg-emerald-500 rounded-full shadow-[0_0_8px_rgba(16,185,129,0.5)]"></div>
                                                            <span className="text-[10px] font-black text-slate-300 uppercase tracking-widest">
                                                                {language === Language.BS ? tr("VEGETACIJSKI FAKTOR") : tr("VEGETATION FACTOR")}
                                                            </span>
                                                        </div>
                                                        <div className="grid grid-cols-2 gap-3">
                                                            <div className="p-2 rounded-xl bg-white/[0.02] border border-white/5">
                                                                <div className="flex justify-between items-center mb-1">
                                                                    <span className="text-[8px] font-black text-slate-500 uppercase">{language === Language.BS ? tr("Četinari") : tr("Coniferous")}</span>
                                                                    <span className="text-[8px] font-black text-red-500">+15%</span>
                                                                </div>
                                                                <p className="text-[8px] text-slate-500 leading-tight">
                                                                    {language === Language.BS ? tr("Visoka zapaljivost zbog smola i niske vlažnosti iglica.") : tr("High flammability due to resins and low needle moisture.")}
                                                                </p>
                                                            </div>
                                                            <div className="p-2 rounded-xl bg-white/[0.02] border border-white/5">
                                                                <div className="flex justify-between items-center mb-1">
                                                                    <span className="text-[8px] font-black text-slate-500 uppercase">{language === Language.BS ? tr("Bjelogorica") : tr("Deciduous")}</span>
                                                                    <span className="text-[8px] font-black text-emerald-500">-10%</span>
                                                                </div>
                                                                <p className="text-[8px] text-slate-500 leading-tight">
                                                                    {language === Language.BS ? tr("Higher leaf moisture provides natural fire resistance.") : tr("Higher leaf moisture provides natural fire resistance.")}
                                                                </p>
                                                            </div>
                                                        </div>
                                                    </div>

                                                    <div className="p-3 rounded-xl bg-blue-500/5 border border-blue-500/10 space-y-2.5">
                                                        <p className="text-[9px] text-slate-400 leading-relaxed italic">
                                                            <span className="text-blue-400 font-black not-italic mr-1">{tr("MODEL:")}</span>
                                                            {language === Language.BS
                                                                ? tr("Bosnian NFFIS FWI uses the original ISI and BUI estimates from temperature, humidity, wind and dry days. Canadian FWI is a separate COG layer.")
                                                                : tr("Bosnian NFFIS FWI uses the original ISI and BUI estimates from temperature, humidity, wind and dry-day count. Canadian FWI is available as a separate COG layer.")}
                                                        </p>
                                                        <div className="h-px bg-white/5 w-full"></div>
                                                        <p className="text-[9px] text-slate-500 leading-relaxed italic">
                                                            <span className="text-emerald-400 font-black not-italic mr-1">{tr("ADJUSTMENT:")}</span>
                                                            {language === Language.BS
                                                                ? tr("FWI describes fire danger, not simulated spread. Fuel, slope and wind are applied separately by the Pyretechnics spread scenario.")
                                                                : tr("FWI describes fire danger, not simulated spread. Fuel, slope and wind are applied separately by the Pyretechnics spread scenario.")}
                                                        </p>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })()}

                            {/* ADVANCED ATMOSPHERIC DATA */}
                            <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6">
                                <h3 className="text-slate-400 font-bold uppercase tracking-widest text-xs mb-6 flex items-center gap-2">
                                    <LayersIcon size={14} className="text-blue-400" /> {t.dashboard.advancedAtmosphere}
                                </h3>
                                <div className="grid grid-cols-2 gap-3 text-xs">
                                     {[
                                        { l: t.dashboard.seaLevelPress, v: tr("{0} hPa", [Math.round(forestWeather.hourly.pressure_msl[getCurrentHourIndex(forestWeather)])]), i: Gauge },
                                        { l: t.dashboard.surfacePress, v: tr("{0} hPa", [Math.round(forestWeather.hourly.surface_pressure[getCurrentHourIndex(forestWeather)])]), i: ArrowUp },
                                        { l: t.dashboard.visibility, v: `${(forestWeather.hourly.visibility[getCurrentHourIndex(forestWeather)] / 1000).toFixed(1)} km`, i: Eye },
                                        { l: t.dashboard.evapotranspiration, v: `${forestWeather.hourly.evapotranspiration[getCurrentHourIndex(forestWeather)]} mm`, i: Droplets },
                                        { l: t.dashboard.et0, v: `${forestWeather.hourly.et0_fao_evapotranspiration[getCurrentHourIndex(forestWeather)]} mm`, i: Sprout },
                                        { l: t.dashboard.vapourPress, v: tr("{0} kPa", [forestWeather.hourly.vapour_pressure_deficit[getCurrentHourIndex(forestWeather)]]), i: Cloud },
                                        { l: t.dashboard.cloudCover, v: `${forestWeather.hourly.cloud_cover[getCurrentHourIndex(forestWeather)]}%`, i: Cloud },
                                        { l: t.dashboard.lowClouds, v: `${forestWeather.hourly.cloud_cover_low[getCurrentHourIndex(forestWeather)]}%`, i: Cloud },
                                        { l: t.dashboard.midClouds, v: `${forestWeather.hourly.cloud_cover_mid[getCurrentHourIndex(forestWeather)]}%`, i: Cloud },
                                        { l: t.dashboard.highClouds, v: `${forestWeather.hourly.cloud_cover_high[getCurrentHourIndex(forestWeather)]}%`, i: Cloud },
                                     ].map((item, i) => (
                                         <div key={i} className="flex items-center justify-between p-2 rounded bg-slate-950 border border-slate-800">
                                             <div className="flex items-center gap-2 text-slate-400">
                                                 <item.i size={12} /> {item.l}
                                             </div>
                                             <span className="font-mono text-white">{item.v}</span>
                                         </div>
                                     ))}
                                </div>
                            </div>

                            {/* WIND & SOIL PROFILES */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                                {/* Wind Profile */}
                                <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6">
                                    <h3 className="text-slate-400 font-bold uppercase tracking-widest text-xs mb-4 flex items-center gap-2">
                                        <Wind size={14} className="text-cyan-400" /> {t.dashboard.verticalWind}
                                    </h3>
                                    <div className="space-y-2">
                                        {[180, 120, 80, 10].map(h => {
                                            const hIdx = getCurrentHourIndex(forestWeather);
                                            const speed = forestWeather.hourly[`wind_speed_${h}m` as keyof typeof forestWeather.hourly][hIdx];
                                            const dir = forestWeather.hourly[`wind_direction_${h}m` as keyof typeof forestWeather.hourly][hIdx];
                                            return (
                                                <div key={h} className="flex justify-between items-center text-xs p-2 bg-slate-950 rounded border border-slate-800/50">
                                                    <span className="text-slate-500 font-mono w-12">{h}m</span>
                                                    <div className="flex items-center gap-2">
                                                        <Navigation size={10} style={{ transform: `rotate(${dir}deg)`}} className="text-cyan-500" />
                                                        <span className="text-white font-bold">{speed} <span className="text-[9px] text-slate-600 font-normal">{tr("km/h")}</span></span>
                                                    </div>
                                                </div>
                                            )
                                        })}
                                    </div>
                                </div>

                                {/* Soil Profile */}
                                <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6">
                                    <h3 className="text-slate-400 font-bold uppercase tracking-widest text-xs mb-4 flex items-center gap-2">
                                        <LayersIcon size={14} className="text-amber-600" /> {t.dashboard.soilProfile}
                                    </h3>
                                     <div className="space-y-2">
                                        {[0, 6, 18, 54].map(d => {
                                            const hIdx = getCurrentHourIndex(forestWeather);
                                            const temp = forestWeather.hourly[`soil_temperature_${d}cm` as keyof typeof forestWeather.hourly][hIdx];
                                            // Handle varying moisture depths key names broadly or approximate
                                            let moistureKey = '';
                                            if (d === 0) moistureKey = 'soil_moisture_0_to_1cm';
                                            else if (d === 6) moistureKey = 'soil_moisture_3_to_9cm'; // approx
                                            else if (d === 18) moistureKey = 'soil_moisture_9_to_27cm'; // approx
                                            else moistureKey = 'soil_moisture_27_to_81cm';
                                            
                                            const moisture = forestWeather.hourly[moistureKey as keyof typeof forestWeather.hourly]?.[hIdx] ?? 0;

                                            return (
                                                <div key={d} className="flex justify-between items-center text-xs p-2 bg-slate-950 rounded border border-slate-800/50">
                                                    <span className="text-slate-500 font-mono w-12">{d}{tr("cm")}</span>
                                                    <div className="flex items-center gap-3">
                                                        <span className="text-amber-200 flex items-center gap-1"><Thermometer size={10}/> {temp}°</span>
                                                        <span className="text-blue-400 flex items-center gap-1"><Droplets size={10}/> {moisture}</span>
                                                    </div>
                                                </div>
                                            )
                                        })}
                                    </div>
                                </div>
                            </div>

                        </div>
                    </div>
                </div>
              )}
           </div>
        </div>
      )}

      <div
        className="fixed top-0 left-0 right-0 z-[1900] bg-slate-950 md:hidden pointer-events-none"
        style={{ height: 'env(safe-area-inset-top)' }}
      />

      {isExtremeFwiTest && (
        <div className="pointer-events-none absolute bottom-8 left-1/2 z-[2400] -translate-x-1/2">
          <div className="rounded-lg border border-red-400 bg-red-950/95 px-4 py-2 text-center text-[11px] font-black uppercase tracking-wider text-red-100 shadow-2xl backdrop-blur">{tr("FWI test mode — localized synthetic fire-spread plume at Hutovo Blato ")}</div>
        </div>
      )}

      {/* Floating Operations Header (Aesthetic) - Hides when interaction banners are active */}
      {!isPickingLocation && !isReporting && (
        <div ref={statusPanelRef} className="absolute top-[calc(env(safe-area-inset-top)+4.5rem)] left-4 right-4 md:top-4 md:left-20 md:right-auto z-[2000] pointer-events-none animate-in fade-in zoom-in-95 duration-300">
          <div className="bg-slate-950/90 backdrop-blur-md border border-slate-800 px-4 py-2 rounded-lg shadow-2xl flex items-center gap-4 md:w-auto">
            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <div className="flex flex-col">
              <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest leading-none mb-1">{t.surveillanceNetwork}</span>
              <span className="text-xs font-bold text-white leading-none">{t.status}: {t.nominal} / {t.tracking} {incidents.length} {t.alerts}</span>
            </div>
          </div>
        </div>
      )}

      {/* Map Controls */}
      <MapControls 
        containerRef={mapControlsRef}
        activeLayers={activeLayers} 
        onToggleLayer={onToggleLayer} 
        onSetBaseLayer={onSetBaseLayer}
        isDarkMode={isDarkMode}
        onToggleTheme={onToggleTheme}
        showLegend={showLegend}
        onToggleLegend={() => setShowLegend(!showLegend)}
        language={language}
        isSuperAdmin={isSuperAdmin}
        onStartPickingLocation={() => setIsPickingLocation(true)}
        onFitBosnia={() => { if (!fwiMapLoading) fitBosnia(); }}
        fwiLoading={fwiMapLoading}
        canViewMapLayers={canViewMapLayers}
        canViewFwi={canViewFwi}
        canViewFireMonitoring={canViewFireMonitoring}
        canViewAws={canViewAws}
      />

      {/* PICK LOCATION BANNER - Relocated to top instead of status panel */}
      {isPickingLocation && (
        <div className="absolute top-[calc(env(safe-area-inset-top)+4.5rem)] left-4 right-4 md:top-4 md:left-20 md:right-auto z-[2500] pointer-events-none animate-in slide-in-from-top-4 duration-500">
          <div className="bg-blue-600 border border-blue-400 pl-6 pr-3 py-2.5 rounded-xl shadow-[0_20px_50px_rgba(37,99,235,0.4)] flex items-center gap-4 pointer-events-auto backdrop-blur-md md:w-[420px]">
            <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center animate-pulse shrink-0">
              <MapPin size={20} className="text-white" />
            </div>
            <div className="flex flex-col flex-1">
              <span className="text-white font-black uppercase tracking-widest text-[9px] leading-none mb-1">
                {language === Language.BS ? tr("SELECT LOCATION FOR FWI CALCULATION") : tr("SELECT LOCATION FOR FWI CALCULATION")}
              </span>
              <span className="text-blue-100 text-[11px] font-bold leading-tight">
                {language === Language.BS ? tr("Pritisnite na mapu za analizu") : tr("Tap on map for analysis")}
              </span>
            </div>
            <button 
              onClick={() => setIsPickingLocation(false)}
              className="p-2 hover:bg-white/10 rounded-full transition-colors text-white/70 hover:text-white shrink-0 -mr-1"
            >
              <X size={20} />
            </button>
          </div>
        </div>
      )}

      {/* Stacked Legends Container (Left) */}
      {showLegend && (
        <div ref={legendPanelRef} className="absolute bottom-28 left-4 right-4 md:bottom-8 md:left-[4.5rem] md:right-auto z-[2000] flex flex-row md:flex-col gap-2 animate-in slide-in-from-left-2 duration-300">
          {/* Existing GIS Legend */}
          <div className="order-1 md:order-2 flex-1 md:flex-none min-w-0 md:min-w-[160px] bg-slate-950/90 backdrop-blur-md border border-slate-800 p-3 rounded-xl shadow-2xl">
            <div className="flex items-center justify-between gap-2 mb-3">
              <div className="flex items-center gap-2">
                <Info size={14} className="text-blue-500" />
                <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{t.gisLegend}</span>
              </div>
              <button onClick={() => setShowLegend(false)} className="text-slate-600 hover:text-slate-400 md:hidden">
                <ChevronRight size={12} className="rotate-90" />
              </button>
            </div>
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-[10px] font-bold text-slate-400">
                <div className="w-2 h-2 rounded-full bg-red-600 shadow-[0_0_8px_rgba(220,38,38,0.5)]" /> {t.legend.activeFire}
              </div>
              <div className="flex items-center gap-2 text-[10px] font-bold text-slate-400">
                <div className="w-2 h-2 rounded-full bg-blue-600 shadow-[0_0_8px_rgba(37,99,235,0.5)]" /> {t.legend.activeFlood}
              </div>
              <div className="flex items-center gap-2 text-[10px] font-bold text-slate-400">
                <div className="w-2 h-2 rounded-full border border-blue-500" /> {t.legend.sensorStation}
              </div>
              <div className="pt-1 mt-1 border-t border-slate-800/50">
                 <div className="flex items-center gap-2 text-[10px] font-bold text-slate-400">
                  <div className="w-2 h-2 rounded-full bg-emerald-500" /> {t.legend.liveData}
                </div>
              </div>
            </div>
          </div>

          {/* New Classification Legend */}
          <div className="order-2 md:order-1 flex-1 md:flex-none min-w-0 md:min-w-[160px] bg-slate-950/90 backdrop-blur-md border border-slate-800 p-3 rounded-xl shadow-2xl">
            <div className="flex items-center gap-2 mb-3">
              <Trees size={14} className="text-emerald-500" />
              <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{t.classLegend}</span>
            </div>
            <div className="space-y-2">
              {Object.values(RegionType).map((type) => {
                 const style = REGION_STYLES[type];
                 const path = ICON_PATHS[style.iconType] || ICON_PATHS.tree;
                 return (
                   <div key={type} className="flex items-center gap-2 text-[10px] font-bold text-slate-400">
                     <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={style.color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" dangerouslySetInnerHTML={{ __html: path }} />
                     {t.regionTypes[type]}
                   </div>
                 )
              })}
            </div>
          </div>
        </div>
      )}

      <div className="pointer-events-none absolute bottom-8 right-4 z-[2000] flex flex-col items-end gap-2">
        <div ref={gpsFabRef}>
          <FwiMapNavigation language={language} disabled={fwiMapLoading || !map} locating={isLocating}
            onLocate={handleLocateMe} onZoomIn={() => map?.zoomIn()} onZoomOut={() => map?.zoomOut()} />
        </div>
      {activeFwiLayerInfo && (
        <div className="pointer-events-auto hidden md:flex flex-col bg-slate-950/90 backdrop-blur-md border border-slate-800 p-4 rounded-xl shadow-2xl w-[min(560px,calc(100vw_-_8rem))] animate-in slide-in-from-right-2 duration-300">
          <div className="mb-2 flex items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-2">
              <div className="w-2.5 h-2.5 rounded-full shadow-[0_0_8px_rgba(249,115,22,0.55)]" style={{ background: activeFwiLayerInfo.iconGradient }} />
              <span className="text-[12px] font-black text-white tracking-wide">{activeFwiLayerInfo.title}</span>
            </div>
            {activeFwiLayerInfo.currentValue !== null && Number.isFinite(activeFwiLayerInfo.currentValue) &&
              <span className="shrink-0 text-sm font-black text-orange-300" aria-live="polite">{activeFwiLayerInfo.valueLabel} {activeFwiLayerInfo.currentValue.toFixed(1)}</span>}
          </div>
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-[180px] flex-1">
              <div className="relative mt-4 mb-2">
                {activeFwiLayerInfo.currentValue !== null && Number.isFinite(activeFwiLayerInfo.currentValue) && (
                  <div className="absolute -top-3.5 z-20 -translate-x-1/2 transition-[left] duration-300"
                    style={{ left: `${Math.max(0, Math.min(100, (activeFwiLayerInfo.currentValue - activeFwiLayerInfo.min) / (activeFwiLayerInfo.max - activeFwiLayerInfo.min) * 100))}%` }}
                    title={`${activeFwiLayerInfo.valueLabel} ${activeFwiLayerInfo.currentValue.toFixed(1)}`} role="img" aria-label={`${activeFwiLayerInfo.valueLabel} ${activeFwiLayerInfo.currentValue.toFixed(1)}`}>
                    <div className="h-0 w-0 border-l-[6px] border-r-[6px] border-t-[8px] border-l-transparent border-r-transparent border-t-white drop-shadow-[0_0_5px_rgba(0,0,0,0.8)]" />
                  </div>
                )}
                <div className="relative h-4 w-full overflow-hidden rounded-full border border-white/10 shadow-[inset_0_2px_4px_rgba(0,0,0,0.3)]" style={{ background: activeFwiLayerInfo.gradient }}>
                  <div className="absolute inset-0 flex justify-between px-[1px]">
                    {(activeFwiLayerInfo.ticks ?? []).map(tick => <div key={tick.value} className="absolute h-full w-px bg-slate-950/30"
                      style={{ left: `${tick.position * 100}%` }} />)}
                  </div>
                </div>
              </div>
              {/* A legend without ticks should lose its labels, never blank the map. */}
              {activeFwiLayerInfo.valueLabel === 'FWI' ? <FwiScaleLabels /> : <IndexScaleLabels ticks={activeFwiLayerInfo.ticks ?? []} label={activeFwiLayerInfo.title} />}
            </div>

          </div>
          {activeLayers.has(MapLayer.FWI_BOSNIAN) && <BosnianFwiDateControls date={fwiDate} renderedDate={renderedBosnianDate} onChange={onFwiDateChange} language={language} loading={isLoadingFwi} onTimelineSelect={date => onFwiDateChange?.(date, isSuperAdmin)} />}
          {/* Every daily index (FWI COG, Angström, GFDI, KBDI) gets the date timeline; Bosnian FWI has its own date controls. */}
          {dailyIndexType && <div className="mt-3 border-t border-slate-800 pt-3">
            <div className="mb-2 flex items-center gap-3">
              <span className="text-[9px] font-black uppercase tracking-wider text-slate-500">
                {language === Language.BS ? tr("Historijski {0}", [dailyIndexName]) : tr("Historical {0}", [dailyIndexName])}
              </span>
            </div>
            <FwiDateRangePicker range={fwiRange} onChange={changeFwiRange} language={language}
              maxDate={defaultFwiDateRange().to} firstAvailableDate={allFwiArchive[0]?.valid_at.slice(0, 10)} />
            {allFwiArchive.length > 0 ? <>
              <FwiDateTimeline products={fwiDate && !selectedFwiProduct ? [] : fwiArchive} range={fwiRange} index={selectedFwiArchiveIndex}
                playing={isFwiTimelapsePlaying} onTogglePlaying={() => {
                  if (!isFwiTimelapsePlaying && fwiArchive.length) {
                    const next = selectedFwiArchiveIndex >= fwiArchive.length - 1 ? 0 : selectedFwiArchiveIndex;
                    setSelectedFwiArchiveIndex(next);
                    onFwiDateChange?.(fwiArchive[next].valid_at.slice(0, 10));
                  }
                  setIsFwiTimelapsePlaying(playing => !playing);
                }} onSelect={(index) => {
                setIsFwiTimelapsePlaying(false);
                const product = fwiArchive[index];
                if (!product) return;
                setSelectedFwiArchiveIndex(index);
                onFwiDateChange?.(product.valid_at.slice(0, 10), isSuperAdmin);
              }} language={language} />
            </> : <div className="text-[10px] text-slate-500">
              {isLoadingFwiArchive
                ? (language === Language.BS ? tr("Učitavanje datuma…") : tr("Loading dates…"))
                : (fwiArchiveError ?? (language === Language.BS ? tr("No saved daily products yet ({0}).", [dailyIndexName]) : tr("No daily {0} products have been saved yet.", [dailyIndexName])))}
            </div>}
          </div>}
          {isFireSpreadActive && (
            <div className="mt-3 border-t border-slate-800 pt-2">
              <button
                type="button"
                onClick={() => setIsSpreadLegendExpanded((expanded) => !expanded)}
                className="flex w-full items-center justify-between gap-2 rounded-md px-1 py-1 text-left hover:bg-slate-900/70"
                aria-expanded={isSpreadLegendExpanded}
              >
                <span className="flex items-center gap-2 text-[9px] font-black uppercase tracking-wider text-slate-400">
                  <ChevronRight size={12} className={`text-orange-400 transition-transform ${isSpreadLegendExpanded ? "rotate-90" : ''}`} />{tr("Pyretechnics spread scenarios ")}</span>
                <span className="text-[8px] font-bold uppercase text-slate-600">{tr("Downwind")}</span>
              </button>
              {isSpreadLegendExpanded && (
                <div className="pt-2">
                  <div className="grid grid-cols-4 gap-1 text-center text-[8px] font-bold uppercase text-slate-400">
                    {[
                      ['#facc15', 'Watch'],
                      ['#f97316', 'Elevated'],
                      ['#dc2626', 'High'],
                      ['#7f1d1d', 'Extreme'],
                    ].map(([color, label]) => (
                      <div key={label} className="flex flex-col items-center gap-1">
                        <div className="h-1.5 w-full rounded-full" style={{ backgroundColor: color }} />
                        <span>{tr(label)}</span>
                      </div>
                    ))}
                  </div>
                  <p className="mt-2 text-[8px] leading-tight text-slate-600">{tr("TEST / ADVISORY: polygons are produced by the pinned Pyretechnics engine from the selected fuel COG, terrain and forecast weather. Unapproved test fuel remains non-operational. ")}</p>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      </div>

      {/* Dynamic map scale */}
      <MapScaleControl map={map} />

      {/* Incident Reporting Banner - Relocated to top instead of status panel */}
      {isReporting && (
        <div className="absolute top-[calc(env(safe-area-inset-top)+4.5rem)] left-4 right-4 md:top-4 md:left-20 md:right-auto z-[3000] pointer-events-none animate-in slide-in-from-top-4 duration-500">
          <div className="bg-blue-600 border border-blue-400 pl-6 pr-3 py-2.5 rounded-xl shadow-[0_20px_50px_rgba(37,99,235,0.4)] flex items-center gap-4 pointer-events-auto backdrop-blur-md md:w-[420px]">
            <div className="w-12 h-12 rounded-full bg-white/20 flex items-center justify-center animate-pulse shrink-0">
              <NavIcon size={24} className="text-white" />
            </div>
            <div className="flex flex-col flex-1">
              <span className="text-white font-black uppercase tracking-widest text-[9px] leading-none mb-1">
                {t.dashboard.selectIncidentTitle}
              </span>
              <span className="text-blue-100 text-[11px] font-bold leading-tight">
                {t.dashboard.selectIncidentSubtitle}
              </span>
            </div>
            <button 
              onClick={onCancelReport}
              className="p-3 hover:bg-white/10 rounded-full transition-colors text-white/70 hover:text-white shrink-0 -mr-1"
            >
              <X size={24} />
            </button>
          </div>
        </div>
      )}

      {fwiMapLoading && <FwiLoadingOverlay map={map} label={requestedFwi === 'bosnian' ? t.dashboard.loadingFwi : t.dashboard.loadingFwiRaster} />}
      {bosnianVisible && bosnianFwiError && (
        <p role="alert" className="pointer-events-none absolute bottom-6 left-1/2 z-[1900] -translate-x-1/2 rounded-lg bg-slate-950/90 px-4 py-2 text-center text-sm text-amber-200">
          {tr(bosnianFwiError)}
        </p>
      )}

    </div>
  );
};

function FwiLocationPicker({ picking, onSelect }: { picking: boolean; onSelect?: (location: { name: string; lat: number; lng: number }) => void }) {
  useMapEvents({ click: event => { if (picking) onSelect?.({ name: 'Selected location', lat: event.latlng.lat, lng: event.latlng.lng }); } });
  return null;
}

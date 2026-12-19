
import React, { lazy, Suspense, useState, useCallback, useEffect, useMemo, useRef } from 'react';
import './tableStyles.css';
import { FwiCalculationSidebar } from './components/Map/FwiCalculationSidebar';
import { sarajevoDate, type FwiLocation } from './services/fwiCalculationService';
import { Navigation } from './components/Navigation';
import { ReportModal } from './components/Report/ReportModal';
import { IncidentReportGrid } from './components/Report/IncidentReportGrid';
import { SessionLoginGate } from './components/Auth/SessionLoginGate';
import { Language, AppState, MapLayer, IncidentReport, IncidentType } from './types';
import { INITIAL_INCIDENTS, TRANSLATIONS } from './constants';
import { Database } from 'lucide-react';
import type { DatasetLayer, DatasetLayerFilterState, DatasetLayerStyle } from './services/datasetService';
import { showSuccess } from './lib/swal';
import { bulkSaveDatasetFeatureGeometries, createDatasetPolygon, fetchDatasetLayerFeature, fetchDatasetLayers, saveActiveDatasetLayerIds, saveDatasetLayerStyle, updateDatasetFeatureAttributes } from './services/datasetService';
import { createIncidentReport, type CreateReportPayload } from './services/reportStatisticsService';
import type { EditLayerSidebarTabId } from './components/Layers/EditLayerSidebar/EditLayerSidebar';
import {
  currentUser as fetchCurrentUser,
  canUploadAws,
  hasPermission,
  logout as logoutSession,
  type AuthUser,
} from './lib/auth/session';
import { changedFeatures, cloneFeatures, closeRing, type GeoEditorMode, type Position } from './lib/gis/geoEditor';
import { hasUsableMapboxToken, MAP_RENDERER_STORAGE_KEY, resolveMapboxAccessToken, selectMapRenderer, type MapRendererName } from './lib/gis/mapRendererPoc';
import { MapSettings } from './components/Map/MapSettings';
import {
  MAX_CONCURRENT_GEOJSON_LAYERS,
  MAX_CONCURRENT_VECTOR_TILE_LAYERS,
  shouldUseVectorTiles,
} from './lib/gis/datasetLayerLoading';
import { installExternalApiUsageTracker } from './services/apiUsageService';
import { parsePdrHash } from './components/Pdr/pdrRoute';
import { PdrLoader } from './components/Pdr/PdrLoader';
import { pdrText } from './lib/pdr/i18n';
import type { FwiStatisticsIndex } from './components/Statistics/FwiIndexStatistics';
import { savedLanguage, setUiLanguage, tr, translate } from './lib/i18n/uiText';

const mapEnvironment = (import.meta as ImportMeta & { env: Record<string, string | boolean | undefined> }).env;
const mapboxAccessToken = resolveMapboxAccessToken(String(mapEnvironment.VITE_MAPBOX_ACCESS_TOKEN || ''));
const mapRendererOptions = {
  enabled: mapEnvironment.DEV === true || mapEnvironment.VITE_ENABLE_MAPLIBRE_POC === 'true',
  mapboxEnabled: mapEnvironment.DEV === true
    || mapEnvironment.VITE_ENABLE_MAPBOX === 'true'
    || mapEnvironment.VITE_ENABLE_MAPBOX_POC === 'true',
  mapboxAccessToken,
  defaultRenderer: 'mapbox',
};
const mapRenderers = {
  leaflet: lazy(() => import('./components/Map/GISMap').then(module => ({ default: module.GISMap }))),
  mapbox: lazy(() => import('./components/Map/MapboxGISMap').then(module => ({ default: module.MapboxGISMap }))),
  maplibre: lazy(() => import('./components/Map/MapLibreGISMap').then(module => ({ default: module.MapLibreGISMap }))),
};
const DatasetLayerOverlay = lazy(() => import('./components/Layers/DatasetLayerOverlay').then(module => ({ default: module.DatasetLayerOverlay })));
const StatisticsDashboard = lazy(() => import('./components/Statistics/StatisticsDashboard'));
const FwiIndexStatistics = lazy(() => import('./components/Statistics/FwiIndexStatistics'));
const FwiHistoryViewer = lazy(() => import('./components/Pdr/HistoryViewer').then(({ HistoryViewer }) => ({ default: HistoryViewer })));
const AwsUploadScreen = lazy(() => import('./components/AwsUploadPanel').then(({ AwsUploadPanel }) => ({ default: AwsUploadPanel })));
const FireMonitoringDashboard = lazy(() => import('./components/FireMonitoring/OperationalFireDashboard'));
const GeoEditorPage = lazy(() => import('./components/GeoEditor/GeoEditorPage'));
const PdrModule = lazy(() => import('./components/Pdr/PdrModule'));
const UserManagement = lazy(() => import('./components/Admin/UserManagement'));

const BASE_LAYER_IDS = [
  MapLayer.SATELLITE,
  MapLayer.SATELLITE_CLARITY,
  MapLayer.SATELLITE_GOOGLE,
  MapLayer.SENTINEL,
  MapLayer.INFRARED,
  MapLayer.NASA_FIRMS,
  MapLayer.THERMAL,
  MapLayer.TERRAIN,
  MapLayer.WINDY
];

// One fire-danger raster at a time; they share the date timeline.
const FWI_LAYER_IDS = [
  MapLayer.FWI_BOSNIAN,
  MapLayer.FIRE_INTELLIGENCE_FWI,
  MapLayer.FWI_ANGSTROM,
  MapLayer.FWI_GFI,
  MapLayer.FWI_KBDI,
];

const FWI_DEBUG_PREFIX = '[FWI DEBUG]';
const IS_EXTREME_FWI_TEST_ROUTE = new URLSearchParams(window.location.search).get('fwiTest') === 'extreme';

interface BulkDatasetLayerActivation {
  queuedIds: number[];
  targetIds: number[];
  total: number;
}

const App: React.FC = () => {
  const [mapRenderer, setMapRenderer] = useState(() => selectMapRenderer(window.location.search, {
    ...mapRendererOptions,
    savedRenderer: localStorage.getItem(MAP_RENDERER_STORAGE_KEY),
  }));
  const [mapSettingsOpen, setMapSettingsOpen] = useState(false);
  const GISMap = mapRenderers[mapRenderer];
  const mapboxAvailable = mapRendererOptions.mapboxEnabled && hasUsableMapboxToken(mapboxAccessToken);
  function changeMapRenderer(renderer: MapRendererName) {
    if (renderer === 'mapbox' && !mapboxAvailable) return;
    localStorage.setItem(MAP_RENDERER_STORAGE_KEY, renderer);
    const url = new URL(window.location.href);
    url.searchParams.delete('mapRenderer');
    window.history.replaceState(window.history.state, '', url);
    setMapRenderer(renderer);
  }
  const [authUser, setAuthUser] = useState<AuthUser | null>(null);
  const [isCheckingSession, setIsCheckingSession] = useState(true);
  useEffect(() => authUser ? installExternalApiUsageTracker() : undefined, [authUser?.id]);
  const [state, setState] = useState<AppState>({
    language: savedLanguage(),
    // Enable only the operational overlays that are intended to be on at startup.
    activeLayers: new Set([
      MapLayer.FIRE_RISK, 
      MapLayer.FORESTS, 
      MapLayer.LANDFILLS,
      MapLayer.FWI_BOSNIAN,
      ...(IS_EXTREME_FWI_TEST_ROUTE ? [MapLayer.FWI_FIRE_SPREAD] : []),
      MapLayer.ACTIVE_FIRES,
      'AWS Precipitation' as MapLayer,
      'AWS Agro' as MapLayer,
      'AWS Meteo' as MapLayer,
      'AWS Sensors' as MapLayer
    ]),
    incidents: INITIAL_INCIDENTS as any,
    view: parsePdrHash(window.location.hash)?.page === 'history' ? 'history' : parsePdrHash(window.location.hash) ? 'pdr' : 'map',
    isReporting: false,
    isDarkMode: false,
  });

  useEffect(() => {
    document.documentElement.dataset.nffisTheme = state.isDarkMode ? 'dark' : 'light';
  }, [state.isDarkMode]);

  const [reportLocation, setReportLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [isDatasetLayerPanelOpen, setIsDatasetLayerPanelOpen] = useState(false);
  const [isDatasetFilterPanelOpen, setIsDatasetFilterPanelOpen] = useState(false);
  const [selectedDatasetFeature, setSelectedDatasetFeature] = useState<GeoJSON.Feature | null>(null);
  const [datasetEditorInitialTab, setDatasetEditorInitialTab] = useState<EditLayerSidebarTabId>('filters');
  const [isSavingDatasetFeature, setIsSavingDatasetFeature] = useState(false);
  const [datasetFeatureSaveError, setDatasetFeatureSaveError] = useState<string | null>(null);
  const [datasetLayerRefreshKey, setDatasetLayerRefreshKey] = useState(0);
  const [storedDatasetLayers, setDatasetLayers] = useState<DatasetLayer[]>([]);
  const datasetLayers = useMemo(() => storedDatasetLayers.map(layer =>
    layer.display_name === 'Minirana područja'
      ? { ...layer, display_name: translate('Mine-affected areas', state.language) }
      : layer
  ), [storedDatasetLayers, state.language]);
  const [datasetLayersLoading, setDatasetLayersLoading] = useState(false);
  const [datasetLayersError, setDatasetLayersError] = useState<string | null>(null);
  const [activeDatasetLayerIds, setActiveDatasetLayerIds] = useState<Set<number>>(new Set());
  const [loadingDatasetLayerIds, setLoadingDatasetLayerIds] = useState<Set<number>>(new Set());
  const [bulkDatasetLayerActivation, setBulkDatasetLayerActivation] = useState<BulkDatasetLayerActivation | null>(null);
  const [selectedDatasetLayerId, setSelectedDatasetLayerId] = useState<number | null>(null);
  const [datasetLayerFilters, setDatasetLayerFilters] = useState<Record<number, DatasetLayerFilterState>>({});
  const [loadedDatasetFeatures, setLoadedDatasetFeatures] = useState<Record<number, GeoJSON.FeatureCollection | null>>({});
  const [geoEditorMode, setGeoEditorMode] = useState<GeoEditorMode>('view');
  const [geoEditorOriginalFeatures, setGeoEditorOriginalFeatures] = useState<GeoJSON.Feature[]>([]);
  const [geoEditorFeatures, setGeoEditorFeatures] = useState<GeoJSON.Feature[]>([]);
  const [geoEditorDrawing, setGeoEditorDrawing] = useState<Position[]>([]);
  const [geoEditorSnappingEnabled, setGeoEditorSnappingEnabled] = useState(true);
  const [geoEditorSelectedFeatureId, setGeoEditorSelectedFeatureId] = useState<string | null>(null);
  const [geoEditorNewPolygonName, setGeoEditorNewPolygonName] = useState('');
  const [isSavingGeometry, setIsSavingGeometry] = useState(false);
  const [geometrySaveError, setGeometrySaveError] = useState<string | null>(null);
  const geoEditorLayerIdRef = useRef<number | null>(null);
  const appliedDefaultDatasetLayersRef = useRef(false);

  const t = TRANSLATIONS[state.language];
  // Screens with English literals translate through tr(); keep its language in step with the app.
  setUiLanguage(state.language);
  const canViewReports = hasPermission(authUser, 'reports', 'view');
  const canCreateReports = hasPermission(authUser, 'reports', 'create');
  const canViewDatasetLayers = hasPermission(authUser, 'dataset-layers', 'view');
  const canUpdateDatasetLayers = hasPermission(authUser, 'dataset-layers', 'update');
  const canCreateDatasetLayers = hasPermission(authUser, 'dataset-layers', 'create');
  const canManageLayerRoleAccess = hasPermission(authUser, 'layer-visibility', 'update');
  const isSuperAdmin = authUser?.role?.slug === 'super-admin';
  const [fwiDetailsOpen, setFwiDetailsOpen] = useState(false);
  // A PDR report shows its own header (back link, reference and title) instead of the module title.
  const [pdrReportOpen, setPdrReportOpen] = useState(() => parsePdrHash(window.location.hash)?.page === 'report');
  const [historyTab, setHistoryTab] = useState<'history' | FwiStatisticsIndex>('history');
  const [nationalOverviewRequest, setNationalOverviewRequest] = useState(0);
  const [fwiCalculationDate, setFwiCalculationDate] = useState(sarajevoDate);
  const [fwiMapDate, setFwiMapDate] = useState<string | undefined>();
  const [fwiLocation, setFwiLocation] = useState<FwiLocation | null>(null);
  const [isPickingFwiLocation, setIsPickingFwiLocation] = useState(false);
  const changeFwiDate = useCallback((date: string, openCalculator = false) => {
    setFwiCalculationDate(date);
    setFwiMapDate(date);
    if (openCalculator) {
      setIsPickingFwiLocation(false);
      setIsDatasetLayerPanelOpen(false); setIsDatasetFilterPanelOpen(false); setFwiDetailsOpen(true);
    }
  }, []);
  const selectFwiLocation = (location: FwiLocation) => { setFwiLocation(location); setIsPickingFwiLocation(false); setIsDatasetLayerPanelOpen(false); setIsDatasetFilterPanelOpen(false); setFwiDetailsOpen(true); };

  const useCyrillicStationNames = authUser?.role?.slug === 'ministry-of-rs';
  const canViewMapLayers = hasPermission(authUser, 'map-layers', 'view');
  const canViewFwi = hasPermission(authUser, 'fire-weather-indices', 'view');
  const canViewPdr = hasPermission(authUser, 'pdr-reports', 'view');
  const canViewFwiCalculations = isSuperAdmin && canViewFwi;
  const canViewHistory = canViewPdr || canViewFwiCalculations;
  const activeHistoryTab = historyTab === 'history' && !canViewPdr ? 'canadian'
    : historyTab !== 'history' && !canViewFwiCalculations ? 'history'
    : historyTab;
  const canViewFireMonitoring = hasPermission(authUser, 'fire-monitoring', 'view');
  const canManageFireMonitoring = hasPermission(authUser, 'fire-monitoring', 'update');
  const canViewFireIntelligence = hasPermission(authUser, 'fire-intelligence', 'view');
  const canRunFireIntelligence = hasPermission(authUser, 'fire-intelligence', 'create');
  const canReviewFireIntelligence = hasPermission(authUser, 'fire-intelligence', 'update');
  const canViewAws = hasPermission(authUser, 'aws-monitoring', 'view');
  const canCreatePdr = hasPermission(authUser, 'pdr-reports', 'create');
  const canReviewPdr = hasPermission(authUser, 'pdr-methodology', 'update');
  const canViewUsers = hasPermission(authUser, 'users', 'view');
  const hasEntityScope = hasPermission(authUser, 'fbih', 'view') || hasPermission(authUser, 'rs', 'view');
  const canViewFbih = !hasEntityScope || hasPermission(authUser, 'fbih', 'view');
  const canViewRs = !hasEntityScope || hasPermission(authUser, 'rs', 'view');
  const canAdjustAws = canUploadAws(authUser);

  useEffect(() => {
    let mounted = true;

    fetchCurrentUser()
      .then((user) => {
        if (mounted) setAuthUser(user);
      })
      .catch(() => {
        if (mounted) setAuthUser(null);
      })
      .finally(() => {
        if (mounted) setIsCheckingSession(false);
      });

    return () => {
      mounted = false;
    };
  }, []);

  const handleSetView = (view: AppState['view']) => {
    if ((view === 'reports' || view === 'stats') && !canViewReports) return;
    if (view === 'history' && !canViewHistory) return;
    if (view === 'fires' && !canViewFireMonitoring) return;
    if (view === 'layers' && !canViewDatasetLayers) return;
    if (view === 'pdr' && !canViewPdr) return;
    if (view === 'admin' && !canViewUsers) return;
    if (view === 'aws-upload' && !canAdjustAws) return;
    if (view === 'geoeditor' && !canViewDatasetLayers) return;
    if (view !== 'pdr' && window.location.hash.startsWith('#/pdr')) window.history.replaceState(null, '', window.location.pathname + window.location.search);

    setIsDatasetLayerPanelOpen(false);
    setIsDatasetFilterPanelOpen(false);
    setSelectedDatasetFeature(null);
    setDatasetFeatureSaveError(null);
    setState(prev => ({ ...prev, view }));
  };
  useEffect(() => {
    // PDR deep links (#/pdr/...) open the module from anywhere in the app.
    const openPdrFromHash = () => {
      const route = parsePdrHash(window.location.hash);
      setPdrReportOpen(route?.page === 'report');
      if (route?.page === 'history') {
        setHistoryTab('history');
        setState(prev => ({ ...prev, view: 'history' }));
      } else if (route) {
        setState(prev => prev.view === 'pdr' ? prev : { ...prev, view: 'pdr' });
      }
    };
    window.addEventListener('hashchange', openPdrFromHash);
    return () => window.removeEventListener('hashchange', openPdrFromHash);
  }, []);

  useEffect(() => {
    if (state.view === 'map') return;
    setIsDatasetLayerPanelOpen(false);
    setIsDatasetFilterPanelOpen(false);
    setFwiDetailsOpen(false);
    setIsPickingFwiLocation(false);
  }, [state.view]);

  const handleSetLang = (language: Language) => setState(prev => ({ ...prev, language }));
  const handleToggleTheme = () => setState(prev => ({ ...prev, isDarkMode: !prev.isDarkMode }));

  useEffect(() => {
    if (!authUser || !canViewDatasetLayers) {
      setDatasetLayers([]);
      setDatasetLayersLoading(false);
      return;
    }

    let isMounted = true;
    setDatasetLayersLoading(true);

    fetchDatasetLayers()
      .then((layers) => {
        if (!isMounted) return;
        setDatasetLayers(layers);
        setDatasetLayersError(null);

        if (!appliedDefaultDatasetLayersRef.current) {
          const permitted = new Set(layers.map((layer) => layer.id));
          const saved = authUser.active_dataset_layer_ids;
          const preferredIds = Array.isArray(saved)
            ? saved
            : layers.filter((layer) => layer.visible_by_default).map((layer) => layer.id);
          const defaults = preferredIds.filter((id) => permitted.has(id));
          setActiveDatasetLayerIds(new Set(defaults));
          setSelectedDatasetLayerId(defaults[0] ?? layers[0]?.id ?? null);
          appliedDefaultDatasetLayersRef.current = true;
        }
      })
      .catch(() => {
        if (!isMounted) return;
        setDatasetLayersError('Dataset catalog unavailable.');
      })
      .finally(() => {
        if (isMounted) {
          setDatasetLayersLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [authUser?.id, canViewDatasetLayers]);
  
  const startReporting = () => {
    if (!canCreateReports) return;

    setShowModal(false);
    setReportLocation(null);
    // Reporting owns the screen: drop any open GIS sidebar so nothing overlaps the map picker.
    setIsDatasetLayerPanelOpen(false);
    setIsDatasetFilterPanelOpen(false);
    setSelectedDatasetFeature(null);
    setDatasetFeatureSaveError(null);
    setState(prev => ({ ...prev, view: 'map', isReporting: true }));
  };
  
  const cancelReporting = () => {
    setReportLocation(null);
    setState(prev => ({ ...prev, isReporting: false }));
  };

  const toggleDatasetLayersPanel = useCallback(() => {
    if (!canViewDatasetLayers) return;

    setState(prev => ({ ...prev, view: 'map', isReporting: false }));
    setFwiDetailsOpen(false);
    setIsPickingFwiLocation(false);
    setIsDatasetLayerPanelOpen((isOpen) => {
      if (isOpen) {
        setIsDatasetFilterPanelOpen(false);
        setSelectedDatasetFeature(null);
        setDatasetFeatureSaveError(null);
      }

      return !isOpen;
    });
  }, [canViewDatasetLayers]);

  const closeDatasetLayersPanel = useCallback(() => {
    setIsDatasetLayerPanelOpen(false);
    setIsDatasetFilterPanelOpen(false);
    setSelectedDatasetFeature(null);
    setDatasetFeatureSaveError(null);
  }, []);

  const openDatasetFilterForLayer = useCallback((layerId: number, feature?: GeoJSON.Feature) => {
    if (!canViewDatasetLayers) return;

    setSelectedDatasetLayerId(layerId);
    setSelectedDatasetFeature(feature || null);
    const featureId = feature?.id ?? (feature?.properties as Record<string, unknown> | undefined)?.id;
    if (geoEditorMode === 'edit-single' && featureId !== undefined && featureId !== null) {
      setGeoEditorSelectedFeatureId(String(featureId));
      setDatasetEditorInitialTab('geoeditor');
    } else {
      setDatasetEditorInitialTab(feature && canUpdateDatasetLayers ? 'attributes' : feature ? 'information' : 'filters');
    }
    setDatasetFeatureSaveError(null);
    setFwiDetailsOpen(false);
    setIsPickingFwiLocation(false);
    setIsDatasetLayerPanelOpen(true);
    setIsDatasetFilterPanelOpen(true);

    // Vector tiles carry lightweight display data. Resolve the authoritative
    // feature before showing attributes or beginning a single-feature edit.
    if (featureId !== undefined && featureId !== null && feature?.geometry == null) {
      void fetchDatasetLayerFeature(layerId, featureId)
        .then((fullFeature) => {
          setSelectedDatasetFeature((current) => {
            const currentId = current?.id ?? current?.properties?.id;
            return String(currentId) === String(featureId) ? fullFeature : current;
          });
        })
        .catch(() => setDatasetFeatureSaveError('Unable to load feature details.'));
    }
  }, [canUpdateDatasetLayers, canViewDatasetLayers, geoEditorMode]);

  const selectDatasetLayer = useCallback((layerId: number) => {
    const selectedLayer = datasetLayers.find((layer) => layer.id === layerId);
    setSelectedDatasetLayerId(layerId);
    setSelectedDatasetFeature(null);
    setDatasetEditorInitialTab(selectedLayer?.layer_kind === 'raster' ? 'information' : 'filters');
    setDatasetFeatureSaveError(null);
    setGeoEditorMode('view');
    setGeoEditorDrawing([]);
    setGeoEditorSelectedFeatureId(null);
    setGeoEditorOriginalFeatures([]);
    setGeoEditorFeatures([]);
    geoEditorLayerIdRef.current = null;
    setIsDatasetFilterPanelOpen(true);
  }, []);

  // Name/category/subcategory are edited in the Information tab; fold the saved
  // layer back into the catalog so the list and headers pick it up immediately.
  const handleDatasetLayerUpdated = useCallback((updated: DatasetLayer) => {
    setDatasetLayers(prev => prev.map(layer => (
      layer.id === updated.id ? { ...layer, ...updated } : layer
    )));
  }, []);

  const invalidateDatasetLayerTiles = useCallback((layerId: number) => {
    setDatasetLayers((previous) => previous.map((layer) => (
      layer.id === layerId ? { ...layer, tile_version: String(Date.now()) } : layer
    )));
  }, []);

  const updateDatasetLayerStyle = useCallback((layerId: number, style: DatasetLayerStyle) => {
    setDatasetLayers(prev => prev.map(layer => (
      layer.id === layerId
        ? { ...layer, style: { ...layer.style, ...style } }
        : layer
    )));
  }, []);

  const persistDatasetLayerStyle = useCallback(async (layerId: number, style: DatasetLayerStyle) => {
    if (!canUpdateDatasetLayers) return;

    const updatedLayer = await saveDatasetLayerStyle(layerId, style);
    setDatasetLayers(prev => prev.map(layer => (
      layer.id === layerId ? updatedLayer : layer
    )));
  }, [canUpdateDatasetLayers]);

  const saveDatasetFeatureAttributes = useCallback(async (attributes: Record<string, unknown>) => {
    if (!canUpdateDatasetLayers) {
      setDatasetFeatureSaveError('Your role cannot update dataset layers.');
      return;
    }

    const featureId = selectedDatasetFeature?.id ?? (selectedDatasetFeature?.properties as Record<string, unknown> | undefined)?.id;

    if (!selectedDatasetLayerId || featureId === undefined || featureId === null) {
      setDatasetFeatureSaveError('No editable feature is selected.');
      return;
    }

    setIsSavingDatasetFeature(true);
    setDatasetFeatureSaveError(null);

    try {
      const updatedFeature = await updateDatasetFeatureAttributes(selectedDatasetLayerId, featureId, attributes);
      setSelectedDatasetFeature(updatedFeature);
      invalidateDatasetLayerTiles(selectedDatasetLayerId);
      setDatasetLayerRefreshKey(prev => prev + 1);
    } catch {
      setDatasetFeatureSaveError('Unable to save attributes.');
    } finally {
      setIsSavingDatasetFeature(false);
    }
  }, [canUpdateDatasetLayers, invalidateDatasetLayerTiles, selectedDatasetFeature, selectedDatasetLayerId]);

  const handleLogout = useCallback(async () => {
    try {
      await logoutSession();
    } finally {
      setAuthUser(null);
      setDatasetLayers([]);
      setActiveDatasetLayerIds(new Set());
      setIsDatasetLayerPanelOpen(false);
      setIsDatasetFilterPanelOpen(false);
      setState((previous) => ({ ...previous, view: 'map', isReporting: false }));
      appliedDefaultDatasetLayersRef.current = false;
    }
  }, []);

  const toggleLayer = useCallback((layer: MapLayer) => {
    if (!layer) return;
    setState(prev => {
      const newLayers = new Set(prev.activeLayers);

      if (FWI_LAYER_IDS.includes(layer)) {
        const isAlreadyActive = newLayers.has(layer);
        FWI_LAYER_IDS.forEach(id => newLayers.delete(id));
        if (!isAlreadyActive) {
          newLayers.add(layer);
        } else {
          newLayers.delete(MapLayer.FWI_FIRE_SPREAD);
        }
        return { ...prev, activeLayers: newLayers };
      }

      if (layer === MapLayer.FWI_FIRE_SPREAD) {
        if (newLayers.has(layer)) {
          newLayers.delete(layer);
        } else {
          newLayers.add(MapLayer.FWI_BOSNIAN);
          newLayers.add(layer);
        }
        return { ...prev, activeLayers: newLayers };
      }

      if (newLayers.has(layer)) {
        newLayers.delete(layer);
      } else {
        newLayers.add(layer);
      }
      return { ...prev, activeLayers: new Set(newLayers) };
    });
  }, []);

  const setBaseLayer = useCallback((layer: MapLayer | null) => {
    setState(prev => {
      const newLayers = new Set(prev.activeLayers);
      BASE_LAYER_IDS.forEach(id => newLayers.delete(id));
      if (layer) {
        newLayers.add(layer);
      }
      return { ...prev, activeLayers: newLayers };
    });
  }, []);

  const handleMapClick = useCallback((lat: number, lng: number) => {
    setReportLocation({ lat, lng });
    setShowModal(true);
    setState(prev => ({ ...prev, isReporting: false }));
  }, []);

  const handleReportSubmit = async (data: CreateReportPayload & { type: IncidentType; urgency: IncidentReport['urgency'] }) => {
    const { type, urgency, ...payload } = data;
    const createdReport = await createIncidentReport(payload);
    const newIncident: IncidentReport = {
      id: String(createdReport.id),
      type,
      lat: data.latitude,
      lng: data.longitude,
      description: data.description,
      urgency,
      timestamp: new Date(createdReport.reported_at).getTime(),
      windDirection: createdReport.wind_direction_degrees,
      windSpeed: createdReport.wind_speed_kmh,
    };
    setState(prev => ({ ...prev, incidents: [newIncident, ...prev.incidents] }));
    setShowModal(false);
    setReportLocation(null);
  };

  const toggleDatasetLayer = useCallback((layerId: number) => {
    if (loadingDatasetLayerIds.has(layerId)) return;
    setBulkDatasetLayerActivation(null);
    const isActive = activeDatasetLayerIds.has(layerId);

    setActiveDatasetLayerIds(prev => {
      const next = new Set(prev);
      if (next.has(layerId)) {
        next.delete(layerId);
      } else {
        next.add(layerId);
      }
      void saveActiveDatasetLayerIds(Array.from(next)).catch(() => undefined);
      return next;
    });
    setLoadingDatasetLayerIds(previous => {
      const next = new Set(previous);
      if (isActive) next.delete(layerId);
      else next.add(layerId);
      return next;
    });
    setSelectedDatasetLayerId(layerId);
  }, [activeDatasetLayerIds, loadingDatasetLayerIds]);

  const setCategoryDatasetLayersActive = useCallback((layerIds: number[], active: boolean) => {
    if (!active) {
      setBulkDatasetLayerActivation(null);
      setActiveDatasetLayerIds((previous) => {
        const next = new Set(previous);
        layerIds.forEach((layerId) => next.delete(layerId));
        void saveActiveDatasetLayerIds(Array.from(next)).catch(() => undefined);
        return next;
      });
      setLoadingDatasetLayerIds((previous) => {
        const next = new Set(previous);
        layerIds.forEach((layerId) => next.delete(layerId));
        return next;
      });
      return;
    }

    const idsToChange = layerIds.filter((layerId) => (
      !loadingDatasetLayerIds.has(layerId)
      && !activeDatasetLayerIds.has(layerId)
    ));

    if (idsToChange.length === 0) return;
    setBulkDatasetLayerActivation({
      queuedIds: idsToChange,
      targetIds: idsToChange,
      total: idsToChange.length,
    });
  }, [activeDatasetLayerIds, loadingDatasetLayerIds]);

  useEffect(() => {
    if (!bulkDatasetLayerActivation) return;

    const byId = new Map(datasetLayers.map((layer) => [layer.id, layer]));
    const isTileLike = (layerId: number) => {
      const layer = byId.get(layerId);
      return Boolean(layer && (layer.layer_kind === 'raster' || shouldUseVectorTiles(layer)));
    };
    const loadingIds = Array.from(loadingDatasetLayerIds);
    let geoJsonSlots = Math.max(0, MAX_CONCURRENT_GEOJSON_LAYERS - loadingIds.filter((id) => !isTileLike(id)).length);
    let tileSlots = Math.max(0, MAX_CONCURRENT_VECTOR_TILE_LAYERS - loadingIds.filter(isTileLike).length);
    const nextBatch: number[] = [];

    for (const layerId of bulkDatasetLayerActivation.queuedIds) {
      if (isTileLike(layerId)) {
        if (tileSlots <= 0) continue;
        tileSlots -= 1;
      } else {
        if (geoJsonSlots <= 0) continue;
        geoJsonSlots -= 1;
      }
      nextBatch.push(layerId);
    }

    if (nextBatch.length > 0) {
      const selected = new Set(nextBatch);
      setLoadingDatasetLayerIds((previous) => new Set([...previous, ...nextBatch]));
      setActiveDatasetLayerIds((previous) => new Set([...previous, ...nextBatch]));
      setBulkDatasetLayerActivation((previous) => previous ? {
        ...previous,
        queuedIds: previous.queuedIds.filter((id) => !selected.has(id)),
      } : null);
      return;
    }

    const targetStillLoading = bulkDatasetLayerActivation.targetIds.some((id) => loadingDatasetLayerIds.has(id));
    if (bulkDatasetLayerActivation.queuedIds.length === 0 && !targetStillLoading) {
      setBulkDatasetLayerActivation(null);
      void saveActiveDatasetLayerIds(Array.from(activeDatasetLayerIds)).catch(() => undefined);
    }
  }, [activeDatasetLayerIds, bulkDatasetLayerActivation, datasetLayers, loadingDatasetLayerIds]);

  const handleDatasetLayerLoadingChange = useCallback((layerId: number, isLoading: boolean) => {
    setLoadingDatasetLayerIds(previous => {
      const next = new Set(previous);
      if (isLoading) next.add(layerId);
      else next.delete(layerId);
      return next;
    });
  }, []);

  const updateDatasetLayerFilter = useCallback((
    layerId: number,
    update: DatasetLayerFilterState | ((current: DatasetLayerFilterState) => DatasetLayerFilterState),
  ) => {
    setDatasetLayerFilters((previous) => {
      const current = previous[layerId] || {};
      const filter = typeof update === 'function' ? update(current) : update;

      return {
        ...previous,
        [layerId]: filter,
      };
    });
  }, [datasetLayers]);

  const clearDatasetLayerFilter = useCallback((layerId: number) => {
    setDatasetLayerFilters(prev => {
      const next = { ...prev };
      delete next[layerId];
      return next;
    });
  }, []);

  const handleDatasetFeaturesLoaded = useCallback((layerId: number, collection: GeoJSON.FeatureCollection | null) => {
    setLoadedDatasetFeatures((previous) => ({ ...previous, [layerId]: collection }));
    if (layerId !== selectedDatasetLayerId || !collection || geoEditorLayerIdRef.current === layerId) return;
    const features = cloneFeatures(collection.features);
    setGeoEditorOriginalFeatures(features);
    setGeoEditorFeatures(cloneFeatures(features));
    geoEditorLayerIdRef.current = layerId;
  }, [selectedDatasetLayerId]);

  const handleDatasetEditorFeaturesLoaded = useCallback((layerId: number, collection: GeoJSON.FeatureCollection) => {
    if (layerId !== selectedDatasetLayerId) return;
    const features = cloneFeatures(collection.features);
    setGeoEditorOriginalFeatures(features);
    setGeoEditorFeatures(cloneFeatures(features));
    geoEditorLayerIdRef.current = layerId;
  }, [selectedDatasetLayerId]);

  const geoEditorPendingChanges = changedFeatures(geoEditorOriginalFeatures, geoEditorFeatures).length;

  const handleGeoEditorModeChange = useCallback((mode: GeoEditorMode) => {
    const layer = datasetLayers.find((candidate) => candidate.id === selectedDatasetLayerId);
    if (!layer || layer.geometry_family !== 'polygon') {
      setGeometrySaveError('Select a polygon layer first.');
      return;
    }
    if (mode === 'draw' && !canCreateDatasetLayers) {
      setGeometrySaveError('Your role cannot create dataset polygons.');
      return;
    }
    if ((mode === 'edit-single' || mode === 'edit-shared') && !canUpdateDatasetLayers) {
      setGeometrySaveError('Your role cannot update dataset polygons.');
      return;
    }
    const loaded = loadedDatasetFeatures[layer.id];
    if (geoEditorLayerIdRef.current !== layer.id) {
      if (loaded) {
        const features = cloneFeatures(loaded.features);
        setGeoEditorOriginalFeatures(features);
        setGeoEditorFeatures(cloneFeatures(features));
        geoEditorLayerIdRef.current = layer.id;
      } else {
        setGeoEditorOriginalFeatures([]);
        setGeoEditorFeatures([]);
      }
    }
    setActiveDatasetLayerIds((previous) => new Set(previous).add(layer.id));
    setGeometrySaveError(null);
    setGeoEditorMode(mode);
  }, [canCreateDatasetLayers, canUpdateDatasetLayers, datasetLayers, loadedDatasetFeatures, selectedDatasetLayerId]);

  const finishGeoEditorDrawing = useCallback(() => {
    if (geoEditorDrawing.length < 3 || !geoEditorNewPolygonName.trim()) return;
    const temporaryId = `nffis-new-${Date.now()}`;
    const feature: GeoJSON.Feature<GeoJSON.Polygon> = {
      type: 'Feature', id: temporaryId,
      properties: { id: temporaryId, name: geoEditorNewPolygonName.trim(), __nffis_new: true },
      geometry: { type: 'Polygon', coordinates: [closeRing(geoEditorDrawing)] },
    };
    setGeoEditorFeatures((previous) => [...previous, feature]);
    setGeoEditorDrawing([]);
    setGeoEditorNewPolygonName('');
    setGeoEditorMode('view');
  }, [geoEditorDrawing, geoEditorNewPolygonName]);

  // Geoeditor menu → "Open in map editor": the existing map editor on that layer.
  const openGeoEditorOnMap = useCallback((layerId: number) => {
    setState(previous => ({ ...previous, view: 'map' }));
    if (!activeDatasetLayerIds.has(layerId)) toggleDatasetLayer(layerId);
    openDatasetFilterForLayer(layerId);
    setDatasetEditorInitialTab('geoeditor');
  }, [activeDatasetLayerIds, openDatasetFilterForLayer, toggleDatasetLayer]);

  const resetGeoEditor = useCallback(() => {
    setGeoEditorFeatures(cloneFeatures(geoEditorOriginalFeatures));
    setGeoEditorDrawing([]);
    setGeoEditorSelectedFeatureId(null);
    setGeometrySaveError(null);
    setGeoEditorMode('view');
  }, [geoEditorOriginalFeatures]);

  const saveGeoEditor = useCallback(async () => {
    if (!selectedDatasetLayerId) return;
    const changed = changedFeatures(geoEditorOriginalFeatures, geoEditorFeatures);
    const created = changed.filter((feature) => feature.properties?.__nffis_new === true);
    const updated = changed.filter((feature) => feature.properties?.__nffis_new !== true);
    setIsSavingGeometry(true);
    setGeometrySaveError(null);
    try {
      let pending = false;
      if (updated.length) {
        pending = (await bulkSaveDatasetFeatureGeometries(selectedDatasetLayerId, updated.map((feature) => ({ id: feature.id ?? feature.properties?.id as string | number, geometry: feature.geometry as GeoJSON.Polygon | GeoJSON.MultiPolygon })))) === null || pending;
      }
      for (const feature of created) {
        pending = (await createDatasetPolygon(selectedDatasetLayerId, String(feature.properties?.name || 'Polygon'), feature.geometry as GeoJSON.Polygon | GeoJSON.MultiPolygon)) === null || pending;
      }
      if (pending) void showSuccess(tr('Sent for approval'), tr('A super admin must approve the polygon before it appears on the layer.'));
      setGeoEditorMode('view');
      setGeoEditorDrawing([]);
      setGeoEditorSelectedFeatureId(null);
      setGeoEditorOriginalFeatures([]);
      setGeoEditorFeatures([]);
      geoEditorLayerIdRef.current = null;
      invalidateDatasetLayerTiles(selectedDatasetLayerId);
      setDatasetLayerRefreshKey((previous) => previous + 1);
    } catch (error) {
      setGeometrySaveError(error instanceof Error ? error.message : 'Unable to save polygon geometry.');
    } finally {
      setIsSavingGeometry(false);
    }
  }, [geoEditorFeatures, geoEditorOriginalFeatures, invalidateDatasetLayerTiles, selectedDatasetLayerId]);

  return (
    <div data-nffis-app className={`flex h-screen w-full overflow-hidden ${state.isDarkMode ? 'bg-slate-950 text-slate-100' : 'bg-slate-50 text-slate-900'}`}>
      {authUser && <Navigation
        state={state}
        onSetView={handleSetView}
        onSetLang={handleSetLang}
        onOpenReport={startReporting}
        onOpenLayers={toggleDatasetLayersPanel}
        onOpenMapSettings={() => setMapSettingsOpen(true)}
        isLayersOpen={isDatasetLayerPanelOpen}
        isFwiCalculationsOpen={state.view === 'map' && fwiDetailsOpen}
        onOpenFwiCalculations={() => {
          handleSetView('map');
          setIsDatasetLayerPanelOpen(false);
          if (!fwiDetailsOpen) setFwiLocation(null);
          setFwiDetailsOpen(open => !open);
        }}
        user={authUser}
        canViewReports={canViewReports}
        canViewHistory={canViewHistory}
        canCreateReports={canCreateReports}
        canViewLayers={canViewDatasetLayers}
        canViewFireMonitoring={canViewFireMonitoring}
        canViewPdr={canViewPdr}
        canViewUsers={canViewUsers}
        canViewGeoEditor={canViewDatasetLayers && (canCreateDatasetLayers || canUpdateDatasetLayers || isSuperAdmin)}
        onLogout={handleLogout}
      />}
      {authUser && mapSettingsOpen && <MapSettings renderer={mapRenderer} mapboxAvailable={mapboxAvailable}
        isDarkMode={state.isDarkMode} onChange={changeMapRenderer} onClose={() => setMapSettingsOpen(false)} />}
      
      <main className="flex-1 relative md:ml-auto h-full min-h-0 min-w-0 overflow-hidden transition-all duration-300">
        {authUser && state.view === 'map' && (
          <Suspense fallback={<ScreenLoader label={tr("Loading map")} />}>
          <GISMap 
            incidents={state.incidents} 
            activeLayers={state.activeLayers} 
            onReportClick={handleMapClick} 
            onCancelReport={cancelReporting}
            isReporting={state.isReporting} 
            onToggleLayer={toggleLayer}
            onSetBaseLayer={setBaseLayer}
            datasetLayers={datasetLayers}
            activeDatasetLayerIds={activeDatasetLayerIds}
            datasetLayerFilters={datasetLayerFilters}
            datasetLayerRefreshKey={datasetLayerRefreshKey}
            onDatasetPolygonClick={openDatasetFilterForLayer}
            onDatasetLayerLoadingChange={handleDatasetLayerLoadingChange}
            isDarkMode={state.isDarkMode} 
            onToggleTheme={handleToggleTheme} 
            language={state.language} 
            onSetLanguage={handleSetLang}
            canViewMapLayers={canViewMapLayers}
            canViewFwi={canViewFwi}
            canViewFireMonitoring={canViewFireMonitoring}
            canViewAws={canViewAws}
            canViewFbih={canViewFbih}
            canViewRs={canViewRs}
            useCyrillicStationNames={useCyrillicStationNames}
            canAdjustAws={canAdjustAws}
            isSuperAdmin={isSuperAdmin}
            fwiDate={fwiMapDate}
            onFwiDateChange={changeFwiDate}
            isPickingFwiLocation={isSuperAdmin && isPickingFwiLocation}
            onFwiLocationSelect={selectFwiLocation}
            geoEditorMode={geoEditorMode}
            geoEditorLayerId={selectedDatasetLayerId}
            geoEditorFeatures={geoEditorFeatures}
            geoEditorSelectedFeatureId={geoEditorSelectedFeatureId}
            geoEditorDrawing={geoEditorDrawing}
            geoEditorSnappingEnabled={geoEditorSnappingEnabled}
            geoEditorShowDraft={geoEditorPendingChanges > 0}
            onGeoEditorDrawingChange={setGeoEditorDrawing}
            onGeoEditorFeaturesChange={setGeoEditorFeatures}
            onDatasetFeaturesLoaded={handleDatasetFeaturesLoaded}
            onDatasetEditorFeaturesLoaded={handleDatasetEditorFeaturesLoaded}
            onDatasetEditorLoadError={setGeometrySaveError}
          />
          </Suspense>
        )}

        {authUser && isSuperAdmin && (state.view === 'map' || (state.view === 'history' && activeHistoryTab === 'history' && canViewPdr)) && fwiDetailsOpen && !isPickingFwiLocation && <FwiCalculationSidebar
          isSuperAdmin={isSuperAdmin} date={fwiCalculationDate} location={fwiLocation} onDateChange={changeFwiDate}
          nationalOverviewRequest={state.view === 'history' ? nationalOverviewRequest : undefined}
          onPickLocation={() => { handleSetView('map'); setIsPickingFwiLocation(true); }} onClose={() => { setFwiDetailsOpen(false); setIsPickingFwiLocation(false); }} />}
        {authUser && isSuperAdmin && state.view === 'map' && isPickingFwiLocation && <div className="absolute left-20 top-24 z-[2600] rounded-xl bg-purple-700 px-4 py-3 text-sm text-white">{tr("Select an FWI location on the map.")}<button onClick={() => setIsPickingFwiLocation(false)} className="ml-4 rounded border border-white/40 px-2 py-1">{tr("Cancel")}</button></div>}
        {state.view !== 'map' && (
          <div className={`h-full w-full p-4 sm:p-8 md:pl-[5.5rem] ${state.view === 'pdr' ? 'overflow-hidden' : 'overflow-y-auto'} ${state.isDarkMode ? "bg-slate-950" : "bg-slate-50"}`}>
            <div className={state.view === 'pdr' ? 'flex h-full min-h-0 flex-col' : 'w-full'}>
              {!(state.view === 'pdr' && pdrReportOpen) && <header className={`mb-8 flex shrink-0 items-center justify-between border-b pb-6 ${state.isDarkMode ? 'border-slate-800' : 'border-slate-200'}`}>
                <div>
                  <h1 className={`text-3xl font-bold tracking-tight ${state.isDarkMode ? 'text-white' : 'text-slate-900'}`}>
                    {state.view === 'history' && canViewReports
                      ? <><span className="md:hidden">{t.stats}</span><span className="hidden md:inline">{tr('History')}</span></>
                      : state.view === 'reports' ? t.recentReports : state.view === 'geoeditor' ? 'Geoeditor' : state.view === 'layers' ? t.layers : state.view === 'fires' ? tr('Fire monitoring') : state.view === 'pdr' ? pdrText(state.language).module : state.view === 'admin' ? tr('User administration') : state.view === 'aws-upload' ? tr('Upload AWS data') : state.view === 'history' && !canViewReports ? tr('History') : t.stats}
                  </h1>
                </div>
                {state.view === 'fires' && <div id="fire-monitoring-header-actions" className="relative flex items-center" />}
              </header>}

              {state.view === 'geoeditor' && canViewDatasetLayers && <Suspense fallback={<ScreenLoader label={tr("Loading")} />}>
                <GeoEditorPage isDarkMode={state.isDarkMode} layers={datasetLayers} canCreate={canCreateDatasetLayers} canUpdate={canUpdateDatasetLayers} isSuperAdmin={isSuperAdmin} onEditOnMap={openGeoEditorOnMap} />
              </Suspense>}
              {state.view === 'reports' && <IncidentReportGrid incidents={state.incidents} dark={state.isDarkMode} fireLabel={t.fireAlert} floodLabel={t.floodAlert} />}
              {state.view === 'aws-upload' && canAdjustAws && <Suspense fallback={<PdrLoader />}>
                <AwsUploadScreen isDarkMode={state.isDarkMode} />
              </Suspense>}
              {(state.view === 'stats' || state.view === 'history') && canViewHistory &&
                <div role="tablist" aria-label={tr('History')} className={`mb-4 flex flex-wrap gap-2 ${state.view === 'stats' ? 'md:hidden' : ''}`}>
                  {canViewReports && <button type="button" role="tab" aria-selected={state.view === 'stats'}
                    onClick={() => handleSetView('stats')}
                    className="rounded-lg border border-slate-500/40 px-4 py-2 text-sm font-bold aria-selected:border-blue-600 aria-selected:bg-blue-600 aria-selected:text-white md:hidden">
                    {t.stats}
                  </button>}
                  {([{ id: 'history', label: 'FWI history', visible: canViewPdr },
                    { id: 'canadian', label: 'Canadian FWI', visible: canViewFwiCalculations },
                    { id: 'bosnian', label: 'Bosnian NFFIS FWI (original)', visible: canViewFwiCalculations },
                    { id: 'ANGSTROM', label: 'Angström index', visible: canViewFwiCalculations },
                    { id: 'GFDI', label: 'Grass fire index (GFDI)', visible: canViewFwiCalculations },
                    { id: 'KBDI', label: 'KBDI drought index', visible: canViewFwiCalculations }] as const).filter(tab => tab.visible).map(tab => (
                    <button key={tab.id} type="button" role="tab" aria-selected={state.view === 'history' && activeHistoryTab === tab.id} onClick={() => { setHistoryTab(tab.id); setFwiDetailsOpen(false); if (state.view !== 'history') handleSetView('history'); }} className="rounded-lg border border-slate-500/40 px-4 py-2 text-sm font-bold aria-selected:border-blue-600 aria-selected:bg-blue-600 aria-selected:text-white">{tr(tab.label)}</button>
                  ))}
                </div>}
              {state.view === 'stats' && canViewReports && <Suspense fallback={<ScreenLoader label={tr("Loading statistics")} />}>
                <StatisticsDashboard language={state.language} isDarkMode={state.isDarkMode} />
              </Suspense>}
              {state.view === 'history' && canViewHistory && <>
                <Suspense fallback={<ScreenLoader label={tr("Loading")} />}>
                  {activeHistoryTab === 'history'
                    ? <FwiHistoryViewer language={state.language} isDarkMode={state.isDarkMode} onFwiTimelineSelect={isSuperAdmin ? date => {
                      setFwiLocation(null);
                      setNationalOverviewRequest(value => value + 1);
                      changeFwiDate(date, true);
                    } : undefined} />
                    : <FwiIndexStatistics calculation={activeHistoryTab} language={state.language} isDarkMode={state.isDarkMode} initialDate={fwiCalculationDate} location={fwiLocation} />}
                </Suspense>
              </>}
              {state.view === 'pdr' && canViewPdr && (
                <Suspense fallback={<PdrLoader />}><PdrModule language={state.language} isDarkMode={state.isDarkMode} canCreate={canCreatePdr} canReview={canReviewPdr} canViewIncidents={canViewReports} canUpdateIncidents={hasPermission(authUser, 'reports', 'update')} /></Suspense>
              )}
              {state.view === 'admin' && canViewUsers && authUser && (
                <Suspense fallback={<ScreenLoader label={tr("Loading users")} />}><UserManagement language={state.language} isDarkMode={state.isDarkMode} currentUserId={authUser.id} canCreate={hasPermission(authUser, 'users', 'create')} canUpdate={hasPermission(authUser, 'users', 'update')} /></Suspense>
              )}
              {state.view === 'fires' && canViewFireMonitoring && (
                <Suspense fallback={<ScreenLoader label={tr("Loading fire operations")} />}><FireMonitoringDashboard isDarkMode={state.isDarkMode} canViewPdr={canViewPdr} language={state.language} canManage={canManageFireMonitoring} canViewIntelligence={canViewFireIntelligence} canRunIntelligence={canRunFireIntelligence} canReviewIntelligence={canReviewFireIntelligence} /></Suspense>
              )}
            </div>
          </div>
        )}

        <Suspense fallback={null}><DatasetLayerOverlay
          isOpen={isDatasetLayerPanelOpen}
          layers={datasetLayers}
          activeLayerIds={activeDatasetLayerIds}
          loadingLayerIds={loadingDatasetLayerIds}
          bulkActivationProgress={bulkDatasetLayerActivation ? {
            completed: bulkDatasetLayerActivation.total
              - bulkDatasetLayerActivation.queuedIds.length
              - bulkDatasetLayerActivation.targetIds.filter((id) => loadingDatasetLayerIds.has(id)).length,
            total: bulkDatasetLayerActivation.total,
          } : null}
          selectedLayerId={selectedDatasetLayerId}
          filters={datasetLayerFilters}
          isFilterPanelOpen={isDatasetFilterPanelOpen}
          selectedFeature={selectedDatasetFeature}
          editorInitialTab={datasetEditorInitialTab}
          isSavingFeature={isSavingDatasetFeature}
          saveError={datasetFeatureSaveError}
          isLoading={datasetLayersLoading}
          errorMessage={datasetLayersError}
          onClose={closeDatasetLayersPanel}
          onToggleLayer={toggleDatasetLayer}
          onSetCategoryLayersActive={setCategoryDatasetLayersActive}
          onSelectLayer={selectDatasetLayer}
          onFilterPanelOpenChange={setIsDatasetFilterPanelOpen}
          onLayerUpdated={handleDatasetLayerUpdated}
          onUpdateLayerStyle={updateDatasetLayerStyle}
          onSaveLayerStyle={persistDatasetLayerStyle}
          onSaveFeatureAttributes={saveDatasetFeatureAttributes}
          onUpdateFilter={updateDatasetLayerFilter}
          onClearFilter={clearDatasetLayerFilter}
          canUpdateLayer={canUpdateDatasetLayers}
          canCreateLayer={canCreateDatasetLayers}
          canManageRoleAccess={canManageLayerRoleAccess}
          isSuperAdmin={isSuperAdmin}
          geoEditorMode={geoEditorMode}
          geoEditorDrawing={geoEditorDrawing}
          geoEditorSnappingEnabled={geoEditorSnappingEnabled}
          geoEditorNewPolygonName={geoEditorNewPolygonName}
          geoEditorPendingChanges={geoEditorPendingChanges}
          geoEditorSelectedFeatureId={geoEditorSelectedFeatureId}
          isSavingGeometry={isSavingGeometry}
          geometrySaveError={geometrySaveError}
          onGeoEditorModeChange={handleGeoEditorModeChange}
          onGeoEditorSnappingChange={setGeoEditorSnappingEnabled}
          onGeoEditorNewPolygonNameChange={setGeoEditorNewPolygonName}
          onGeoEditorUndoDrawing={() => setGeoEditorDrawing((previous) => previous.slice(0, -1))}
          onGeoEditorClearDrawing={() => setGeoEditorDrawing([])}
          onGeoEditorFinishDrawing={finishGeoEditorDrawing}
          onGeoEditorSave={saveGeoEditor}
          onGeoEditorReset={resetGeoEditor}
        /></Suspense>

        {showModal && (
          <ReportModal 
            language={state.language} 
            location={reportLocation} 
            onClose={() => {
              setShowModal(false);
              setReportLocation(null);
            }} 
            onSubmit={handleReportSubmit} 
          />
        )}
      </main>

      <SessionLoginGate
        user={authUser}
        checking={isCheckingSession}
        onAuthenticated={setAuthUser}
      />
    </div>
  );
};

const ScreenLoader = ({ label }: { label: string }) => (
  <div className="flex h-full w-full items-center justify-center bg-slate-950 text-sm font-bold text-slate-400">{tr(label)}...</div>
);

export default App;

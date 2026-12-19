import { apiRequest } from './api';

export type DatasetLayerRenderer =
  | 'none'
  | 'single'
  | 'categorized'
  | 'graduated'
  | 'rule'
  | 'merged'
  | 'inverted'
  | 'embedded';

export interface DatasetLayerCategoryStyle {
  value: string;
  label: string;
  color: string;
  fillColor?: string;
  opacity?: number;
  fillOpacity?: number;
  weight?: number;
  enabled?: boolean;
  count?: number;
}

export interface DatasetLayerCategorizedStyle {
  field: string;
  colorRamp?: string;
  categories: DatasetLayerCategoryStyle[];
}

export const datasetStrokePatterns = {
  solid: undefined,
  dashed: [4, 3],
  dotted: [1, 3],
} as const;

export type DatasetStrokePattern = keyof typeof datasetStrokePatterns;

export function datasetStrokeDashArray(pattern: DatasetStrokePattern | undefined, weight: number): string | undefined {
  return datasetStrokePatterns[pattern ?? 'solid']?.map(length => length * weight).join(' ');
}

export interface DatasetLayerStyle {
  strokePattern?: DatasetStrokePattern;
  renderer?: DatasetLayerRenderer;
  color?: string;
  fillColor?: string;
  fillOpacity?: number;
  markerColor?: string;
  opacity?: number;
  radius?: number;
  strokeColor?: string;
  weight?: number;
  categorized?: DatasetLayerCategorizedStyle;
  raster_scale?: 'ndvi' | 'ndii' | 'dryness';
  min?: number;
  max?: number;
}

export interface DatasetLayerField {
  name: string;
  type: string;
  kind: 'text' | 'number';
  editable: boolean;
}

export interface DatasetFilterField {
  name: string;
  type: string;
  kind: 'values' | 'range';
}

export interface DatasetLayer {
  id: number;
  table_schema: string;
  table_name: string;
  display_name: string;
  source_path?: string | null;
  source_driver?: string | null;
  jurisdiction: 'fbih' | 'rs' | 'shared';
  category: string;
  subcategory?: string | null;
  geometry_type?: string | null;
  geometry_family: 'point' | 'line' | 'polygon' | 'mixed' | 'raster';
  layer_kind: 'vector' | 'raster';
  nearest_road_enabled: boolean;
  road_status?: 'existing' | 'planned' | 'reconstruction' | 'unknown' | null;
  latest_scene?: {
    id: number;
    name: string;
    provider: string;
    acquired_at: string;
    resolution_m?: number | null;
    cloud_cover?: number | null;
  } | null;
  srid: number;
  feature_count: number;
  bounds?: {
    minx?: number;
    miny?: number;
    maxx?: number;
    maxy?: number;
    pilot?: string;
    canton_number?: number;
    acquisition_date?: string;
    resolution_m?: number;
  } | null;
  style: DatasetLayerStyle;
  filter_fields: DatasetFilterField[];
  visible_by_default: boolean;
  min_zoom?: number | null;
  data_delivery?: 'geojson' | 'vector_tile';
  /** Changes whenever feature/style data changes, so cached tiles can be invalidated. */
  tile_version?: string;
  // `accessibility` decides whether a role may see the layer at all; `role_visibility`
  // only decides whether it starts switched on for that role. The backend keeps them
  // in separate columns (visibility_level / role_visibility) — `visibility` is the
  // legacy alias of accessibility and is kept so older callers keep working.
  visibility?: Record<string, boolean>;
  accessibility?: Record<string, boolean>;
  role_visibility?: Record<string, boolean>;
}

export interface DatasetAccessRole { id: number; name: string; slug: string; level: number }

export type DatasetRoleMap = Record<string, boolean>;

export interface DatasetLayerRoleAccess {
  roles: DatasetAccessRole[];
  accessibility: DatasetRoleMap;
  visibility: DatasetRoleMap;
}

export interface DatasetFilterValue {
  value: string | number | null;
  count: number;
  /** Human-readable catalogue name; `value` remains the value sent to the API. */
  label?: string;
}

export interface DatasetFilterOption extends DatasetFilterField {
  values?: DatasetFilterValue[];
  min?: number | string | null;
  max?: number | string | null;
}

export interface DatasetLayerFilterState {
  values?: Record<string, string[]>;
  min?: Record<string, string>;
  max?: Record<string, string>;
  q?: string;
}

interface FetchFeaturesOptions {
  bbox?: string;
  filters?: DatasetLayerFilterState;
  limit?: number;
  tolerance?: number;
  signal?: AbortSignal;
}

interface FetchEditFeaturesOptions {
  bbox: string;
  limit?: number;
  signal?: AbortSignal;
}

async function requestJson<T>(path: string, init: RequestInit = {}): Promise<T> {
  return apiRequest<T>(path, init);
}

export async function fetchDatasetLayers(): Promise<DatasetLayer[]> {
  const data = await requestJson<{ layers: DatasetLayer[] }>('/dataset-layers');

  return data.layers;
}

export async function fetchDatasetLayerFilterOptions(layerId: number): Promise<DatasetFilterOption[]> {
  const data = await requestJson<{ fields: DatasetFilterOption[] }>(`/dataset-layers/${layerId}/filter-options`);

  return data.fields;
}

export async function fetchDatasetLayerFields(layerId: number): Promise<DatasetLayerField[]> {
  const data = await requestJson<{ fields: DatasetLayerField[] }>(`/dataset-layers/${layerId}/fields`);

  return data.fields;
}

export async function fetchDatasetLayerFieldValues(
  layerId: number,
  field: string,
  limit = 500
): Promise<DatasetFilterValue[]> {
  const params = new URLSearchParams({
    field,
    limit: String(limit),
  });
  const data = await requestJson<{ values: DatasetFilterValue[] }>(
    `/dataset-layers/${layerId}/field-values?${params.toString()}`
  );

  return data.values;
}

export async function fetchDatasetLayerFeatures(
  layerId: number,
  options: FetchFeaturesOptions = {}
): Promise<GeoJSON.FeatureCollection> {
  const params = new URLSearchParams();

  if (options.bbox) {
    params.set('bbox', options.bbox);
  }

  if (options.limit) {
    params.set('limit', String(options.limit));
  }

  if (options.tolerance && options.tolerance > 0) {
    params.set('tolerance', String(options.tolerance));
  }

  const filters = options.filters || {};

  if (filters.q?.trim()) {
    params.set('q', filters.q.trim());
  }

  Object.entries(filters.values || {}).forEach(([field, values]) => {
    const cleanValues = values.filter(Boolean);
    if (cleanValues.length > 0) {
      params.set(`filter[${field}]`, cleanValues.join(','));
    }
  });

  Object.entries(filters.min || {}).forEach(([field, value]) => {
    if (value !== '') {
      params.set(`min[${field}]`, value);
    }
  });

  Object.entries(filters.max || {}).forEach(([field, value]) => {
    if (value !== '') {
      params.set(`max[${field}]`, value);
    }
  });

  const query = params.toString();
  const data = await requestJson<{ geojson: GeoJSON.FeatureCollection }>(
    `/dataset-layers/${layerId}/features${query ? `?${query}` : ''}`,
    { signal: options.signal },
  );

  return data.geojson;
}

export async function fetchDatasetLayerFeature(
  layerId: number,
  featureId: string | number,
  signal?: AbortSignal,
): Promise<GeoJSON.Feature> {
  const data = await requestJson<{ feature: GeoJSON.Feature }>(
    `/dataset-layers/${layerId}/features/${encodeURIComponent(String(featureId))}`,
    { signal },
  );

  return data.feature;
}

export async function fetchDatasetLayerEditFeatures(
  layerId: number,
  options: FetchEditFeaturesOptions,
): Promise<GeoJSON.FeatureCollection> {
  const params = new URLSearchParams({ bbox: options.bbox });
  if (options.limit) params.set('limit', String(options.limit));
  const data = await requestJson<{ geojson: GeoJSON.FeatureCollection; truncated?: boolean }>(
    `/dataset-layers/${layerId}/edit-features?${params.toString()}`,
    { signal: options.signal },
  );

  if (data.truncated) {
    throw new Error('Too many polygons are visible for safe editing. Exit editing, zoom in, and try again.');
  }

  return data.geojson;
}

export async function updateDatasetFeatureAttributes(
  layerId: number,
  featureId: string | number,
  attributes: Record<string, unknown>
): Promise<GeoJSON.Feature> {
  const data = await requestJson<{ feature: GeoJSON.Feature }>(
    `/dataset-layers/${layerId}/features/${encodeURIComponent(String(featureId))}`,
    {
      method: 'PATCH',
      body: JSON.stringify({ attributes }),
    }
  );

  return data.feature;
}

export async function saveActiveDatasetLayerIds(layerIds: number[]): Promise<number[]> {
  const data = await requestJson<{ active_dataset_layer_ids: number[] }>('/me/layer-preferences', {
    method: 'PATCH', body: JSON.stringify({ layer_ids: layerIds }),
  });
  return data.active_dataset_layer_ids;
}

// Reads one layer's role maps. The legacy `/dataset-layers/visibility` endpoint
// returned the whole matrix for every layer just to answer this; the per-layer
// endpoint also separates accessibility from default visibility.
export async function fetchDatasetLayerRoleAccess(layerId: number): Promise<DatasetLayerRoleAccess> {
  return requestJson<DatasetLayerRoleAccess>(`/dataset-layers/${layerId}/role-access`);
}

export async function saveDatasetLayerRoleAccess(
  layerId: number,
  maps: { accessibility: DatasetRoleMap; visibility: DatasetRoleMap }
): Promise<DatasetLayerRoleAccess> {
  return requestJson<DatasetLayerRoleAccess>(`/dataset-layers/${layerId}/role-access`, {
    method: 'PUT',
    body: JSON.stringify(maps),
  });
}

export async function updateDatasetLayerMetadata(
  layerId: number,
  metadata: {
    display_name: string;
    category: string;
    subcategory: string | null;
    nearest_road_enabled?: boolean;
    road_status?: DatasetLayer['road_status'];
    min_zoom?: number;
  }
): Promise<DatasetLayer> {
  const data = await requestJson<{ layer: DatasetLayer }>(`/dataset-layers/${layerId}`, {
    method: 'PATCH',
    body: JSON.stringify(metadata),
  });
  return data.layer;
}

export async function updateDatasetLayerDataDelivery(
  layerId: number,
  dataDelivery: NonNullable<DatasetLayer['data_delivery']>,
): Promise<DatasetLayer> {
  const data = await requestJson<{ layer: DatasetLayer }>(`/dataset-layers/${layerId}/data-delivery`, {
    method: 'PATCH',
    body: JSON.stringify({ data_delivery: dataDelivery }),
  });
  return data.layer;
}

export async function saveDatasetFeatureGeometry(
  layerId: number,
  featureId: string | number,
  geometry: GeoJSON.Polygon | GeoJSON.MultiPolygon,
  sourceSrid = 4326,
): Promise<GeoJSON.Feature> {
  const data = await requestJson<{ feature: GeoJSON.Feature }>(`/dataset-layers/${layerId}/features/${encodeURIComponent(String(featureId))}`, {
    method: 'PATCH',
    body: JSON.stringify({ geometry, source_srid: sourceSrid }),
  });
  return data.feature;
}

export async function bulkSaveDatasetFeatureGeometries(
  layerId: number,
  changes: Array<{ id: string | number; geometry: GeoJSON.Polygon | GeoJSON.MultiPolygon }>,
  sourceSrid = 4326,
): Promise<string[] | null> {
  const data = await requestJson<{ updated_feature_ids?: string[]; status?: string }>(`/dataset-layers/${layerId}/features`, {
    method: 'PATCH',
    body: JSON.stringify({ changes, source_srid: sourceSrid }),
  });
  // null: sent for super-admin approval.
  return data.status === 'pending_approval' ? null : data.updated_feature_ids ?? [];
}

export async function createDatasetPolygon(
  layerId: number,
  name: string,
  geometry: GeoJSON.Polygon | GeoJSON.MultiPolygon,
  attributes: Record<string, unknown> = {},
): Promise<GeoJSON.Feature | null> {
  const data = await requestJson<{ feature?: GeoJSON.Feature; status?: string }>(`/dataset-layers/${layerId}/features`, {
    method: 'POST',
    body: JSON.stringify({ name, geometry, attributes, source_srid: 4326 }),
  });
  // null: sent for super-admin approval, the layer is unchanged until then.
  return data.status === 'pending_approval' ? null : data.feature ?? null;
}

export type GeoSubmissionStatus = 'pending' | 'approved' | 'rejected';

/** A drawn polygon or geometry change waiting for, or decided by, a super admin. */
export interface GeoSubmission {
  id: number;
  layer_id: number;
  layer_name: string | null;
  kind: 'create' | 'update';
  name: string | null;
  status: GeoSubmissionStatus;
  payload: { geometry?: GeoJSON.Polygon | GeoJSON.MultiPolygon; attributes?: Record<string, unknown>; changes?: Array<{ id: string | number; geometry: GeoJSON.Polygon | GeoJSON.MultiPolygon }> };
  submitted_by: string | null;
  reviewed_by: string | null;
  review_note: string | null;
  reviewed_at: string | null;
  feature_ids: string[] | null;
  created_at: string;
}

export function fetchGeoSubmissions(status: GeoSubmissionStatus | 'all' = 'pending', signal?: AbortSignal) {
  return requestJson<{ data: GeoSubmission[]; pending_count: number | null; can_review: boolean }>(`/geo-submissions?status=${status}`, { signal });
}

export function approveGeoSubmission(id: number) {
  return requestJson<{ data: GeoSubmission }>(`/geo-submissions/${id}/approve`, { method: 'POST' });
}

export function rejectGeoSubmission(id: number, note: string) {
  return requestJson<{ data: GeoSubmission }>(`/geo-submissions/${id}/reject`, { method: 'POST', body: JSON.stringify({ note }) });
}

export async function saveDatasetLayerStyle(
  layerId: number,
  style: DatasetLayerStyle
): Promise<DatasetLayer> {
  const data = await requestJson<{ layer: DatasetLayer }>(
    `/dataset-layers/${layerId}/style`,
    {
      method: 'PATCH',
      body: JSON.stringify({ style }),
    }
  );

  return data.layer;
}

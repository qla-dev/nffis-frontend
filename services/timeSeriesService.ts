import { apiRequest } from './api';

export interface TimeSeriesDate {
  date: string; product_id?: number; mean?: number | null; count?: number; title?: string;
  grid_coverage?: number | null;
  source?: string; product_kind?: string; acquisition_date_range?: [string, string] | null;
  freshness?: { newest_age_days: number; oldest_age_days: number; state: 'stale' | 'recent'; stale_after_days: number };
  quality?: { vegetation_coverage_fraction?: number; fallback_fraction?: number; fallback_vegetation_pixels?: number; search_window_days?: number; fallback_age_days?: { newest: number; oldest: number } } | null;
  relative_dryness?: boolean;
  calibration?: { id: string; method: string; validation_status: 'provisional' | 'validated'; training_dates: string[]; limitations: string[] } | null;
  comparison?: { max_age_days: number; dating: string; eligible_pixels: number } | null;
  artifact_hash?: string | null;
}

export interface VegetationComparisonResult {
  from: string; to: string; calibration_id: string; validation_status: string;
  max_age_days: number; paired_pixels: number; status: 'available' | 'unavailable';
  reason?: 'unknown_observation_dates' | 'no_common_pixels' | null;
  mean_from?: number; mean_to?: number; mean_delta?: number;
  rasters?: { from: string; to: string };
}
export function fetchVegetationComparison(from: string, to: string, signal?: AbortSignal) {
  return apiRequest<{ data: VegetationComparisonResult }>(`/time-series/vegetation-comparison?${new URLSearchParams({ from, to })}`, { signal, cache: 'no-store' });
}
export interface VegetationRefresh { status: 'running' | 'success' | 'failed'; started_at: string; finished_at: string | null }
export interface TimeSeriesLayer {
  key: string;
  label: { en: string; bs: string };
  type: 'raster' | 'points';
  group: 'fire_danger' | 'vegetation' | 'detections';
  scale?: string;
  min?: number;
  max?: number;
  dates: TimeSeriesDate[];
  availability?: 'available' | 'missing_artifacts' | 'missing_station_inputs' | 'no_products' | 'no_archive';
  missing_artifacts?: number;
}

export function fetchTimeSeriesCatalogue(days = 365, signal?: AbortSignal) {
  return apiRequest<{ data: TimeSeriesLayer[]; meta: { date_from: string; date_to: string; timezone: string; environment?: string; demo_excluded?: boolean; vegetation_refresh?: VegetationRefresh | null } }>(`/time-series?days=${days}`, { signal, cache: 'no-store' });
}

export function fetchHotspotsForDate(date: string, signal?: AbortSignal) {
  return apiRequest<GeoJSON.FeatureCollection<GeoJSON.Point, { id: number; source: string; sensor: string | null; detected_at: string; frp: number | null; confidence: number | null; jurisdiction: string }>>(`/time-series/hotspots?date=${date}`, { signal });
}

/** URL of the raster shown for a layer on one date (daily index product or archived raster). */
export function timeSeriesRasterUrl(layer: TimeSeriesLayer, entry: TimeSeriesDate): string | null {
  if (layer.group === 'fire_danger' && entry.product_id) return `/api/fire-intelligence/products/${entry.product_id}/artifact/cog`;
  if (layer.group === 'vegetation') {
    const base = `/api/time-series/${layer.key}/${entry.date}/raster`;
    if (layer.key === 'vegetation-dryness' && entry.calibration) {
      const query = new URLSearchParams({ calibration: entry.calibration.id });
      if (entry.artifact_hash) query.set('revision', entry.artifact_hash);
      return `${base}?${query}`;
    }
    return base;
  }
  return null;
}

import { formatUiDateTime } from '../../../lib/i18n/uiText';
import {tr, useTr } from '../../../lib/i18n/uiText';
import React, { useEffect, useState } from 'react';
import { Pencil, X } from 'lucide-react';
import type { DatasetLayer } from '../../../services/datasetService';
import { updateDatasetLayerDataDelivery, updateDatasetLayerMetadata } from '../../../services/datasetService';
import { ESA_WORLDCOVER_CLASSES, isEsaWorldCoverLayer } from '../../../lib/gis/worldCoverLegend';
import { VEGETATION_RASTER_SCALES } from '../../../lib/gis/vegetationRasterScales';

interface InformationTabProps {
  layer: DatasetLayer;
  canEdit: boolean;
  canManageDataDelivery: boolean;
  onLayerUpdated?: (layer: DatasetLayer) => void;
}

export const InformationTab: React.FC<InformationTabProps> = ({ layer, canEdit, canManageDataDelivery, onLayerUpdated }) => {
  const tr = useTr();
  const bounds = layer.bounds;
  const [isEditing, setIsEditing] = useState(false);
  const [displayName, setDisplayName] = useState(layer.display_name);
  const [category, setCategory] = useState(layer.category);
  const [minimumZoom, setMinimumZoom] = useState(String(layer.min_zoom ?? 0));
  const canManageMinimumZoom = canManageDataDelivery && layer.layer_kind !== 'raster';
  const [subcategory, setSubcategory] = useState(layer.subcategory || '');
  const [nearestRoadEnabled, setNearestRoadEnabled] = useState(layer.nearest_road_enabled);
  const [roadStatus, setRoadStatus] = useState<NonNullable<DatasetLayer['road_status']>>(layer.road_status || 'unknown');
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSavingDelivery, setIsSavingDelivery] = useState(false);

  // Drop any half-finished edit when the sidebar switches to another layer.
  useEffect(() => {
    setIsEditing(false);
    setDisplayName(layer.display_name);
    setCategory(layer.category);
    setSubcategory(layer.subcategory || '');
    setNearestRoadEnabled(layer.nearest_road_enabled);
    setRoadStatus(layer.road_status || 'unknown');
    setMinimumZoom(String(layer.min_zoom ?? 0));
    setError(null);
  }, [layer.id, layer.display_name, layer.category, layer.subcategory, layer.nearest_road_enabled, layer.road_status, layer.min_zoom]);

  const zoom = Number(minimumZoom);
  const zoomIsValid = minimumZoom !== '' && Number.isInteger(zoom) && zoom >= 0 && zoom <= 22;
  const canSave = displayName.trim() !== '' && category.trim() !== '' && !isSaving
    && (!canManageMinimumZoom || zoomIsValid);

  const handleSave = async () => {
    if (!canSave) return;

    setIsSaving(true);
    setError(null);

    try {
      const updated = await updateDatasetLayerMetadata(layer.id, {
        display_name: displayName.trim(),
        category: category.trim(),
        subcategory: subcategory.trim() === '' ? null : subcategory.trim(),
        nearest_road_enabled: layer.geometry_family === 'line' ? nearestRoadEnabled : false,
        road_status: layer.geometry_family === 'line' && nearestRoadEnabled ? roadStatus : null,
        ...(canManageMinimumZoom && zoom !== (layer.min_zoom ?? 0) ? { min_zoom: zoom } : {}),
      });
      onLayerUpdated?.(updated);
      setIsEditing(false);
    } catch {
      setError('Layer information could not be saved.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancel = () => {
    setDisplayName(layer.display_name);
    setCategory(layer.category);
    setSubcategory(layer.subcategory || '');
    setNearestRoadEnabled(layer.nearest_road_enabled);
    setRoadStatus(layer.road_status || 'unknown');
    setMinimumZoom(String(layer.min_zoom ?? 0));
    setError(null);
    setIsEditing(false);
  };

  const handleDataDeliveryChange = async (dataDelivery: NonNullable<DatasetLayer['data_delivery']>) => {
    if (dataDelivery === (layer.data_delivery || 'geojson')) return;

    setIsSavingDelivery(true);
    try {
      onLayerUpdated?.(await updateDatasetLayerDataDelivery(layer.id, dataDelivery));
    } catch {
      setError('Layer delivery mode could not be saved.');
    } finally {
      setIsSavingDelivery(false);
    }
  };

  return (
    <div className="space-y-4">
      <section className="rounded-md border border-slate-800 bg-slate-950/60 p-3">
        <div className="mb-3 flex items-center justify-between gap-2">
          <h3 className="text-[11px] font-black uppercase tracking-[0.16em] text-blue-300">{tr("General")}</h3>
          {canEdit && !isEditing && (
            <button
              type="button"
              onClick={() => setIsEditing(true)}
              className="flex items-center gap-1 rounded-md border border-slate-800 px-2 py-1 text-[10px] font-black uppercase tracking-[0.12em] text-slate-400 transition-colors hover:border-slate-700 hover:text-white"
            >
              <Pencil size={11} />{tr("Edit ")}</button>
          )}
          {isEditing && (
            <button
              type="button"
              onClick={handleCancel}
              className="flex items-center gap-1 rounded-md border border-slate-800 px-2 py-1 text-[10px] font-black uppercase tracking-[0.12em] text-slate-400 transition-colors hover:border-slate-700 hover:text-white"
            >
              <X size={11} />{tr("Cancel ")}</button>
          )}
        </div>

        {isEditing ? (
          <div className="space-y-3">
            <EditRow label={tr("Name")} value={displayName} onChange={setDisplayName} placeholder={tr("Layer name")} />
            <EditRow label={tr("Category")} value={category} onChange={setCategory} placeholder={tr("Category")} />
            <EditRow
              label={tr("Subcategory")}
              value={subcategory}
              onChange={setSubcategory}
              placeholder={tr("Optional")}
            />

            {canManageMinimumZoom && (
              <label className="flex flex-col gap-1.5 text-xs font-bold text-slate-400">
                {tr("Minimum zoom")}
                <input
                  type="number"
                  min={0}
                  max={22}
                  step={1}
                  value={minimumZoom}
                  aria-invalid={!zoomIsValid}
                  onChange={(event) => setMinimumZoom(event.target.value)}
                  className="h-9 rounded-md border border-slate-800 bg-slate-950 px-2 text-xs font-bold text-white outline-none focus:border-blue-500/70"
                />
              </label>
            )}

            {layer.geometry_family === 'line' && (
              <div className="space-y-2 rounded-md border border-slate-800 bg-slate-900/60 p-3">
                <label className="flex items-center justify-between gap-3 text-xs font-bold text-slate-300">{tr("Use for nearest road ")}<input
                    type="checkbox"
                    checked={nearestRoadEnabled}
                    onChange={(event) => setNearestRoadEnabled(event.target.checked)}
                    className="h-4 w-4 accent-blue-600"
                  />
                </label>
                {nearestRoadEnabled && (
                  <label className="flex flex-col gap-1.5 text-xs font-bold text-slate-400">{tr("Road status ")}<select
                      value={roadStatus}
                      onChange={(event) => setRoadStatus(event.target.value as NonNullable<DatasetLayer['road_status']>)}
                      className="h-9 rounded-md border border-slate-800 bg-slate-950 px-2 text-xs font-bold text-white outline-none focus:border-blue-500/70"
                    >
                      <option value="existing">{tr("Existing")}</option>
                      <option value="planned">{tr("Planned")}</option>
                      <option value="reconstruction">{tr("Reconstruction")}</option>
                      <option value="unknown">{tr("Unknown")}</option>
                    </select>
                  </label>
                )}
              </div>
            )}

            {error && (
              <div className="rounded-md border border-red-500/30 bg-red-500/10 p-2 text-xs font-bold text-red-200">
                {tr(error)}
              </div>
            )}

            <button
              type="button"
              disabled={!canSave}
              onClick={handleSave}
              className="h-9 w-full rounded-md bg-blue-600 text-[11px] font-black uppercase tracking-[0.14em] text-white transition-colors hover:bg-blue-500 disabled:opacity-50"
            >
              {isSaving ? tr("Saving...") : tr("Save information")}
            </button>
          </div>
        ) : (
          <div className="space-y-2">
            <InfoRow label={tr("Name")} value={layer.display_name} />
            <InfoRow label={tr("Category")} value={layer.category} />
            <InfoRow label={tr("Subcategory")} value={layer.subcategory || "None"} />
            <InfoRow label={tr("Layer kind")} value={layer.layer_kind || "vector"} />
            {layer.layer_kind === 'raster' && (
              <>
                {layer.bounds?.acquisition_date ? (
                  <>
                    <InfoRow label={tr("Acquired")} value={layer.bounds.acquisition_date} />
                    <InfoRow label={tr("Resolution")} value={`${layer.bounds.resolution_m ?? "Unknown"} m`} />
                    <InfoRow label={tr("Meaning")} value={{
                      ndvi: 'Higher means greener vegetation.',
                      ndii: 'Higher means more vegetation moisture.',
                      dryness: 'Higher means drier vegetation relative to this acquisition.',
                    }[layer.style.raster_scale ?? ''] ?? "Satellite-derived vegetation index."} />
                  </>
                ) : layer.latest_scene ? (
                  <>
                    <InfoRow label={tr("Latest scene")} value={layer.latest_scene.name} />
                    <InfoRow label={tr("Provider")} value={layer.latest_scene.provider} />
                    <InfoRow label={tr("Acquired")} value={formatUiDateTime(new Date(layer.latest_scene.acquired_at))} />
                  </>
                ) : null}
              </>
            )}
            {layer.geometry_family === 'line' && (
              <>
                <InfoRow label={tr("Nearest-road search")} value={layer.nearest_road_enabled ? "Enabled" : "Disabled"} />
                <InfoRow label={tr("Road status")} value={layer.road_status || "None"} />
              </>
            )}
            {layer.min_zoom != null && <InfoRow label={tr("Minimum zoom")} value={String(layer.min_zoom)} />}
            <InfoRow label={tr("Layer ID")} value={String(layer.id)} />
            <InfoRow label={layer.layer_kind === 'raster' ? "Dataset" : "Features"} value={layer.layer_kind === 'raster' ? "Cloud Optimized GeoTIFF" : layer.feature_count.toLocaleString()} />
            {layer.layer_kind === 'raster' && <InfoRow label={tr("Map resolution")} value={formatResolution(bounds?.resolution_m)} />}
          </div>
        )}
      </section>

      <Section title={layer.layer_kind === 'raster' ? tr("Raster reference") : tr("Geometry")}>
        <InfoRow label={tr("Family")} value={layer.geometry_family} />
        <InfoRow label={tr("Type")} value={layer.geometry_type || "Unknown"} />
        <InfoRow label={tr("SRID")} value={String(layer.srid)} />
      </Section>

      {layer.layer_kind === 'raster' && isEsaWorldCoverLayer(layer.table_name, layer.display_name) && (
        <Section title={tr("Land-cover legend")}>
          <p className="text-[11px] font-medium leading-5 text-slate-500">{tr("ESA WorldCover 2021 classes")}</p>
          <div className="grid grid-cols-2 gap-x-3 gap-y-2">
            {ESA_WORLDCOVER_CLASSES.map(item => (
              <div key={item.value} className="flex min-w-0 items-center gap-2 text-xs">
                <span
                  aria-hidden="true"
                  className="h-3 w-3 shrink-0 rounded-sm border border-white/20 shadow-sm"
                  style={{ backgroundColor: item.color }}
                />
                <span className="min-w-0 leading-tight text-slate-300">{item.label}</span>
              </div>
            ))}
          </div>
        </Section>
      )}

      {layer.layer_kind === 'raster' && layer.style.raster_scale && (
        <VegetationLegend layer={layer} scale={layer.style.raster_scale} />
      )}

      {canManageDataDelivery && layer.layer_kind !== 'raster' && (
        <Section title={tr("Data delivery")}>
          <label className="flex flex-col gap-1.5 text-xs font-bold text-slate-400">{tr("Renderer input ")}<select
              value={layer.data_delivery || "geojson"}
              disabled={isSavingDelivery}
              onChange={(event) => void handleDataDeliveryChange(event.target.value as NonNullable<DatasetLayer['data_delivery']>)}
              className="h-9 rounded-md border border-slate-800 bg-slate-950 px-2 text-xs font-bold text-white outline-none focus:border-blue-500/70 disabled:opacity-50"
            >
              <option value="geojson">{tr("GeoJSON (standard)")}</option>
              <option value="vector_tile">{tr("Vector tiles (experimental)")}</option>
            </select>
          </label>
          <p className="text-[11px] font-medium leading-5 text-slate-500">{tr("Vector tiles load the visible map tiles only. Use them for large layers with id and geometry columns. ")}</p>
        </Section>
      )}

      <Section title={tr("Bounds")}>
        {hasSpatialBounds(bounds) ? (
          <>
            <InfoRow label={tr("West")} value={formatCoordinate(bounds?.minx)} />
            <InfoRow label={tr("South")} value={formatCoordinate(bounds?.miny)} />
            <InfoRow label={tr("East")} value={formatCoordinate(bounds?.maxx)} />
            <InfoRow label={tr("North")} value={formatCoordinate(bounds?.maxy)} />
          </>
        ) : (
          <div className="text-xs font-bold text-slate-600">{tr("No bounds available")}</div>
        )}
      </Section>
    </div>
  );
};

function VegetationLegend({ layer, scale }: { layer: DatasetLayer; scale: keyof typeof VEGETATION_RASTER_SCALES }) {
  const tr = useTr();
  const legend = VEGETATION_RASTER_SCALES[scale];
  const min = Number(layer.style.min);
  const max = Number(layer.style.max);
  const hasRange = Number.isFinite(min) && Number.isFinite(max) && max > min;

  return (
    <Section title={tr("Colour legend")}>
      <p className="text-xs font-semibold text-slate-200">{legend.title}</p>
      <div
        role="img"
        aria-label={tr("{0}: {1} on the left, {2} on the right", [legend.title, legend.low, legend.high])}
        className="h-4 w-full rounded-sm border border-white/20"
        style={{ background: `linear-gradient(to right, ${legend.colors.join(', ')})` }}
      />
      {hasRange && (
        <div className="flex justify-between text-[10px] font-semibold tabular-nums text-slate-400">
          {legend.colors.map((color, index) => (
            <span key={color}>{(min + (max - min) * index / (legend.colors.length - 1)).toFixed(3)}</span>
          ))}
        </div>
      )}
      <div className="flex justify-between gap-3 text-[11px] font-medium text-slate-300">
        <span>{legend.low}</span>
        <span className="text-right">{legend.high}</span>
      </div>
      <p className="text-[11px] leading-5 text-slate-400">{legend.note}</p>
      <p className="text-[11px] leading-5 text-slate-500">{tr("The colour scale stops at its end values; larger or smaller values use the end colour. Transparent areas have no data. ")}</p>
    </Section>
  );
}

function hasSpatialBounds(bounds: DatasetLayer['bounds']): boolean {
  return Boolean(bounds && [bounds.minx, bounds.miny, bounds.maxx, bounds.maxy].every(value => typeof value === 'number' && Number.isFinite(value)));
}

function formatCoordinate(value: number | undefined): string {
  return typeof value === 'number' && Number.isFinite(value) ? value.toFixed(6) : 'Unavailable';
}

function formatResolution(value: number | undefined): string {
  return typeof value === 'number' && Number.isFinite(value) ? `${value.toLocaleString()} m` : 'Not recorded';
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-md border border-slate-800 bg-slate-950/60 p-3">
      <h3 className="mb-3 text-[11px] font-black uppercase tracking-[0.16em] text-blue-300">{title}</h3>
      <div className="space-y-2">{children}</div>
    </section>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  const tr = useTr();
  return (
    <div className="grid grid-cols-[96px_1fr] gap-3 text-xs">
      <span className="font-bold text-slate-500">{tr(label)}</span>
      <span className="min-w-0 break-words font-semibold text-slate-200">{value}</span>
    </div>
  );
}

function EditRow({
  label,
  value,
  onChange,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}) {
  const tr = useTr();
  return (
    <label className="grid grid-cols-[96px_1fr] items-center gap-3 text-xs">
      <span className="font-bold text-slate-500">{tr(label)}</span>
      <input
        value={value}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value)}
        className="h-9 min-w-0 rounded-md border border-slate-800 bg-slate-950 px-3 text-xs text-white outline-none placeholder:text-slate-600 focus:border-blue-500/70"
      />
    </label>
  );
}

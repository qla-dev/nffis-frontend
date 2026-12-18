import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Check, CheckCircle2, Clock3, MapPinned, PenLine, Send, Trash2, Undo2, XCircle } from 'lucide-react';
import type { MultiPolygon } from 'geojson';
import { formatUiDate, useTr } from '../../lib/i18n/uiText';
import { insideBih } from '../../lib/pdr/perimeterFile';
import { confirmAction, promptText, showError, showSuccess, showWarning } from '../../lib/swal';
import {
  approveGeoSubmission, createDatasetPolygon, fetchGeoSubmissions, rejectGeoSubmission,
  type DatasetLayer, type GeoSubmission, type GeoSubmissionStatus,
} from '../../services/datasetService';
import { PerimeterMap, drawingToGeometry } from '../Pdr/PerimeterMap';
import { ScrollTabs } from '../ui/ScrollTabs';

type Tab = 'create' | 'edit' | 'review';

interface Props {
  isDarkMode: boolean;
  layers: DatasetLayer[];
  canCreate: boolean;
  canUpdate: boolean;
  isSuperAdmin: boolean;
  /** Opens the existing map geo editor for a layer. */
  onEditOnMap: (layerId: number) => void;
}

/** Polygon or MultiPolygon as a MultiPolygon, for the preview map. */
function asMulti(geometries: Array<GeoJSON.Polygon | GeoJSON.MultiPolygon | undefined>): MultiPolygon | null {
  const coordinates = geometries.flatMap(geometry => !geometry ? [] : geometry.type === 'Polygon' ? [geometry.coordinates] : geometry.coordinates);
  return coordinates.length ? { type: 'MultiPolygon', coordinates } : null;
}

function submissionGeometry(submission: GeoSubmission): MultiPolygon | null {
  return asMulti(submission.kind === 'create' ? [submission.payload.geometry] : (submission.payload.changes ?? []).map(change => change.geometry));
}

const STATUS_STYLE: Record<GeoSubmissionStatus, string> = {
  pending: 'bg-amber-500/15 text-amber-600',
  approved: 'bg-emerald-500/15 text-emerald-600',
  rejected: 'bg-red-500/15 text-red-600',
};

/**
 * Geoeditor: create new polygons on a dataset layer, open the map editor for
 * existing ones, and review drawn polygons. Polygons from anyone but a super
 * admin wait for super-admin approval before they reach the layer.
 */
export default function GeoEditorPage({ isDarkMode, layers, canCreate, canUpdate, isSuperAdmin, onEditOnMap }: Props) {
  const tr = useTr();
  const polygonLayers = useMemo(() => layers.filter(layer => layer.geometry_family === 'polygon').sort((a, b) => a.display_name.localeCompare(b.display_name)), [layers]);
  const [tab, setTab] = useState<Tab>(canCreate ? 'create' : canUpdate ? 'edit' : 'review');
  const [layerId, setLayerId] = useState<number | ''>('');
  const [name, setName] = useState('');
  const [points, setPoints] = useState<[number, number][]>([]);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState<GeoSubmissionStatus | 'all'>('pending');
  const [submissions, setSubmissions] = useState<GeoSubmission[] | null>(null);
  const [pendingCount, setPendingCount] = useState<number | null>(null);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [loadError, setLoadError] = useState('');

  const card = `rounded-2xl border ${isDarkMode ? 'border-slate-800 bg-slate-900' : 'border-slate-200 bg-white'}`;
  const muted = isDarkMode ? 'text-slate-400' : 'text-slate-500';
  const input = `w-full rounded-lg border px-3 py-2 text-sm outline-none focus:border-blue-500 ${isDarkMode ? 'border-slate-700 bg-slate-950 text-white' : 'border-slate-300 bg-white'}`;
  const secondary = `inline-flex items-center gap-1 rounded-lg border px-3 py-2 text-sm font-bold disabled:opacity-40 ${isDarkMode ? 'border-slate-700' : 'border-slate-300'}`;
  const primary = 'inline-flex items-center gap-1 rounded-lg bg-blue-600 px-4 py-2 text-sm font-bold text-white hover:bg-blue-700 disabled:opacity-40';

  const load = useCallback(async (signal?: AbortSignal) => {
    setLoadError('');
    try {
      const response = await fetchGeoSubmissions(status, signal);
      setSubmissions(response.data);
      setPendingCount(response.pending_count);
      setSelectedId(current => (response.data.some(item => item.id === current) ? current : response.data[0]?.id ?? null));
    } catch (reason) {
      if ((reason as Error)?.name !== 'AbortError') setLoadError(reason instanceof Error ? reason.message : 'Unable to load submissions.');
    }
  }, [status]);

  useEffect(() => {
    if (tab !== 'review') return;
    const controller = new AbortController();
    void load(controller.signal);
    return () => controller.abort();
  }, [tab, load]);

  // Super admins see the pending count on the tab even before opening it.
  useEffect(() => {
    if (!isSuperAdmin) return;
    const controller = new AbortController();
    fetchGeoSubmissions('pending', controller.signal).then(response => setPendingCount(response.pending_count)).catch(() => undefined);
    return () => controller.abort();
  }, [isSuperAdmin]);

  const geometry = drawingToGeometry(points);
  const selected = submissions?.find(item => item.id === selectedId) ?? null;
  const selectedGeometry = useMemo(() => (selected ? submissionGeometry(selected) : null), [selected]);

  const submit = async () => {
    if (!geometry || layerId === '' || !name.trim()) return;
    if (!insideBih(geometry.coordinates.flat(2) as [number, number][])) {
      void showWarning(tr('Only Bosnia and Herzegovina'), tr('The polygon must lie inside Bosnia and Herzegovina.'));
      return;
    }
    setBusy(true);
    try {
      const feature = await createDatasetPolygon(layerId, name.trim(), { type: 'Polygon', coordinates: geometry.coordinates[0] });
      setPoints([]);
      setName('');
      if (feature) void showSuccess(tr('Polygon saved'), tr('The polygon was added to the layer.'));
      else void showSuccess(tr('Sent for approval'), tr('A super admin must approve the polygon before it appears on the layer.'));
    } catch (reason) {
      void showError(tr('The polygon was not saved'), reason instanceof Error ? tr(reason.message) : undefined);
    } finally {
      setBusy(false);
    }
  };

  const decide = async (submission: GeoSubmission, approve: boolean) => {
    if (approve) {
      const ok = await confirmAction({ title: tr('Approve this polygon?'), text: tr('It will be written to the layer {0}.', [submission.layer_name ?? `#${submission.layer_id}`]), confirmText: tr('Approve'), icon: 'question' });
      if (!ok) return;
    }
    const note = approve ? '' : await promptText({ title: tr('Reject this polygon?'), text: tr('The author sees the note.'), placeholder: tr('Reason for rejection'), confirmText: tr('Reject') });
    if (note === null) return;
    setBusy(true);
    try {
      if (approve) await approveGeoSubmission(submission.id);
      else await rejectGeoSubmission(submission.id, note);
      void showSuccess(approve ? tr('Polygon approved') : tr('Polygon rejected'));
      await load();
    } catch (reason) {
      void showError(tr('The decision was not saved'), reason instanceof Error ? tr(reason.message) : undefined);
    } finally {
      setBusy(false);
    }
  };

  const tabs = [
    ...(canCreate ? [{ id: 'create' as Tab, label: tr('Create') }] : []),
    ...(canUpdate ? [{ id: 'edit' as Tab, label: tr('Edit') }] : []),
    { id: 'review' as Tab, label: isSuperAdmin ? `${tr('Approvals')}${pendingCount ? ` (${pendingCount})` : ''}` : tr('My submissions') },
  ];

  const layerSelect = (
    <label className={`block text-xs font-bold ${muted}`}>{tr('Layer')}
      <select value={layerId} onChange={event => setLayerId(event.target.value ? Number(event.target.value) : '')} className={`${input} mt-1`} data-testid="geo-layer">
        <option value="">{tr('Choose a polygon layer')}</option>
        {polygonLayers.map(layer => <option key={layer.id} value={layer.id}>{layer.display_name}</option>)}
      </select>
    </label>
  );

  return (
    <div data-testid="geo-editor-page" className="mx-auto w-full max-w-6xl">
      <ScrollTabs tabs={tabs} active={tab} onChange={id => setTab(id as Tab)} label={tr('Geoeditor')} />

      {tab === 'create' && (
        <section className={card}>
          <div className="space-y-4 p-4">
            {!isSuperAdmin && <p className="rounded-xl border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900"><Clock3 size={15} className="mr-1 inline" />{tr('New polygons are sent to a super admin for approval before they appear on the layer.')}</p>}
            <div className="grid gap-3 md:grid-cols-2">
              {layerSelect}
              <label className={`block text-xs font-bold ${muted}`}>{tr('Polygon name')}
                <input value={name} onChange={event => setName(event.target.value)} className={`${input} mt-1`} placeholder={tr('e.g. Burnt area Trebević')} />
              </label>
            </div>
            <div className="flex flex-wrap items-center gap-2 text-sm">
              <span className={muted}><PenLine size={14} className="mr-1 inline" />{tr('Click on the map to add points.')}</span>
              <span className="font-bold">{points.length} {tr('vertices')}</span>
              <button type="button" onClick={() => setPoints(current => current.slice(0, -1))} disabled={!points.length} className={secondary}><Undo2 size={14} />{tr('Undo')}</button>
              <button type="button" onClick={() => setPoints([])} disabled={!points.length} className={secondary}><Trash2 size={14} />{tr('Clear')}</button>
            </div>
            <PerimeterMap drawing={points} onAddVertex={vertex => setPoints(current => [...current, vertex])} height={460} label={tr('Drawing map')} />
          </div>
          <div className="flex items-center justify-end gap-2 border-t border-slate-500/20 p-4">
            <button type="button" onClick={() => void submit()} disabled={busy || points.length < 3 || layerId === '' || !name.trim()} className={primary}>
              {isSuperAdmin ? <><Check size={15} />{tr('Save polygon')}</> : <><Send size={15} />{tr('Send for approval')}</>}
            </button>
          </div>
        </section>
      )}

      {tab === 'edit' && (
        <section className={card}>
          <div className="space-y-4 p-4">
            <p className={`text-sm ${muted}`}>{tr('Existing polygons are reshaped on the main map: choose a layer and open it in the map editor. Changes from users other than a super admin also wait for approval.')}</p>
            <div className="max-w-md">{layerSelect}</div>
          </div>
          <div className="flex items-center justify-end gap-2 border-t border-slate-500/20 p-4">
            <button type="button" onClick={() => layerId !== '' && onEditOnMap(layerId)} disabled={layerId === ''} className={primary}><MapPinned size={15} />{tr('Open in map editor')}</button>
          </div>
        </section>
      )}

      {tab === 'review' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            {(['pending', 'approved', 'rejected', 'all'] as const).map(value => (
              <button key={value} type="button" aria-pressed={status === value} onClick={() => setStatus(value)} className={`rounded-lg border px-3 py-1.5 text-xs font-bold ${status === value ? 'border-blue-600 bg-blue-600 text-white' : isDarkMode ? 'border-slate-700' : 'border-slate-300 bg-white'}`}>
                {tr({ pending: 'Pending', approved: 'Approved', rejected: 'Rejected', all: 'All' }[value])}
              </button>
            ))}
          </div>
          {loadError && <div className="rounded-xl border border-red-300 bg-red-50 p-3 text-sm text-red-800">{tr(loadError)}</div>}
          {submissions && submissions.length === 0 && <div className={`${card} p-8 text-center text-sm ${muted}`}>{tr('No submissions.')}</div>}
          {submissions && submissions.length > 0 && (
            <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
              <div className="nffis-table-card">
                <table>
                  <thead><tr><th>{tr('Polygon')}</th><th>{tr('Layer')}</th><th>{tr('Submitted by')}</th><th>{tr('Status')}</th></tr></thead>
                  <tbody>
                    {submissions.map(item => (
                      <tr key={item.id} onClick={() => setSelectedId(item.id)} className={`cursor-pointer ${item.id === selectedId ? 'bg-blue-500/10' : ''}`}>
                        <td className="font-semibold">{item.name || (item.kind === 'update' ? tr('Geometry change') : tr('Polygon'))}<div className={`text-xs font-normal ${muted}`}>{formatUiDate(new Date(item.created_at))}</div></td>
                        <td>{item.layer_name ?? `#${item.layer_id}`}</td>
                        <td>{item.submitted_by ?? '—'}</td>
                        <td><span className={`whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-bold ${STATUS_STYLE[item.status]}`}>{tr({ pending: 'Pending', approved: 'Approved', rejected: 'Rejected' }[item.status])}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {selected && (
                <section className={card}>
                  <div className="space-y-3 p-4">
                    <div>
                      <h2 className="text-lg font-bold">{selected.name || tr('Polygon')}</h2>
                      <p className={`text-xs ${muted}`}>{selected.kind === 'create' ? tr('New polygon') : tr('Change of {0} polygons', [String(selected.payload.changes?.length ?? 0)])} · {selected.layer_name ?? `#${selected.layer_id}`} · {selected.submitted_by ?? '—'}</p>
                    </div>
                    <PerimeterMap geometry={selectedGeometry} height={320} label={tr('Submitted polygon')} />
                    {selected.review_note && <p className="text-sm"><strong>{tr('Note')}:</strong> {selected.review_note}</p>}
                    {selected.reviewed_by && <p className={`text-xs ${muted}`}>{tr('Reviewed by {0}', [selected.reviewed_by])}</p>}
                  </div>
                  {isSuperAdmin && selected.status === 'pending' && (
                    <div className="flex items-center justify-end gap-2 border-t border-slate-500/20 p-4">
                      <button type="button" disabled={busy} onClick={() => void decide(selected, false)} className={`${secondary} text-red-600`}><XCircle size={15} />{tr('Reject')}</button>
                      <button type="button" disabled={busy} onClick={() => void decide(selected, true)} className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-bold text-white hover:bg-emerald-700 disabled:opacity-40"><CheckCircle2 size={15} />{tr('Approve')}</button>
                    </div>
                  )}
                </section>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

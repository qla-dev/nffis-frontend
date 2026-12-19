import { showSuccess } from '../../lib/swal';
import { useCallback, useEffect, useState, type ReactNode } from 'react';
import { CheckCircle2, Download, Droplets, Loader2, MapPinned, ShieldAlert, Truck } from 'lucide-react';
import { createFireResponsePlan, fetchFireResponsePlan, fetchFireResponsePlanVersion, fireResponsePlanPdfUrl, reviewFireResponsePlan, type FireResponsePlan, type FireResponsePlanPayload, type FireResponsePlanVersion } from '../../services/fireMonitoringService';
import { formatUiDateTime, formatUiNumber, hasTranslation, useTr, useUiLanguage } from '../../lib/i18n/uiText';

const statusLabels = { draft: 'Draft', approved: 'Approved', rejected: 'Rejected' } as const;

const planFeedback = {
  draft: 'Plan version {0} saved as a draft. Add a review note, then approve or reject it.',
  approved: 'Plan version {0} approved.',
  rejected: 'Plan version {0} rejected.',
} as const;

export function ResponseReadinessPanel({ eventId, canManage }: { eventId: number; canManage: boolean }) {
  const tr = useTr();
  const language = useUiLanguage();
  const [snapshot, setSnapshot] = useState<FireResponsePlan | null>(null);
  const [versions, setVersions] = useState<FireResponsePlanVersion[]>([]);
  const [opening, setOpening] = useState(false);
  const [historyError, setHistoryError] = useState(false);
  const [preview, setPreview] = useState<FireResponsePlanPayload | null>(null);
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [completed, setCompleted] = useState<Pick<FireResponsePlan, 'status' | 'version'> | null>(null);
  const [stationId, setStationId] = useState<number | undefined>();

  const load = useCallback((signal?: AbortSignal) => fetchFireResponsePlan(eventId, signal).then(response => {
    setVersions(response.versions ?? (response.data ? [response.data] : []));
    setSnapshot(response.data); setPreview(response.preview); setError(''); setStationId(response.data?.plan.selected_station_id);
  }), [eventId]);

  useEffect(() => { const controller = new AbortController(); void load(controller.signal).catch(reason => { if (reason.name !== 'AbortError') setError(reason.message); }); return () => controller.abort(); }, [load]);

  const openVersion = async (planId: number) => {
    setOpening(true); setHistoryError(false);
    try {
      const { data } = await fetchFireResponsePlanVersion(eventId, planId);
      setSnapshot(data);
      setStationId(data.plan.selected_station_id);
      setNote(''); setError(''); setCompleted(null);
    } catch {
      setHistoryError(true);
    } finally {
      setOpening(false);
    }
  };

  const save = async () => {
    setBusy(true); setError(''); setCompleted(null);
    try {
      const response = stationId === undefined ? await createFireResponsePlan(eventId) : await createFireResponsePlan(eventId, stationId);
      setSnapshot(response.data);
      setVersions(previous => [response.data, ...previous.filter(version => version.id !== response.data.id)]);
      setStationId(response.data.plan.selected_station_id);
      setCompleted(response.data);
      void showSuccess(tr('Plan snapshot saved'), tr(planFeedback.draft, [response.data.version]));
    }
    catch (reason) { setError((reason as Error).message); } finally { setBusy(false); }
  };
  const review = async (status: 'approved' | 'rejected') => {
    if (!snapshot || !note.trim()) return;
    setBusy(true); setError(''); setCompleted(null);
    try {
      const response = await reviewFireResponsePlan(eventId, snapshot.id, status, note.trim());
      setSnapshot(response.data);
      setVersions(previous => previous.map(version => version.id === response.data.id ? response.data : version));
      setCompleted(response.data);
      setNote('');
    }
    catch (reason) { setError((reason as Error).message); } finally { setBusy(false); }
  };

  const plan = snapshot?.plan ?? preview;
  if (!plan) return <section className="rounded-xl border border-slate-700/40 p-4">{error ? <span role="alert" className="text-red-500">{tr("Unable to build response-readiness preview: ")}{tr(error)}</span> : <><Loader2 className="mr-2 inline animate-spin" size={16} /> {tr('Building response-readiness preview...')}</>}</section>;
  const isLatest = !snapshot || versions[0]?.id === snapshot.id;
  const previewWater = snapshot && isLatest && !plan.access.nearest_water_source
    ? preview?.access.nearest_water_source
    : null;
  const water = previewWater ?? plan.access.nearest_water_source;
  const waterName = water?.properties?.name ?? water?.properties?.naziv;
  const canSave = canManage && isLatest && snapshot?.status !== 'draft';
  const canReview = canManage && snapshot?.status === 'draft';
  const stations = preview?.ranked_stations ?? plan.ranked_stations;
  const selectedStation = plan.ranked_stations.find(station => station.id === plan.selected_station_id);
  const staging = plan.staging_candidates[0];
  const windDirection = staging?.basis.match(/^Approximately upwind using reported wind-from direction ([-\d.]+)\u00b0\.$/)?.[1];
  const stationOption = (station: typeof stations[number]) => <option key={station.id} value={station.id}>
    {station.name} · {formatUiNumber(station.straight_line_distance_km, 1)} km
  </option>;

  return <section className="rounded-xl border border-blue-500/30 bg-blue-500/5 p-4">
    <div className="flex flex-wrap items-start justify-between gap-2">
      <div><h3 className="flex items-center gap-2 font-bold"><ShieldAlert className="text-blue-500" size={18} /> {tr('Response readiness')}</h3><div className="mt-1 text-[10px] font-bold uppercase tracking-wider text-blue-500">{snapshot ? tr("Version {0} · {1}", [snapshot.version, tr(statusLabels[snapshot.status])]) : tr('Live preview · not saved')}</div></div>
      <time className="text-[10px] text-slate-500">{formatUiDateTime(new Date(plan.generated_at), language)}</time>
    </div>
    {versions.length > 0 && <div className="mt-4 rounded-lg border border-slate-500/25 p-3">
      <label className="block text-sm font-semibold">
        {tr('Saved plan versions')}
        <select value={snapshot?.id ?? ''} disabled={busy || opening}
          onChange={event => void openVersion(Number(event.target.value))}
          className="mt-1 block w-full rounded-lg border border-slate-500/40 bg-white p-2 text-sm text-slate-950 dark:bg-slate-900 dark:text-white">
          {versions.map(version => <option key={version.id} value={version.id}>
            {tr('Version {0}', [version.version])} {'\u00b7'} {tr(statusLabels[version.status])} {'\u00b7'} {formatUiDateTime(new Date(version.created_at), language)}
          </option>)}
        </select>
      </label>
      {opening && <p role="status" className="mt-2 text-xs text-slate-500">{tr('Loading...')}</p>}
      {historyError && <p role="alert" className="mt-2 text-sm text-red-600 dark:text-red-300">{tr('Unable to open the selected plan version.')}</p>}
      {snapshot?.status === 'approved' && <a
        href={fireResponsePlanPdfUrl(eventId, snapshot.id, language)}
        className="mt-3 inline-flex items-center gap-2 rounded-lg border border-blue-500 px-3 py-2 text-sm font-semibold text-blue-600 dark:text-blue-300">
        <Download size={16} aria-hidden="true" /> {tr('Download PDF')}
      </a>}
      {snapshot?.reviewed_at && <dl className="mt-3 space-y-1 text-xs">
        <dt className="font-semibold">{tr('Reviewed at')}</dt>
        <dd>{formatUiDateTime(new Date(snapshot.reviewed_at), language)} {snapshot.reviewed_by_name && <span>({snapshot.reviewed_by_name})</span>}</dd>
        {snapshot.review_note && <><dt className="font-semibold">{tr('Review note')}</dt><dd className="whitespace-pre-wrap break-words">{snapshot.review_note}</dd></>}
      </dl>}
    </div>}
    <p className="mt-3 text-xs leading-5 text-slate-500">{tr(plan.decision_support_notice)}</p>
    <div className="mt-3 grid grid-cols-2 gap-2 text-sm">
      <Fact icon={<MapPinned size={15} />} label={"Mapped road"} value={plan.access.nearest_road?.distance_m != null ? `${Math.round(plan.access.nearest_road.distance_m)} m` : "Unavailable"} />
      <Fact icon={<Droplets size={15} />} label={previewWater ? 'Nearby mapped water (current lookup)' : 'Nearby mapped water'}
        value={water?.distance_m != null ? tr('{0} m straight-line distance', [formatUiNumber(water.distance_m, 0)]) : 'Unavailable'}>
        {water && <>
          {(typeof waterName === 'string' && waterName.trim()) && <div className="font-semibold">{waterName}</div>}
          {water.source && <div>{water.source}</div>}
          <p>{tr('Firefighting access and water availability are unverified.')}</p>
          {previewWater && <p>{tr('Save a new version to include this result in the plan.')}</p>}
        </>}
      </Fact>
    </div>
    <div className="mt-4"><div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">{tr('Ranked stations')}</div>{plan.ranked_stations.length ? <div className="mt-2 space-y-2">{plan.ranked_stations.slice(0, 3).map(station => <div key={station.id} className="rounded-lg bg-slate-500/5 p-3 text-sm"><div className="flex justify-between gap-3"><strong className="flex items-center gap-2"><Truck size={14} />{station.name}</strong><span>{station.straight_line_distance_km.toFixed(1)} km</span></div><div className="mt-1 text-xs text-slate-500">{station.municipality}{tr(" · capacity ")}{station.capacity || tr("unknown")} ({station.capacity_source}) · {station.verification_status}</div></div>)}</div> : <p className="mt-2 text-sm text-slate-500">{tr('No verified station coordinates available.')}</p>}</div>
    {canSave && stations.length > 0 ? <label className="mt-4 block text-sm font-bold">
      {tr('Response station')}
      <select className="mt-1 block w-full rounded-lg border border-slate-500/40 bg-white p-2 text-slate-950 dark:bg-slate-900 dark:text-white" value={stationId ?? ''} disabled={busy || opening} onChange={event => setStationId(event.target.value ? Number(event.target.value) : undefined)}>
        <option value="">{tr('Choose a station')}</option>
        <optgroup label={tr('Nearest stations')}>{stations.slice(0, 3).map(stationOption)}</optgroup>
        {stations.length > 3 && <optgroup label={tr('Other stations')}>{stations.slice(3).map(stationOption)}</optgroup>}
      </select>
    </label> : selectedStation && <Fact icon={<Truck size={15} />} label="Response station" value={selectedStation.name} />}
    {staging && <div className="mt-4 rounded-lg border border-amber-500/20 p-3 text-sm"><strong>{tr('Staging screening point')}</strong><div className="mt-1 text-xs text-slate-500">{windDirection ? tr('Approximately upwind using reported wind-from direction {0}\u00b0.', [windDirection]) : tr(staging.basis)} {tr(staging.limitations)}</div></div>}
    {!!plan.warnings.length && <ul className="mt-4 space-y-1 text-xs text-amber-500">{plan.warnings.map(warning => <li key={warning}>• {tr(warning)}</li>)}</ul>}
    {(canSave || canReview || completed || error) && <div className="mt-4 space-y-3 border-t border-blue-500/20 pt-3" aria-busy={busy}>
      {error && <p role="alert" className="rounded-lg bg-red-500/10 p-3 text-sm text-red-600 dark:text-red-300">
        {hasTranslation(error, language) ? tr(error) : tr('The plan change could not be saved.')}
      </p>}
      {completed && <p role="status" className="flex items-start gap-2 rounded-lg bg-emerald-500/10 p-3 text-sm font-semibold text-emerald-800 dark:text-emerald-200">
        <CheckCircle2 size={16} className="mt-0.5 shrink-0" aria-hidden="true" />
        {tr(planFeedback[completed.status], [completed.version])}
      </p>}
      {canSave && <button type="button" disabled={busy || opening} onClick={() => void save()} className="rounded-lg bg-blue-600 px-3 py-2 text-sm font-bold text-white disabled:opacity-50">
          {busy && <Loader2 size={16} className="mr-2 inline animate-spin" aria-hidden="true" />}
          {busy ? tr('Saving...') : tr('Save new plan snapshot')}
        </button>}
      {canReview && <>
          <textarea value={note} disabled={busy || opening} onChange={event => setNote(event.target.value)} rows={2}
            placeholder={tr('Required review evidence or operational note')} className="w-full rounded-lg border border-slate-600 bg-transparent p-2 text-sm" />
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <button type="button" disabled={busy || opening || !note.trim()} onClick={() => void review('approved')} className="rounded bg-emerald-600 px-3 py-2 text-xs font-bold text-white disabled:opacity-50"><CheckCircle2 className="mr-1 inline" size={14} />{tr('Approve')}</button>
            <button type="button" disabled={busy || opening || !note.trim()} onClick={() => void review('rejected')} className="rounded bg-red-600 px-3 py-2 text-xs font-bold text-white disabled:opacity-50">{tr('Reject')}</button>
            {busy && <span role="status" className="text-xs text-slate-500">{tr('Saving...')}</span>}
          </div>
        </>}
    </div>}
  </section>;
}

function Fact({ icon, label, value, children }: { icon: ReactNode; label: string; value: string; children?: ReactNode }) {
  const tr = useTr();
  return <div className="rounded-lg bg-slate-500/5 p-3"><div className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-slate-500">{icon}{tr(label)}</div><div className="mt-1 font-semibold">{tr(value)}</div>{children && <div className="mt-1 space-y-1 text-xs text-slate-500">{children}</div>}</div>;
}

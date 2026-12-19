import { formatUiDateTime, formatUiNumber } from '../../lib/i18n/uiText';
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { AlertTriangle, CheckCircle2, Loader2, Trees, UserCheck, X } from 'lucide-react';
import { createFirePerimeter, fetchBurnSeverity, fetchFireDetails, fetchFireImpacts, fetchFirePerimeters, fetchFireRecovery, fetchFireScenarios, requestBurnSeverity, reviewBurnSeverity, reviewFirePerimeter, runFireScenario, updateFireIncidentCase, createFireResponsePlan, fetchFireResponsePlan, type FireResponsePlanPayload, type BurnSeverityAssessment, type FireEventDetails, type FirePerimeter, type FirePriority, type FireScenarioRun, type FireWorkflowStatus } from '../../services/fireMonitoringService';
import { API_BASE_URL } from '../../services/api';
import { ResponseReadinessPanel } from './ResponseReadinessPanel';
import { ScrollTabs } from '../ui/ScrollTabs';
import { parsePerimeterGeometry } from '../../lib/fire/perimeterGeometry';
import {tr, useTr } from '../../lib/i18n/uiText';

type RankedStation = FireResponsePlanPayload['ranked_stations'][number];

const NEXT: Record<FireWorkflowStatus, FireWorkflowStatus[]> = {
  new: ['acknowledged', 'false_positive'], acknowledged: ['verified', 'false_positive'],
  verified: ['assigned', 'contained', 'false_positive'], assigned: ['contained', 'false_positive'],
  contained: ['closed', 'assigned'], closed: ['assigned'], false_positive: ['new'],
};

export function FireEventDetailDrawer({ eventId, canManage, canViewIntelligence, canRunIntelligence, canReviewIntelligence, isDarkMode, onClose, onUpdated }: { eventId: number; canManage: boolean; canViewIntelligence: boolean; canRunIntelligence: boolean; canReviewIntelligence: boolean; isDarkMode: boolean; onClose: () => void; onUpdated: () => void }) {
  const tr = useTr();
  const [event, setEvent] = useState<FireEventDetails | null>(null);
  const [status, setStatus] = useState<FireWorkflowStatus>('new');
  const [priority, setPriority] = useState<FirePriority>('normal');
  const [note, setNote] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [tab, setTab] = useState<'operations' | 'workflow' | 'intelligence' | 'readiness' | 'observations'>('operations');
  const [stations, setStations] = useState<RankedStation[]>([]);
  const [savedStationId, setSavedStationId] = useState<number | undefined>();
  const [stationId, setStationId] = useState<number | undefined>();
  const tabs = [
    { key: 'operations', label: tr('Operations') },
    { key: 'workflow', label: tr('Response workflow') },
    ...(canViewIntelligence ? [{ key: 'intelligence', label: tr('Fire Intelligence') } as const] : []),
    { key: 'readiness', label: tr('Response readiness') },
    { key: 'observations', label: tr('Observations') },
  ] as const;
  const activeTab = tab === 'intelligence' && !canViewIntelligence ? 'operations' : tab;

  const load = () => {
    const controller = new AbortController();
    fetchFireDetails(eventId, controller.signal).then(({ data }) => {
      setEvent(data); setStatus(data.incident_case?.workflow_status || 'new'); setPriority(data.incident_case?.priority || 'normal'); setError('');
    }).catch(reason => { if (reason.name !== 'AbortError') setError(reason.message); });
    return () => controller.abort();
  };
  useEffect(load, [eventId]);
  const options = useMemo(() => [status, ...NEXT[status]], [status]);
  useEffect(() => {
    if (activeTab !== 'workflow') return;
    // Ranked stations for the workflow tab; the three nearest are always listed first.
    const controller = new AbortController();
    fetchFireResponsePlan(eventId, controller.signal).then(response => {
      const plan = response.data?.plan ?? response.preview;
      setStations(response.preview?.ranked_stations ?? plan.ranked_stations);
      setSavedStationId(response.data?.plan.selected_station_id);
      setStationId(response.data?.plan.selected_station_id);
    }).catch(() => setStations([]));
    return () => controller.abort();
  }, [eventId, activeTab]);

  const save = async (assignToMe = false) => {
    setSaving(true); setError('');
    try {
      await updateFireIncidentCase(eventId, { workflow_status: status, priority, note: note.trim() || undefined, assign_to_me: assignToMe || undefined });
      // The chosen station is kept in the response plan snapshot, like on the readiness tab.
      if (stationId !== undefined && stationId !== savedStationId) {
        await createFireResponsePlan(eventId, stationId);
        setSavedStationId(stationId);
      }
      setNote(''); load(); onUpdated();
    } catch (reason) { setError((reason as Error).message); } finally { setSaving(false); }
  };

  const stationOption = (station: RankedStation) => <option className="bg-slate-900" key={station.id} value={station.id}>{station.name} · {formatUiNumber(station.straight_line_distance_km, 1)} km</option>;

  const panel = isDarkMode ? 'border-slate-700 bg-slate-900 text-slate-100' : 'border-slate-200 bg-white text-slate-900';
  return createPortal(<div className="fixed inset-0 z-[6000] flex justify-end bg-slate-950/55" onMouseDown={e => { if (e.target === e.currentTarget) onClose(); }}>
    <aside className={`h-full w-full max-w-xl overflow-y-auto border-l shadow-2xl ${panel}`} aria-label={tr('Fire incident details')}>
      <header className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-700/40 bg-inherit p-5">
        <div><div className="text-xs font-bold uppercase tracking-widest text-orange-500">{tr('Operational case')}</div><h2 className="mt-1 text-xl font-black">{event?.external_id || tr('Loading event...')}</h2></div>
        <button type="button" onClick={onClose} className="rounded-lg p-2 hover:bg-slate-500/10" aria-label={tr('Close')}><X /></button>
      </header>
      {error && <div className="m-5 rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-500">{tr(error)}</div>}
      {!event ? <div className="flex p-8 text-slate-500"><Loader2 className="mr-2 animate-spin" /> {tr('Loading...')}</div> : <div className="space-y-6 p-5">
        <ScrollTabs tabs={tabs.map(({ key, label }) => ({ id: key, label }))} active={activeTab} onChange={id => setTab(id as typeof tab)} label={tr('Fire incident details')} className="" />
        {activeTab === 'operations' && <>
        <section className="grid grid-cols-2 gap-3 text-sm">
          <Info label={"Location"} value={[event.municipality, event.canton, event.entity].filter(Boolean).join(', ') || "Unresolved"} />
          <Info label={"Coordinates"} value={`${event.latitude.toFixed(5)}, ${event.longitude.toFixed(5)}`} />
          <Info label={"Confidence"} value={event.confidence_level.replaceAll('_', ' ')} />
          <Info label={"Peak / latest FRP"} value={`${event.peak_frp ?? '-'} / ${event.latest_frp ?? '-'} MW`} />
          <Info label={"Nearest road"} value={event.nearest_road?.distance_m != null ? `${Math.round(event.nearest_road.distance_m)} m` : "Unavailable"} />
          <Info label="Nearby mapped water" value={event.nearest_water_source?.distance_m != null
            ? tr('{0} m straight-line distance', [formatUiNumber(event.nearest_water_source.distance_m, 0)]) : 'Unavailable'}>
            {event.nearest_water_source?.distance_m != null && <>
              {typeof event.nearest_water_source.properties?.name === 'string' && <div>{event.nearest_water_source.properties.name}</div>}
              {event.nearest_water_source.source && <div>{event.nearest_water_source.source}</div>}
              <div>{tr('Firefighting access and water availability are unverified.')}</div>
            </>}
          </Info>
          <Info label={"Forest / protected area"} value={[event.forest_type, event.protected_area].filter(Boolean).join(' / ') || "Unavailable"} />
          <Info label={"Sources"} value={(event.sources || []).join(', ') || "Unknown"} />
        </section>

        <InitialExposure exposure={event.initial_exposure} />



        <Timeline title={tr('Operational audit')} items={(event.incident_case?.actions || []).map(action => ({ id: `case-${action.id}`, title: `${action.user_name || "System"}: ${(action.to_status || action.action).replaceAll('_', ' ')}`, detail: action.note, at: action.created_at }))} />
        <Timeline title={tr('Satellite lifecycle')} items={(event.transitions || []).map((item, index) => ({ id: `transition-${index}`, title: String(item.kind || "transition").replaceAll('_', ' '), detail: String(item.detail || ''), at: String(item.occurred_at || '') }))} />
        <Timeline title={tr("Linked field reports ({0})", [event.reports?.length || 0])} items={(event.reports || []).map((item, index) => ({ id: `report-${String(item.id || index)}`, title: `${String(item.locality || "Field report")} · ${String((item.user as { name?: string } | undefined)?.name || "Reporter")}`, detail: String(item.description || ''), at: String(item.reported_at || item.created_at || '') }))} />
        </>}
        {activeTab === 'workflow' && <>
        <section className="rounded-xl border border-slate-700/40 p-4">
          <h3 className="mb-4 flex items-center gap-2 font-bold"><UserCheck size={18} /> {tr('Response workflow')}</h3>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="text-xs font-bold text-slate-500">{tr('Status')}<select disabled={!canManage || saving} value={status} onChange={e => setStatus(e.target.value as FireWorkflowStatus)} className="mt-1 w-full rounded-lg border border-slate-600 bg-transparent p-2 text-sm text-inherit">{options.map(value => <option className="bg-slate-900" key={value} value={value}>{value.replaceAll('_', ' ')}</option>)}</select></label>
            <label className="text-xs font-bold text-slate-500">{tr('Priority')}<select disabled={!canManage || saving} value={priority} onChange={e => setPriority(e.target.value as FirePriority)} className="mt-1 w-full rounded-lg border border-slate-600 bg-transparent p-2 text-sm text-inherit">{['low', 'normal', 'high', 'critical'].map(value => <option className="bg-slate-900" key={value}>{value}</option>)}</select></label>
          </div>
          <label className="mt-3 block text-xs font-bold text-slate-500">{tr('Responding station')}
            <select disabled={!canManage || saving || stations.length === 0} value={stationId ?? ''} onChange={e => setStationId(e.target.value ? Number(e.target.value) : undefined)} className="mt-1 w-full rounded-lg border border-slate-600 bg-transparent p-2 text-sm text-inherit">
              <option className="bg-slate-900" value="">{stations.length ? tr('Choose a station') : tr('Loading...')}</option>
              <optgroup className="bg-slate-900" label={tr('Nearest stations')}>{stations.slice(0, 3).map(stationOption)}</optgroup>
              {stations.length > 3 && <optgroup className="bg-slate-900" label={tr('Other stations')}>{stations.slice(3).map(stationOption)}</optgroup>}
            </select>
          </label>
          <label className="mt-3 block text-xs font-bold text-slate-500">{tr('Operational note')}<textarea disabled={!canManage || saving} value={note} onChange={e => setNote(e.target.value)} rows={3} className="mt-1 w-full rounded-lg border border-slate-600 bg-transparent p-2 text-sm text-inherit" placeholder={tr('Verification, resources, access or command note')} /></label>
          {canManage && <div className="mt-3 flex flex-wrap gap-2"><button type="button" disabled={saving} onClick={() => void save(false)} className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-bold text-white disabled:opacity-50"><CheckCircle2 className="mr-1 inline" size={16} />{tr('Save update')}</button><button type="button" disabled={saving} onClick={() => void save(true)} className="rounded-lg border border-blue-500 px-4 py-2 text-sm font-bold text-blue-500">{tr('Assign to me')}</button></div>}
          <div className="mt-3 text-xs text-slate-500">{tr("Assigned to: ")}{event.incident_case?.assigned_user_name || tr('Unassigned')}</div>
        </section>
        </>}
        {activeTab === 'intelligence' && <FireIntelligenceTab event={event} canRun={canRunIntelligence} canReview={canReviewIntelligence} reload={load} />}
        {activeTab === 'readiness' && <ResponseReadinessPanel key={event.id} eventId={event.id} canManage={canManage} />}
        {activeTab === 'observations' && <section aria-label={tr('Observations')}>
          {event.observations.length === 0 ? <p className="text-sm text-slate-500">{tr('No observations are available for this incident.')}</p> :
            <ul className="divide-y divide-slate-500/20 rounded-xl border border-slate-500/20">
              {event.observations.map((item, index) => <li key={String(item.id || index)} className="flex flex-wrap justify-between gap-2 p-3 text-sm">
                <span>{[item.source, item.sensor].filter(Boolean).join(' · ')}</span>
                <span>{item.detected_at ? formatUiDateTime(new Date(String(item.detected_at))) : '—'} · {item.frp == null ? '—' : formatUiNumber(Number(item.frp))} MW</span>
              </li>)}
            </ul>}
        </section>}
      </div>}
    </aside>
  </div>, document.body);
}

function Info({ label, value, children }: { label: string; value: string; children?: ReactNode }) {
  const tr = useTr(); return <div className="rounded-lg bg-slate-500/5 p-3"><div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">{tr(label)}</div><div className="mt-1 break-words font-semibold">{tr(value)}</div>{children && <div className="mt-1 space-y-1 text-xs text-slate-500">{children}</div>}</div>; }
function InitialExposure({ exposure }: { exposure: FireEventDetails['initial_exposure'] }) {
  const tr = useTr();
  if (!exposure) return <section className="rounded-xl border border-slate-700/40 p-4"><h3 className="flex items-center gap-2 font-bold"><Trees size={18} /> {tr('Potential exposure')}</h3><p className="mt-2 text-sm text-slate-500">{tr('Assessment pending. Run the fire GIS enrichment backfill for older events.')}</p></section>;
  const radius = `${(exposure.radius_m / 1000).toFixed(1)} km`;
  const buildings = exposure.mapped_buildings;
  return <section className="rounded-xl border border-amber-500/30 bg-amber-500/5 p-4">
    <div className="flex flex-wrap items-start justify-between gap-2"><div><h3 className="flex items-center gap-2 font-bold"><AlertTriangle className="text-amber-500" size={18} /> {tr('Potential exposure')}</h3><div className="mt-1 text-[10px] font-bold uppercase tracking-wider text-amber-500">{tr("Preliminary ")}{radius}{tr(" screening radius")}</div></div><time className="text-[10px] text-slate-500">{formatUiDateTime(new Date(exposure.calculated_at))}</time></div>
    <p className="mt-3 text-sm font-semibold leading-6">{exposure.summary}</p>
    <div className="mt-3 grid grid-cols-2 gap-2 text-sm">
      <ExposureFact label={"Land cover"} value={exposure.land_cover?.label || "Unavailable"} color={exposure.land_cover?.color} />
      <ExposureFact label={"Forest composition"} value={exposure.forest_composition?.label || "Unavailable"} />
      <ExposureFact label={`Mapped buildings ≤ ${radius}`} value={buildings ? `${buildings.count_capped ? "At least " : ''}${buildings.count}` : "Unavailable"} />
      <ExposureFact label={"Protected areas"} value={String(exposure.protected_areas?.length || 0)} />
    </div>
    {!!exposure.potentially_exposed?.length && <div className="mt-4"><div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">{tr('Potentially exposed')}</div><ul className="mt-2 space-y-1.5 text-sm">{exposure.potentially_exposed.map((item, index) => <li key={`${item.kind}-${index}`} className="flex gap-2"><span className="text-amber-500">•</span><span>{item.label}</span></li>)}</ul></div>}
    {!!exposure.warnings?.length && <div className="mt-4 space-y-1 border-t border-amber-500/20 pt-3 text-[11px] leading-5 text-slate-500">{exposure.warnings.map(warning => <p key={warning}>{warning}</p>)}</div>}
  </section>;
}
function ExposureFact({ label, value, color }: { label: string; value: string; color?: string }) {
  const tr = useTr(); return <div className="rounded-lg bg-slate-500/5 p-3"><div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">{tr(label)}</div><div className="mt-1 flex items-center gap-2 font-semibold">{color && <span className="h-3 w-3 shrink-0 rounded-sm border border-white/20" style={{ backgroundColor: color }} />}{value}</div></div>; }
function Timeline({ title, items }: { title: string; items: Array<{ id: string; title: string; detail?: string | null; at: string }> }) {
  const tr = useTr(); return <section><h3 className="mb-2 font-bold">{title}</h3><div className="space-y-2">{items.length ? items.map(item => <div key={item.id} className="border-l-2 border-blue-500 pl-3 text-sm"><div className="font-semibold capitalize">{item.title}</div>{item.detail && <div className="text-slate-500">{item.detail}</div>}<time className="text-xs text-slate-500">{item.at ? formatUiDateTime(new Date(item.at)) : ''}</time></div>) : <div className="text-sm text-slate-500">{tr('No activity recorded.')}</div>}</div></section>; }

function FireIntelligenceTab({ event, canRun, canReview, reload }: { event: FireEventDetails; canRun: boolean; canReview: boolean; reload: () => () => void }) {
  const tr = useTr();
  const [geometry, setGeometry] = useState(''); const [busy, setBusy] = useState(false); const [message, setMessage] = useState(''); const [pre, setPre] = useState<File>(); const [post, setPost] = useState<File>(); const [impacts, setImpacts] = useState<Array<Record<string, unknown>>>([]); const [recovery, setRecovery] = useState<Array<Record<string, unknown>>>([]); const [perimeters, setPerimeters] = useState<FirePerimeter[]>([]); const [assessments, setAssessments] = useState<BurnSeverityAssessment[]>([]); const [scenarios, setScenarios] = useState<FireScenarioRun[]>([]);
  const nationalBoundsFallback = event.longitude >= 15.70 && event.longitude <= 19.70 && event.latitude >= 42.50 && event.latitude <= 45.35;
  const inBih = event.fire_intelligence?.eligible ?? nationalBoundsFallback;
  const refreshIntelligence = async (signal?: AbortSignal) => { const [i, r, p, a, s] = await Promise.all([fetchFireImpacts(event.id, signal), fetchFireRecovery(event.id, signal), fetchFirePerimeters(event.id, signal), fetchBurnSeverity(event.id, signal), fetchFireScenarios(event.id, signal)]); setImpacts(i.data); setRecovery(r.data); setPerimeters(p.data); setAssessments(a.data); setScenarios(s.data); };
  useEffect(() => { if (!inBih) return; const c = new AbortController(); void refreshIntelligence(c.signal).catch(() => {}); return () => c.abort(); }, [event.id, inBih]);
  // The result is rendered below every action, so bring it into view or a failed click looks like nothing happened.
  const messageRef = useRef<HTMLDivElement>(null);
  useEffect(() => { if (message) messageRef.current?.scrollIntoView?.({ block: 'nearest', behavior: 'smooth' }); }, [message]);
  if (!inBih) return <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-sm text-amber-500">{event.fire_intelligence?.reason || tr('Fire Intelligence is available only within Bosnia and Herzegovina.')}</div>;
  const run = async (action: () => Promise<unknown>, ok: string) => { setBusy(true); setMessage(''); try { await action(); setMessage(ok); reload(); await refreshIntelligence(); } catch (reason) { setMessage((reason as Error).message); } finally { setBusy(false); } };
  return <div className="space-y-5">
    <div className="rounded-xl border border-orange-500/30 bg-orange-500/10 p-3 text-sm"><strong>{tr('Advisory intelligence.')}</strong> {tr('These products never change incident status, dispatch resources, or issue public warnings.')}</div>
    <section><h3 className="mb-2 font-bold">{tr('Pyretechnics spread scenarios')}</h3><p className="mb-3 text-xs text-slate-500">{tr("The test run uses the actual Pyretechnics engine with the national BiH fuel COG, DEM-derived slope/aspect and the nearest current forecast. Institutional approval may be bypassed only in labelled test mode.")}</p>{scenarios.length ? <div className="space-y-2">{scenarios.map(scenario => <div key={scenario.id} className="rounded-lg border border-slate-500/30 p-3 text-sm"><div className="flex justify-between gap-2"><strong>{tr("Scenario ")}{scenario.id}{tr(" · Pyretechnics")}</strong><span>{scenario.status.replaceAll('_', ' ')}</span></div><div className="mt-1 text-xs text-slate-500">{scenario.settings.test_mode ? tr("TEST / NON-OPERATIONAL") : tr("ADVISORY")}{tr(" · up to ")}{scenario.settings.duration_hours || 12}{tr(" hours")}</div>{scenario.outputs?.metrics?.horizon_area_ha && <div className="mt-2 grid grid-cols-4 gap-1 text-center text-xs">{Object.entries(scenario.outputs.metrics.horizon_area_ha).map(([hour, area]) => <div key={hour} className="rounded bg-slate-500/10 p-2"><strong>{hour} h</strong><div>{Number(area).toFixed(1)} ha</div></div>)}</div>}{scenario.outputs?.warnings?.map(warning => <div key={warning} className="mt-1 text-xs text-amber-500">{warning}</div>)}{scenario.artifact_urls && <div className="mt-2 flex gap-3 text-xs"><a className="font-bold text-blue-500 hover:underline" href={`${API_BASE_URL}/fires/${event.id}/scenarios/${scenario.id}/artifact/arrival`}>{tr('Arrival-time COG')}</a><a className="font-bold text-blue-500 hover:underline" href={`${API_BASE_URL}/fires/${event.id}/scenarios/${scenario.id}/artifact/perimeters`}>{tr('Perimeters GeoJSON')}</a></div>}</div>)}</div> : <p className="text-sm text-slate-500">{tr('No Pyretechnics scenarios yet.')}</p>}{canRun && <button disabled={busy} onClick={() => void run(() => runFireScenario(event.id, true), 'Pyretechnics test scenario queued. Refresh after the intelligence worker completes.')} className="mt-3 rounded-lg bg-orange-600 px-3 py-2 text-sm font-bold text-white disabled:opacity-50">{tr('Run Pyretechnics test scenario')}</button>}</section>
    <section><h3 className="mb-2 font-bold">{tr('Verified perimeter and version history')}</h3>{perimeters.length ? <div className="space-y-2">{perimeters.map(p => <div key={p.id} className="rounded-lg border border-slate-500/30 p-3 text-sm"><div className="flex justify-between"><strong>{tr("Version ")}{p.version} · {p.source}</strong><span>{p.status.replaceAll('_', ' ')}</span></div><div className="text-xs text-slate-500">{tr("Observed ")}{formatUiDateTime(new Date(p.observed_at))}</div>{canReview && p.status === 'review_required' && <div className="mt-2 flex gap-2"><button disabled={busy} onClick={() => void run(() => reviewFirePerimeter(event.id, p.id, 'approved', 'Reviewed in event intelligence workflow.'), tr('Perimeter approved.'))} className="rounded bg-emerald-600 px-2 py-1 text-xs font-bold text-white">{tr('Approve')}</button><button disabled={busy} onClick={() => void run(() => reviewFirePerimeter(event.id, p.id, 'rejected', 'Rejected in event intelligence workflow.'), tr('Perimeter rejected.'))} className="rounded bg-red-600 px-2 py-1 text-xs font-bold text-white">{tr('Reject')}</button></div>}</div>)}</div> : <p className="text-sm text-slate-500">{tr('No perimeter versions.')}</p>}
      {canRun && <div className="mt-3"><textarea value={geometry} onChange={e => setGeometry(e.target.value)} rows={4} className="w-full rounded-lg border border-slate-600 bg-transparent p-2 font-mono text-xs" placeholder={tr('Paste GeoJSON Polygon or MultiPolygon')}/><button disabled={busy || !geometry.trim()} onClick={() => void run(async () => { const parsed = parsePerimeterGeometry(geometry); await createFirePerimeter(event.id, { geometry: parsed, source: 'operator', observed_at: new Date().toISOString() }); }, tr('Perimeter saved for review.'))} className="mt-2 rounded-lg bg-blue-600 px-3 py-2 text-sm font-bold text-white disabled:opacity-50">{tr('Add perimeter version')}</button></div>}
    </section>
    <section><h3 className="mb-2 font-bold">{tr('Sentinel-2 burn severity')}</h3>{assessments.length === 0 && <p className="text-sm text-slate-500">{tr('No assessments.')}</p>}{assessments.map(a => <div key={a.id} className="mb-2 rounded-lg border border-slate-500/30 p-3 text-sm"><strong>{tr("Assessment ")}{a.id}</strong> · {a.status.replaceAll('_', ' ')}<div className="text-xs text-slate-500">{tr("Usable imagery: ")}{a.quality_metrics?.usable_coverage == null ? tr("pending") : `${(a.quality_metrics.usable_coverage * 100).toFixed(0)}%`}</div>{a.warnings?.map(w => <div key={w} className="mt-1 text-xs text-amber-500">{w}</div>)}{canReview && a.status === 'review_required' && <div className="mt-2 flex gap-2"><button disabled={busy} onClick={() => void run(() => reviewBurnSeverity(event.id, a.id, 'approved', 'Reviewed against imagery QA.'), tr('Assessment approved.'))} className="rounded bg-emerald-600 px-2 py-1 text-xs font-bold text-white">{tr('Approve')}</button><button disabled={busy} onClick={() => void run(() => reviewBurnSeverity(event.id, a.id, 'rejected', 'Imagery QA rejected.'), tr('Assessment rejected.'))} className="rounded bg-red-600 px-2 py-1 text-xs font-bold text-white">{tr('Reject')}</button></div>}</div>)}
      {canRun && <div className="grid gap-2 rounded-lg bg-slate-500/5 p-3"><div className="text-xs text-slate-500">{tr("Optional approved multi-band GeoTIFF fallback. Otherwise the configured Copernicus STAC acquisition is used.")}</div><input type="file" accept=".tif,.tiff" onChange={e => setPre(e.target.files?.[0])}/><input type="file" accept=".tif,.tiff" onChange={e => setPost(e.target.files?.[0])}/><button disabled={busy || !perimeters.some(p => p.status === 'approved')} onClick={() => void run(() => requestBurnSeverity(event.id, pre, post), tr('Severity assessment queued.'))} className="rounded-lg bg-orange-600 px-3 py-2 text-sm font-bold text-white disabled:opacity-50">{tr('Run severity assessment')}</button></div>}
    </section>
    <section className="grid grid-cols-2 gap-3 text-sm"><Info label={"Impact records"} value={String(impacts.length)}/><Info label={"Recovery observations"} value={String(recovery.length)}/></section>
    {message && <div ref={messageRef} role="status" className="rounded-lg bg-slate-500/10 p-3 text-sm">{message}</div>}
  </div>;
}

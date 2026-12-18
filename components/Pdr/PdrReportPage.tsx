import { PdrLoader } from './PdrLoader';
import { LocalizedDateInput } from '../LocalizedDateInput';
import { formatUiDateTime } from '../../lib/i18n/uiText';
import {tr, useTr } from '../../lib/i18n/uiText';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AlertTriangle, ArrowLeft, CheckCircle2, Download, FileUp, Loader2, PenLine, Send, Undo2, XCircle } from 'lucide-react';
import { Language } from '../../types';
import {
  calculatePdrReport, createPdrReport, getPdrMetadataSuggestions, getPdrReport, pdrExportUrl, previewPerimeter, reviewPdrReport, savePerimeter, submitPdrReport, updatePdrReport,
  type PdrJurisdiction, type PdrMetadata, type PdrMetadataSuggestions, type PdrPermissions, type PdrReport, type PerimeterPreview,
} from '../../services/pdrService';
import { formatNumber, pdrText } from '../../lib/pdr/i18n';
import { PerimeterMap, drawingToGeometry } from './PerimeterMap';
import { PdrResultsView } from './PdrResultsView';
import { WarningList } from '../ui/WarningList';
import { showError, showWarning } from '../../lib/swal';
import { checkPerimeterFile, insideBih, PerimeterFileError, type PerimeterFileProblem } from '../../lib/pdr/perimeterFile';
import { StatusBadge } from './PdrReportList';
import { navigatePdr } from './pdrRoute';
import { AuthenticatedExport } from './AuthenticatedExport';

interface Props { reportId: number | 'new'; step?: number; language: Language; isDarkMode: boolean }

const METADATA_GROUPS: { key: 'timing' | 'response' | 'casualties' | 'contact'; fields: { name: keyof PdrMetadata; type: 'datetime-local' | 'text' | 'number' | 'textarea' }[] }[] = [
  { key: 'timing', fields: [{ name: 'started_at', type: 'datetime-local' }, { name: 'detected_at', type: 'datetime-local' }, { name: 'contained_at', type: 'datetime-local' }, { name: 'municipality', type: 'text' }, { name: 'canton', type: 'text' }, { name: 'locality', type: 'text' }, { name: 'cause', type: 'text' }, { name: 'description', type: 'textarea' }] },
  { key: 'response', fields: [{ name: 'personnel_deployed', type: 'number' }, { name: 'vehicles_deployed', type: 'number' }, { name: 'aerial_assets', type: 'number' }, { name: 'intervention', type: 'textarea' }] },
  { key: 'casualties', fields: [{ name: 'fatalities', type: 'number' }, { name: 'injured', type: 'number' }, { name: 'evacuated', type: 'number' }, { name: 'dangerous_substances', type: 'text' }, { name: 'assistance_required', type: 'textarea' }] },
  { key: 'contact', fields: [{ name: 'contact_name', type: 'text' }, { name: 'contact_phone', type: 'text' }] },
];

/** PDR wizard (FC_PDR01) for editable reports and the verification view (FC_PDR07) otherwise. */
export function PdrReportPage({ reportId, step, language, isDarkMode }: Props) {
  const t = pdrText(language);
  const [report, setReport] = useState<PdrReport | null>(null);
  const [permissions, setPermissions] = useState<PdrPermissions | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const panel = isDarkMode ? 'border-slate-800 bg-slate-900' : 'border-slate-200 bg-white';

  const load = useCallback(async (signal?: AbortSignal) => {
    if (reportId === 'new') return;
    const response = await getPdrReport(reportId, signal);
    setReport(response.data);
    setPermissions(response.permissions);
  }, [reportId]);

  useEffect(() => {
    const controller = new AbortController();
    setError('');
    void load(controller.signal).catch(reason => { if (reason.name !== 'AbortError') setError(reason.message); });
    return () => controller.abort();
  }, [load]);

  const run = async (action: () => Promise<unknown>) => {
    setBusy(true); setError('');
    try { await action(); } catch (reason) { setError(errorText(reason)); } finally { setBusy(false); }
  };

  // Step 5 always needs a calculation, so opening it on an uncalculated report runs it
  // once per perimeter version; the button stays for retries and recalculation.
  const autoCalculated = useRef<string | null>(null);
  useEffect(() => {
    if (!report || !permissions?.update || !permissions.calculate || busy) return;
    if (report.calculated_at || !report.perimeter_geometry || (step ?? 0) < 5) return;
    const key = `${report.id}:${report.perimeter_version}`;
    if (autoCalculated.current === key) return;
    autoCalculated.current = key;
    void run(async () => { await calculatePdrReport(report.id); await load(); });
  }, [report, permissions, step, busy, load]);

  if (reportId === 'new') {
    return <Shell t={t} wizard><Stepper t={t} active={1} reachable={1} reportId={null} isDarkMode={isDarkMode} /><IncidentStep language={language} t={t} panel={panel} busy={busy} error={error} onSave={(title, jurisdiction) => run(async () => { const created = await createPdrReport({ title, jurisdiction }); navigatePdr(`/pdr/${created.data.id}/step/2`); })} /></Shell>;
  }
  if (!report || !permissions) return <Shell t={t} header={<span />}>{error ? <ErrorBox message={error} /> : <PdrLoader />}</Shell>;

  if (!permissions.update) {
    return (
      <Shell t={t} header={<ReportHeader report={report} t={t} language={language} />}>
        {error && <ErrorBox message={error} />}
        <div className="grid gap-5 lg:grid-cols-[1fr_340px]">
          <div className="space-y-5">
            {report.perimeter_geometry && <PerimeterMap geometry={report.perimeter_geometry} label={t.mapPerimeter} />}
            <MetadataSummary report={report} t={t} panel={panel} />
            {report.results ? <PdrResultsView results={report.results} language={language} isDarkMode={isDarkMode} /> : <p className="text-sm text-slate-500">{t.notCalculated}</p>}
          </div>
          <ReviewPanel report={report} permissions={permissions} t={t} panel={panel} busy={busy} onReview={(status, note) => run(async () => { await reviewPdrReport(report.id, status, note); await load(); })} />
        </div>
      </Shell>
    );
  }

  const reachable = report.calculated_at ? 6 : report.perimeter_geometry ? 5 : 2;
  // Land cover came from a local substitute because CLC 2018 had no data for this perimeter.
  const clcMissing = !!report.results && report.results.land_cover?.classification !== undefined && report.results.land_cover?.classification !== 'clc_2018';
  const active = Math.min(step || (report.calculated_at ? 6 : report.perimeter_geometry ? 3 : 2), reachable);

  return (
    <Shell t={t} wizard header={<ReportHeader report={report} t={t} language={language} />}>
      <Stepper t={t} active={active} reachable={reachable} reportId={report.id} isDarkMode={isDarkMode} />
      {error && <ErrorBox message={error} />}
      {report.status === 'rejected' && report.review_note && <div className="mb-4 rounded-xl border border-red-500/40 bg-red-500/10 p-3 text-sm"><strong>{t.status.rejected}</strong> · {report.reviewer_name}: {report.review_note}</div>}

      {active === 1 && <IncidentStep language={language} t={t} panel={panel} busy={busy} error="" initialTitle={report.title} initialJurisdiction={report.jurisdiction} onSave={(title, jurisdiction) => run(async () => { await updatePdrReport(report.id, { title, jurisdiction }); await load(); navigatePdr(`/pdr/${report.id}/step/2`); })} />}
      {active === 2 && <PerimeterStep t={t} panel={panel} report={report} language={language} onSaved={async () => { await load(); navigatePdr(`/pdr/${report.id}/step/3`); }} />}
      {active === 3 && <MetadataStep t={t} panel={panel} busy={busy} report={report} onSave={(metadata) => run(async () => { await updatePdrReport(report.id, { metadata }); await load(); navigatePdr(`/pdr/${report.id}/step/4`); })} />}
      {active === 4 && (
        <div className={`flex min-h-0 flex-1 flex-col rounded-xl border ${panel}`}>
          <div className="min-h-0 flex-1 space-y-4 overflow-y-auto p-4">
          <PerimeterMap geometry={report.perimeter_geometry} label={t.mapPerimeter} />
          <div className="flex flex-wrap items-center gap-4 text-sm">
            <span className="flex items-center gap-1 font-bold text-emerald-600"><CheckCircle2 size={16} />{t.validationOk}</span>
            <span>{t.area}: <strong>{formatNumber(report.perimeter_area_ha, 2, language)} ha</strong></span>
            <span>{report.perimeter_vertex_count} {t.vertices}</span>
            <span className="text-slate-500">{report.perimeter_source}{report.perimeter_file_name ? ` · ${report.perimeter_file_name}` : ''} · v{report.perimeter_version}</span>
          </div>
          {!!report.perimeter_warnings?.length && <Warnings t={t} warnings={report.perimeter_warnings} />}
          </div>
          <StepFooter onBack={() => navigatePdr(`/pdr/${report.id}/step/3`)}>
            <button type="button" onClick={() => navigatePdr(`/pdr/${report.id}/step/5`)} className={PRIMARY}>{t.next}</button>
          </StepFooter>
        </div>
      )}
      {active === 5 && (
        <div className="flex min-h-0 flex-1 flex-col">
          <div className="min-h-0 flex-1 overflow-y-auto">{report.results
            ? <PdrResultsView results={report.results} language={language} isDarkMode={isDarkMode} />
            : busy ? <PdrLoader /> : <p className="text-sm text-slate-500">{t.notCalculated}</p>}
          </div>
          <StepFooter boxed={panel} onBack={() => navigatePdr(`/pdr/${report.id}/step/4`)}>
            {clcMissing && <button type="button" disabled={busy} onClick={() => run(async () => { await calculatePdrReport(report.id, { landCover: 'clc' }); await load(); })} className={SECONDARY}>{tr('Try again with CLC')}</button>}
            <button type="button" disabled={busy} onClick={() => run(async () => { await calculatePdrReport(report.id); await load(); })} className="inline-flex items-center gap-2 rounded-lg bg-orange-600 px-4 py-2 text-sm font-bold text-white disabled:opacity-60">
              {busy ? <Loader2 size={16} className="animate-spin" /> : null}{busy ? t.calculating : report.calculated_at ? t.recalculate : t.calculate}
            </button>
            {report.calculated_at && <button type="button" onClick={() => navigatePdr(`/pdr/${report.id}/step/6`)} className={PRIMARY}>{t.next}</button>}
          </StepFooter>
        </div>
      )}
      {active === 6 && report.results && (
        <div className="flex min-h-0 flex-1 flex-col">
          <div className="min-h-0 flex-1 space-y-5 overflow-y-auto">
            <PerimeterMap geometry={report.perimeter_geometry} label={t.mapPerimeter} height={320} />
            <MetadataSummary report={report} t={t} panel={panel} />
            <PdrResultsView results={report.results} language={language} isDarkMode={isDarkMode} />
          </div>
          <StepFooter boxed={panel} onBack={() => navigatePdr(`/pdr/${report.id}/step/5`)}>
            <div className="text-sm">{t.summary}: <strong>{formatNumber(report.results.perimeter.area_ha, 2, language)} ha</strong> · {report.reference}</div>
            <button type="button" disabled={busy || !permissions.submit} onClick={() => run(async () => { await submitPdrReport(report.id); await load(); })} className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-bold text-white disabled:opacity-60"><Send size={15} />{t.submit}</button>
          </StepFooter>
        </div>
      )}
    </Shell>
  );
}

function Shell({ t, children, wizard = false, header }: { t: ReturnType<typeof pdrText>; children: React.ReactNode; wizard?: boolean; header?: React.ReactNode }) {
  // The report replaces the module title: back link, reference and title form the page header.
  return (
    <div data-testid="pdr-report-page" className="mx-auto flex min-h-0 w-full max-w-6xl flex-1 flex-col">
      <header className="mb-5 shrink-0 border-b border-slate-500/20 pb-4">
        <button type="button" onClick={() => navigatePdr('/pdr')} className="mb-2 inline-flex items-center gap-1 text-sm font-bold text-blue-500 hover:underline"><ArrowLeft size={15} />{t.back}</button>
        {header ?? <h1 className="text-3xl font-bold tracking-tight">{t.newReport}</h1>}
      </header>
      <div className={`flex min-h-0 flex-1 flex-col ${wizard ? 'overflow-hidden' : 'overflow-y-auto'}`}>
      {children}
      </div>
    </div>
  );
}

function ReportHeader({ report, t, language }: { report: PdrReport; t: ReturnType<typeof pdrText>; language: Language }) {
  const tr = useTr();
  return (
    <div className="flex shrink-0 flex-wrap items-start justify-between gap-3">
      <div>
        <div className="font-mono text-xs text-slate-500">{report.reference}</div>
        <h1 className="text-3xl font-bold tracking-tight">{report.title}</h1>
        <div className="text-sm text-slate-500">{t.jurisdiction[report.jurisdiction]}{report.perimeter_area_ha ? tr(" · {0} ha", [formatNumber(report.perimeter_area_ha, 2, language)]) : ''}</div>
      </div>
      <div className="flex flex-col items-end gap-2">
        <StatusBadge status={report.status} t={t} />
        {report.calculated_at && (
          <div className="flex gap-2">
            <AuthenticatedExport url={pdrExportUrl(report.id, 'pdf', language)} filename={`pdr-${report.id}.pdf`} format="pdf" language={language} className="inline-flex items-center gap-1 rounded-lg bg-slate-800 px-3 py-1.5 text-xs font-bold text-white">{t.exportPdf}</AuthenticatedExport>
            <AuthenticatedExport url={pdrExportUrl(report.id, 'json', language)} filename={`pdr-${report.id}.json`} format="json" language={language} className="inline-flex items-center gap-1 rounded-lg bg-slate-500/15 px-3 py-1.5 text-xs font-bold">{t.exportJson}</AuthenticatedExport>
          </div>
        )}
      </div>
    </div>
  );
}

function Stepper({ t, active, reachable, reportId, isDarkMode }: { t: ReturnType<typeof pdrText>; active: number; reachable: number; reportId: number | null; isDarkMode: boolean }) {
  const tr = useTr();
  return (
    <ol className="mb-5 grid shrink-0 grid-cols-3 gap-2 sm:grid-cols-6" aria-label={tr("PDR wizard")}>
      {t.steps.map((label, index) => {
        const number = index + 1;
        const enabled = reportId !== null && number <= reachable;
        const state = number === active ? 'bg-blue-600 text-white border-blue-600' : number < active ? 'border-emerald-500/50 text-emerald-600' : isDarkMode ? 'border-slate-700 text-slate-500' : 'border-slate-200 text-slate-400';
        return (
          <li key={label}>
            <button type="button" disabled={!enabled} onClick={() => reportId && navigatePdr(`/pdr/${reportId}/step/${number}`)} aria-current={number === active ? "step" : undefined} className={`w-full rounded-lg border px-2 py-2 text-left text-xs font-bold ${state} disabled:cursor-default`}>
              <span className="mr-1 opacity-70">{number}.</span>{tr(label)}
            </button>
          </li>
        );
      })}
    </ol>
  );
}

function IncidentStep({ language, t, panel, busy, error, onSave, initialTitle = '', initialJurisdiction }: { language: Language; t: ReturnType<typeof pdrText>; panel: string; busy: boolean; error: string; onSave: (title: string, jurisdiction: PdrJurisdiction | null) => void; initialTitle?: string; initialJurisdiction?: PdrJurisdiction }) {
  const [title, setTitle] = useState(initialTitle);
  const [attempted, setAttempted] = useState(false);
  const missingTitle = attempted && !title.trim();
  const requiredTitle = language === Language.BS ? 'Unesite naziv incidenta.' : language === Language.JA ? '事案名を入力してください。' : 'Enter an incident title.';
  const [jurisdiction, setJurisdiction] = useState<PdrJurisdiction | ''>(initialJurisdiction || '');
  return (
    <form noValidate className={`flex min-h-0 w-full flex-1 flex-col rounded-xl border ${panel}`} onSubmit={(event) => { event.preventDefault();
        if (busy) return;
        setAttempted(true);
        if (!title.trim()) {
          event.currentTarget.querySelector<HTMLInputElement>('input[name="title"]')?.focus();
          return;
        }
        onSave(title.trim(), jurisdiction || null); }}>
      <div className="min-h-0 flex-1 space-y-4 overflow-y-auto p-5">
      {error && <ErrorBox message={error} />}
      <Field label={t.incidentTitle}><input required maxLength={255} aria-invalid={missingTitle} aria-describedby={missingTitle ? "pdr-title-error" : undefined} value={title} onChange={event => setTitle(event.target.value)} placeholder={t.incidentTitleHint} className="pdr-input" name="title" />{missingTitle && <span id="pdr-title-error" role="alert" className="text-sm text-red-600">{requiredTitle}</span>}</Field>
      <Field label={t.entity}>
        <select value={jurisdiction} onChange={event => setJurisdiction(event.target.value as PdrJurisdiction)} className="pdr-input" name="jurisdiction">
          <option value="">{t.jurisdiction.shared}</option>
          <option value="fbih">{t.jurisdiction.fbih}</option>
          <option value="rs">{t.jurisdiction.rs}</option>
          <option value="bd">{t.jurisdiction.bd}</option>
        </select>
      </Field>
      </div>
      <StepFooter>
        <button type="submit" disabled={busy || !title.trim()} className={PRIMARY}>{initialTitle ? t.next : t.createDraft}</button>
      </StepFooter>
    </form>
  );
}

function PerimeterStep({ t, panel, report, language, onSaved }: { t: ReturnType<typeof pdrText>; panel: string; report: PdrReport; language: Language; onSaved: () => Promise<void> }) {
  const tr = useTr();
  const [mode, setMode] = useState<'upload' | 'draw'>('upload');
  const [file, setFile] = useState<File | null>(null);
  const [srid, setSrid] = useState('');
  const [points, setPoints] = useState<[number, number][]>([]);
  const [preview, setPreview] = useState<PerimeterPreview | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);
  const input = () => mode === 'upload' ? { file: file || undefined, sourceSrid: srid ? Number(srid) : null } : { geometry: drawingToGeometry(points) || undefined };

  const act = async (action: () => Promise<void>) => {
    setBusy(true); setError('');
    try { await action(); }
    catch (reason) {
      const message = errorText(reason);
      // The server rejects a perimeter outside the country; say so plainly.
      if (/bosnia|bih|outside/i.test(message)) void showWarning(tr('Only Bosnia and Herzegovina'), tr('The perimeter must lie inside Bosnia and Herzegovina.'));
      else setError(message);
    } finally { setBusy(false); }
  };

  const chooseFile = async (chosen: File | null) => {
    setPreview(null);
    if (!chosen) return;
    try {
      await checkPerimeterFile(chosen, !srid);
      setFile(chosen);
    } catch (reason) {
      setFile(null);
      if (fileInput.current) fileInput.current.value = '';
      const problem = reason instanceof PerimeterFileError ? reason.problem : 'json';
      if (problem === 'outside_bih') void showWarning(tr('Only Bosnia and Herzegovina'), tr('The perimeter must lie inside Bosnia and Herzegovina.'));
      else void showError(tr('The file cannot be used'), tr(PERIMETER_FILE_MESSAGES[problem]));
    }
  };

  const validate = () => {
    if (mode === 'draw') {
      const geometry = drawingToGeometry(points);
      if (geometry && !insideBih(geometry.coordinates.flat(2))) {
        void showWarning(tr('Only Bosnia and Herzegovina'), tr('The perimeter must lie inside Bosnia and Herzegovina.'));
        return;
      }
    }
    void act(async () => setPreview((await previewPerimeter(input())).data));
  };

  // Continue saves a newly validated perimeter, or moves on with the saved one.
  const canContinue = !!preview || (!!report.perimeter_geometry && (mode === 'upload' ? !file : points.length === 0));
  const next = () => preview
    ? act(async () => { await savePerimeter(report.id, input()); await onSaved(); })
    : navigatePdr(`/pdr/${report.id}/step/3`);

  return (
    <div className={`flex min-h-0 flex-1 flex-col rounded-xl border ${panel}`}>
      <div className="min-h-0 flex-1 space-y-4 overflow-y-auto p-4">
      <p className="text-sm text-slate-500">{tr('Upload the burnt-area polygon as a GeoJSON file, or draw it on the map.')}</p>
      <div className="flex flex-wrap items-center gap-2">
        <input ref={fileInput} type="file" accept=".geojson,.json,application/geo+json,application/json" hidden onChange={event => void chooseFile(event.target.files?.[0] || null)} data-testid="perimeter-file" />
        <button type="button" onClick={() => { setMode('upload'); setPreview(null); fileInput.current?.click(); }} className={`inline-flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-bold ${mode === 'upload' ? 'bg-blue-600 text-white' : 'bg-slate-500/10'}`}><FileUp size={15} />{t.uploadFile}</button>
        <a href="/examples/pdr-perimeter-trebevic.geojson" download="pdr-perimeter-trebevic.geojson" className="inline-flex items-center gap-1 rounded-lg border border-slate-500/30 px-3 py-2 text-sm font-bold"><Download size={15} />{tr('Download example')}</a>
        <button type="button" onClick={() => { setMode('draw'); setPreview(null); }} className={`inline-flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-bold ${mode === 'draw' ? 'bg-blue-600 text-white' : 'bg-slate-500/10'}`}><PenLine size={15} />{t.drawOnMap}</button>
      </div>
      {mode === 'upload' ? (
        <div className="flex flex-wrap items-center gap-3 text-sm">
          <span className={file ? 'font-semibold' : 'text-slate-500'}>{file ? file.name : tr('No file chosen. GeoJSON (.geojson or .json), WGS 84, up to 5 MB.')}</span>
          <input value={srid} onChange={event => setSrid(event.target.value.replace(/\D/g, ''))} placeholder={t.sourceSrid} className="pdr-input w-auto max-w-56" aria-label={t.sourceSrid} />
        </div>
      ) : (
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <span className="text-slate-500">{t.drawHelp}</span>
          <span className="font-bold">{points.length} {t.vertices}</span>
          <button type="button" onClick={() => setPoints(current => current.slice(0, -1))} disabled={!points.length} className="inline-flex items-center gap-1 rounded bg-slate-500/10 px-2 py-1 text-xs font-bold disabled:opacity-50"><Undo2 size={13} />{t.undoVertex}</button>
          <button type="button" onClick={() => { setPoints([]); setPreview(null); }} disabled={!points.length} className="rounded bg-slate-500/10 px-2 py-1 text-xs font-bold disabled:opacity-50">{t.clearDrawing}</button>
        </div>
      )}
      <PerimeterMap geometry={preview?.geometry || (mode === 'upload' ? report.perimeter_geometry : null)} drawing={mode === 'draw' ? points : undefined} onAddVertex={mode === 'draw' ? (vertex) => { setPoints(current => [...current, vertex]); setPreview(null); } : undefined} label={t.mapPerimeter} />
      {error && <ErrorBox message={error} />}
      {preview && (
        <div className="rounded-lg bg-emerald-500/10 p-3 text-sm">
          <span className="mr-3 font-bold text-emerald-600"><CheckCircle2 size={15} className="mr-1 inline" />{t.validationOk}</span>
          {t.area}: <strong>{formatNumber(preview.area_ha, 2, language)} ha</strong> · {preview.vertex_count} {t.vertices}
          {preview.warnings.length > 0 && <Warnings t={t} warnings={preview.warnings} />}
        </div>
      )}
      </div>
      <StepFooter onBack={() => navigatePdr(`/pdr/${report.id}/step/1`)}>
        <button type="button" disabled={busy || (mode === 'upload' ? !file : points.length < 3)} onClick={validate} className={SECONDARY}>{t.validate}</button>
        <button type="button" disabled={busy || !canContinue} onClick={() => void next()} className={PRIMARY}>{busy ? <Loader2 size={15} className="animate-spin" /> : null}{t.next}</button>
      </StepFooter>
    </div>
  );
}

const PERIMETER_FILE_MESSAGES: Record<PerimeterFileProblem, string> = {
  extension: 'Only GeoJSON files (.geojson or .json) can be uploaded.',
  size: 'The file is larger than 5 MB.',
  empty: 'The file is empty.',
  json: 'The file is not valid JSON.',
  type: 'The file is not GeoJSON: expected a FeatureCollection, Feature, Polygon or MultiPolygon.',
  no_polygon: 'The file contains no polygon. The burnt area must be a Polygon or MultiPolygon.',
  ring: 'A polygon ring is not closed or has fewer than four positions.',
  coordinates: 'Coordinates must be longitude and latitude in degrees (WGS 84). Enter the source SRID for projected coordinates.',
  outside_bih: 'The perimeter must lie inside Bosnia and Herzegovina.',
};

/** Local `YYYY-MM-DDTHH:mm`, the only shape a datetime-local min/max accepts. */
function localDateTime(date: Date): string {
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
}

/**
 * A stored timestamp as `YYYY-MM-DDTHH:mm`, or '' when it is not one.
 *
 * Seconds, fractions and a trailing Z are dropped; a space separator is accepted.
 * The previous one-line strip (`/:\d{2}(\.\d+)?Z?$/`) ate the minutes of a value
 * that carried no seconds, so a saved "2026-11-25T13:00" came back as
 * "2026-11-25T13", which a datetime-local input rejects — the field then rendered
 * empty and the operator saw their times as lost.
 */
function toDateTimeInput(value: unknown): string {
  const match = String(value ?? '').trim().match(/^(\d{4}-\d{2}-\d{2})[T ](\d{2}:\d{2})/);
  return match ? `${match[1]}T${match[2]}` : '';
}

function MetadataStep({ t, panel, busy, report, onSave }: { t: ReturnType<typeof pdrText>; panel: string; busy: boolean; report: PdrReport; onSave: (metadata: PdrMetadata) => void }) {
  const [values, setValues] = useState<Record<string, string>>(() => {
    const types = new Map(METADATA_GROUPS.flatMap(group => group.fields).map(field => [String(field.name), field.type]));
    return Object.fromEntries(Object.entries(report.metadata || {}).map(([key, value]) => {
      if (value === null || value === undefined) return [key, ''];
      return [key, types.get(key) === 'datetime-local' ? toDateTimeInput(value) : String(value)];
    }));
  });
  // What the perimeter alone supports (municipality, canton or region, settlement,
  // satellite detections) fills only the fields the operator has left empty; a field
  // keeps its "from the perimeter" mark until the operator edits it.
  const [suggestions, setSuggestions] = useState<PdrMetadataSuggestions | null>(null);
  const [suggested, setSuggested] = useState<Set<string>>(() => new Set());
  const hasPerimeter = report.perimeter_area_ha !== null && report.perimeter_area_ha !== undefined;
  const applySuggestions = useCallback((found: PdrMetadataSuggestions, overwrite: boolean) => {
    const entries = Object.entries(found.suggestions).filter((entry): entry is [string, string] => typeof entry[1] === 'string' && entry[1] !== '');
    setValues(current => {
      const next = { ...current };
      const filled = new Set<string>();
      entries.forEach(([name, value]) => {
        if (overwrite || !(current[name] || '').trim()) {
          next[name] = value;
          filled.add(name);
        }
      });
      setSuggested(previous => new Set([...(overwrite ? [] : [...previous]), ...filled]));
      return next;
    });
  }, []);
  useEffect(() => {
    if (!hasPerimeter) return undefined;
    const controller = new AbortController();
    getPdrMetadataSuggestions(report.id, controller.signal)
      .then(({ data }) => { setSuggestions(data); applySuggestions(data, false); })
      .catch(() => { /* suggestions are a convenience; the form works without them */ });
    return () => controller.abort();
  }, [report.id, report.perimeter_version, hasPerimeter, applySuggestions]);
  const edit = (name: string, value: string) => {
    setValues(current => ({ ...current, [name]: value }));
    setSuggested(previous => { if (!previous.has(name)) return previous; const next = new Set(previous); next.delete(name); return next; });
  };
  // A fire cannot start, be detected or be contained in the future, and the three
  // moments only run forwards. The bounds also grey the impossible days out in the
  // native picker, so the wrong date cannot be chosen in the first place.
  const now = localDateTime(new Date());
  const timingBounds = (name: string): { min?: string; max?: string } => {
    if (name === 'started_at') return { max: values.detected_at || values.contained_at || now };
    if (name === 'detected_at') return { min: values.started_at || undefined, max: values.contained_at || now };
    if (name === 'contained_at') return { min: values.detected_at || values.started_at || undefined, max: now };
    return {};
  };
  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    const metadata: Record<string, unknown> = {};
    METADATA_GROUPS.flatMap(group => group.fields).forEach(({ name, type }) => {
      const raw = (values[name] || '').trim();
      metadata[name] = raw === '' ? null : type === 'number' ? Number(raw) : raw;
    });
    onSave(metadata as PdrMetadata);
  };
  return (
    <form onSubmit={submit} className="flex min-h-0 flex-1 flex-col">
      <div className="min-h-0 flex-1 space-y-4 overflow-y-auto p-1">
      {suggestions && (
        <div data-testid="pdr-metadata-suggestions" className="flex flex-wrap items-start justify-between gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-900">
          {Object.keys(suggestions.suggestions).length === 0
            ? <span>{t.noSuggestions}</span>
            : (
              <span>
                {t.suggestedFromPerimeter}{' '}
                {Object.keys(suggestions.suggestions).map(name => t.metadata[name as keyof typeof t.metadata] || name).join(', ')}.
                <span className="block text-emerald-700">{[...new Set(Object.values(suggestions.sources))].join(' · ')}</span>
              </span>
            )}
          {Object.keys(suggestions.suggestions).length > 0 && (
            <button type="button" onClick={() => applySuggestions(suggestions, true)} className="rounded-md border border-emerald-300 bg-white px-2 py-1 font-bold text-emerald-800">{t.refillFromPerimeter}</button>
          )}
        </div>
      )}
      {METADATA_GROUPS.map(group => (
        <fieldset key={group.key} className={`rounded-xl border p-4 ${panel}`}>
          <legend className="px-1 text-xs font-black uppercase tracking-wider text-slate-500">{t.metadataGroups[group.key]}</legend>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {group.fields.map(({ name, type }) => (
              <Field key={name} label={t.metadata[name]} wide={type === 'textarea'} hint={suggested.has(name) ? t.suggestedField : undefined} title={suggested.has(name) ? suggestions?.sources[name] : undefined}>
                {type === 'textarea'
                  ? <textarea name={name} rows={2} value={values[name] || ''} onChange={event => edit(name, event.target.value)} className={`pdr-input ${suggested.has(name) ? 'ring-1 ring-emerald-400' : ''}`} />
                  : type === 'datetime-local'
                    ? <LocalizedDateInput name={name} type="datetime-local" min={timingBounds(name).min} max={timingBounds(name).max} value={values[name] || ''} onValueChange={value => edit(name, value)} className={`pdr-input ${suggested.has(name) ? 'ring-1 ring-emerald-400' : ''}`} />
                    : <input name={name} type={type} min={type === 'number' ? 0 : undefined} value={values[name] || ''} onChange={event => edit(name, event.target.value)} className={`pdr-input ${suggested.has(name) ? 'ring-1 ring-emerald-400' : ''}`} />}
              </Field>
            ))}
          </div>
        </fieldset>
      ))}
      </div>
      <StepFooter onBack={() => navigatePdr(`/pdr/${report.id}/step/2`)}>
        <button type="submit" disabled={busy} className={PRIMARY}>{busy ? t.saving : t.next}</button>
      </StepFooter>
    </form>
  );
}

function MetadataSummary({ report, t, panel }: { report: PdrReport; t: ReturnType<typeof pdrText>; panel: string }) {
  const entries = Object.entries(report.metadata || {}).filter(([, value]) => value !== null && value !== '');
  if (!entries.length) return null;
  return (
    <dl className={`grid gap-x-4 gap-y-2 rounded-xl border p-4 text-sm sm:grid-cols-2 lg:grid-cols-3 ${panel}`}>
      {entries.map(([key, value]) => <div key={key}><dt className="text-xs text-slate-500">{t.metadata[key as keyof typeof t.metadata] || key}</dt><dd className="font-semibold">{formatMetadataValue(value)}</dd></div>)}
    </dl>
  );
}

/** ISO datetimes are shown as "YYYY-MM-DD HH:MM"; other values unchanged. */
export function formatMetadataValue(value: unknown): string {
  const text = String(value);
  return /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(text) ? text.slice(0, 16).replace('T', ' ') : text;
}

function ReviewPanel({ report, permissions, t, panel, busy, onReview }: { report: PdrReport; permissions: PdrPermissions; t: ReturnType<typeof pdrText>; panel: string; busy: boolean; onReview: (status: 'approved' | 'rejected', note: string) => void }) {
  const [note, setNote] = useState('');
  return (
    <aside className={`h-fit space-y-3 rounded-xl border p-4 ${panel}`} data-testid="pdr-review-panel">
      <h3 className="text-sm font-black uppercase tracking-wider">{t.review}</h3>
      {report.reviewed_at && <p className="text-sm">{t.reviewedBy}: <strong>{report.reviewer_name}</strong> · {formatUiDateTime(new Date(report.reviewed_at))}<br /><span className="text-slate-500">{report.review_note}</span></p>}
      {permissions.review ? (
        <>
          <textarea rows={4} value={note} onChange={event => setNote(event.target.value)} placeholder={t.reviewNote} className="pdr-input" name="review-note" />
          <div className="flex flex-col gap-2">
            <button type="button" disabled={busy || note.trim().length < 3} onClick={() => onReview('approved', note.trim())} className="inline-flex items-center justify-center gap-1 rounded-lg bg-emerald-600 px-3 py-2 text-sm font-bold text-white disabled:opacity-50"><CheckCircle2 size={15} />{t.approve}</button>
            <button type="button" disabled={busy || note.trim().length < 3} onClick={() => onReview('rejected', note.trim())} className="inline-flex items-center justify-center gap-1 rounded-lg bg-red-600 px-3 py-2 text-sm font-bold text-white disabled:opacity-50"><XCircle size={15} />{t.reject}</button>
          </div>
        </>
      ) : !report.reviewed_at && <p className="text-sm text-slate-500">{t.readOnly}</p>}
      {report.results?.data_sources && <p className="text-xs text-slate-500">{t.dataSources}: {report.results.data_sources.map(source => source.label).join(', ')}</p>}
    </aside>
  );
}

function Field({ label, children, wide, hint, title }: { label: string; children: React.ReactNode; wide?: boolean; hint?: string; title?: string }) {
  const tr = useTr();
  return (
    <label title={title} className={`block text-xs font-bold text-slate-500 ${wide ? 'sm:col-span-2 lg:col-span-3' : ''}`}>
      <span className="mb-1 flex items-center gap-2">{tr(label)}{hint && <span className="rounded bg-emerald-100 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-emerald-800">{hint}</span>}</span>
      {children}
    </label>
  );
}

function Warnings({ t, warnings }: { t: ReturnType<typeof pdrText>; warnings: string[] }) {
  return <WarningList title={t.warnings} warnings={warnings} />;
}

const PRIMARY = 'inline-flex items-center gap-1 rounded-lg bg-blue-600 px-4 py-2 text-sm font-bold text-white disabled:opacity-50';
const SECONDARY = 'inline-flex items-center gap-1 rounded-lg border border-slate-500/30 px-4 py-2 text-sm font-bold disabled:opacity-50';

/** Wizard footer: Back on the left, the step's actions always on the right. */
function StepFooter({ onBack, children, boxed }: { onBack?: () => void; children: React.ReactNode; boxed?: string }) {
  const tr = useTr();
  return (
    <div className={`flex shrink-0 flex-wrap items-center gap-2 p-4 ${boxed ? `rounded-xl border ${boxed}` : 'border-t border-slate-500/20'}`}>
      {onBack && <button type="button" onClick={onBack} className={SECONDARY}><ArrowLeft size={15} />{tr('Back')}</button>}
      <div className="ml-auto flex flex-wrap items-center justify-end gap-2">{children}</div>
    </div>
  );
}

export function ErrorBox({ message }: { message: string }) {
  return <div role="alert" className="mb-3 rounded-lg border border-red-500/40 bg-red-500/10 p-3 text-sm text-red-600">{message}</div>;
}

export function errorText(reason: unknown): string {
  const error = reason as { message?: string; errors?: Record<string, string[]> };
  const details = error.errors ? Object.values(error.errors).flat().join(' ') : '';
  return details || error.message || 'Error';
}

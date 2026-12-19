import { PdrLoader } from './PdrLoader';
import { formatUiDateTime } from '../../lib/i18n/uiText';
import { tr } from '../../lib/i18n/uiText';
import React, { useEffect, useState } from 'react';
import { CheckCircle2, RefreshCw, XCircle } from 'lucide-react';
import { Language } from '../../types';
import { listDataSyncRuns, type DataSyncOverview } from '../../services/pdrService';
import { formatNumber, pdrText } from '../../lib/pdr/i18n';
import { ErrorBox, errorText } from './PdrReportPage';
import { historyText } from '../../lib/pdr/historyText';
import { localeFor } from '../../lib/i18n/uiText';
import { syncErrorMessage, syncErrorTechnicalLine, syncSummaryText } from '../../lib/pdr/syncRunDetails';

/** Synchronisation status and history of external datasets (FC_PDR05, acceptance PDR4). */
export function DataSyncStatus({ language, isDarkMode }: { language: Language; isDarkMode: boolean }) {
  const t = pdrText(language);
  const text = historyText(language);
  const [overview, setOverview] = useState<DataSyncOverview | null>(null);
  const [error, setError] = useState('');
  const [source, setSource] = useState('');
  const [page, setPage] = useState(1);
  const panel = isDarkMode ? 'border-slate-800 bg-slate-900' : 'border-slate-200 bg-white';

  useEffect(() => {
    const controller = new AbortController();
    setOverview(null);
    setError('');
    listDataSyncRuns(source, page, controller.signal)
      .then(setOverview)
      .catch(reason => { if (reason.name !== 'AbortError') setError(errorText(reason)); });
    return () => controller.abort();
  }, [source, page]);

  if (!overview) return error ? <ErrorBox message={error} /> : <PdrLoader />;

  return (
    <div className="space-y-4" data-testid="pdr-sync">
      <p className="text-sm text-slate-500">{t.syncHelp}</p>
      {error && <ErrorBox message={error} />}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {overview.sources.map(item => (
          <button key={item.source} type="button" onClick={() => { setPage(1); setSource(current => current === item.source ? '' : item.source); }} className={`rounded-xl border p-4 text-left ${panel} ${source === item.source ? 'ring-2 ring-blue-500' : ''}`}>
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-xs font-bold">{item.source}</span>
              {item.latest_status === 'success' ? <CheckCircle2 size={16} className="text-emerald-500" /> : item.latest_status === 'failed' ? <XCircle size={16} className="text-red-500" /> : <RefreshCw size={16} className="text-amber-500" />}
            </div>
            <div className="mt-2 text-xs text-slate-500">{t.lastSuccess}: {item.last_success_at ? formatUiDateTime(new Date(item.last_success_at), language) : '—'}</div>
            <div className="text-xs text-slate-500">24h: {item.runs_24h} · {t.failures}: <span className={item.failures_24h ? "font-bold text-red-500" : ''}>{item.failures_24h}</span></div>
          </button>
        ))}
        {overview.sources.length === 0 && <div className={`rounded-xl border border-dashed p-6 text-sm text-slate-500 ${panel}`}>{t.noSyncRuns}</div>}
      </div>
      <div className={`overflow-x-auto rounded-xl border ${panel}`}>
        <table className="w-full text-left text-sm">
          <thead className="text-xs uppercase text-slate-500"><tr><th className="px-4 py-2">{t.source}</th><th>{t.statusLabel}</th><th>{t.started}</th><th className="text-right">{t.duration}</th><th className="text-right">{t.fetched}</th><th className="text-right">{t.stored}</th><th className="px-4">{t.details}</th></tr></thead>
          <tbody>
            {overview.data.map(run => (
              // Every cell carries its own vertical padding and centres on the row,
              // so a short value does not ride the top of a taller neighbour.
              <tr key={run.id} className="border-t border-slate-500/15 align-middle">
                <td className="px-4 py-2 font-mono text-xs">{run.source}</td>
                <td className="py-2"><span className={`inline-block rounded-full px-2 py-0.5 text-xs font-bold leading-4 ${run.status === 'success' ? 'bg-emerald-500/15 text-emerald-600' : run.status === 'failed' ? 'bg-red-500/15 text-red-600' : 'bg-amber-500/15 text-amber-600'}`}>{text.syncStates[run.status]}</span></td>
                <td className="py-2 text-xs">{formatUiDateTime(new Date(run.started_at), language)}</td>
                <td className="py-2 text-right text-xs tabular-nums">{run.duration_ms !== null ? `${formatNumber(run.duration_ms / 1000, 1, language)} s` : '—'}</td>
                <td className="py-2 text-right tabular-nums">{formatNumber(run.records_fetched, 0, language)}</td>
                <td className="py-2 text-right tabular-nums">{formatNumber(run.records_stored, 0, language)}</td>
                <td className="max-w-md px-4 py-2 text-xs text-slate-500">{run.source === 'vegetation:bih'
                  ? <span className={run.status === 'failed' ? 'text-red-500' : undefined}>{run.error?.includes('vegetation_coverage_regression') || run.error?.includes('Vegetation coverage fell from') ? text.coverageRejected : run.status === 'failed' ? text.refreshFailed : run.status === 'running' ? text.refreshing : text.refreshSuccess}</span>
                  : run.error ? <span className="text-red-500" title={syncErrorTechnicalLine(run.error)}>{syncErrorMessage(run.error)}</span> : syncSummaryText(run.summary)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {overview.last_page > 1 && <div className="flex items-center justify-end gap-3 text-sm">
        <button type="button" disabled={page <= 1} onClick={() => setPage(current => current - 1)} className="rounded border border-slate-500/30 px-3 py-1 disabled:opacity-40">{t.previous}</button>
        <span>{page} / {overview.last_page} · {overview.total}</span>
        <button type="button" disabled={page >= overview.last_page} onClick={() => setPage(current => current + 1)} className="rounded border border-slate-500/30 px-3 py-1 disabled:opacity-40">{t.next}</button>
      </div>}
    </div>
  );
}

import {tr, useTr } from '../../lib/i18n/uiText';
import React, { useEffect, useState } from 'react';
import { AlertTriangle, Coins, FileSpreadsheet, Flame, Hourglass } from 'lucide-react';
import { Language } from '../../types';
import { getPdrSummary, type PdrSummary } from '../../services/pdrService';
import { formatMoney, formatNumber, pdrText } from '../../lib/pdr/i18n';
import { navigatePdr } from './pdrRoute';
import { StatCard, StatGrid } from '../ui/StatCard';

/** PDR analytical summary for the monitoring dashboard (FC_PDR09). */
export function PdrDashboardSummary({ language, isDarkMode, compact = false }: { language: Language; isDarkMode: boolean; compact?: boolean }) {
  const tr = useTr();
  const t = pdrText(language);
  const [summary, setSummary] = useState<PdrSummary | null>(null);
  useEffect(() => {
    const controller = new AbortController();
    getPdrSummary(controller.signal).then(setSummary).catch(() => setSummary(null));
    return () => controller.abort();
  }, []);
  if (!summary) return null;
  const panel = isDarkMode ? 'border-slate-800 bg-slate-900' : 'border-slate-200 bg-white';
  const cards = [
    { icon: Hourglass, tone: 'amber' as const, label: t.awaitingVerification, value: formatNumber(summary.by_status.submitted ?? 0, 0, language) },
    { icon: FileSpreadsheet, tone: 'slate' as const, label: t.drafts, value: formatNumber(summary.by_status.draft ?? 0, 0, language) },
    { icon: Flame, tone: 'orange' as const, label: t.approvedAreaYear, value: `${formatNumber(summary.approved_this_year.burnt_area_ha, 1, language)} ha` },
    { icon: Coins, tone: 'emerald' as const, label: t.approvedDamageYear, value: formatMoney(summary.approved_this_year.damage_total, summary.approved_this_year.currency, language) },
  ];

  // Only the cards are white; the summary itself has no surrounding box.
  return (
    <section className="space-y-3" data-testid="pdr-summary">
      {summary.sync_failures_24h > 0 && <button type="button" onClick={() => navigatePdr('/pdr/sync')} className="inline-flex items-center gap-1 rounded-full bg-red-500/15 px-3 py-1 text-xs font-bold text-red-600"><AlertTriangle size={13} />{summary.sync_failures_24h} {t.syncFailures}</button>}
      <StatGrid>
        {cards.map(({ icon, tone, label, value }) => <StatCard key={label} icon={icon} tone={tone} label={tr(label)} value={value} isDarkMode={isDarkMode} />)}
      </StatGrid>
      {!compact && summary.latest.length > 0 && (
        <ul className={`divide-y divide-slate-500/15 rounded-xl border px-4 py-1 text-sm ${panel}`}>
          {summary.latest.map(report => (
            <li key={report.id}><button type="button" onClick={() => navigatePdr(`/pdr/${report.id}`)} className="flex w-full items-center justify-between gap-2 py-1.5 text-left hover:text-blue-500"><span><span className="mr-2 font-mono text-xs text-slate-500">{report.reference}</span>{report.title}</span><span className="text-xs text-slate-500">{t.status[report.status]}{report.perimeter_area_ha ? tr(" · {0} ha", [formatNumber(report.perimeter_area_ha, 1, language)]) : ''}</span></button></li>
          ))}
        </ul>
      )}
    </section>
  );
}

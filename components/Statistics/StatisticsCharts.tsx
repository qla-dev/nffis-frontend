import React, { useEffect, useMemo, useState } from 'react';
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Legend, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { localeFor, useTr } from '../../lib/i18n/uiText';
import { fetchTimeSeriesCatalogue, type TimeSeriesLayer } from '../../services/timeSeriesService';
import type { ReportStatistics, StatisticsCountItem } from '../../services/reportStatisticsService';
import type { FireStatistics } from '../../services/fireMonitoringService';

export const CHART_COLORS = ['#2563eb', '#f97316', '#10b981', '#8b5cf6', '#06b6d4', '#ef4444', '#f59e0b', '#64748b'];

/** A white chart panel, as on the Freightbook overview: title, optional note, content. */
export function Panel({ title, hint, aside, className = '', isDarkMode, children }: {
  title: string; hint?: string; aside?: React.ReactNode; className?: string; isDarkMode: boolean; children: React.ReactNode;
}) {
  return (
    <section className={`min-w-0 rounded-2xl border p-4 shadow-[0_1px_4px_rgb(15_23_42/.04)] ${isDarkMode ? 'border-slate-800 bg-slate-900' : 'border-slate-200 bg-white'} ${className}`}>
      <div className="mb-3 flex items-start justify-between gap-2">
        <div>
          <h2 className={`text-sm font-bold ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>{title}</h2>
          {hint && <p className={`mt-0.5 text-xs ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>{hint}</p>}
        </div>
        {aside}
      </div>
      {children}
    </section>
  );
}

function axis(isDarkMode: boolean) {
  const color = isDarkMode ? '#64748b' : '#94a3b8';
  return { stroke: color, tick: { fill: color, fontSize: 11 }, tickLine: false, axisLine: false };
}

function tooltipStyle(isDarkMode: boolean) {
  return { contentStyle: { borderRadius: 12, border: `1px solid ${isDarkMode ? '#334155' : '#e2e8f0'}`, background: isDarkMode ? '#0f172a' : '#fff', fontSize: 12 } };
}

function Empty({ text }: { text: string }) {
  return <div className="flex h-full min-h-40 items-center justify-center text-center text-sm text-slate-500">{text}</div>;
}

const shortDate = (date: string) => new Intl.DateTimeFormat(localeFor(), { day: 'numeric', month: 'short' }).format(new Date(`${date}T00:00:00`));
const monthName = (month: number) => new Intl.DateTimeFormat(localeFor(), { month: 'short' }).format(new Date(2026, month, 1));
const fmt = (value: number, digits = 1) => value.toLocaleString(localeFor(), { maximumFractionDigits: digits });

/** Donut with a dot legend beside it. */
export function DonutPanel({ title, hint, items, label, isDarkMode, className, center }: {
  title: string; hint?: string; items: { label: string; count: number }[]; label: (value: string) => string; isDarkMode: boolean; className?: string; center?: string;
}) {
  const tr = useTr();
  const total = items.reduce((sum, item) => sum + item.count, 0);
  return (
    <Panel title={title} hint={hint} isDarkMode={isDarkMode} className={className}>
      {total === 0 ? <Empty text={tr('No data for this period.')} /> : (
        <div className="flex flex-wrap items-center justify-center gap-4">
          <div className="relative h-52 min-w-44 flex-1">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={items} dataKey="count" nameKey="label" innerRadius="62%" outerRadius="92%" paddingAngle={2} stroke="none">
                  {items.map((item, index) => <Cell key={item.label} fill={CHART_COLORS[index % CHART_COLORS.length]} />)}
                </Pie>
                <Tooltip {...tooltipStyle(isDarkMode)} formatter={(value, name) => [String(value), label(String(name))]} />
              </PieChart>
            </ResponsiveContainer>
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
              <span className={`text-2xl font-black ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>{fmt(total, 0)}</span>
              {center && <span className="text-[11px] text-slate-500">{center}</span>}
            </div>
          </div>
          <ul className="min-w-40 flex-1 space-y-2 text-xs">
            {items.slice(0, 7).map((item, index) => (
              <li key={item.label} className="flex items-center gap-2">
                <i className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: CHART_COLORS[index % CHART_COLORS.length] }} />
                <span className="min-w-0 flex-1 truncate">{label(item.label)}</span>
                <b className="shrink-0 tabular-nums">{item.count} <span className="font-normal text-slate-400">({total > 0 ? Math.round((item.count / total) * 100) : 0}%)</span></b>
              </li>
            ))}
          </ul>
        </div>
      )}
    </Panel>
  );
}

export function IncidentTrendPanel({ daily, title, hint, isDarkMode, className }: { daily: ReportStatistics['daily']; title: string; hint: string; isDarkMode: boolean; className?: string }) {
  const tr = useTr();
  const data = daily.map(item => ({ date: item.date, label: shortDate(item.date), count: item.count }));
  return (
    <Panel title={title} hint={hint} isDarkMode={isDarkMode} className={className}>
      {data.length === 0 ? <Empty text={tr('No data for this period.')} /> : (
        <div className="h-56" role="img" aria-label={tr('Incident reports by day')}>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 5, right: 8, left: -18, bottom: 0 }}>
              <defs><linearGradient id="incidentFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#2563eb" stopOpacity={0.35} /><stop offset="100%" stopColor="#2563eb" stopOpacity={0} /></linearGradient></defs>
              <CartesianGrid vertical={false} stroke={isDarkMode ? '#1e293b' : '#eef2f7'} />
              <XAxis dataKey="label" {...axis(isDarkMode)} minTickGap={24} />
              <YAxis allowDecimals={false} {...axis(isDarkMode)} />
              <Tooltip {...tooltipStyle(isDarkMode)} labelFormatter={(_, payload) => String(payload?.[0]?.payload?.date ?? '')} formatter={value => [String(value), tr('Reports')]} />
              <Area type="monotone" dataKey="count" stroke="#2563eb" strokeWidth={2.5} fill="url(#incidentFill)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}
    </Panel>
  );
}

/** Ranked counts as labelled bars: readable at any width and without a chart canvas. */
export function HorizontalBarsPanel({ title, hint, items, label, isDarkMode, className, color = '#2563eb' }: {
  title: string; hint?: string; items: StatisticsCountItem[]; label: (value: string) => string; isDarkMode: boolean; className?: string; color?: string;
}) {
  const tr = useTr();
  const top = items.slice(0, 8);
  const max = Math.max(1, ...top.map(item => item.count));
  const total = items.reduce((sum, item) => sum + item.count, 0);
  const pct = (count: number) => (total > 0 ? Math.round((count / total) * 100) : 0);
  return (
    <Panel title={title} hint={hint} isDarkMode={isDarkMode} className={className}>
      {top.length === 0 ? <Empty text={tr('No data for this period.')} /> : (
        <ul className="space-y-2.5">
          {top.map(item => (
            <li key={item.label} className="text-xs">
              <div className="mb-1 flex justify-between gap-2"><span className="truncate font-medium">{label(item.label)}</span><b className="shrink-0 tabular-nums">{item.count} <span className="font-normal text-slate-400">({pct(item.count)}%)</span></b></div>
              <div className={`h-2 overflow-hidden rounded-full ${isDarkMode ? 'bg-slate-800' : 'bg-slate-100'}`}>
                <div className="h-full rounded-full" style={{ width: `${(item.count / max) * 100}%`, background: color }} />
              </div>
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );
}

const INDEX_KEYS = ['fwi', 'angstrom', 'gfdi', 'kbdi'];

/** Daily BiH-mean fire-danger series and the 2025/2026 monthly comparison, from the archive. */
export function FireDangerPanels({ isDarkMode }: { isDarkMode: boolean }) {
  const tr = useTr();
  const [layers, setLayers] = useState<TimeSeriesLayer[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [key, setKey] = useState('');
  useEffect(() => {
    const controller = new AbortController();
    fetchTimeSeriesCatalogue(730, controller.signal)
      .then(response => setLayers(response.data))
      .catch(reason => { if (reason?.name !== 'AbortError') setFailed(true); });
    return () => controller.abort();
  }, []);

  const indices = useMemo(() => (layers ?? []).filter(layer => layer.group === 'fire_danger' && layer.dates.some(entry => typeof entry.mean === 'number')), [layers]);
  const ordered = useMemo(() => [...indices].sort((a, b) => {
    const rank = (layer: TimeSeriesLayer) => { const i = INDEX_KEYS.findIndex(k => layer.key.toLowerCase().includes(k)); return i < 0 ? 99 : i; };
    return rank(a) - rank(b);
  }), [indices]);
  const active = ordered.find(layer => layer.key === key) ?? ordered[0];
  const detections = (layers ?? []).find(layer => layer.group === 'detections');

  const series = useMemo(() => (active?.dates ?? []).filter(entry => typeof entry.mean === 'number').slice(-365)
    .map(entry => ({ date: entry.date, label: shortDate(entry.date), mean: Math.round((entry.mean as number) * 100) / 100 })), [active]);

  const comparison = useMemo(() => {
    const months = Array.from({ length: 12 }, (_, month) => ({ month, label: monthName(month) } as Record<string, number | string>));
    const sums: Record<string, { sum: number; n: number }> = {};
    for (const entry of active?.dates ?? []) {
      if (typeof entry.mean !== 'number') continue;
      const [year, month] = entry.date.split('-');
      const slot = `${year}-${Number(month) - 1}`;
      sums[slot] = { sum: (sums[slot]?.sum ?? 0) + entry.mean, n: (sums[slot]?.n ?? 0) + 1 };
    }
    const counts: Record<string, number> = {};
    for (const entry of detections?.dates ?? []) {
      const [year, month] = entry.date.split('-');
      counts[`${year}-${Number(month) - 1}`] = (counts[`${year}-${Number(month) - 1}`] ?? 0) + (entry.count ?? 0);
    }
    for (const row of months) {
      for (const year of ['2025', '2026']) {
        const value = sums[`${year}-${row.month}`];
        row[year] = value ? Math.round((value.sum / value.n) * 100) / 100 : (null as unknown as number);
        row[`hot${year}`] = counts[`${year}-${row.month}`] ?? 0;
      }
    }
    return months;
  }, [active, detections]);
  const has2025 = comparison.some(row => row['2025'] != null || Number(row.hot2025) > 0);

  if (failed) return <Panel title={tr('Fire danger trend')} isDarkMode={isDarkMode} className="xl:col-span-12"><Empty text={tr('The fire-danger archive is currently unavailable.')} /></Panel>;
  if (!layers) return <Panel title={tr('Fire danger trend')} isDarkMode={isDarkMode} className="xl:col-span-12"><div className="h-56 animate-pulse rounded-xl bg-slate-500/10" /></Panel>;

  const picker = ordered.length > 1 && (
    <div className="flex flex-nowrap gap-1 overflow-x-auto">
      {ordered.map(layer => (
        <button key={layer.key} type="button" aria-pressed={layer.key === active?.key} onClick={() => setKey(layer.key)}
          className="shrink-0 whitespace-nowrap rounded-lg border border-slate-500/30 px-2.5 py-1 text-[11px] font-bold aria-pressed:border-blue-600 aria-pressed:bg-blue-600 aria-pressed:text-white">
          {tr(layer.label.en)}
        </button>
      ))}
    </div>
  );

  return <>
    <Panel title={tr('Fire danger trend')} hint={tr('Daily BiH mean of the saved index maps, last 12 months')} aside={picker} isDarkMode={isDarkMode} className="xl:col-span-8">
      {series.length === 0 ? <Empty text={tr('No data for this period.')} /> : (
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={series} margin={{ top: 5, right: 8, left: -18, bottom: 0 }}>
              <CartesianGrid vertical={false} stroke={isDarkMode ? '#1e293b' : '#eef2f7'} />
              <XAxis dataKey="label" {...axis(isDarkMode)} minTickGap={32} />
              <YAxis {...axis(isDarkMode)} />
              <Tooltip {...tooltipStyle(isDarkMode)} labelFormatter={(_, payload) => String(payload?.[0]?.payload?.date ?? '')} formatter={value => [fmt(Number(value), 2), tr(active?.label.en ?? 'FWI')]} />
              <Line type="monotone" dataKey="mean" stroke="#f97316" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </Panel>
    <Panel title={tr('Fire danger 2025 vs 2026')} hint={has2025 ? tr('Monthly mean of the daily BiH means') : tr('The archive has no 2025 days yet; only 2026 is shown.')} isDarkMode={isDarkMode} className="xl:col-span-4">
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={comparison} margin={{ top: 5, right: 4, left: -22, bottom: 0 }}>
            <CartesianGrid vertical={false} stroke={isDarkMode ? '#1e293b' : '#eef2f7'} />
            <XAxis dataKey="label" {...axis(isDarkMode)} interval={0} tick={{ ...axis(isDarkMode).tick, fontSize: 10 }} />
            <YAxis {...axis(isDarkMode)} />
            <Tooltip {...tooltipStyle(isDarkMode)} formatter={value => (value == null ? '—' : fmt(Number(value), 2))} />
            <Legend iconType="circle" wrapperStyle={{ fontSize: 11 }} />
            {has2025 && <Bar dataKey="2025" fill="#94a3b8" radius={[4, 4, 0, 0]} />}
            <Bar dataKey="2026" fill="#2563eb" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </Panel>
    {detections && (
      <Panel title={tr('Satellite detections by month')} hint={has2025 ? tr('2025 compared with 2026') : tr('Hotspot detections in 2026')} isDarkMode={isDarkMode} className="xl:col-span-12">
        <div className="h-56">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={comparison} margin={{ top: 5, right: 8, left: -18, bottom: 0 }}>
              <CartesianGrid vertical={false} stroke={isDarkMode ? '#1e293b' : '#eef2f7'} />
              <XAxis dataKey="label" {...axis(isDarkMode)} />
              <YAxis allowDecimals={false} {...axis(isDarkMode)} />
              <Tooltip {...tooltipStyle(isDarkMode)} />
              <Legend iconType="circle" wrapperStyle={{ fontSize: 11 }} />
              {has2025 && <Bar dataKey="hot2025" name="2025" fill="#fdba74" radius={[4, 4, 0, 0]} />}
              <Bar dataKey="hot2026" name="2026" fill="#f97316" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Panel>
    )}
  </>;
}

export type { FireStatistics };

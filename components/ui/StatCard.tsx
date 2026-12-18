import React from 'react';

export type StatTone = 'blue' | 'red' | 'cyan' | 'violet' | 'amber' | 'emerald' | 'orange' | 'slate';

const TONES: Record<StatTone, string> = {
  blue: 'bg-blue-500/10 text-blue-500', red: 'bg-red-500/10 text-red-500', cyan: 'bg-cyan-500/10 text-cyan-500',
  violet: 'bg-violet-500/10 text-violet-500', amber: 'bg-amber-500/10 text-amber-500', emerald: 'bg-emerald-500/10 text-emerald-500',
  orange: 'bg-orange-500/10 text-orange-500', slate: 'bg-slate-500/10 text-slate-500',
};

/**
 * The one metric card used on every screen: a white card, an icon tile exactly as
 * tall as the value and label next to it, the value on top and the label below.
 */
export function StatCard({ icon: Icon, label, value, tone = 'blue', isDarkMode, testId }: {
  icon: React.ComponentType<{ size?: number; className?: string }>; label: React.ReactNode; value: React.ReactNode;
  tone?: StatTone; isDarkMode: boolean; testId?: string;
}) {
  return (
    <div data-testid={testId} className={`flex items-stretch gap-3 rounded-xl border p-3 ${isDarkMode ? 'border-slate-800 bg-slate-900' : 'border-slate-200 bg-white'}`}>
      <div className={`flex w-12 shrink-0 items-center justify-center rounded-lg ${TONES[tone]}`}><Icon size={22} /></div>
      <div className="flex min-w-0 flex-col justify-center">
        <div className={`truncate text-xl font-bold leading-tight tabular-nums ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>{value}</div>
        <div className={`mt-0.5 truncate text-xs font-semibold ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>{label}</div>
      </div>
    </div>
  );
}

export function StatGrid({ children }: { children: React.ReactNode }) {
  return <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">{children}</div>;
}

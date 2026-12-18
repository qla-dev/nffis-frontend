import React from 'react';
import { AlertTriangle } from 'lucide-react';
import { useTr } from '../../lib/i18n/uiText';

/** Warnings as a readable list: one line per warning, dark text on a light amber panel. */
export function WarningList({ title, warnings, isDarkMode = false }: { title?: string; warnings: string[]; isDarkMode?: boolean }) {
  const tr = useTr();
  if (!warnings.length) return null;
  return (
    <div role="status" className={`mt-2 rounded-xl border p-3 text-sm ${isDarkMode ? 'border-amber-500/40 bg-amber-500/10 text-amber-100' : 'border-amber-300 bg-amber-50 text-amber-900'}`}>
      {title && <div className="mb-1 font-bold">{title}</div>}
      <ul className="space-y-1">
        {warnings.map(warning => <li key={warning} className="flex gap-2"><AlertTriangle size={15} className="mt-0.5 shrink-0 text-amber-500" /><span>{tr(warning)}</span></li>)}
      </ul>
    </div>
  );
}

import React from 'react';

/**
 * Tabs used on every screen. They never wrap to a second line: when they do not fit,
 * the row scrolls horizontally.
 */
export function ScrollTabs<T extends string | boolean = string>({ tabs, active, onChange, label, className = 'mb-4' }: {
  tabs: { id: T; label: React.ReactNode; icon?: React.ComponentType<{ size?: number }> }[];
  active: T; onChange: (id: T) => void; label?: string; className?: string;
}) {
  return (
    <div role="tablist" aria-label={label} className={`flex shrink-0 flex-nowrap gap-2 overflow-x-auto pb-1 ${className}`}>
      {tabs.map(({ id, label: text, icon: Icon }) => (
        <button key={String(id)} type="button" role="tab" aria-selected={active === id} aria-pressed={active === id} onClick={() => onChange(id)}
          className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-500/30 px-4 py-2 text-sm font-bold aria-pressed:border-blue-600 aria-pressed:bg-blue-600 aria-pressed:text-white">
          {Icon && <Icon size={15} />}{text}
        </button>
      ))}
    </div>
  );
}

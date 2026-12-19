import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useTr } from '../../lib/i18n/uiText';

/**
 * Tabs used on every screen. They never wrap to a second line: when they do not fit,
 * the row scrolls horizontally, with arrow buttons and the mouse wheel, and the
 * active tab is kept in view.
 */
export function ScrollTabs<T extends string | boolean = string>({ tabs, active, onChange, label, className = 'mb-4' }: {
  tabs: { id: T; label: React.ReactNode; icon?: React.ComponentType<{ size?: number }> }[];
  active: T; onChange: (id: T) => void; label?: string; className?: string;
}) {
  const tr = useTr();
  const rowRef = useRef<HTMLDivElement>(null);
  const [overflow, setOverflow] = useState({ left: false, right: false });

  const measure = useCallback(() => {
    const row = rowRef.current;
    if (!row) return;
    const left = row.scrollLeft > 1;
    const right = row.scrollLeft + row.clientWidth < row.scrollWidth - 1;
    setOverflow(current => (current.left === left && current.right === right ? current : { left, right }));
  }, []);

  useEffect(() => {
    const row = rowRef.current;
    if (!row) return;
    measure();
    row.addEventListener('scroll', measure, { passive: true });
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(measure);
    observer?.observe(row);
    window.addEventListener('resize', measure);
    // A vertical wheel scrolls the row sideways while it has hidden tabs.
    const onWheel = (event: WheelEvent) => {
      if (row.scrollWidth <= row.clientWidth || Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return;
      const before = row.scrollLeft;
      row.scrollLeft += event.deltaY;
      if (row.scrollLeft !== before) event.preventDefault();
    };
    row.addEventListener('wheel', onWheel, { passive: false });
    return () => {
      row.removeEventListener('scroll', measure);
      row.removeEventListener('wheel', onWheel);
      observer?.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, [measure]);

  useEffect(() => {
    measure();
    const tab = rowRef.current?.querySelector<HTMLElement>('[aria-selected="true"]');
    tab?.scrollIntoView?.({ block: 'nearest', inline: 'nearest' });
  }, [active, tabs.length, measure]);

  const scrollBy = (direction: -1 | 1) => {
    const row = rowRef.current;
    if (!row) return;
    const distance = Math.max(row.clientWidth * 0.7, 120) * direction;
    if (typeof row.scrollBy === 'function') row.scrollBy({ left: distance, behavior: 'smooth' });
    else row.scrollLeft += distance;
  };

  const arrow = 'absolute top-0 z-10 flex h-[calc(100%-0.25rem)] w-8 items-center justify-center rounded-lg border border-slate-500/30 bg-white/95 text-slate-700 shadow-sm hover:bg-slate-100 dark:bg-slate-900/95 dark:text-slate-200 dark:hover:bg-slate-800';

  return (
    <div className={`relative shrink-0 ${className}`}>
      {overflow.left && (
        <button type="button" onClick={() => scrollBy(-1)} aria-label={tr('Scroll tabs left')} title={tr('Scroll tabs left')} className={`${arrow} left-0`}>
          <ChevronLeft size={16} />
        </button>
      )}
      <div ref={rowRef} role="tablist" aria-label={label}
        className={`flex flex-nowrap gap-2 overflow-x-auto pb-1 ${overflow.left ? 'pl-10' : ''} ${overflow.right ? 'pr-10' : ''}`}>
        {tabs.map(({ id, label: text, icon: Icon }) => (
          <button key={String(id)} type="button" role="tab" aria-selected={active === id} aria-pressed={active === id} onClick={() => onChange(id)}
            className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-500/30 px-4 py-2 text-sm font-bold aria-pressed:border-blue-600 aria-pressed:bg-blue-600 aria-pressed:text-white">
            {Icon && <Icon size={15} />}{text}
          </button>
        ))}
      </div>
      {overflow.right && (
        <button type="button" onClick={() => scrollBy(1)} aria-label={tr('Scroll tabs right')} title={tr('Scroll tabs right')} className={`${arrow} right-0`}>
          <ChevronRight size={16} />
        </button>
      )}
    </div>
  );
}

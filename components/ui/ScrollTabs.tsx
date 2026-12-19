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
  const containerRef = useRef<HTMLDivElement>(null);
  const rowRef = useRef<HTMLDivElement>(null);
  const [overflow, setOverflow] = useState({ left: false, right: false });

  const measure = useCallback(() => {
    const row = rowRef.current;
    if (!row) return;
    const availableWidth = containerRef.current?.clientWidth || row.clientWidth;
    const needsControls = row.scrollWidth > availableWidth + 1;
    const left = needsControls && row.scrollLeft > 1;
    const right = needsControls && row.scrollLeft + row.clientWidth < row.scrollWidth - 1;
    setOverflow(current => (current.left === left && current.right === right ? current : { left, right }));
  }, []);

  useEffect(() => {
    const row = rowRef.current;
    if (!row) return;
    measure();
    row.addEventListener('scroll', measure, { passive: true });
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(measure);
    observer?.observe(row);
    if (containerRef.current) observer?.observe(containerRef.current);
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

  const arrow = 'flex h-9 w-8 items-center justify-center rounded-md text-slate-500 transition-colors hover:bg-slate-500/10 hover:text-inherit disabled:opacity-30 disabled:hover:bg-transparent focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-500';

  return (
    <div ref={containerRef} className={`flex min-w-0 shrink-0 items-center gap-2 ${className}`}>
      <div ref={rowRef} role="tablist" aria-label={label}
        className="flex min-w-0 flex-1 flex-nowrap gap-2 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {tabs.map(({ id, label: text, icon: Icon }) => (
          <button key={String(id)} type="button" role="tab" aria-selected={active === id} aria-pressed={active === id} onClick={() => onChange(id)}
            className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-500/30 px-4 py-2 text-sm font-bold aria-pressed:border-blue-600 aria-pressed:bg-blue-600 aria-pressed:text-white">
            {Icon && <Icon size={15} />}{text}
          </button>
        ))}
      </div>
      {(overflow.left || overflow.right) && (
        <div className="flex shrink-0 items-center gap-0.5 rounded-lg border border-slate-500/25 bg-slate-500/5 p-0.5">
          <button type="button" disabled={!overflow.left} onClick={() => scrollBy(-1)} aria-label={tr('Scroll tabs left')} title={tr('Scroll tabs left')} className={arrow}>
            <ChevronLeft size={16} aria-hidden="true" />
          </button>
          <button type="button" disabled={!overflow.right} onClick={() => scrollBy(1)} aria-label={tr('Scroll tabs right')} title={tr('Scroll tabs right')} className={arrow}>
            <ChevronRight size={16} aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}

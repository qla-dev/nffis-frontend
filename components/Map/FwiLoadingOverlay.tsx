import { Loader2 } from 'lucide-react';
import { createPortal } from 'react-dom';

export function FwiLoadingOverlay({ label }: { label: string }) {
  return createPortal(
    <div role="status" className="pointer-events-none fixed left-1/2 top-1/2 z-[1900] flex max-w-[90vw] -translate-x-1/2 -translate-y-1/2 items-center gap-2 rounded-lg bg-slate-950/90 px-4 py-2 text-sm text-white shadow-lg">
      <Loader2 aria-hidden="true" size={16} className="shrink-0 motion-safe:animate-spin" />
      {label}
    </div>,
    document.body,
  );
}

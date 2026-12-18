import { Loader2 } from 'lucide-react';

export function FwiLoadingOverlay({ label }: { label: string }) {
  return (
    <div role="status" className="pointer-events-none absolute bottom-6 left-1/2 z-[1900] flex max-w-[90%] -translate-x-1/2 items-center gap-2 rounded-lg bg-slate-950/90 px-4 py-2 text-sm text-white">
      <Loader2 aria-hidden="true" size={16} className="shrink-0 motion-safe:animate-spin" />
      {label}
    </div>
  );
}

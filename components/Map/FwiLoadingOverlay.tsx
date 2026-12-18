import { Loader2 } from 'lucide-react';

export function FwiLoadingOverlay({ label }: { label: string }) {
  return <div role="status" className="pointer-events-none fixed inset-0 z-[10000] flex flex-col items-center justify-center gap-8 bg-slate-950/80 px-4 backdrop-blur-md">
    <div className="relative flex items-center justify-center" aria-hidden="true">
      <div className="absolute h-32 w-32 animate-pulse rounded-full bg-blue-600/20 blur-3xl" />
      <Loader2 size={64} className="relative animate-spin text-blue-500" strokeWidth={2.5} />
    </div>
    <p className="text-center text-3xl font-black uppercase tracking-widest text-white md:text-5xl">{label}</p>
  </div>;
}

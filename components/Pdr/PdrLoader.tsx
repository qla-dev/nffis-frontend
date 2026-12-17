import { Loader2 } from 'lucide-react';
import { useTr } from '../../lib/i18n/uiText';

export function PdrLoader() {
  const tr = useTr();
  return (
    <div role="status" className="grid h-full min-h-16 flex-1 place-items-center text-slate-400">
      <Loader2 aria-hidden="true" className="animate-spin" />
      <span className="sr-only">{tr('Loading...')}</span>
    </div>
  );
}

import { useState } from 'react';
import { Download, Loader2 } from 'lucide-react';
import { AUTH_INVALIDATED_EVENT } from '../../services/api';
import { Language } from '../../types';

export function AuthenticatedExport({ url, filename, format, language, className, children }: {
  url: string; filename: string; format: 'pdf' | 'json'; language: Language; className: string; children: React.ReactNode;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const messages = language === Language.BS ? {
    session: 'Sesija je istekla. Prijavite se ponovo i ponovite preuzimanje.',
    denied: 'Nemate dozvolu za preuzimanje ovog izvještaja.',
    failed: 'Izvještaj nije moguće preuzeti. Pokušajte ponovo.',
  } : language === Language.JA ? {
    session: 'セッションが切れました。再度ログインしてダウンロードしてください。',
    denied: 'このレポートをダウンロードする権限がありません。',
    failed: 'レポートをダウンロードできません。もう一度お試しください。',
  } : {
    session: 'Your session has expired. Sign in again and retry the download.',
    denied: 'You do not have permission to download this report.',
    failed: 'Unable to download the report. Please try again.',
  };
  async function download() {
    if (busy) return;
    setBusy(true); setError('');
    try {
      // Fetch retains the SPA referrer needed by Sanctum's stateful API
      // middleware. A noreferrer navigation does not establish that context.
      const response = await fetch(url, {
        credentials: 'include',
        headers: { Accept: 'application/json', 'X-Requested-With': 'XMLHttpRequest', 'Accept-Language': language },
      });
      if (response.status === 401 || response.status === 419) {
        window.dispatchEvent(new Event(AUTH_INVALIDATED_EVENT));
        throw new Error(messages.session);
      }
      if (response.status === 403) throw new Error(messages.denied);
      if (!response.ok || response.redirected) throw new Error(messages.failed);
      const type = response.headers.get('content-type') || '';
      if (!type.toLowerCase().includes(format === 'pdf' ? 'application/pdf' : 'application/json')) throw new Error(messages.failed);
      const blob = await response.blob();
      const objectUrl = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = objectUrl; link.download = filename;
      document.body.append(link); link.click(); link.remove();
      setTimeout(() => URL.revokeObjectURL(objectUrl), 60_000);
    } catch (reason) {
      setError(reason instanceof Error && Object.values(messages).includes(reason.message) ? reason.message : messages.failed);
    } finally { setBusy(false); }
  }
  return <span className="inline-flex flex-col items-start gap-1">
    <button type="button" disabled={busy} onClick={() => void download()} className={`${className} disabled:opacity-60`}>
      {busy ? <Loader2 size={13} className="animate-spin" /> : <Download size={13} />}{children}
    </button>
    {error && <span role="alert" className="max-w-xs text-xs text-red-500">{error}</span>}
  </span>;
}

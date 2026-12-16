import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { AuthenticatedExport } from '../components/Pdr/AuthenticatedExport';
import { AUTH_INVALIDATED_EVENT } from '../services/api';
import { Language } from '../types';

afterEach(() => { vi.restoreAllMocks(); vi.unstubAllGlobals(); });
const show = () => render(<AuthenticatedExport url="/api/reports/7/pdf" filename="incident-7.pdf" format="pdf" language={Language.EN} className="">PDF</AuthenticatedExport>);

describe('authenticated report export', () => {
  it('fetches with session credentials and downloads a PDF blob', async () => {
    const fetcher = vi.fn().mockResolvedValue(new Response('%PDF-1.4', { headers: { 'Content-Type': 'application/pdf' } }));
    vi.stubGlobal('fetch', fetcher);
    const create = vi.fn().mockReturnValue('blob:pdf');
    vi.stubGlobal('URL', Object.assign(URL, { createObjectURL: create, revokeObjectURL: vi.fn() }));
    const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
    show(); await userEvent.click(screen.getByRole('button', { name: 'PDF' }));
    await waitFor(() => expect(click).toHaveBeenCalledOnce());
    expect(fetcher).toHaveBeenCalledWith('/api/reports/7/pdf', expect.objectContaining({ credentials: 'include', headers: expect.objectContaining({ 'X-Requested-With': 'XMLHttpRequest' }) }));
    expect(create).toHaveBeenCalledOnce();
    expect(screen.queryByRole('alert')).toBeNull();
  });
  it('requests reauthentication for an expired session without downloading JSON', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('{"message":"Unauthenticated."}', { status: 401 })));
    const invalidated = vi.fn(); window.addEventListener(AUTH_INVALIDATED_EVENT, invalidated);
    try {
      show(); await userEvent.click(screen.getByRole('button', { name: 'PDF' }));
      expect(await screen.findByRole('alert')).toHaveTextContent('Sign in again');
      expect(invalidated).toHaveBeenCalledOnce();
    } finally { window.removeEventListener(AUTH_INVALIDATED_EVENT, invalidated); }
  });
  it('shows forbidden access without invalidating the session', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('', { status: 403 })));
    show(); await userEvent.click(screen.getByRole('button', { name: 'PDF' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('do not have permission');
  });
  it('does not download a login page or JSON returned instead of a PDF', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('{"message":"Unauthenticated."}', { headers: { 'Content-Type': 'application/json' } })));
    const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
    show(); await userEvent.click(screen.getByRole('button', { name: 'PDF' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Unable to download');
    expect(click).not.toHaveBeenCalled();
  });
});

import { afterEach, describe, expect, it, vi } from 'vitest';
import { Language } from '../types';
import { setUiLanguage } from '../lib/i18n/uiText';
import { apiFailureMessage, apiRequest } from '../services/api';

afterEach(() => { setUiLanguage(Language.EN); vi.unstubAllGlobals(); });

describe('API failure messages', () => {
  it('replaces bare server and gateway failures with guidance', () => {
    expect(apiFailureMessage(500, 'Server Error')).toBe('The NFFIS server could not complete the request (HTTP 500). Try again; if it keeps failing, report the time and the action to the administrator.');
    expect(apiFailureMessage(502)).toBe('The NFFIS server is temporarily unavailable (HTTP 502). Try again in a few minutes.');
    expect(apiFailureMessage(419, 'CSRF token mismatch.')).toBe('Your session has expired. Reload the page and try again.');
    expect(apiFailureMessage(429, 'Too Many Attempts.')).toContain('Wait a minute');
  });

  it('keeps validation and permission messages from the API', () => {
    expect(apiFailureMessage(422, 'The name field is required.')).toBe('The name field is required.');
    expect(apiFailureMessage(403)).toBe('API request failed with 403.');
  });

  it('explains a network failure but passes a cancellation through', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')));
    await expect(apiRequest('/ping')).rejects.toThrow('The NFFIS server could not be reached. Check the internet connection and try again.');
    const abort = Object.assign(new Error('aborted'), { name: 'AbortError' });
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(abort));
    await expect(apiRequest('/ping')).rejects.toMatchObject({ name: 'AbortError' });
  });

  it('shows the messages in Bosnian and Japanese', async () => {
    setUiLanguage(Language.BS);
    expect(apiFailureMessage(503)).toBe('NFFIS server je privremeno nedostupan (HTTP 503). Pokušajte ponovo za nekoliko minuta.');
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('<html>Bad gateway</html>', { status: 502 })));
    await expect(apiRequest('/ping')).rejects.toThrow('NFFIS server je privremeno nedostupan (HTTP 502).');
    setUiLanguage(Language.JA);
    expect(apiFailureMessage(500)).toContain('NFFIS サーバーはリクエストを完了できませんでした');
  });
});

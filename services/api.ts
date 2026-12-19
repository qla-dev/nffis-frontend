import { tr } from '../lib/i18n/uiText';

const frontendHostname = typeof window === 'undefined' ? '' : window.location.hostname.toLowerCase();
const isNffisHost = frontendHostname === 'nffis.com' || frontendHostname.endsWith('.nffis.com');

// In development all requests go through Vite's proxy. This keeps the CSRF
// cookie accessible to localhost even when VITE_API_BASE_URL targets nffis.
// The proxy itself selects that configured target in vite.config.ts.
export const API_BASE_URL = isNffisHost
  ? 'https://api.nffis.com:81/api'
  : '/api';

const apiOrigin = API_BASE_URL.startsWith('http')
  ? new URL(API_BASE_URL).origin
  : window.location.origin;

export const AUTH_INVALIDATED_EVENT = 'nffis:auth-invalidated';

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
    public readonly errors: Record<string, string[]> = {},
  ) {
    super(message);
  }
}

/**
 * A server failure carries Laravel's bare "Server Error" or a gateway's HTML
 * page, neither of which tells the user what to do. Validation and permission
 * messages from the API are kept as they are.
 */
export function apiFailureMessage(status: number, message?: string): string {
  if (status === 419 || /CSRF token mismatch/i.test(message || '')) {
    return tr('Your session has expired. Reload the page and try again.');
  }
  if (status === 429) {
    return tr('Too many requests in a short time. Wait a minute and try again.');
  }
  if (status >= 500) {
    return status === 502 || status === 503 || status === 504
      ? tr('The NFFIS server is temporarily unavailable (HTTP {0}). Try again in a few minutes.', [status])
      : tr('The NFFIS server could not complete the request (HTTP {0}). Try again; if it keeps failing, report the time and the action to the administrator.', [status]);
  }
  return message || `API request failed with ${status}.`;
}

function cookieValue(name: string): string | null {
  const prefix = `${encodeURIComponent(name)}=`;
  const cookie = document.cookie.split('; ').find((item) => item.startsWith(prefix));

  return cookie ? decodeURIComponent(cookie.slice(prefix.length)) : null;
}

export async function ensureCsrfCookie(): Promise<void> {
  const response = await fetch(`${apiOrigin}/sanctum/csrf-cookie`, {
    credentials: 'include',
    headers: { Accept: 'application/json' },
  });

  if (!response.ok && response.status !== 204) {
    throw new ApiError('Unable to initialize the secure session.', response.status);
  }
}

export async function apiRequest<T>(path: string, init: RequestInit = {}): Promise<T> {
  const method = String(init.method || 'GET').toUpperCase();
  const mutating = !['GET', 'HEAD', 'OPTIONS'].includes(method);

  if (mutating) {
    await ensureCsrfCookie();
  }

  const csrfToken = mutating ? cookieValue('XSRF-TOKEN') : null;
  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...init,
      credentials: 'include',
      headers: {
        Accept: 'application/json',
        ...(init.body && !(init.body instanceof FormData) ? { 'Content-Type': 'application/json' } : {}),
        ...(csrfToken ? { 'X-XSRF-TOKEN': csrfToken } : {}),
        ...(init.headers || {}),
      },
    });
  } catch (reason) {
    // A cancelled request must still look cancelled to the caller.
    if ((reason as Error)?.name === 'AbortError') throw reason;
    throw new ApiError(tr('The NFFIS server could not be reached. Check the internet connection and try again.'), 0);
  }

  if (response.status === 401) {
    window.dispatchEvent(new Event(AUTH_INVALIDATED_EVENT));
  }

  if (!response.ok) {
    const body = await response.json().catch(() => ({})) as {
      message?: string;
      errors?: Record<string, string[]>;
    };

    throw new ApiError(apiFailureMessage(response.status, body.message), response.status, body.errors);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return response.json() as Promise<T>;
}

import { describe, expect, it, vi } from 'vitest';
import { isStaleChunkError, reloadForNewBuild } from '../lib/staleBuildReload';

function fakeWindow(href: string) {
  const store = new Map<string, string>();
  return {
    location: { href, replace: vi.fn() },
    sessionStorage: { getItem: (key: string) => store.get(key) ?? null, setItem: (key: string, value: string) => store.set(key, value) },
  } as unknown as Window & { location: { replace: ReturnType<typeof vi.fn> } };
}

describe('stale build reload', () => {
  it('recognises chunk load failures from each browser', () => {
    expect(isStaleChunkError(new TypeError('Failed to fetch dynamically imported module: https://nffis.com/dist/assets/PdrModule-DAR6LGZL.js'))).toBe(true);
    expect(isStaleChunkError(new TypeError('error loading dynamically imported module'))).toBe(true);
    expect(isStaleChunkError('Importing a module script failed.')).toBe(true);
    expect(isStaleChunkError(new Error('Network error'))).toBe(false);
  });

  it('reloads once with a fresh entry page and keeps the screen', () => {
    const win = fakeWindow('https://nffis.com/#/pdr/17');
    expect(reloadForNewBuild(win, 1_000_000)).toBe(true);
    expect(win.location.replace).toHaveBeenCalledWith('https://nffis.com/?build=1000000#/pdr/17');
    // A second failure right after the reload is a real error, not a stale tab.
    expect(reloadForNewBuild(win, 1_005_000)).toBe(false);
    expect(win.location.replace).toHaveBeenCalledTimes(1);
  });
});

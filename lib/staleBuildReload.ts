/**
 * After a deploy, a tab that still runs the previous build asks for code chunks
 * that no longer exist, and the screen it opens stays blank. Load the new build
 * once instead. The query value forces a fresh index.html even when the browser
 * cached the old one; the hash keeps the screen the user asked for.
 */
const RELOAD_KEY = 'nffis.staleBuildReloadAt';
const RELOAD_PARAM = 'build';
const MIN_INTERVAL_MS = 30_000;
const CHUNK_ERROR = /Failed to fetch dynamically imported module|error loading dynamically imported module|Importing a module script failed|Unable to preload CSS/i;

export function isStaleChunkError(reason: unknown): boolean {
  const message = reason instanceof Error ? reason.message : typeof reason === 'string' ? reason : '';
  return CHUNK_ERROR.test(message);
}

export function reloadForNewBuild(win: Window = window, now = Date.now()): boolean {
  let last = 0;
  try { last = Number(win.sessionStorage.getItem(RELOAD_KEY)) || 0; } catch { /* storage may be unavailable */ }
  // Stop after one try, so a chunk that is really missing cannot loop the page.
  if (now - last < MIN_INTERVAL_MS) return false;
  try { win.sessionStorage.setItem(RELOAD_KEY, String(now)); } catch { /* storage may be unavailable */ }
  const url = new URL(win.location.href);
  url.searchParams.set(RELOAD_PARAM, String(now));
  win.location.replace(url.toString());
  return true;
}

export function installStaleBuildReload(win: Window = window): void {
  win.addEventListener('vite:preloadError', (event) => {
    if (reloadForNewBuild(win)) event.preventDefault();
  });
  win.addEventListener('error', (event) => {
    if (isStaleChunkError(event.error ?? event.message)) reloadForNewBuild(win);
  });
  win.addEventListener('unhandledrejection', (event) => {
    if (isStaleChunkError(event.reason)) reloadForNewBuild(win);
  });
}

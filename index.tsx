
import React from 'react';
import ReactDOM from 'react-dom/client';
import { API_BASE_URL } from './services/api';
import { hasUsableMapboxToken, resolveMapboxAccessToken } from './lib/gis/mapRendererPoc';
import { installStaleBuildReload } from './lib/staleBuildReload';

installStaleBuildReload();

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error("Could not find root element to mount to");
}

const root = ReactDOM.createRoot(rootElement);
async function start() {
  if (!hasUsableMapboxToken(resolveMapboxAccessToken(import.meta.env.VITE_MAPBOX_ACCESS_TOKEN))) {
    try {
      const direct = `${API_BASE_URL}/map-configuration`;
      const response = API_BASE_URL.startsWith('https://')
        ? await fetch('/map-configuration.php', { signal: AbortSignal.timeout(5000) })
          .then(result => result.ok ? result : fetch(direct, { signal: AbortSignal.timeout(3000) }))
          .catch(() => fetch(direct, { signal: AbortSignal.timeout(3000) }))
        : await fetch(direct, { signal: AbortSignal.timeout(3000) });
      if (response.ok) {
        const { mapbox_public_token } = await response.json();
        const meta = document.querySelector<HTMLMetaElement>('meta[name="nffis-mapbox-token"]');
        if (meta && typeof mapbox_public_token === 'string' && hasUsableMapboxToken(mapbox_public_token)) meta.content = mapbox_public_token;
      }
    } catch {
      // Leaflet remains available if runtime configuration cannot be reached.
    }
  }
  const { default: App } = await import('./App');
  root.render(<React.StrictMode><App /></React.StrictMode>);
}

void start();

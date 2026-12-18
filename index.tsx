
import React from 'react';
import ReactDOM from 'react-dom/client';
import { API_BASE_URL } from './services/api';
import { hasUsableMapboxToken, resolveMapboxAccessToken } from './lib/gis/mapRendererPoc';

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error("Could not find root element to mount to");
}

const root = ReactDOM.createRoot(rootElement);
async function start() {
  if (!hasUsableMapboxToken(resolveMapboxAccessToken(import.meta.env.VITE_MAPBOX_ACCESS_TOKEN))) {
    try {
      const response = await fetch(`${API_BASE_URL}/map-configuration`, { signal: AbortSignal.timeout(3000) });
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

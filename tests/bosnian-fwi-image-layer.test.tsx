import { act, render } from '@testing-library/react';
import L from 'leaflet';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { BosnianFwiImageLayer } from '../components/Layers/FWI/BosnianFwiImageLayer';

const state = vi.hoisted(() => ({ map: null as L.Map | null }));
vi.mock('react-leaflet', () => ({ useMap: () => state.map }));

afterEach(() => {
  state.map?.remove();
  state.map = null;
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe('Bosnian FWI image lifecycle', () => {
  it('removes old image map listeners across repeated date changes and cancellation', () => {
    const container = document.createElement('div');
    const map = L.map(container, { zoomSnap: 0, zoomAnimation: false }).setView([44, 18], 7);
    state.map = map;
    vi.stubGlobal('URL', class extends URL {
      static createObjectURL = vi.fn(() => 'blob:weather');
      static revokeObjectURL = vi.fn();
    });
    const image = () => new Blob(['weather'], { type: 'image/png' });
    const props = { pane: 'overlayPane', visible: true, onReady: vi.fn(), onError: vi.fn() };
    const view = render(<BosnianFwiImageLayer {...props} image={image()} />);
    const layers = () => {
      const overlays: L.ImageOverlay[] = [];
      map.eachLayer(layer => { if (layer instanceof L.ImageOverlay) overlays.push(layer); });
      return overlays;
    };

    act(() => { layers()[0].fire('load'); });
    for (let index = 0; index < 3; index++) {
      view.rerender(<BosnianFwiImageLayer {...props} image={image()} />);
      expect(layers()).toHaveLength(2);
      act(() => { layers()[1].fire('load'); });
      expect(layers()).toHaveLength(1);
      expect(() => map.stop()).not.toThrow();
    }
    view.rerender(<BosnianFwiImageLayer {...props} image={image()} />);
    view.rerender(<BosnianFwiImageLayer {...props} image={image()} />);
    expect(() => map.stop()).not.toThrow();
    view.unmount();
    expect(layers()).toHaveLength(0);
    expect(() => map.stop()).not.toThrow();
  });
});

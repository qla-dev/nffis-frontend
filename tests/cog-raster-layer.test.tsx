import { act, render, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
const mocks = vi.hoisted(() => ({
  map: { on: vi.fn(), off: vi.fn(), getBounds: vi.fn() },
  create: vi.fn(), animate: vi.fn(),
}));
vi.mock('react-leaflet', () => ({ useMap: () => mocks.map }));
vi.mock('geotiff', () => ({ fromCustomClient: vi.fn(async () => ({})) }));
vi.mock('plotty', () => ({ addColorScale: vi.fn() }));
vi.mock('../lib/gis/leafletRasterOverlay', () => ({ createLeafletRasterOverlay: mocks.create }));
import { CogRasterLayer, FWI_COG_STYLE } from '../components/Map/layers/Rasters/CogRasterLayer';

const visible = new Set<Overlay>();
let overlays: Overlay[] = [];
let peakOpacity = 0;
let move: () => void;
let sequence = 0;
const trackOpacity = () => { peakOpacity = Math.max(peakOpacity, [...visible].reduce((sum, layer) => sum + layer.opacity, 0)); };
class Overlay {
  opacity = 0;
  handlers: Record<string, () => void> = {};
  release = vi.fn();
  layer = this;
  once(event: string, callback: () => void) { this.handlers[event] = callback; return this; }
  off() { this.handlers = {}; return this; }
  addTo() { visible.add(this); trackOpacity(); return this; }
  remove() { visible.delete(this); return this; }
  setOpacity(value: number) { this.opacity = value; trackOpacity(); return this; }
  readonly style = { transition: '' };
  getElement() { return { animate: mocks.animate, style: this.style }; }
}
beforeEach(() => {
  vi.stubGlobal('matchMedia', vi.fn(() => ({ matches: false })));
  visible.clear(); overlays = []; peakOpacity = 0;
  mocks.create.mockReset().mockImplementation(async () => {
    const overlay = new Overlay(); overlays.push(overlay); return overlay;
  });
  mocks.animate.mockReset().mockReturnValue({ cancel: vi.fn(), finished: new Promise(() => {}) });
  mocks.map.on.mockImplementation((_event, callback) => { move = callback; });
  const bounds = { getWest: () => 15, getEast: () => 20, getSouth: () => 42, getNorth: () => 46 };
  mocks.map.getBounds.mockReturnValue({ pad: () => bounds });
});
function show() {
  const onError = vi.fn();
  const view = render(<CogRasterLayer url={`/api/zoom-${sequence++}`} pane="overlayPane" style={{ scale: 'fwi', min: 0, max: 80 }} onError={onError} />);
  return { ...view, onError };
}
async function loadFirst() {
  await waitFor(() => expect(overlays).toHaveLength(1));
  act(() => overlays[0].handlers.load());
}

describe('raster zoom replacement', () => {
  it('fades the newly decoded FWI date without stacking it over the previous date', async () => {
    const view = render(<CogRasterLayer url="/api/fwi-first" pane="overlayPane" style={FWI_COG_STYLE} />);
    await loadFirst();
    await waitFor(() => expect(overlays[0].opacity).toBe(.78));
    view.rerender(<CogRasterLayer url="/api/fwi-next" pane="overlayPane" style={FWI_COG_STYLE} />);
    await waitFor(() => expect(overlays).toHaveLength(2));
    expect(visible.has(overlays[0])).toBe(true);
    expect(overlays[1].opacity).toBe(0);
    act(() => overlays[1].handlers.load());
    expect([...visible]).toEqual([overlays[1]]);
    expect(overlays[1].style.transition).toBe('opacity 200ms ease');
    await waitFor(() => expect(overlays[1].opacity).toBe(.78));
    expect(peakOpacity).toBeLessThanOrEqual(.78);
  });
  it('keeps the old image until decode, then swaps without stacking opacity or a cross-fade', async () => {
    show(); await loadFirst();
    act(() => move());
    await waitFor(() => expect(overlays).toHaveLength(2));
    expect(visible.has(overlays[0])).toBe(true);
    expect(overlays[1].opacity).toBe(0);
    act(() => overlays[1].handlers.load());
    expect([...visible]).toEqual([overlays[1]]);
    expect(overlays[0].release).toHaveBeenCalledOnce();
    expect(overlays[1].opacity).toBe(.78);
    expect(mocks.animate).not.toHaveBeenCalled();
    expect(peakOpacity).toBeLessThanOrEqual(.78);
  });

  it('removes a superseded pending viewport during rapid zoom and releases it once', async () => {
    show(); await loadFirst();
    act(() => move());
    await waitFor(() => expect(overlays).toHaveLength(2));
    const staleLoad = overlays[1].handlers.load;
    act(() => move());
    await waitFor(() => expect(overlays).toHaveLength(3));
    act(() => staleLoad());
    expect(visible.has(overlays[1])).toBe(false);
    expect(overlays[1].release).toHaveBeenCalledOnce();
    act(() => overlays[2].handlers.load());
    expect([...visible]).toEqual([overlays[2]]);
    expect(peakOpacity).toBeLessThanOrEqual(.78);
  });

  it('retains the last good raster if the replacement image fails', async () => {
    const view = show(); await loadFirst();
    act(() => move());
    await waitFor(() => expect(overlays).toHaveLength(2));
    act(() => overlays[1].handlers.error());
    expect([...visible]).toEqual([overlays[0]]);
    expect(overlays[0].opacity).toBe(.78);
    expect(overlays[1].release).toHaveBeenCalledOnce();
    expect(view.onError).toHaveBeenLastCalledWith('Unable to display raster image');
    view.unmount();
    expect(visible.size).toBe(0);
  });
});

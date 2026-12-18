import { describe, expect, it, vi } from 'vitest';
import { fetchWindGrid, WIND_REFRESH_MS, createWindSampler } from '../services/windService';

describe('live wind service', () => {
  it('interpolates the wind direction and omits masked cells', () => {
    const header = { nx: 3, ny: 2, lo1: 18, la1: 44, dx: .3, dy: .3 };
    const sample = createWindSampler([
      { header, data: [-10, -6, null, -10, -6, null] },
      { header, data: [2, 2, null, 6, 6, null] },
    ]);
    const wind = sample(18.15, 43.85);
    expect(wind?.[0]).toBeCloseTo(-8);
    expect(wind?.[1]).toBeCloseTo(4);
    expect(sample(18.45, 43.85)).toBeNull();
  });
  it('builds a leaflet-velocity u/v grid from Open-Meteo points', async () => {
    const fetchMock = vi.fn().mockImplementation(async (input: string | URL | Request) => {
      const url = new URL(String(input));
      const count = url.searchParams.get('latitude')!.split(',').length;
      const points = Array.from({ length: count }, (_, index) => ({
        current: index === 1
          ? { time: '2026-08-24T12:00', wind_speed_10m: null, wind_direction_10m: null }
          : { time: '2026-08-24T12:00', wind_speed_10m: 10, wind_direction_10m: 90 },
      }));
      return new Response(JSON.stringify(points), { status: 200 });
    });
    vi.stubGlobal('fetch', fetchMock);

    const [u, v] = await fetchWindGrid();
    expect(WIND_REFRESH_MS).toBe(600_000);
    expect(u.header).toMatchObject({ parameterNumber: 2, parameterNumberName: 'eastward_wind', parameterUnit: 'm.s-1' });
    expect(v.header).toMatchObject({ parameterNumber: 3, parameterNumberName: 'northward_wind' });
    expect(u.data[0]).toBe(-10);
    expect(v.data[0]).toBeCloseTo(0);
    expect(u.data[1]).toBe(0);
    expect(u.data).toHaveLength(Number(u.header.nx) * Number(u.header.ny));
  });

  it('keeps all interpolation corners near the BiH border', async () => {
    vi.stubGlobal('fetch', vi.fn().mockImplementation(async (input: string) => {
      const count = new URL(input).searchParams.get('latitude')!.split(',').length;
      return new Response(JSON.stringify(Array.from({ length: count }, () => ({
        current: { wind_speed_10m: 4, wind_direction_10m: 180 },
      }))));
    }));
    const sample = createWindSampler(await fetchWindGrid());
    expect(sample(15.8, 44.9)?.[1]).toBeCloseTo(4);
    expect(sample(16.15, 45.15)?.[1]).toBeCloseTo(4);
    expect(sample(19.5, 43.4)?.[1]).toBeCloseTo(4);
  });

  it('rejects API errors and incomplete point grids', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValueOnce(new Response('', { status: 503 })));
    await expect(fetchWindGrid()).rejects.toThrow('503');

    vi.stubGlobal('fetch', vi.fn().mockResolvedValueOnce(new Response(JSON.stringify([{ current: {} }]), { status: 200 })));
    await expect(fetchWindGrid()).rejects.toThrow(/returned 1 points, expected/);
  });
});


describe('live wind rendering', () => {
  it('reprojects existing geographic trails while the camera changes', async () => {
    const { mountWindParticles } = await import('../components/Map/layers/Wind/windParticles');
    let nextFrame: FrameRequestCallback = () => {};
    vi.stubGlobal('requestAnimationFrame', vi.fn((callback: FrameRequestCallback) => { nextFrame = callback; return 1; }));
    vi.stubGlobal('cancelAnimationFrame', vi.fn());
    const line = vi.fn();
    vi.stubGlobal('Path2D', class { moveTo = vi.fn(); lineTo = line; closePath = vi.fn(); });
    const context = { clearRect: vi.fn(), save: vi.fn(), restore: vi.fn(), clip: vi.fn(), stroke: vi.fn() };
    const contextSpy = vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(context as unknown as CanvasRenderingContext2D);
    const random = vi.spyOn(Math, 'random').mockReturnValue(.5);
    const fetchMock = vi.fn(async (input: string) => {
      const count = new URL(input).searchParams.get('latitude')!.split(',').length;
      return new Response(JSON.stringify(Array.from({ length: count }, () => ({
        current: { wind_speed_10m: 6, wind_direction_10m: 270 },
      }))));
    });
    vi.stubGlobal('fetch', fetchMock);
    const container = document.createElement('div');
    let offset = 17;
    let zoom = 100;
    let setBoundary!: (mask: GeoJSON.FeatureCollection) => void;
    const boundary = new Promise<GeoJSON.FeatureCollection>(resolve => { setBoundary = resolve; });
    const cleanup = mountWindParticles({
      container, size: () => ({ width: 100, height: 100 }),
      project: ({ lng, lat }) => ({ x: (lng - offset) * zoom, y: (44.5 - lat) * zoom }),
      unproject: (x, y) => ({ lng: offset + x / zoom, lat: 44.5 - y / zoom }),
    }, () => boundary);
    try {
      await vi.waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1));
      nextFrame(performance.now() + 50);
      expect(context.stroke).not.toHaveBeenCalled();
      setBoundary({ type: 'FeatureCollection', features: [{ type: 'Feature', properties: {}, geometry: {
        type: 'Polygon', coordinates: [[[16, 42], [20, 42], [20, 45], [16, 45], [16, 42]]],
      } }] });
      await vi.waitFor(() => {
        nextFrame(performance.now() + 100);
        expect(context.clearRect).toHaveBeenCalled();
      });
      nextFrame(performance.now() + 200);
      expect(line.mock.calls.length).toBeGreaterThan(50);
      expect(context.clip).toHaveBeenCalledWith(expect.any(Path2D), 'evenodd');
      expect(context.clip.mock.invocationCallOrder[0]).toBeLessThan(context.stroke.mock.invocationCallOrder[0]);
      line.mockClear();
      offset += .1;
      zoom = 125;
      nextFrame(performance.now() + 300);
      expect(line).toHaveBeenCalled();
      expect(fetchMock).toHaveBeenCalledTimes(1);
      expect(container.querySelectorAll('canvas')).toHaveLength(1);
    } finally {
      cleanup?.();
      contextSpy.mockRestore();
      random.mockRestore();
      vi.unstubAllGlobals();
    }
  });
});

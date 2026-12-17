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

  it('nulls wind cells outside a supplied country mask', async () => {
    vi.stubGlobal('fetch', vi.fn().mockImplementation(async (input: string | URL | Request) => {
      const count = new URL(String(input)).searchParams.get('latitude')!.split(',').length;
      return new Response(JSON.stringify(Array.from({ length: count }, () => ({
        current: { time: '2026-08-24T12:00', wind_speed_10m: 8, wind_direction_10m: 180 },
      }))), { status: 200 });
    }));
    const mask: GeoJSON.FeatureCollection = {
      type: 'FeatureCollection',
      features: [{ type: 'Feature', properties: {}, geometry: { type: 'Polygon', coordinates: [[[17, 43], [18, 43], [18, 44], [17, 44], [17, 43]]] } }],
    };

    const [u, v] = await fetchWindGrid(mask);
    expect(u.data.some((value) => value === null)).toBe(true);
    expect(u.data.some((value) => typeof value === 'number')).toBe(true);
    expect(v.data.map((value) => value === null)).toEqual(u.data.map((value) => value === null));
  });

  it('rejects API errors and incomplete point grids', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValueOnce(new Response('', { status: 503 })));
    await expect(fetchWindGrid()).rejects.toThrow('503');

    vi.stubGlobal('fetch', vi.fn().mockResolvedValueOnce(new Response(JSON.stringify([{ current: {} }]), { status: 200 })));
    await expect(fetchWindGrid()).rejects.toThrow(/returned 1 points, expected/);
  });
});

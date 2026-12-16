import { beforeEach, describe, expect, it, vi } from 'vitest';
const capture = vi.hoisted(() => ({ client: null as any, sourceOptions: null as any }));
vi.mock('geotiff', () => ({ fromCustomClient: vi.fn((client, options) => {
  capture.client = client; capture.sourceOptions = options; return Promise.resolve({});
}) }));
vi.mock('plotty', () => ({ addColorScale: vi.fn() }));
vi.mock('../lib/gis/leafletRasterOverlay', () => ({ createLeafletRasterOverlay: vi.fn() }));
import { preloadCogRaster } from '../components/Map/layers/Rasters/CogRasterLayer';
import { AUTH_INVALIDATED_EVENT } from '../services/api';

let sequence = 0;
function open() { preloadCogRaster(`/api/test-cog-${sequence++}`); return capture.client; }
beforeEach(() => { vi.stubGlobal('fetch', vi.fn()); });

describe('authenticated COG byte ranges', () => {
  it('retains cookies, range headers and bounded-block options', async () => {
    const client = open();
    vi.mocked(fetch).mockResolvedValue(new Response(new Uint8Array([73, 73, 42, 0]), { status: 206, headers: { 'Content-Range': 'bytes 0-3/100' } }));
    const response = await client.request({ headers: { Range: 'bytes=0-3' } });
    await response.getData();
    expect(fetch).toHaveBeenCalledWith(expect.stringContaining('/api/test-cog-'), expect.objectContaining({ credentials: 'include' }));
    const headers = vi.mocked(fetch).mock.calls[0][1]!.headers as Headers;
    expect(headers.get('Range')).toBe('bytes=0-3');
    expect(headers.get('X-Requested-With')).toBe('XMLHttpRequest');
    expect(capture.sourceOptions).toEqual(expect.objectContaining({ blockSize: 4194304, cacheSize: 4, allowFullFile: true }));
  });

  it('downloads a server without range support once and serves later slices locally', async () => {
    const client = open();
    vi.mocked(fetch).mockResolvedValue(new Response(new Uint8Array([73, 73, 42, 0, 65, 66]), { status: 200 }));
    await (await client.request({ headers: { Range: 'bytes=0-3' } })).getData();
    const second = await client.request({ headers: { Range: 'bytes=4-5' } });
    expect(new Uint8Array(await second.getData())).toEqual(new Uint8Array([65, 66]));
    expect(second.status).toBe(206);
    expect(second.getHeader('content-range')).toBe('bytes 4-5/6');
    expect(fetch).toHaveBeenCalledTimes(1);
  });

  it.each([[401, 'auth_required'], [419, 'auth_required'], [403, 'forbidden'], [404, 'missing_raster']])('preserves access errors for HTTP %s', async (status, message) => {
    const client = open();
    const invalidated = vi.fn();
    window.addEventListener(AUTH_INVALIDATED_EVENT, invalidated);
    vi.mocked(fetch).mockResolvedValue(new Response('', { status: Number(status) }));
    try {
      await expect(client.request({ headers: { Range: 'bytes=0-3' } })).rejects.toThrow(String(message));
      expect(invalidated).toHaveBeenCalledTimes(status === 401 || status === 419 ? 1 : 0);
    } finally { window.removeEventListener(AUTH_INVALIDATED_EVENT, invalidated); }
  });

  it('rejects HTML/login responses instead of treating them as a raster', async () => {
    const client = open();
    vi.mocked(fetch).mockResolvedValue(new Response('<html>Login</html>', { status: 200, headers: { 'Content-Type': 'text/html' } }));
    await expect((await client.request({ headers: { Range: 'bytes=0-63' } })).getData()).rejects.toThrow('not a TIFF');
  });
});

import { beforeEach, describe, expect, it, vi } from 'vitest';
const mocks = vi.hoisted(() => ({ overlay: vi.fn(() => ({})), render: vi.fn(), plot: vi.fn(), fromBuffer: vi.fn() }));
vi.mock('leaflet', () => ({ default: { imageOverlay: mocks.overlay } }));
vi.mock('geotiff', () => ({ fromArrayBuffer: mocks.fromBuffer }));
vi.mock('plotty', () => ({ plot: class { constructor(options: unknown) { mocks.plot(options); } render() { mocks.render(); } } }));
import { createLeafletRasterOverlay } from '../lib/gis/leafletRasterOverlay';

const options = { colorScale: 'vegetation', displayMin: -1, displayMax: 1, opacity: .8 };
function source() {
  const image = { getWidth: () => 4000, getHeight: () => 3000, getBoundingBox: () => [15, 42, 20, 46],
    getGeoKeys: () => ({ GeographicTypeGeoKey: 4326 }), getGDALNoData: () => -9999 };
  return { getImage: vi.fn(async () => image), readRasters: vi.fn(async () => [new Float32Array([.5, -9999])]) };
}
type Source = Parameters<typeof createLeafletRasterOverlay>[0];
beforeEach(() => {
  vi.clearAllMocks();
  vi.spyOn(HTMLCanvasElement.prototype, 'toBlob').mockImplementation(callback => callback(new Blob(['pixels'])));
  vi.stubGlobal('URL', Object.assign(URL, { createObjectURL: vi.fn().mockReturnValueOnce('blob:first').mockReturnValue('blob:second'), revokeObjectURL: vi.fn() }));
});

describe('COG overview rendering', () => {
  it('selects a screen-sized TIFF-level read instead of decoding a native-resolution image', async () => {
    const tiff = source();
    await createLeafletRasterOverlay(tiff as unknown as Source, options);
    expect(tiff.readRasters).toHaveBeenCalledWith({ samples: [0], bbox: [15, 42, 20, 46], width: 1024, height: 768, resampleMethod: 'nearest' });
    expect(mocks.plot).toHaveBeenCalledWith(expect.objectContaining({ noDataValue: -9999, domain: [-1, 1], clampLow: true, clampHigh: true }));
    expect(mocks.overlay).toHaveBeenCalledWith('blob:first', [[42, 15], [46, 20]], expect.anything());
  });

  it('reads native-resolution detail within a zoomed viewport', async () => {
    const tiff = source();
    await createLeafletRasterOverlay(tiff as unknown as Source, { ...options, viewport: { west: 17, south: 43, east: 17.1, north: 43.1 } });
    expect(tiff.readRasters).toHaveBeenCalledWith(expect.objectContaining({ bbox: [17, 43, 17.1, 43.1], width: 80, height: 75 }));
    expect(mocks.overlay).toHaveBeenCalledWith('blob:first', [[43, 17], [43.1, 17.1]], expect.anything());
  });

  it('reuses rendered pixels but gives each overlay an independent object URL', async () => {
    const tiff = source();
    const first = await createLeafletRasterOverlay(tiff as unknown as Source, options);
    const second = await createLeafletRasterOverlay(tiff as unknown as Source, { ...options, opacity: .4 });
    expect(tiff.readRasters).toHaveBeenCalledTimes(1);
    first.release();
    expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:first');
    expect(URL.revokeObjectURL).not.toHaveBeenCalledWith('blob:second');
    second.release();
    expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:second');
  });

  it('does not reuse pixels after a style or viewport change', async () => {
    const tiff = source();
    await createLeafletRasterOverlay(tiff as unknown as Source, options);
    await createLeafletRasterOverlay(tiff as unknown as Source, { ...options, displayMin: 0 });
    await createLeafletRasterOverlay(tiff as unknown as Source, { ...options, viewport: { west: 17, south: 43, east: 18, north: 44 } });
    expect(tiff.readRasters).toHaveBeenCalledTimes(3);
  });

  it('retries failed reads and avoids downloading tiles outside the raster extent', async () => {
    const tiff = source();
    tiff.readRasters.mockRejectedValueOnce(new Error('Temporary fetch failure'));
    await expect(createLeafletRasterOverlay(tiff as unknown as Source, options)).rejects.toThrow('Temporary fetch failure');
    await createLeafletRasterOverlay(tiff as unknown as Source, options);
    await createLeafletRasterOverlay(tiff as unknown as Source, { ...options, viewport: { west: 30, south: 50, east: 31, north: 51 } });
    expect(tiff.readRasters).toHaveBeenCalledTimes(2);
  });
});

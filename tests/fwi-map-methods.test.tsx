import React from 'react';
import { act, render, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { MapLayer } from '../types';
const { surface, savedImage, cogRaster, products, datasetFeatures } = vi.hoisted(() => ({ surface: vi.fn(), savedImage: vi.fn(), cogRaster: vi.fn(), products: vi.fn(), datasetFeatures: vi.fn() }));
vi.mock('../services/fwiCalculationService', () => ({ fetchBosnianFwiSurface: surface, fetchBosnianFwiImage: savedImage, sarajevoDate: () => '2026-10-09' }));
vi.mock('../lib/gis/mapboxRasterImage', () => ({ renderFwiCogForMapbox: cogRaster }));
vi.mock('../services/fireMonitoringService', async original => ({ ...await original<typeof import('../services/fireMonitoringService')>(), fetchFireIntelligenceProducts: products }));
vi.mock('../services/datasetService', async original => ({ ...await original<typeof import('../services/datasetService')>(), fetchDatasetLayerFeatures: datasetFeatures }));
import { MapboxOperationalLayers } from '../components/Map/MapboxOperationalLayers';
function props(layer: MapLayer) {
  return {
    map: { style: {}, getLayer: vi.fn(), getSource: vi.fn(), addSource: vi.fn(), addLayer: vi.fn(), on: vi.fn(), off: vi.fn() },
    activeLayers: new Set([layer]), canViewFwi: true, canViewAws: false, canViewFireMonitoring: false, canViewMapLayers: false,
    geoEditorMode: 'view', geoEditorShowDraft: false, geoEditorFeatures: [], geoEditorDrawing: [],
    createMarker: vi.fn(), createPopup: vi.fn(), onGeoEditorDrawingChange: vi.fn(), onGeoEditorFeaturesChange: vi.fn(),
  } as unknown as React.ComponentProps<typeof MapboxOperationalLayers>;
}
beforeEach(() => {
  vi.stubGlobal('URL', class extends URL {
    static createObjectURL = vi.fn(() => 'blob:saved-map');
    static revokeObjectURL = vi.fn();
  });
});
const image = () => ({ url: 'blob:test', coordinates: [[15,45],[20,45],[20,42],[15,42]], release: vi.fn() });
describe('FWI method separation on native maps', () => {
  it.each([[MapLayer.FWI_ANGSTROM, 'ANGSTROM'], [MapLayer.FWI_GFI, 'GFDI'], [MapLayer.FWI_KBDI, 'KBDI']] as const)('renders the selected %s raster using its own scale', async (layer, type) => {
    cogRaster.mockResolvedValue(image());
    const p = props(layer);
    render(<MapboxOperationalLayers {...p} selectedFwiProductId={52} fwiDate="2026-09-20" />);
    await waitFor(() => expect(p.map.addSource).toHaveBeenCalled());
    expect(cogRaster).toHaveBeenCalledWith('/api/fire-intelligence/products/52/artifact/cog', expect.any(AbortSignal), type, undefined);
    expect(surface).not.toHaveBeenCalled();
    expect(products).not.toHaveBeenCalled();
  });

  it('displays the saved Bosnian PNG without fetching boundary geometry', async () => {
    const points = [{ id: '1', lat: 44, lng: 18, fwi: 9 }];
    surface.mockResolvedValue(points); savedImage.mockResolvedValue(new Blob([], { type: 'image/png' }));
    const p = props(MapLayer.FWI_BOSNIAN);
    const view = render(<MapboxOperationalLayers {...p} fwiDate="2026-09-20" bosnianBoundaryLayerId={7} />);
    await waitFor(() => expect(p.map.addSource).toHaveBeenCalled());
    expect(surface).toHaveBeenCalledWith('2026-09-20');
    expect(savedImage).toHaveBeenCalledWith('2026-09-20', expect.any(AbortSignal));
    expect(datasetFeatures).not.toHaveBeenCalled();
    expect(p.map.addSource).toHaveBeenCalledWith(expect.any(String), expect.objectContaining({ url: 'blob:saved-map' }));
    expect(cogRaster).not.toHaveBeenCalled();
    expect(products).not.toHaveBeenCalled();
    view.unmount();
  });
  it('keeps Bosnian loading active until the new raster source is ready', async () => {
    surface.mockResolvedValue([{ id: '1', lat: 44, lng: 18, fwi: 9 }]);
    savedImage.mockResolvedValue(new Blob([], { type: 'image/png' }));
    const p = props(MapLayer.FWI_BOSNIAN);
    const loading = vi.fn();
    const frameReady = vi.fn();
    const map = Object.assign(p.map, {
      isSourceLoaded: vi.fn(() => true), setPaintProperty: vi.fn(), removeLayer: vi.fn(), removeSource: vi.fn(),
    });
    vi.mocked(map.getLayer).mockImplementation(id => id ? {} as ReturnType<typeof map.getLayer> : undefined);
    const view = render(<MapboxOperationalLayers {...p} fwiDate="2026-09-20" onFwiLoadingChange={loading} onBosnianFrameReady={frameReady} />);
    await waitFor(() => expect(map.addSource).toHaveBeenCalledTimes(1));
    const complete = (index: number) => {
      const sourceId = vi.mocked(map.addSource).mock.calls[index][0];
      const listener = vi.mocked(map.on).mock.calls.filter(([event]) => event === 'sourcedata')[index][1];
      act(() => (listener as unknown as (event: { sourceId: string }) => void)({ sourceId }));
    };
    expect(loading.mock.lastCall).toEqual([true]);
    complete(0);
    expect(loading.mock.lastCall).toEqual([false]);
    view.rerender(<MapboxOperationalLayers {...p} fwiDate="2026-09-21" onFwiLoadingChange={loading} onBosnianFrameReady={frameReady} />);
    await waitFor(() => expect(map.addSource).toHaveBeenCalledTimes(2));
    expect(loading.mock.lastCall).toEqual([true]);
    expect(frameReady.mock.lastCall).toEqual(['2026-09-20']);
    complete(1);
    expect(frameReady.mock.lastCall).toEqual(['2026-09-21']);
    expect(loading.mock.lastCall).toEqual([false]);
  });

  it('renders only the selected Canadian COG without calling the original calculation', async () => {
    cogRaster.mockResolvedValue(image());
    const boundary = { type: 'FeatureCollection', features: [] };
    datasetFeatures.mockResolvedValue(boundary);
    const p = props(MapLayer.FIRE_INTELLIGENCE_FWI);
    render(<MapboxOperationalLayers {...p} bosnianBoundaryLayerId={7} selectedFwiProductId={42} fwiDate="2026-09-20" />);
    await waitFor(() => expect(p.map.addSource).toHaveBeenCalled());
    expect(cogRaster).toHaveBeenCalledWith('/api/fire-intelligence/products/42/artifact/cog', expect.any(AbortSignal), 'FWI', boundary);
    expect(surface).not.toHaveBeenCalled();
  });
  it('reports absent historical COGs instead of substituting a mock heatmap or latest date', async () => {
    const p = props(MapLayer.FIRE_INTELLIGENCE_FWI);
    const error = vi.fn();
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    render(<MapboxOperationalLayers {...p} fwiDate="2026-09-20" onFwiError={error} />);
    await waitFor(() => expect(error).toHaveBeenCalledWith('No Canadian FWI COG is saved for the selected date.'));
    expect(p.map.addSource).not.toHaveBeenCalled();
    expect(products).not.toHaveBeenCalled();
    expect(cogRaster).not.toHaveBeenCalled();
  });
});

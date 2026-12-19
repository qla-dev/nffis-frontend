import React from 'react';
import { render } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Language, MapLayer } from '../types';
import { PROTECTED_AREAS_DATA } from '../constants';
import { setUiLanguage } from '../lib/i18n/uiText';
import { protectedAreaCollection, protectedAreaLabel } from '../lib/gis/protectedAreas';
import { MapboxOperationalLayers } from '../components/Map/MapboxOperationalLayers';

afterEach(() => setUiLanguage(Language.EN));

describe('protected areas layer', () => {
  it('draws each area as a closed circle of its own size', () => {
    const collection = protectedAreaCollection();
    expect(collection.features).toHaveLength(PROTECTED_AREAS_DATA.length);
    const sutjeska = collection.features.find(feature => feature.properties.name === 'Sutjeska National Park')!;
    const ring = sutjeska.geometry.coordinates[0];
    expect(ring[0]).toEqual(ring[ring.length - 1]);
    // 175 km² gives a radius of about 7.46 km: 0.067° of latitude.
    const north = Math.max(...ring.map(([, lat]) => lat));
    expect(north - 43.3333).toBeCloseTo(7.4637 / 111.195, 3);
  });

  it('labels the designation in the selected language', () => {
    const area = { name: 'Una National Park', type: 'National Park', areaSqKm: 198 };
    setUiLanguage(Language.BS);
    expect(protectedAreaLabel(area)).toBe('Una National Park · Nacionalni park · 198 km²');
    setUiLanguage(Language.JA);
    expect(protectedAreaLabel(area)).toBe('Una National Park · 国立公園 · 198 km²');
  });

  it('adds and removes the areas on the GL map', () => {
    const sources = new Map<string, unknown>();
    const layers = new Set<string>();
    const map = {
      style: {}, isStyleLoaded: () => true,
      getSource: vi.fn((id: string) => sources.get(id)), getLayer: vi.fn((id: string) => layers.has(id) || undefined),
      addSource: vi.fn((id: string, source: unknown) => sources.set(id, source)), addLayer: vi.fn((layer: { id: string }) => layers.add(layer.id)),
      removeSource: vi.fn((id: string) => sources.delete(id)), removeLayer: vi.fn((id: string) => layers.delete(id)),
      on: vi.fn(), off: vi.fn(),
    };
    const props = {
      map, activeLayers: new Set([MapLayer.PROTECTED_AREAS]),
      canViewAws: false, canViewFbih: false, canViewRs: false, canViewFwi: false, canViewFireMonitoring: false, canViewMapLayers: true,
      useCyrillicStationNames: false, canAdjustAws: false, createMarker: vi.fn(), createPopup: vi.fn(),
      geoEditorMode: 'view', geoEditorShowDraft: false, geoEditorFeatures: [], geoEditorDrawing: [],
      onGeoEditorDrawingChange: vi.fn(), onGeoEditorFeaturesChange: vi.fn(),
    } as unknown as React.ComponentProps<typeof MapboxOperationalLayers>;
    const view = render(<MapboxOperationalLayers {...props} />);
    expect(sources.has('nffis-native-protected-areas')).toBe(true);
    expect([...layers]).toEqual(expect.arrayContaining(['nffis-native-protected-areas-fill', 'nffis-native-protected-areas-line']));
    view.rerender(<MapboxOperationalLayers {...props} activeLayers={new Set()} />);
    expect(sources.has('nffis-native-protected-areas')).toBe(false);
    expect(layers.size).toBe(0);
  });
});

import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import { MapControls } from '../components/Map/MapControls';
import { Language, MapLayer } from '../types';

it('lets users select all three supplementary rasters alongside the original and Canadian FWI', () => {
  const toggle = vi.fn();
  render(<MapControls
    activeLayers={new Set([MapLayer.FWI_BOSNIAN])} onToggleLayer={toggle}
    onSetBaseLayer={vi.fn()} isDarkMode showLegend={false}
    onToggleTheme={vi.fn()} onToggleLegend={vi.fn()} language={Language.EN}
    onFitBosnia={vi.fn()} canViewMapLayers canViewFwi canViewFireMonitoring canViewAws
  />);
  fireEvent.click(screen.getByRole('button', { name: 'FWI' }));
  expect(screen.getByRole('button', { name: 'Bosnian NFFIS FWI (original)' })).toBeVisible();
  expect(screen.getByRole('button', { name: 'Canadian FWI COG (EFFIS scale)' })).toBeVisible();
  for (const [name, layer] of [
    ['Angström index', MapLayer.FWI_ANGSTROM],
    ['Grass fire index (GFDI)', MapLayer.FWI_GFI],
    ['Keetch–Byram drought index', MapLayer.FWI_KBDI],
  ] as const) {
    fireEvent.click(screen.getByRole('button', { name }));
    expect(toggle).toHaveBeenLastCalledWith(layer);
  }
});

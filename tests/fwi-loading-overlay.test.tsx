import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { FwiLoadingOverlay } from '../components/Map/FwiLoadingOverlay';
import { MapControls } from '../components/Map/MapControls';
import { TRANSLATIONS } from '../constants';
import { Language, MapLayer } from '../types';

describe('FWI map loader', () => {
  it.each([Language.BS, Language.EN, Language.JA])('renders a centered map scrim in %s', language => {
    const label = TRANSLATIONS[language].dashboard.loadingFwiRaster;
    const { container, unmount } = render(<FwiLoadingOverlay label={label} />);
    const status = screen.getByRole('status');
    expect(status).toHaveTextContent(label);
    const scrim = screen.getByTestId('fwi-map-scrim');
    expect(scrim.parentElement).toBe(container);
    expect(scrim).toHaveClass('absolute', 'inset-0', 'touch-none');
    expect(status).toHaveClass('absolute', 'left-1/2', 'top-1/2', '-translate-x-1/2', '-translate-y-1/2');
    unmount();
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });

  it('keeps the FWI dropdown open and disables method changes while its raster loads', () => {
    const toggle = vi.fn();
    const activeLayers = new Set([MapLayer.FWI_BOSNIAN]);
    const props = { activeLayers, onToggleLayer: toggle, onSetBaseLayer: vi.fn(), isDarkMode: true,
      onToggleTheme: vi.fn(), showLegend: true, onToggleLegend: vi.fn(), language: Language.EN,
      onFitBosnia: vi.fn(), canViewMapLayers: true, canViewFwi: true, canViewFireMonitoring: false, canViewAws: false };
    const { rerender } = render(<MapControls {...props} fwiLoading />);
    fireEvent.click(screen.getByTitle('FWI'));
    expect(screen.getByRole('status')).toHaveTextContent(TRANSLATIONS.en.dashboard.loadingFwiRaster);
    const canadian = screen.getByRole('button', { name: 'Canadian FWI COG (EFFIS scale)' });
    expect(canadian).toBeDisabled();
    fireEvent.click(canadian);
    expect(toggle).not.toHaveBeenCalled();
    rerender(<MapControls {...props} fwiLoading={false} />);
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
    fireEvent.click(canadian);
    expect(toggle).toHaveBeenCalledWith(MapLayer.FIRE_INTELLIGENCE_FWI);
  });
});

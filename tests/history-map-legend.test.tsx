import React from 'react';
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { HistoryMapLegend } from '../components/Pdr/HistoryMapLegend';
import { Language } from '../types';
import { historyText } from '../lib/pdr/historyText';
import { VEGETATION_RASTER_SCALES } from '../lib/gis/vegetationRasterScales';
import { EFFIS_FWI_COLOR_STOPS } from '../lib/fwi/effisFwiScale';
import { indexColorStops, type SupplementaryIndexType } from '../lib/fwi/supplementaryIndices';
import type { TimeSeriesLayer } from '../services/timeSeriesService';

const layer = (key: string): TimeSeriesLayer => ({ key, label: { en: key, bs: key }, type: key === 'hotspots' ? 'points' : 'raster', group: 'vegetation', dates: [] });
const cssColor = (hex: string) => `rgb(${[1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16)).join(', ')})`;
describe('History map legend', () => {
  it.each([Language.BS, Language.EN, Language.JA])('uses real vegetation palettes and localized explanations in %s', language => {
    const text = historyText(language).legend;
    const { rerender } = render(<HistoryMapLegend layer={layer('ndvi')} language={language} />);
    for (const [key, scale] of Object.entries(VEGETATION_RASTER_SCALES)) {
      rerender(<HistoryMapLegend layer={layer(key === 'dryness' ? 'vegetation-dryness' : key)} language={language} />);
      expect(screen.getByRole('region', { name: text.title })).not.toHaveTextContent(text.noData);
      const gradient = screen.getByTestId('history-legend-gradient').style.background;
      for (const color of scale.colors) expect(gradient).toContain(cssColor(color));
    }
    expect(screen.queryByText(text.relative)).toBeNull();
    expect(screen.queryByText(text.unitless)).toBeNull();
    expect(screen.getByTestId('history-map-legend').className).toContain('bottom-3 left-3');
    expect(screen.getByText(language === Language.BS ? '0,075' : '0.075')).toBeVisible();
  });
  it('updates language and layer on the mounted legend and uses the renderer index stops', () => {
    const { rerender } = render(<HistoryMapLegend layer={layer('fwi')} language={Language.EN} />);
    for (const stop of EFFIS_FWI_COLOR_STOPS) expect(screen.getByTestId('history-legend-gradient').style.background).toContain(cssColor(stop.color));
    for (const key of ['angstrom', 'gfdi', 'kbdi']) {
      rerender(<HistoryMapLegend layer={layer(key)} language={Language.JA} />);
      expect(screen.getByRole('region', { name: '地図の凡例' })).toBeVisible();
      for (const stop of indexColorStops(key.toUpperCase() as SupplementaryIndexType)) expect(screen.getByTestId('history-legend-gradient').style.background).toContain(cssColor(stop.color));
    }
    expect(screen.getByText(historyText(Language.JA).legend.deficit)).toBeVisible();
    rerender(<HistoryMapLegend layer={layer('angstrom')} language={Language.BS} />);
    expect(screen.getByTestId('history-map-legend').textContent).toContain('Viša opasnostNiža opasnost');
    rerender(<HistoryMapLegend layer={layer('hotspots')} language={Language.BS} />);
    expect(screen.getByText(historyText(Language.BS).legend.frp)).toBeVisible();
    expect(screen.queryByTestId('history-legend-gradient')).toBeNull();
  });
});

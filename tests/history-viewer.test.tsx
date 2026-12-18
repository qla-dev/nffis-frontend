import React from 'react';
import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { HistoryViewer } from '../components/Pdr/HistoryViewer';
import { Language } from '../types';
import * as service from '../services/timeSeriesService';
import { historyText } from '../lib/pdr/historyText';
import { localeFor } from '../lib/i18n/uiText';

vi.mock('react-leaflet', () => ({
  MapContainer: ({ children }: React.PropsWithChildren) => <div>{children}</div>,
  TileLayer: () => null, CircleMarker: () => null, Tooltip: () => null,
}));
vi.mock('../components/Pdr/PdrReportPage', () => ({
  ErrorBox: ({ message }: { message: string }) => <div role="alert">{message}</div>, errorText: (e: Error) => e.message,
}));
vi.mock('../components/Map/layers/Rasters/CogRasterLayer', () => ({
  FWI_COG_STYLE: { scale: 'fwi', min: 0, max: 80 },
  supplementaryIndexCogStyle: () => ({}),
  preloadCogRaster: vi.fn(),
  CogRasterLayer: ({ url, onError }: { url: string; onError: (message: string) => void }) =>
    <div data-testid="raster" data-url={url}><button onClick={() => onError('missing_raster')}>Simulate missing raster</button></div>,
}));
const model = (key: string, id: number): service.TimeSeriesLayer => ({
  key, label: { en: key.toUpperCase(), bs: key.toUpperCase() }, group: 'fire_danger', type: 'raster', availability: 'available',
  dates: [{ date: '2026-08-01', product_id: id, mean: 5, source: 'Open-Meteo', product_kind: 'historical_reanalysis' }, { date: '2026-08-03', product_id: id + 10, mean: 7 }],
});
function setup(language = Language.EN, refreshStatus: 'success' | 'failed' | 'running' = 'success') {
  vi.spyOn(service, 'fetchTimeSeriesCatalogue').mockResolvedValue({ data: [
    ...['fwi', 'angstrom', 'gfdi', 'kbdi'].map((key, i) => model(key, i + 1)),
    { key: 'ndvi', label: { en: 'NDVI', bs: 'NDVI' }, type: 'raster', group: 'vegetation', dates: [{ date: '2026-09-30', acquisition_date_range: ['2026-09-20', '2026-09-30'], source: 'Sentinel-2', quality: { fallback_fraction: 0.2, fallback_age_days: { newest: 40, oldest: 45 } }, freshness: { newest_age_days: 35, oldest_age_days: 45, state: 'stale', stale_after_days: 14 } }] },
    { key: 'fwi_aws', label: { en: 'AWS', bs: 'AWS' }, type: 'raster', group: 'fire_danger', availability: 'missing_station_inputs', dates: [] },
  ], meta: { date_from: '2026-01-01', date_to: '2026-11-04', timezone: 'Europe/Sarajevo', environment: 'pdrdev', demo_excluded: true,
    vegetation_refresh: { status: refreshStatus, started_at: '2026-11-04T08:00:00Z', finished_at: refreshStatus === 'running' ? null : '2026-11-04T09:00:00Z' } } });
  return render(<HistoryViewer language={language} isDarkMode={false} />);
}
const periodText = (language: Language) => {
  const format = new Intl.DateTimeFormat(language === Language.BS ? 'en-GB' : localeFor(language), { year: 'numeric', month: '2-digit', day: '2-digit' });
  return historyText(language).periodRange.replace('{start}', format.format(new Date('2026-09-20T00:00:00'))).replace('{end}', format.format(new Date('2026-09-30T00:00:00')));
};
describe('History catalogue and availability', () => {
  it.each([Language.BS, Language.EN, Language.JA])('explains older clear gap-fill observations in %s without implying a new acquisition', async language => {
    setup(language);
    await userEvent.click(await screen.findByRole('button', { name: /^NDVI1$/ }));
    expect(screen.getByText(historyText(language).gapFill.replace('{share}', '20'))).toBeVisible();
    expect(screen.getByText(historyText(language).gapFillAge.replace('{newest}', '40').replace('{oldest}', '45'))).toBeVisible();
    expect(screen.getByText(periodText(language))).toBeVisible();
  });
  it('shows and selects archived dates in day/month/year format in Bosnian', async () => {
    setup(Language.BS);
    const date = await screen.findByRole('textbox', { name: 'Datum' });
    expect(date).toHaveValue('03.08.2026');
    fireEvent.click(date);
    expect(screen.getByRole('dialog')).toHaveClass('nffis-calendar-light');
    fireEvent.change(date, { target: { value: '01.08.2026' } });
    expect(date).toHaveValue('01.08.2026');
    expect(screen.getByTestId('raster')).toHaveAttribute('data-url', '/api/fire-intelligence/products/1/artifact/cog');
  });
  it('allows all four indices and sends the selected date/product to the raster', async () => {
    setup();
    for (const [i, key] of ['FWI', 'ANGSTROM', 'GFDI', 'KBDI'].entries()) {
      await userEvent.click(await screen.findByRole('button', { name: new RegExp(`^${key}2$`) }));
      expect(screen.getByTestId('raster')).toHaveAttribute('data-url', `/api/fire-intelligence/products/${i + 11}/artifact/cog`);
    }
    fireEvent.change(screen.getByLabelText('Timeline'), { target: { value: '0' } });
    expect(screen.getByTestId('raster')).toHaveAttribute('data-url', '/api/fire-intelligence/products/4/artifact/cog');
    expect(screen.getByText(/Historical reanalysis/)).toBeVisible();
  });
  it('explains an empty AWS layer instead of disabling its selection or displaying a zero index', async () => {
    setup();
    await userEvent.click(await screen.findByRole('button', { name: /^AWS0$/ }));
    expect(screen.getByRole('status')).toHaveTextContent('No usable station archive');
    expect(screen.queryByTestId('raster')).toBeNull();
    expect(screen.queryByTestId('history-map-legend')).toBeNull();
    expect(screen.queryByText(/Development data/)).not.toBeInTheDocument();
  });
  it('shows the real satellite acquisition interval and handles raster failures visibly', async () => {
    setup();
    await userEvent.click(await screen.findByRole('button', { name: /^NDVI1$/ }));
    expect(screen.getByText(periodText(Language.EN))).toBeVisible();
    await userEvent.click(screen.getByRole('button', { name: 'Simulate missing raster' }));
    expect(screen.getByRole('alert')).toHaveTextContent('missing from this backend storage');
    expect(screen.queryByTestId('history-map-legend')).toBeNull();
    await userEvent.click(screen.getByRole('button', { name: /^FWI2$/ }));
    await waitFor(() => expect(screen.queryByRole('alert')).toBeNull());
    expect(screen.getByTestId('history-map-legend')).toBeVisible();
  });
  it('explains unavailable calendar days without silently switching to another day', async () => {
    setup(); await screen.findByTestId('raster');
    fireEvent.change(screen.getByLabelText('Date'), { target: { value: '02.08.2026' } });
    expect(screen.getByRole('alert')).toHaveTextContent('No archive is available for the selected date');
    fireEvent.blur(screen.getByLabelText('Date'));
    expect(screen.getByLabelText('Date')).toHaveValue('03.08.2026');
  });
  it('keeps the acquisition age visible when a refresh fails', async () => {
    setup(Language.EN, 'failed');
    await userEvent.click(await screen.findByRole('button', { name: /^NDVI1$/ }));
    expect(screen.getByText(/Newest imagery age: 35 days/)).toBeVisible();
    expect(screen.getByText(/Oldest imagery age: 45 days/)).toBeVisible();
    expect(screen.getByText(/last update failed/)).toBeVisible();
    expect(screen.getByTestId('raster')).toBeVisible();
  });
  it.each([Language.BS, Language.JA])('localizes the empty-layer explanation in %s', async language => {
    setup(language);
    await userEvent.click(await screen.findByRole('button', { name: /AWS/ }));
    expect(screen.getByRole('status')).toHaveTextContent(language === Language.BS ? 'georeferencirana mjerenja' : '位置情報付き');
  });
});

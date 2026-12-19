import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { Language } from '../types';
import { FWI_SAMPLE_LOCATIONS, fetchFwiWeather } from '../services/fwiCalculationService';
import FwiIndexStatistics from '../components/Statistics/FwiIndexStatistics';

vi.mock('../services/fwiCalculationService', async original => ({
  ...await original<typeof import('../services/fwiCalculationService')>(),
  fetchFwiWeather: vi.fn(),
}));

function mockWeather() {
  const date = '2026-10-09';
  const time = Array.from({ length: 96 }, (_, i) =>
    new Date(Date.parse(date + 'T00:00:00Z') + (i - 72) * 3600_000).toISOString().slice(0, 16));
  vi.mocked(fetchFwiWeather).mockResolvedValue({
    date, source: 'test', timezone: 'Europe/Sarajevo', historical: true,
    supplementary_settings: { mean_annual_rainfall_mm: 900 },
    data: [{ daily: { time: [date], precipitation_sum: [0] }, hourly: {
      time, temperature_2m: time.map(() => 25), relative_humidity_2m: time.map(() => 40),
      wind_speed_10m: time.map(() => 15), precipitation: time.map(() => 0),
    }}],
  });
  return date;
}

describe('Canadian FWI statistics', () => {
  it('loads the selected location and displays daily calculation values in a table', async () => {
    const date = mockWeather();
    render(<FwiIndexStatistics language={Language.EN} isDarkMode={false} initialDate={date} location={null} />);
    expect(await screen.findByRole('table', { name: 'Canadian inputs and intermediate values' })).toBeVisible();
    expect(screen.getByRole('columnheader', { name: 'Point FWI' })).toBeVisible();
    expect(screen.getAllByRole('row').length).toBeGreaterThan(2);
    fireEvent.change(screen.getByRole('combobox', { name: 'Location' }), { target: { value: '1' } });
    await waitFor(() => expect(fetchFwiWeather).toHaveBeenLastCalledWith([FWI_SAMPLE_LOCATIONS[1]], date, true));
    expect(await screen.findByRole('table')).toBeVisible();
  });
});


it('shows the inputs and calculated output for each additional statistics tab', async () => {
  const props = { language: Language.EN, isDarkMode: false, initialDate: mockWeather(), location: null };
  const view = render(<FwiIndexStatistics {...props} calculation="bosnian" />);
  await screen.findByRole('columnheader', { name: 'Dry days (< 2 mm)' });
  expect(screen.getByRole('columnheader', { name: 'Point FWI' })).toBeVisible();

  view.rerender(<FwiIndexStatistics {...props} calculation="ANGSTROM" />);
  expect(screen.getByRole('columnheader', { name: '13:00 humidity (%)' })).toBeVisible();
  expect(screen.getByRole('cell', { name: '2.200' })).toBeVisible();

  view.rerender(<FwiIndexStatistics {...props} calculation="GFDI" />);
  expect(screen.getByRole('columnheader', { name: 'Grass curing (%)' })).toBeVisible();
  expect(screen.getByRole('columnheader', { name: 'Grass fire index (GFDI)' })).toBeVisible();

  view.rerender(<FwiIndexStatistics {...props} calculation="KBDI" />);
  expect(screen.getByRole('columnheader', { name: 'Previous KBDI (mm)' })).toBeVisible();
  expect(screen.getByRole('cell', { name: '900.000' })).toBeVisible();
  expect(fetchFwiWeather).toHaveBeenCalledTimes(1);
});

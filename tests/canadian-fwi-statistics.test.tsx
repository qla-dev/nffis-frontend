import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { Language } from '../types';
import { FWI_SAMPLE_LOCATIONS, fetchFwiWeather } from '../services/fwiCalculationService';
import CanadianFwiStatistics from '../components/Statistics/CanadianFwiStatistics';

vi.mock('../services/fwiCalculationService', async original => ({
  ...await original<typeof import('../services/fwiCalculationService')>(),
  fetchFwiWeather: vi.fn(),
}));

describe('Canadian FWI statistics', () => {
  it('loads the selected location and displays daily calculation values in a table', async () => {
    const date = '2026-10-09';
    const time = Array.from({ length: 73 }, (_, i) => new Date(Date.parse(date + 'T12:00:00Z') - (72 - i) * 3600000).toISOString().slice(0,16));
    vi.mocked(fetchFwiWeather).mockResolvedValue({
      date, source: 'test', timezone: 'Europe/Sarajevo', historical: true,
      data: [{ daily: { time: [date], precipitation_sum: [0] }, hourly: {
        time, temperature_2m: time.map(() => 25), relative_humidity_2m: time.map(() => 40),
        wind_speed_10m: time.map(() => 15), precipitation: time.map(() => 0),
      }}],
    });
    render(<CanadianFwiStatistics language={Language.EN} isDarkMode={false} initialDate={date} location={null} />);
    expect(await screen.findByRole('table', { name: 'Canadian inputs and intermediate values' })).toBeVisible();
    expect(screen.getByRole('columnheader', { name: 'Point FWI' })).toBeVisible();
    expect(screen.getAllByRole('row').length).toBeGreaterThan(2);
    fireEvent.change(screen.getByRole('combobox', { name: 'Location' }), { target: { value: '1' } });
    await waitFor(() => expect(fetchFwiWeather).toHaveBeenLastCalledWith([FWI_SAMPLE_LOCATIONS[1]], date, true));
    expect(await screen.findByRole('table')).toBeVisible();
  });
});

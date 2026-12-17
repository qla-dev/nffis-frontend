import { render, screen, within } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import { LocationFwiReadout } from '../components/Map/LocationFwiReadout';
import { fetchFwiWeather, inspectFwiWeather, type FwiWeatherResponse } from '../services/fwiCalculationService';

vi.mock('../services/fwiCalculationService', async original => ({
  ...await original<typeof import('../services/fwiCalculationService')>(),
  fetchFwiWeather: vi.fn(),
  sarajevoDate: () => '2026-12-17',
}));

it('shows the same Bosnian FWI as the calculator for the clicked coordinates', async () => {
  const point = { name: 'Selected location', lat: 44.6365, lng: 17.8384 };
  const time = '2026-12-17T20:00';
  const response: FwiWeatherResponse = {
    date: '2026-12-17', historical: false, timezone: 'Europe/Sarajevo', source: 'Test forecast',
    data: [{
      current: { time },
      hourly: { time: [time], temperature_2m: [9], relative_humidity_2m: [45], wind_speed_10m: [13], precipitation: [0] },
      daily: { time: ['2026-12-16', '2026-12-17'], precipitation_sum: [0, 4] },
    }],
  };
  vi.mocked(fetchFwiWeather).mockResolvedValueOnce(response);
  const { container } = render(<LocationFwiReadout {...point} />);
  expect(await screen.findByText(/Observation time.*2026-12-17 20:00/)).toBeVisible();
  expect(fetchFwiWeather).toHaveBeenCalledWith([point], response.date);
  const expected = inspectFwiWeather(response.data[0], response).bosnian.fwi.toFixed(3);
  expect(within(container).getByText(expected)).toBeVisible();
});

import { cleanup, render, screen, within } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { formatUiNumber, setUiLanguage } from '../lib/i18n/uiText';
import { calculateSupplementary } from '../lib/fwi/supplementaryCalculations';
import { Language } from '../types';
import { LocationFwiReadout } from '../components/Map/LocationFwiReadout';
import { fetchFwiWeather, inspectFwiWeather, type FwiWeatherResponse } from '../services/fwiCalculationService';

vi.mock('../services/fwiCalculationService', async original => ({
  ...await original<typeof import('../services/fwiCalculationService')>(),
  fetchFwiWeather: vi.fn(),
  sarajevoDate: () => '2026-12-17',
}));

afterEach(() => { cleanup(); setUiLanguage(Language.EN); });

const point = { name: 'Selected location', lat: 44.6365, lng: 17.8384 };
const time = '2026-12-17T20:00';
const hours = ['2026-12-16', '2026-12-17'].flatMap(day => Array.from({ length: 24 }, (_, hour) => `${day}T${String(hour).padStart(2, '0')}:00`));
const response: FwiWeatherResponse = {
  date: '2026-12-17', historical: false, timezone: 'Europe/Sarajevo', source: 'Test forecast',
  data: [{
    current: { time },
    hourly: { time: hours, temperature_2m: hours.map(() => 24), relative_humidity_2m: hours.map(() => 45),
      wind_speed_10m: hours.map(() => 13), precipitation: hours.map(() => 0) },
    daily: { time: ['2026-12-16', '2026-12-17'], precipitation_sum: [0, 0] },
  }],
};

it.each([
  [Language.EN, 'Angström index', 'Keetch–Byram drought index (KBDI)', 'Grassland fire danger (GFDI)'],
  [Language.BS, 'Angströmov indeks', 'Keetch–Byram indeks suše (KBDI)', 'Opasnost od požara trave (GFDI)'],
  [Language.JA, 'Angström指数', 'Keetch–Byram干ばつ指数 (KBDI)', '草地火災危険度 (GFDI)'],
])('shows FWI components and all three location indices in %s', async (language, angstrom, drought, grass) => {
  setUiLanguage(language);
  vi.mocked(fetchFwiWeather).mockResolvedValueOnce(response);
  const { container } = render(<LocationFwiReadout {...point} />);
  await screen.findAllByText('FFMC');
  expect(container.querySelector(`time[datetime="${time}"]`)).toBeVisible();
  expect(fetchFwiWeather).toHaveBeenCalledWith([point], response.date);
  const expected = inspectFwiWeather(response.data[0], response);
  expect(within(container).getAllByText(formatUiNumber(expected.bosnian.fwi))[0]).toBeVisible();
  expect(screen.getAllByText('DSR')[0]).toBeVisible();
  const indices = calculateSupplementary(expected.supplementaryInputs);
  for (const [label, value, unit] of [[angstrom, indices.angstrom, ''], [drought, indices.kbdi?.kbdi, ' mm'], [grass, indices.gfdi, '']] as const) {
    expect(value).not.toBeNull();
    expect(within(screen.getByRole('heading', { name: label }).parentElement!).getByText(formatUiNumber(value) + unit)).toBeVisible();
  }
});

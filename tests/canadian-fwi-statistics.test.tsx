import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { Language } from '../types';
import { FWI_SAMPLE_LOCATIONS, fetchFwiWeather } from '../services/fwiCalculationService';
import { setUiLanguage } from '../lib/i18n/uiText';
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

it('uses the Flatpickr date range to show one result per day for every index', async () => {
  const date = mockWeather();
  const props = { language: Language.EN, isDarkMode: false, initialDate: date, location: null };
  const view = render(<FwiIndexStatistics {...props} />);
  await screen.findByRole('table');

  const from = screen.getByRole('textbox', { name: 'Date from' });
  fireEvent.click(from);
  const calendar = document.getElementById(from.getAttribute('aria-controls')!)!;
  expect(calendar).toHaveClass('open');
  const day = calendar.querySelector<HTMLElement>('[aria-label="8 October 2026"]')!;
  fireEvent.click(day);
  fireEvent.click(screen.getByRole('button', { name: 'Apply filters' }));

  await waitFor(() => expect(fetchFwiWeather).toHaveBeenLastCalledWith(
    [FWI_SAMPLE_LOCATIONS[0]], date, true, false, '2026-10-08',
  ));
  for (const calculation of ['canadian', 'bosnian', 'ANGSTROM', 'GFDI', 'KBDI'] as const) {
    view.rerender(<FwiIndexStatistics {...props} calculation={calculation} />);
    await screen.findByText(/^2026-10-08/);
    expect(screen.getByText(/^2026-10-09/)).toBeVisible();
    expect(screen.getAllByRole('row')).toHaveLength(3);
    if (calculation === 'canadian') {
      const rows = [...screen.getByRole('table').querySelectorAll('tbody tr')];
      const values = rows.map(row => Number(row.lastElementChild!.textContent));
      const latest = screen.getByText('Latest FWI').nextElementSibling!;
      const maximum = screen.getByText('Maximum FWI').nextElementSibling!;
      const average = screen.getByText('Average FWI').nextElementSibling!;
      expect(Number(latest.textContent)).toBe(values[1]);
      expect(Number(maximum.querySelector('strong')!.textContent)).toBe(Math.max(...values));
      const maxDate = values[0] > values[1] ? '2026-10-08' : '2026-10-09';
      expect(maximum.querySelector('time')).toHaveAttribute('datetime', maxDate);
      expect(Number(average.textContent)).toBeCloseTo((values[0] + values[1]) / 2, 2);
      expect(screen.queryByText(/Independent replay/)).not.toBeInTheDocument();
    }
  }
});

it('updates the date filter labels and calendar locale when the language changes', async () => {
  const props = { isDarkMode: false, initialDate: mockWeather(), location: null };
  const view = render(<FwiIndexStatistics {...props} language={Language.EN} />);
  await screen.findByRole('table');

  try {
    for (const [language, from, to, month] of [
      [Language.BS, 'Datum od', 'Datum do', 'Oktobar'],
      [Language.JA, '開始日', '終了日', '10月'],
      [Language.EN, 'Date from', 'Date to', 'October'],
    ] as const) {
      act(() => setUiLanguage(language));
      view.rerender(<FwiIndexStatistics {...props} language={language} />);
      const input = screen.getByRole('textbox', { name: from });
      expect(screen.getByRole('textbox', { name: to })).toBeVisible();
      fireEvent.click(input);
      const calendar = document.getElementById(input.getAttribute('aria-controls')!)!;
      expect(calendar.querySelector('select option:checked')).toHaveTextContent(month);
    }
  } finally {
    act(() => setUiLanguage(Language.EN));
  }
});

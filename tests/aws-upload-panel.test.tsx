import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { AwsUploadPanel } from '../components/AwsUploadPanel';
import { apiRequest } from '../services/api';

vi.mock('../services/api', () => ({ apiRequest: vi.fn() }));

describe('AWS upload drop zone', () => {
  it('uses one clickable drop zone without a visible file chooser', async () => {
    const user = userEvent.setup();
    render(<AwsUploadPanel isDarkMode={false} />);
    const input = screen.getByLabelText('AWS JSON, CSV or DAT file') as HTMLInputElement;
    const label = input.closest('label');
    expect(label).toHaveAttribute('for', input.id);
    expect(input).toHaveClass('sr-only');
    expect(screen.queryByText('Choose File')).not.toBeInTheDocument();

    const file = new File(['source,station_type,station,observed_at,tempC\nfbih,meteo,Stolac,2024-11-19T10:00:00+01:00,11.38'], 'stolac.csv', { type: 'text/csv' });
    await user.upload(input, file);
    await waitFor(() => expect(screen.getByText(/1 entries/)).toBeInTheDocument());

    fireEvent.drop(label!, { dataTransfer: { files: [file] } });
    await waitFor(() => expect(screen.getByText(/stolac.csv/)).toBeInTheDocument());
  });
});

it('switches stations and navigates between days with station measurements', async () => {
  vi.mocked(apiRequest).mockImplementation(async path => {
    if (path === '/aws/station-readings') return { data: [
      { station_key: 'Mostar', source: 'fbih', station_type: 'meteo' },
      { station_key: 'Stolac', source: 'raw', station_type: 'unclassified' },
    ] };
    const params = new URLSearchParams(path.split('?')[1]);
    const older = params.has('date');
    const raw = params.get('station') === 'Stolac';
    const date = older ? '2026-08-01' : '2026-08-03';
    return { date, previous_date: older ? null : '2026-08-01', next_date: older ? '2026-08-03' : null,
      data: [{ time: `${date}T12:00:00${raw ? '' : 'Z'}`, values: raw ? { temperature: 14, humidity: 60 } : { tempC: older ? 18 : 25, humidityPct: 70 } }],
    };
  });
  render(<AwsUploadPanel isDarkMode={false} />);
  fireEvent.click(screen.getByRole('button', { name: 'Daily AWS station readings' }));
  expect(await screen.findByRole('cell', { name: '25.000' })).toBeVisible();
  expect(screen.getByRole('columnheader', { name: 'Humidity (%)' })).toBeVisible();
  fireEvent.click(screen.getByRole('button', { name: 'Previous day with readings' }));
  expect(await screen.findByRole('cell', { name: '18.000' })).toBeVisible();
  fireEvent.change(screen.getByRole('combobox', { name: 'AWS station' }), { target: { value: '1' } });
  expect(await screen.findByRole('cell', { name: '14.000' })).toBeVisible();
  expect(screen.getByRole('columnheader', { name: 'Humidity' })).toBeVisible();
  await waitFor(() => expect(screen.getByRole('textbox', { name: 'Observation date' })).toHaveValue('03.08.2026'));
});

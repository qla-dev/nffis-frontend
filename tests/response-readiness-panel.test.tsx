import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ResponseReadinessPanel } from '../components/FireMonitoring/ResponseReadinessPanel';
import { showSuccess } from '../lib/swal';
import * as fireService from '../services/fireMonitoringService';

vi.mock('../lib/swal', () => ({ showSuccess: vi.fn() }));

vi.mock('../services/fireMonitoringService', () => ({
  fetchFireResponsePlan: vi.fn(), fetchFireResponsePlanVersion: vi.fn(),
  fireResponsePlanPdfUrl: (eventId: number, planId: number, lang: string) => `/api/fires/${eventId}/response-plan/${planId}/pdf?lang=${lang}`,
  createFireResponsePlan: vi.fn(), reviewFireResponsePlan: vi.fn(),
}));

const preview = {
  schema_version: 1, generated_at: '2026-09-25T08:00:00Z',
  decision_support_notice: 'Operator review is required.',
  access: { nearest_road: { distance_m: 750 }, nearest_water_source: { distance_m: 1200 } },
  ranked_stations: [{ id: 1, name: 'Station Centar', station_type: 'territorial', municipality: 'Centar', straight_line_distance_km: 4.2, travel_time_minutes: null, capacity: 12, capacity_source: 'reported', verification_status: 'reported' }],
  staging_candidates: [], exposure: null, warnings: ['Travel time unavailable.'], provenance: {},
};

describe('ResponseReadinessPanel', () => {
  beforeEach(() => {
    vi.mocked(showSuccess).mockClear();
    vi.mocked(fireService.fetchFireResponsePlan).mockResolvedValue({ data: null, preview });
    vi.mocked(fireService.createFireResponsePlan).mockResolvedValue({ data: { id: 9, fire_event_id: 4, version: 1, status: 'draft', plan: preview, created_at: '2026-09-25T08:00:00Z' } });
  });

  it('shows the server preview and creates a reviewable snapshot', async () => {
    const user = userEvent.setup();
    render(<ResponseReadinessPanel eventId={4} canManage />);
    expect(await screen.findByText('Station Centar')).toBeInTheDocument();
    expect(screen.getByText('750 m')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Save new plan snapshot' }));
    await waitFor(() => expect(fireService.createFireResponsePlan).toHaveBeenCalledWith(4));
    expect(await screen.findByRole('combobox', { name: 'Saved plan versions' })).toHaveValue('9');
    expect(screen.getByRole('status')).toHaveTextContent('Plan version 1 saved as a draft.');
    expect(showSuccess).toHaveBeenCalledWith('Plan snapshot saved', expect.stringContaining('Plan version 1 saved as a draft.'));
    expect(screen.getByRole('button', { name: 'Approve' })).toBeDisabled();
  });

  it('keeps the chosen station and allows a retry when saving fails', async () => {
    const user = userEvent.setup();
    vi.mocked(fireService.createFireResponsePlan).mockRejectedValueOnce(new Error('The selected station is unavailable.'));
    render(<ResponseReadinessPanel eventId={4} canManage />);
    const station = await screen.findByRole('combobox', { name: 'Response station' });
    await user.selectOptions(station, '1');
    const save = screen.getByRole('button', { name: 'Save new plan snapshot' });
    await user.click(save);
    expect(await screen.findByRole('alert')).toHaveTextContent('The selected station is unavailable.');
    expect(station).toHaveValue('1');
    expect(save).toBeEnabled();
    expect(showSuccess).not.toHaveBeenCalled();
    expect(fireService.createFireResponsePlan).toHaveBeenLastCalledWith(4, 1);
  });

  it('confirms approval of the saved version after review', async () => {
    const user = userEvent.setup();
    const draft = { id: 9, fire_event_id: 4, version: 3, status: 'draft' as const, plan: preview, created_at: preview.generated_at };
    vi.mocked(fireService.fetchFireResponsePlan).mockResolvedValueOnce({ data: draft, preview });
    vi.mocked(fireService.reviewFireResponsePlan).mockResolvedValueOnce({ data: { ...draft, status: 'approved' } });
    render(<ResponseReadinessPanel eventId={4} canManage />);
    await user.type(await screen.findByPlaceholderText('Required review evidence or operational note'), 'Reviewed');
    await user.click(screen.getByRole('button', { name: 'Approve' }));
    expect(await screen.findByRole('status')).toHaveTextContent('Plan version 3 approved.');
    expect(fireService.reviewFireResponsePlan).toHaveBeenCalledWith(4, 9, 'approved', 'Reviewed');
  });

  it('opens an older approved version and only offers PDF for approved plans', async () => {
    const user = userEvent.setup();
    const draft = { id: 10, fire_event_id: 4, version: 2, status: 'draft' as const, plan: preview, created_at: preview.generated_at };
    const approved = { ...draft, id: 9, version: 1, status: 'approved' as const, reviewed_at: preview.generated_at, review_note: 'Reviewed' };
    vi.mocked(fireService.fetchFireResponsePlan).mockResolvedValueOnce({ data: draft, preview, versions: [draft, approved] });
    vi.mocked(fireService.fetchFireResponsePlanVersion).mockResolvedValueOnce({ data: approved });
    render(<ResponseReadinessPanel eventId={4} canManage />);
    const history = await screen.findByRole('combobox', { name: 'Saved plan versions' });
    expect(history).toHaveValue('10');
    expect(screen.queryByRole('link', { name: 'Download PDF' })).not.toBeInTheDocument();
    await user.selectOptions(history, '9');
    expect(fireService.fetchFireResponsePlanVersion).toHaveBeenCalledWith(4, 9);
    expect(await screen.findByRole('link', { name: 'Download PDF' })).toHaveAttribute('href', '/api/fires/4/response-plan/9/pdf?lang=en');
    expect(screen.getByText('Reviewed')).toBeVisible();
    expect(screen.queryByRole('button', { name: 'Save new plan snapshot' })).not.toBeInTheDocument();
  });

  it('labels current mapped water separately from an approved snapshot without water', async () => {
    const savedPlan = { ...preview, access: { ...preview.access, nearest_water_source: null } };
    const approved = { id: 9, fire_event_id: 4, version: 1, status: 'approved' as const, plan: savedPlan, created_at: preview.generated_at };
    const current = { ...preview, access: { ...preview.access, nearest_water_source: {
      distance_m: 331, source: 'OpenStreetMap', properties: { name: 'Test reservoir' },
    } } };
    vi.mocked(fireService.fetchFireResponsePlan).mockResolvedValueOnce({ data: approved, preview: current, versions: [approved] });
    render(<ResponseReadinessPanel eventId={4} canManage />);
    expect(await screen.findByText('Nearby mapped water (current lookup)')).toBeVisible();
    expect(screen.getByText('Test reservoir')).toBeVisible();
    expect(screen.getByText('331 m straight-line distance')).toBeVisible();
    expect(screen.queryByText('OpenStreetMap')).not.toBeInTheDocument();
    expect(screen.queryByText('Firefighting access and water availability are unverified.')).not.toBeInTheDocument();
  });

  it('shows a failed preview request instead of loading indefinitely', async () => {
    vi.mocked(fireService.fetchFireResponsePlan).mockRejectedValueOnce(new Error('Server error (500)'));
    render(<ResponseReadinessPanel eventId={4} canManage />);
    expect(await screen.findByRole('alert')).toHaveTextContent('Server error (500)');
    expect(screen.queryByText('Building response-readiness preview...')).not.toBeInTheDocument();
  });
});

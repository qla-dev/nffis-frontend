import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const service = vi.hoisted(() => ({
  createDatasetPolygon: vi.fn(), fetchGeoSubmissions: vi.fn(), approveGeoSubmission: vi.fn(), rejectGeoSubmission: vi.fn(),
}));
const swal = vi.hoisted(() => ({
  confirmAction: vi.fn(async () => true), promptText: vi.fn(async () => 'Outside the burnt area'),
  showError: vi.fn(), showSuccess: vi.fn(), showWarning: vi.fn(),
}));
vi.mock('../services/datasetService', async (original) => ({ ...(await original<object>()), ...service }));
vi.mock('../lib/swal', () => swal);
// The map is replaced by a button that adds a vertex, so drawing can be driven from the test.
vi.mock('../components/Pdr/PerimeterMap', async (original) => ({
  ...(await original<object>()),
  PerimeterMap: ({ onAddVertex, label }: { onAddVertex?: (vertex: [number, number]) => void; label?: string }) => (
    <div aria-label={label}>{onAddVertex && <button type="button" onClick={() => onAddVertex([18.4 + Math.random() / 100, 43.85 + Math.random() / 100])}>add vertex</button>}</div>
  ),
}));

import GeoEditorPage from '../components/GeoEditor/GeoEditorPage';

const layers = [
  { id: 7, display_name: 'Burnt areas', geometry_family: 'polygon' },
  { id: 8, display_name: 'Roads', geometry_family: 'line' },
] as never[];

const pending = {
  id: 31, layer_id: 7, layer_name: 'Burnt areas', kind: 'create', name: 'Trebević north', status: 'pending',
  payload: { geometry: { type: 'Polygon', coordinates: [[[18.4, 43.8], [18.5, 43.8], [18.5, 43.9], [18.4, 43.8]]] } },
  submitted_by: 'Operator', reviewed_by: null, review_note: null, reviewed_at: null, feature_ids: null, created_at: '2026-12-18T12:00:00Z',
};

describe('Geoeditor page', () => {
  beforeEach(() => {
    Object.values(service).forEach(mock => mock.mockReset());
    Object.values(swal).forEach(mock => mock.mockClear());
    service.fetchGeoSubmissions.mockResolvedValue({ data: [pending], pending_count: 1, can_review: true });
  });

  it('sends a polygon drawn by a non-super-admin for approval', async () => {
    service.createDatasetPolygon.mockResolvedValue(null);
    render(<GeoEditorPage isDarkMode={false} layers={layers} canCreate canUpdate isSuperAdmin={false} onEditOnMap={vi.fn()} />);

    expect(screen.getByText(/sent to a super admin for approval/)).toBeInTheDocument();
    // Only polygon layers can receive polygons.
    expect(screen.queryByRole('option', { name: 'Roads' })).not.toBeInTheDocument();
    fireEvent.change(screen.getByTestId('geo-layer'), { target: { value: '7' } });
    fireEvent.change(screen.getByPlaceholderText(/Burnt area Trebević/), { target: { value: 'Zone A' } });
    for (let i = 0; i < 3; i++) fireEvent.click(screen.getByRole('button', { name: 'add vertex' }));
    fireEvent.click(screen.getByRole('button', { name: /Send for approval/ }));

    await waitFor(() => expect(service.createDatasetPolygon).toHaveBeenCalledWith(7, 'Zone A', expect.objectContaining({ type: 'Polygon' })));
    await waitFor(() => expect(swal.showSuccess).toHaveBeenCalledWith('Sent for approval', expect.any(String)));
  });

  it('lets a super admin approve or reject a pending polygon', async () => {
    service.approveGeoSubmission.mockResolvedValue({ data: { ...pending, status: 'approved' } });
    service.rejectGeoSubmission.mockResolvedValue({ data: { ...pending, status: 'rejected' } });
    render(<GeoEditorPage isDarkMode={false} layers={layers} canCreate canUpdate isSuperAdmin onEditOnMap={vi.fn()} />);

    fireEvent.click(await screen.findByRole('tab', { name: 'Approvals (1)' }));
    expect(await screen.findByRole('heading', { name: 'Trebević north' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /^Approve$/ }));
    await waitFor(() => expect(service.approveGeoSubmission).toHaveBeenCalledWith(31));

    fireEvent.click(screen.getByRole('button', { name: /^Reject$/ }));
    await waitFor(() => expect(service.rejectGeoSubmission).toHaveBeenCalledWith(31, 'Outside the burnt area'));
  });

  it('opens the map editor for the chosen layer from the Edit tab', () => {
    const onEditOnMap = vi.fn();
    render(<GeoEditorPage isDarkMode={false} layers={layers} canCreate canUpdate isSuperAdmin onEditOnMap={onEditOnMap} />);
    fireEvent.click(screen.getByRole('tab', { name: 'Edit' }));
    fireEvent.change(screen.getByTestId('geo-layer'), { target: { value: '7' } });
    fireEvent.click(screen.getByRole('button', { name: /Open in map editor/ }));
    expect(onEditOnMap).toHaveBeenCalledWith(7);
  });
});

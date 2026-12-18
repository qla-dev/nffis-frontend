import React from 'react';
import { render, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Language } from '../types';

const service = vi.hoisted(() => ({ getPdrReport: vi.fn(), calculatePdrReport: vi.fn() }));
vi.mock('../services/pdrService', async (original) => ({ ...(await original<object>()), ...service }));

import { PdrReportPage } from '../components/Pdr/PdrReportPage';

const permissions = { update: true, calculate: true, submit: true, delete: true, review: false };
const report = (calculated: boolean) => ({
  id: 12, title: 'DEMO', status: 'draft', jurisdiction: 'rs', perimeter_version: 1, perimeter_area_ha: 10,
  perimeter_geometry: { type: 'MultiPolygon', coordinates: [] }, calculated_at: calculated ? '2026-12-18T12:00:00Z' : null,
  results: null, metadata: {},
});

describe('PDR step 5', () => {
  beforeEach(() => { service.getPdrReport.mockReset(); service.calculatePdrReport.mockReset(); });

  it('runs the damage calculation once when an uncalculated report opens step 5', async () => {
    service.getPdrReport.mockResolvedValue({ data: report(false), permissions });
    service.calculatePdrReport.mockResolvedValue({});
    render(<PdrReportPage reportId={12} step={5} language={Language.EN} isDarkMode={false} />);
    await waitFor(() => expect(service.calculatePdrReport).toHaveBeenCalledWith(12));
    await waitFor(() => expect(service.getPdrReport).toHaveBeenCalledTimes(2));
    expect(service.calculatePdrReport).toHaveBeenCalledTimes(1);
  });

  it('does not recalculate a calculated report or calculate on another step', async () => {
    service.getPdrReport.mockResolvedValue({ data: report(true), permissions });
    const { unmount } = render(<PdrReportPage reportId={12} step={5} language={Language.EN} isDarkMode={false} />);
    await waitFor(() => expect(service.getPdrReport).toHaveBeenCalled());
    unmount();
    service.getPdrReport.mockResolvedValue({ data: report(false), permissions });
    render(<PdrReportPage reportId={12} step={4} language={Language.EN} isDarkMode={false} />);
    await waitFor(() => expect(service.getPdrReport).toHaveBeenCalledTimes(2));
    await new Promise(resolve => setTimeout(resolve, 50));
    expect(service.calculatePdrReport).not.toHaveBeenCalled();
  });
});

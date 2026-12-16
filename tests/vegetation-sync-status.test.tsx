import React from 'react';
import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { DataSyncStatus } from '../components/Pdr/DataSyncStatus';
import { Language } from '../types';
import { historyText } from '../lib/pdr/historyText';
import * as service from '../services/pdrService';
vi.mock('../components/Pdr/PdrReportPage', () => ({ ErrorBox: ({message}: {message: string}) => <div role="alert">{message}</div>, errorText: (e: Error) => e.message }));

describe('Vegetation quality failure', () => {
  it.each([Language.BS, Language.EN, Language.JA])('explains rejected coverage and retained raster in %s', async language => {
    vi.spyOn(service, 'listDataSyncRuns').mockResolvedValue({ sources: [], data: [{ id: 1, source: 'vegetation:bih', status: 'failed', started_at: '2026-11-10T04:00:00Z', finished_at: '2026-11-10T04:01:00Z', duration_ms: 60000, records_fetched: null, records_stored: 0, summary: null, error: 'National vegetation raster build failed: vegetation_coverage_regression: Vegetation coverage fell from 75% to 66%; keeping previous raster' }] });
    const { rerender } = render(<DataSyncStatus language={language} isDarkMode={false} />);
    expect(await screen.findByText(historyText(language).coverageRejected)).toBeVisible();
    expect(screen.getByText(historyText(language).syncStates.failed)).toBeVisible();
    expect(screen.queryByText(/vegetation_coverage_regression/)).toBeNull();
    rerender(<DataSyncStatus language={Language.JA} isDarkMode={false} />);
    expect(screen.getByText(historyText(Language.JA).coverageRejected)).toBeVisible();
  });
});

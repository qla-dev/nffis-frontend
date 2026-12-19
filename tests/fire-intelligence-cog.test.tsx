import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { FireIntelligenceOverview } from '../components/FireMonitoring/FireIntelligenceOverview';
import { setUiLanguage } from '../lib/i18n/uiText';
import { Language } from '../types';
import { fetchFireIntelligenceHealth, fetchFireIntelligenceProducts, fetchFuelModels } from '../services/fireMonitoringService';

vi.mock('geotiff', () => ({ fromArrayBuffer: vi.fn().mockRejectedValue(new Error('No preview in this test')) }));
vi.mock('../services/fireMonitoringService', async importOriginal => ({
  ...await importOriginal<typeof import('../services/fireMonitoringService')>(),
  fetchFireIntelligenceHealth: vi.fn(),
  fetchFuelModels: vi.fn(),
  fetchFireIntelligenceProducts: vi.fn(),
}));

const tiffResponse = () => new Response(new Uint8Array([73, 73, 42, 0]), { headers: { 'content-type': 'image/tiff' } });

describe('COG download', () => {
  beforeEach(() => {
    vi.mocked(fetchFireIntelligenceHealth).mockResolvedValue({
      readiness: { ready: true, blocking_gaps: [] },
      runs: { pending_review: 0, processing: 0, failed: 0 },
    } as Awaited<ReturnType<typeof fetchFireIntelligenceHealth>>);
    vi.mocked(fetchFuelModels).mockResolvedValue({ data: [] });
    vi.mocked(fetchFireIntelligenceProducts).mockResolvedValue({ data: [{
      id: 42, run_id: 1, index_type: 'FWI', forecast_day: 0, valid_at: '2026-12-16T12:00:00Z',
      artifact_urls: { cog: '/api/fire-intelligence/products/42/artifact/cog' },
    }] } as Awaited<ReturnType<typeof fetchFireIntelligenceProducts>>);
  });
  afterEach(() => {
    act(() => setUiLanguage(Language.EN));
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it('downloads the EFFIS-coloured TIFF via the authenticated application request', async () => {
    const fetchMock = vi.fn().mockImplementation(async () => tiffResponse());
    vi.stubGlobal('fetch', fetchMock);
    const BaseUrl = URL;
    const createObjectURL = vi.fn(() => 'blob:nffis-test');
    vi.stubGlobal('URL', Object.assign(class extends BaseUrl {}, { createObjectURL, revokeObjectURL: vi.fn() }));
    let filename = '';
    const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (this: HTMLAnchorElement) { filename = this.download; });
    render(<FireIntelligenceOverview isDarkMode={false} canRun={false} canReview={false} />);
    fireEvent.click(await screen.findByRole('button', { name: 'Download COG' }));
    await waitFor(() => expect(click).toHaveBeenCalledOnce());
    expect(fetchMock).toHaveBeenLastCalledWith(expect.stringMatching(/\/products\/42\/artifact\/cog-colour$/), expect.objectContaining({
      credentials: 'include', headers: expect.objectContaining({ 'X-Requested-With': 'XMLHttpRequest' }),
    }));
    expect(createObjectURL.mock.calls).toHaveLength(1);
    expect(filename).toBe('fwi-42-effis.tif');
  });

  it.each([
    [Language.BS, 'Preuzmi COG', 'Preuzimanje COG datoteke nije uspjelo. Pokušajte ponovo.'],
    [Language.EN, 'Download COG', 'Unable to download the COG. Please try again.'],
    [Language.JA, 'COGをダウンロード', 'COGをダウンロードできませんでした。もう一度お試しください。'],
  ])('shows a localized error when the %s download requires login', async (language, button, error) => {
    setUiLanguage(language);
    vi.stubGlobal('fetch', vi.fn(async (_url: string, request: RequestInit) =>
      request.signal ? tiffResponse() : new Response(null, { status: 401 })));
    render(<FireIntelligenceOverview isDarkMode={false} canRun={false} canReview={false} />);
    fireEvent.click(await screen.findByRole('button', { name: button }));
    expect(await screen.findByRole('alert')).toHaveTextContent(error);
  });
});

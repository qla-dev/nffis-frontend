import { afterEach, describe, expect, it } from 'vitest';
import { Language } from '../types';
import { setUiLanguage } from '../lib/i18n/uiText';
import { syncErrorMessage, syncErrorTechnicalLine, syncSummaryText } from '../lib/pdr/syncRunDetails';

const overpassBusy = 'HTTP request returned status code 502:\n# 502 Gateway Timeout\n\nThis Overpass API server is currently at capacity.';
const copernicusHtml = 'HTTP request returned status code 503:\n<!doctype html>\n<html lang="en">\n<head>';
const traceback = 'National vegetation raster build failed: Traceback (most recent call last):\n  File "/var/www/html/scripts/build.py", line 366';

afterEach(() => setUiLanguage(Language.EN));

describe('data sync run details', () => {
  it('replaces provider HTML and tracebacks with an actionable sentence', () => {
    expect(syncErrorMessage(overpassBusy)).toBe('The data provider was busy or unavailable (HTTP 502). The existing data was kept and the next scheduled run will try again.');
    expect(syncErrorMessage(copernicusHtml)).not.toMatch(/<|doctype/i);
    expect(syncErrorMessage('HTTP request returned status code 401:')).toContain('API key');
    expect(syncErrorMessage(traceback)).toBe('The processing script failed. The existing data was kept; the server log has the details.');
    expect(syncErrorTechnicalLine(copernicusHtml)).toBe('HTTP request returned status code 503:');
  });

  it('shows summaries as text instead of JSON', () => {
    expect(syncSummaryText({ output: '' })).toBe('');
    expect(syncSummaryText({ accepted: 3, duplicates: 1, outside: 0, terra: 2, aqua: 1 })).toBe('Accepted 3 · duplicates 1 · outside BiH 0');
    expect(syncSummaryText({ bbox: [18.41, 43.81, 18.47, 43.855] })).toContain('18.41–18.47° E');
    expect(syncSummaryText({ accepted: 3 })).not.toContain('{');
  });

  it('translates the messages to Bosnian and Japanese', () => {
    setUiLanguage(Language.BS);
    expect(syncErrorMessage(overpassBusy)).toContain('Pružalac podataka je bio zauzet');
    expect(syncSummaryText({ accepted: 3, duplicates: 1, outside: 0 })).toBe('Prihvaćeno 3 · duplikata 1 · izvan BiH 0');
    setUiLanguage(Language.JA);
    expect(syncErrorMessage(overpassBusy)).toContain('データ提供元');
    expect(syncSummaryText({ accepted: 3 })).toBe('採用 3');
  });
});

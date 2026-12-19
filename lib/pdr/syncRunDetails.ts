import { formatUiNumber, tr } from '../i18n/uiText';

/**
 * First line of a raw sync error without markup, kept for the tooltip so an
 * administrator can still see what the provider answered.
 */
export function syncErrorTechnicalLine(error: string): string {
  const line = error
    .replace(/<[^>]*>/g, ' ')
    .split(/\r?\n/)
    .map(part => part.replace(/^#\s*/, '').trim())
    .find(Boolean) ?? '';
  return line.length > 200 ? `${line.slice(0, 199)}…` : line;
}

/**
 * Translates a raw synchronisation error (an HTTP status with the provider's
 * HTML page, a cURL failure or a Python traceback) into a sentence an operator
 * can act on.
 */
export function syncErrorMessage(error: string): string {
  const status = Number(error.match(/status code (\d{3})/i)?.[1] ?? 0);
  if (status === 401 || status === 403) {
    return tr('The data provider refused access (HTTP {0}). Check the account or API key for this source.', [status]);
  }
  if (status >= 500 || /at capacity|timed out|timeout|cURL error 28/i.test(error)) {
    return status
      ? tr('The data provider was busy or unavailable (HTTP {0}). The existing data was kept and the next scheduled run will try again.', [status])
      : tr('The data provider did not answer in time. The existing data was kept and the next scheduled run will try again.');
  }
  if (status >= 400) {
    return tr('The data provider rejected the request (HTTP {0}). The existing data was kept.', [status]);
  }
  if (/cURL error|Could not resolve|Connection refused|getaddrinfo/i.test(error)) {
    return tr('The data provider could not be reached. The existing data was kept and the next scheduled run will try again.');
  }
  if (/Traceback|\.py\b/.test(error)) {
    return tr('The processing script failed. The existing data was kept; the server log has the details.');
  }
  return syncErrorTechnicalLine(error) || tr('The update failed. The existing data was kept.');
}

const formatValue = (value: unknown): string => {
  if (typeof value === 'number') return formatUiNumber(value, Number.isInteger(value) ? 0 : 3);
  if (Array.isArray(value)) return value.map(formatValue).join(', ');
  return String(value);
};

/** Readable summary of a successful run; empty when there is nothing to say. */
export function syncSummaryText(summary: Record<string, unknown> | null | undefined): string {
  if (!summary) return '';
  const parts: string[] = [];
  if (typeof summary.accepted === 'number') {
    parts.push(tr('Accepted {0}', [formatValue(summary.accepted)]));
    if (typeof summary.duplicates === 'number') parts.push(tr('duplicates {0}', [formatValue(summary.duplicates)]));
    if (typeof summary.outside === 'number') parts.push(tr('outside BiH {0}', [formatValue(summary.outside)]));
  }
  if (Array.isArray(summary.bbox) && summary.bbox.length === 4) {
    const [west, south, east, north] = summary.bbox.map(Number);
    parts.push(tr('Area {0}–{1}° E, {2}–{3}° N', [formatUiNumber(west, 2), formatUiNumber(east, 2), formatUiNumber(south, 2), formatUiNumber(north, 2)]));
  }
  const known = new Set(['accepted', 'duplicates', 'outside', 'terra', 'aqua', 'bbox', 'output', 'state']);
  for (const [key, value] of Object.entries(summary)) {
    if (known.has(key) || value === null || value === '' || typeof value === 'object' && !Array.isArray(value)) continue;
    parts.push(`${key.replace(/_/g, ' ')} ${formatValue(value)}`);
  }
  if (typeof summary.output === 'string' && summary.output.trim()) parts.push(syncErrorTechnicalLine(summary.output));
  return parts.join(' · ');
}

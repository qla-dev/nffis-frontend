import React from 'react';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { AdvancedSymbologyModal } from '../components/Layers/EditLayerSidebar/AdvancedSymbologyModal';
import { setUiLanguage } from '../lib/i18n/uiText';
import type { DatasetLayer } from '../services/datasetService';
import { Language } from '../types';

vi.mock('../services/datasetService', async (original) => ({
  ...await original<typeof import('../services/datasetService')>(),
  fetchDatasetLayerFields: async () => [],
}));

afterEach(async () => { await act(async () => setUiLanguage(Language.EN)); });

it('previews and saves a dashed contour and updates its labels while open', async () => {
  const layer = {
    id: 7,
    display_name: 'Forest boundary',
    geometry_family: 'polygon',
    style: { weight: 2, fillOpacity: 0.2 },
  } as DatasetLayer;
  const onSave = vi.fn().mockResolvedValue(undefined);
  const onPreview = vi.fn();
  const view = render(
    <AdvancedSymbologyModal layer={layer} onClose={vi.fn()} onPreviewStyle={onPreview} onSaveStyle={onSave} />,
  );

  const select = screen.getByRole('combobox', { name: 'Stroke pattern' });
  expect(select).toHaveValue('solid');
  fireEvent.change(select, { target: { value: 'dashed' } });
  expect(view.container.querySelector('path[stroke-dasharray="8 6"]')).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: /Apply Preview/i }));
  expect(onPreview).toHaveBeenCalledWith(expect.objectContaining({ strokePattern: 'dashed' }));
  fireEvent.click(screen.getByRole('button', { name: /^Save/i }));
  await waitFor(() => expect(onSave).toHaveBeenCalledWith(expect.objectContaining({ strokePattern: 'dashed' })));

  await act(async () => setUiLanguage(Language.BS));
  expect(screen.getByRole('combobox', { name: 'Uzorak obruba' })).toHaveValue('dashed');
  await act(async () => setUiLanguage(Language.JA));
  expect(screen.getByRole('combobox', { name: '\u8f2a\u90ed\u7dda\u306e\u30d1\u30bf\u30fc\u30f3' })).toHaveValue('dashed');
});

import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { Language } from '../types';

const service = vi.hoisted(() => ({ aoiStatistics: vi.fn() }));
vi.mock('../services/pdrService', async (original) => ({ ...(await original<object>()), ...service }));
vi.mock('../components/Pdr/PerimeterMap', async (original) => ({
  ...(await original<object>()),
  PerimeterMap: ({ onAddVertex }: { onAddVertex?: (vertex: [number, number]) => void }) => (
    <button type="button" onClick={() => onAddVertex?.([18.4 + Math.random() / 100, 43.85 + Math.random() / 100])}>add vertex</button>
  ),
}));
vi.mock('../components/Pdr/PdrResultsView', () => ({ PdrResultsView: () => <div>results</div> }));

import { AoiTool } from '../components/Pdr/AoiTool';

describe('AOI statistics', () => {
  it('scrolls to the new results after Calculate', async () => {
    const scrollIntoView = vi.spyOn(window.HTMLElement.prototype, 'scrollIntoView');
    service.aoiStatistics.mockResolvedValue({ data: { geometry: null, warnings: [], results: { perimeter: { area_ha: 1 } } } });
    render(<AoiTool language={Language.EN} isDarkMode={false} />);
    for (let i = 0; i < 3; i++) fireEvent.click(screen.getByRole('button', { name: 'add vertex' }));
    const calculate = screen.getAllByRole('button').find(button => button.className.includes('bg-orange-600'))!;
    fireEvent.click(calculate);
    await waitFor(() => expect(screen.getByTestId('aoi-results')).toBeInTheDocument());
    await waitFor(() => expect(scrollIntoView).toHaveBeenCalledWith({ behavior: 'smooth', block: 'start' }));
  });
});

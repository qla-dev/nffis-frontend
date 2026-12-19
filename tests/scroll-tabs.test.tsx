import React from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Language } from '../types';
import { setUiLanguage } from '../lib/i18n/uiText';
import { ScrollTabs } from '../components/ui/ScrollTabs';

const tabs = ['one', 'two', 'three', 'four'].map(id => ({ id, label: id }));

function overflowingRow(row: HTMLElement, scrollLeft = 0) {
  Object.defineProperty(row, 'clientWidth', { configurable: true, value: 200 });
  Object.defineProperty(row, 'scrollWidth', { configurable: true, value: 600 });
  row.scrollLeft = scrollLeft;
}

afterEach(() => setUiLanguage(Language.EN));

describe('ScrollTabs', () => {
  it('shows arrows for hidden tabs and scrolls with them and the wheel', () => {
    render(<ScrollTabs tabs={tabs} active="one" onChange={vi.fn()} label="Sections" />);
    const row = screen.getByRole('tablist');
    expect(screen.queryByRole('button', { name: 'Scroll tabs right' })).toBeNull();

    overflowingRow(row);
    act(() => { window.dispatchEvent(new Event('resize')); });
    const right = screen.getByRole('button', { name: 'Scroll tabs right' });
    expect(screen.getByRole('button', { name: 'Scroll tabs left' })).toBeDisabled();

    row.scrollBy = vi.fn(({ left }: ScrollToOptions) => { row.scrollLeft += Number(left); fireEvent.scroll(row); }) as never;
    fireEvent.click(right);
    expect(row.scrollLeft).toBe(140);
    expect(screen.getByRole('button', { name: 'Scroll tabs left' })).toBeEnabled();

    const wheel = new WheelEvent('wheel', { deltaY: 60, bubbles: true, cancelable: true });
    act(() => { row.dispatchEvent(wheel); });
    expect(row.scrollLeft).toBe(200);
    expect(wheel.defaultPrevented).toBe(true);
  });

  it('labels the arrows in Bosnian and Japanese', async () => {
    render(<ScrollTabs tabs={tabs} active="one" onChange={vi.fn()} />);
    const row = screen.getByRole('tablist');
    overflowingRow(row, 50);
    await act(async () => setUiLanguage(Language.BS));
    act(() => { window.dispatchEvent(new Event('resize')); });
    expect(screen.getByRole('button', { name: 'Pomjeri kartice desno' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Pomjeri kartice lijevo' })).toBeTruthy();
    await act(async () => setUiLanguage(Language.JA));
    expect(screen.getByRole('button', { name: 'タブを右にスクロール' })).toBeTruthy();
  });
});

import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { LocalizedDateInput } from '../components/LocalizedDateInput';
import { Language } from '../types';

describe('LocalizedDateInput', () => {
  it.each([
    [Language.BS, 'Mart'],
    [Language.EN, 'March'],
    [Language.JA, '3月'],
  ])('uses the %s calendar and keeps ISO values in the form', (language, month) => {
    const onValueChange = vi.fn();
    const { container } = render(<LocalizedDateInput aria-label="Date" name="date"
      language={language} value="2026-03-15" onValueChange={onValueChange} />);
    const input = screen.getByRole('textbox', { name: 'Date' });
    expect(input).toHaveValue('15.03.2026');
    expect(container.querySelector('input[name="date"]')).toHaveValue('2026-03-15');
    fireEvent.click(input);
    expect(screen.getByRole('dialog').querySelector('.flatpickr-monthDropdown-months option:checked')).toHaveTextContent(month);

    fireEvent.change(input, { target: { value: '31.02.2026' } });
    expect(onValueChange).not.toHaveBeenCalled();
    fireEvent.change(input, { target: { value: '20.03.2026' } });
    expect(onValueChange).toHaveBeenCalledWith('2026-03-20');
  });

  it('opens an empty field on the last allowed month when today is past the range', () => {
    render(<LocalizedDateInput aria-label="Fire started" type="datetime-local" language={Language.EN}
      value="" max="2020-09-08T14:30" onValueChange={vi.fn()} />);
    fireEvent.click(screen.getByRole('textbox', { name: 'Fire started' }));
    const dialog = screen.getByRole('dialog');
    expect(dialog.querySelector('.flatpickr-monthDropdown-months option:checked')).toHaveTextContent('September');
    expect(dialog.querySelector<HTMLInputElement>('.cur-year')!.value).toBe('2020');
    expect(dialog.querySelectorAll('.flatpickr-day:not(.flatpickr-disabled)').length).toBeGreaterThan(0);
  });
});

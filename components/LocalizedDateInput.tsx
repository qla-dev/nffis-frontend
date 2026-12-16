import { useEffect, useState, type ComponentProps } from 'react';
import { Language } from '../types';
import { useUiLanguage } from '../lib/i18n/uiText';

type Props = Omit<ComponentProps<'input'>, 'value' | 'type' | 'onChange'> & {
  value: string;
  type?: 'date' | 'datetime-local';
  language?: string;
  onValueChange: (value: string) => void;
};

export function LocalizedDateInput({ value, type = 'date', language, onValueChange, onBlur, min, max, ...props }: Props) {
  const appLanguage = useUiLanguage();
  const isBosnian = (language ?? appLanguage) === Language.BS;
  const [isoDate, isoTime] = value.split('T');
  const [year, month, day] = isoDate.split('-');
  const formatted = day ? `${day}/${month}/${year}${isoTime ? ` ${isoTime.slice(0, 5)}` : ''}` : '';
  const [draft, setDraft] = useState(formatted);
  useEffect(() => setDraft(formatted), [formatted]);

  if (!isBosnian) return <input {...props} type={type} value={value} min={min} max={max} onChange={event => onValueChange(event.target.value)} onBlur={onBlur} />;

  const acceptsTime = type === 'datetime-local';
  return <input {...props} type="text" value={draft}
    placeholder={acceptsTime ? 'dd/mm/gggg hh:mm' : 'dd/mm/gggg'}
    maxLength={acceptsTime ? 16 : 10}
    onBlur={event => { setDraft(formatted); onBlur?.(event); }}
    onChange={event => {
      const text = event.target.value;
      setDraft(text);
      const match = (acceptsTime ? /^(\d{2})\/(\d{2})\/(\d{4}) ([01]\d|2[0-3]):([0-5]\d)$/ : /^(\d{2})\/(\d{2})\/(\d{4})$/).exec(text);
      if (text && !match) return;
      const date = match ? `${match[3]}-${match[2]}-${match[1]}` : '';
      const iso = date && acceptsTime ? `${date}T${match![4]}:${match![5]}` : date;
      if (date) {
        const parsed = new Date(`${date}T00:00:00Z`);
        if (!Number.isFinite(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== date) return;
        if ((min && iso < String(min)) || (max && iso > String(max))) return;
      }
      // Consumers store the ISO value even though the visible field is localized.
      onValueChange(iso);
    }} />;
}

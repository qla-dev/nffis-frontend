import { useEffect, useId, useRef, useState, type ComponentProps } from 'react';
import flatpickr from 'flatpickr';
import { Japanese } from 'flatpickr/dist/l10n/ja.js';
import type { CustomLocale } from 'flatpickr/dist/types/locale';
import type { Instance } from 'flatpickr/dist/types/instance';
import 'flatpickr/dist/flatpickr.min.css';
import './LocalizedDateInput.css';
import { Language } from '../types';
import { useUiLanguage } from '../lib/i18n/uiText';

const bosnian: CustomLocale = {
  firstDayOfWeek: 1,
  weekdays: {
    shorthand: ['Ned', 'Pon', 'Uto', 'Sri', '\u010cet', 'Pet', 'Sub'],
    longhand: ['Nedjelja', 'Ponedjeljak', 'Utorak', 'Srijeda', '\u010cetvrtak', 'Petak', 'Subota'],
  },
  months: {
    shorthand: ['Jan', 'Feb', 'Mar', 'Apr', 'Maj', 'Jun', 'Jul', 'Avg', 'Sep', 'Okt', 'Nov', 'Dec'],
    longhand: ['Januar', 'Februar', 'Mart', 'April', 'Maj', 'Juni', 'Juli', 'Avgust', 'Septembar', 'Oktobar', 'Novembar', 'Decembar'],
  },
  monthAriaLabel: 'Mjesec',
  yearAriaLabel: 'Godina',
  hourAriaLabel: 'Sat',
  minuteAriaLabel: 'Minuta',
};

type Props = Omit<ComponentProps<'input'>, 'value' | 'type' | 'onChange'> & {
  value: string;
  type?: 'date' | 'datetime-local';
  language?: string;
  calendarTheme?: 'light' | 'dark';
  onValueChange: (value: string) => void;
};

function displayDate(value: string): string {
  const [isoDate, isoTime] = value.split('T');
  const [year, month, day] = isoDate.split('-');
  return day ? `${day}.${month}.${year}${isoTime ? ` ${isoTime.slice(0, 5)}` : ''}` : '';
}

function parseDate(text: string, withTime: boolean): string | null {
  const localized = /^(\d{2})\.(\d{2})\.(\d{4})(?: ([01]\d|2[0-3]):([0-5]\d))?$/.exec(text);
  const iso = localized
    ? `${localized[3]}-${localized[2]}-${localized[1]}${localized[4] ? `T${localized[4]}:${localized[5]}` : ''}`
    : text;
  const pattern = withTime ? /^\d{4}-\d{2}-\d{2}T(?:[01]\d|2[0-3]):[0-5]\d$/ : /^\d{4}-\d{2}-\d{2}$/;
  if (!pattern.test(iso)) return null;
  const day = iso.slice(0, 10);
  const checked = new Date(`${day}T00:00:00Z`);
  return Number.isFinite(checked.getTime()) && checked.toISOString().slice(0, 10) === day ? iso : null;
}

export function LocalizedDateInput({ value, type = 'date', language, calendarTheme, onValueChange, onBlur, onClick, onKeyDown, min, max, name, disabled, readOnly, ...props }: Props) {
  const appLanguage = useUiLanguage();
  const activeLanguage = language ?? appLanguage;
  const withTime = type === 'datetime-local';
  const formatted = displayDate(value);
  const [draft, setDraft] = useState(formatted);
  const [open, setOpen] = useState(false);
  const calendarId = useId();
  const visibleInput = useRef<HTMLInputElement>(null);
  const calendarInput = useRef<HTMLInputElement>(null);
  const calendar = useRef<Instance | null>(null);
  const onValueChangeRef = useRef(onValueChange);
  onValueChangeRef.current = onValueChange;
  useEffect(() => setDraft(formatted), [formatted]);

  useEffect(() => {
    const anchor = visibleInput.current;
    const input = calendarInput.current;
    if (!input || !anchor) return;
    const picker = flatpickr(input, {
      locale: activeLanguage === Language.BS ? bosnian : activeLanguage === Language.JA ? Japanese : 'en',
      positionElement: anchor,
      ignoredFocusElements: [anchor],
      dateFormat: withTime ? 'Y-m-d\\TH:i' : 'Y-m-d',
      ariaDateFormat: 'j F Y',
      enableTime: withTime,
      time_24hr: true,
      clickOpens: false,
      disableMobile: true,
      onOpen: () => setOpen(true),
      onClose: () => setOpen(false),
      onChange: (_dates, iso) => onValueChangeRef.current(iso),
    });
    picker.calendarContainer.style.zIndex = '7000';
    if (calendarTheme) picker.calendarContainer.classList.add(`nffis-calendar-${calendarTheme}`);
    picker.calendarContainer.id = calendarId;
    picker.calendarContainer.setAttribute('role', 'dialog');
    calendar.current = picker;
    return () => { picker.destroy(); calendar.current = null; };
  }, [activeLanguage, withTime, calendarId, calendarTheme]);

  useEffect(() => {
    const picker = calendar.current;
    if (!picker) return;
    picker.set('minDate', min == null ? undefined : String(min));
    picker.set('maxDate', max == null ? undefined : String(max));
    picker.setDate(value, false);
  }, [value, min, max, activeLanguage, withTime]);

  const openCalendar = () => {
    const picker = calendar.current;
    if (disabled || readOnly || !picker) return;
    picker.open();
    // An empty field opens on today. When the allowed range lies elsewhere,
    // open on its nearest month so there is a day to pick.
    if (!value) {
      const { minDate, maxDate } = picker.config;
      const today = new Date();
      const target = maxDate && today > maxDate ? maxDate : minDate && today < minDate ? minDate : null;
      if (target) picker.jumpToDate(target);
    }
  };
  return <>
    <input {...props} ref={visibleInput} type="text" value={draft} disabled={disabled} readOnly={readOnly}
      aria-haspopup="dialog" aria-expanded={open} aria-controls={calendarId}
      placeholder={props.placeholder ?? (withTime ? 'dd.mm.yyyy hh:mm' : 'dd.mm.yyyy')}
      onClick={event => { onClick?.(event); if (!event.defaultPrevented) openCalendar(); }}
      onKeyDown={event => {
        onKeyDown?.(event);
        if (!event.defaultPrevented && (event.key === 'F4' || (event.altKey && event.key === 'ArrowDown'))) {
          event.preventDefault();
          openCalendar();
          const picker = calendar.current;
          (picker?.selectedDateElem ?? picker?.days?.querySelector<HTMLElement>('.flatpickr-day:not(.flatpickr-disabled)'))?.focus();
        }
        if (event.key === 'Escape') calendar.current?.close();
      }}
      onBlur={event => { setDraft(formatted); onBlur?.(event); }}
      onChange={event => {
        const text = event.target.value;
        setDraft(text);
        if (!text) { onValueChange(''); return; }
        const iso = parseDate(text, withTime);
        if (iso && (min == null || iso >= String(min)) && (max == null || iso <= String(max))) onValueChange(iso);
      }} />
    <input ref={calendarInput} hidden tabIndex={-1} aria-hidden="true" name={name} disabled={disabled} />
  </>;
}

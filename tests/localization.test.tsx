import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { Language } from '../types';
import { TRANSLATIONS } from '../constants';
import { pdrText } from '../lib/pdr/i18n';
import { BOSNIAN_FWI_FORMULAS } from '../lib/fwi/bosnianFwi';
import { FwiParameterComparison } from '../components/Map/FwiParameterComparison';
import { LANGUAGE_STORAGE_KEY, formatUiNumber, hasTranslation, savedLanguage, setUiLanguage, translate, translationCatalogue, useTr } from '../lib/i18n/uiText';

afterEach(async () => { await act(async () => setUiLanguage(Language.EN)); localStorage.removeItem(LANGUAGE_STORAGE_KEY); });

const leaves = (value: unknown, prefix = ''): Record<string, string> => typeof value === 'string' ? { [prefix]: value }
  : value && typeof value === 'object' ? Object.assign({}, ...Object.entries(value).map(([key, child]) => leaves(child, `${prefix}.${key}`))) : {};

describe('BS/EN/JA localization contract', () => {
  it('has both translations for every catalogue entry, including ordered placeholders', () => {
    const placeholders = (text: string) => [...text.matchAll(/\{\d+\}/g)].map(match => match[0]).sort();
    for (const key of Object.keys(translationCatalogue)) {
      for (const language of [Language.BS, Language.JA]) {
        expect(hasTranslation(key, language), `${language}: ${key}`).toBe(true);
        expect(translate(key, language), `${language}: ${key}`).toBe(translationCatalogue[key][language === Language.BS ? 0 : 1]);
        expect(placeholders(translate(key, language)), `${language}: ${key}`).toEqual(placeholders(key));
      }
    }
  });

  it('keeps complete navigation and PDR dictionaries in all three languages', () => {
    const keys = Object.keys(leaves(TRANSLATIONS[Language.EN])).sort();
    for (const language of [Language.BS, Language.JA]) {
      expect(Object.keys(leaves(TRANSLATIONS[language])).sort()).toEqual(keys);
      const source = leaves(pdrText(Language.EN));
      const localized = leaves(pdrText(language));
      expect(Object.keys(localized)).toEqual(Object.keys(source));
      for (const [key, english] of Object.entries(source)) {
        if (/^[A-Z\d /._–-]+$/.test(english) || ['ha', 'km', 'm', 'EUR', 'vertices'].includes(english)) continue;
        expect(localized[key], `${language}: ${key}`).toBeTruthy();
      }
      expect(pdrText(language).module).not.toBe(pdrText(Language.EN).module);
    }
  });

  it('updates an already mounted subscriber, persists selection, and formats numbers', async () => {
    function Message() { const tr = useTr(); return <p>{tr('Calculations')}</p>; }
    render(<Message />);
    expect(screen.getByText('Calculations')).toBeInTheDocument();
    await act(async () => setUiLanguage(Language.BS));
    expect(screen.getByText('Proračuni')).toBeInTheDocument();
    expect(formatUiNumber(12.5)).toBe('12,500');
    await act(async () => setUiLanguage(Language.JA));
    expect(screen.getByText('計算')).toBeInTheDocument();
    expect(savedLanguage()).toBe(Language.JA);
    expect(document.documentElement.lang).toBe('ja');
    expect(formatUiNumber(12.5)).toBe('12.500');
    localStorage.setItem(LANGUAGE_STORAGE_KEY, 'unsupported');
    expect(savedLanguage()).toBe(Language.EN);
  });

  it('translates legacy Bosnian labels and templated API messages without changing values', () => {
    expect(translate('Vjetar', Language.EN)).toBe('Wind');
    expect(translate('Vjetar', Language.JA)).toBe('風');
    expect(translate('No saved KBDI product for 2026-11-06.', Language.JA)).toBe('2026-11-06の保存済みKBDIプロダクトはありません。');
    expect(translate('API request failed with 503.', Language.BS)).toBe('API zahtjev nije uspio (status 503).');
    expect(translate('Unrecognized user-entered note', Language.JA)).toBe('Unrecognized user-entered note');
    for (const formula of BOSNIAN_FWI_FORMULAS.filter(text => /[a-z]{3}/.test(text))) {
      expect(translate(formula, Language.BS)).not.toBe(formula);
      expect(translate(formula, Language.JA)).not.toBe(formula);
    }
  });

  it('switches a populated calculator without clearing edited inputs, including accessibility and help', async () => {
    const inputs = { temperatureC: 25, humidityPct: 40, windKmh: 15, dryDays: 12, rainMm: 0, month: 7, previousFfmc: 85, previousDmc: 6, previousDc: 15 };
    render(<FwiParameterComparison inputs={inputs} observationTime="2026-11-06T12:00" locationName="Tuzla" />);
    fireEvent.change(screen.getByLabelText('Comparison Wind (km/h)'), { target: { value: '35' } });
    await act(async () => setUiLanguage(Language.BS));
    expect(screen.getByLabelText('Poređenje Vjetar (km/h)')).toHaveValue(35);
    await act(async () => setUiLanguage(Language.JA));
    expect(screen.getByLabelText('比較 風速 (km/h)')).toHaveValue(35);
    expect(screen.getByRole('columnheader', { name: /ボスニア/ })).toBeInTheDocument();
    expect(screen.queryByText('Compare formulas · same weather inputs')).not.toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: /FFMC/ }).length).toBeGreaterThan(0);
  });
});

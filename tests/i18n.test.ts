import { describe, it, expect } from 'vitest';
import { DEFAULT_LANG, resolveInitialLang, stringsFor } from '@/i18n';
import { DEFAULT_SETTINGS, normalizeSettings } from '@/domain/settings/settings';

describe('resolveInitialLang', () => {
  it('uses German as the unsupported-locale fallback', () => {
    expect(DEFAULT_LANG).toBe('de');
    expect(resolveInitialLang()).toBe('de');
    expect(resolveInitialLang({ deviceLocale: 'fr-FR', autoDetectLocale: true })).toBe('de');
  });

  it('uses a manual preference over the device locale', () => {
    expect(resolveInitialLang({ stored: 'de', deviceLocale: 'en-US', autoDetectLocale: true })).toBe('de');
    expect(resolveInitialLang({ stored: 'en', deviceLocale: 'de-DE', autoDetectLocale: true })).toBe('en');
  });

  it('detects supported device languages in automatic mode', () => {
    expect(resolveInitialLang({ deviceLocale: 'de-AT', autoDetectLocale: true })).toBe('de');
    expect(resolveInitialLang({ deviceLocale: 'en-GB', autoDetectLocale: true })).toBe('en');
  });
});

describe('settings language migration', () => {
  it('enables automatic language for new installations', () => {
    expect(DEFAULT_SETTINGS.languageMode).toBe('auto');
  });

  it('keeps old stored language values manual after an update', () => {
    expect(normalizeSettings({ lang: 'en' }).languageMode).toBe('manual');
    expect(normalizeSettings({ lang: 'de' }).languageMode).toBe('manual');
  });

  it('preserves an explicit automatic setting', () => {
    expect(normalizeSettings({ lang: 'de', languageMode: 'auto' }).languageMode).toBe('auto');
  });
});

describe('stringsFor', () => {
  it('returns a full dictionary for each supported language', () => {
    const en = stringsFor('en');
    const de = stringsFor('de');
    expect(en.homeQuestion).toBe('What do you have at home?');
    expect(de.homeQuestion).toBe('Was hast du zuhause?');
    expect(en.languageAutomatic).toBe('Automatic');
    expect(de.languageAutomatic).toBe('Automatisch');
  });
});

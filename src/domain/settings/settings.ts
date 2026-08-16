import type { Lang, Settings } from '@/domain/types';
import {
  DEFAULT_EXPIRY_REMINDER_SETTINGS,
  sanitizeExpiryReminderSettings,
} from '@/domain/reminders/expiryReminders';

/** New installations follow the device language; German remains the fallback. */
export const DEFAULT_SETTINGS: Settings = {
  lang: 'de',
  languageMode: 'auto',
  stoveScale: 'unknown',
  allergens: [],
  dietTags: [],
  spice: 'medium',
  expiryReminders: { ...DEFAULT_EXPIRY_REMINDER_SETTINGS },
};

/** Adds defaults introduced by newer app versions to older stored settings. */
export function normalizeSettings(input: Partial<Settings> | null | undefined, fallbackLang: Lang = 'de'): Settings {
  const validLang = input?.lang === 'en' || input?.lang === 'de' ? input.lang : fallbackLang;

  // Old settings snapshots already contain a chosen `lang` but no languageMode.
  // Treat those as manual so an update never changes somebody's UI language.
  const languageMode = input?.languageMode === 'auto' || input?.languageMode === 'manual'
    ? input.languageMode
    : input?.lang === 'en' || input?.lang === 'de'
      ? 'manual'
      : 'auto';

  return {
    lang: validLang,
    languageMode,
    stoveScale: input?.stoveScale ?? 'unknown',
    allergens: Array.isArray(input?.allergens) ? input.allergens.slice() : [],
    dietTags: Array.isArray(input?.dietTags) ? input.dietTags.slice() : [],
    spice: input?.spice === 'mild' || input?.spice === 'hot' ? input.spice : 'medium',
    expiryReminders: sanitizeExpiryReminderSettings(input?.expiryReminders),
  };
}

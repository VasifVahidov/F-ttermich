/**
 * i18n loader.
 *
 * New installations use the device language when it is German or English.
 * Existing installations without the new `languageMode` field remain manual,
 * so an update never changes a user's chosen interface language.
 */
import type { Lang } from '@/domain/types';
import { de, en, type Strings } from './strings';

export type { Strings };
export { getDeviceLocale } from './deviceLocale';

const DICTIONARIES: Record<Lang, Strings> = { en, de };

export const DEFAULT_LANG: Lang = 'de';

export function stringsFor(lang: Lang): Strings {
  return DICTIONARIES[lang] ?? de;
}

/**
 * Resolve an interface language from an explicit preference or a device locale.
 * Stored language wins only in manual mode; callers express that by passing it
 * through `stored` and disabling auto detection.
 */
export function resolveInitialLang(opts: {
  stored?: Lang | null;
  deviceLocale?: string | null;
  autoDetectLocale?: boolean;
} = {}): Lang {
  if (opts.stored === 'en' || opts.stored === 'de') return opts.stored;
  if (opts.autoDetectLocale && opts.deviceLocale) {
    const tag = opts.deviceLocale.toLowerCase();
    if (tag.startsWith('de')) return 'de';
    if (tag.startsWith('en')) return 'en';
  }
  return DEFAULT_LANG;
}

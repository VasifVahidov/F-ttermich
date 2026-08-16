/**
 * Read the best available BCP-47 locale without requiring a native module.
 * This works in Expo Go, store builds and web. The function is deliberately
 * defensive because older Android JavaScript runtimes may expose only part of
 * Intl or Navigator.
 */
export function getDeviceLocale(): string | null {
  try {
    const nav = (globalThis as {
      navigator?: { languages?: readonly string[]; language?: string };
    }).navigator;
    const preferred = nav?.languages?.[0] ?? nav?.language;
    if (typeof preferred === 'string' && preferred.trim()) return preferred;
  } catch {
    // Continue to the Intl fallback.
  }

  try {
    const locale = Intl.DateTimeFormat().resolvedOptions().locale;
    if (typeof locale === 'string' && locale.trim()) return locale;
  } catch {
    // Unsupported runtime: use the app fallback language.
  }

  return null;
}

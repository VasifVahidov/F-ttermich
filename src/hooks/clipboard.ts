/**
 * Tiny clipboard shim. Uses expo-clipboard when available; otherwise
 * falls back to the browser Clipboard API, then to a silent no-op.
 * Kept as a hook file so the privacy screen never crashes if the
 * platform module happens to be missing (e.g. running under jest).
 */
export async function setString(text: string): Promise<void> {
  try {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const mod: any = await import(/* @vite-ignore */ 'expo-clipboard' as string);
    await mod.setStringAsync(text);
    return;
  } catch {
    /* fall through */
  }
  if (typeof navigator !== 'undefined' && (navigator as { clipboard?: { writeText: (s: string) => Promise<void> } }).clipboard?.writeText) {
    try { await navigator.clipboard.writeText(text); return; } catch { /* noop */ }
  }
  // Silent no-op; the calling screen shows a notice regardless.
}

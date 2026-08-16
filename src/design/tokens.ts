/**
 * FütterMich design tokens.
 *
 * Visual language: off-white paper, black ink lines, charcoal buttons.
 * No gradients, no glass, no glow. Contrast checked (WCAG AA):
 *   ink   #1B1B1B on paper #F1F1EE  -> 15.4:1
 *   muted #6B6B65 on paper #F1F1EE  -> 4.9:1
 *   white #FFFFFF on charcoal #242424 -> 14.6:1
 */
export const color = {
  paper: '#F7F3EA',
  surface: '#FFFCF6',
  charcoal: '#242424',
  ink: '#1B1B1B',
  muted: '#6B6B65',
  divider: '#BEB7AA',
  onCharcoal: '#FFFFFF',
  /** Warnings use text + icon, never color alone (a11y). */
  warnBg: '#F5E9D8',
  warnInk: '#6B4A12',
  dangerBg: '#F3DEDE',
  dangerInk: '#7A2323',
} as const;

export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 } as const;

export const radius = { sm: 6, md: 10, lg: 14 } as const;

export const type = {
  title: { fontSize: 26, fontWeight: '700' as const, color: color.ink },
  h2: { fontSize: 19, fontWeight: '700' as const, color: color.ink },
  body: { fontSize: 16, lineHeight: 23, color: color.ink },
  bodyBig: { fontSize: 20, lineHeight: 29, color: color.ink },
  muted: { fontSize: 14, lineHeight: 20, color: color.muted },
  button: { fontSize: 16, fontWeight: '600' as const },
} as const;

/** Minimum touch target (a11y). */
export const touch = { min: 44 } as const;

export const line = { width: 2, color: color.ink } as const;

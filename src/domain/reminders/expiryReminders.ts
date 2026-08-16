import type {
  ExpiryReminderSettings,
  Ingredient,
  Lang,
  PantryBatch,
  StorageLocation,
} from '@/domain/types';

const DAY_MS = 86_400_000;

export type ReminderDateKind = 'useBy' | 'bestBefore' | 'estimated';

export interface PlannedExpiryNotification {
  id: string;
  fireDate: string;
  title: string;
  body: string;
  batchIds: string[];
  ingredientIds: string[];
  kind: ReminderDateKind;
  leadDays: number;
  url: '/expiry';
}

interface ReminderItem {
  batchId: string;
  ingredientId: string;
  name: string;
  dateIso: string;
  kind: ReminderDateKind;
  leadDays: number;
}

export interface ExpiryReminderPlanOptions {
  now?: Date;
  horizonDays?: number;
  maxNotifications?: number;
}

/**
 * Builds one local notification per reminder day, grouping ingredients to avoid
 * notification spam and iOS' finite pending-notification queue. The planner is
 * pure and contains no Expo imports, so it is testable under Node.
 */
export function planExpiryNotifications(
  pantry: PantryBatch[],
  getIngredient: (ingredientId: string) => Ingredient | undefined,
  settings: ExpiryReminderSettings,
  lang: Lang,
  options: ExpiryReminderPlanOptions = {},
): PlannedExpiryNotification[] {
  if (!settings.enabled) return [];

  const now = options.now ?? new Date();
  const horizonDays = clampInt(options.horizonDays ?? 45, 1, 120);
  const maxNotifications = clampInt(options.maxNotifications ?? 40, 1, 60);
  const leadDays = sanitizeLeadDays(settings.leadDays);
  const horizon = addLocalDays(startOfLocalDay(now), horizonDays);
  const groups = new Map<string, ReminderItem[]>();

  for (const batch of pantry) {
    const ingredient = getIngredient(batch.ingredientId);
    if (!ingredient) continue;
    const target = targetDateFor(batch, ingredient, settings.includeEstimated);
    if (!target) continue;

    const name = ingredient.names[lang]?.one ?? ingredient.names.de.one;
    const targetDay = parseIsoLocal(target.dateIso);
    const isOverdue = targetDay.getTime() < startOfLocalDay(now).getTime();
    // An overdue item gets exactly one reminder. Without this special case,
    // every configured lead day would collapse onto the same next fire time.
    const effectiveLeadDays = isOverdue ? [-1] : leadDays;

    for (const lead of effectiveLeadDays) {
      let reminderDay = isOverdue ? formatIsoLocal(now) : addIsoDays(target.dateIso, -lead);
      let fire = localDateAt(reminderDay, settings.hour, settings.minute);

      if (fire.getTime() <= now.getTime()) {
        if (!isOverdue) continue;
        fire = localDateAt(formatIsoLocal(addLocalDays(now, 1)), settings.hour, settings.minute);
        reminderDay = formatIsoLocal(fire);
      }

      if (fire.getTime() > horizon.getTime()) continue;
      const key = `${fire.toISOString()}|${target.kind}|${lead}`;
      const list = groups.get(key) ?? [];
      list.push({
        batchId: batch.id,
        ingredientId: batch.ingredientId,
        name,
        dateIso: target.dateIso,
        kind: target.kind,
        leadDays: lead,
      });
      groups.set(key, list);
    }
  }

  return [...groups.entries()]
    .map(([key, items]) => toPlan(key, items, lang))
    .sort((a, b) => a.fireDate.localeCompare(b.fireDate))
    .slice(0, maxNotifications);
}

function targetDateFor(
  batch: PantryBatch,
  ingredient: Ingredient,
  includeEstimated: boolean,
): { dateIso: string; kind: ReminderDateKind } | null {
  if (batch.useByDate) return { dateIso: batch.useByDate, kind: 'useBy' };
  if (batch.bestBeforeDate) {
    return { dateIso: batch.bestBeforeDate, kind: ingredient.highRisk ? 'useBy' : 'bestBefore' };
  }
  if (!includeEstimated || !batch.purchaseDate) return null;

  const location: StorageLocation = batch.location ?? ingredient.defaultLocation ?? 'pantry';
  const profile = ingredient.shelfLife?.[location] ?? ingredient.shelfLife?.pantry;
  if (!profile) return null;

  // Use the conservative lower shelf-life bound. The copy explicitly says
  // "estimated" so this is never presented as a printed safety date.
  return { dateIso: addIsoDays(batch.purchaseDate, profile[0]), kind: 'estimated' };
}

function toPlan(key: string, items: ReminderItem[], lang: Lang): PlannedExpiryNotification {
  const [fireDate, kind, leadRaw] = key.split('|');
  const leadDays = Number(leadRaw);
  const names = unique(items.map((item) => item.name));
  const title = titleFor(kind as ReminderDateKind, lang);
  const body = bodyFor(names, kind as ReminderDateKind, leadDays, lang);
  const stableId = `${fireDate.slice(0, 10)}-${kind}-${leadDays}`;
  return {
    id: stableId,
    fireDate,
    title,
    body,
    batchIds: unique(items.map((item) => item.batchId)),
    ingredientIds: unique(items.map((item) => item.ingredientId)),
    kind: kind as ReminderDateKind,
    leadDays,
    url: '/expiry',
  };
}

function titleFor(kind: ReminderDateKind, lang: Lang): string {
  if (lang === 'de') {
    if (kind === 'useBy') return 'Verbrauchsdatum im Blick';
    if (kind === 'estimated') return 'Vorrat prüfen';
    return 'Bald verbrauchen';
  }
  if (kind === 'useBy') return 'Use-by date reminder';
  if (kind === 'estimated') return 'Check your pantry';
  return 'Use soon';
}

function bodyFor(names: string[], kind: ReminderDateKind, leadDays: number, lang: Lang): string {
  const shown = names.slice(0, 3).join(', ');
  const extra = names.length > 3 ? (lang === 'de' ? ` und ${names.length - 3} weitere` : ` and ${names.length - 3} more`) : '';

  if (names.length > 1) {
    if (lang === 'de') {
      const verb = kind === 'estimated' ? 'solltest du prüfen' : 'solltest du bald verbrauchen';
      return `${shown}${extra}: ${verb}.`;
    }
    const verb = kind === 'estimated' ? 'should be checked' : 'should be used soon';
    return `${shown}${extra} ${verb}.`;
  }

  const name = names[0] ?? (lang === 'de' ? 'Ein Lebensmittel' : 'One item');
  if (lang === 'de') {
    if (kind === 'estimated') return `${name}: Haltbarkeit ist nur geschätzt – bitte prüfen.`;
    const label = kind === 'useBy' ? 'Verbrauchsdatum' : 'MHD';
    if (leadDays < 0) {
      return kind === 'useBy'
        ? `${name}: ${label} überschritten – nicht mehr verwenden.`
        : `${name}: ${label} überschritten – bitte Aussehen, Geruch und Verpackung prüfen.`;
    }
    const dateWord = leadDays === 0 ? 'heute' : leadDays === 1 ? 'morgen' : `in ${leadDays} Tagen`;
    return `${name}: ${label} ${dateWord}.`;
  }
  if (kind === 'estimated') return `${name}: freshness is estimated — please check it.`;
  const label = kind === 'useBy' ? 'use-by date' : 'best-before date';
  if (leadDays < 0) {
    return kind === 'useBy'
      ? `${name}: ${label} has passed — do not use it.`
      : `${name}: ${label} has passed — check appearance, smell and packaging.`;
  }
  const dateWord = leadDays === 0 ? 'today' : leadDays === 1 ? 'tomorrow' : `in ${leadDays} days`;
  return `${name}: ${label} ${dateWord}.`;
}

export function sanitizeExpiryReminderSettings(input?: Partial<ExpiryReminderSettings> | null): ExpiryReminderSettings {
  return {
    enabled: input?.enabled === true,
    hour: clampInt(input?.hour ?? 9, 0, 23),
    minute: clampInt(input?.minute ?? 0, 0, 59),
    leadDays: sanitizeLeadDays(input?.leadDays),
    includeEstimated: input?.includeEstimated === true,
  };
}

export const DEFAULT_EXPIRY_REMINDER_SETTINGS: ExpiryReminderSettings = sanitizeExpiryReminderSettings();

function sanitizeLeadDays(input?: number[] | null): number[] {
  const values = Array.isArray(input) ? input : [3, 1, 0];
  const clean = unique(values.map((value) => clampInt(value, 0, 30))).sort((a, b) => b - a);
  return clean.length > 0 ? clean : [0];
}

function clampInt(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, Math.round(value)));
}

function addIsoDays(iso: string, days: number): string {
  const date = parseIsoLocal(iso);
  date.setDate(date.getDate() + days);
  return formatIsoLocal(date);
}

function parseIsoLocal(iso: string): Date {
  const [year, month, day] = iso.split('-').map(Number);
  return new Date(year, Math.max(0, month - 1), day, 0, 0, 0, 0);
}

function localDateAt(iso: string, hour: number, minute: number): Date {
  const date = parseIsoLocal(iso);
  date.setHours(clampInt(hour, 0, 23), clampInt(minute, 0, 59), 0, 0);
  return date;
}

function startOfLocalDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function addLocalDays(date: Date, days: number): Date {
  const copy = new Date(date);
  copy.setDate(copy.getDate() + days);
  return copy;
}

function formatIsoLocal(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function unique<T>(values: T[]): T[] {
  return [...new Set(values)];
}

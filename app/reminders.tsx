import { useMemo, useState } from 'react';
import { Linking, StyleSheet, Text, View } from 'react-native';
import { AppBackground } from '@/components/AppBackground';
import { ScreenHeader } from '@/components/ScreenHeader';
import { FutterButton } from '@/components/FutterButton';
import { FutterCard } from '@/components/FutterCard';
import { useAppState } from '@/state/AppState';
import { stringsFor } from '@/i18n';
import { planExpiryNotifications } from '@/domain/reminders/expiryReminders';
import type { ExpiryReminderSettings } from '@/domain/types';
import { color, space, type } from '@/design/tokens';

const HOURS = [8, 9, 12, 18];
const LEADS = [0, 1, 3, 7];

export default function RemindersScreen() {
  const {
    lang,
    settings,
    updateSettings,
    pantry,
    ingredientById,
    reminderPermission,
    scheduledReminderCount,
    requestExpiryReminderPermission,
    sendTestExpiryReminder,
  } = useAppState();
  const s = stringsFor(lang);
  const [busy, setBusy] = useState(false);
  const reminderSettings = settings.expiryReminders;

  const preview = useMemo(() => planExpiryNotifications(
    pantry,
    (ingredientId) => ingredientById.get(ingredientId),
    { ...reminderSettings, enabled: true },
    lang,
    { maxNotifications: 4 },
  ), [pantry, ingredientById, reminderSettings, lang]);

  const saveReminderSettings = async (next: ExpiryReminderSettings) => {
    await updateSettings({ expiryReminders: next });
  };

  const toggleEnabled = async () => {
    setBusy(true);
    try {
      if (reminderSettings.enabled && reminderPermission === 'granted') {
        await saveReminderSettings({ ...reminderSettings, enabled: false });
        return;
      }
      if (reminderPermission === 'denied') {
        await Linking.openSettings();
        return;
      }
      const permission = await requestExpiryReminderPermission();
      if (permission === 'granted') {
        await saveReminderSettings({ ...reminderSettings, enabled: true });
      }
    } finally {
      setBusy(false);
    }
  };

  const toggleLead = async (lead: number) => {
    const exists = reminderSettings.leadDays.includes(lead);
    const next = exists
      ? reminderSettings.leadDays.filter((item) => item !== lead)
      : [...reminderSettings.leadDays, lead];
    if (next.length === 0) return;
    await saveReminderSettings({ ...reminderSettings, leadDays: next.sort((a, b) => b - a) });
  };

  const statusText = permissionText(reminderPermission, s);
  const scheduleText = scheduledReminderCount > 0
    ? s.remindersScheduled(scheduledReminderCount)
    : s.remindersNothingScheduled;
  const toggleLabel = reminderSettings.enabled && reminderPermission === 'granted'
    ? s.remindersDisable
    : reminderPermission === 'denied'
      ? s.remindersOpenSettings
      : reminderSettings.enabled
        ? s.remindersAllow
        : s.remindersEnable;

  return (
    <AppBackground>
      <ScreenHeader title={s.remindersTitle} />
      <Text style={styles.intro}>{s.remindersIntro}</Text>

      <FutterCard padding="md" style={styles.statusCard}>
        <View style={styles.statusTop}>
          <View style={[styles.dot, reminderSettings.enabled && reminderPermission === 'granted' && styles.dotActive]} />
          <View style={styles.statusCopy}>
            <Text style={styles.statusTitle}>{reminderSettings.enabled ? s.remindersEnabled : s.remindersDisabled}</Text>
            <Text style={styles.statusText}>{statusText}</Text>
            {reminderSettings.enabled && reminderPermission === 'granted' ? (
              <Text style={styles.statusText}>{scheduleText}</Text>
            ) : null}
          </View>
        </View>
        <FutterButton
          label={toggleLabel}
          variant={reminderSettings.enabled && reminderPermission === 'granted' ? 'outline' : 'primary'}
          disabled={busy || reminderPermission === 'unsupported'}
          onPress={() => void toggleEnabled()}
        />
      </FutterCard>

      <Section title={s.remindersTime}>
        <View style={styles.chips}>
          {HOURS.map((hour) => (
            <FutterButton
              key={hour}
              small
              label={`${String(hour).padStart(2, '0')}:${String(reminderSettings.minute).padStart(2, '0')}`}
              variant={reminderSettings.hour === hour ? 'primary' : 'outline'}
              onPress={() => void saveReminderSettings({ ...reminderSettings, hour })}
            />
          ))}
        </View>
      </Section>

      <Section title={s.remindersLeadDays}>
        <View style={styles.chips}>
          {LEADS.map((lead) => (
            <FutterButton
              key={lead}
              small
              label={lead === 0 ? s.remindersOnDate : s.remindersDaysBefore(lead)}
              variant={reminderSettings.leadDays.includes(lead) ? 'primary' : 'outline'}
              onPress={() => void toggleLead(lead)}
            />
          ))}
        </View>
      </Section>

      <Section title={s.remindersEstimates} note={s.remindersEstimatesNote}>
        <FutterButton
          label={reminderSettings.includeEstimated ? s.yes : s.no}
          variant={reminderSettings.includeEstimated ? 'primary' : 'outline'}
          onPress={() => void saveReminderSettings({
            ...reminderSettings,
            includeEstimated: !reminderSettings.includeEstimated,
          })}
        />
      </Section>

      <Section title={s.remindersPreview}>
        {preview.length === 0 ? (
          <Text style={styles.body}>{s.remindersNothingScheduled}</Text>
        ) : (
          <View style={styles.previewList}>
            {preview.map((item) => (
              <View key={item.id} style={styles.previewRow}>
                <Text style={styles.previewDate}>{formatDateTime(item.fireDate, lang)}</Text>
                <View style={styles.previewCopy}>
                  <Text style={styles.previewTitle}>{item.title}</Text>
                  <Text style={styles.body}>{item.body}</Text>
                </View>
              </View>
            ))}
          </View>
        )}
      </Section>

      <FutterButton
        label={s.remindersTest}
        variant="outline"
        disabled={reminderPermission === 'unsupported'}
        onPress={() => void sendTestExpiryReminder()}
      />
      <Text style={styles.privacy}>{s.remindersPrivacy}</Text>
    </AppBackground>
  );
}

function Section({ title, note, children }: { title: string; note?: string; children: React.ReactNode }) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {note ? <Text style={styles.note}>{note}</Text> : null}
      <FutterCard padding="md">{children}</FutterCard>
    </View>
  );
}

function permissionText(permission: string, s: ReturnType<typeof stringsFor>): string {
  if (permission === 'granted') return s.remindersPermissionGranted;
  if (permission === 'denied') return s.remindersPermissionDenied;
  if (permission === 'unsupported') return s.remindersUnsupported;
  return s.remindersPermissionUndetermined;
}

function formatDateTime(iso: string, lang: 'de' | 'en'): string {
  const date = new Date(iso);
  return new Intl.DateTimeFormat(lang === 'de' ? 'de-DE' : 'en-GB', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

const styles = StyleSheet.create({
  intro: { ...type.body, marginBottom: space.lg },
  statusCard: { gap: space.lg, marginBottom: space.xl },
  statusTop: { flexDirection: 'row', alignItems: 'flex-start', gap: space.md },
  statusCopy: { flex: 1, gap: space.xs },
  statusTitle: { ...type.h2 },
  statusText: { ...type.muted },
  dot: { width: 14, height: 14, marginTop: 5, borderRadius: 7, borderWidth: 1.5, borderColor: color.ink, backgroundColor: color.surface },
  dotActive: { backgroundColor: color.ink },
  section: { marginBottom: space.lg },
  sectionTitle: { ...type.h2, marginBottom: space.sm },
  note: { ...type.muted, marginBottom: space.sm },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  body: { ...type.body },
  previewList: { gap: space.md },
  previewRow: { flexDirection: 'row', gap: space.md, alignItems: 'flex-start' },
  previewDate: { ...type.muted, width: 86, fontVariant: ['tabular-nums'] },
  previewCopy: { flex: 1 },
  previewTitle: { ...type.body, fontWeight: '700' },
  privacy: { ...type.muted, marginTop: space.md, textAlign: 'center' },
});

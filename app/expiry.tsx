import { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { AppBackground } from '@/components/AppBackground';
import { ScreenHeader } from '@/components/ScreenHeader';
import { FutterButton } from '@/components/FutterButton';
import { FutterCard } from '@/components/FutterCard';
import { IngredientRow } from '@/components/IngredientRow';
import { ExpiryBadge } from '@/components/ExpiryBadge';
import { EmptyState } from '@/components/EmptyState';
import { WorriedCarrot } from '@/illustrations/mascots';
import { useAppState } from '@/state/AppState';
import { stringsFor } from '@/i18n';
import { expiryInfo } from '@/domain/expiry/expiry';
import { color, space, type } from '@/design/tokens';

export default function ExpiryScreen() {
  const { lang, pantry, ingredientById } = useAppState();
  const s = stringsFor(lang);
  const todayIso = new Date().toISOString().slice(0, 10);

  const groups = useMemo(() => {
    const today: typeof rows = [];
    const soon: typeof rows = [];
    const unclear: typeof rows = [];
    const rows = pantry
      .map((b) => ({ batch: b, info: expiryInfo(b, b.customIngredient ?? ingredientById.get(b.ingredientId), todayIso) }))
      .filter((r) => r.info.status !== 'ok' && r.info.status !== 'unknown');
    for (const r of rows) {
      if (r.info.status === 'today' || r.info.status === 'pastUseBy') today.push(r);
      else if (r.info.status === 'soon') soon.push(r);
      else unclear.push(r); // checkFirst / estimate
    }
    return { today, soon, unclear };
  }, [pantry, ingredientById, todayIso]);

  const total = groups.today.length + groups.soon.length + groups.unclear.length;

  return (
    <AppBackground>
      <ScreenHeader title={s.expiryTitle} />

      {total === 0 ? (
        <EmptyState
          illustration={<WorriedCarrot size={110} />}
          title={s.useTodayFirst}
          body={s.pantryEmptyBody}
        />
      ) : null}

      {groups.today.length > 0 ? (
        <Section title={s.useTodayFirst}>
          {groups.today.map(({ batch, info }) => renderRow(batch, info, ingredientById, lang, s))}
        </Section>
      ) : null}

      {groups.soon.length > 0 ? (
        <Section title={s.expirySoon}>
          {groups.soon.map(({ batch, info }) => renderRow(batch, info, ingredientById, lang, s))}
        </Section>
      ) : null}

      {groups.unclear.length > 0 ? (
        <Section title={s.expiryUnclear}>
          {groups.unclear.map(({ batch, info }) => renderRow(batch, info, ingredientById, lang, s))}
        </Section>
      ) : null}

      {total > 0 ? (
        <FutterButton
          label={s.cookNow}
          onPress={() => {
            const names = pantry
              .filter((b) => groups.today.some((r) => r.batch.id === b.id) || groups.soon.some((r) => r.batch.id === b.id))
              .map((b) => (b.customIngredient ?? ingredientById.get(b.ingredientId))?.names[lang]?.one)
              .filter(Boolean) as string[];
            router.push({ pathname: '/results', params: { q: names.join(', ') } });
          }}
        />
      ) : null}

      <View style={styles.reminderLink}>
        <FutterButton
          label={s.remindersOpen}
          variant="outline"
          onPress={() => router.push('/reminders')}
        />
      </View>
    </AppBackground>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View style={styles.section}>
      <Text style={styles.h}>{title}</Text>
      <FutterCard padding="sm">{children}</FutterCard>
    </View>
  );
}

function renderRow(batch: any, info: any, ingredientById: any, lang: any, s: any) {
  const ing = batch.customIngredient ?? ingredientById.get(batch.ingredientId);
  if (!ing) return null;
  return (
    <IngredientRow
      key={batch.id}
      ingredient={ing}
      lang={lang}
      right={<ExpiryBadge info={info} lang={lang} />}
      onPress={() => router.push({ pathname: '/pantry/[id]', params: { id: batch.id } })}
    />
  );
}

const styles = StyleSheet.create({
  section: { marginBottom: space.lg },
  h: { ...type.h2, marginBottom: space.sm, color: color.ink },
  reminderLink: { marginTop: space.lg },
});

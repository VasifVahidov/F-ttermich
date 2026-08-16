import { StyleSheet, Text, View } from 'react-native';
import type { Heat, Lang, RecipeStep as RS, StoveScale } from '@/domain/types';
import { heatStep } from '@/domain/heat/heat';
import { color, radius, space, type } from '@/design/tokens';
import { stringsFor } from '@/i18n';

interface Props {
  step: RS;
  index: number;
  total: number;
  lang: Lang;
  stoveScale: StoveScale;
}

const HEAT_LABEL: Record<Heat, keyof ReturnType<typeof stringsFor>> = {
  off: 'heatOff',
  low: 'heatLow',
  medium: 'heatMedium',
  mediumHigh: 'heatMediumHigh',
  high: 'heatHigh',
};

export function RecipeStepView({ step, index, total, lang, stoveScale }: Props) {
  const s = stringsFor(lang);
  const heat = step.heat ? heatStep(step.heat, stoveScale) : null;
  const heatLabel = step.heat ? (s[HEAT_LABEL[step.heat]] as string | undefined) : undefined;

  return (
    <View style={styles.container}>
      <Text style={styles.counter}>{s.stepOf(index + 1, total)}</Text>
      <Text style={styles.title}>{step.title[lang]}</Text>
      <Text style={styles.text}>{step.text[lang]}</Text>

      {step.heat && step.heat !== 'off' ? (
        <View style={styles.metaRow}>
          <MetaChip text={heatLabel ?? String(step.heat)} />
          {heat ? <MetaChip text={s.heatStep(heat.step, heat.max)} /> : null}
        </View>
      ) : null}

      {step.durationSec ? (
        <MetaChip text={s.stepDuration(Math.round(step.durationSec / 60))} />
      ) : null}

      {step.cue?.[lang] ? (
        <View style={styles.cueBox}>
          <Text style={styles.cueLabel}>{s.stepCue}</Text>
          <Text style={styles.cueText}>{step.cue[lang]}</Text>
        </View>
      ) : null}

      {step.warning?.[lang] ? (
        <View style={styles.warnBox}>
          <Text style={styles.warnLabel}>{s.stepWarning}</Text>
          <Text style={styles.warnText}>{step.warning[lang]}</Text>
        </View>
      ) : null}
    </View>
  );
}

function MetaChip({ text }: { text: string }) {
  return (
    <View style={styles.chip}><Text style={styles.chipText}>{text}</Text></View>
  );
}

const styles = StyleSheet.create({
  container: { gap: space.md },
  counter: { ...type.muted, textTransform: 'uppercase', letterSpacing: 1 },
  title: { ...type.title, fontSize: 22 },
  text: { ...type.bodyBig },
  metaRow: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  chip: {
    alignSelf: 'flex-start',
    paddingHorizontal: space.sm,
    paddingVertical: 4,
    borderRadius: radius.sm,
    backgroundColor: color.paper,
    borderWidth: 1,
    borderColor: color.divider,
  },
  chipText: { fontSize: 14, fontWeight: '600', color: color.ink },
  cueBox: {
    backgroundColor: color.paper,
    borderLeftWidth: 3,
    borderLeftColor: color.ink,
    padding: space.md,
    borderRadius: radius.sm,
  },
  cueLabel: { ...type.muted, textTransform: 'uppercase', letterSpacing: 1, marginBottom: 2 },
  cueText: { ...type.body },
  warnBox: {
    backgroundColor: color.warnBg,
    padding: space.md,
    borderRadius: radius.sm,
  },
  warnLabel: { fontSize: 12, textTransform: 'uppercase', letterSpacing: 1, marginBottom: 2, color: color.warnInk, fontWeight: '700' },
  warnText: { ...type.body, color: color.warnInk },
});

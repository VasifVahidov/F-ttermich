/**
 * Ingredient illustration registry.
 *
 * Design goals (spec §13, §14): black-and-white, slightly imperfect,
 * quiet humour, tiny SVGs (no PNG). Ingredients not yet drawn fall
 * back to a plain lettered chip — recognisable, never broken, and a
 * discoverable "please contribute a drawing" affordance.
 *
 * Every component here is a stateless SVG. No colour depends on state;
 * state (expiring, planted, etc.) is communicated in the surrounding
 * UI copy, never by facial expression alone (a11y).
 */
import type { ComponentType } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Ellipse, G, Line, Path } from 'react-native-svg';
import { color } from '@/design/tokens';

export interface IllustrationProps {
  size?: number;
  title?: string;
}

const STROKE = color.ink;
const SW = 1.6; // stroke width — thin enough to feel like a pen line

// ── Carrot ─────────────────────────────────────────────────
export function Carrot({ size = 48, title = 'Carrot' }: IllustrationProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 48 48" accessibilityLabel={title}>
      <G stroke={STROKE} strokeWidth={SW} strokeLinecap="round" strokeLinejoin="round" fill="none">
        <Path d="M14 18 L34 18 L26 42 Q24 44 22 42 Z" />
        <Path d="M18 26 L28 26 M20 32 L26 32" />
        <Path d="M20 18 L18 10 M24 18 L24 8 M28 18 L30 11" />
      </G>
    </Svg>
  );
}

// ── Onion ──────────────────────────────────────────────────
export function Onion({ size = 48, title = 'Onion' }: IllustrationProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 48 48" accessibilityLabel={title}>
      <G stroke={STROKE} strokeWidth={SW} strokeLinecap="round" strokeLinejoin="round" fill="none">
        <Path d="M24 12 Q10 20 12 32 Q14 44 24 44 Q34 44 36 32 Q38 20 24 12 Z" />
        <Path d="M24 12 L21 6 M24 12 L26 5 M24 12 L28 7" />
        <Path d="M18 22 Q24 32 30 22 M15 30 Q24 40 33 30" />
      </G>
    </Svg>
  );
}

// ── Egg ────────────────────────────────────────────────────
export function Egg({ size = 48, title = 'Egg' }: IllustrationProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 48 48" accessibilityLabel={title}>
      <G stroke={STROKE} strokeWidth={SW} strokeLinecap="round" strokeLinejoin="round" fill="none">
        <Path d="M24 6 Q12 10 12 28 Q12 42 24 42 Q36 42 36 28 Q36 10 24 6 Z" />
        <Circle cx={20} cy={24} r={1.2} fill={STROKE} />
        <Circle cx={28} cy={24} r={1.2} fill={STROKE} />
        <Path d="M20 32 Q24 30 28 32" />
      </G>
    </Svg>
  );
}

// ── Potato ─────────────────────────────────────────────────
export function Potato({ size = 48, title = 'Potato' }: IllustrationProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 48 48" accessibilityLabel={title}>
      <G stroke={STROKE} strokeWidth={SW} strokeLinecap="round" strokeLinejoin="round" fill="none">
        <Path d="M10 22 Q8 30 14 36 Q22 42 32 40 Q42 38 40 28 Q38 18 30 14 Q20 10 14 14 Q8 18 10 22 Z" />
        <Circle cx={20} cy={22} r={0.9} fill={STROKE} />
        <Circle cx={28} cy={20} r={0.9} fill={STROKE} />
        <Circle cx={30} cy={30} r={0.9} fill={STROKE} />
        <Circle cx={18} cy={32} r={0.9} fill={STROKE} />
      </G>
    </Svg>
  );
}

// ── Tomato ─────────────────────────────────────────────────
export function Tomato({ size = 48, title = 'Tomato' }: IllustrationProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 48 48" accessibilityLabel={title}>
      <G stroke={STROKE} strokeWidth={SW} strokeLinecap="round" strokeLinejoin="round" fill="none">
        <Circle cx={24} cy={28} r={14} />
        <Path d="M24 14 L22 8 L20 10 M24 14 L24 7 M24 14 L26 8 L28 10 M24 14 L18 11 M24 14 L30 11" />
        <Path d="M14 28 Q24 24 34 28" />
      </G>
    </Svg>
  );
}

// ── Garlic ─────────────────────────────────────────────────
export function Garlic({ size = 48, title = 'Garlic' }: IllustrationProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 48 48" accessibilityLabel={title}>
      <G stroke={STROKE} strokeWidth={SW} strokeLinecap="round" strokeLinejoin="round" fill="none">
        <Path d="M24 8 Q14 14 14 28 Q14 40 24 42 Q34 40 34 28 Q34 14 24 8 Z" />
        <Path d="M24 8 L24 42 M18 12 Q22 26 18 40 M30 12 Q26 26 30 40" />
      </G>
    </Svg>
  );
}

// ── Rice bag (rice, basmati, jasmine) ──────────────────────
export function RiceBag({ size = 48, title = 'Rice' }: IllustrationProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 48 48" accessibilityLabel={title}>
      <G stroke={STROKE} strokeWidth={SW} strokeLinecap="round" strokeLinejoin="round" fill="none">
        <Path d="M14 12 L34 12 L36 42 L12 42 Z" />
        <Path d="M18 18 L30 18 M18 22 L30 22" />
        <Ellipse cx={20} cy={30} rx={1.4} ry={0.7} />
        <Ellipse cx={26} cy={30} rx={1.4} ry={0.7} />
        <Ellipse cx={23} cy={34} rx={1.4} ry={0.7} />
      </G>
    </Svg>
  );
}

// ── Milk carton ────────────────────────────────────────────
export function MilkCarton({ size = 48, title = 'Milk' }: IllustrationProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 48 48" accessibilityLabel={title}>
      <G stroke={STROKE} strokeWidth={SW} strokeLinecap="round" strokeLinejoin="round" fill="none">
        <Path d="M16 10 L32 10 L32 16 L36 22 L36 42 L12 42 L12 22 L16 16 Z" />
        <Line x1={12} y1={22} x2={36} y2={22} />
        <Path d="M18 28 L30 28 M18 32 L26 32" />
      </G>
    </Svg>
  );
}

// ── Bread loaf ─────────────────────────────────────────────
export function Bread({ size = 48, title = 'Bread' }: IllustrationProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 48 48" accessibilityLabel={title}>
      <G stroke={STROKE} strokeWidth={SW} strokeLinecap="round" strokeLinejoin="round" fill="none">
        <Path d="M8 24 Q10 14 24 14 Q38 14 40 24 Q40 32 32 34 L16 34 Q8 32 8 24 Z" />
        <Path d="M14 22 Q18 28 24 22 M24 22 Q30 28 34 22" />
      </G>
    </Svg>
  );
}

// ── Salt shaker (also pepper) ──────────────────────────────
export function Shaker({ size = 48, title = 'Shaker' }: IllustrationProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 48 48" accessibilityLabel={title}>
      <G stroke={STROKE} strokeWidth={SW} strokeLinecap="round" strokeLinejoin="round" fill="none">
        <Path d="M18 10 L30 10 L30 14 L32 16 L32 40 Q32 42 30 42 L18 42 Q16 42 16 40 L16 16 L18 14 Z" />
        <Line x1={16} y1={22} x2={32} y2={22} />
        <Circle cx={22} cy={16} r={0.7} fill={STROKE} />
        <Circle cx={26} cy={16} r={0.7} fill={STROKE} />
        <Circle cx={24} cy={13} r={0.7} fill={STROKE} />
      </G>
    </Svg>
  );
}

// ── Chili pepper ───────────────────────────────────────────
export function Chili({ size = 48, title = 'Chili' }: IllustrationProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 48 48" accessibilityLabel={title}>
      <G stroke={STROKE} strokeWidth={SW} strokeLinecap="round" strokeLinejoin="round" fill="none">
        <Path d="M14 14 Q22 12 26 18 Q34 24 36 36 Q28 42 22 34 Q16 28 14 18 Z" />
        <Path d="M14 14 L10 8 M14 14 L18 8" />
      </G>
    </Svg>
  );
}

// ── Fish ───────────────────────────────────────────────────
export function Fish({ size = 48, title = 'Fish' }: IllustrationProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 48 48" accessibilityLabel={title}>
      <G stroke={STROKE} strokeWidth={SW} strokeLinecap="round" strokeLinejoin="round" fill="none">
        <Path d="M6 24 Q14 12 26 12 Q36 14 40 24 Q36 34 26 36 Q14 36 6 24 Z" />
        <Path d="M40 24 L46 18 L46 30 Z" />
        <Circle cx={30} cy={22} r={1.2} fill={STROKE} />
        <Path d="M18 24 Q22 26 26 24" />
      </G>
    </Svg>
  );
}

// ── Lentils bag ────────────────────────────────────────────
export function LentilsBag({ size = 48, title = 'Lentils' }: IllustrationProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 48 48" accessibilityLabel={title}>
      <G stroke={STROKE} strokeWidth={SW} strokeLinecap="round" strokeLinejoin="round" fill="none">
        <Path d="M12 14 L36 14 L34 42 L14 42 Z" />
        <Circle cx={20} cy={24} r={1} fill={STROKE} />
        <Circle cx={26} cy={24} r={1} fill={STROKE} />
        <Circle cx={23} cy={30} r={1} fill={STROKE} />
        <Circle cx={20} cy={34} r={1} fill={STROKE} />
        <Circle cx={28} cy={32} r={1} fill={STROKE} />
      </G>
    </Svg>
  );
}

// ── Fallback lettered chip ─────────────────────────────────
function LetterFallback({ size = 48, title = '?' }: IllustrationProps) {
  const letter = (title ?? '?').trim().slice(0, 2).toUpperCase() || '?';
  return (
    <View
      style={[styles.fallback, { width: size, height: size }]}
      accessibilityLabel={title}
    >
      <Text style={styles.fallbackText}>{letter}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  fallback: {
    borderWidth: 1.5,
    borderColor: STROKE,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: color.surface,
  },
  fallbackText: { color: STROKE, fontWeight: '700', fontSize: 14 },
});

// ── Registry ───────────────────────────────────────────────
const REGISTRY: Record<string, ComponentType<IllustrationProps>> = {
  carrot: Carrot,
  onion: Onion,
  'spring-onion': Onion, // reuse until drawn
  egg: Egg,
  potato: Potato,
  tomato: Tomato,
  'cherry-tomato': Tomato,
  garlic: Garlic,
  rice: RiceBag,
  'basmati-rice': RiceBag,
  'jasmine-rice': RiceBag,
  milk: MilkCarton,
  bread: Bread,
  salt: Shaker,
  pepper: Shaker,
  chili: Chili,
  fish: Fish,
  salmon: Fish,
  tuna: Fish,
  'red-lentils': LentilsBag,
  'green-lentils': LentilsBag,
  'brown-lentils': LentilsBag,
  chickpeas: LentilsBag,
};

export function IngredientIllustration({
  illustrationId,
  name,
  size = 40,
}: {
  illustrationId?: string;
  name: string;
  size?: number;
}) {
  const C = illustrationId ? REGISTRY[illustrationId] : undefined;
  if (!C) return <LetterFallback size={size} title={name} />;
  return <C size={size} title={name} />;
}

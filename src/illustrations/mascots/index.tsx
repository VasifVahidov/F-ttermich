import Svg, { Circle, G, Path } from 'react-native-svg';
import { color } from '@/design/tokens';

const STROKE = color.ink;
const SW = 1.8;

export function SleepyBlob({ size = 96 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 96 96" accessibilityLabel="A sleepy blob">
      <G stroke={STROKE} strokeWidth={SW} strokeLinecap="round" strokeLinejoin="round" fill="none">
        <Path d="M18 62 Q10 40 32 30 Q56 20 74 40 Q88 60 72 74 Q52 86 32 78 Q18 74 18 62 Z" />
        <Path d="M36 52 Q40 50 44 52 M56 52 Q60 50 64 52" />
        <Path d="M42 66 Q48 68 54 66" />
        <Path d="M22 30 L18 24 M30 24 L28 18" />
      </G>
    </Svg>
  );
}

export function ConfusedEgg({ size = 96 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 96 96" accessibilityLabel="A confused egg">
      <G stroke={STROKE} strokeWidth={SW} strokeLinecap="round" strokeLinejoin="round" fill="none">
        <Path d="M48 14 Q22 22 22 58 Q22 82 48 82 Q74 82 74 58 Q74 22 48 14 Z" />
        <Circle cx={40} cy={52} r={2} fill={STROKE} />
        <Path d="M52 48 Q58 48 60 54 Q60 58 54 58" />
        <Circle cx={54} cy={62} r={1.2} fill={STROKE} />
        <Path d="M36 68 Q48 66 60 70" />
      </G>
    </Svg>
  );
}

export function WorriedCarrot({ size = 96 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 96 96" accessibilityLabel="A worried carrot">
      <G stroke={STROKE} strokeWidth={SW} strokeLinecap="round" strokeLinejoin="round" fill="none">
        <Path d="M28 38 L68 38 L54 84 Q48 88 42 84 Z" />
        <Path d="M36 22 L34 12 M46 24 L46 8 M56 22 L60 12 M44 24 L38 14 M50 24 L56 14" />
        <Circle cx={42} cy={54} r={1.6} fill={STROKE} />
        <Circle cx={54} cy={54} r={1.6} fill={STROKE} />
        <Path d="M40 68 Q48 64 56 68" />
      </G>
    </Svg>
  );
}


export function PotatoChef({ size = 120 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 120 120" accessibilityLabel="A judgemental potato chef">
      <G stroke={STROKE} strokeWidth={SW} strokeLinecap="round" strokeLinejoin="round" fill="none">
        <Path d="M35 20 Q60 10 84 22 Q98 30 98 62 Q98 92 66 100 Q34 106 24 78 Q18 60 22 42 Q25 28 35 20 Z" fill={color.surface} />
        <Path d="M36 17 Q47 10 60 10 Q73 10 84 17 L84 21 Q72 18 60 18 Q48 18 36 21 Z" fill="#F2C94C" />
        <Path d="M46 19 L46 14 M54 18 L54 13 M62 18 L62 13 M70 18 L70 13 M78 19 L78 14" />
        <Path d="M44 27 Q47 18 58 17 Q59 10 66 10 Q74 10 77 18 Q87 18 90 27 Q80 23 68 23 Q56 23 44 27 Z" />
        <Circle cx={48} cy={54} r={2} fill={STROKE} />
        <Circle cx={72} cy={54} r={2} fill={STROKE} />
        <Path d="M44 47 Q48 44 54 46" />
        <Path d="M66 46 Q72 44 76 47" />
        <Path d="M48 68 L72 68" />
        <Path d="M46 69 Q60 66 74 69" />
        <Path d="M60 57 L59 63" />
        <Path d="M35 72 Q27 78 28 88" />
        <Path d="M85 72 Q93 78 92 88" />
        <Path d="M45 100 Q44 110 51 114" />
        <Path d="M74 100 Q75 110 68 114" />
        <Path d="M24 78 Q38 86 98 80" />
      </G>
    </Svg>
  );
}

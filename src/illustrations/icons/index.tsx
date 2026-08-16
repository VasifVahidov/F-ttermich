import Svg, { G, Line, Path, Polyline } from 'react-native-svg';
import { color } from '@/design/tokens';

const STROKE = color.ink;

interface IconProps {
  size?: number;
  stroke?: string;
  strokeWidth?: number;
}

function base({ size = 24, stroke = STROKE, strokeWidth = 2, children }: IconProps & { children: React.ReactNode }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <G stroke={stroke} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" fill="none">
        {children}
      </G>
    </Svg>
  );
}

export const ArrowBack = (p: IconProps) => base({ ...p, children: <>
  <Line x1={19} y1={12} x2={5} y2={12} />
  <Polyline points="10 6 5 12 10 18" />
</> });

export const Plus = (p: IconProps) => base({ ...p, children: <>
  <Line x1={12} y1={4} x2={12} y2={20} />
  <Line x1={4} y1={12} x2={20} y2={12} />
</> });

export const Trash = (p: IconProps) => base({ ...p, children: <>
  <Polyline points="4 7 20 7" />
  <Path d="M6 7 L7 20 Q7 21 8 21 L16 21 Q17 21 17 20 L18 7" />
  <Path d="M9 7 V5 Q9 4 10 4 H14 Q15 4 15 5 V7" />
</> });

export const Check = (p: IconProps) => base({ ...p, children:
  <Polyline points="4 12 10 18 20 6" />
});

export const Chevron = (p: IconProps) => base({ ...p, children:
  <Polyline points="9 6 15 12 9 18" />
});

export const Clock = (p: IconProps) => base({ ...p, children: <>
  <Path d="M12 4 A8 8 0 1 1 4 12 A8 8 0 0 1 12 4 Z" />
  <Polyline points="12 8 12 12 15 14" />
</> });

export const Search = (p: IconProps) => base({ ...p, children: <>
  <Path d="M10 4 A6 6 0 1 1 4 10 A6 6 0 0 1 10 4 Z" />
  <Line x1={14.5} y1={14.5} x2={20} y2={20} />
</> });

export const Fridge = (p: IconProps) => base({ ...p, children: <>
  <Path d="M6 3 H18 V21 H6 Z" />
  <Line x1={6} y1={10} x2={18} y2={10} />
  <Line x1={9} y1={6} x2={9} y2={8} />
  <Line x1={9} y1={13} x2={9} y2={17} />
</> });

export const Flame = (p: IconProps) => base({ ...p, children:
  <Path d="M12 3 Q10 8 8 10 Q6 13 8 17 Q10 21 14 21 Q18 20 18 15 Q18 12 15 10 Q14 12 13 12 Q14 9 12 3 Z" />
});

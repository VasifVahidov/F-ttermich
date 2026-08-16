import Svg, { Circle, G, Line, Path, Rect } from 'react-native-svg';
import { color } from '@/design/tokens';

const ink = color.ink;
const paper = color.surface;

export function BarcodeFrameArt({ width = 220 }: { width?: number }) {
  const height = Math.round(width * 0.66);
  return (
    <Svg width={width} height={height} viewBox="0 0 220 145">
      <G stroke={ink} strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" fill="none">
        <Path d="M22 47 V22 H48 M172 22 H198 V47 M22 98 V123 H48 M172 123 H198 V98" />
        <Rect x="47" y="38" width="126" height="68" rx="9" fill={paper} />
        <Line x1="61" y1="51" x2="61" y2="94" strokeWidth={3} />
        <Line x1="68" y1="47" x2="68" y2="98" />
        <Line x1="74" y1="51" x2="74" y2="94" strokeWidth={4} />
        <Line x1="83" y1="47" x2="83" y2="98" strokeWidth={2.5} />
        <Line x1="90" y1="51" x2="90" y2="94" />
        <Line x1="96" y1="47" x2="96" y2="98" strokeWidth={4} />
        <Line x1="106" y1="51" x2="106" y2="94" strokeWidth={2.5} />
        <Line x1="113" y1="47" x2="113" y2="98" />
        <Line x1="120" y1="51" x2="120" y2="94" strokeWidth={4} />
        <Line x1="130" y1="47" x2="130" y2="98" strokeWidth={2.5} />
        <Line x1="137" y1="51" x2="137" y2="94" />
        <Line x1="144" y1="47" x2="144" y2="98" strokeWidth={4} />
        <Line x1="154" y1="51" x2="154" y2="94" strokeWidth={2} />
      </G>
    </Svg>
  );
}

export function ScanPotato({ width = 130 }: { width?: number }) {
  const height = Math.round(width * 0.9);
  return (
    <Svg width={width} height={height} viewBox="0 0 130 117">
      <G stroke={ink} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" fill="none">
        <Path d="M34 29 Q45 17 64 20 Q85 22 95 42 Q104 65 94 88 Q84 107 59 104 Q35 101 26 83 Q16 64 22 45 Q26 34 34 29 Z" fill={paper} />
        <Path d="M37 28 Q48 19 65 20 L63 27 Q49 26 39 34 Z" fill="#F2C94C" />
        <Path d="M39 26 Q34 17 42 13 Q43 4 52 10 Q60 3 68 10 Q79 8 82 18 Q83 25 75 29 Q57 24 39 26 Z" fill={paper} />
        <Circle cx="48" cy="52" r="1.7" fill={ink} />
        <Circle cx="69" cy="52" r="1.7" fill={ink} />
        <Path d="M42 45 Q48 42 54 45 M64 45 Q70 42 76 45" />
        <Path d="M45 63 Q59 59 73 63 L72 68 Q59 65 46 68 Z" fill={ink} />
        <Path d="M51 78 Q59 82 67 78" />
        <Path d="M25 61 Q13 62 11 77 Q10 87 20 90" />
        <Rect x="4" y="75" width="25" height="19" rx="4" fill={paper} />
        <Line x1="10" y1="80" x2="10" y2="90" />
        <Line x1="14" y1="78" x2="14" y2="92" />
        <Line x1="19" y1="80" x2="19" y2="90" />
        <Line x1="23" y1="78" x2="23" y2="92" />
        <Path d="M95 59 Q110 59 113 74" />
        <Path d="M106 72 L118 72 L122 91 H102 Z" fill={paper} />
      </G>
    </Svg>
  );
}

export function ProductBoxArt({ width = 150 }: { width?: number }) {
  const height = Math.round(width * 0.82);
  return (
    <Svg width={width} height={height} viewBox="0 0 150 123">
      <G stroke={ink} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" fill="none">
        <Path d="M31 29 L82 17 L119 36 L68 50 Z" fill={paper} />
        <Path d="M31 29 V91 L68 108 V50 Z" fill={paper} />
        <Path d="M68 50 V108 L119 91 V36 Z" fill={paper} />
        <Rect x="78" y="61" width="29" height="25" rx="3" />
        <Line x1="83" y1="66" x2="83" y2="81" />
        <Line x1="88" y1="64" x2="88" y2="83" strokeWidth={3} />
        <Line x1="95" y1="66" x2="95" y2="81" />
        <Line x1="101" y1="64" x2="101" y2="83" strokeWidth={3} />
        <Path d="M41 51 Q49 45 57 51 M42 62 Q50 68 58 62" />
      </G>
    </Svg>
  );
}

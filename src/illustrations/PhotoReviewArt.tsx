import Svg, { Circle, G, Line, Path, Rect, Text as SvgText } from 'react-native-svg';
import { color } from '@/design/tokens';

const ink = color.ink;
const paper = color.surface;
const yellow = '#F2C94C';
const stroke = 2.1;

export function RecognitionHero({ width = 360 }: { width?: number }) {
  const h = Math.round(width * 0.58);
  return (
    <Svg width={width} height={h} viewBox="0 0 360 210">
      <G stroke={ink} strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round" fill="none">
        <Path d="M13 19 Q13 4 31 4 H139 Q157 4 157 22 V69 Q157 87 139 89 L149 104 L130 91 H31 Q13 91 13 73 Z" fill={paper} />
        <SvgText x="84" y="34" textAnchor="middle" fontSize="15" fontWeight="700" fill={ink} stroke="none">Nicht alles</SvgText>
        <SvgText x="84" y="56" textAnchor="middle" fontSize="15" fontWeight="700" fill={ink} stroke="none">was rund ist,</SvgText>
        <SvgText x="84" y="78" textAnchor="middle" fontSize="15" fontWeight="700" fill={ink} stroke="none">ist automatisch</SvgText>
        <SvgText x="84" y="98" textAnchor="middle" fontSize="15" fontWeight="700" fill={ink} stroke="none">eine Zwiebel!</SvgText>

        <Path d="M224 48 Q245 36 265 47 Q284 57 288 91 Q292 131 279 159 Q268 181 244 177 Q224 174 218 152 Q212 132 215 91 Q217 61 224 48 Z" fill={paper} />
        <Path d="M224 47 Q246 35 266 47 L263 55 Q245 51 225 58 Z" fill={yellow} />
        <Path d="M232 55 V47 M240 53 V45 M248 52 V44 M256 53 V45" strokeWidth="1.1" />
        <Path d="M225 47 Q220 34 230 29 Q231 16 242 20 Q250 10 260 19 Q271 17 275 29 Q286 32 283 44 Q278 52 267 55 Q246 49 225 47 Z" fill={paper} />
        <Path d="M233 86 Q239 82 245 86 M255 86 Q261 82 267 86" />
        <Circle cx="241" cy="94" r="1.8" fill={ink} />
        <Circle cx="261" cy="94" r="1.8" fill={ink} />
        <Path d="M236 105 Q251 101 266 105 L265 111 Q251 108 237 111 Z" fill={ink} />
        <Path d="M245 122 Q251 126 257 122" />
        <Path d="M218 109 Q206 114 204 129" />
        <Path d="M286 111 Q296 116 297 130" />
        <Path d="M228 176 Q224 188 233 189 M268 175 Q274 188 264 189" />

        <Circle cx="197" cy="79" r="27" fill={paper} />
        <Circle cx="197" cy="79" r="20" />
        <Line x1="217" y1="99" x2="237" y2="121" strokeWidth="5" />
        <Path d="M211 103 Q218 99 224 106" />
        <Path d="M219 113 Q208 117 205 130" />
        <Line x1="183" y1="192" x2="306" y2="192" />
      </G>
    </Svg>
  );
}

export function ExpandCorners({ size = 24 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <G stroke={ink} strokeWidth={2} fill="none" strokeLinecap="round" strokeLinejoin="round">
        <Path d="M8 4 H4 V8 M16 4 H20 V8 M4 16 V20 H8 M20 16 V20 H16" />
        <Path d="M9 9 L4 4 M15 9 L20 4 M9 15 L4 20 M15 15 L20 20" />
      </G>
    </Svg>
  );
}

export function CategoryTagIcon({ size = 24 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <G stroke={ink} strokeWidth={2} fill="none" strokeLinecap="round" strokeLinejoin="round">
        <Path d="M4 10 V4 H10 L20 14 L14 20 Z" />
        <Circle cx="8" cy="8" r="1.5" fill={ink} />
      </G>
    </Svg>
  );
}

export function CalendarIcon({ size = 24 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <G stroke={ink} strokeWidth={2} fill="none" strokeLinecap="round" strokeLinejoin="round">
        <Rect x="4" y="6" width="16" height="14" rx="2" />
        <Line x1="8" y1="3" x2="8" y2="8" />
        <Line x1="16" y1="3" x2="16" y2="8" />
        <Line x1="4" y1="10" x2="20" y2="10" />
      </G>
    </Svg>
  );
}

export function AlternativeIngredient({ kind, size = 92 }: { kind: 'shallot' | 'garlic' | 'spring-onion' | 'turnip'; size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 96 96">
      <G stroke={ink} strokeWidth={2} fill="none" strokeLinecap="round" strokeLinejoin="round">
        {kind === 'shallot' ? (
          <>
            <Path d="M47 18 Q29 29 28 52 Q28 74 47 80 Q66 74 66 52 Q65 29 47 18 Z" fill={paper} />
            <Path d="M47 18 Q42 8 47 4 M49 18 Q56 10 55 4" />
            <Path d="M35 39 Q47 32 60 39 M34 53 Q47 46 61 53 M38 66 Q47 61 57 66" strokeWidth="1.2" />
          </>
        ) : null}
        {kind === 'garlic' ? (
          <>
            <Path d="M48 22 Q27 35 28 57 Q30 79 48 81 Q66 79 68 57 Q69 35 48 22 Z" fill={paper} />
            <Path d="M48 22 Q44 12 48 7 M50 22 Q57 14 56 7" />
            <Path d="M48 25 V78 M38 31 Q31 47 37 72 M58 31 Q65 47 59 72" strokeWidth="1.2" />
          </>
        ) : null}
        {kind === 'spring-onion' ? (
          <>
            <Path d="M20 67 Q33 56 50 47 Q65 39 76 42 Q72 57 58 67 Q42 79 27 81 Z" fill={paper} />
            <Path d="M72 43 Q78 31 83 22 M68 46 Q69 30 66 19 M64 48 Q58 31 55 23" />
            <Path d="M34 66 L42 63 M42 72 L50 68 M52 59 L59 56" strokeWidth="1.2" />
          </>
        ) : null}
        {kind === 'turnip' ? (
          <>
            <Path d="M48 25 Q27 35 28 56 Q31 78 48 81 Q65 78 68 56 Q69 35 48 25 Z" fill={paper} />
            <Path d="M48 25 Q45 14 48 8 M44 25 Q37 16 33 13 M52 25 Q60 15 65 12" />
            <Path d="M36 49 Q48 43 60 49 M38 63 Q48 58 58 63" strokeWidth="1.2" />
          </>
        ) : null}
      </G>
    </Svg>
  );
}

export function SunglassesOnion({ width = 130 }: { width?: number }) {
  const h = Math.round(width * 0.86);
  return (
    <Svg width={width} height={h} viewBox="0 0 130 112">
      <G stroke={ink} strokeWidth={2} fill="none" strokeLinecap="round" strokeLinejoin="round">
        <Path d="M65 20 Q39 33 38 60 Q39 89 65 95 Q91 89 92 60 Q91 33 65 20 Z" fill={paper} />
        <Path d="M65 20 Q58 9 64 4 M68 20 Q76 11 75 4" />
        <Path d="M45 55 H59 Q61 68 49 68 Q41 66 45 55 Z" fill={ink} />
        <Path d="M71 55 H85 Q89 66 79 68 Q68 67 71 55 Z" fill={ink} />
        <Line x1="59" y1="58" x2="71" y2="58" />
        <Path d="M54 78 Q65 84 76 78" />
        <Path d="M38 65 Q27 72 24 85" />
        <Path d="M92 65 Q104 71 108 84" />
        <Path d="M23 84 Q17 92 11 86" />
        <Path d="M108 84 Q114 91 120 85" />
        <Path d="M14 90 Q23 97 31 92" />
        <Path d="M105 89 Q112 97 121 91" />
        <Line x1="25" y1="99" x2="105" y2="99" />
      </G>
    </Svg>
  );
}

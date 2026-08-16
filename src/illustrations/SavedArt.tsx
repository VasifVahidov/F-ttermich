import Svg, { Circle, G, Line, Path, Rect, Text as SvgText } from 'react-native-svg';
import { color } from '@/design/tokens';

const ink = color.ink;
const paper = color.surface;
const yellow = '#F2C94C';
const stroke = 2.1;

export function SavedHero({ width = 360 }: { width?: number }) {
  const h = Math.round(width * 0.55);
  return (
    <Svg width={width} height={h} viewBox="0 0 360 198">
      <G stroke={ink} strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round" fill="none">
        <Path d="M132 23 Q132 8 154 8 H222 Q245 8 245 30 V62 Q245 84 222 86 L232 99 L210 87 H154 Q132 87 132 64 Z" fill={paper} />
        <SvgText x="189" y="36" textAnchor="middle" fontSize="16" fontWeight="700" fill={ink} stroke="none">Hier sind</SvgText>
        <SvgText x="189" y="58" textAnchor="middle" fontSize="16" fontWeight="700" fill={ink} stroke="none">deine besten</SvgText>
        <SvgText x="189" y="80" textAnchor="middle" fontSize="16" fontWeight="700" fill={ink} stroke="none">Perlen!</SvgText>

        <Path d="M274 25 Q296 13 315 24 Q334 34 338 72 Q342 112 329 139 Q318 160 294 155 Q274 151 269 130 Q264 110 266 71 Q267 39 274 25 Z" fill={paper} />
        <Path d="M273 24 Q296 12 316 24 L313 31 Q295 26 274 33 Z" fill={yellow} />
        <Path d="M281 31 V22 M289 30 V21 M297 29 V20 M305 29 V20 M313 30 V22" strokeWidth="1.1" />
        <Path d="M276 25 Q272 10 284 6 Q285 -7 300 6 Q311 -5 319 6 Q331 7 331 22 Q327 32 316 34 Q297 27 276 25 Z" fill={paper} />
        <Path d="M284 63 Q290 59 297 63 M307 63 Q314 59 319 63" />
        <Circle cx="294" cy="71" r="1.7" fill={ink} />
        <Circle cx="315" cy="71" r="1.7" fill={ink} />
        <Path d="M289 80 Q305 76 320 80 L319 86 Q305 83 290 86 Z" fill={ink} />
        <Path d="M298 96 Q305 101 311 96" />
        <Path d="M272 86 Q262 90 260 105" />
        <Path d="M335 89 Q343 92 344 105" />
        <Path d="M261 105 Q256 110 260 115" />

        <Rect x="274" y="82" width="44" height="58" rx="5" transform="rotate(10 296 111)" fill={paper} />
        <Line x1="283" y1="95" x2="283" y2="131" />
        <Line x1="289" y1="93" x2="289" y2="129" />
        <Path d="M302 102 Q309 94 316 102 Q311 111 302 113 Q294 110 289 102 Q296 93 302 102 Z" fill={ink} />
        <Path d="M268 106 Q259 109 258 120" />
        <Path d="M340 112 Q347 117 344 126" />
        <Path d="M283 155 Q279 167 288 167 M314 154 Q320 166 311 167" />

        <Path d="M247 78 L252 71 M245 130 L251 123 M342 74 L347 66 M346 117 L352 111" strokeWidth="1.3" />
        <Path d="M238 94 L243 94 M338 145 L344 145" strokeWidth="1.3" />
      </G>
    </Svg>
  );
}

export function TipPotato({ size = 74 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 90 90">
      <G stroke={ink} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" fill="none">
        <Path d="M29 19 Q43 12 55 20 Q67 28 68 50 Q69 72 50 76 Q31 79 23 62 Q17 49 20 33 Q22 23 29 19 Z" fill={paper} />
        <Path d="M29 18 Q43 11 56 20 L54 25 Q42 21 30 26 Z" fill={yellow} />
        <Circle cx="35" cy="42" r="2" fill={ink} />
        <Circle cx="49" cy="42" r="2" fill={ink} />
        <Path d="M31 36 Q35 33 40 35 M44 35 Q49 33 53 36" />
        <Path d="M33 49 Q42 45 51 49 L50 54 Q42 51 34 54 Z" fill={ink} />
        <Path d="M39 60 Q44 64 49 60" />
        <Path d="M21 53 Q11 54 8 45" />
        <Path d="M67 43 Q78 41 83 48" />
        <Path d="M70 55 Q77 59 76 66" />
        <Circle cx="33" cy="40" r="7" />
        <Circle cx="49" cy="40" r="7" />
        <Line x1="40" y1="40" x2="42" y2="40" />
        <Path d="M76 62 Q81 58 85 64 M79 67 V58 M77 63 H86" />
      </G>
    </Svg>
  );
}

export function HeartOutline({ size = 24 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <G stroke={ink} strokeWidth={2} fill="none" strokeLinecap="round" strokeLinejoin="round">
        <Path d="M12 20 L5 13 Q2 10 4 6.5 Q7 2.5 12 7 Q17 2.5 20 6.5 Q22 10 19 13 Z" />
      </G>
    </Svg>
  );
}

export function TagIcon({ size = 24 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <G stroke={ink} strokeWidth={2} fill="none" strokeLinecap="round" strokeLinejoin="round">
        <Path d="M4 10 V4 H10 L20 14 L14 20 Z" />
        <Circle cx="8" cy="8" r="1.6" fill={ink} />
      </G>
    </Svg>
  );
}

export function Sparkles({ size = 18 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 18 18">
      <G stroke={ink} strokeWidth={1.6} fill="none" strokeLinecap="round" strokeLinejoin="round">
        <Path d="M9 2 L10.5 6.5 L15 8 L10.5 9.5 L9 14 L7.5 9.5 L3 8 L7.5 6.5 Z" />
      </G>
    </Svg>
  );
}

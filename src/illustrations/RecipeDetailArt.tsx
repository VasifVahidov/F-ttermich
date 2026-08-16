import Svg, { Circle, Ellipse, G, Line, Path, Rect, Text as SvgText } from 'react-native-svg';
import { color } from '@/design/tokens';

const ink = color.ink;
const paper = color.surface;
const yellow = '#F2C94C';
const stroke = 2.1;

export function RecipeHeroCook({ width = 270 }: { width?: number }) {
  const height = Math.round(width * 0.78);
  return (
    <Svg width={width} height={height} viewBox="0 0 270 210">
      <G stroke={ink} strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round" fill="none">
        <Path d="M12 25 Q12 9 33 9 H78 Q101 9 101 29 V54 Q101 69 84 71 L92 82 L75 72 H34 Q12 72 12 52 Z" fill={paper} />
        <SvgText x="31" y="33" fontSize="11" fontWeight="700" fill={ink} stroke="none">Einfach,</SvgText>
        <SvgText x="31" y="49" fontSize="11" fontWeight="700" fill={ink} stroke="none">ehrlich,</SvgText>
        <SvgText x="31" y="65" fontSize="11" fontWeight="700" fill={ink} stroke="none">lecker.</SvgText>

        <Line x1="10" y1="176" x2="228" y2="176" />
        <Path d="M14 180 Q68 177 114 180 T220 179" strokeWidth="1.2" />

        <Path d="M17 139 Q17 118 36 115 H88 Q107 118 107 139 Q107 157 93 161 H31 Q17 157 17 139 Z" fill={paper} />
        <Path d="M14 139 Q60 130 108 139" />
        <Line x1="107" y1="139" x2="132" y2="145" strokeWidth="4" />
        <Line x1="133" y1="145" x2="149" y2="120" strokeWidth="4" />
        <Ellipse cx="151" cy="116" rx="8" ry="11" transform="rotate(32 151 116)" />
        <Path d="M30 130 Q43 124 54 131 M56 129 Q69 124 80 130" strokeWidth="1.2" />
        <Path d="M29 146 Q61 138 92 146" strokeWidth="1.2" />
        <Path d="M21 113 Q15 106 21 96 M39 107 Q30 97 36 85" strokeWidth="1.5" />

        <Path d="M145 40 Q164 32 181 41 Q197 49 199 77 Q201 105 189 127 Q179 140 156 137 Q141 134 137 118 Q133 103 136 77 Q138 50 145 40 Z" fill={paper} />
        <Path d="M145 39 Q164 31 181 41 L179 47 Q164 43 146 48 Z" fill={yellow} />
        <Path d="M149 45 V40 M156 44 V38 M163 43 V37 M170 43 V37 M177 44 V39" strokeWidth="1.1" />
        <Path d="M146 40 Q142 29 150 24 Q150 14 160 14 Q168 5 177 13 Q187 11 190 21 Q199 24 197 34 Q194 40 186 43 Q166 38 146 40 Z" fill={paper} />
        <Path d="M152 62 Q158 58 164 61 M172 61 Q178 58 184 62" />
        <Circle cx="160" cy="67" r="1.7" fill={ink} />
        <Circle cx="177" cy="67" r="1.7" fill={ink} />
        <Path d="M165 79 Q169 81 173 79" />
        <Path d="M159 73 Q169 70 179 73 L178 78 Q169 76 160 78 Z" fill={ink} />
        <Path d="M144 90 Q135 93 133 106" />
        <Path d="M187 90 Q196 93 198 106" />
        <Path d="M132 105 Q128 108 132 112" />
        <Path d="M198 105 Q202 108 199 112" />
        <Path d="M145 136 Q142 144 151 145 M183 136 Q186 145 177 145" />
      </G>
    </Svg>
  );
}

export function MetaTimeIcon({ size = 28 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 32 32">
      <G stroke={ink} strokeWidth={2.1} fill="none" strokeLinecap="round" strokeLinejoin="round">
        <Circle cx="16" cy="17" r="10" />
        <Line x1="16" y1="17" x2="16" y2="11" />
        <Line x1="16" y1="17" x2="20" y2="20" />
      </G>
    </Svg>
  );
}

export function MetaPrepIcon({ size = 28 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 32 32">
      <G stroke={ink} strokeWidth={2.1} fill="none" strokeLinecap="round" strokeLinejoin="round">
        <Path d="M8 14 H24 L22 23 H10 Z" />
        <Path d="M11 12 H21" />
        <Line x1="6" y1="16" x2="8" y2="16" />
        <Line x1="24" y1="16" x2="26" y2="16" />
      </G>
    </Svg>
  );
}

export function MetaCookIcon({ size = 28 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 32 32">
      <G stroke={ink} strokeWidth={2.1} fill="none" strokeLinecap="round" strokeLinejoin="round">
        <Path d="M7 18 Q7 13 13 13 H19 Q24 13 24 18 Q24 22 20 22 H13 Q7 22 7 18 Z" />
        <Line x1="24" y1="16" x2="28" y2="16" />
      </G>
    </Svg>
  );
}

export function MetaDifficultyIcon({ size = 28 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 32 32">
      <G stroke={ink} strokeWidth={2.1} fill="none" strokeLinecap="round" strokeLinejoin="round">
        <Line x1="6" y1="24" x2="6" y2="18" />
        <Line x1="14" y1="24" x2="14" y2="13" />
        <Line x1="22" y1="24" x2="22" y2="8" />
      </G>
    </Svg>
  );
}

export function StatusPillIcon({ size = 24 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <G stroke={ink} strokeWidth={2} fill="none" strokeLinecap="round" strokeLinejoin="round">
        <Circle cx="12" cy="12" r="9" />
        <Path d="M8 12 L11 15 L17 9" />
      </G>
    </Svg>
  );
}

export function DetailCat({ width = 128 }: { width?: number }) {
  const h = Math.round(width * 0.9);
  return (
    <Svg width={width} height={h} viewBox="0 0 128 116">
      <G stroke={ink} strokeWidth={2} fill="none" strokeLinecap="round" strokeLinejoin="round">
        <Path d="M26 79 Q20 58 30 41 Q34 33 44 28 L52 19 L59 30 Q67 28 75 31 L84 21 L89 34 Q100 42 101 58 Q101 74 91 86 Q84 95 65 95 Q37 95 26 79 Z" fill={paper} />
        <Circle cx="48" cy="56" r="1.8" fill={ink} />
        <Circle cx="71" cy="56" r="1.8" fill={ink} />
        <Path d="M54 68 Q60 73 66 68" />
        <Path d="M43 63 L31 60 M42 67 L29 67 M77 63 L90 60 M78 67 L91 68" strokeWidth="1.2" />
        <Path d="M31 90 Q26 102 20 106" />
        <Path d="M81 92 Q86 104 93 106" />
        <Path d="M101 75 Q112 74 115 85" />
        <Rect x="82" y="28" width="40" height="34" rx="2" transform="rotate(6 82 28)" fill={paper} />
        <SvgText x="101" y="41" fontSize="9" fontWeight="700" fill={ink} stroke="none" textAnchor="middle">Passt</SvgText>
        <SvgText x="101" y="52" fontSize="9" fontWeight="700" fill={ink} stroke="none" textAnchor="middle">perfekt!</SvgText>
      </G>
    </Svg>
  );
}

export function PotCharacter({ width = 174 }: { width?: number }) {
  const h = Math.round(width * 0.72);
  return (
    <Svg width={width} height={h} viewBox="0 0 174 126">
      <G stroke={ink} strokeWidth={2.1} fill="none" strokeLinecap="round" strokeLinejoin="round">
        <Path d="M6 23 Q6 10 25 10 H67 Q85 10 85 27 V46 Q85 58 72 60 L80 72 L65 61 H27 Q6 61 6 42 Z" fill={paper} />
        <SvgText x="45" y="33" textAnchor="middle" fontSize="11" fontWeight="700" fill={ink} stroke="none">Ich kümmere</SvgText>
        <SvgText x="45" y="48" textAnchor="middle" fontSize="11" fontWeight="700" fill={ink} stroke="none">mich.</SvgText>
        <Path d="M87 37 H151 L146 89 H92 Z" fill={paper} />
        <Rect x="84" y="33" width="70" height="10" rx="5" fill={paper} />
        <Ellipse cx="119" cy="31" rx="10" ry="4" fill={paper} />
        <Circle cx="119" cy="27" r="4" fill={paper} />
        <Line x1="84" y1="57" x2="74" y2="57" />
        <Line x1="154" y1="57" x2="164" y2="57" />
        <Circle cx="106" cy="63" r="1.6" fill={ink} />
        <Circle cx="126" cy="63" r="1.6" fill={ink} />
        <Path d="M101 57 Q106 54 111 57 M121 57 Q126 54 131 57" />
        <Path d="M107 74 Q116 78 125 74" />
        <Path d="M92 92 Q89 99 97 101 M141 92 Q145 100 137 101" />
        <Path d="M80 48 Q75 44 73 39 M167 47 Q171 42 171 38" strokeWidth="1.5" />
      </G>
    </Svg>
  );
}

export function OnionPair({ width = 160 }: { width?: number }) {
  const h = Math.round(width * 0.72);
  return (
    <Svg width={width} height={h} viewBox="0 0 160 116">
      <G stroke={ink} strokeWidth={2} fill="none" strokeLinecap="round" strokeLinejoin="round">
        <Path d="M72 14 Q72 4 84 8 Q90 2 101 7 Q105 17 99 27" />
        <Path d="M48 87 L95 87 L91 103 H43 Z" fill={paper} />
        <Path d="M54 83 Q57 60 76 49 Q92 58 96 76 Q98 89 86 97 H63 Q49 96 54 83 Z" fill={paper} />
        <Path d="M68 57 Q61 50 65 42 M82 52 Q91 42 89 36" />
        <Circle cx="67" cy="72" r="1.8" fill={ink} />
        <Circle cx="84" cy="72" r="1.8" fill={ink} />
        <Path d="M66 82 Q75 77 84 82" />

        <Path d="M103 23 Q103 14 114 17 Q120 11 129 16 Q134 27 127 36" />
        <Path d="M100 95 Q94 86 98 74 Q102 62 111 58 Q120 65 123 76 Q126 91 116 99 Z" fill={paper} />
        <Path d="M110 60 Q104 53 108 46 M115 60 Q123 53 122 46" />
        <Circle cx="107" cy="79" r="1.5" fill={ink} />
        <Circle cx="117" cy="79" r="1.5" fill={ink} />
        <Path d="M106 88 Q112 84 118 88" />

        <Path d="M103 11 Q103 -1 124 -1 H142 Q157 -1 157 14 V32 Q157 44 144 46 L150 58 L136 48 H121 Q103 48 103 30 Z" fill={paper} />
        <SvgText x="130" y="24" textAnchor="middle" fontSize="10" fontWeight="700" fill={ink} stroke="none">Nicht</SvgText>
        <SvgText x="130" y="38" textAnchor="middle" fontSize="10" fontWeight="700" fill={ink} stroke="none">weinen.</SvgText>
      </G>
    </Svg>
  );
}

export function NoteBoxIcon({ size = 18 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <G stroke={ink} strokeWidth={2} fill="none" strokeLinecap="round" strokeLinejoin="round">
        <Circle cx="12" cy="12" r="9" />
        <Line x1="12" y1="8" x2="12" y2="13" />
        <Circle cx="12" cy="16.5" r="1" fill={ink} />
      </G>
    </Svg>
  );
}

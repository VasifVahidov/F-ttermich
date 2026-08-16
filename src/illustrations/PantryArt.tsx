import Svg, { Circle, G, Line, Path, Rect, Text as SvgText } from 'react-native-svg';
import { color } from '@/design/tokens';

const ink = color.ink;
const paper = color.surface;
const yellow = '#F2C94C';
const stroke = 2.1;

export function PantryHero({ width = 250 }: { width?: number }) {
  const h = Math.round(width * 1.18);
  return (
    <Svg width={width} height={h} viewBox="0 0 240 282">
      <G stroke={ink} strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round" fill="none">
        <Path d="M93 16 Q93 4 108 4 H175 Q191 4 191 20 V53 Q191 67 175 70 L185 82 L168 71 H109 Q93 71 93 55 Z" fill={paper} />
        <SvgText x="140" y="28" textAnchor="middle" fontSize="16" fontWeight="700" fill={ink} stroke="none">Schau,</SvgText>
        <SvgText x="140" y="48" textAnchor="middle" fontSize="16" fontWeight="700" fill={ink} stroke="none">was wir alles</SvgText>
        <SvgText x="140" y="67" textAnchor="middle" fontSize="16" fontWeight="700" fill={ink} stroke="none">haben!</SvgText>

        <Path d="M18 91 Q21 62 44 51 Q65 41 84 56 Q105 73 106 117 Q107 163 92 198 Q77 232 46 226 Q22 222 14 192 Q6 164 10 125 Q12 101 18 91 Z" fill={paper} />
        <Path d="M18 91 Q21 62 44 51 L46 59 Q29 69 24 95 Z" fill={yellow} />
        <Path d="M25 86 Q19 71 31 66 Q31 53 43 52 Q50 42 61 50 Q72 49 75 61 Q86 63 84 76 Q80 87 69 89 Q47 83 25 86 Z" fill={paper} />
        <Path d="M30 80 V90 M40 79 V88 M50 79 V88 M60 80 V89" strokeWidth="1.2" />
        <Path d="M35 121 Q41 118 47 122 M59 121 Q65 118 71 122" />
        <Circle cx="43" cy="129" r="1.8" fill={ink} />
        <Circle cx="64" cy="129" r="1.8" fill={ink} />
        <Path d="M39 143 Q53 139 67 143 L66 148 Q53 146 40 148 Z" fill={ink} />
        <Path d="M47 158 Q54 162 60 158" />
        <Path d="M18 154 Q8 160 8 176" />
        <Path d="M92 158 Q102 163 100 176" />
        <Path d="M26 224 Q23 236 32 236 M76 223 Q83 236 73 236" />

        <Path d="M43 166 Q39 178 41 197" />
        <Path d="M65 170 Q88 168 95 183 Q102 196 95 212 Q85 228 61 226 Q38 224 26 209 Q18 198 22 183 Q26 169 41 167 Z" fill={paper} />
        <Path d="M30 191 L88 191 M32 201 L86 201 M35 211 L82 211" strokeWidth="1.1" />
        <Path d="M29 177 Q33 170 38 166 M87 176 Q92 170 95 181" />
        <Path d="M99 179 L108 170 M101 189 L112 180 M100 199 L111 193" />
        <Path d="M104 172 L111 169 M102 185 L111 185 M100 195 L109 201" />
        <Path d="M84 170 L92 160 M74 168 L79 158" />

        <Line x1="8" y1="238" x2="120" y2="238" />
        <Path d="M13 245 Q65 242 116 245" strokeWidth="1.2" />
      </G>
    </Svg>
  );
}

export function BlobChef({ size = 42 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 44 44">
      <G stroke={ink} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" fill="none">
        <Path d="M10 13 Q7 9 11 7 Q12 3 17 6 Q21 2 25 5 Q30 5 31 10 Q35 11 34 16 Q31 19 27 20 Q19 18 10 13 Z" fill={paper} />
        <Path d="M12 18 Q18 14 25 18 Q30 21 30 29 Q29 37 22 39 Q14 38 11 31 Q8 23 12 18 Z" fill={paper} />
        <Circle cx="18" cy="24" r="1.2" fill={ink} />
        <Circle cx="24" cy="24" r="1.2" fill={ink} />
        <Path d="M16 29 Q21 26 26 29" />
      </G>
    </Svg>
  );
}

export function WorriedOnionMini({ size = 42 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 44 44">
      <G stroke={ink} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" fill="none">
        <Path d="M22 8 L19 3 M22 8 L22 2 M22 8 L25 4" />
        <Path d="M22 8 Q11 14 11 26 Q11 37 22 39 Q33 37 33 26 Q33 14 22 8 Z" fill={paper} />
        <Circle cx="18" cy="22" r="1.2" fill={ink} />
        <Circle cx="26" cy="22" r="1.2" fill={ink} />
        <Path d="M17 30 Q22 25 27 30" />
        <Path d="M12 14 L8 11 M32 14 L36 11 M11 17 L7 17 M33 17 L37 17" strokeWidth="1.1" />
      </G>
    </Svg>
  );
}

export function MagnifierPotato({ size = 82 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 90 90">
      <G stroke={ink} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" fill="none">
        <Path d="M26 18 Q40 10 53 18 Q66 26 68 50 Q68 71 51 75 Q34 78 25 64 Q18 53 19 36 Q20 24 26 18 Z" fill={paper} />
        <Path d="M26 17 Q39 10 53 18 L51 23 Q39 20 27 25 Z" fill={yellow} />
        <Path d="M30 17 Q27 8 34 5 Q35 -1 43 4 Q50 0 55 5 Q62 6 62 13 Q60 20 54 22 Q40 18 30 17 Z" fill={paper} />
        <Circle cx="36" cy="40" r="1.6" fill={ink} />
        <Circle cx="48" cy="40" r="1.6" fill={ink} />
        <Path d="M31 33 Q35 31 39 33 M45 33 Q49 31 53 33" />
        <Path d="M34 48 Q42 45 50 48 L49 52 Q42 50 35 52 Z" fill={ink} />
        <Path d="M39 59 Q43 62 47 59" />
        <Path d="M62 51 Q76 44 83 56" />
        <Circle cx="73" cy="54" r="8" />
        <Line x1="79" y1="61" x2="86" y2="68" />
      </G>
    </Svg>
  );
}

export function SortIcon({ size = 22 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <G stroke={ink} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" fill="none">
        <Path d="M6 4 V18 M6 18 L3 15 M6 18 L9 15" />
        <Path d="M18 20 V6 M18 6 L15 9 M18 6 L21 9" />
        <Line x1="10" y1="8" x2="14" y2="8" />
        <Line x1="10" y1="12" x2="14" y2="12" />
        <Line x1="10" y1="16" x2="14" y2="16" />
      </G>
    </Svg>
  );
}

export function NoteChefHero({ width = 250 }: { width?: number }) {
  const h = Math.round(width * 0.82);
  return (
    <Svg width={width} height={h} viewBox="0 0 240 198">
      <G stroke={ink} strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round" fill="none">
        <Path d="M14 14 Q14 2 29 2 H112 Q126 2 126 17 V43 Q126 58 112 60 L119 73 L103 61 H30 Q14 61 14 45 Z" fill={paper} />
        <SvgText x="70" y="28" textAnchor="middle" fontSize="16" fontWeight="700" fill={ink} stroke="none">Du sagst es,</SvgText>
        <SvgText x="70" y="47" textAnchor="middle" fontSize="16" fontWeight="700" fill={ink} stroke="none">ich trag’s ein.</SvgText>
        <Path d="M150 41 Q160 24 181 22 Q199 21 213 32 Q227 42 229 69 Q232 103 221 133 Q211 164 184 166 Q164 168 151 151 Q140 137 138 117 Q135 82 150 41 Z" fill={paper} />
        <Path d="M149 40 Q162 27 181 22 L181 31 Q163 34 150 50 Z" fill={yellow} />
        <Path d="M157 35 Q151 22 160 16 Q161 3 173 11 Q182 4 190 11 Q202 11 202 22 Q200 32 191 35 Q176 30 157 35 Z" fill={paper} />
        <Path d="M161 32 V41 M171 31 V40 M181 31 V40 M191 32 V41" strokeWidth="1.2" />
        <Path d="M164 76 Q169 73 174 76 M186 76 Q191 73 196 76" />
        <Circle cx="170" cy="83" r="1.8" fill={ink} />
        <Circle cx="190" cy="83" r="1.8" fill={ink} />
        <Path d="M166 95 Q180 91 194 95 L193 100 Q180 98 167 100 Z" fill={ink} />
        <Path d="M174 108 Q180 112 186 108" />
        <Path d="M150 102 Q141 110 142 123" />
        <Path d="M228 102 Q235 111 233 123" />
        <Path d="M190 103 Q201 112 205 128" />
        <Path d="M140 118 Q134 124 133 134" />
        <Path d="M133 132 L138 146 L145 136" />
        <Rect x="141" y="124" width="12" height="22" rx="3" fill={paper} transform="rotate(-22 147 135)" />
        <Path d="M139 146 L142 154 L151 149 L147 142 Z" fill={paper} />
        <Rect x="162" y="108" width="35" height="44" rx="3" fill={paper} transform="rotate(7 180 130)" />
        <Line x1="168" y1="103" x2="196" y2="106" />
        <Circle cx="170" cy="111" r="1" fill={ink} />
        <Circle cx="176" cy="112" r="1" fill={ink} />
        <Circle cx="182" cy="113" r="1" fill={ink} />
        <Circle cx="188" cy="114" r="1" fill={ink} />
        <Line x1="167" y1="122" x2="191" y2="125" strokeWidth="1.1" />
        <Line x1="166" y1="129" x2="190" y2="132" strokeWidth="1.1" />
        <Line x1="165" y1="136" x2="189" y2="139" strokeWidth="1.1" />
        <Path d="M165 165 Q162 178 170 178 M205 165 Q210 178 201 178" />
        <Line x1="124" y1="178" x2="230" y2="178" />
      </G>
    </Svg>
  );
}

export function VegBasketArt({ width = 120 }: { width?: number }) {
  const h = Math.round(width * 0.8);
  return (
    <Svg width={width} height={h} viewBox="0 0 120 96">
      <G stroke={ink} strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round" fill="none">
        <Path d="M25 40 Q30 22 45 14 M60 38 Q61 22 74 12 M76 39 Q84 25 96 20" />
        <Path d="M24 34 Q29 27 38 31 Q44 23 54 28 Q61 20 71 28 Q78 22 87 28 Q97 25 101 34 Q97 42 89 42 H35 Q27 42 24 34 Z" fill={paper} />
        <Path d="M20 44 H102 L94 76 Q92 84 84 84 H38 Q30 84 28 76 Z" fill={paper} />
        <Line x1="30" y1="52" x2="92" y2="52" />
        <Line x1="28" y1="61" x2="95" y2="61" />
        <Line x1="26" y1="70" x2="97" y2="70" />
        <Line x1="40" y1="44" x2="42" y2="84" strokeWidth="1.2" />
        <Line x1="54" y1="44" x2="56" y2="84" strokeWidth="1.2" />
        <Line x1="68" y1="44" x2="69" y2="84" strokeWidth="1.2" />
        <Line x1="82" y1="44" x2="81" y2="84" strokeWidth="1.2" />
      </G>
    </Svg>
  );
}

export function ManualPadArt({ width = 92 }: { width?: number }) {
  const h = Math.round(width * 0.88);
  return (
    <Svg width={width} height={h} viewBox="0 0 100 88">
      <G stroke={ink} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" fill="none">
        <Rect x="20" y="18" width="38" height="48" rx="4" fill={paper} />
        <Line x1="24" y1="18" x2="24" y2="10" />
        <Line x1="34" y1="18" x2="34" y2="10" />
        <Line x1="44" y1="18" x2="44" y2="10" />
        <Line x1="54" y1="18" x2="54" y2="10" />
        <Line x1="27" y1="32" x2="51" y2="32" strokeWidth="1.2" />
        <Line x1="27" y1="40" x2="51" y2="40" strokeWidth="1.2" />
        <Line x1="27" y1="48" x2="45" y2="48" strokeWidth="1.2" />
        <Path d="M68 59 L58 49 L70 37 L80 47 Z" fill={paper} />
        <Path d="M80 47 L86 53 L75 64 L68 59" fill={paper} />
        <Path d="M56 51 L53 61 L64 58" fill={paper} />
      </G>
    </Svg>
  );
}

export function TipPotato({ width = 90 }: { width?: number }) {
  const h = Math.round(width * 0.88);
  return (
    <Svg width={width} height={h} viewBox="0 0 90 80">
      <G stroke={ink} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" fill="none">
        <Path d="M20 18 Q30 10 42 16 Q54 22 56 42 Q57 58 45 62 Q31 66 20 57 Q12 50 11 37 Q11 24 20 18 Z" fill={paper} />
        <Path d="M20 18 Q28 11 42 16 L40 21 Q29 20 22 26 Z" fill={yellow} />
        <Path d="M22 18 Q18 10 24 8 Q24 1 33 5 Q39 0 45 5 Q53 6 53 14 Q51 20 44 21 Q34 18 22 18 Z" fill={paper} />
        <Circle cx="27" cy="33" r="1.5" fill={ink} />
        <Circle cx="38" cy="33" r="1.5" fill={ink} />
        <Path d="M25 27 Q28 25 31 27 M35 27 Q38 25 41 27" />
        <Path d="M23 41 Q31 38 39 41 L38 45 Q31 43 24 45 Z" fill={ink} />
        <Path d="M40 44 Q52 36 60 27" />
        <Path d="M58 26 Q57 17 66 16 Q74 17 73 28" />
        <Path d="M53 33 Q61 27 70 28 Q79 30 79 42 Q78 54 68 58" />
        <Circle cx="66" cy="37" r="1.5" fill={ink} />
        <Circle cx="72" cy="37" r="1.5" fill={ink} />
        <Path d="M64 46 Q69 42 74 46" />
      </G>
    </Svg>
  );
}

export function FridgePeekArt({ width = 120 }: { width?: number }) {
  const h = Math.round(width * 0.86);
  return (
    <Svg width={width} height={h} viewBox="0 0 120 104">
      <G stroke={ink} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" fill="none">
        <Rect x="18" y="16" width="46" height="70" rx="6" fill={paper} />
        <Line x1="18" y1="47" x2="64" y2="47" />
        <Line x1="26" y1="28" x2="26" y2="36" />
        <Line x1="26" y1="58" x2="26" y2="74" />
        <Circle cx="40" cy="31" r="1.4" fill={ink} />
        <Circle cx="49" cy="31" r="1.4" fill={ink} />
        <Path d="M39 38 Q44 41 49 38" />
        <Path d="M66 32 Q79 19 94 25 Q108 31 110 53 Q111 66 104 76" />
        <Path d="M71 34 Q79 29 89 32 L88 36 Q80 35 73 40 Z" fill={yellow} />
        <Path d="M74 30 Q71 23 76 21 Q76 15 83 18 Q88 14 93 18 Q100 18 100 25 Q98 31 92 32 Q83 29 74 30 Z" fill={paper} />
        <Path d="M80 52 Q84 49 88 52 M95 52 Q99 49 103 52" />
        <Circle cx="85" cy="58" r="1.3" fill={ink} />
        <Circle cx="98" cy="58" r="1.3" fill={ink} />
        <Path d="M82 67 Q91 63 100 67 L99 71 Q91 69 83 71 Z" fill={ink} />
        <Path d="M68 45 Q64 53 66 65" />
      </G>
    </Svg>
  );
}

export function HelpCircle({ size = 28 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 28 28">
      <G stroke={ink} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" fill="none">
        <Circle cx="14" cy="14" r="12" />
        <Path d="M10.5 10.5 Q11 7.8 14 7.8 Q17.2 7.8 17.2 10.6 Q17.2 12.1 15.9 12.9 Q14.5 13.8 14.5 15.2" />
        <Circle cx="14.3" cy="19.8" r="1" fill={ink} />
      </G>
    </Svg>
  );
}

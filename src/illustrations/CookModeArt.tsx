import Svg, { Circle, Ellipse, G, Line, Path, Rect, Text as SvgText } from 'react-native-svg';
import { color } from '@/design/tokens';

const ink = color.ink;
const paper = color.surface;
const yellow = '#F2C94C';
const stroke = 2.1;

export function CookHeroScene({ width = 390 }: { width?: number }) {
  const height = Math.round(width * 0.62);
  return (
    <Svg width={width} height={height} viewBox="0 0 390 240">
      <G stroke={ink} strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round" fill="none">
        <Line x1="10" y1="214" x2="378" y2="214" />
        <Path d="M15 217 Q104 212 196 217 T374 218" strokeWidth="1.2" />

        <Path d="M35 160 Q35 131 58 126 H127 Q151 130 151 160 Q151 184 132 191 H54 Q35 185 35 160 Z" fill={paper} />
        <Path d="M31 159 Q91 146 153 159" />
        <Line x1="151" y1="159" x2="181" y2="166" strokeWidth="5" />
        <Line x1="182" y1="166" x2="201" y2="136" strokeWidth="5" />
        <Ellipse cx="203" cy="131" rx="10" ry="14" transform="rotate(24 203 131)" />
        <Path d="M57 150 Q73 142 87 150 M88 149 Q102 143 117 149" strokeWidth="1.2" />
        <Path d="M56 168 Q93 159 129 168" strokeWidth="1.2" />
        <Path d="M46 122 Q38 112 46 98 M73 117 Q63 105 70 92 M99 116 Q91 105 98 92" strokeWidth="1.5" />

        <Path d="M215 55 Q239 41 261 52 Q283 62 287 100 Q291 139 275 171 Q262 189 232 184 Q212 180 206 157 Q201 136 206 98 Q208 69 215 55 Z" fill={paper} />
        <Path d="M215 54 Q238 41 261 52 L258 59 Q238 54 216 61 Z" fill={yellow} />
        <Path d="M221 60 V52 M229 59 V51 M237 58 V50 M245 59 V51 M253 60 V52" strokeWidth="1.1" />
        <Path d="M216 54 Q210 41 220 37 Q221 25 233 25 Q241 15 252 24 Q263 22 267 33 Q278 36 275 48 Q271 55 262 58 Q239 52 216 54 Z" fill={paper} />
        <Path d="M224 96 Q230 91 237 95 M247 95 Q254 91 260 96" />
        <Circle cx="232" cy="103" r="1.9" fill={ink} />
        <Circle cx="252" cy="103" r="1.9" fill={ink} />
        <Path d="M237 114 Q242 117 247 114" />
        <Path d="M226 108 Q242 104 257 108 L256 114 Q242 111 227 114 Z" fill={ink} />
        <Path d="M214 122 Q203 126 201 141" />
        <Path d="M276 124 Q286 129 286 143" />
        <Path d="M201 142 Q196 146 201 150" />
        <Path d="M286 142 Q291 147 287 150" />
        <Path d="M221 182 Q217 191 227 192 M261 181 Q265 190 256 191" />
        <Circle cx="213" cy="84" r="1.2" />
        <Circle cx="272" cy="119" r="1.2" />
        <Circle cx="222" cy="147" r="1.2" />

        <Path d="M214 112 L187 164" strokeWidth="4" />
        <Path d="M209 113 Q215 106 222 112 Q220 119 214 113 Z" fill={paper} />
        <Path d="M271 122 Q286 129 291 143" />
        <Path d="M288 145 Q296 149 301 144" />

        <Path d="M308 197 Q325 169 356 179 Q346 200 313 200 Z" fill={paper} />
        <Path d="M356 179 Q363 171 368 169 M350 180 Q361 176 366 176 M347 177 Q349 165 348 160" />
        <Path d="M352 205 Q347 199 351 190 Q355 183 361 180 Q367 187 367 194 Q367 204 360 208 Z" fill={paper} />
        <Path d="M360 180 Q355 174 358 169 M363 181 Q369 174 367 169" />
      </G>
    </Svg>
  );
}

export function ProgressPills({ current, total, width = 230 }: { current: number; total: number; width?: number }) {
  const gap = 6;
  const pillW = (width - gap * (total - 1)) / total;
  return (
    <Svg width={width} height={22} viewBox={`0 0 ${width} 22`}>
      <G stroke={ink} strokeWidth={1.8} fill="none" strokeLinecap="round" strokeLinejoin="round">
        {Array.from({ length: total }).map((_, idx) => {
          const x = idx * (pillW + gap);
          const filled = idx < current;
          return <Rect key={idx} x={x} y={3} width={pillW} height={16} rx={5} fill={filled ? ink : paper} />;
        })}
      </G>
    </Svg>
  );
}

export function TipBubble({ line1 = 'Kleiner Tipp:', line2 = 'Rühr ab und zu um,' , line3 = 'aber nicht zu oft.' }: { line1?: string; line2?: string; line3?: string }) {
  return (
    <Svg width={280} height={96} viewBox="0 0 280 96">
      <G stroke={ink} strokeWidth={2} fill="none" strokeLinecap="round" strokeLinejoin="round">
        <Path d="M10 13 Q10 3 23 3 H257 Q270 3 270 16 V66 Q270 79 257 79 H55 L41 92 L43 79 H23 Q10 79 10 66 Z" fill={paper} />
        <Circle cx="31" cy="38" r="10" />
        <Path d="M31 21 V14 M31 48 V57 M23 54 H39" />
        <SvgText x="60" y="34" fontSize="11" fontWeight="700" fill={ink} stroke="none">{line1}</SvgText>
        <SvgText x="60" y="51" fontSize="11" fontWeight="700" fill={ink} stroke="none">{line2}</SvgText>
        <SvgText x="60" y="67" fontSize="11" fontWeight="700" fill={ink} stroke="none">{line3}</SvgText>
      </G>
    </Svg>
  );
}

export function CircleCountdown({ size = 126, progress = 0.5, main = '2:45', sub = 'in diesem Schritt' }: { size?: number; progress?: number; main?: string; sub?: string }) {
  const cx = 68;
  const cy = 68;
  const r = 48;
  const c = 2 * Math.PI * r;
  const p = Math.max(0, Math.min(1, progress));
  const dash = c * p;
  return (
    <Svg width={size} height={size} viewBox="0 0 136 136">
      <G strokeLinecap="round" strokeLinejoin="round" fill="none">
        <Circle cx={cx} cy={cy} r={r} stroke={ink} strokeWidth={1.6} />
        <Circle cx={cx} cy={cy} r={r} stroke={color.paper} strokeWidth={8} />
        <Circle
          cx={cx}
          cy={cy}
          r={r}
          stroke={ink}
          strokeWidth={8}
          strokeDasharray={`${dash} ${c - dash}`}
          transform={`rotate(-90 ${cx} ${cy})`}
        />
        <SvgText x="68" y="69" textAnchor="middle" fontSize="26" fontWeight="800" fill={ink} stroke="none">{main}</SvgText>
        <SvgText x="68" y="88" textAnchor="middle" fontSize="10" fontWeight="700" fill={ink} stroke="none">{sub}</SvgText>
      </G>
    </Svg>
  );
}

export function SignPotato({ width = 180 }: { width?: number }) {
  const h = Math.round(width * 0.82);
  return (
    <Svg width={width} height={h} viewBox="0 0 180 148">
      <G stroke={ink} strokeWidth={2.1} strokeLinecap="round" strokeLinejoin="round" fill="none">
        <Path d="M55 26 Q71 18 84 27 Q98 36 100 61 Q103 86 93 106 Q86 118 67 115 Q53 113 49 98 Q45 84 48 58 Q50 34 55 26 Z" fill={paper} />
        <Path d="M55 26 Q70 19 84 27 L82 31 Q70 28 56 33 Z" fill={yellow} />
        <Path d="M60 32 V26 M66 31 V24 M72 30 V23 M78 31 V24" strokeWidth="1.1" />
        <Path d="M56 26 Q51 17 58 14 Q59 5 68 8 Q74 1 81 8 Q89 7 92 14 Q100 16 98 24 Q95 28 88 30 Q72 26 56 26 Z" fill={paper} />
        <Path d="M60 61 Q64 57 68 60 M77 60 Q82 57 86 60" />
        <Circle cx="66" cy="67" r="1.5" fill={ink} />
        <Circle cx="81" cy="67" r="1.5" fill={ink} />
        <Path d="M64 73 Q73 70 82 73 L81 78 Q73 76 65 78 Z" fill={ink} />
        <Path d="M69 88 Q73 91 78 88" />
        <Path d="M53 81 Q42 86 42 100" />
        <Path d="M95 82 Q106 87 108 101" />
        <Path d="M62 116 Q58 124 66 124 M89 114 Q93 123 85 124" />
        <Path d="M109 60 L145 52" />
        <Rect x="113" y="28" width="52" height="60" rx="2" transform="rotate(-6 113 28)" fill={paper} />
        <SvgText x="139" y="48" textAnchor="middle" fontSize="10" fontWeight="700" fill={ink} stroke="none">Du rockst</SvgText>
        <SvgText x="139" y="63" textAnchor="middle" fontSize="10" fontWeight="700" fill={ink} stroke="none">das!</SvgText>
        <SvgText x="139" y="79" textAnchor="middle" fontSize="10" fontWeight="700" fill={ink} stroke="none">♥</SvgText>
      </G>
    </Svg>
  );
}

export function MusicPotato({ width = 122 }: { width?: number }) {
  const h = Math.round(width * 1.1);
  return (
    <Svg width={width} height={h} viewBox="0 0 122 136">
      <G stroke={ink} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" fill="none">
        <Path d="M45 31 Q57 25 67 32 Q79 40 80 60 Q81 81 73 95 Q67 107 52 105 Q39 103 35 90 Q31 78 34 59 Q37 38 45 31 Z" fill={paper} />
        <Path d="M45 31 Q56 25 67 32 L66 36 Q57 33 46 38 Z" fill={yellow} />
        <Path d="M49 37 V31 M54 36 V29 M59 35 V28 M64 36 V29" strokeWidth="1.1" />
        <Path d="M46 31 Q41 23 47 20 Q48 12 55 14 Q60 8 67 14 Q74 13 76 19 Q83 21 82 28 Q78 31 71 33 Q58 30 46 31 Z" fill={paper} />
        <Path d="M49 59 Q53 56 57 58 M64 58 Q68 56 72 59" />
        <Circle cx="55" cy="65" r="1.4" fill={ink} />
        <Circle cx="68" cy="65" r="1.4" fill={ink} />
        <Path d="M52 71 Q61 68 70 71 L69 75 Q61 73 53 75 Z" fill={ink} />
        <Path d="M56 84 Q61 88 67 84" />
        <Path d="M35 48 Q27 41 18 49 Q11 57 18 67" />
        <Path d="M80 47 Q89 39 98 47 Q106 55 100 66" />
        <Line x1="22" y1="58" x2="31" y2="60" />
        <Line x1="89" y1="58" x2="80" y2="60" />
        <Path d="M37 101 Q29 107 29 117" />
        <Path d="M73 100 Q81 107 82 117" />
        <Path d="M18 24 Q13 15 20 10 M25 20 Q24 11 32 7" strokeWidth="1.4" />
        <Path d="M96 20 Q103 13 103 5" strokeWidth="1.4" />
        <Circle cx="105" cy="5" r="1.3" fill={ink} />
      </G>
    </Svg>
  );
}

export function CuteFridge({ width = 112 }: { width?: number }) {
  const h = Math.round(width * 1.25);
  return (
    <Svg width={width} height={h} viewBox="0 0 112 140">
      <G stroke={ink} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" fill="none">
        <Rect x="18" y="13" width="51" height="103" rx="8" fill={paper} />
        <Line x1="18" y1="58" x2="69" y2="58" />
        <Line x1="57" y1="35" x2="57" y2="47" />
        <Line x1="57" y1="73" x2="57" y2="91" />
        <Circle cx="36" cy="51" r="1.8" fill={ink} />
        <Circle cx="50" cy="51" r="1.8" fill={ink} />
        <Path d="M35 61 Q43 66 51 61" />
        <Path d="M28 116 Q25 127 33 127 M55 116 Q59 127 50 127" />

        <Rect x="78" y="22" width="20" height="87" rx="3" fill={paper} />
        <Path d="M78 30 H98 M78 45 H98 M78 60 H98 M78 75 H98 M78 90 H98" strokeWidth="1.1" />
        <Circle cx="83" cy="36" r="2" />
        <Circle cx="92" cy="37" r="2" />
        <Circle cx="84" cy="52" r="2" />
        <Rect x="88" y="49" width="7" height="6" rx="1" />
        <Circle cx="84" cy="67" r="2" />
        <Circle cx="92" cy="69" r="2" />
        <Circle cx="84" cy="84" r="2" />
        <Circle cx="92" cy="85" r="2" />
      </G>
    </Svg>
  );
}

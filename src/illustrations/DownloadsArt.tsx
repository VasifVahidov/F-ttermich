import Svg, { Circle, Ellipse, G, Line, Path, Rect, Text as SvgText } from 'react-native-svg';
import { color } from '@/design/tokens';

const ink = color.ink;
const paper = color.surface;
const green = '#5F8F46';
const greenDark = '#356E29';
const greenPale = '#EDF4E7';
const yellow = '#E3A441';
const brown = '#9A6439';
const red = '#C84E3A';
const orange = '#E2913A';
const stroke = 2;

export type PackSceneKind = 'herbs' | 'summer' | 'quick' | 'potato' | 'soup' | 'baking' | 'vegan';

export function DownloadsHero({ width = 390 }: { width?: number }) {
  const h = Math.round(width * 0.53);
  return (
    <Svg width={width} height={h} viewBox="0 0 390 208">
      <G stroke={ink} strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round" fill="none">
        <Path d="M16 23 Q16 5 38 5 H131 Q153 5 153 28 V58 Q153 76 136 80 L146 93 L125 81 H39 Q16 81 16 61 Z" fill={paper} />
        <SvgText x="84" y="36" textAnchor="middle" fontSize="15" fontWeight="700" fill={ink} stroke="none">Rezepte</SvgText>
        <SvgText x="84" y="57" textAnchor="middle" fontSize="15" fontWeight="700" fill={ink} stroke="none">für offline!</SvgText>
        <SvgText x="84" y="76" textAnchor="middle" fontSize="15" fontWeight="700" fill={ink} stroke="none">Immer bereit.</SvgText>

        <Path d="M207 43 Q226 29 251 33 Q275 37 290 55 Q305 73 305 112 Q305 157 283 183 Q266 200 232 192 Q207 186 196 160 Q187 136 191 99 Q194 60 207 43 Z" fill="#D39A4F" />
        <Path d="M208 41 Q228 27 250 32 L250 40 Q229 36 210 48 Z" fill="#F2C94C" />
        <Path d="M210 40 Q205 26 217 21 Q218 7 230 10 Q241 0 252 10 Q265 8 269 21 Q281 25 278 37 Q275 47 265 50 Q237 42 210 40 Z" fill={paper} />
        <Path d="M216 38 V48 M226 36 V46 M237 35 V45 M248 36 V46 M260 38 V49" strokeWidth="1.2" />
        <Circle cx="226" cy="86" r="2" fill={ink} />
        <Circle cx="260" cy="86" r="2" fill={ink} />
        <Path d="M217 78 Q226 73 235 78 M252 78 Q261 73 270 78" />
        <Path d="M226 102 Q244 96 262 102 L261 109 Q244 106 227 109 Z" fill={ink} />
        <Path d="M236 119 Q244 125 253 119" />
        <Path d="M206 110 Q194 118 193 135" />
        <Path d="M291 114 Q305 120 310 138" />
        <Path d="M196 130 Q186 131 182 120" />
        <Path d="M310 138 Q320 141 327 135" />
        <Path d="M215 191 Q209 203 221 203 M276 189 Q283 201 271 202" />

        <Path d="M181 122 L173 78" strokeWidth="4" />
        <Path d="M169 79 Q171 67 180 68 Q189 70 186 81 Q182 91 174 91 Q168 89 169 79 Z" fill={yellow} />
        <Path d="M177 68 Q173 57 179 50" />

        <Path d="M321 126 Q341 113 360 120 Q376 130 376 150 Q374 174 355 181 Q334 187 316 174 Q304 162 308 144 Q311 134 321 126 Z" fill="#74685C" />
        <Path d="M319 126 Q342 113 361 121" />
        <Path d="M315 140 Q342 131 370 140" />
        <Path d="M320 164 Q342 171 365 163" />
        <Path d="M311 147 H301 Q296 147 296 153 Q296 158 303 158 H310" />
        <Path d="M376 147 H385" />
        <Path d="M309 139 Q309 125 319 121 M372 139 Q372 126 362 121" />
        <Circle cx="336" cy="150" r="1.7" fill={ink} />
        <Circle cx="350" cy="150" r="1.7" fill={ink} />
        <Path d="M335 159 Q343 163 351 159" />

        <Path d="M287 24 L291 15 L295 24 L304 28 L295 32 L291 41 L287 32 L278 28 Z" fill="#F1C14D" />
      </G>
    </Svg>
  );
}

export function WifiOfflineIcon({ size = 44 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 44 44">
      <G stroke={ink} strokeWidth={2.5} fill="none" strokeLinecap="round" strokeLinejoin="round">
        <Path d="M5 15 Q22 0 39 15" />
        <Path d="M10 21 Q22 10 34 21" />
        <Path d="M16 27 Q22 21 28 27" />
        <Circle cx="22" cy="34" r="2" fill={ink} />
        <Line x1="7" y1="6" x2="37" y2="38" />
      </G>
    </Svg>
  );
}

export function HelpIcon({ size = 28 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 28 28">
      <G stroke={ink} strokeWidth={2} fill="none" strokeLinecap="round" strokeLinejoin="round">
        <Circle cx="14" cy="14" r="12" />
        <Path d="M10.5 10 Q11 7 14 7 Q18 7 18 10.5 Q18 12.5 16 13.5 Q14 14.5 14 16.5" />
        <Circle cx="14" cy="21" r="1" fill={ink} />
      </G>
    </Svg>
  );
}

export function PackScene({ kind, width = 240 }: { kind: PackSceneKind; width?: number }) {
  const h = Math.round(width * 0.66);
  return (
    <Svg width={width} height={h} viewBox="0 0 240 158">
      <Rect width="240" height="158" rx="18" fill="#EFF3E8" />
      <Ellipse cx="120" cy="137" rx="86" ry="11" fill="#D8DCCF" stroke="none" />
      {kind === 'herbs' ? <HerbsScene /> : null}
      {kind === 'summer' ? <SummerScene /> : null}
      {kind === 'quick' ? <QuickScene /> : null}
      {kind === 'potato' ? <PotatoScene /> : null}
      {kind === 'soup' ? <SoupScene /> : null}
      {kind === 'baking' ? <BakingScene /> : null}
      {kind === 'vegan' ? <VeganScene /> : null}
    </Svg>
  );
}

export function DownloadButtonIcon({ size = 24 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <G stroke="currentColor" strokeWidth={2} fill="none" strokeLinecap="round" strokeLinejoin="round">
        <Path d="M12 3 V15 M7 10 L12 15 L17 10 M4 18 V21 H20 V18" />
      </G>
    </Svg>
  );
}

export function MegaphonePotato({ width = 120 }: { width?: number }) {
  const h = Math.round(width * 0.82);
  return (
    <Svg width={width} height={h} viewBox="0 0 120 98">
      <G stroke={ink} strokeWidth={2} fill="none" strokeLinecap="round" strokeLinejoin="round">
        <Path d="M20 24 Q32 14 46 21 Q60 28 62 50 Q63 70 50 79 Q35 88 22 76 Q12 67 12 49 Q12 34 20 24 Z" fill="#D39A4F" />
        <Path d="M21 23 Q32 14 46 21 L45 27 Q33 23 22 30 Z" fill="#F2C94C" />
        <Circle cx="29" cy="45" r="1.5" fill={ink} />
        <Circle cx="43" cy="45" r="1.5" fill={ink} />
        <Path d="M25 38 Q29 35 33 38 M39 38 Q43 35 47 38" />
        <Path d="M25 55 Q36 51 47 55 L46 60 Q36 57 26 60 Z" fill={ink} />
        <Path d="M31 70 Q36 74 42 70" />
        <Path d="M14 41 Q8 31 14 22 Q19 14 27 17" />
        <Path d="M59 52 Q72 48 78 37" />
        <Path d="M76 25 L102 14 L103 44 L76 34 Z" fill="#78935A" />
        <Path d="M74 25 H81 V36 H74 Z" fill={paper} />
        <Path d="M80 36 L84 47 H76 L74 36" fill={paper} />
        <Path d="M103 20 Q114 25 108 35" />
        <Path d="M27 80 Q24 91 33 91 M51 78 Q56 90 47 91" />
      </G>
    </Svg>
  );
}

function HerbsScene() {
  return (
    <G stroke={ink} strokeWidth={stroke} fill="none" strokeLinecap="round" strokeLinejoin="round">
      <Path d="M52 118 Q53 72 72 50 M82 119 Q83 67 103 39 M111 119 Q112 72 135 46 M143 119 Q145 64 172 40" />
      <Path d="M49 80 Q27 65 33 45 Q54 48 59 67" fill="#7FAE59" />
      <Path d="M75 63 Q61 40 75 25 Q94 38 91 58" fill="#6E9F4B" />
      <Path d="M96 85 Q78 68 86 51 Q108 55 112 74" fill="#87B86B" />
      <Path d="M127 67 Q112 45 128 30 Q147 44 143 62" fill="#6F9E4D" />
      <Path d="M158 76 Q142 55 158 36 Q177 48 176 68" fill="#88AE61" />
      <Path d="M64 119 H180 L169 139 H78 Z" fill="#E5DDCA" />
      <Path d="M177 108 Q191 93 204 110 Q191 127 177 108 Z" fill={paper} />
      <Path d="M190 109 Q197 98 204 101" />
    </G>
  );
}

function SummerScene() {
  return (
    <G stroke={ink} strokeWidth={stroke} fill="none" strokeLinecap="round" strokeLinejoin="round">
      <Path d="M41 84 Q49 58 78 55 Q100 55 111 77 Q128 55 154 60 Q183 66 192 91 Q188 121 159 128 H72 Q45 121 41 84 Z" fill="#A87945" />
      <Circle cx="73" cy="78" r="25" fill={red} />
      <Path d="M61 57 Q72 47 84 57" fill="#638F45" />
      <Path d="M96 103 Q96 58 126 47 Q143 53 137 75 Q130 98 96 103 Z" fill="#78A94F" />
      <Path d="M130 111 Q139 60 165 50 Q184 66 171 91 Q157 111 130 111 Z" fill="#6D9040" />
      <Path d="M151 105 Q168 65 190 65 Q203 88 184 110 Z" fill="#7B4D87" />
      <Circle cx="98" cy="78" r="16" fill={orange} />
    </G>
  );
}

function QuickScene() {
  return (
    <G stroke={ink} strokeWidth={stroke} fill="none" strokeLinecap="round" strokeLinejoin="round">
      <Path d="M27 91 Q30 129 78 134 Q126 129 129 91 Z" fill={paper} />
      <Ellipse cx="78" cy="91" rx="52" ry="20" fill="#D8AA47" />
      <Path d="M37 87 Q48 72 59 88 Q69 68 82 88 Q94 69 106 88 Q116 71 123 92" stroke="#D08B2B" strokeWidth={4} />
      <Path d="M119 81 Q135 48 172 53 Q202 60 206 88 Q204 122 173 130 H143 Q121 119 119 81 Z" fill="#A84B34" />
      <Ellipse cx="164" cy="80" rx="35" ry="12" fill="#C35D38" />
      <Circle cx="151" cy="77" r="5" fill={green} />
      <Circle cx="174" cy="84" r="5" fill={orange} />
      <Path d="M125 84 H215" strokeWidth={3} />
    </G>
  );
}

function PotatoScene() {
  return (
    <G stroke={ink} strokeWidth={stroke} fill="none" strokeLinecap="round" strokeLinejoin="round">
      <Ellipse cx="120" cy="112" rx="90" ry="26" fill={paper} />
      <Path d="M64 103 Q76 73 95 86 Q106 62 126 82 Q146 62 160 88 Q181 76 188 103" fill="#D6B06E" />
      <Path d="M79 81 Q85 67 99 75 Q100 89 88 94 Z" fill="#D6A451" />
      <Path d="M105 80 Q111 63 124 72 Q128 87 114 94 Z" fill="#D6A451" />
      <Path d="M142 81 Q149 64 161 74 Q164 88 151 94 Z" fill="#D6A451" />
      <Path d="M113 108 Q127 86 145 93 Q155 114 140 126 H108 Q95 116 113 108 Z" fill="#E9DFC8" />
      <Path d="M44 80 Q51 64 68 68" fill="#659345" />
      <Path d="M47 81 Q38 65 43 54 Q61 58 64 73" fill="#7CA55B" />
    </G>
  );
}

function SoupScene() {
  return (
    <G stroke={ink} strokeWidth={stroke} fill="none" strokeLinecap="round" strokeLinejoin="round">
      <Path d="M25 83 Q30 132 93 137 Q156 132 161 83 Z" fill={paper} />
      <Ellipse cx="93" cy="83" rx="68" ry="23" fill="#E07B33" />
      <Path d="M112 83 Q117 132 181 137 Q222 133 226 84 Z" fill="#DDE3C2" />
      <Ellipse cx="170" cy="84" rx="56" ry="21" fill="#7CA553" />
      <Circle cx="75" cy="80" r="6" fill="#C74C34" />
      <Circle cx="105" cy="89" r="6" fill="#ECC261" />
      <Circle cx="153" cy="81" r="6" fill="#F2D17C" />
      <Circle cx="181" cy="88" r="6" fill="#E5A449" />
      <Path d="M62 45 Q55 31 64 20 M94 44 Q85 28 96 17 M168 45 Q158 29 169 17" />
    </G>
  );
}

function BakingScene() {
  return (
    <G stroke={ink} strokeWidth={stroke} fill="none" strokeLinecap="round" strokeLinejoin="round">
      <Path d="M42 99 Q45 65 78 56 Q103 56 117 79 Q131 47 168 52 Q197 59 201 96 Q196 125 167 130 H73 Q48 124 42 99 Z" fill="#B97B45" />
      <Path d="M58 78 Q77 64 96 75 M61 91 Q80 77 101 88 M131 70 Q156 56 182 72 M129 85 Q155 72 187 87" stroke="#E8D09D" strokeWidth={3} />
      <Path d="M60 107 Q91 98 113 111 M128 108 Q159 99 188 111" stroke="#8A5933" />
    </G>
  );
}

function VeganScene() {
  return (
    <G stroke={ink} strokeWidth={stroke} fill="none" strokeLinecap="round" strokeLinejoin="round">
      <Path d="M18 91 Q22 129 78 135 Q134 129 138 91 Z" fill={paper} />
      <Ellipse cx="78" cy="91" rx="60" ry="21" fill="#DCE7C9" />
      <Path d="M109 91 Q113 129 178 135 Q226 131 229 92 Z" fill={paper} />
      <Ellipse cx="169" cy="92" rx="61" ry="21" fill="#DCE7C9" />
      {[45, 68, 94, 132, 155, 184, 207].map((x, i) => <Circle key={x} cx={x} cy={86 + (i % 2) * 8} r={8} fill={i % 3 === 0 ? orange : i % 3 === 1 ? green : red} />)}
      <Path d="M48 74 Q58 55 70 73 M142 73 Q153 54 165 72 M187 75 Q198 57 210 75" fill="#739E54" />
    </G>
  );
}

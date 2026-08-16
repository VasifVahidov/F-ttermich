import Svg, { Circle, Ellipse, G, Line, Path, Rect, Text as SvgText } from 'react-native-svg';
import { color } from '@/design/tokens';

const ink = color.ink;
const paper = color.surface;
const green = '#5F8F46';
const paleGreen = '#DDE9D3';
const lightGreen = '#EFF5E9';
const yellow = '#F3C84B';
const brown = '#9A6B45';
const orange = '#D47A3C';
const red = '#B95542';
const stroke = 2;

export function TipsHero({ width = 420 }: { width?: number }) {
  const h = Math.round(width * 0.42);
  return (
    <Svg width={width} height={h} viewBox="0 0 420 176">
      <G stroke={ink} strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round" fill="none">
        <Path d="M8 24 Q8 8 28 8 H140 Q160 8 160 28 V62 Q160 80 142 82 L154 96 L132 83 H28 Q8 83 8 64 Z" fill={paper} />
        <SvgText x="84" y="37" textAnchor="middle" fontSize="17" fontWeight="700" fill={ink} stroke="none">Kleiner Tipp,</SvgText>
        <SvgText x="84" y="61" textAnchor="middle" fontSize="17" fontWeight="700" fill={ink} stroke="none">große Wirkung!</SvgText>
        <Path d="M230 43 Q246 22 274 22 Q302 22 319 41 Q337 62 339 101 Q342 143 318 163 Q297 179 266 170 Q240 163 230 136 Q222 113 225 80 Q226 57 230 43 Z" fill={paper} />
        <Path d="M235 44 Q252 27 275 23 L275 34 Q252 34 237 55 Z" fill={yellow} />
        <Path d="M239 39 Q235 23 249 18 Q250 4 264 13 Q273 3 284 13 Q299 12 302 27 Q315 29 312 42 Q308 52 296 55 Q270 47 239 39 Z" fill={paper} />
        <Path d="M245 39 V49 M257 36 V47 M270 35 V46 M283 36 V48 M296 40 V50" strokeWidth="1.1" />
        <Path d="M246 81 Q253 76 261 80 M284 80 Q292 76 299 81" />
        <Circle cx="256" cy="89" r="2" fill={ink} />
        <Circle cx="291" cy="89" r="2" fill={ink} />
        <Path d="M258 104 Q274 100 290 104 L289 111 Q274 107 259 111 Z" fill={ink} />
        <Path d="M266 119 Q274 124 282 119" />
        <Path d="M232 101 Q217 106 211 122" />
        <Path d="M338 100 Q351 105 352 123" />
        <Path d="M235 160 Q230 173 241 173 M318 159 Q325 172 313 173" />
        <Path d="M212 118 Q203 109 207 94" />
        <Circle cx="210" cy="79" r="13" fill={yellow} />
        <Path d="M205 68 Q207 59 210 54 M216 69 Q222 62 226 58 M199 72 Q192 67 188 63" />
        <Path d="M204 88 H216 M206 92 H214" />
        <Line x1="210" y1="93" x2="210" y2="108" />
        <Path d="M206 108 H214" />
        <Path d="M351 78 L360 71 M356 88 L368 88 M350 98 L359 105" strokeWidth="1.3" />
      </G>
    </Svg>
  );
}

export type TipSceneKind = 'jars' | 'leftovers' | 'fridge' | 'waste';
export type RecipeSceneKind = 'frittata' | 'soup' | 'pasta' | 'apple';
export type KnowledgeSceneKind = 'season' | 'shopping' | 'ferment' | 'compost';

export function TipScene({ kind, width = 260 }: { kind: TipSceneKind; width?: number }) {
  const h = Math.round(width * 0.58);
  return (
    <Svg width={width} height={h} viewBox="0 0 260 150">
      <Rect width="260" height="150" rx="18" fill={lightGreen} />
      {kind === 'jars' ? <JarsScene /> : null}
      {kind === 'leftovers' ? <LeftoversScene /> : null}
      {kind === 'fridge' ? <FridgeScene /> : null}
      {kind === 'waste' ? <WasteScene /> : null}
    </Svg>
  );
}

export function RecipeScene({ kind, width = 260 }: { kind: RecipeSceneKind; width?: number }) {
  const h = Math.round(width * 0.64);
  return (
    <Svg width={width} height={h} viewBox="0 0 260 166">
      <Rect width="260" height="166" rx="18" fill="#EFE8D7" />
      <Ellipse cx="130" cy="137" rx="90" ry="12" fill="#D6CCB7" stroke="none" />
      {kind === 'frittata' ? <FrittataScene /> : null}
      {kind === 'soup' ? <SoupScene /> : null}
      {kind === 'pasta' ? <PastaScene /> : null}
      {kind === 'apple' ? <AppleScene /> : null}
    </Svg>
  );
}

export function KnowledgeScene({ kind, width = 105 }: { kind: KnowledgeSceneKind; width?: number }) {
  const h = Math.round(width * 0.92);
  return (
    <Svg width={width} height={h} viewBox="0 0 110 100">
      {kind === 'season' ? <BroccoliScene /> : null}
      {kind === 'shopping' ? <BasketScene /> : null}
      {kind === 'ferment' ? <PickleScene /> : null}
      {kind === 'compost' ? <CompostScene /> : null}
    </Svg>
  );
}

export function CategoryIcon({ kind, size = 28 }: { kind: 'all' | 'shelf' | 'cook' | 'store' | 'waste' | 'earth'; size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 32 32">
      <G stroke={ink} strokeWidth={2} fill="none" strokeLinecap="round" strokeLinejoin="round">
        {kind === 'all' ? <><Circle cx="16" cy="13" r="7" /><Path d="M13 22 H19 M14 26 H18 M16 3 V1 M6 7 L3 4 M26 7 L29 4" /></> : null}
        {kind === 'shelf' ? <><Path d="M16 28 V14" /><Path d="M16 16 Q8 16 6 7 Q14 5 17 12 Q18 6 27 5 Q27 14 18 17" /></> : null}
        {kind === 'cook' ? <><Path d="M7 14 Q3 9 8 6 Q10 1 15 5 Q20 1 23 6 Q29 7 26 14 V26 H7 Z" /><Path d="M7 21 H26" /></> : null}
        {kind === 'store' ? <><Rect x="8" y="4" width="16" height="24" rx="2" /><Line x1="8" y1="15" x2="24" y2="15" /><Line x1="12" y1="8" x2="12" y2="12" /><Line x1="12" y1="19" x2="12" y2="24" /></> : null}
        {kind === 'waste' ? <><Path d="M10 10 Q16 3 22 10 M22 10 L24 5 M22 10 L27 11 M10 22 Q16 29 22 22 M10 22 L5 21 M10 22 L8 27 M7 12 Q3 18 8 23 M7 12 L3 14 M7 12 L6 7" /></> : null}
        {kind === 'earth' ? <><Circle cx="16" cy="16" r="12" /><Path d="M7 10 Q13 8 15 12 Q17 15 13 18 Q10 19 9 24 M20 5 Q23 9 20 12 Q18 15 23 17 Q27 19 27 23" /></> : null}
      </G>
    </Svg>
  );
}

export function TipBannerArt({ width = 94 }: { width?: number }) {
  const h = Math.round(width * 0.76);
  return (
    <Svg width={width} height={h} viewBox="0 0 100 76">
      <G stroke={ink} strokeWidth={2} fill="none" strokeLinecap="round" strokeLinejoin="round">
        <Path d="M49 66 V42" />
        <Path d="M49 44 Q35 44 31 29 Q45 25 51 39 Q52 24 69 22 Q70 39 53 45" fill={paleGreen} />
        <Path d="M40 66 H59" />
        <Path d="M21 31 L13 28 M25 19 L20 12 M77 30 L86 27 M73 18 L79 11" />
      </G>
    </Svg>
  );
}

function JarsScene() {
  const jars = [28, 78, 130, 182];
  return (
    <G stroke={ink} strokeWidth={stroke} fill="none" strokeLinecap="round" strokeLinejoin="round">
      <Line x1="14" y1="126" x2="246" y2="126" />
      {jars.map((x, idx) => (
        <G key={x}>
          <Rect x={x} y={42 - idx * 4} width="40" height={82 + idx * 4} rx="5" fill={paper} />
          <Rect x={x + 3} y={36 - idx * 4} width="34" height="9" rx="3" fill={brown} />
          <Line x1={x + 6} y1={70} x2={x + 34} y2={70} />
          <Ellipse cx={x + 13} cy={86} rx="5" ry="3" fill={idx % 2 ? orange : green} />
          <Ellipse cx={x + 27} cy={96} rx="5" ry="3" fill={idx % 2 ? green : brown} />
          <Ellipse cx={x + 18} cy={108} rx="5" ry="3" fill={orange} />
        </G>
      ))}
    </G>
  );
}

function LeftoversScene() {
  return (
    <G stroke={ink} strokeWidth={stroke} fill="none" strokeLinecap="round" strokeLinejoin="round">
      <Ellipse cx="130" cy="99" rx="82" ry="34" fill={paper} />
      <Path d="M52 92 Q76 55 110 70 Q130 43 151 71 Q184 55 208 91" fill={paleGreen} />
      <Circle cx="85" cy="87" r="11" fill={red} />
      <Circle cx="155" cy="82" r="10" fill={orange} />
      <Path d="M104 76 Q111 59 122 76 M174 88 Q183 67 194 83" />
      <Path d="M72 113 Q130 128 189 112" />
      <Path d="M36 42 Q42 29 52 39 M210 45 Q221 31 229 43" />
      <Path d="M30 113 Q28 101 35 96 M226 112 Q231 101 225 95" />
    </G>
  );
}

function FridgeScene() {
  return (
    <G stroke={ink} strokeWidth={stroke} fill="none" strokeLinecap="round" strokeLinejoin="round">
      <Rect x="46" y="16" width="168" height="122" rx="6" fill={paper} />
      <Line x1="130" y1="16" x2="130" y2="138" />
      <Line x1="58" y1="55" x2="119" y2="55" />
      <Line x1="58" y1="96" x2="119" y2="96" />
      <Line x1="140" y1="55" x2="202" y2="55" />
      <Line x1="140" y1="96" x2="202" y2="96" />
      <Rect x="65" y="29" width="35" height="20" rx="4" fill={paleGreen} />
      <Rect x="145" y="29" width="39" height="20" rx="4" fill="#E6D8BA" />
      <Rect x="151" y="70" width="39" height="20" rx="4" fill={paleGreen} />
      <Circle cx="84" cy="77" r="11" fill={orange} />
      <Path d="M69 120 Q84 103 100 120" fill={green} />
      <Path d="M157 119 Q171 102 188 119" fill={orange} />
      <Line x1="122" y1="34" x2="122" y2="48" />
    </G>
  );
}

function WasteScene() {
  return (
    <G stroke={ink} strokeWidth={stroke} fill="none" strokeLinecap="round" strokeLinejoin="round">
      <Path d="M43 44 Q130 20 217 44 L206 131 H54 Z" fill="#E5D4B6" />
      <Path d="M62 44 Q70 17 83 44 M178 44 Q189 17 198 44" />
      <Path d="M82 61 Q95 42 109 61 M132 61 Q145 39 158 60 M169 68 Q183 46 194 66" fill={paleGreen} />
      <Circle cx="104" cy="86" r="10" fill={red} />
      <Circle cx="153" cy="91" r="10" fill={orange} />
      <Rect x="191" y="82" width="35" height="49" rx="5" fill={paper} />
      <Rect x="196" y="76" width="25" height="8" rx="2" fill={brown} />
      <Path d="M199 107 Q207 98 216 107" />
    </G>
  );
}

function FrittataScene() {
  return (
    <G stroke={ink} strokeWidth={stroke} fill="none" strokeLinecap="round" strokeLinejoin="round">
      <Ellipse cx="130" cy="108" rx="86" ry="34" fill={paper} />
      <Ellipse cx="130" cy="97" rx="69" ry="26" fill="#E8B94D" />
      <Path d="M84 91 Q102 71 120 91 Q139 70 156 91 Q171 78 186 95" stroke={green} />
      <Circle cx="109" cy="95" r="6" fill={red} />
      <Circle cx="151" cy="102" r="6" fill={green} />
      <Path d="M130 72 V122" />
      <Path d="M93 81 L169 114" />
    </G>
  );
}

function SoupScene() {
  return (
    <G stroke={ink} strokeWidth={stroke} fill="none" strokeLinecap="round" strokeLinejoin="round">
      <Path d="M55 83 Q60 139 130 142 Q200 139 205 83 Z" fill={paper} />
      <Ellipse cx="130" cy="83" rx="75" ry="28" fill="#A65E37" />
      <Circle cx="105" cy="78" r="6" fill={orange} />
      <Circle cx="139" cy="88" r="6" fill={green} />
      <Circle cx="164" cy="76" r="6" fill="#D7C071" />
      <Path d="M104 42 Q96 27 106 17 M135 42 Q126 25 137 14 M166 43 Q158 29 169 20" />
      <Path d="M63 112 Q130 128 197 112" />
    </G>
  );
}

function PastaScene() {
  return (
    <G stroke={ink} strokeWidth={stroke} fill="none" strokeLinecap="round" strokeLinejoin="round">
      <Ellipse cx="130" cy="113" rx="91" ry="28" fill={paper} />
      <Path d="M64 105 Q78 73 96 105 Q109 69 126 105 Q139 70 155 105 Q173 69 193 105" stroke={orange} strokeWidth={5} />
      <Circle cx="102" cy="91" r="8" fill={red} />
      <Circle cx="153" cy="88" r="8" fill={red} />
      <Circle cx="132" cy="102" r="7" fill={green} />
      <Path d="M127 51 Q131 34 142 49 Q149 33 156 51 Q144 57 127 51 Z" fill={green} />
    </G>
  );
}

function AppleScene() {
  return (
    <G stroke={ink} strokeWidth={stroke} fill="none" strokeLinecap="round" strokeLinejoin="round">
      <Ellipse cx="130" cy="135" rx="72" ry="13" fill={paper} />
      <Path d="M129 46 Q105 35 91 53 Q76 73 84 108 Q92 132 119 131 Q130 128 141 131 Q168 132 177 108 Q185 73 169 54 Q153 35 129 46 Z" fill="#D69C55" />
      <Path d="M130 47 Q128 29 137 20" />
      <Path d="M138 25 Q150 15 161 25 Q149 35 138 25 Z" fill={green} />
      <Path d="M104 91 Q130 73 156 91" />
      <Circle cx="130" cy="78" r="10" fill={paper} />
      <Path d="M95 116 Q130 129 165 116" strokeWidth={1.2} />
    </G>
  );
}

function BroccoliScene() {
  return (
    <G stroke={ink} strokeWidth={2} fill="none" strokeLinecap="round" strokeLinejoin="round">
      <Path d="M46 88 L51 52 H64 L70 88 Z" fill="#9ABB74" />
      <Circle cx="42" cy="39" r="20" fill={green} />
      <Circle cx="61" cy="31" r="22" fill={green} />
      <Circle cx="78" cy="42" r="19" fill={green} />
    </G>
  );
}

function BasketScene() {
  return (
    <G stroke={ink} strokeWidth={2} fill="none" strokeLinecap="round" strokeLinejoin="round">
      <Path d="M18 43 H94 L86 86 H27 Z" fill="#8BAE55" />
      <Path d="M30 43 Q39 18 52 43 M65 43 Q73 15 83 43" />
      <Path d="M33 33 Q39 21 47 34 M55 33 Q64 15 73 33 M74 36 Q85 24 91 37" fill={orange} />
      <Line x1="28" y1="56" x2="90" y2="56" />
      <Line x1="31" y1="69" x2="88" y2="69" />
    </G>
  );
}

function PickleScene() {
  return (
    <G stroke={ink} strokeWidth={2} fill="none" strokeLinecap="round" strokeLinejoin="round">
      <Rect x="30" y="13" width="52" height="76" rx="8" fill={paper} />
      <Rect x="34" y="8" width="44" height="10" rx="3" fill={brown} />
      <Path d="M43 40 Q49 28 56 40 V69 Q50 80 43 69 Z" fill={green} />
      <Path d="M61 37 Q68 25 74 38 V71 Q68 82 61 70 Z" fill={green} />
      <Circle cx="54" cy="58" r="2" fill={ink} />
      <Circle cx="70" cy="54" r="2" fill={ink} />
    </G>
  );
}

function CompostScene() {
  return (
    <G stroke={ink} strokeWidth={2} fill="none" strokeLinecap="round" strokeLinejoin="round">
      <Path d="M29 35 H82 L78 89 H34 Z" fill={brown} />
      <Rect x="25" y="29" width="61" height="9" rx="3" fill={green} />
      <Path d="M40 59 Q55 45 70 59 Q64 75 55 78 Q45 74 40 59 Z" fill={paleGreen} />
      <Path d="M55 49 V76" />
      <Path d="M32 21 Q39 10 48 21 M61 19 Q69 7 77 20" fill={green} />
    </G>
  );
}

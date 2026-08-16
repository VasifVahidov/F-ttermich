import Svg, {
  Circle,
  G,
  Line,
  Path,
  Rect,
  Text as SvgText,
} from 'react-native-svg';
import { color } from '@/design/tokens';

const ink = color.ink;
const paper = color.paper;
const yellow = '#F2C94C';
const stroke = 2.2;

export function KitchenHero({ line1 = 'Was hast', line2 = 'du zuhause?' }: { line1?: string; line2?: string }) {
  return (
    <Svg width="100%" height={286} viewBox="0 0 390 286" accessibilityLabel="Der FütterMich-Kartoffelkoch kocht">
      <G stroke={ink} strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round" fill="none">
        {/* speech bubble */}
        <Path d="M20 31 Q20 8 48 8 H135 Q166 8 166 35 V63 Q166 82 146 85 L162 99 L133 87 H51 Q20 87 20 60 Z" fill="#FFFCF6" />
        <SvgText x="45" y="37" fontSize="20" fontWeight="700" fill={ink} stroke="none">{line1}</SvgText>
        <SvgText x="45" y="62" fontSize="20" fontWeight="700" fill={ink} stroke="none">{line2}</SvgText>

        {/* counter line */}
        <Line x1="19" y1="246" x2="370" y2="246" />
        <Path d="M28 251 Q110 247 184 251 T355 250" strokeWidth="1.3" />

        {/* bottle, salt, onion */}
        <Path d="M31 182 V230 Q31 239 39 239 H53 Q61 239 61 230 V181 Q61 174 55 170 V157 H37 V170 Q31 174 31 182 Z" />
        <Path d="M37 159 H55 M39 151 H53 V158 H39 Z" />
        <Path d="M36 209 Q48 204 57 210 V231 Q48 235 36 231 Z" fill={ink} />
        <Rect x="67" y="205" width="29" height="34" rx="6" />
        <Path d="M70 204 Q81 198 93 204 M72 213 H91" />
        <Path d="M105 232 Q97 226 101 216 Q105 207 111 204 Q117 211 118 219 Q119 230 111 235 Z" />
        <Path d="M110 204 Q105 198 109 194 M112 204 Q118 198 116 193" />

        {/* pot */}
        <Path d="M130 194 Q132 238 167 242 H223 Q258 238 260 194 Z" fill="#FFFCF6" />
        <Path d="M130 194 Q195 185 260 194 Q250 207 195 208 Q140 207 130 194 Z" />
        <Path d="M131 198 H116 Q108 198 108 204 Q108 210 117 210 H132" />
        <Path d="M259 198 H277 Q286 198 286 204 Q286 210 277 210 H258" />
        <Path d="M152 216 Q193 225 239 215" strokeWidth="1.2" />
        <Path d="M152 178 Q143 168 152 157 M176 176 Q166 164 176 151 M211 176 Q201 165 211 151" strokeWidth="1.7" />

        {/* potato body */}
        <Path d="M208 82 Q239 70 267 86 Q293 101 297 145 Q301 189 280 225 Q263 246 224 237 Q197 230 190 201 Q183 173 190 127 Q194 96 208 82 Z" fill="#FFFCF6" />
        {/* yellow buzzcut */}
        <Path d="M208 82 Q238 69 267 86 L264 95 Q238 87 209 95 Z" fill={yellow} />
        <Path d="M215 91 V84 M224 89 V81 M234 88 V79 M244 89 V80 M254 92 V84" strokeWidth="1.2" />
        {/* chef hat */}
        <Path d="M209 83 Q203 67 215 61 Q215 46 228 46 Q237 34 249 45 Q263 42 267 55 Q279 58 276 72 Q273 82 263 86 Q236 79 209 83 Z" fill="#FFFCF6" />
        <Path d="M215 75 Q239 69 267 78 M217 79 V88 M265 79 V89" />
        {/* face */}
        <Path d="M214 130 Q223 125 232 129 M252 128 Q261 124 269 130" />
        <Circle cx="225" cy="137" r="2.2" fill={ink} />
        <Circle cx="258" cy="137" r="2.2" fill={ink} />
        <Path d="M241 141 L240 148" />
        {/* straight moustache */}
        <Path d="M226 154 Q241 150 256 154 L255 160 Q241 157 227 160 Z" fill={ink} />
        <Path d="M232 168 Q241 173 250 168" />
        {/* body texture */}
        <Circle cx="209" cy="116" r="1.4" />
        <Circle cx="279" cy="159" r="1.4" />
        <Circle cx="215" cy="190" r="1.4" />
        <Path d="M270 107 Q275 110 274 115 M207 158 Q202 160 204 166 M268 205 Q274 205 276 210" strokeWidth="1.2" />
        {/* arms and stirring */}
        <Path d="M206 158 Q192 163 190 184 Q190 194 199 197" />
        <Path d="M278 160 Q289 168 286 185 Q284 194 276 197" />
        <Path d="M203 197 Q196 200 191 193" />
        <Path d="M277 197 Q284 201 288 194" />
        <Path d="M215 111 L185 196" strokeWidth="4" />
        <Path d="M211 109 Q216 102 222 109 Q220 115 215 111 Z" fill="#FFFCF6" />
        {/* feet */}
        <Path d="M217 235 Q213 246 225 246 M267 232 Q273 244 261 245" />

        {/* cutting board, carrot, onion */}
        <Path d="M289 219 L363 219 L372 243 H282 Z" fill="#FFFCF6" />
        <Path d="M296 215 Q312 189 348 201 Q326 225 296 215 Z" />
        <Path d="M345 201 Q354 190 359 188 M348 204 Q361 199 367 200 M344 198 Q348 184 347 181" />
        <Path d="M330 234 Q324 226 329 218 Q334 210 340 207 Q346 214 346 222 Q346 232 339 237 Z" />
        <Path d="M338 207 Q333 201 336 197 M341 208 Q347 201 345 196" />
      </G>
    </Svg>
  );
}

export function GearIcon({ size = 28 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 32 32">
      <G stroke={ink} strokeWidth={2} fill="none" strokeLinecap="round" strokeLinejoin="round">
        <Circle cx="16" cy="16" r="5" />
        <Path d="M16 3 V7 M16 25 V29 M3 16 H7 M25 16 H29 M7 7 L10 10 M22 22 L25 25 M25 7 L22 10 M10 22 L7 25" />
        <Circle cx="16" cy="16" r="11" />
      </G>
    </Svg>
  );
}

export function MicIcon({ size = 28 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 32 32">
      <G stroke={ink} strokeWidth={2.2} fill="none" strokeLinecap="round" strokeLinejoin="round">
        <Rect x="11" y="3" width="10" height="18" rx="5" />
        <Path d="M7 16 Q7 25 16 25 Q25 25 25 16 M16 25 V30 M11 30 H21" />
      </G>
    </Svg>
  );
}

export function PencilIcon({ size = 50 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 64 64">
      <G stroke={ink} strokeWidth={2.6} fill="none" strokeLinecap="round" strokeLinejoin="round">
        <Path d="M13 48 L45 16 L53 24 L21 56 L10 58 Z" />
        <Path d="M39 22 L47 30 M13 48 L21 56" />
      </G>
    </Svg>
  );
}

export function ScanIcon({ size = 52 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 64 64">
      <G stroke={ink} strokeWidth={2.5} fill="none" strokeLinecap="round" strokeLinejoin="round">
        <Path d="M10 23 V12 H21 M43 12 H54 V23 M10 41 V52 H21 M43 52 H54 V41" />
        <Line x1="21" y1="23" x2="21" y2="42" />
        <Line x1="26" y1="20" x2="26" y2="44" />
        <Line x1="31" y1="23" x2="31" y2="42" />
        <Line x1="36" y1="20" x2="36" y2="44" />
        <Line x1="42" y1="23" x2="42" y2="42" />
      </G>
    </Svg>
  );
}

export function CameraIcon({ size = 52 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 64 64">
      <G stroke={ink} strokeWidth={2.5} fill="none" strokeLinecap="round" strokeLinejoin="round">
        <Path d="M10 22 H20 L25 16 H39 L44 22 H54 V50 H10 Z" />
        <Circle cx="32" cy="36" r="10" />
        <Circle cx="49" cy="27" r="1.5" fill={ink} />
      </G>
    </Svg>
  );
}

export function HomeIcon({ size = 26 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 32 32">
      <G stroke={ink} strokeWidth={2} fill={ink} strokeLinecap="round" strokeLinejoin="round">
        <Path d="M4 15 L16 4 L28 15 V28 H20 V19 H12 V28 H4 Z" />
      </G>
    </Svg>
  );
}

export function BasketIcon({ size = 28 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 32 32">
      <G stroke={ink} strokeWidth={2} fill="none" strokeLinecap="round" strokeLinejoin="round">
        <Path d="M5 12 H27 L24 28 H8 Z" />
        <Path d="M10 12 Q10 4 16 4 Q22 4 22 12 M11 17 V24 M16 17 V24 M21 17 V24" />
      </G>
    </Svg>
  );
}

export function ChefHatIcon({ size = 28 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 32 32">
      <G stroke={ink} strokeWidth={2} fill="none" strokeLinecap="round" strokeLinejoin="round">
        <Path d="M7 14 Q3 9 8 6 Q10 1 15 5 Q20 1 23 6 Q29 7 26 14 V26 H7 Z" />
        <Path d="M7 21 H26" />
      </G>
    </Svg>
  );
}

export function LeafIcon({ size = 28 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 32 32">
      <G stroke={ink} strokeWidth={2} fill="none" strokeLinecap="round" strokeLinejoin="round">
        <Path d="M16 28 V15" />
        <Path d="M16 17 Q8 17 6 8 Q14 6 17 13 Q18 7 27 6 Q27 15 18 18" />
      </G>
    </Svg>
  );
}

export function DownloadIcon({ size = 28 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 32 32">
      <G stroke={ink} strokeWidth={2} fill="none" strokeLinecap="round" strokeLinejoin="round">
        <Path d="M16 4 V20 M10 14 L16 20 L22 14 M6 24 V28 H26 V24" />
      </G>
    </Svg>
  );
}

export function MoreIcon({ size = 28 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 32 32">
      <Circle cx="7" cy="16" r="2" fill={ink} />
      <Circle cx="16" cy="16" r="2" fill={ink} />
      <Circle cx="25" cy="16" r="2" fill={ink} />
    </Svg>
  );
}

export function WorriedCarrotCard({ days = 2, width = 128 }: { days?: number | null; width?: number }) {
  return (
    <Svg width={width} height={width * 0.8} viewBox="0 0 150 120" accessibilityLabel="Eine besorgte Karotte">
      <G stroke={ink} strokeWidth={2} fill="none" strokeLinecap="round" strokeLinejoin="round">
        <Path d="M18 39 Q42 22 72 34 L53 101 Q49 110 38 101 Z" fill="#FFFCF6" />
        <Path d="M53 32 Q51 19 58 12 M58 31 Q64 19 71 16 M50 33 Q41 22 39 17" />
        <Circle cx="42" cy="59" r="1.8" fill={ink} />
        <Circle cx="55" cy="57" r="1.8" fill={ink} />
        <Path d="M40 76 Q49 69 58 75" />
        <Path d="M31 52 L40 49 M31 66 L42 63 M28 81 L44 76" strokeWidth="1.2" />
        <Rect x="82" y="31" width="55" height="74" rx="4" fill="#FFFCF6" />
        <Path d="M92 25 V38 M126 25 V38 M89 31 H130" />
        <SvgText x="109.5" y="54" textAnchor="middle" fontSize="10" fontWeight="700" fill={ink} stroke="none">NOCH CA.</SvgText>
        <SvgText x="109.5" y="82" textAnchor="middle" fontSize="26" fontWeight="800" fill={ink} stroke="none">{days ?? '?'}</SvgText>
        <SvgText x="109.5" y="98" textAnchor="middle" fontSize="11" fontWeight="700" fill={ink} stroke="none">TAGE</SvgText>
      </G>
    </Svg>
  );
}

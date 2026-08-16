import Svg, { Circle, Ellipse, G, Line, Path, Rect, Text as SvgText } from 'react-native-svg';
import { color } from '@/design/tokens';

const ink = color.ink;
const paper = color.surface;
const yellow = '#F2C94C';
const stroke = 2.1;

export function DonePotatoHero({ width = 280 }: { width?: number }) {
  const h = Math.round(width * 1.12);
  return (
    <Svg width={width} height={h} viewBox="0 0 280 315">
      <G stroke={ink} strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round" fill="none">
        <Path d="M6 37 Q6 14 32 14 H96 Q122 14 122 40 V73 Q122 98 99 101 L110 117 L84 103 H31 Q6 103 6 79 Z" fill={paper} />
        <SvgText x="58" y="51" textAnchor="middle" fontSize="17" fontWeight="700" fill={ink} stroke="none">Sieht gut</SvgText>
        <SvgText x="58" y="75" textAnchor="middle" fontSize="17" fontWeight="700" fill={ink} stroke="none">aus, oder?</SvgText>

        <Path d="M113 68 Q138 52 161 62 Q184 72 188 111 Q192 161 176 195 Q164 218 135 213 Q113 209 106 185 Q100 161 104 109 Q106 81 113 68 Z" fill={paper} />
        <Path d="M112 68 Q137 52 162 63 L159 71 Q137 66 113 74 Z" fill={yellow} />
        <Path d="M121 74 V66 M129 73 V65 M137 72 V64 M145 72 V64 M153 73 V65" strokeWidth="1.1" />
        <Path d="M114 67 Q108 52 121 48 Q122 30 137 34 Q146 22 159 33 Q173 31 178 46 Q191 50 187 64 Q180 70 166 72 Q138 65 114 67 Z" fill={paper} />
        <Path d="M124 117 Q130 112 137 116 M148 116 Q155 112 161 117" />
        <Circle cx="131" cy="126" r="1.8" fill={ink} />
        <Circle cx="153" cy="126" r="1.8" fill={ink} />
        <Path d="M127 135 Q143 130 158 135 L157 142 Q143 138 128 142 Z" fill={ink} />
        <Path d="M136 153 Q142 157 148 153" />
        <Path d="M116 145 Q103 151 101 169" />
        <Path d="M177 146 Q191 151 192 169" />
        <Path d="M101 168 Q94 173 100 178" />
        <Path d="M191 168 Q198 174 192 178" />
        <Path d="M124 213 Q119 226 129 226 M161 212 Q166 225 156 226" />

        <Path d="M99 142 Q82 138 74 122" />
        <Circle cx="64" cy="110" r="13" />
        <Circle cx="57" cy="110" r="2" fill={paper} stroke="none" />
        <Path d="M69 102 Q79 110 69 118" />
        <Line x1="82" y1="124" x2="100" y2="144" />

        <Path d="M176 179 Q188 188 190 203" />
        <Path d="M190 205 Q202 210 205 198" />
      </G>
    </Svg>
  );
}

export function DishPhotoCard({ width = 540 }: { width?: number }) {
  const h = Math.round(width * 0.66);
  return (
    <Svg width={width} height={h} viewBox="0 0 540 360">
      <G stroke={ink} strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round" fill="none">
        <Rect x="6" y="6" width="528" height="348" rx="22" fill={paper} />
        <Rect x="343" y="18" width="176" height="46" rx="15" fill={paper} />
        <Circle cx="372" cy="41" r="10" />
        <Line x1="372" y1="41" x2="372" y2="34" />
        <Line x1="372" y1="41" x2="378" y2="44" />
        <SvgText x="450" y="47" textAnchor="middle" fontSize="16" fontWeight="700" fill={ink} stroke="none">Heute um 09:44</SvgText>

        <Path d="M109 284 Q152 164 272 147 Q398 160 434 286" fill={paper} />
        <Path d="M82 212 Q174 158 280 155 Q391 160 457 214" />
        <Path d="M104 239 Q272 181 435 239" strokeWidth="1.3" />
        <Path d="M90 283 Q268 262 450 283" strokeWidth="1.2" />
        <Path d="M116 190 Q172 144 272 140 Q371 145 424 191" fill={paper} />
        <Path d="M149 138 Q175 111 211 127 Q232 102 257 119 Q282 95 311 117 Q337 104 357 124 Q390 113 408 139" />
        <Path d="M170 179 Q197 157 224 176 Q250 155 281 174 Q308 154 337 171 Q361 152 391 174" strokeWidth="1.4" />
        <Path d="M241 119 Q248 105 257 119 Q264 105 272 119 Q278 105 286 119" />
        <Path d="M255 116 Q249 107 257 100 M271 116 Q279 108 279 100" />
        <Circle cx="238" cy="166" r="4" fill={paper} />
        <Circle cx="297" cy="179" r="4" fill={paper} />
        <Circle cx="198" cy="188" r="4" fill={paper} />
        <Circle cx="347" cy="190" r="4" fill={paper} />
        <Path d="M257 112 Q264 118 272 112" strokeWidth="1.2" />

        <Path d="M95 292 H445" strokeWidth="1.1" />
        <Path d="M124 303 Q270 291 419 303" strokeWidth="1.1" />
        <Path d="M145 311 Q270 303 395 311" strokeWidth="1.1" />
        <Path d="M365 263 Q374 255 381 264 Q388 272 379 279 Q369 286 360 278 Z" fill={ink} />

        <Path d="M293 22 Q286 9 293 -4 M316 27 Q312 13 320 2" />
        <Path d="M305 36 Q298 23 305 10" />

        <Rect x="280" y="295" width="215" height="58" rx="16" fill={color.charcoal} stroke={color.charcoal} />
        <Rect x="300" y="311" width="24" height="16" rx="3" stroke={paper} />
        <Path d="M306 311 V304 H318 V311" stroke={paper} />
        <Circle cx="312" cy="319" r="4" stroke={paper} />
        <SvgText x="406" y="330" textAnchor="middle" fontSize="19" fontWeight="700" fill={paper} stroke="none">Foto speichern</SvgText>
      </G>
    </Svg>
  );
}

export function ShareIcon({ size = 28 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 28 28">
      <G stroke={ink} strokeWidth={2} fill="none" strokeLinecap="round" strokeLinejoin="round">
        <Circle cx="7" cy="14" r="3" />
        <Circle cx="21" cy="8" r="3" />
        <Circle cx="21" cy="20" r="3" />
        <Line x1="10" y1="13" x2="18" y2="9" />
        <Line x1="10" y1="15" x2="18" y2="19" />
      </G>
    </Svg>
  );
}

export function ListIcon({ size = 28 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 28 28">
      <G stroke={ink} strokeWidth={2} fill="none" strokeLinecap="round" strokeLinejoin="round">
        <Rect x="6" y="4" width="16" height="20" rx="2" />
        <Line x1="10" y1="10" x2="18" y2="10" />
        <Line x1="10" y1="15" x2="18" y2="15" />
        <Line x1="10" y1="20" x2="16" y2="20" />
      </G>
    </Svg>
  );
}

export function FaceIcon({ mood = 'good', size = 52 }: { mood?: 'awful' | 'meh' | 'okay' | 'good' | 'love'; size?: number }) {
  const mouths = {
    awful: <Path d="M16 35 Q26 26 36 35" />,
    meh: <Line x1="17" y1="32" x2="35" y2="32" />,
    okay: <Path d="M16 31 Q26 37 36 31" />,
    good: <Path d="M14 28 Q26 40 38 28" />,
    love: <Path d="M13 26 Q26 42 39 26" />,
  } as const;
  return (
    <Svg width={size} height={size} viewBox="0 0 52 52">
      <G stroke={ink} strokeWidth={2} fill="none" strokeLinecap="round" strokeLinejoin="round">
        <Circle cx="26" cy="26" r="20" />
        {mood === 'awful' ? (
          <>
            <Line x1="18" y1="18" x2="22" y2="22" />
            <Line x1="22" y1="18" x2="18" y2="22" />
            <Line x1="30" y1="18" x2="34" y2="22" />
            <Line x1="34" y1="18" x2="30" y2="22" />
          </>
        ) : (
          <>
            <Circle cx="19" cy="21" r="1.7" fill={ink} />
            <Circle cx="33" cy="21" r="1.7" fill={ink} />
          </>
        )}
        {mouths[mood]}
      </G>
    </Svg>
  );
}

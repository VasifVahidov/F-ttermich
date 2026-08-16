import Svg, { Circle, Ellipse, G, Line, Path, Rect, Text as SvgText } from 'react-native-svg';
import { color } from '@/design/tokens';

const ink = color.ink;
const paper = color.surface;
const yellow = '#F2C94C';
const stroke = 2.1;

export function ResultsHero({ bubble = 'Da geht\nwas!', width = 180 }: { bubble?: string; width?: number }) {
  const [line1, line2] = bubble.split('\n');
  const height = Math.round(width * 132 / 180);
  return (
    <Svg width={width} height={height} viewBox="0 0 180 132">
      <G stroke={ink} strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round" fill="none">
        <Path d="M10 18 Q10 4 30 4 H70 Q91 4 91 24 V44 Q91 58 76 60 L85 72 L66 61 H31 Q10 61 10 42 Z" fill={paper} />
        <SvgText x="43" y="32" textAnchor="middle" fontSize="13" fontWeight="700" fill={ink} stroke="none">{line1 || 'Da geht'}</SvgText>
        <SvgText x="43" y="48" textAnchor="middle" fontSize="13" fontWeight="700" fill={ink} stroke="none">{line2 || 'was!'}</SvgText>

        <Path d="M114 18 Q132 8 148 16 Q164 23 167 48 Q170 79 159 103 Q149 121 127 116 Q110 112 106 96 Q102 79 104 48 Q105 28 114 18 Z" fill={paper} />
        <Path d="M113 16 Q132 6 149 16 L147 23 Q131 18 114 24 Z" fill={yellow} />
        <Path d="M118 21 V15 M124 20 V13 M131 19 V12 M138 19 V12 M145 21 V15" strokeWidth="1.1" />
        <Path d="M115 17 Q111 8 119 4 Q120 -6 132 5 Q142 -4 149 5 Q160 5 160 17 Q147 12 115 17 Z" fill={paper} />
        <Path d="M120 17 Q133 13 150 18" />
        <Circle cx="125" cy="55" r="1.8" fill={ink} />
        <Circle cx="145" cy="55" r="1.8" fill={ink} />
        <Path d="M119 49 Q124 46 129 49 M141 49 Q146 46 151 49" />
        <Path d="M126 68 Q135 65 144 68 L143 73 Q135 71 127 73 Z" fill={ink} />
        <Path d="M131 80 Q136 83 141 80" />
        <Path d="M111 70 Q103 75 103 87" />
        <Path d="M160 72 Q168 74 169 86" />
        <Path d="M103 87 Q99 93 104 98" />
        <Path d="M169 86 L158 47" strokeWidth="3.3" />
        <Ellipse cx="160" cy="37" rx="8" ry="10" transform="rotate(25 160 37)" />
        <Path d="M154 43 Q158 46 162 44" strokeWidth="1.2" />
      </G>
    </Svg>
  );
}

export function FilterIcon({ size = 24 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 32 32">
      <G stroke={ink} strokeWidth={2.2} fill="none" strokeLinecap="round" strokeLinejoin="round">
        <Line x1="6" y1="9" x2="26" y2="9" />
        <Circle cx="12" cy="9" r="3" fill={paper} />
        <Line x1="6" y1="16" x2="26" y2="16" />
        <Circle cx="20" cy="16" r="3" fill={paper} />
        <Line x1="6" y1="23" x2="26" y2="23" />
        <Circle cx="14" cy="23" r="3" fill={paper} />
      </G>
    </Svg>
  );
}

export function BookmarkIcon({ size = 24 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <G stroke={ink} strokeWidth={2} fill="none" strokeLinecap="round" strokeLinejoin="round">
        <Path d="M7 4 H17 Q18 4 18 5 V20 L12 16 L6 20 V5 Q6 4 7 4 Z" />
      </G>
    </Svg>
  );
}

export function PeopleIcon({ size = 22 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <G stroke={ink} strokeWidth={1.8} fill="none" strokeLinecap="round" strokeLinejoin="round">
        <Circle cx="9" cy="8" r="3" />
        <Circle cx="17" cy="9" r="2.5" />
        <Path d="M4 19 Q4 14 9 14 Q14 14 14 19" />
        <Path d="M14 19 Q14 15 18 15 Q21 15 21 19" />
      </G>
    </Svg>
  );
}

export function PotPanIcon({ kind = 'pan', size = 22 }: { kind?: 'pan' | 'pot'; size?: number }) {
  return kind === 'pot' ? (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <G stroke={ink} strokeWidth={1.8} fill="none" strokeLinecap="round" strokeLinejoin="round">
        <Path d="M5 10 H19 L18 17 H6 Z" />
        <Path d="M8 8 H16" />
        <Line x1="3" y1="12" x2="5" y2="12" />
        <Line x1="19" y1="12" x2="21" y2="12" />
      </G>
    </Svg>
  ) : (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <G stroke={ink} strokeWidth={1.8} fill="none" strokeLinecap="round" strokeLinejoin="round">
        <Path d="M4 12 Q4 8 8 8 H15 Q20 8 20 12 Q20 16 16 16 H8 Q4 16 4 12 Z" />
        <Line x1="20" y1="11" x2="23" y2="11" />
      </G>
    </Svg>
  );
}

export function IngredientDoodle({ kind, size = 46 }: { kind: string; size?: number }) {
  const map: Record<string, React.ReactNode> = {
    rice: <RiceBowl />,
    onion: <Onion />,
    carrot: <Carrot />,
    garlic: <Garlic />,
    egg: <Egg />,
    oil: <OilBottle />,
    salt: <SaltJar />,
    'olive-oil': <OilBottle />,
    noodle: <Noodles />,
    noodles: <Noodles />,
    pasta: <Noodles />,
    spaghetti: <Noodles />,
    'spring-onion': <Carrot />,
  };
  return (
    <Svg width={size} height={size} viewBox="0 0 64 64">
      <G stroke={ink} strokeWidth={2} fill="none" strokeLinecap="round" strokeLinejoin="round">
        {map[kind] || <Box />}
      </G>
    </Svg>
  );
}

function RiceBowl() {
  return (
    <>
      <Path d="M10 30 Q32 24 54 30 L50 43 Q48 50 42 50 H22 Q16 50 14 43 Z" fill={paper} />
      <Path d="M14 28 Q22 16 32 18 Q41 16 50 28" />
      <Path d="M19 26 Q32 20 45 26" strokeWidth="1.2" />
      <Path d="M20 37 Q32 33 44 37" strokeWidth="1.2" />
      <Path d="M15 52 Q31 50 49 52" strokeWidth="1.2" />
    </>
  );
}

function Onion() {
  return (
    <>
      <Path d="M19 45 Q12 37 16 29 Q19 22 27 19 Q31 27 31 33 Q31 43 25 47 Z" fill={paper} />
      <Path d="M27 19 Q20 14 24 10 M29 20 Q36 13 34 8" />
      <Path d="M18 40 Q23 36 28 39" strokeWidth="1.2" />
    </>
  );
}

function Garlic() {
  return (
    <>
      <Path d="M19 44 Q14 35 19 27 Q23 21 31 19 Q35 25 35 32 Q35 42 29 46 Z" fill={paper} />
      <Path d="M25 20 Q22 12 28 8 M31 20 Q37 13 37 9" />
      <Path d="M27 22 Q27 35 29 45" strokeWidth="1.2" />
    </>
  );
}

function Carrot() {
  return (
    <>
      <Path d="M15 42 Q20 22 43 20 Q39 39 21 45 Z" fill={paper} />
      <Path d="M42 21 Q46 16 49 13 M39 22 Q42 14 42 9 M36 21 Q33 14 31 10" />
      <Path d="M26 28 L33 27 M24 34 L31 33 M22 39 L28 38" strokeWidth="1.2" />
    </>
  );
}

function Egg() {
  return <Path d="M32 14 Q44 23 42 39 Q40 51 32 51 Q24 51 22 39 Q20 23 32 14 Z" fill={paper} />;
}

function OilBottle() {
  return (
    <>
      <Path d="M24 16 H36 M26 10 H34 V16 H26 Z" />
      <Path d="M22 20 V42 Q22 50 32 50 Q42 50 42 42 V20 Q42 17 38 15 H26 Q22 17 22 20 Z" fill={paper} />
      <Path d="M24 31 Q31 28 39 32 V42 Q31 46 24 42 Z" fill={ink} />
    </>
  );
}

function SaltJar() {
  return (
    <>
      <Rect x="18" y="20" width="28" height="28" rx="6" fill={paper} />
      <Path d="M21 20 Q32 15 43 20" />
      <Line x1="25" y1="30" x2="39" y2="30" />
      <Line x1="25" y1="35" x2="39" y2="35" />
    </>
  );
}


function Noodles() {
  return (
    <>
      <Path d="M14 27 Q32 21 50 27 L47 39 Q44 48 38 49 H26 Q20 49 17 39 Z" fill={paper} />
      <Path d="M19 28 Q24 18 29 28 Q34 17 38 28 Q43 18 47 28" strokeWidth="1.4" />
      <Path d="M19 38 Q32 34 45 38" strokeWidth="1.2" />
      <Line x1="45" y1="18" x2="53" y2="8" />
      <Line x1="48" y1="20" x2="56" y2="10" />
    </>
  );
}

function Box() {
  return <Rect x="18" y="18" width="28" height="28" rx="6" fill={paper} />;
}

export function MoreTileIcon({ size = 46 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 64 64">
      <G stroke={ink} strokeWidth={2} fill="none" strokeLinecap="round" strokeLinejoin="round">
        <Rect x="10" y="10" width="44" height="44" rx="8" strokeDasharray="6 5" />
        <Line x1="32" y1="22" x2="32" y2="42" />
        <Line x1="22" y1="32" x2="42" y2="32" />
      </G>
    </Svg>
  );
}

export function DishDoodle({ kind = 'riceEgg', size = 92 }: { kind?: 'riceEgg' | 'carrotRice' | 'riceOnion' | 'eggRice'; size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 96 96">
      <G stroke={ink} strokeWidth={2.2} fill="none" strokeLinecap="round" strokeLinejoin="round">
        <Path d="M16 48 Q48 36 80 48 L75 68 Q72 79 61 79 H35 Q24 79 21 68 Z" fill={paper} />
        <Path d="M22 43 Q48 27 74 43" />
        <Path d="M28 50 Q48 42 68 50" strokeWidth="1.1" />
        <Path d="M24 81 Q48 78 72 81" strokeWidth="1.1" />
        {kind === 'riceEgg' && <><Path d="M36 44 Q49 40 60 46" strokeWidth="1.3" /><Path d="M62 35 L74 18" /><Ellipse cx="77" cy="15" rx="6" ry="9" transform="rotate(30 77 15)" /></>}
        {kind === 'carrotRice' && <><Path d="M58 28 Q60 16 73 14 Q69 31 58 33 Z" fill={paper} /><Path d="M72 15 Q77 12 79 8" /></>}
        {kind === 'riceOnion' && <><Path d="M48 38 Q54 29 61 35 Q64 40 61 46" fill={paper} strokeWidth="1.4" /><Path d="M58 35 Q56 30 59 28" strokeWidth="1.1" /></>}
        {kind === 'eggRice' && <><Path d="M34 42 Q48 33 62 42" /><Ellipse cx="49" cy="43" rx="14" ry="10" fill={paper} /><Circle cx="49" cy="43" r="4.5" fill={paper} /></>}
      </G>
    </Svg>
  );
}

export function TinyPotato({ size = 42 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 64 64">
      <G stroke={ink} strokeWidth={2} fill="none" strokeLinecap="round" strokeLinejoin="round">
        <Path d="M24 16 Q34 12 42 17 Q50 23 50 38 Q50 53 36 55 Q22 56 17 44 Q13 34 16 25 Q18 18 24 16 Z" fill={paper} />
        <Path d="M25 15 Q35 10 43 16 L42 20 Q34 18 25 21 Z" fill={yellow} />
        <Circle cx="27" cy="33" r="1.7" fill={ink} />
        <Circle cx="40" cy="33" r="1.7" fill={ink} />
        <Path d="M26 28 Q29 25 33 27 M37 27 Q41 25 44 28" />
        <Path d="M28 42 Q34 37 40 42" />
        <Path d="M18 48 Q11 46 10 40" strokeWidth="1.1" />
        <Path d="M53 44 Q56 39 54 33" strokeWidth="1.1" />
      </G>
    </Svg>
  );
}

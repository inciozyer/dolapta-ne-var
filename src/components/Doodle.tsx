import { memo, useId } from 'react';
import type { ReactElement } from 'react';

/* El çizimi tarzı, yüzlü, sevimli ikonlar. Hepsi 64×64 tuvalde çizildi. */

const INK = '#3A2A20';
const P = {
  red: '#FF8A7A',
  tomato: '#FF6F5E',
  green: '#A8DC9B',
  leaf: '#6CC46F',
  yellow: '#FFD66B',
  butter: '#FFE58A',
  cream: '#FFF6DF',
  white: '#FFFFFF',
  potato: '#E7BC8D',
  brown: '#C98B5E',
  pink: '#FFB3C1',
  lilac: '#E4CCF2',
  sky: '#AED9FF',
  orange: '#FFB066',
  carrot: '#FF9F5A',
  gray: '#E6DED5',
  olive: '#DCE8A0',
  meat: '#F59A94',
  kofte: '#D98E5A',
};

/** Küçük kawaii yüz: iki nokta göz, gülümseme, pembe yanaklar. */
const face = (x: number, y: number, s = 1) => (
  <g>
    <circle cx={x - 5 * s} cy={y + 3.2 * s} r={2.1 * s} fill={P.pink} stroke="none" opacity={0.85} />
    <circle cx={x + 5 * s} cy={y + 3.2 * s} r={2.1 * s} fill={P.pink} stroke="none" opacity={0.85} />
    <circle cx={x - 3.6 * s} cy={y} r={1.5 * s} fill={INK} stroke="none" />
    <circle cx={x + 3.6 * s} cy={y} r={1.5 * s} fill={INK} stroke="none" />
    <path d={`M${x - 2 * s} ${y + 2.6 * s} Q${x} ${y + 4.8 * s} ${x + 2 * s} ${y + 2.6 * s}`} strokeWidth={1.8 * s} />
  </g>
);

const steam = (
  <g strokeWidth={2}>
    <path d="M24 16 q-3 -3 0 -6 q3 -3 0 -6" />
    <path d="M32 14 q-3 -3 0 -6 q3 -3 0 -6" />
    <path d="M40 16 q-3 -3 0 -6 q3 -3 0 -6" />
  </g>
);


/** Sıkma şişe (ketçap, mayonez, hardal) */
const squeeze = (body: string, cap: string, label = P.white) => (
  <g>
    <path d="M29 4 h6 l1 6 h-8Z" fill={cap} />
    <path d="M24 10 H40 L42 16 H22Z" fill={cap} />
    <path d="M22 16 H42 Q48 20 48 30 V52 Q48 57 43 57 H21 Q16 57 16 52 V30 Q16 20 22 16Z" fill={body} />
    <rect x="21" y="30" width="22" height="16" rx="5" fill={label} />
    {face(32, 37, 0.8)}
  </g>
);

/** Cam şişe (nar ekşisi, soya sosu, sirke) */
const glassBottle = (liquid: string, cap: string, label = P.cream) => (
  <g>
    <rect x="27" y="5" width="10" height="7" rx="2" fill={cap} />
    <path d="M28 12 V22 Q19 26 19 35 V53 Q19 57 23 57 H41 Q45 57 45 53 V35 Q45 26 36 22 V12Z" fill={liquid} />
    <rect x="22" y="36" width="20" height="14" rx="4" fill={label} />
    <path d="M23 30 q1 -3 4 -4" stroke={P.white} strokeWidth={2} opacity={0.6} />
    {face(32, 42, 0.75)}
  </g>
);

/** Kavanoz (tahin, pekmez, biber salçası) */
const jar = (body: string, lid: string, label = P.white) => (
  <g>
    <rect x="15" y="20" width="34" height="35" rx="9" fill={body} />
    <rect x="13" y="11" width="38" height="10" rx="3.5" fill={lid} />
    <rect x="20" y="29" width="24" height="17" rx="4" fill={label} />
    {face(32, 36)}
  </g>
);

const ICONS: Record<string, ReactElement> = {
  // --- Sebze & meyve ---
  tomato: (
    <g>
      <circle cx="32" cy="37" r="20" fill={P.tomato} />
      <path d="M33 47 q8 -2 11 -9" stroke={P.white} strokeWidth={2.4} opacity={0.7} />
      <path d="M22 19 Q27 22 32 18 Q37 22 42 19 Q39 25 32 24 Q25 25 22 19Z" fill={P.leaf} />
      <path d="M32 18 q0 -5 4 -8" />
      {face(30, 35)}
    </g>
  ),
  pepper: (
    <g>
      <path d="M17 27 Q14 50 29 55 Q32 57 35 55 Q50 50 47 27 Q41 20 32 25 Q23 20 17 27Z" fill={P.green} />
      <path d="M25 29 q-3 10 1 20" stroke={P.white} strokeWidth={2} opacity={0.7} />
      <path d="M32 25 q0 -8 6 -12" strokeWidth={3} />
      {face(33, 39)}
    </g>
  ),
  onion: (
    <g>
      <path d="M32 11 Q34 20 44 27 Q55 39 43 52 Q32 58 21 52 Q9 39 20 27 Q30 20 32 11Z" fill={P.lilac} />
      <path d="M23 31 Q19 40 23 49" strokeWidth={1.8} />
      <path d="M41 31 Q45 40 41 49" strokeWidth={1.8} />
      <path d="M29 56 l-1 3 M32 57 v3 M35 56 l1 3" strokeWidth={1.8} />
      {face(32, 39)}
    </g>
  ),
  garlic: (
    <g>
      <path d="M32 12 Q30 22 22 28 Q11 39 20 50 Q32 58 44 50 Q53 39 42 28 Q34 22 32 12Z" fill={P.cream} />
      <path d="M25 33 Q22 43 27 51" strokeWidth={1.8} />
      <path d="M39 33 Q42 43 37 51" strokeWidth={1.8} />
      <path d="M32 12 l-2 -5 M32 12 l2 -5" />
      {face(32, 39)}
    </g>
  ),
  potato: (
    <g>
      <path d="M12 35 Q11 18 31 17 Q53 15 53 34 Q53 51 32 51 Q13 53 12 35Z" fill={P.potato} />
      <circle cx="20" cy="26" r="1.4" fill={P.brown} stroke="none" />
      <circle cx="45" cy="43" r="1.4" fill={P.brown} stroke="none" />
      <circle cx="43" cy="24" r="1.4" fill={P.brown} stroke="none" />
      {face(32, 33)}
    </g>
  ),
  cucumber: (
    <g>
      <path d="M13 45 Q8 38 15 32 L40 13 Q49 8 53 17 Q55 24 48 29 L24 47 Q17 51 13 45Z" fill={P.green} />
      <path d="M20 41 l2 1 M41 21 l2 1 M30 34 l2 1" strokeWidth={1.8} />
      <path d="M49 13 q3 -3 6 -2" />
      {face(31, 29, 0.9)}
    </g>
  ),
  parsley: (
    <g>
      <path d="M32 57 V34 M32 41 L24 31 M32 45 L40 33" />
      <circle cx="22" cy="28" r="7" fill={P.leaf} />
      <circle cx="42" cy="28" r="7" fill={P.leaf} />
      <circle cx="27" cy="18" r="6.5" fill={P.leaf} />
      <circle cx="37" cy="18" r="6.5" fill={P.leaf} />
      <circle cx="32" cy="25" r="8" fill={P.green} />
      {face(32, 24, 0.8)}
    </g>
  ),
  lemon: (
    <g>
      <path d="M9 33 Q13 18 32 16 Q51 18 55 33 Q51 47 32 49 Q13 47 9 33Z" fill={P.yellow} />
      <path d="M9 33 h-3 M55 33 h3" />
      <path d="M34 16 Q40 7 47 11 Q41 17 34 16Z" fill={P.leaf} />
      {face(32, 31)}
    </g>
  ),
  // --- Süt ürünleri & yumurta ---
  egg: (
    <g>
      <path d="M32 9 Q49 11 50 36 Q50 55 32 55 Q14 55 14 36 Q15 11 32 9Z" fill={P.white} />
      <path d="M21 26 q2 -7 7 -10" stroke={P.gray} strokeWidth={2.4} />
      {face(32, 37)}
    </g>
  ),
  butter: (
    <g>
      <path d="M8 32 L36 23 L56 31 L56 43 L28 52 L8 44Z" fill={P.butter} />
      <path d="M8 32 L28 40 L56 31" strokeWidth={2} />
      <path d="M28 40 V52" strokeWidth={2} />
      <path d="M17 29 l12 -4" stroke={P.white} strokeWidth={2} opacity={0.8} />
      {face(42, 41, 0.85)}
    </g>
  ),
  cheese: (
    <g>
      <path d="M8 38 L42 17 Q53 19 56 30 L56 49 L8 49Z" fill={P.yellow} />
      <path d="M8 38 L56 30" strokeWidth={2} />
      <ellipse cx="16" cy="44" rx="2.6" ry="2.2" fill="#F2B84B" />
      <ellipse cx="48" cy="43" rx="2.4" ry="2" fill="#F2B84B" />
      <ellipse cx="41" cy="25" rx="2" ry="1.5" fill="#F2B84B" />
      {face(32, 40)}
    </g>
  ),
  feta: (
    <g>
      <rect x="10" y="22" width="44" height="30" rx="8" fill={P.white} />
      <path d="M15 28 h12" stroke={P.gray} strokeWidth={2.4} />
      <path d="M44 22 Q47 14 54 14 Q51 21 44 22Z" fill={P.leaf} />
      {face(32, 36)}
    </g>
  ),
  yogurt: (
    <g>
      <path d="M14 23 L50 23 L46 53 Q32 57 18 53Z" fill={P.white} />
      <rect x="11" y="16" width="42" height="8" rx="3" fill={P.sky} />
      <path d="M16 31 h32" stroke={P.sky} strokeWidth={2.6} />
      {face(32, 41)}
    </g>
  ),
  cream: (
    <g>
      <path d="M18 23 L46 23 L46 55 L18 55Z" fill={P.white} />
      <path d="M18 23 L24 13 L40 13 L46 23Z" fill={P.pink} />
      <path d="M18 47 h28" stroke={P.pink} strokeWidth={2.6} />
      {face(32, 36)}
    </g>
  ),
  milk: (
    <g>
      <path d="M44 25 L51 20 L51 52 L44 57Z" fill="#D7ECFF" />
      <path d="M17 25 L44 25 L44 57 L17 57Z" fill={P.white} />
      <path d="M17 25 L23 13 L38 13 L44 25Z" fill={P.sky} />
      <path d="M38 13 L45 9 L51 20" />
      <path d="M17 49 h27" stroke={P.sky} strokeWidth={2.6} />
      {face(30.5, 37)}
    </g>
  ),
  // --- Et & şarküteri ---
  chicken: (
    <g>
      <path d="M28 37 L15 50" strokeWidth={8.5} />
      <path d="M28 37 L15 50" stroke={P.white} strokeWidth={4.5} />
      <circle cx="12" cy="53" r="4" fill={P.white} />
      <circle cx="10" cy="47" r="4" fill={P.white} />
      <path d="M38 9 Q57 9 55 28 Q53 41 38 41 Q25 41 24 28 Q24 11 38 9Z" fill={P.orange} />
      <path d="M44 15 q6 3 6 10" stroke={P.white} strokeWidth={2.2} opacity={0.7} />
      {face(39, 25)}
    </g>
  ),
  mince: (
    <g>
      <path d="M6 49 H58" />
      <path d="M9 47 Q11 31 23 31 Q27 20 38 24 Q51 22 53 35 Q57 43 55 47Z" fill={P.meat} />
      <path d="M18 41 q3 -3 6 0 q3 3 6 0" strokeWidth={1.8} />
      <path d="M33 33 q3 -3 6 0 q3 3 6 0" strokeWidth={1.8} />
      <path d="M24 31 q3 -3 6 0" strokeWidth={1.8} />
    </g>
  ),
  sausage: (
    <g>
      <path d="M15 45 Q10 19 32 15 Q54 19 49 45" strokeWidth={13} />
      <path d="M15 45 Q10 19 32 15 Q54 19 49 45" stroke="#E36A5C" strokeWidth={8} />
      <path d="M15 45 l-3 7 M49 45 l3 7" />
      <circle cx="47" cy="54" r="6.5" fill="#E36A5C" />
      <circle cx="45" cy="52" r="1.1" fill={P.white} stroke="none" />
      <circle cx="49" cy="55" r="1.1" fill={P.white} stroke="none" />
    </g>
  ),
  // --- Kuru gıda ---
  pasta: (
    <g>
      <path d="M9 21 L29 30 L29 37 L9 45 Q4 33 9 21Z" fill={P.butter} />
      <path d="M55 21 L35 30 L35 37 L55 45 Q60 33 55 21Z" fill={P.butter} />
      <rect x="27" y="27" width="10" height="13" rx="3" fill={P.yellow} />
      <path d="M14 27 v12 M19 29 v8 M50 27 v12 M45 29 v8" strokeWidth={1.6} />
    </g>
  ),
  rice: (
    <g>
      <path d="M13 34 Q15 17 32 17 Q49 17 51 34Z" fill={P.white} />
      <path d="M22 24 l2 -1 M30 21 l2 0 M39 24 l2 1 M26 29 l2 -1 M36 29 l2 0" strokeWidth={1.8} />
      <path d="M9 34 H55 Q53 53 32 55 Q11 53 9 34Z" fill={P.sky} />
      {face(32, 42)}
    </g>
  ),
  bulgur: (
    <g>
      <path d="M17 25 Q13 41 17 53 Q32 59 47 53 Q51 41 47 25Z" fill={P.potato} />
      <path d="M17 25 Q32 19 47 25" />
      <path d="M22 22 l-4 -8 l8 3 M42 22 l4 -8 l-8 3" fill={P.potato} />
      {face(32, 39)}
    </g>
  ),
  lentil: (
    <g>
      <circle cx="20" cy="32" r="4.5" fill={P.carrot} />
      <circle cx="29" cy="29" r="4.5" fill={P.carrot} />
      <circle cx="38" cy="30" r="4.5" fill={P.carrot} />
      <circle cx="46" cy="33" r="4.5" fill={P.carrot} />
      <circle cx="25" cy="22" r="4.5" fill={P.carrot} />
      <circle cx="35" cy="21" r="4.5" fill={P.carrot} />
      <path d="M10 36 H54 Q52 53 32 55 Q12 53 10 36Z" fill={P.cream} />
      {face(32, 44)}
    </g>
  ),
  flour: (
    <g>
      <path d="M15 19 L49 19 L51 55 L13 55Z" fill={P.white} />
      <path d="M15 19 l4 -5 l4 5 l4 -5 l4 5 l4 -5 l4 5 l4 -5 l4 5" />
      <path d="M32 50 V31" strokeWidth={2} />
      <path d="M32 36 q-6 -2 -6 -7 q5 1 6 7Z M32 36 q6 -2 6 -7 q-5 1 -6 7Z M32 44 q-6 -2 -6 -7 q5 1 6 7Z M32 44 q6 -2 6 -7 q-5 1 -6 7Z" fill={P.butter} strokeWidth={1.8} />
    </g>
  ),
  // --- Baharat & sos ---
  oliveOil: (
    <g>
      <rect x="26" y="7" width="12" height="7" rx="2" fill={P.leaf} />
      <path d="M27 14 V25 Q20 29 20 37 V53 Q20 57 24 57 H40 Q44 57 44 53 V37 Q44 29 37 25 V14Z" fill={P.olive} />
      <path d="M25 36 v12" stroke={P.white} strokeWidth={2.2} opacity={0.8} />
      {face(33, 43)}
    </g>
  ),
  paste: (
    <g>
      <rect x="15" y="20" width="34" height="35" rx="9" fill={P.tomato} />
      <rect x="13" y="11" width="38" height="10" rx="3.5" fill={P.gray} />
      <rect x="20" y="29" width="24" height="17" rx="4" fill={P.white} />
      {face(32, 36)}
    </g>
  ),
  salt: (
    <g>
      <path d="M20 27 Q20 12 32 12 Q44 12 44 27Z" fill={P.gray} />
      <circle cx="28" cy="20" r="1.1" fill={INK} stroke="none" />
      <circle cx="32" cy="17" r="1.1" fill={INK} stroke="none" />
      <circle cx="36" cy="20" r="1.1" fill={INK} stroke="none" />
      <path d="M20 27 H44 V52 Q44 57 39 57 H25 Q20 57 20 52Z" fill={P.white} />
      {face(32, 40)}
    </g>
  ),
  blackPepper: (
    <g>
      <circle cx="32" cy="11" r="3.5" fill={P.brown} />
      <path d="M24 30 Q24 18 32 15 Q40 18 40 30Z" fill={P.potato} />
      <path d="M22 30 Q18 44 22 57 H42 Q46 44 42 30Z" fill={P.brown} />
      <circle cx="28.4" cy="42" r="1.5" fill={INK} stroke="none" />
      <circle cx="35.6" cy="42" r="1.5" fill={INK} stroke="none" />
      <path d="M30 44.6 Q32 46.8 34 44.6" strokeWidth={1.8} />
    </g>
  ),
  chili: (
    <g>
      <path d="M15 21 Q31 25 41 39 Q49 51 56 53 Q43 59 30 49 Q15 37 15 21Z" fill={P.tomato} />
      <path d="M15 21 Q9 15 14 10" strokeWidth={2.6} />
      <path d="M12 22 Q15 17 20 21 Q17 25 12 22Z" fill={P.leaf} />
      {face(29, 34, 0.9)}
    </g>
  ),
  mint: (
    <g>
      <path d="M32 57 V30" />
      <path d="M32 33 Q13 31 13 13 Q31 13 32 33Z" fill={P.leaf} />
      <path d="M32 41 Q51 41 53 23 Q35 21 32 41Z" fill={P.green} />
      <path d="M31 31 L19 18 M33 39 L47 27" strokeWidth={1.6} />
    </g>
  ),
  cumin: (
    <g>
      <rect x="17" y="22" width="30" height="33" rx="7" fill={P.potato} />
      <rect x="15" y="13" width="34" height="10" rx="3.5" fill={P.brown} />
      <circle cx="32" cy="39" r="10" fill={P.cream} />
      {face(32, 37, 0.85)}
    </g>
  ),
  // --- Yeni sebzeler ---
  eggplant: (
    <g>
      <path d="M20 51 Q9 45 13 32 Q17 22 30 22 Q40 20 46 13 Q53 19 51 29 Q49 41 39 49 Q30 57 20 51Z" fill="#B79CE0" />
      <path d="M18 33 q1 -6 6 -8" stroke={P.white} strokeWidth={2.2} opacity={0.6} />
      <path d="M41 17 Q47 10 54 14 Q53 22 46 23 Q43 20 41 17Z" fill={P.leaf} />
      <path d="M51 12 l4 -5" strokeWidth={3} />
      {face(29, 37)}
    </g>
  ),
  zucchini: (
    <g>
      <path d="M9 41 Q7 32 16 30 L46 22 Q56 20 57 28 Q57 34 48 36 L18 44 Q11 46 9 41Z" fill="#7CC47F" />
      <path d="M18 35 L44 28" stroke={P.green} strokeWidth={2} />
      <path d="M53 22 l5 -4" strokeWidth={3} />
      {face(31, 34, 0.85)}
    </g>
  ),
  carrot: (
    <g>
      <path d="M42 22 Q39 9 45 6 Q48 15 44 22Z" fill={P.leaf} />
      <path d="M45 24 Q51 13 58 15 Q55 22 47 26Z" fill={P.leaf} />
      <path d="M12 55 L33 24 Q39 18 45 24 Q50 30 44 35Z" fill={P.carrot} />
      <path d="M25 39 l4 2 M21 46 l3 2 M33 31 l3 2" strokeWidth={1.8} />
      {face(37, 29, 0.75)}
    </g>
  ),
  spinach: (
    <g>
      <path d="M32 57 V40" strokeWidth={3} />
      <path d="M32 43 Q11 41 11 23 Q13 8 32 8 Q51 8 53 23 Q53 41 32 43Z" fill={P.leaf} />
      <path d="M32 42 V36" strokeWidth={1.8} />
      <path d="M17 19 q3 -6 9 -7" stroke={P.green} strokeWidth={2.2} />
      {face(32, 25)}
    </g>
  ),
  mushroom: (
    <g>
      <path d="M22 31 Q19 50 25 55 H39 Q45 50 42 31Z" fill={P.cream} />
      <path d="M7 32 Q9 11 32 11 Q55 11 57 32Z" fill="#EF8A6B" />
      <circle cx="20" cy="22" r="3" fill={P.white} strokeWidth={1.6} />
      <circle cx="34" cy="17" r="2.5" fill={P.white} strokeWidth={1.6} />
      <circle cx="45" cy="25" r="3" fill={P.white} strokeWidth={1.6} />
      {face(32, 41, 0.8)}
    </g>
  ),
  // --- Yeni kuru gıdalar ---
  beans: (
    <g>
      <ellipse cx="22" cy="31" rx="7" ry="4.5" fill={P.cream} transform="rotate(-20 22 31)" />
      <ellipse cx="33" cy="27" rx="7" ry="4.5" fill={P.cream} transform="rotate(10 33 27)" />
      <ellipse cx="43" cy="32" rx="7" ry="4.5" fill={P.cream} transform="rotate(25 43 32)" />
      <ellipse cx="29" cy="20" rx="6.5" ry="4.2" fill={P.cream} transform="rotate(-10 29 20)" />
      <path d="M9 35 H55 Q53 53 32 55 Q11 53 9 35Z" fill={P.sky} />
      {face(32, 43)}
    </g>
  ),
  chickpea: (
    <g>
      <circle cx="17" cy="44" r="7" fill="#F2D29B" />
      <circle cx="48" cy="45" r="7" fill="#F2D29B" />
      <circle cx="47" cy="22" r="6" fill="#F2D29B" />
      <circle cx="31" cy="34" r="15" fill="#F2D29B" />
      <path d="M31 19 q2 -4 5 -4" strokeWidth={2} />
      {face(31, 34)}
    </g>
  ),
  yufka: (
    <g>
      <ellipse cx="32" cy="44" rx="25" ry="9" fill={P.cream} />
      <ellipse cx="32" cy="38" rx="25" ry="9" fill={P.cream} />
      <path d="M7 32 Q7 23 32 23 Q57 23 57 32 Q57 41 32 41 Q20 41 14 38 L22 32Z" fill={P.white} />
      {face(36, 30, 0.85)}
    </g>
  ),
  bread: (
    <g>
      <path d="M9 35 Q9 17 32 17 Q55 17 55 35 V48 Q55 53 50 53 H14 Q9 53 9 48Z" fill={P.potato} />
      <path d="M20 23 l4 6 M30 21 l4 6 M40 23 l4 6" strokeWidth={2} />
      {face(32, 40)}
    </g>
  ),
  vermicelli: (
    <g>
      <path d="M16 13 H48 L50 55 H14Z" fill={P.sky} />
      <rect x="21" y="22" width="22" height="20" rx="5" fill={P.butter} />
      <path d="M24 28 q2 -3 4 0 q2 3 4 0 q2 -3 4 0 q2 3 4 0 M24 35 q2 -3 4 0 q2 3 4 0 q2 -3 4 0 q2 3 4 0" strokeWidth={1.6} />
      <circle cx="28.4" cy="48" r="1.4" fill={INK} stroke="none" />
      <circle cx="35.6" cy="48" r="1.4" fill={INK} stroke="none" />
    </g>
  ),
  sugar: (
    <g>
      <path d="M32 14 L44 8 L56 14 L56 26 L44 32 L32 26Z" fill={P.white} />
      <path d="M32 14 L44 20 L56 14 M44 20 V32" strokeWidth={1.8} />
      <path d="M8 32 L22 25 L36 32 L36 48 L22 55 L8 48Z" fill={P.white} />
      <path d="M8 32 L22 39 L36 32 M22 39 V55" strokeWidth={1.8} />
      {face(15, 43, 0.65)}
      {face(29, 43, 0.65)}
    </g>
  ),
  oil: (
    <g>
      <rect x="26" y="7" width="12" height="7" rx="2" fill={P.tomato} />
      <path d="M27 14 V25 Q20 29 20 37 V53 Q20 57 24 57 H40 Q44 57 44 53 V37 Q44 29 37 25 V14Z" fill={P.butter} />
      <path d="M25 36 v12" stroke={P.white} strokeWidth={2.2} opacity={0.8} />
      {face(33, 43)}
    </g>
  ),
  // --- Yemekler ---
  borek: (
    <g>
      <path d="M5 44 Q5 55 32 55 Q59 55 59 44 Q59 35 32 35 Q5 35 5 44Z" fill={P.white} />
      <path d="M12 40 L42 27 Q49 25 51 31 Q53 37 46 39 L18 50 Q11 52 9 46 Q8 42 12 40Z" fill="#F0C987" />
      <path d="M16 34 L38 24 Q44 21 46 26 Q48 31 42 33 L20 43 Q14 45 13 40 Q12 36 16 34Z" fill="#F5D59A" />
      <circle cx="44" cy="29" r="3" fill="#E9B36A" strokeWidth={1.6} />
      {face(27, 34, 0.7)}
    </g>
  ),
  pudding: (
    <g>
      <path d="M11 30 H53 L48 53 Q32 57 16 53Z" fill={P.white} />
      <path d="M11 30 Q32 22 53 30 Q32 37 11 30Z" fill="#E9B36A" />
      <circle cx="26" cy="29" r="1.2" fill={P.brown} stroke="none" />
      <circle cx="36" cy="28" r="1.2" fill={P.brown} stroke="none" />
      <circle cx="31" cy="31" r="1.2" fill={P.brown} stroke="none" />
      {face(32, 42)}
    </g>
  ),
  pancake: (
    <g>
      <ellipse cx="32" cy="48" rx="24" ry="7" fill="#F4C27A" />
      <ellipse cx="32" cy="40" rx="23" ry="7" fill="#F4C27A" />
      <ellipse cx="32" cy="32" rx="22" ry="7" fill="#F7CF8B" />
      <path d="M26 30 L32 26 L38 30 L32 34Z" fill={P.butter} strokeWidth={1.8} />
      <path d="M14 34 Q12 40 15 42" stroke="#C98B5E" strokeWidth={3} />
      {face(32, 43, 0.75)}
    </g>
  ),
  // --- Et, tatlı ve içecek malzemeleri ---
  steak: (
    <g>
      <rect x="8" y="30" width="20" height="18" rx="6" fill={P.meat} />
      <rect x="34" y="34" width="20" height="17" rx="6" fill={P.meat} />
      <rect x="20" y="13" width="22" height="19" rx="6" fill={P.meat} />
      <path d="M12 38 q4 -3 8 0 M38 42 q4 -3 8 0" stroke={P.white} strokeWidth={2} />
      {face(31, 21, 0.8)}
    </g>
  ),
  packet: (
    <g>
      <path d="M16 15 H48 V53 H16Z" fill={P.butter} />
      <path d="M16 15 l4 -4 l4 4 l4 -4 l4 4 l4 -4 l4 4 l4 -4 l4 4" />
      <path d="M16 53 l4 4 l4 -4 l4 4 l4 -4 l4 4 l4 -4 l4 4 l4 -4" />
      <circle cx="32" cy="34" r="11" fill={P.white} />
      {face(32, 33, 0.85)}
    </g>
  ),
  cocoa: (
    <g>
      <rect x="15" y="10" width="34" height="9" rx="3.5" fill="#8B5E3C" />
      <path d="M17 19 H47 V52 Q47 56 43 56 H21 Q17 56 17 52Z" fill="#A9714B" />
      <rect x="21" y="27" width="22" height="19" rx="5" fill={P.cream} />
      {face(32, 34, 0.85)}
    </g>
  ),
  honey: (
    <g>
      <path d="M44 14 L56 4" strokeWidth={3} />
      <path d="M17 24 Q12 40 18 52 Q32 58 46 52 Q52 40 47 24Z" fill="#FFC94D" />
      <path d="M14 20 Q32 12 50 20 L48 27 Q32 21 16 27Z" fill={P.red} />
      <path d="M22 18 v6 M30 15 v6 M38 15 v6 M44 18 v6" stroke={P.white} strokeWidth={2} />
      <path d="M22 34 q2 -6 6 -7" stroke={P.white} strokeWidth={2.2} opacity={0.8} />
      {face(32, 40)}
    </g>
  ),
  walnut: (
    <g>
      <path d="M12 33 Q12 13 32 13 Q52 13 52 33 Q52 53 32 53 Q12 53 12 33Z" fill="#C9955F" />
      <path d="M32 14 V52" strokeWidth={1.8} />
      <path d="M18 24 q4 2 4 6 M46 24 q-4 2 -4 6 M18 44 q4 -2 5 -6" strokeWidth={1.6} />
      {face(32, 33, 0.85)}
    </g>
  ),
  cinnamon: (
    <g>
      <path d="M12 46 L44 14 Q50 10 54 14 Q58 18 54 24 L22 56 Q16 60 12 56 Q8 52 12 46Z" fill="#B5703F" />
      <path d="M8 36 L36 10 Q41 7 44 10 Q47 14 43 18 L16 44 Q11 48 8 45 Q5 41 8 36Z" fill="#C98352" />
      <path d="M41 13 q2 -1 3 1" strokeWidth={1.6} />
      {face(31, 34, 0.75)}
    </g>
  ),
  grapeLeaf: (
    <g>
      <path d="M32 56 V44" strokeWidth={3} />
      <path d="M32 46 Q20 50 14 40 Q6 40 8 30 Q4 22 12 18 Q14 8 24 12 Q32 4 40 12 Q50 8 52 18 Q60 22 56 30 Q58 40 50 40 Q44 50 32 46Z" fill={P.leaf} />
      <path d="M32 44 V22 M32 34 L20 24 M32 34 L44 24" stroke={P.green} strokeWidth={2} />
      {face(32, 30, 0.75)}
    </g>
  ),
  banana: (
    <g>
      <path d="M10 22 Q12 46 34 52 Q50 54 56 44 Q46 46 36 42 Q22 36 18 20 Q14 16 10 22Z" fill={P.yellow} />
      <path d="M10 22 l-2 -5 l4 -1" fill="#8B5E3C" />
      <path d="M56 44 l3 2" strokeWidth={3} />
      {face(32, 43, 0.85)}
    </g>
  ),
  ice: (
    <g>
      <rect x="10" y="26" width="26" height="26" rx="6" fill="#D6EEFF" transform="rotate(-8 23 39)" />
      <rect x="32" y="14" width="22" height="22" rx="5" fill="#E8F6FF" transform="rotate(10 43 25)" />
      <path d="M15 32 l5 -1 M37 19 l4 1" stroke={P.white} strokeWidth={2.4} />
      {face(23, 40, 0.85)}
    </g>
  ),
  coffeeBeans: (
    <g>
      <path d="M16 22 Q14 40 18 54 H46 Q50 40 48 22Z" fill={P.cream} />
      <path d="M16 22 Q32 16 48 22" />
      <ellipse cx="25" cy="15" rx="5" ry="6.5" fill="#7B4A2D" transform="rotate(-25 25 15)" />
      <ellipse cx="38" cy="13" rx="5" ry="6.5" fill="#7B4A2D" transform="rotate(20 38 13)" />
      <path d="M23 11 q3 4 1 8 M37 9 q-2 4 1 8" stroke="#C98B5E" strokeWidth={1.6} />
      {face(32, 38)}
    </g>
  ),
  coffeeJar: (
    <g>
      <rect x="17" y="10" width="30" height="9" rx="3.5" fill="#8B5E3C" />
      <path d="M18 19 H46 V52 Q46 56 42 56 H22 Q18 56 18 52Z" fill="#E8F6FF" />
      <path d="M19 34 H45 V52 Q45 55 42 55 H22 Q19 55 19 52Z" fill="#7B4A2D" stroke="none" />
      <rect x="22" y="24" width="20" height="15" rx="4" fill={P.white} />
      {face(32, 30, 0.8)}
    </g>
  ),
  water: (
    <g>
      <path d="M32 8 Q48 28 48 40 Q48 56 32 56 Q16 56 16 40 Q16 28 32 8Z" fill={P.sky} />
      <path d="M22 38 q0 -6 4 -10" stroke={P.white} strokeWidth={2.4} opacity={0.8} />
      {face(32, 40)}
    </g>
  ),
  // --- İçecekler ---
  teaGlass: (
    <g>
      <g strokeWidth={2}>
        <path d="M28 12 q-3 -3 0 -6 q3 -3 0 -6" />
        <path d="M36 12 q-3 -3 0 -6 q3 -3 0 -6" />
      </g>
      <ellipse cx="32" cy="55" rx="20" ry="5" fill={P.red} />
      <path d="M22 16 Q17 26 24 34 Q17 43 22 53 H42 Q47 43 40 34 Q47 26 42 16Z" fill="#D9734E" />
      <path d="M22 16 H42" strokeWidth={2} />
      <path d="M25 22 q-2 4 0 8" stroke={P.white} strokeWidth={2} opacity={0.7} />
      {face(32, 42, 0.85)}
    </g>
  ),
  cezve: (
    <g>
      <path d="M44 30 L60 22" strokeWidth={4} />
      <path d="M16 20 L46 20 L42 50 Q32 55 22 50Z" fill="#E0A458" />
      <path d="M14 20 Q30 14 48 20 Q30 25 14 20Z" fill="#F3E1C7" />
      <path d="M14 20 l-4 -3" strokeWidth={2.4} />
      <path d="M22 28 q-1 8 1 14" stroke={P.white} strokeWidth={2} opacity={0.7} />
      {face(32, 36)}
    </g>
  ),
  mug: (
    <g>
      <g strokeWidth={2}>
        <path d="M24 14 q-3 -3 0 -6 q3 -3 0 -6" />
        <path d="M33 14 q-3 -3 0 -6 q3 -3 0 -6" />
      </g>
      <path d="M44 27 Q55 27 55 36 Q55 45 44 45" strokeWidth={4} />
      <path d="M12 21 H46 V46 Q46 55 37 55 H21 Q12 55 12 46Z" fill={P.white} />
      <ellipse cx="29" cy="22" rx="16" ry="3.5" fill="#C68B59" />
      <path d="M29 23 q-3 -3 0 -3 q3 0 0 3Z" fill={P.cream} strokeWidth={1.2} />
      {face(29, 37)}
    </g>
  ),
  icedCoffee: (
    <g>
      <path d="M38 14 L46 4" stroke={P.pink} strokeWidth={4} />
      <path d="M17 14 H47 L43 56 H21Z" fill="#E9D2B4" />
      <path d="M19.5 40 H44.5 L43 56 H21Z" fill="#8B5E3C" stroke="none" />
      <path d="M17 14 H47 L43 56 H21Z" />
      <rect x="23" y="19" width="9" height="9" rx="2" fill="#F5FBFF" strokeWidth={1.6} transform="rotate(-10 27 23)" />
      <rect x="34" y="22" width="9" height="9" rx="2" fill="#F5FBFF" strokeWidth={1.6} transform="rotate(12 38 26)" />
      {face(32, 46, 0.8)}
    </g>
  ),
  ayranGlass: (
    <g>
      <path d="M20 17 H44 L41 56 H23Z" fill={P.white} />
      <circle cx="23" cy="15" r="4" fill={P.white} />
      <circle cx="30" cy="13" r="4.5" fill={P.white} />
      <circle cx="37" cy="13" r="4.5" fill={P.white} />
      <circle cx="43" cy="15" r="4" fill={P.white} />
      <path d="M41 12 Q46 6 51 9 Q47 14 41 12Z" fill={P.leaf} strokeWidth={1.6} />
      {face(32, 36)}
    </g>
  ),
  lemonade: (
    <g>
      <path d="M36 16 L44 4" stroke={P.green} strokeWidth={4} />
      <path d="M17 16 H47 L43 56 H21Z" fill="#FFF0A0" />
      <circle cx="46" cy="17" r="8" fill={P.yellow} />
      <path d="M46 10 V24 M39 17 H53" strokeWidth={1.4} />
      <path d="M20 22 Q26 18 30 22 Q25 26 20 22Z" fill={P.leaf} strokeWidth={1.6} />
      {face(32, 38)}
    </g>
  ),
  smoothie: (
    <g>
      <path d="M34 14 L42 3" stroke={P.yellow} strokeWidth={4} />
      <path d="M17 15 H47 L43 56 H21Z" fill={P.pink} />
      <path d="M17 15 Q32 9 47 15" fill={P.white} />
      <ellipse cx="22" cy="14" rx="6" ry="4" fill={P.butter} strokeWidth={1.8} />
      {face(32, 37)}
    </g>
  ),
  // --- Tatlılar ---
  cake: (
    <g>
      <path d="M8 34 L36 18 L56 28 L56 50 L8 52Z" fill="#C68B59" />
      <path d="M8 34 L36 18 L56 28 L28 40Z" fill={P.white} />
      <path d="M8 42 L28 48 L56 38" stroke={P.pink} strokeWidth={3} />
      <path d="M28 40 V52" strokeWidth={2} />
      <circle cx="38" cy="22" r="4" fill={P.tomato} />
      <path d="M38 18 q1 -5 5 -6" strokeWidth={1.8} />
      {face(17, 44, 0.75)}
    </g>
  ),
  helva: (
    <g>
      <path d="M13 36 Q15 16 32 16 Q49 16 51 36Z" fill="#E3B778" />
      <circle cx="24" cy="26" r="1.5" fill={P.cream} stroke="none" />
      <circle cx="33" cy="22" r="1.5" fill={P.cream} stroke="none" />
      <circle cx="40" cy="28" r="1.5" fill={P.cream} stroke="none" />
      <path d="M48 10 L40 24" strokeWidth={3} />
      <path d="M9 36 H55 Q53 54 32 56 Q11 54 9 36Z" fill={P.sky} />
      {face(32, 44)}
    </g>
  ),
  lokma: (
    <g>
      <path d="M5 44 Q5 55 32 55 Q59 55 59 44 Q59 35 32 35 Q5 35 5 44Z" fill={P.white} />
      <circle cx="20" cy="38" r="8" fill="#F2B84B" />
      <circle cx="44" cy="38" r="8" fill="#F2B84B" />
      <circle cx="32" cy="28" r="9" fill="#F5C462" />
      <circle cx="32" cy="44" r="9" fill="#F2B84B" />
      <path d="M27 24 q2 -3 5 -3 M15 35 q2 -2 4 -2" stroke={P.white} strokeWidth={2} />
      {face(32, 43, 0.75)}
    </g>
  ),
  // --- Hamur işleri & sarmalar ---
  manti: (
    <g>
      <path d="M5 42 Q5 55 32 55 Q59 55 59 42 Q59 31 32 31 Q5 31 5 42Z" fill={P.white} />
      <path d="M17 36 l5 -5 l5 5 l-5 5Z M30 34 l5 -5 l5 5 l-5 5Z M42 38 l5 -5 l5 5 l-5 5Z M23 45 l5 -5 l5 5 l-5 5Z M36 46 l5 -5 l5 5 l-5 5Z" fill={P.cream} strokeWidth={1.8} />
      <path d="M12 44 q8 4 14 0 q6 -4 14 1 q6 3 12 -1" stroke="#E36A5C" strokeWidth={2.4} />
      <path d="M24 26 l8 -8 l8 8 l-8 8Z" fill={P.cream} strokeWidth={1.8} />
      {face(32, 25, 0.55)}
    </g>
  ),
  lahmacun: (
    <g>
      <path d="M6 34 Q6 16 32 16 Q58 16 58 34 Q58 52 32 52 Q6 52 6 34Z" fill="#F2C27B" />
      <path d="M12 32 Q14 22 30 21 Q50 20 52 32 Q52 46 34 47 Q14 47 12 32Z" fill="#E36A5C" strokeWidth={1.8} />
      <circle cx="20" cy="30" r="1.6" fill={P.leaf} stroke="none" />
      <circle cx="44" cy="28" r="1.6" fill={P.leaf} stroke="none" />
      <circle cx="40" cy="42" r="1.6" fill={P.leaf} stroke="none" />
      <path d="M46 52 Q52 46 58 52Z" fill={P.yellow} />
      {face(32, 33, 0.85)}
    </g>
  ),
  sarma: (
    <g>
      <path d="M5 44 Q5 55 32 55 Q59 55 59 44 Q59 35 32 35 Q5 35 5 44Z" fill={P.white} />
      <rect x="10" y="32" width="22" height="11" rx="5.5" fill="#7FAF5B" />
      <rect x="32" y="32" width="22" height="11" rx="5.5" fill="#7FAF5B" />
      <rect x="20" y="22" width="24" height="12" rx="6" fill="#8CBF66" />
      <path d="M16 33 v9 M22 33 v9 M38 33 v9 M44 33 v9" strokeWidth={1.4} />
      <path d="M48 26 Q54 20 58 24 Q54 30 48 26Z" fill={P.yellow} strokeWidth={1.6} />
      {face(32, 27, 0.7)}
    </g>
  ),
  pide: (
    <g>
      <path d="M4 34 Q16 20 32 20 Q48 20 60 34 Q48 48 32 48 Q16 48 4 34Z" fill="#F0C987" />
      <path d="M14 34 Q22 27 32 27 Q42 27 50 34 Q42 41 32 41 Q22 41 14 34Z" fill="#C9553D" strokeWidth={1.8} />
      <circle cx="24" cy="33" r="1.5" fill={P.leaf} stroke="none" />
      <circle cx="40" cy="35" r="1.5" fill={P.leaf} stroke="none" />
      {face(32, 32, 0.75)}
    </g>
  ),
  // --- Yeni sebzeler ---
  redPepper: (
    <g>
      <path d="M17 27 Q14 50 29 55 Q32 57 35 55 Q50 50 47 27 Q41 20 32 25 Q23 20 17 27Z" fill={P.tomato} />
      <path d="M25 29 q-3 10 1 20" stroke={P.white} strokeWidth={2} opacity={0.7} />
      <path d="M32 25 q0 -8 6 -12" stroke={P.leaf} strokeWidth={3.5} />
      {face(33, 39)}
    </g>
  ),
  springOnion: (
    <g>
      <path d="M26 30 L22 6 M32 30 L32 4 M38 30 L44 7" stroke={P.leaf} strokeWidth={5} />
      <path d="M26 30 L22 6 M32 30 L32 4 M38 30 L44 7" strokeWidth={1.2} opacity={0.5} />
      <path d="M24 28 H40 V48 Q40 56 32 56 Q24 56 24 48Z" fill={P.white} />
      <path d="M28 56 l-2 4 M32 56 v4 M36 56 l2 4" strokeWidth={1.6} />
      {face(32, 42, 0.8)}
    </g>
  ),
  broccoli: (
    <g>
      <path d="M26 36 L24 56 H40 L38 36Z" fill="#B8E08C" />
      <circle cx="20" cy="28" r="9" fill="#5DB35F" />
      <circle cx="44" cy="28" r="9" fill="#5DB35F" />
      <circle cx="32" cy="18" r="10" fill="#6CC46F" />
      <circle cx="32" cy="31" r="10" fill="#6CC46F" />
      {face(32, 30, 0.85)}
    </g>
  ),
  cabbage: (
    <g>
      <circle cx="32" cy="34" r="22" fill="#C8E6A0" />
      <path d="M14 30 Q22 22 32 26 Q42 22 50 30" fill="none" strokeWidth={1.8} />
      <path d="M18 44 Q24 38 32 40 Q40 38 46 44" fill="none" strokeWidth={1.8} />
      <path d="M32 12 V20" strokeWidth={1.8} />
      {face(32, 33)}
    </g>
  ),
  peas: (
    <g>
      <path d="M8 40 Q14 22 34 18 Q52 15 56 24 Q50 40 30 46 Q14 50 8 40Z" fill={P.leaf} />
      <circle cx="20" cy="36" r="5.5" fill={P.green} />
      <circle cx="31" cy="31" r="5.5" fill={P.green} />
      <circle cx="42" cy="26" r="5.5" fill={P.green} />
      <path d="M56 24 q4 -4 3 -9" strokeWidth={2} />
      {face(31, 31, 0.45)}
    </g>
  ),
  corn: (
    <g>
      <path d="M14 46 Q8 30 22 18 L24 50Z" fill={P.leaf} />
      <path d="M50 46 Q56 30 42 18 L40 50Z" fill={P.leaf} />
      <path d="M22 14 Q32 4 42 14 L42 46 Q32 56 22 46Z" fill={P.yellow} />
      <path d="M27 18 v26 M32 14 v32 M37 18 v26" strokeWidth={1.2} opacity={0.6} />
      {face(32, 30, 0.85)}
    </g>
  ),
  // --- Yeşillikler ---
  lettuce: (
    <g>
      <path d="M10 40 Q6 24 18 18 Q22 8 32 10 Q42 8 46 18 Q58 24 54 40 Q50 54 32 54 Q14 54 10 40Z" fill="#A8DC9B" />
      <path d="M16 36 Q14 26 24 24 Q28 18 34 20 Q42 20 44 28 Q50 34 46 42" fill="#C9EBB4" strokeWidth={1.8} />
      {face(32, 38, 0.85)}
    </g>
  ),
  arugula: (
    <g>
      <path d="M32 57 V18" strokeWidth={2.6} />
      <path d="M32 22 Q20 16 18 8 Q28 8 32 16 M32 22 Q44 16 46 8 Q36 8 32 16" fill={P.leaf} />
      <path d="M32 36 Q16 34 12 24 Q24 22 32 30Z M32 36 Q48 34 52 24 Q40 22 32 30Z" fill={P.leaf} />
      <path d="M32 50 Q18 50 14 40 Q26 38 32 46Z M32 50 Q46 50 50 40 Q38 38 32 46Z" fill="#5DB35F" />
      {face(32, 27, 0.6)}
    </g>
  ),
  dill: (
    <g>
      <path d="M32 57 V30 M32 30 L20 14 M32 30 L44 14 M32 30 L32 10 M32 40 L22 30 M32 40 L42 30" stroke={P.leaf} strokeWidth={2.6} />
      <circle cx="20" cy="13" r="3.5" fill={P.butter} strokeWidth={1.4} />
      <circle cx="44" cy="13" r="3.5" fill={P.butter} strokeWidth={1.4} />
      <circle cx="32" cy="9" r="3.5" fill={P.butter} strokeWidth={1.4} />
      <ellipse cx="32" cy="48" rx="9" ry="7" fill={P.green} />
      {face(32, 46, 0.6)}
    </g>
  ),
  // --- Meyveler ---
  orange: (
    <g>
      <circle cx="32" cy="36" r="20" fill={P.orange} />
      <path d="M32 16 q2 -6 8 -8 q-1 6 -8 8Z" fill={P.leaf} />
      <circle cx="22" cy="28" r="1.2" fill="#E9933F" stroke="none" />
      <circle cx="44" cy="44" r="1.2" fill="#E9933F" stroke="none" />
      {face(32, 36)}
    </g>
  ),
  apple: (
    <g>
      <path d="M32 20 Q22 12 14 22 Q6 34 14 48 Q22 58 32 52 Q42 58 50 48 Q58 34 50 22 Q42 12 32 20Z" fill={P.tomato} />
      <path d="M32 20 q0 -8 4 -12" strokeWidth={2.6} />
      <path d="M34 14 Q42 6 48 10 Q42 16 34 14Z" fill={P.leaf} />
      <path d="M18 28 q2 -5 6 -6" stroke={P.white} strokeWidth={2.2} opacity={0.7} />
      {face(32, 36)}
    </g>
  ),
  strawberry: (
    <g>
      <path d="M14 24 Q32 16 50 24 Q50 44 32 56 Q14 44 14 24Z" fill={P.tomato} />
      <path d="M20 22 L26 14 L32 20 L38 14 L44 22 Q32 26 20 22Z" fill={P.leaf} />
      <circle cx="22" cy="32" r="1" fill={P.butter} stroke="none" />
      <circle cx="42" cy="32" r="1" fill={P.butter} stroke="none" />
      <circle cx="26" cy="46" r="1" fill={P.butter} stroke="none" />
      <circle cx="38" cy="46" r="1" fill={P.butter} stroke="none" />
      {face(32, 34, 0.9)}
    </g>
  ),
  pomegranate: (
    <g>
      <circle cx="32" cy="36" r="20" fill="#E0565B" />
      <path d="M26 16 L28 10 L32 14 L36 10 L38 16Z" fill="#E0565B" />
      <path d="M20 28 q2 -5 6 -6" stroke={P.white} strokeWidth={2.2} opacity={0.7} />
      {face(32, 37)}
    </g>
  ),
  avocado: (
    <g>
      <path d="M32 8 Q44 8 48 28 Q54 52 32 56 Q10 52 16 28 Q20 8 32 8Z" fill="#7FAF5B" />
      <path d="M32 14 Q41 14 43 30 Q46 48 32 50 Q18 48 21 30 Q23 14 32 14Z" fill="#E8F2B0" strokeWidth={1.8} />
      <circle cx="32" cy="38" r="8" fill="#B07B4F" />
      <circle cx="29.2" cy="37" r="1.3" fill={INK} stroke="none" />
      <circle cx="34.8" cy="37" r="1.3" fill={INK} stroke="none" />
      <path d="M30.5 39.5 Q32 41.3 33.5 39.5" strokeWidth={1.4} />
    </g>
  ),
  // --- Kiler & balık ---
  olive: (
    <g>
      <path d="M36 14 Q46 6 54 10" strokeWidth={2.2} />
      <path d="M44 12 Q52 2 58 6 Q52 14 44 12Z" fill={P.leaf} />
      <ellipse cx="22" cy="40" rx="11" ry="14" fill="#5B4A6B" transform="rotate(-15 22 40)" />
      <ellipse cx="42" cy="36" rx="11" ry="14" fill="#8AA556" transform="rotate(15 42 36)" />
      <path d="M38 28 q2 -3 5 -3" stroke={P.white} strokeWidth={2} opacity={0.7} />
      <circle cx="38.4" cy="37" r="1.4" fill={INK} stroke="none" />
      <circle cx="45.6" cy="37" r="1.4" fill={INK} stroke="none" />
      <path d="M40 39.6 Q42 41.6 44 39.6" strokeWidth={1.6} />
    </g>
  ),
  tuna: (
    <g>
      <ellipse cx="32" cy="22" rx="22" ry="7" fill={P.gray} />
      <path d="M10 22 V44 Q10 51 32 51 Q54 51 54 44 V22" fill={P.sky} />
      <ellipse cx="32" cy="22" rx="22" ry="7" fill={P.gray} />
      <path d="M22 36 Q30 28 40 34 L46 30 L46 42 L40 38 Q30 44 22 36Z" fill={P.white} strokeWidth={1.8} />
      <circle cx="26" cy="35" r="1.2" fill={INK} stroke="none" />
    </g>
  ),
  // --- Yemekler: salatalar ---
  greenSalad: (
    <g>
      <path d="M10 32 Q14 18 24 22 Q28 12 36 18 Q46 14 50 26 Q56 28 54 32Z" fill={P.leaf} />
      <circle cx="24" cy="27" r="5" fill={P.tomato} />
      <circle cx="40" cy="26" r="4" fill={P.tomato} />
      <path d="M30 22 l6 6" stroke={P.white} strokeWidth={3} />
      <path d="M7 33 H57 Q55 54 32 56 Q9 54 7 33Z" fill={P.white} />
      {face(32, 44)}
    </g>
  ),
  fruitSalad: (
    <g>
      <circle cx="22" cy="26" r="7" fill={P.tomato} />
      <path d="M30 20 Q34 12 40 16 Q40 26 30 28Z" fill={P.yellow} />
      <circle cx="44" cy="28" r="6" fill={P.orange} />
      <circle cx="33" cy="30" r="4" fill="#E0565B" />
      <path d="M7 33 H57 Q55 54 32 56 Q9 54 7 33Z" fill={P.lilac} />
      {face(32, 44)}
    </g>
  ),
  // --- Soslar & sirkeler ---
  narEksisi: glassBottle('#7A1F2B', '#2B2118', '#FFD9DC'),
  soySauce: glassBottle('#3B2418', '#E04B3C'),
  vinegar: glassBottle('#F2D8A0', '#8AA556'),
  balsamic: glassBottle('#2E1A1F', '#B9A36A', '#F3E1C7'),
  hotSauce: glassBottle('#E0453A', '#2E7D46', '#FFF2C2'),
  ketchup: squeeze('#E0453A', '#F2F2F2'),
  mayo: squeeze('#FFF6DF', '#6CA0DC', '#DFF0FF'),
  mustard: squeeze('#F2C230', '#E0453A'),
  tahini: jar('#E8C99B', '#8B5E3C'),
  pekmez: jar('#5B2E1F', '#C98B5E', '#F3E1C7'),
  pepperPaste: jar('#B8322A', '#E6DED5'),
  sumac: jar('#9E2B3A', '#E6DED5', '#FFE1E8'),
  // --- Yemekler (devam) ---
  pan: (
    <g>
      <path d="M45 30 L59 21" strokeWidth={6} />
      <circle cx="28" cy="36" r="19" fill={P.gray} />
      <circle cx="28" cy="36" r="14.5" fill="#D2C7BB" strokeWidth={1.6} />
      <path d="M16 36 Q14 27 23 25 Q32 21 37 29 Q42 38 33 45 Q21 48 16 36Z" fill={P.white} />
      <circle cx="27" cy="35" r="6.5" fill={P.yellow} />
      <circle cx="35" cy="42" r="2" fill={P.tomato} stroke="none" />
      <circle cx="19" cy="42" r="2" fill={P.green} stroke="none" />
      {face(27, 34, 0.6)}
    </g>
  ),
  soup: (
    <g>
      {steam}
      <path d="M7 31 H57 Q55 54 32 56 Q9 54 7 31Z" fill={P.orange} />
      <path d="M8 31 Q32 38 56 31 Q32 25 8 31Z" fill="#F4845F" />
      <path d="M40 30 Q44 24 49 27 Q45 31 40 30Z" fill={P.leaf} strokeWidth={1.6} />
      {face(32, 44)}
    </g>
  ),
  pastaPlate: (
    <g>
      <path d="M5 40 Q5 53 32 53 Q59 53 59 40 Q59 30 32 30 Q5 30 5 40Z" fill={P.white} />
      <path d="M13 39 Q15 21 32 21 Q49 21 51 39 Q32 45 13 39Z" fill={P.butter} />
      <path d="M19 35 q4 -6 8 0 q4 6 8 0 q4 -6 8 0" strokeWidth={1.8} />
      <path d="M22 28 q4 -4 8 0 q4 4 8 0" strokeWidth={1.8} />
      <path d="M25 24 Q32 18 40 24 Q34 28 25 24Z" fill={P.tomato} strokeWidth={1.8} />
    </g>
  ),
  pot: (
    <g>
      {steam}
      <path d="M12 30 H6 M52 30 H58" strokeWidth={3} />
      <path d="M12 26 H52 V48 Q52 55 45 55 H19 Q12 55 12 48Z" fill={P.red} />
      <path d="M9 26 Q32 15 55 26Z" fill={P.gray} />
      <circle cx="32" cy="18" r="2.8" fill={P.gray} />
      {face(32, 39)}
    </g>
  ),
  kofte: (
    <g>
      <path d="M5 42 Q5 54 32 54 Q59 54 59 42 Q59 32 32 32 Q5 32 5 42Z" fill={P.white} />
      <path d="M12 38 Q18 28 28 34 Q22 42 12 38Z" fill={P.leaf} strokeWidth={1.8} />
      <ellipse cx="25" cy="40" rx="9" ry="5.5" fill={P.kofte} />
      <ellipse cx="40" cy="37" rx="9" ry="5.5" fill={P.kofte} />
      <ellipse cx="35" cy="46" rx="9" ry="5.5" fill={P.kofte} />
      {face(35, 45, 0.6)}
    </g>
  ),
  saladBowl: (
    <g>
      <path d="M8 32 Q32 26 56 32" />
      <circle cx="23" cy="29" r="6" fill={P.green} />
      <circle cx="23" cy="29" r="3" fill="#E6F6D8" strokeWidth={1.4} />
      <circle cx="38" cy="27" r="6" fill={P.green} />
      <circle cx="38" cy="27" r="3" fill="#E6F6D8" strokeWidth={1.4} />
      <path d="M44 28 Q48 21 53 24 Q49 29 44 28Z" fill={P.leaf} strokeWidth={1.6} />
      <path d="M7 33 H57 Q55 54 32 56 Q9 54 7 33Z" fill={P.sky} />
      {face(32, 44)}
    </g>
  ),
  // --- Arayüz ---
  chefHat: (
    <g>
      <path d="M18 35 Q7 31 11 20 Q15 11 24 15 Q26 5 34 7 Q43 5 45 15 Q55 13 55 24 Q55 33 46 35Z" fill={P.white} />
      <path d="M18 35 H46 V48 Q46 51 43 51 H21 Q18 51 18 48Z" fill={P.white} />
      <path d="M25 24 v8 M32 22 v10 M39 24 v8" strokeWidth={1.6} />
      {face(32, 41, 0.85)}
    </g>
  ),
  basket: (
    <g>
      <path d="M18 30 Q32 6 46 30" strokeWidth={3} />
      <path d="M38 30 Q36 18 44 14 Q47 23 38 30Z" fill={P.leaf} />
      <path d="M22 30 Q20 20 27 17 Q30 25 22 30Z" fill={P.carrot} />
      <path d="M8 30 H56 L49 55 H15Z" fill={P.potato} />
      <path d="M13 38 H51 M15 46 H49" strokeWidth={1.8} />
      {face(32, 40, 0.9)}
    </g>
  ),
  heart: (
    <g>
      <path d="M32 54 Q8 40 9 24 Q11 12 22 12 Q29 12 32 20 Q35 12 42 12 Q53 12 55 24 Q56 40 32 54Z" fill={P.red} />
      <path d="M17 22 q2 -5 7 -5" stroke={P.white} strokeWidth={2.4} opacity={0.8} />
      {face(32, 30)}
    </g>
  ),
  sparkle: (
    <g>
      <path d="M32 8 Q35 27 56 32 Q35 37 32 56 Q29 37 8 32 Q29 27 32 8Z" fill={P.yellow} />
      {face(32, 30, 0.8)}
    </g>
  ),
};

export type DoodleName = keyof typeof ICONS;
export const DOODLE_NAMES = Object.keys(ICONS);

interface Props {
  name: string;
  size?: number;
  className?: string;
  /** Verilirse ekran okuyucuya okunur; verilmezse dekoratif sayılır. */
  title?: string;
}

export const Doodle = memo(function Doodle({ name, size = 48, className = '', title }: Props) {
  const fid = `wob${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const icon = ICONS[name] ?? ICONS.basket;
  return (
    <svg
      viewBox="0 0 64 64"
      width={size}
      height={size}
      className={`doodle ${className}`}
      role={title ? 'img' : undefined}
      aria-hidden={title ? undefined : true}
      fill="none"
      stroke={INK}
      strokeWidth={2.4}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {title && <title>{title}</title>}
      <defs>
        {/* Çizgilere hafif titreme vererek el çizimi hissi */}
        <filter id={fid} x="-10%" y="-10%" width="120%" height="120%">
          <feTurbulence type="fractalNoise" baseFrequency="0.04" numOctaves={2} seed={7} />
          <feDisplacementMap in="SourceGraphic" scale={1.4} />
        </filter>
      </defs>
      <g filter={`url(#${fid})`}>{icon}</g>
    </svg>
  );
});

/**
 * Film gf07 (book gebf): the last six scenes as sets for the shared dive kit (press, harmless, six, berry-index, doors,
 * coda). The template and its quotation are quine.construction and quine.precede; the labellings are gf07-cinema.labellings;
 * Berry's count is gf07-cinema.phraseBound.
 */
import { set, lab, win, ease, floor, strike, proof, inksFor, txt, plate, litAt, GROUND, loom, weft, tint3, bench, stick, press, sheet, regress, wall, tagLine, tag, RAIL_Y, lamp, PRESS_BED } from './gf07-kit.js';
import { LF } from './gf07-sets.js';
import * as V from './gf07-values.js';

const range = (n) => Array.from({ length: n }, (_, i) => i);
const hash = (j, s) => { const v = Math.sin(j * 12.9898 + s * 78.233) * 43758.5453; return v - Math.floor(v); };
const finishedLoom = (id, F = LF) => [
  ...loom(`${id}f`, F),
  ...weft(`${id}w`, F, [...V.COLOUR_ROWS.flatMap((r, i) => r.map((v, j) => [i, j, v])), ...V.COLOUR.row.map((v, j) => [4, j, v])], tint3),
];

// ================================================ press ==================================================================
const BENCH_Y = GROUND + 0.9; const STICK_X = -3.6; const PRESS_X = 0.4; const SHEET = [3.9, -0.25, 0.1];
const PRINT = [`"${V.TEMPLATE_LINES[0]}`, `${V.TEMPLATE_LINES[1]}"`, V.TEMPLATE_LINES[0], V.TEMPLATE_LINES[1]];
/** The freshly printed sheet lying back on the press bed, tilted toward the viewer so its lines read. */
const TILT = 0.97; const UP = [0, Math.cos(TILT), -Math.sin(TILT)]; const NRM = [0, Math.sin(TILT), Math.cos(TILT)];
const onSheet = (c, u, n) => [c[0], c[1] + UP[1] * u + NRM[1] * n, c[2] + UP[2] * u + NRM[2] * n];
function bedSheet() {
  const c = [PRESS_X, PRESS_BED + 0.012 + UP[1] * 0.26, 0.28 + UP[2] * 0.26];
  return [
    { id: 'psp-paper', kind: 'slab', material: 'stone', channel: 1, tint: '#5e5444', pos: c, size: [1.75, 0.52, 0.024], rot: [-TILT, 0, 0], g: 30, from: 2 },
    ...PRINT.map((t, i) => ({ ...txt(`psp-pl${i}`, t, onSheet([PRESS_X - 0.8, c[1], c[2]], (1.5 - i) * 0.11, 0.13), { h: 0.085, align: 'left', ink: i < 2 ? 'chalk' : 'gold', from: 2 }), rot: [-TILT, 0, 0] })),
  ];
}
const pressSet = set('ps', (l) => {
  const down = ease((l - 8.8) / 1.2) * (1 - ease((l - 11.2) / 1.0));
  return [
    floor('ps-floor'),
    ...bench('psb', STICK_X - 1.8, STICK_X + 1.8, BENCH_Y),
    ...stick('pss', STICK_X, BENCH_Y, 0.05, V.TEMPLATE_LINES, { froms: [0, 0] }),
    ...press('psp', PRESS_X, -0.1, down),
    ...(l >= 11.2 ? bedSheet() : []),
    ...sheet('psh', SHEET, PRINT, { from: 1, froms: [1, 1, 1, 1], inks: PRINT.map((_, i) => (i < 2 ? 'chalk' : 'gold')) }),
    ...plate('ps-q', 0.4, ['Q(E) = "E" E', `describes itself: ${V.SELF ? 'yes' : 'no'}`], { z: 0.95, h: 0.14, from: 2, inks: ['chalk', 'gold'] }),
  ];
}, (l, end) => [
  lab('shown', 'the template, set once as type', [STICK_X, BENCH_Y + 1.25, 0.3], { tone: 'light', size: 'xs', alpha: win(l, 4.8, 5.4, 8.2, 8.6) }),
  lab('quoted', 'its quotation first, then itself', [SHEET[0], SHEET[1] + 0.95, 0.4], { tone: 'gold', size: 'xs', alpha: win(l, 10.4, 11.0, 16.6, 17.0) }),
  lab('liar', 'it calls itself false', [SHEET[0], SHEET[1] + 0.95, 0.4], { tone: 'ember', size: 'xs', alpha: end(17.2) }),
]);

// ================================================ harmless ===============================================================
const ROWS = [
  'sentence        words   value  fits',
  `"…five words"   ${V.FIVE.words}       ${V.FIVE.true ? 'true ' : 'false'}  ${V.LABELLINGS.five}`,
  `"…six words"    ${V.SIX.words}       ${V.SIX.true ? 'true ' : 'false'}  ${V.LABELLINGS.six}`,
  `"…is true"      –       either ${V.LABELLINGS.teller}`,
  `"…is false"     –       none   ${V.LABELLINGS.liar}`,
  'v ↦ fact: 1   v ↦ v: 2   v ↦ ¬v: 0',
];
const harmless = set('hm', (l) => [
  floor('hm-floor'),
  ...wall('hmw', [-1.2, 1.05, -0.4], ROWS, { h: 0.16, froms: [0, 0, 1, 2, 2, 3], inks: inksFor(l, [0.4, 4.4, 8.6, 12.8], [1, 2, 3, 5]).map((k, i) => (i === 4 && l >= 8.6 && l < 12.8 ? 'gold' : k)) }),
  ...regress('hmr', [4.2, -0.35, 0.2], { from: 3 }),
  l >= 16.6 ? txt('hm-rg', 'regress: what quotation avoids', [4.2, 0.75, 0.3], { h: 0.13, ink: 'rust', from: 3 }) : null,
], (l, end) => [
  lab('one', 'a fact decides it: one value fits', [-1.2, 1.5, 0.3], { tone: 'gold', size: 'xs', alpha: win(l, 1.0, 1.6, 8.2, 8.6) }),
]);

// ================================================ six ====================================================================
const SIX_ROWS = [
  'result   flip            outcome',
  'Cantor   negation        theorem',
  'Russell  negation        paradox',
  'liar     negation        paradox',
  'halting  loop if halts   limit: gf16',
  'Gödel    unprovable      limit*: gf20',
  'Kleene   none            built: gf17',
  '* if the system is consistent',
];
const sixSet = set('sx', (l) => [
  floor('sx-floor'),
  ...finishedLoom('sxl', { ...LF, x: -3.8, cellAt: (r, j) => { const p = LF.cellAt(r, j); return [p[0] - 1.6, p[1], p[2]]; } }),
  ...wall('sxw', [1.6, 1.15, -0.4], SIX_ROWS, { h: 0.16, froms: [0, 0, 0, 0, 1, 2, 3, 2], inks: inksFor(l, [0.4, 4.4, 8.6, 12.8], [1, 4, 5, 6, 5]).map((k, i) => (i <= 3 && l < 4.4 ? 'gold' : i === 0 ? 'chalk' : k)) }),
], (l, end) => [
  lab('stated', 'stated here, proved there', [1.6, 1.6, 0.3], { tone: 'gold', size: 'xs', alpha: end(16.8) }),
]);

// ================================================ berry-index ============================================================
const TAGS = ['twelve', 'a dozen', 'ten squared', 'two to the 64', 'the least prime', 'the smallest number not…'];
const TX = [-4.6, -3.2, -1.8, -0.4, 1.0, 2.5];
const berry = set('bi', (l) => {
  const burn = ease((l - 8.6) / 1.4);
  return [
    floor('bi-floor'),
    ...tagLine('bil', -5.3, 3.85, -0.2),
    ...TAGS.flatMap((w, i) => tag(`bit${i}`, [TX[i], RAIL_Y - 0.7 - (i % 2) * 0.45, -0.2], w, { h: i === 5 ? 0.13 : 0.15 })),
    burn > 0 ? { id: 'bi-fire', kind: 'cloud', material: 'fire', body: false, g: 420, from: 1, points: (j) => { const u = hash(j, 1); return [TX[5] + (hash(j, 2) - 0.5) * 1.6 * (1 - u * 0.6), RAIL_Y - 1.15 - 0.2 + u * 0.75 * burn, -0.2 + (hash(j, 3) - 0.5) * 0.2]; } } : null,
    ...plate('bi-pl', 3.9, ['phrases under 60 chars:', `a count of ${V.BERRY_DIGITS} digits`, `Berry's phrase: ${V.BERRY_LEN} chars`], { z: 0.7, h: 0.13, from: 1, inks: ['chalk', 'chalk', 'gold'] }),
  ];
}, (l, end) => [
  lab('one', 'each tag names one number', [-2.0, RAIL_Y + 0.35, 0.3], { tone: 'light', size: 'xs', alpha: win(l, 0.8, 1.4, 8.0, 8.4) }),
]);

// ================================================ doors ==================================================================
const D1 = ['Lawvere: g onto A → Yᴬ', '  ⟹ every t has a fixed point', 'dive 1: the valve'];
const D2 = ['liar: no consistent value', '"heterological": both fail', 'Berry, Richard', 'dive 2: the lantern ring'];
const doors = set('dr', (l) => {
  const a = lamp('drl', [5.0, 0, 0.6], true); const b = lamp('drm', [5.6, 0, 0.3], false);
  return [
    floor('dr-floor'),
    ...proof('dr-p1', [-2.6, -0.3, -0.2], D1, { h: 0.16, inks: inksFor(l, [0.4, 3.0], [0, 0, -1]).map((k, i) => (i === 1 && l < 3.0 ? 'gold' : k)) }),
    ...proof('dr-p2', [2.4, -0.3, -0.2], D2, { h: 0.16, inks: inksFor(l, [3.0, 5.6, 8.2, 13.4], [0, 1, 2, 3]) }),
    { id: 'drv-wheel', kind: 'ring', material: 'brass', channel: 1, pos: [-5.0, GROUND + 0.75, 0.4], radius: 0.32, thick: 0.05, g: 40 },
    { id: 'drv-stem', kind: 'bar', material: 'brass', channel: 1, a: [-5.0, GROUND, 0.4], b: [-5.0, GROUND + 0.43, 0.4], thick: 0.05, g: 16 },
    ...a.pieces, ...b.pieces,
  ];
}, (l, end) => [
  lab('valve', 'a brass valve', [-5.0, GROUND + 1.3, 0.5], { tone: 'light', size: 'xs', alpha: end(0.8) }),
]);

// ================================================ coda ===================================================================
const NEXT = ['next: gf08, predicate logic', 'GEB  cinema.html#ep16 loops', '     cinema.html#ep13', '     cinema.html#ep11 bloop', '     cinema.html#ep15'];
const coda = set('cd', (l) => [
  floor('cd-floor'),
  ...finishedLoom('cdl'),
  ...proof('cd-pf', [2.6, -0.3, -0.2], NEXT, { h: 0.16, from: 1, inks: ['gold', 'chalk', 'chalk', 'chalk', 'chalk'] }),
], (l, end) => [
  lab('fg', 'Figure and Ground', [LF.x, LF.top + 0.6, 0.3], { tone: 'light', size: 'xs', alpha: win(l, 0.6, 1.2, 8.2, 8.6) }),
]);

export const SETS2 = { press: pressSet, harmless, six: sixSet, 'berry-index': berry, doors, coda };

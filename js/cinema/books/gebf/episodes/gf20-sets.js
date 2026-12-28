/**
 * Film gf20 (book gebf): its scenes as sets for the shared dive kit. Every code, count and verdict is computed (./gf20-values.js):
 * the toy diagonal by diag.js toyDiagonal and gf20-cinema.insert, the halves by gf20-cinema.halves and diag.godelWorlds, the ladder
 * by diag.ladder and incompleteness-cinema.systemName.
 */
import { set, lab, win, floor, txt, GROUND, kerb, plaque, clamp01, ease, range, lerp, backWall, camera, beam, slotBoard, print, FB, FACE, scales, plinth, weight, carry, inPan, BAL, ladder, LAD, gap, gapRung, wallWord, RUNG_F, ladderAt, table, TAB, track, runner, lamp, LAN, RUST } from './gf20-kit.js';
import { shotAt, slate } from './gf18-sets.js';
import { T6, T7 } from './gf20-play.js';
import * as V from './gf20-values.js';

const SLOT = FB.slot;
/** The darkroom: wall with its safelight, the camera and the light running to the slot. */
export const room = (id, l, o = {}) => [
  floor(`${id}-floor`),
  ...backWall(`${id}w`, { safelight: true }),
  ...camera(`${id}c`),
  ...(o.light === false || (o.light ?? 1) <= 0.02 ? [] : [beam(`${id}-beam`, [SLOT.x, SLOT.y, FACE], { alpha: (o.light ?? 1) * (0.55 + 0.45 * Math.sin(l * 1.3) ** 2) })]),
];
const flyIn = (l, t0) => clamp01((l - t0) / 1.5);

// ================================================ photo ================================================================
const PHOTO_LINES = ['Gödel 1931: one instance', 'Carnap 1934: in general', 'Kleene: index ↔ code', '  s(x, x) ↔ diag(x)'];
const photo = set('ph', (l) => [
  ...room('ph', l, { light: l < 16.4 ? 1 : 1 - clamp01((l - 18.4) / 1.0) }),
  ...slotBoard('phb', 'G ↔ ψ(', ')'),
  ...print('php', l < 16.4 ? 0 : flyIn(l, 16.9), ['⌜G⌝'], { h: 0.26 }),
  ...slate('ph', PHOTO_LINES, l, [2, 2, 3, 3], [2, 2, 3, 3]),
], (l) => [
  lab('brk', 'G is not its own code: ↔, not =', [FB.x, FB.y + FB.h / 2 + 0.35, 0.2], { tone: 'ember', size: 'xs', alpha: win(l, 20.9, 21.5) }),
]);

// ================================================ lemma ================================================================
const LEMMA_LINES = ['1. θ(x) := ∃y (Diag(x,y) ∧ ψ(y))', '2. m := ⌜θ⌝,  G := θ(m̄)', '3. diag(m) = ⌜G⌝', '4. T ⊢ ∀y (Diag(m̄,y) ↔ y = ⌜G⌝)', '5. T ⊢ G ↔ ∃y (y = ⌜G⌝ ∧ ψ(y))', '6. T ⊢ G ↔ ψ(⌜G⌝)  ∎'];
const lemma = set('lm', (l) => [
  ...room('lm', l, { light: 1 - clamp01((l - 6.4) / 1.0) }),
  ...slotBoard('lmb', 'G := θ(', ')'),
  ...print('lmp', flyIn(l, 4.9), ['m̄'], { h: 0.26 }),
  ...slate('lm', LEMMA_LINES, l, [1, 1, 2, 3, 4, 4], [0, 1, 2, 3, 4, 4]),
]);

// ================================================ print ================================================================
const M2 = [V.M_STR.slice(0, 21), V.M_STR.slice(21)];
const NEXT = (V.M + 1n).toString(); const N2 = [NEXT.slice(0, 21), NEXT.slice(21)];
/** What the print carries at each caption of `print`: nothing yet, m, or (the slip) m + 1. */
export const printAt = (l) => { const k = shotAt(l, T7); return k < 3 ? null : k === 5 ? N2 : M2; };
const PLX = FB.x; const PLY = GROUND + 2.72;
const printSet = set('pr', (l) => {
  const k = shotAt(l, T7); const lines = printAt(l);
  return [
    ...room('pr', l, { light: k === 3 ? 1 - clamp01((l - 14.4) / 1.0) : 0 }),
    ...slotBoard('prb', '~Prov(diag(', '))'),
    ...(lines ? print('prp', k === 3 ? flyIn(l, 12.9) : 1, lines, { h: 0.11, inks: k === 5 ? ['gold', 'rust'] : ['gold', 'gold'] }) : [txt('prx', 'x', [SLOT.x, SLOT.y - 0.13, FACE + 0.08], { h: 0.26, ink: 'gold' })]),
    ...(k === 2 ? plaque('prm', PLX, M2, { z: -0.6, y: PLY, h: 0.13, inks: ['gold', 'gold'], float: 'a plaque hung on the wall' }) : []),
    ...(k === 4 ? plaque('prq', PLX, [`⌜G⌝ ${V.CODE_G_DIGITS} digits, diag(m) ${V.DIAG_M_DIGITS}`, `equal: ${V.EQUAL}`], { z: -0.6, y: PLY, h: 0.13, inks: ['chalk', 'gold'], float: 'a plaque hung on the wall' }) : []),
    ...(k === 5 ? plaque('prn', PLX, [`m + 1: diag = code ${V.WRONG_NEXT.check}`, `~Prov(5) fixed: ${V.PLAIN.fixed}`], { z: -0.6, y: PLY, h: 0.13, inks: ['rust', 'rust'], float: 'a plaque hung on the wall' }) : []),
    ...(k === 6 ? plaque('prc', PLX, [`codons: a=a is ${V.CODON_AA}`, `numeral: ${V.CODON_NUMERAL} symbols`], { z: -0.6, y: PLY, h: 0.13, inks: ['chalk', 'gold'], float: 'a plaque hung on the wall' }) : []),
  ];
}, (l) => [
  lab('glen', `G: ${V.G_LEN} characters`, [FB.x, FB.y + FB.h / 2 + 0.3, 0.2], { tone: 'gold', size: 'xs', alpha: win(l, 13.0, 13.6, 16.0, 16.4) }),
]);

// ================================================ the balance ==========================================================
const TILT = 0.16;
/** Where G is, what the second (rust) weight does, and the beam's tilt, at local time l of each balance scene. */
export function balanceAt(scene, l) {
  const k = shotAt(l); const home = [BAL.plinth[0], BAL.plinth[1] + 0.05, BAL.plinth[2]];
  if (scene === 'godel') {
    const u = k >= 2 && k <= 4 ? clamp01((l - 8.9) / 1.5) : k === 5 ? 1 - clamp01((l - 20.9) / 1.5) : 0;
    const both = k >= 3 && k <= 4 ? clamp01((l - 12.9) / 1.0) : k === 5 ? 1 - clamp01((l - 20.9) / 1.0) : 0;
    return { side: -1, u, both, tilt: TILT * ease(u >= 1 ? 1 : 0) * (1 - ease(both)), home };
  }
  if (scene === 'balance') {
    const u = k >= 3 && k <= 4 ? clamp01((l - 12.9) / 1.5) : 0;
    return { side: 1, u, both: 0, tilt: -TILT * ease(u >= 1 ? 1 : 0), home };
  }
  return { side: -1, u: 0, both: 0, tilt: 0, home };
}
/** The balance with G (on the plinth, in the air, or on a pan) and, in `godel`, the rust weight on the other pan. */
function weighing(id, scene, l) {
  const b = balanceAt(scene, l); const sc = scales(`${id}s`, b.tilt);
  const pan = inPan(b.side < 0 ? sc.at.left : sc.at.right); const other = inPan(b.side < 0 ? sc.at.right : sc.at.left);
  const gAt = b.u >= 1 ? pan : carry(b.home, pan, b.u); const moving = b.u > 0 && b.u < 1;
  return { b, gAt, pieces: [
    floor(`${id}-floor`),
    ...backWall(`${id}w`, { tint: '#34302c' }),
    ...sc.pieces,
    plinth(`${id}p`),
    weight(`${id}g`, gAt, moving ? { floatWhy: 'the weight carried from the plinth to a pan' } : {}),
    ...(b.both > 0.02 ? [weight(`${id}n`, other, { tint: RUST, alpha: b.both })] : []),
  ] };
}
const gTag = (gAt, alpha = 1) => lab('g', 'G', [gAt[0] + 0.32, gAt[1] + 0.3, 0.25], { tone: 'gold', size: 'xs', alpha });
/** Labels of the balance appear once the opening has settled (1.4 s with a stagger of 0.3). */
const SOLID = (l) => win(l, 2.0, 2.6);
/** The pans' names, above the beam's ends. */
const panTags = (l) => [lab('pl', 'T ⊢ G', [BAL.pivot[0] - BAL.arm, BAL.pivot[1] + 0.45, 0], { tone: 'light', size: 'xs', alpha: SOLID(l) }), lab('pr', 'T ⊢ ¬G', [BAL.pivot[0] + BAL.arm, BAL.pivot[1] + 0.45, 0], { tone: 'light', size: 'xs', alpha: SOLID(l) })];

const GODEL_LINES = ['G ↔ ¬Prov(⌜G⌝)', '1. suppose T ⊢ G', '2. n codes it: T ⊢ Prf(n̄, ⌜G⌝)', '3. so T ⊢ Prov(⌜G⌝)', '4. from G: T ⊢ ¬Prov(⌜G⌝)', '5. T inconsistent  ∎'];
const godel = set('gd', (l) => {
  const w = weighing('gd', 'godel', l); const k = shotAt(l);
  return [
    ...w.pieces,
    ...(k === 4 ? plaque('gdx', BAL.pivot[0], ['both pans loaded:', 'T inconsistent'], { z: 0.75, y: GROUND + 0.55, h: 0.15, inks: ['chalk', 'rust'], float: 'a plaque on its stand' }) : []),
    ...slate('gd', GODEL_LINES, l, [2, 2, 2, 3, 3, 3], [0, 2, 2, 3, 3, 3]),
  ];
}, (l) => { const w = weighing('gd', 'godel', l); const b = w.b; return [
  gTag(w.gAt, SOLID(l)), ...panTags(l),
  lab('np', '¬Prov(⌜G⌝)', [BAL.pivot[0] + BAL.arm + 0.45, GROUND + 1.6, 0.3], { tone: 'ember', size: 'xs', alpha: b.both }),
]; });

const OMEGA_LINES = ['omega-consistent: never T ⊢ ∃x φ(x)', '  with T ⊢ ¬φ(n̄) for each n', '1. no proof of G:', '   T ⊢ ¬Prf(n̄, ⌜G⌝), each n', '2. T ⊢ ¬G gives T ⊢ ∃x Prf(x, ⌜G⌝)', '3. omega-inconsistent  ∎'];
export const REFS = 8; const REF_X = (i) => -4.5 + i * 0.44; const REF_Z = 0.72;
const omega = set('om', (l) => {
  const w = weighing('om', 'balance', l); const k = shotAt(l); const shown = k >= 2 ? range(REFS).filter((i) => l >= 8.9 + 0.25 * i).length : 0;
  return [
    ...w.pieces,
    ...(k >= 2 ? [
      { id: 'omr-shelf', kind: 'slab', material: 'stone', channel: 1, tint: '#4a4540', pos: [-2.95, GROUND + 0.45, REF_Z], size: [3.75, 0.9, 0.3], g: 50 },
      ...(shown ? [{ id: 'omr-balls', kind: 'spheres', material: 'stone', channel: 2, tint: '#7a808c', points: range(shown).map((i) => [REF_X(i), GROUND + 0.9 + 0.05 + 0.08, REF_Z]), radius: 0.08, g: 20 * shown }] : []),
      ...range(shown).map((i) => txt(`omr-n${i}`, `${i}̄`, [REF_X(i), GROUND + 0.55, REF_Z + 0.15 + 0.05 + 0.06], { h: 0.17 })),
    ] : []),
    ...slate('om', OMEGA_LINES, l, [1, 1, 2, 2, 3, 3], [1, 1, 2, 2, 3, 3]),
  ];
}, (l) => { const w = weighing('om', 'balance', l); return [
  gTag(w.gAt, SOLID(l)), ...panTags(l),
  lab('refs', 'T ⊢ ¬Prf(n̄, ⌜G⌝) for each n', [-2.95, GROUND + 1.35, 0.9], { tone: 'light', size: 'xs', alpha: win(l, 9.0, 9.6) }),
  lab('brk', 'this pan needs ω-consistency or Σ1-soundness', [BAL.pivot[0] + 0.3, BAL.pivot[1] + 1.0, 0.3], { tone: 'ember', size: 'xs', alpha: win(l, 20.9, 21.5) }),
]; });

const TRUTH_LINES = ['1. Q ⊢ G ↔ ¬Prov(⌜G⌝)', '   and Q is true of the numbers', '2. G true ⇔ no number codes', '   a T-proof of G', '3. T consistent: none does  ∎', `cases: ${V.WORLDS.length} of ${V.WORLD_COUNT} fit`];
const truth = set('tr', (l) => {
  const w = weighing('tr', 'truth', l); const k = shotAt(l);
  return [
    ...w.pieces,
    { id: 'tr-glow', kind: 'cloud', material: 'light', body: false, g: 200, points: (j, n) => { const u = (j + 0.5) / n; const a = u * 53.1; const r = 0.3 + 0.06 * Math.sin(u * 211); return [w.gAt[0] + r * Math.cos(a), w.gAt[1] + 0.2 + 0.25 * Math.sin(u * 17), w.gAt[2] + r * Math.sin(a)]; } },
    ...(k === 4 ? plaque('trc', BAL.plinth[0] - 0.1, ['PA + Con(PA) ⊢ G'], { z: 0.35, y: GROUND + 1.75, h: 0.16, ink: 'gold', float: 'a plaque on its stand' }) : []),
    ...slate('tr', TRUTH_LINES, l, [1, 1, 2, 2, 3, 4], [1, 1, 2, 2, 3, 4], 5),
  ];
}, (l) => { const w = weighing('tr', 'truth', l); return [...panTags(l), lab('g', 'G: true in ℕ', [w.gAt[0] + 0.35, w.gAt[1] + 0.75, 0.25], { tone: 'gold', size: 'xs', alpha: SOLID(l) })]; });

// ================================================ ladder ===============================================================
/** Rungs at local time l: 4 for TNT, then G, then G′ and G″, then all of them at once (the ω-ladder). */
export function rungsAt(l) {
  const k = shotAt(l);
  if (k === 0) return l < 1.6 ? 4 : 5;
  if (k === 1) return 5;
  if (k === 2) return l < 9.2 ? 5 : l < 10.4 ? 6 : 7;
  return 10;
}
const ladderSet = set('ld', (l) => {
  const n = rungsAt(l); const k = shotAt(l);
  const names = [[3, V.SYSTEMS[0]], [4, V.SYSTEMS[1]], [5, V.SYSTEMS[2]], [6, V.SYSTEMS[3]]].filter(([i]) => i < n);
  return [
    floor('ld-floor'),
    ...ladder('ldl', n, 4),
    gap('ldg', n),
    gapRung('ldg', n),
    ...(k < 3 ? names.map(([i, t]) => wallWord(`ld-w${i}`, i, t, { ink: i === n - 1 ? 'gold' : 'chalk' })) : [wallWord('ld-w3', 3, V.SYSTEMS[0]), wallWord('ld-wo', 6, 'all rungs: one theory', { ink: 'gold' })]),
  ];
}, (l) => { const n = rungsAt(l); const p = ladderAt(RUNG_F[Math.min(n, RUNG_F.length - 1)], -1); return [
  lab('gap', 'its own gap', [p[0] + 2 * LAD.half + 0.75, p[1] + 0.05, p[2] + 0.2], { tone: 'ember', size: 'xs', alpha: win(l, 1.8, 2.4) }),
  lab('brk', 'not climbed in time: all rungs are one theory', [-2.2, GROUND + 3.75, -0.5], { tone: 'ember', size: 'xs', alpha: win(l, 12.9, 13.5, 16.0, 16.4) }),
]; });

// ================================================ tables ===============================================================
const LEG_NAMES = ['axiomatized', 'arithmetic', 'consistent', 'about numbers'];
const TABLE_WORDS = [['true arithmetic:', 'complete, no', 'decidable axioms'], ['Presburger 1929:', '+ alone, complete', 'and decidable'], ['inconsistent T:', 'proves every A'], ['real closed fields:', 'complete, decidable;', 'numbers not definable']];
const tables = set('tb', (l) => {
  const k = shotAt(l); const whole = k === 5;
  return [
    floor('tb-floor'),
    ...backWall('tbw', { tint: '#34302c' }),
    ...TAB.xs.flatMap((_, i) => table(`tb${i}`, i, whole || (k === 5 && l > 20.9))),
    ...TAB.xs.map((x, i) => txt(`tbn${i}`, LEG_NAMES[i], [x, GROUND + 1.5, -1.35 + 0.1 + 0.05 + 0.02], { h: 0.17, ink: k === i + 1 || whole ? 'gold' : 'chalk' })),
    ...(k >= 1 && k <= 4 ? plaque(`tbp${k}`, Math.min(-1.15, Math.max(-4.15, TAB.xs[k - 1])), TABLE_WORDS[k - 1], { z: -0.95, y: GROUND + 2.35, h: 0.16, inks: ['gold', 'chalk', 'chalk'], float: 'a plaque hung on the wall' }) : []),
  ];
}, (l) => [
  lab('brk', 'three legs may still stand', [-2.6, GROUND + 2.75, -0.5], { tone: 'ember', size: 'xs', alpha: win(l, 1.0, 1.6, 4.0, 4.4) }),
]);

// ================================================ misread ==============================================================
const MIS_LINES = ['relativism? no: it is proved,', '  G true if T consistent', 'Lucas, Penrose: need Con(T)', 'only axiomatized, with Q', 'Goodstein: true, PA ⊬ it'];
const misread = set('ms', (l) => [
  floor('ms-floor'),
  ...backWall('msw', { tint: '#34302c' }),
  ...TAB.xs.flatMap((_, i) => table(`ms${i}`, i, true)),
  ...slate('ms', MIS_LINES, l, [0, 0, 1, 2, 3], [0, 0, 1, 2, 3], 4),
]);

// ================================================ doors and return =====================================================
const rosserDoor = set('rd', (l) => [
  floor('rd-floor'),
  ...track('rdt', (k) => k < 2),
  runner('rdr', Math.min(3, l / 2.5), 0, true),
  runner('rdn', Math.min(2, l / 3), 1, false),
], (l) => [
  lab('r', 'a proof of R', [-1.6, GROUND + 0.7, 0.0], { tone: 'gold', size: 'xs', alpha: win(l, 0.8, 1.4) }),
  lab('n', 'a proof of ¬R', [-3.6, GROUND + 0.45, 0.9], { tone: 'light', size: 'xs', alpha: win(l, 0.8, 1.4) }),
]);
const tarskiDoor = set('td', (l) => { const L = lamp('tdl', 1, l); return [
  floor('td-floor'),
  ...backWall('tdw', { tint: '#2b2725' }),
  ...L.pieces,
  ...plaque('tdp', LAN.x + 1.35, ['this lantern', 'is dark'], { z: 0.2, y: GROUND + 1.55, h: 0.17, float: 'a plaque on its stand' }),
]; });
const ret = set('rt', (l) => [
  ...room('rt', l, { light: 0 }),
  ...slotBoard('rtb', 'G ↔ ¬Prov(', ')'),
  ...print('rtp', 1, ['⌜G⌝'], { h: 0.26 }),
], (l) => [
  lab('fg', 'Figure and Ground', [FB.x, FB.y + FB.h / 2 + 0.35, 0.2], { tone: 'light', size: 'xs', alpha: win(l, 0.6, 1.2) }),
]);

export const SETS1 = { photo, lemma, print: printSet, godel, balance: omega, truth, ladder: ladderSet, tables, misread, 'rosser-door': rosserDoor, 'tarski-door': tarskiDoor, return: ret };
export { lerp, T6 };

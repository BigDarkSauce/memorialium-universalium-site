/**
 * Film gf14 (book gebf): the last seven scenes as sets for the shared dive kit (induct, diagonal, cave, partial, hold, fork,
 * coda). The searches are mu.js's mu; the race is gf14-cinema.race, decided exactly by mu.ackLess (./gf14-values.js).
 */
import { set, lab, win, floor, proof, inksFor, txt, GROUND, clamp01, SLATE, plaque, kerb, boardFrame, board, range, bed, BED_TOP, CAVE, caveStoneX, cavePieces, lamp, terraces, hailPole, cloud, hailstone, poleY, POLE, tortoise, lightBox, filmFrame } from './gf14-kit.js';
import { floodPieces } from './gf14-sets.js';
import { layout as holdLayout } from './gf14-hold.js';
import * as V from './gf14-values.js';
import { CAVE_SHOTS, CAVE_CAPS } from './gf14-play.js';

const shotAt = (l, times) => Math.max(0, times.filter((t) => l >= t).length - 1);

// ================================================ induct =================================================================
const IL = ['Z, Pᵢⁿ: level 0;  S: level 1', 'g∘(h₁ … hₘ), all at K:', '  f(x) < A(K, A(K, |x|))', '  < A(K+2, |x|)  by L2, L5', 'h by recursion, f and g at K:', '  h(x, y) < A(K+1, |x| + y)', '|x| + y < A(2, max)  by L6', '  level K′ + 2, K′ = max(K+1, 2)', 'finite trees, bounded steps'];
const induct = set('in', (l) => [
  floor('in-floor'),
  ...floodPieces('in', V.HOLD_NEED),
  ...proof('in-pf', SLATE, IL, { h: 0.15, froms: [0, 1, 1, 1, 2, 2, 3, 3, 4], inks: inksFor(l, [0.4, 4.4, 8.4, 12.4, 16.0], [0, 1, 1, 1, 2, 2, 3, 3, 4]) }),
]);

// ================================================ diagonal ===============================================================
const DB = boardFrame([-2.55, -0.45, -0.3], 4.1, 2.6);
const aText = (r) => (r.a !== null ? String(r.a) : r.n === 4 ? '2↑↑7 − 3' : 'unwritable');
const DL = ['a(n) = A(n, n)', 'suppose a is p.r.: then some k', '  a(n) < A(k, n) for all n', '  n = k: A(k, k) < A(k, k)', 'so a, and A, are not p.r.', `shown: 2^(2ⁿ) < A(n, n)`, `  from n = ${V.RACE_WIN} (checked to ${V.RACE.length - 1})`, 'proved: every p.r. f is passed', '  for all n from its level on'];
const diagonal = set('dg', (l) => {
  const show = l >= 12.4;
  const rowY = (n) => DB.y + 0.82 - 0.27 * n;
  return [
    floor('dg-floor'),
    ...board('dgb', DB),
    txt('dgb-hn', 'n', [DB.x - 1.65, DB.y + 1.08, DB.z + 0.12], { h: 0.14, ink: 'gold' }),
    txt('dgb-hb', '2^(2ⁿ)', [DB.x - 0.2, DB.y + 1.08, DB.z + 0.12], { h: 0.14, ink: 'gold' }),
    txt('dgb-ha', 'A(n, n)', [DB.x + 1.3, DB.y + 1.08, DB.z + 0.12], { h: 0.14, ink: 'gold' }),
    ...V.RACE.flatMap((r) => [
      txt(`dgb-n${r.n}`, String(r.n), [DB.x - 1.65, rowY(r.n), DB.z + 0.12], { h: 0.13 }),
      txt(`dgb-b${r.n}`, String(r.bound), [DB.x - 0.2, rowY(r.n), DB.z + 0.12], { h: 0.13, ink: show && !r.wins ? 'gold' : 'chalk' }),
      txt(`dgb-a${r.n}`, aText(r), [DB.x + 1.3, rowY(r.n), DB.z + 0.12], { h: 0.13, ink: show && r.wins ? 'gold' : 'chalk' }),
    ]),
    txt('dgb-sum', show ? `gold: the larger; A(n, n) from n = ${V.RACE_WIN}` : 'which is larger?', [DB.x, DB.y - 1.12, DB.z + 0.12], { h: 0.13, ink: show ? 'gold' : 'chalk' }),
    ...proof('dg-pf', SLATE, DL, { h: 0.15, froms: [0, 1, 1, 1, 2, 3, 3, 4, 4], inks: inksFor(l, [0.4, 4.4, 8.4, 12.4, 15.6], [0, 1, 1, 1, 2, 3, 3, 4, 4]) }),
  ];
});

// ================================================ cave ===================================================================
const LIT = '#e9dcc0'; const TESTED = '#6a6560';
/** Where the lantern stands and which stones it has tested at time l (the first search, then the second). */
export function caveAt(l) {
  const k = shotAt(l, CAVE_SHOTS); const F = V.MU50.tested;
  if (k === 0) return { x: caveStoneX(0), tested: 0, witness: null, count: '0', alpha: 1 };
  if (k <= F + 1) { const i = Math.min(F - 1, k - 1); return { x: caveStoneX(i), tested: i + 1, witness: i === V.MU50.value ? i : null, count: String(i + 1), alpha: 1 }; }
  if (k <= F + 13) { const i = k - F - 2; return { x: caveStoneX(i), tested: i + 1, witness: null, count: String(i + 1), alpha: 1 }; }
  const go = clamp01((l - 17.4) / 1.2);
  return { x: caveStoneX(CAVE.n - 1) + go * 0.9, tested: CAVE.n, witness: null, count: `${V.MU2.tested}`, alpha: 1 - go };
}
export const caveStones = (id, s) => {
  const pt = (i) => [caveStoneX(i), BED_TOP + 0.11, CAVE.stoneZ];
  const groups = [[range(CAVE.n).filter((i) => i >= s.tested), LIT, 'stone'], [range(s.tested).filter((i) => i !== s.witness), TESTED, 'stone']];
  return [
    ...groups.filter(([is]) => is.length).map(([is, tint], j) => ({ id: `${id}-s${j}`, kind: 'spheres', material: 'stone', channel: 2, tint, points: is.map(pt), radius: 0.11, g: Math.max(30, 16 * is.length) })),
    s.witness !== null ? { id: `${id}-gold`, kind: 'spheres', material: 'gold', channel: 2, points: [pt(s.witness)], radius: 0.11, g: 30 } : null,
  ].filter(Boolean);
};
export const cavePieceSet = (pre) => [
  ...cavePieces(`${pre}v`),
  bed(`${pre}b`, CAVE.x0 - 0.22, 0.45, CAVE.bedZ, { d: 0.7 }),
  ...kerb(`${pre}k`, CAVE.x0 - 0.25, caveStoneX(CAVE.n - 1) + 0.2, 0.95, range(CAVE.n).map((i) => [caveStoneX(i), String(i)]), { h: 0.13 }),
];
const CVL = ['μy R(y): least y with R(y)', '  test y = 0, 1, 2, … in turn', `μy [y² ≥ 50] = ${V.MU50.value}`, `  ${V.MU50.tested} tests: y = 0 … ${V.MU50.value}`, 'no fence on the search', 'μy [y² = 2]: no such y', `  after ${V.MU2.tested} tests: still searching`, '  never "no answer"'];
const caveSet = set('cv', (l) => {
  const s = caveAt(l);
  return [
    floor('cv-floor'),
    ...cavePieceSet('cv'),
    ...caveStones('cvs', s),
    ...lamp('cvl', s.x, { alpha: s.alpha }),
    ...plaque('cv-pl', -0.45, [`tests ${s.count}`, s.witness !== null ? `found y = ${s.witness}` : l >= 17.4 ? 'still searching' : 'searching'], { z: 1.35, h: 0.14, inks: ['gold', 'chalk'] }),
    ...proof('cv-pf', SLATE, CVL, { h: 0.15, froms: [0, 0, 1, 1, 10, 11, CAVE_SHOTS.length - 1, CAVE_SHOTS.length - 1], inks: inksFor(l, CAVE_CAPS, [0, 0, 1, 1, 2, 3, 4, 4]) }),
  ];
}, (l) => [
  lab('lamp', 'the lantern tests one stone at a time', [-3.2, GROUND + 1.6, 0.3], { tone: 'light', size: 'xs', alpha: win(l, 1.0, 1.6, 3.8, 4.2) }),
  lab('dark', 'the cave goes on in the dark', [-0.35, GROUND + 1.7, 0.3], { tone: 'ember', size: 'xs', alpha: win(l, 10.0, 10.6, 12.8, 13.2) }),
]);

// ================================================ partial ================================================================
const PL = ['partial: no value at some x', 'total: a value at every x', 'default 0 would need to know', '  that no y will ever pass', 'μ: y := 0; while not R(y):', '  y := y + 1  (FlooP)', 'list all: g₀, g₁, g₂, …', '  gₖ(k) missing ⇒ d(k) missing', 'program ⇒ μ-recursive: a dive'];
const partial = set('pa', (l) => [
  floor('pa-floor'),
  ...cavePieceSet('pa'),
  ...caveStones('pas', { tested: V.MU50.tested, witness: V.MU50.value }),
  ...lamp('pal', caveStoneX(V.MU50.value)),
  { id: 'pav-floor2', kind: 'slab', material: 'stone', channel: 1, tint: '#2a2826', pos: [(CAVE.archX0 + CAVE.archX1) / 2, GROUND + 0.04, CAVE.archZ], size: [CAVE.archX1 - CAVE.archX0 - 0.4, 0.08, 0.4], g: 30 },
  ...lamp('paf', (CAVE.archX0 + CAVE.archX1) / 2, { y: GROUND + 0.08, z: CAVE.archZ, alpha: 0.55, h: 0.6 }),
  ...plaque('pa-pl', -0.15, [`y² ≥ 50: answered, ${V.MU50.value}`, 'y² = 2: still out'], { z: 1.35, h: 0.13, inks: ['gold', 'rust'] }),
  ...proof('pa-pf', SLATE, PL, { h: 0.15, froms: [0, 0, 1, 1, 3, 3, 4, 4, 5], inks: inksFor(l, [0.4, 4.4, 8.4, 12.4, 16.4, 19.5], [0, 0, 1, 1, 3, 3, 4, 4, 5]) }),
]);

// ================================================ hold ===================================================================
const holdSet = set('ho', () => holdLayout({ f: 0, k: 1 }));

// ================================================ fork ===================================================================
const FB = Object.freeze({ x: -1.3, y: GROUND + 1.05, z: -0.2, w: 1.5, H: 1.3, d: 0.25 });
const fork = set('fk', (l) => [
  floor('fk-floor'),
  ...hailPole('fkh'),
  cloud('fk-cloud', POLE.x, poleY(54), l, { g: 500 }),
  hailstone('fkh', POLE.x + 0.18, poleY(V.PEAK7), POLE.z + 0.1),
  ...tortoise('fkt', -2.85, 0.45, { s: 1.6 }),
  ...lightBox('fkl', { box: FB, g: 300 }),
  ...[0, 1].flatMap((i) => filmFrame(`fkf${i}`, 0, 0, V.FRAMES[i], { at: [FB.x, FB.y + 0.28 - 0.5 * i, FB.z + FB.d / 2 + 0.02], h: 0.145 })),
  ...kerb('fkk', -4.6, -0.4, 1.1, [[POLE.x, 'Collatz'], [-2.85, 'Goldbach'], [-1.3, 'normal form']], { h: 0.14 }),
  ...proof('fk-pf', SLATE, ['Collatz: n/2 or 3n + 1', '  does every start reach 1?', 'Goldbach: μn G(n)', '  halts iff the guess is false', 'φₑ(x) = U(μy T(e, x, y))', '  T checks, μ searches'], { h: 0.15, froms: [0, 0, 1, 1, 2, 3], inks: inksFor(l, [0.4, 4.4, 8.4, 12.4], [0, 0, 1, 1, 2, 3]) }),
], (l) => [
  lab('hail', 'to the hail: unknown endings', [-3.2, GROUND + 2.4, 0.3], { tone: 'gold', size: 'xs', alpha: win(l, 1.0, 1.6) }),
  lab('box', 'to the light box: one search', [-1.3, GROUND + 2.0, 0.3], { tone: 'gold', size: 'xs', alpha: win(l, 9.0, 9.6) }),
]);

// ================================================ coda ===================================================================
const NEXT = ['next: station fifteen,', '  Turing machines', 'GEB episodes 11 and 15:', '  BlooP and FlooP, halting'];
const coda = set('cd', (l) => [
  floor('cd-floor'),
  ...terraces('cd', l),
  ...lamp('cdl', -0.6, { y: GROUND + 0.25, z: 0.75 }),
  ...proof('cd-pf', [2.8, -0.3, -0.2], NEXT, { h: 0.17, from: 1, inks: NEXT.map(() => 'gold') }),
], (l) => [
  lab('fg', 'Figure and Ground', [-2.4, GROUND + 3.0, 0.3], { tone: 'light', size: 'xs', alpha: win(l, 0.6, 1.2, 5.2, 5.6) }),
]);

export const SETS2 = { induct, diagonal, cave: caveSet, partial, hold: holdSet, fork, coda };

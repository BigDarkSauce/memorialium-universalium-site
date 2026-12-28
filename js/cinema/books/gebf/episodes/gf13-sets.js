/**
 * Film gf13 (book gebf): the first six scenes as sets for the shared dive kit (base, compose, mills, tower, monus, sieve). Every
 * value is primrec.evaluate or gf13-cinema (./gf13-values.js); the wheel's turns are the successor steps the term counts.
 */
import { set, lab, win, floor, proof, inksFor, txt, GROUND, clamp01, ease, lerp, SLATE, plaque, kerb, block, tray, counters, fence, fog, wheel, race, chute, trayPoints, sluice, gantry, sieve, stoneRow, stoneX, range, bed, BED_TOP } from './gf13-kit.js';
import * as V from './gf13-values.js';
import { MONUS_SHOTS } from './gf13-play.js';

const L = (xs) => xs.join(', ');
const TURN = 0.8;
/** Turns done by time l when turn k starts at times[k] (continuous, each lasting `dur`). */
export const turnsAt = (l, times, dur = TURN) => times.reduce((c, t) => c + clamp01((l - t) / dur), 0);
export const doneAt = (l, times, dur = TURN) => times.filter((t) => l >= t + dur).length;
const every = (t0, n, dt) => range(n).map((k) => t0 + k * dt);
const angleOf = (c) => -2 * Math.PI * ease(c - Math.floor(c)) - 2 * Math.PI * Math.floor(c);
/** A counter sliding down a chute during the last part of a turn. */
function sliding(id, l, times, a, b, dur = TURN) {
  const u = times.map((t) => (l - (t + dur * 0.4)) / (dur * 0.6)).find((v) => v >= 0 && v < 1);
  return u === undefined ? null : { id: `${id}-sliding`, kind: 'spheres', material: 'stone', channel: 2, tint: '#e8dcc6', points: [[lerp(a[0], b[0], u), lerp(a[1], b[1], u) + 0.12, lerp(a[2], b[2], u)]], radius: 0.11, g: 30, float: 'a counter sliding down the chute' };
}
const trayCounters = (id, x, z, n, per = 5) => { const c = counters(`${id}-counters`, trayPoints(x, z, n, per)); return c && { ...c, g: Math.max(80, 24 * n) }; };

// ================================================ base ===================================================================
const BW = { x: -3.3, z: -0.3, r: 0.7 }; const BTRAY = { x: -1.3, z: 0.35 };
const BT = [4.6];
const BL = ['Z(x) = 0', 'S(x) = x + 1', 'Pᵢⁿ(x₁, …, xₙ) = xᵢ', `S(4) = ${V.S4}`, `P₂³(4, 7, 9) = ${V.P23}`, 'ignore, reorder, repeat'];
const base = set('bs', (l) => {
  const c = turnsAt(l, BT); const n = 4 + doneAt(l, BT); const a = [BW.x + 0.75, GROUND + 0.75, BW.z + 0.2]; const b = [BTRAY.x - 0.55, GROUND + 0.2, BTRAY.z];
  return [
    floor('bs-floor'),
    ...wheel('bsw', BW.x, BW.z, BW.r, angleOf(c)),
    race('bs-race', BW.x, BW.z, BW.r, l),
    chute('bsc', a, b),
    sliding('bss', l, BT, a, b),
    ...tray('bst', BTRAY.x, BTRAY.z, 1.6),
    trayCounters('bst', BTRAY.x, BTRAY.z, n),
    block('bsp', -4.2, 0.75, 0.9, 0.3, 0.35, { from: 2 }),
    { id: 'bsp-stones', kind: 'spheres', material: 'stone', channel: 2, tint: '#cfc6b8', points: [[-4.5, GROUND + 0.41, 0.75], [-3.9, GROUND + 0.41, 0.75]], radius: 0.11, g: 40, from: 2 },
    { id: 'bsp-pick', kind: 'spheres', material: 'gold', channel: 2, points: [[-4.2, GROUND + 0.41, 0.75]], radius: 0.11, g: 30, from: 2 },
    ...kerb('bsk', -4.75, -3.65, 1.05, [[-4.5, '4'], [-4.2, '7', 'gold'], [-3.9, '9']], { h: 0.14, from: 2 }),
    ...kerb('bstk', -2.1, -0.5, 1.0, [[-1.3, `tray ${n}`, 'gold']], { h: 0.14 }),
    ...proof('bs-pf', SLATE, BL, { h: 0.15, froms: [0, 0, 0, 1, 2, 3], inks: inksFor(l, [0.4, 4.4, 8.4, 12.4], [0, 0, 0, 1, 2, 3]) }),
  ];
}, (l) => [
  lab('turn', 'one turn: one successor', [-3.3, GROUND + 2.2, 0.3], { tone: 'light', size: 'xs', alpha: win(l, 5.0, 5.6, 8.0, 8.4) }),
]);

// ================================================ compose ================================================================
const CA = { x: -4.0, z: -0.3, r: 0.5 }; const CB = { x: -2.45, z: -0.3, r: 0.5 }; const CTRAY = { x: -1.05, z: 0.35 };
const CT_A = [4.6]; const CT_B = [5.6];
const CL = ['f(x) = g(h₁(x), …, hₘ(x))', 'each hᵢ takes the same x', `S(S(3)) = S(4) = ${V.S3}`, 'add\'s step:', '  g(x, y, z) = S(P₃³(x, y, z))', 'P₃³ picks z, the sum so far', 'one arity for every function'];
const compose = set('cp', (l) => {
  const n = 3 + doneAt(l, CT_A) + doneAt(l, CT_B);
  const a1 = [CA.x + 0.5, GROUND + 0.55, CA.z + 0.15]; const b1 = [CB.x - 0.55, GROUND + 0.35, CB.z + 0.15];
  const a2 = [CB.x + 0.5, GROUND + 0.55, CB.z + 0.2]; const b2 = [CTRAY.x - 0.5, GROUND + 0.2, CTRAY.z];
  return [
    floor('cp-floor'),
    ...wheel('cpa', CA.x, CA.z, CA.r, angleOf(turnsAt(l, CT_A)), { troughX: (CA.x + CB.x) / 2, troughW: CB.x - CA.x + 2 * CB.r + 0.9 }),
    ...wheel('cpb', CB.x, CB.z, CB.r, angleOf(turnsAt(l, CT_B)), { trough: false }),
    race('cp-race', (CA.x + CB.x) / 2, CA.z, 1.2, l, { g: 260 }),
    chute('cpc1', a1, b1), chute('cpc2', a2, b2),
    sliding('cps1', l, CT_A, a1, b1), sliding('cps2', l, CT_B, a2, b2),
    ...tray('cpt', CTRAY.x, CTRAY.z, 1.4),
    trayCounters('cpt', CTRAY.x, CTRAY.z, n),
    ...kerb('cpk', -4.6, -0.35, 1.0, [[CA.x, 'inner S'], [CB.x, 'outer S'], [CTRAY.x, `tray ${n}`, 'gold']], { h: 0.14 }),
    ...proof('cp-pf', SLATE, CL, { h: 0.15, froms: [0, 0, 1, 2, 2, 2, 3], inks: inksFor(l, [0.4, 4.4, 8.4, 12.4], [0, 0, 1, 2, 2, 2, 3]) }),
  ];
}, (l) => [
  lab('feed', 'the inner wheel\'s output feeds the outer', [-3.2, GROUND + 2.0, 0.3], { tone: 'light', size: 'xs', alpha: win(l, 6.6, 7.2, 8.0, 8.4) }),
]);

// ================================================ mills ==================================================================
const MW = { x: -3.75, z: -0.3, r: 0.75 }; const MS = { x: -1.95, z: -0.4 }; const MTRAY = { x: -1.0, z: 0.4 };
const MT = every(9.0, V.ADD.y, 1.0);
const ML = ['h(x, 0) = f(x)', 'h(x, y+1) = g(x, y, h(x, y))', 'add: f = P₁¹,  g = S∘P₃³', `add(2, 3): ${L(V.ADD.steps)}`, `  ${V.ADD.successors} successor steps`, 'for each x, by induction on y:', '  h(x, y) has exactly one value', 'a turn takes time;', '  h(x, y) is a value'];
const mills = set('ml', (l) => {
  const c = turnsAt(l, MT); const k = doneAt(l, MT); const a = [MW.x + 0.8, GROUND + 0.8, MW.z + 0.25]; const b = [MTRAY.x - 0.5, GROUND + 0.2, MTRAY.z];
  return [
    floor('ml-floor'),
    ...wheel('mlw', MW.x, MW.z, MW.r, angleOf(c)),
    race('ml-race', MW.x, MW.z, MW.r, l),
    ...sluice('mls', MS.x, MS.z, V.ADD.y, V.ADD.y - c),
    chute('mlc', a, b), sliding('mlsl', l, MT, a, b),
    ...tray('mlt', MTRAY.x, MTRAY.z, 1.4),
    trayCounters('mlt', MTRAY.x, MTRAY.z, V.ADD.steps[k]),
    ...kerb('mlk', -4.6, -0.3, 1.05, [[MW.x, `turns ${k}`], [MS.x, `y left ${V.ADD.y - k}`], [MTRAY.x, `h = ${V.ADD.steps[k]}`, 'gold']], { h: 0.14 }),
    ...proof('ml-pf', SLATE, ML, { h: 0.15, froms: [0, 0, 1, 2, 2, 3, 3, 4, 4], inks: [...inksFor(l, [0.4, 4.4, 8.4, 12.4], [0, 0, 1, 2, 2, 3, 3]), 'rust', 'rust'] }),
  ];
}, (l) => [
  lab('gate', 'the gate drops a notch each turn', [-1.95, GROUND + 1.75, 0.3], { tone: 'light', size: 'xs', alpha: win(l, 9.6, 10.2, 12.0, 12.4) }),
]);

// ================================================ tower ==================================================================
const TO = { x: -4.05, z: -0.3, r: 0.7 }; const TI = { x: -2.55, z: -0.3, r: 0.42 }; const TTRAY = { x: -1.05, z: 0.4 };
const TT = every(4.8, V.MUL.successors, 0.85);
const TL = ['mul(x, 0) = 0', 'mul(x, y+1) = add(mul(x, y), x)', `mul(2, 3): ${L(V.MUL.steps)}`, `  ${V.MUL.successors} successor steps`, 'exp(x, 0) = 1', 'exp(x, y+1) = mul(exp(x, y), x)', `exp(2, 3): ${L(V.EXP.steps)}`, `  ${V.EXP.successors} successor steps`, 'S → + → × → ^ → …', 'the level as an argument:', '  Ackermann (next station)'];
const tower = set('tw', (l) => {
  const ci = turnsAt(l, TT); const k = doneAt(l, TT); const outer = Math.floor(k / V.MUL.x);
  const a = [TI.x + 0.45, GROUND + 0.55, TI.z + 0.2]; const b = [TTRAY.x - 0.5, GROUND + 0.2, TTRAY.z];
  return [
    floor('tw-floor'),
    ...wheel('two', TO.x, TO.z, TO.r, angleOf(ci / V.MUL.x), { troughX: (TO.x - TO.r + TI.x + TI.r) / 2, troughW: TI.x + TI.r - TO.x + TO.r + 0.9 }),
    ...wheel('twi', TI.x, TI.z, TI.r, angleOf(ci), { trough: false }),
    race('tw-race', (TO.x + TI.x) / 2, TO.z, 1.3, l, { g: 260 }),
    chute('twc', a, b), sliding('twsl', l, TT, a, b),
    ...tray('twt', TTRAY.x, TTRAY.z, 1.4),
    trayCounters('twt', TTRAY.x, TTRAY.z, k, 3),
    ...kerb('twk', -4.75, -0.3, 1.05, [[TO.x, `big ${outer} of ${V.MUL.y}`], [TI.x, `small ${k}`], [TTRAY.x, `grains ${k}`, 'gold']], { h: 0.14 }),
    ...proof('tw-pf', SLATE, TL, { h: 0.15, froms: [0, 0, 0, 1, 2, 2, 2, 2, 3, 4, 4], inks: inksFor(l, [0.4, 4.4, 8.4, 12.4, 16.4], [0, 0, 0, 1, 2, 2, 2, 2, 3, 4, 4]) }),
  ];
}, (l) => [
  lab('drive', 'each big turn runs the small wheel twice', [-3.3, GROUND + 2.1, 0.3], { tone: 'light', size: 'xs', alpha: win(l, 5.4, 6.0, 8.0, 8.4) }),
]);

// ================================================ monus ==================================================================
// Each change of the tray is a shot of its own, so the grains of sand re-form into the new count (MONUS_SHOTS in ./gf13-play.js).
export const HX = (k) => -4.0 + 0.42 * k;
export const MOUND = Object.freeze({ r: 0.16, h: 0.4, bottom: GROUND + 0.05 });
export const RIM_TOP = GROUND + 0.16 + 0.015;
/** A conical mound of sand standing on the tray's bottom at x, its peak well above the rim (grains: sand is granular). */
/** The mound's body: a turned cone of packed sand (earth tinted sand) under the loose grains, so each unit reads at a glance. */
export const moundBody = (id, x, z) => ({ id: `${id}-cone`, kind: 'lathe', material: 'earth', channel: 2, tint: '#c8a464', pos: [x, MOUND.bottom, z], profile: [[0, 0], [MOUND.r, 0], [MOUND.r * 0.55, MOUND.h * 0.55], [0.03, MOUND.h * 0.95], [0, MOUND.h]], g: 70 });
export const mound = (id, x, z, o = {}) => ({ id: `${id}-sand`, kind: 'cloud', material: 'sand', body: false, g: o.g ?? 130, points: (j) => {
  const h = (q) => { const v = Math.sin(j * 12.9898 + q * 78.233) * 43758.5453; return v - Math.floor(v); };
  const u = Math.sqrt(h(1)); const a = h(2) * 2 * Math.PI; const r = MOUND.r * u;
  return [x + r * Math.cos(a), MOUND.bottom + MOUND.h * (1 - u) * (0.7 + 0.3 * h(3)), z + r * Math.sin(a)];
} });
/** The tray at time l, by the last shot begun: 7 ∸ 3 one heap a step, then 3 ∸ 5 (two steps find the tray empty). */
export function heapsAt(l) {
  const k = MONUS_SHOTS.filter((t) => l >= t).length - 1; // shot index
  const A = [3, 4, 5]; const B = [7, 8, 9, 10];
  if (k < 6) { const s = A.filter((i) => k >= i).length; return { n: V.M73.steps[s], steps: s, sum: '7 ∸ 3' }; }
  const s = Math.min(5, B.filter((i) => k >= i).length + (k >= 11 ? 1 : 0)); return { n: V.M35.steps[s], steps: s, sum: '3 ∸ 5' };
}
const MOL = ['x ∸ y = x − y if y ≤ x, else 0', `pred(0) = ${V.PRED0},  pred(y+1) = y`, 'x ∸ 0 = x', 'x ∸ (y+1) = pred(x ∸ y)', `7 ∸ 3: ${L(V.M73.steps)}`, `3 ∸ 5: ${L(V.M35.steps)}`, `sg(0), sg(1), sg(4): ${L(V.SIGN)}`, `5! built ${L(V.FACTS)}`, `x, y ≤ ${V.LIB_N}: ${V.LIB_CHECK.ok} of ${V.LIB_CHECK.total} agree`];
const MO_BEATS = [0.4, 4.4, 8.4, 12.6, 17.0, 21.0];
const monus = set('mo', (l) => {
  const h = heapsAt(l);
  return [
    floor('mo-floor'),
    ...tray('mot', -2.75, 0.2, 3.3),
    ...range(h.n).flatMap((k) => [moundBody(`mo-h${k}`, HX(k), 0.2), mound(`mo-h${k}`, HX(k), 0.2)]),
    ...kerb('mok', -4.5, -1.0, 1.05, [[-3.7, h.sum], [-2.65, `steps ${h.steps}`], [-1.6, `left ${h.n}`, 'gold']], { h: 0.14, H: 0.2 }),
    ...plaque('mo-pl', -2.6, ['empty: monus stops at 0', 'subtraction would give −2'], { z: -0.75, h: 0.14, ink: 'rust', from: 10, to: 12 }),
    ...proof('mo-pf', SLATE, MOL, { h: 0.15, froms: [0, 1, 1, 1, 2, 6, 12, 12, 12], inks: inksFor(l, MO_BEATS, [0, 1, 1, 1, 2, 3, 5, 5, 5]) }),
  ];
}, (l) => [
  lab('unit', 'each mound of sand: one unit', [-2.75, GROUND + 1.3, 0.3], { tone: 'light', size: 'xs', alpha: win(l, 1.6, 2.2, 4.0, 4.4) }),
]);

// ================================================ sieve ==================================================================
export const FX0 = -4.6; export const BEAM_Y = GROUND + 1.55; export const SIEVE_Y = GROUND + 0.66;
const SWEEP = every(8.7, V.FIELD, 0.3); const MU_T = every(12.7, V.MU_VALUE + 1, 0.4);
/** Where the sieve stands at time l, and which stones are lit. */
function sieveAt(l) {
  if (l < 8.4) return { i: 0, lit: [] };
  if (l < 12.4) { const i = Math.min(V.FIELD - 1, SWEEP.filter((t) => l >= t).length - 1); return { i: Math.max(0, i), lit: V.PRIMES_FIELD.filter((p) => p <= i) }; }
  const i = Math.max(0, MU_T.filter((t) => l >= t).length - 1); return { i, lit: i === V.MU_VALUE ? [V.MU_VALUE] : [] };
}
export const fieldPieces = (pre, l, s) => [
  ...fence(`${pre}f`, FX0 - 0.3, stoneX(FX0, V.FIELD - 1) + 0.12, -0.45, 0.35),
  bed(`${pre}b`, FX0 - 0.22, stoneX(FX0, V.FIELD - 1) + 0.04, -0.05, { d: 0.5 }),
  ...stoneRow(`${pre}s`, FX0, -0.05, V.FIELD, s.lit, { y: BED_TOP }),
  ...gantry(`${pre}g`, FX0 - 0.42, stoneX(FX0, V.FIELD - 1) + 0.25, BEAM_Y, -0.05),
  ...sieve(`${pre}v`, stoneX(FX0, s.i), SIEVE_Y, -0.05, BEAM_Y),
  ...kerb(`${pre}k`, FX0 - 0.3, stoneX(FX0, V.FIELD - 1) + 0.2, 0.6, range(V.FIELD).map((i) => [stoneX(FX0, i), String(i), s.lit.includes(i) ? 'gold' : 'chalk']), { h: 0.13 }),
];
const SVL = ['χ(x) = 1 if R(x), else 0', `not a = 1 ∸ a:  ${L(V.NOT)}`, `and = sg(a·b):  ${L(V.AND)}`, `or = sg(a+b):  ${L(V.OR)}`, '∃i < y R = sg(Σ χ(i)), i < y', '∀i < y R = Π χ(i), i < y', 'μi < y R: least i, else y', 'μ = Σ over j < y of', '  Π over i ≤ j of (1 ∸ χ(i))', `z > 5 and prime: μ = ${V.MU_VALUE}`];
const sieveSet = set('sv', (l) => {
  const s = sieveAt(l);
  return [
    floor('sv-floor'),
    ...fieldPieces('sv', l, s),
    fog('sv-fog', -0.35, 1.0, l, { from: 5, g: 500 }),
    ...proof('sv-pf', SLATE, SVL, { h: 0.15, froms: [0, 1, 1, 1, 2, 2, 3, 4, 4, 4], inks: inksFor(l, [0.4, 4.4, 8.4, 12.4, 16.4], [0, 1, 1, 1, 2, 2, 3, 4, 4, 4]) }),
  ];
}, (l) => [
  lab('pass', 'gold: the stones that pass "prime"', [-2.7, GROUND + 2.3, 0.3], { tone: 'gold', size: 'xs', alpha: win(l, 9.0, 9.6, 12.0, 12.4) }),
  lab('fog', 'no fence', [0.3, GROUND + 1.2, 0.3], { tone: 'ember', size: 'xs', alpha: win(l, 21.0, 21.6) }),
]);

export const SETS1 = { base, compose, mills, tower, monus, sieve: sieveSet };

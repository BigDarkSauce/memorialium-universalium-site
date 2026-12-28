/**
 * Deep dive rf21d1 of the CMRB foundations (book cmrbf), "Competition, normalisation and forgetting" (plan section 4, rf21 dive 1;
 * coverage/s5.json ch21.D), branching from rf21's scene `prototype`. Magnets drawn across two heaps of iron filings on a table, the
 * nearest one moving toward each filing in turn (magnets); a brass compass among filings strewn along a diagonal whose needle is the
 * weight vector of Oja's rule, its length the vector's (compass); the same compass started near the minor axis swinging to the major
 * one (poles); a chalk board overwritten beside a cabinet of separate slates (chalkboard). Every value is computed by learning.js,
 * rf21-film.js and learn.js; the narration is ours.
 */
import { makeDive, indexOf, part } from '../../../dive-kit.js';
import { set, lab, win, floor, TOP, range, plotBoard, curve, bars, baseLine, PB, bP, txt } from './rf21-kit.js';
import { board as slateBoard } from '../../../../core/cinema/props.js';
import { slate } from './rf07-sets.js';
import { keyed as kd } from './rf06-play.js';
import { fr } from './rf01-play.js';
import { T5, T6, gateLabels as _gl } from './rf21-play.js';
import { gateLabelsBy as gl } from './rf20-play.js';
import { beatOf } from './rf14-sets.js';
import { say, gold } from './rf21-sets.js';
import * as V from './rf21-values.js';

export { PROOFS } from './rf21-rigor.js';
const L = V.L; const F = V.F; const fmt = V.fmt; const vec = V.vec;
const cl = (x, a, b) => Math.min(b, Math.max(a, x));
const sh = (o = {}) => ({ ...(o.from !== undefined ? { from: o.from } : {}), ...(o.to !== undefined ? { to: o.to } : {}), ...(o.alpha !== undefined ? { alpha: o.alpha } : {}) });

// ---- the values -------------------------------------------------------------------------------------------------------------------
const PTS = V.CLUSTERS; const W0 = [[0.6, 0.5], [0.5, 0.6]];
const COMP = L.competitive(PTS, W0, { rate: 0.05, epochs: 200 }); const DEAD = L.competitive(PTS, [[5, 5], [0.6, 0.5]], { rate: 0.05, epochs: 200 });
const REV = L.competitive(PTS.slice().reverse(), W0, { rate: 0.05, epochs: 200 });
const MEANS = [0, 3].map((o) => [0, 1].map((d) => (PTS[o][d] + PTS[o + 1][d] + PTS[o + 2][d]) / 3));
export const OJA_DATA = Object.freeze(range(11).map((i) => { const k = i - 5; const s = k % 2 ? 1 : -1; return [k * 0.3 + 0.05 * s, k * 0.3 - 0.05 * s]; }));
const C = [[0, 0], [0, 0]]; for (const x of OJA_DATA) for (let i = 0; i < 2; i += 1) for (let j = 0; j < 2; j += 1) C[i][j] += (x[i] * x[j]) / OJA_DATA.length;
const OJA = L.oja(OJA_DATA, [1, 0], { rate: 0.01, epochs: 2000 }); const HEBB = L.oja(OJA_DATA, [1, 0], { rate: 0.01, epochs: 50, normalise: false });
const RATES = F.ojaRates(C);
const FG = L ? V.FORGET : null;
export const D1V = Object.freeze({
  W: COMP.W.map((w) => vec(w, 3)), means: MEANS.map((m) => vec(m, 3)), lone: vec(DEAD.W[1], 3), rev: REV.W.map((w) => vec(w, 3)),
  oja: vec(OJA.w), len: fmt(OJA.norm, 4), hebb: fmt(HEBB.norm, 1), C: C.map((r) => r.map((x) => fmt(x, 4))),
  l: RATES.map((r) => fmt(r.value, 4)), top: [fmt(RATES[0].across[0], 4), fmt(RATES[0].along, 4)], minor: [fmt(RATES[1].across[0], 4), fmt(RATES[1].along, 4)],
}); // (1.002, 0.098) (0.102, 1.002) | (1.000, 0.100) | (0.517, 0.585) | (0.998, 0.102) (0.098, 0.998) | (0.7077, 0.7065) 1.0000 12060.4 | 1.8000 0.0050 | −1.7950 −3.6000 | 1.7950 −0.0100
/** The competitive run presented point by point for the first passes: prototypes after each step and the winner. */
const STEPS = (() => { let W = W0.map((w) => w.slice()); const out = [{ W, win: -1, p: -1 }]; for (let e = 0; e < 12; e += 1) PTS.forEach((p, k) => { const d = W.map((w) => (w[0] - p[0]) ** 2 + (w[1] - p[1]) ** 2); const j = d[0] <= d[1] ? 0 : 1; W = W.map((w, i) => (i === j ? w.map((x, q) => x + 0.05 * (p[q] - x)) : w)); out.push({ W, win: j, p: k }); }); return out; })();
const FLOW = L.ojaFlow(C, [1, 0], { dt: 0.02, T: 6 });
const POLE = L.ojaFlow(C, [0.7071 + 0.05, -0.7071], { dt: 0.05, T: 10 });

// ---- the things ---------------------------------------------------------------------------------------------------------------------
const TB = Object.freeze({ X: -4.1, Z: 0.1, W: 2.9, D: 1.6, Y: TOP + 0.55 });
const top = TB.Y + 0.05;
/** Table point of plane coordinates (a, b): a across, b into the table, both from −0.15 to 1.35. */
const at = (a, b, lift = 0) => [TB.X - TB.W / 2 + 0.2 + ((a + 0.15) / 1.5) * (TB.W - 0.4), top + lift, TB.Z + TB.D / 2 - 0.15 - ((b + 0.15) / 1.5) * (TB.D - 0.3)];
function table(id, o = {}) {
  return [
    { id: `${id}-top`, kind: 'slab', material: 'wood', channel: 1, tint: '#6b4a2a', pos: [TB.X, TB.Y, TB.Z], size: [TB.W - 0.1, 0.0001, TB.D - 0.1], g: 160, ...sh(o) },
    ...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b], k) => ({ id: `${id}-leg${k}`, kind: 'bar', material: 'wood', channel: 1, tint: '#5a3c22', a: [TB.X + a * (TB.W / 2 - 0.12), TOP, TB.Z + b * (TB.D / 2 - 0.12)], b: [TB.X + a * (TB.W / 2 - 0.12), TB.Y - 0.05, TB.Z + b * (TB.D / 2 - 0.12)], thick: 0.06, g: 12, ...sh(o) })),
  ];
}
const filings = (id, centres, per = 40, spread = 0.09) => ({ id, kind: 'cloud', material: 'iron', body: false, g: centres.length * per, k: 1.6, points: (j) => { const c = centres[Math.floor(j / per) % centres.length]; const a = 6.283 * V.F.seeded(j + 1)(); const r = spread * Math.sqrt(((j * 7919) % per) / per); return [c[0] + r * Math.cos(a), c[1] + 0.012, c[2] + r * Math.sin(a) * 0.8]; } });
const magnet = (id, p, o = {}) => [
  { id: `${id}-body`, kind: 'slab', material: 'iron', channel: 2, pos: [p[0], top + 0.05, p[2]], size: [0.26, 0.04, 0.1], g: 20, ...sh(o) },
  { id: `${id}-cap`, kind: 'slab', material: 'brass', channel: 1, pos: [p[0] + 0.21, top + 0.05, p[2]], size: [0.07, 0.04, 0.1], g: 8, ...sh(o) },
];
/** A flat brass compass on the table at plane point c, needle at angle a (in the table's plane) of length len (world). */
function compass(id, c, ang, len, o = {}) {
  const p = at(c[0], c[1]); const dx = Math.cos(ang); const dz = -Math.sin(ang) * ((TB.D - 0.3) / (TB.W - 0.4));
  const n = Math.hypot(dx, dz);
  return [
    { id: `${id}-ring`, kind: 'ring', material: 'brass', channel: 1, pos: [p[0], top + 0.03, p[2]], rot: [Math.PI / 2, 0, 0], radius: 0.4, thick: 0.02, g: 40, ...sh(o) },
    { id: `${id}-needle`, kind: 'bar', material: 'iron', channel: 2, a: [p[0], top + 0.06, p[2]], b: [p[0] + (len * dx) / n, top + 0.06, p[2] + (len * dz) / n], thick: 0.022, g: 14, float: 'the needle balanced on its pivot', ...sh(o) },
    { id: `${id}-pivot`, kind: 'spheres', material: 'brass', channel: 1, points: [[p[0], top + 0.05, p[2]]], radius: 0.03, g: 8, ...sh(o) },
  ];
}
const camHigh = (dur) => [{ at: 0, pos: [0.1, 4.3, 9.6], look: [0.15, -1.1, -0.3], span: 12.3 }, { at: dur, pos: [0.25, 4.35, 9.45], look: [0.25, -1.1, -0.3], span: 12.3 }];
const level = (dur) => [{ at: 0, pos: [0.0, 2.6, 9.9], look: [0.1, -0.75, 0], span: 11.5 }, { at: dur, pos: [0.3, 2.7, 9.6], look: [0.2, -0.75, 0], span: 11.5 }];

// ---- the screenplay -------------------------------------------------------------------------------------------------------------------
const TAB = fr([-3.88, -0.45, 0.1], 3.95); const BRD = fr([-3.88, -0.4, 0.2], 3.95); const BOARD = fr([-0.6, -0.40, -0.1], 3.0);
export const OBJ = Object.freeze({ magnets: { o: TAB, p: BOARD }, compass: { o: TAB, p: BOARD }, poles: { o: TAB, p: BOARD }, chalkboard: { o: BRD, p: BOARD } });
export const PAT = Object.freeze({ magnets: 'oopos', compass: 'ossoo', poles: 'ospop', chalkboard: 'oospoo' });
const first = { dur: 3.0, stagger: 0.6, lift: 0.8 };
const stepS = (t) => ({ at: t, dur: 1.0, stagger: 0.2 });
const shotsOf = (beats) => beats.map((b, i) => (i ? stepS(b.at) : { at: b.at, ...first }));
const sc = (o) => { const T = o.beats.length === 6 ? T6 : T5; const beats = o.beats.map((b, i) => ({ ...b, at: T[i] })); const dur = o.beats.length === 6 ? 21 : 17.6; return { ...o, beats, dur, shots: shotsOf(beats), camera: (o.cam ?? level)(dur) }; };
const B = (s, concept) => (concept ? { at: 0, say: s, concept } : { at: 0, say: s });
const DV = D1V;

export const PLAY = Object.freeze(kd({
  id: 'rf21d1',
  title: 'Competition, normalisation and forgetting',
  scenes: [
    sc({ id: 'magnets', title: 'Magnets across the filings', model: 'our example: two heaps of three, rate 0.05', cam: camHigh, beats: [
      B('Two heaps of filings; for each in turn the nearer magnet slides toward it.', 'competitive learning'),
      B(`After 200 passes the magnets rest at ${DV.W[0]} and ${DV.W[1]}.`),
      B(`Heap centres ${DV.means[0]}, ${DV.means[1]}: a constant rate leaves a jitter.`),
      B(`A magnet at (5, 5) never wins; the other settles at ${DV.lone}.`, 'dead unit'),
      B(`Reversed order gives ${DV.rev[0]} and ${DV.rev[1]}: the result depends on order.`),
    ] }),
    sc({ id: 'compass', title: 'A compass among the filings', model: 'our example: eleven points along a diagonal, η = 0.01', cam: camHigh, beats: [
      B('Plain Hebb, w ← w + ηyx, then rescaled to length 1.'),
      B('For small η that rescaling multiplies by 1 − ηy², to first order.'),
      B('Multiply and drop η²: Δw = ηy(x − yw), Hebb minus a gated decay.', 'Oja\'s rule'),
      B(`From (1, 0), 2000 passes: ${DV.oja}, length ${DV.len}.`),
      B(`Plain Hebb from the same start: length ${DV.hebb} after 50 passes.`, 'unbounded growth'),
    ] }),
    sc({ id: 'poles', title: 'Two rests, one stable', model: 'our example: the same eleven points', cam: camHigh, beats: [
      B('Averaged over the inputs: dw/dt = Cw − (wᵀCw)w, C their correlations.'),
      B('At rest Cw = (wᵀCw)w: an eigenvector of C, of length 1.'),
      B(`Eigenvalues ${DV.l[0]} along (1, 1) and ${DV.l[1]} along (1, −1).`),
      B(`Linearised rates on the top one ${DV.top.join(', ')}; on the other ${DV.minor.join(', ')}.`, 'principal component'),
      B('Started near the minor axis, the needle swings to the major one.'),
    ] }),
    sc({ id: 'chalkboard', title: 'A board and a cabinet of slates', model: 'our toy network: 2 inputs, 8 hidden units, one seed', beats: [
      B('Our toy network learns task A on one board of shared weights.', 'back propagation'),
      B(`A: ${V.FORGET.bpA} percent right; after task B alone, B ${V.FORGET.bpB}, A only ${V.FORGET.bpA2}.`, 'catastrophic forgetting'),
      B('B\'s error moves every weight, those that served A too.'),
      B(`A matching categoriser opens new slates: ${V.FORGET.c1} after A, ${V.FORGET.c2} after B.`, 'prototype'),
      B(`It keeps A at ${V.FORGET.artA} and B at ${V.FORGET.artB}: stable yet still plastic.`),
      B('Another remedy stiffens the weights that mattered for old tasks.'),
    ] }),
  ],
}, OBJ, PAT));

// ---- the sets -------------------------------------------------------------------------------------------------------------------------------
const P2 = (a, b) => [0.12 + 0.62 * a, 0.15 + 1.15 * b];
const magnetsSet = set('mg', (l) => {
  const b = beatOf(l, T5); const k = Math.min(STEPS.length - 1, Math.floor(cl((l - 0.6) * 3.2, 0, 1e9)));
  const W = b >= 1 ? (b === 4 ? REV.W : COMP.W) : STEPS[k].W; const dead = b === 3;
  const Ws = dead ? [[5, 5], DEAD.W[1]] : W; const pick = b === 0 && STEPS[k].p >= 0 ? PTS[STEPS[k].p] : null;
  return [
    floor('mg-floor'), ...table('mg-t'), filings('mg-f', PTS.map(([a, c]) => at(a, c))),
    ...(dead ? magnet('mg-far', at(1.32, 1.32)) : magnet('mg-a', at(...W[0]))), ...magnet('mg-b', at(...Ws[1])),
    ...(pick ? [{ id: 'mg-pick', kind: 'spheres', material: 'gold', channel: 3, points: [at(pick[0], pick[1], 0.05)], radius: 0.035, g: 10, float: 'a gilt marker over the filing picked now' }] : []),
    ...plotBoard('mg'), baseLine('mg-base'),
    gold('mg-pts', PTS.map(([a, c]) => bP(...P2(a, c), 1, 0.04)), { r: 0.03 }),
    { id: 'mg-protos', kind: 'spheres', material: 'brass', channel: 3, points: (dead ? [DEAD.W[1]] : W).map(([a, c]) => bP(...P2(a, c), 1, 0.07)), radius: 0.055, g: 30, float: 'brass prototypes held taut on the woven sheet' },
    curve('mg-trail', STEPS.slice(0, b >= 1 ? STEPS.length : k + 1).map((s) => P2(...s.W[0])), { straight: true, material: 'chalk', thick: 0.006 }),
    say('mg-r0', dead ? 'far magnet: no wins, never moves' : `${vec(W[0], 3)}  ${vec(W[1], 3)}`, 0),
    say('mg-r1', b === 4 ? 'the same points, the order reversed' : dead ? 'the other: a prototype for neither' : 'nearer magnet moves 5% of the way', 1),
    ...slate('mg-pf', l, T5, [[0, 'j = nearest;  zⱼ += 0.05 (x − zⱼ)'], [1, `${DV.W[0]},  ${DV.W[1]}`], [2, `means ${DV.means[0]},  ${DV.means[1]}`], [3, `(5, 5) never nearest;  ${DV.lone}`], [4, `reversed:  ${DV.rev[0]}`], [4, `           ${DV.rev[1]}`]], { h: 0.15 }),
  ];
}, (l) => [
  lab('far', 'at (5, 5): off this table\'s scale', [TB.X + 0.3, top + 0.95, -0.6], { tone: 'gold', size: 'xs', alpha: win(l, 11.0, 11.6, 13.6, 13.9) }),
  lab('pts', 'gold: the filings; brass: the magnets', [PB.x0 + 1.0, TOP + 0.03, 0.45], { tone: 'light', size: 'xs', alpha: win(l, 4.4, 5.0, 10.2, 10.5) }),
  lab('brk', 'real filings move; here the magnet does', [TB.X, top + 1.15, 0.4], { tone: 'gold', size: 'xs', alpha: win(l, 1.0, 1.6, 3.4, 3.7) }),
]);
const OX = (v) => 0.5 + v / 4.0; const OY = (v) => 0.85 + v * 0.42; const CC = [0.6, 0.6];
const needleLen = (n) => 0.32 * Math.min(1.2, 1 + 0.06 * Math.log10(Math.max(1, n)));
const compassSet = set('cp', (l) => {
  const b = beatOf(l, T5); const hebb = b >= 4; const kk = Math.min(FLOW.length - 1, Math.round(cl((l - 0.6) * 0.5, 0, 6) / 0.02));
  const w = hebb ? HEBB.w : b >= 3 ? OJA.w : FLOW[kk].w; const len = Math.hypot(...w); const ang = Math.atan2(w[1], w[0]);
  return [
    floor('cp-floor'), ...table('cp-t'), filings('cp-f', OJA_DATA.map(([x, y]) => at(CC[0] + 0.33 * x, CC[1] + 0.33 * y)), 18, 0.035),
    ...compass('cp-c', CC, ang, needleLen(len) * (hebb ? 1.18 : 1)),
    ...plotBoard('cp'), baseLine('cp-base'),
    gold('cp-data', OJA_DATA.map(([x, y]) => bP(OX(x), OY(y), 1, 0.04)), { r: 0.03 }),
    curve('cp-w', [[0.5, OY(0)], [OX(1.6 * w[0] / Math.max(1, len)), OY(1.6 * w[1] / Math.max(1, len))]], { straight: true, material: 'brass', thick: 0.014 }),
    say('cp-r0', `w = (${fmt(w[0], hebb ? 1 : 4)}, ${fmt(w[1], hebb ? 1 : 4)})`, 0),
    say('cp-r1', `length ${fmt(len, hebb ? 1 : 4)}${hebb ? ': drawn capped' : ''}`, 1),
    ...slate('cp-pf', l, T5, [[0, 'y = w·x;  w ← (w + ηyx)/|w + ηyx|'], [1, '|w + ηyx|² = 1 + 2ηy² + O(η²)'], [1, '1/|w + ηyx| = 1 − ηy² + O(η²)'], [2, 'Δw = ηy (x − y w)'], [3, `${DV.oja},  |w| ${DV.len}`], [4, `Hebb: |w| = ${DV.hebb}`]], { h: 0.15 }),
  ];
}, (l) => [
  lab('brk', 'a real needle turns north', [TB.X, top + 1.05, 0.4], { tone: 'gold', size: 'xs', alpha: win(l, 1.0, 1.6, 3.4, 3.7) }),
  lab('ax', 'gold: the inputs; brass: the weights\' direction', [PB.x0 + 1.0, TOP + 0.03, 0.45], { tone: 'light', size: 'xs', alpha: win(l, 4.4, 5.0, 17.0, 17.3) }),
]);
const polesSet = set('pl', (l) => {
  const b = beatOf(l, T5); const swing = b >= 4; const k = swing ? Math.min(POLE.length - 1, Math.round(cl((l - T5[4] - 0.3) * 2, 0, 6) / 0.05)) : 0;
  const w = swing ? POLE[k].w : b >= 3 ? [0.7071, 0.7071] : b >= 2 ? [0.7071, -0.7071] : OJA.w; const ang = Math.atan2(w[1], w[0]);
  return [
    floor('pl-floor'), ...table('pl-t'), filings('pl-f', OJA_DATA.map(([x, y]) => at(CC[0] + 0.33 * x, CC[1] + 0.33 * y)), 18, 0.035),
    ...compass('pl-c', CC, ang, 0.32),
    ...plotBoard('pl'), baseLine('pl-base'),
    bars('pl-l', [1.6 * RATES[0].value / 1.8, 0, 1.6 * RATES[1].value / 1.8 + 0.004], { thick: 0.14, g: 60, material: 'thread', tint: '#e0b04a' }),
    txt('pl-b1', '(1, 1)', [PB.x0 + PB.w / 6, PB.base - 0.18, 0.0], { h: 0.13, ink: 'gold', align: 'center' }),
    txt('pl-b2', '(1, −1)', [PB.x0 + (5 * PB.w) / 6, PB.base - 0.18, 0.0], { h: 0.13, ink: 'chalk', align: 'center' }),
    say('pl-r0', `needle (${fmt(w[0], 3)}, ${fmt(w[1], 3)})`, 0),
    say('pl-r1', swing ? 'a nudge off the minor axis grows' : 'eigenvalues of C on the board', 1),
    ...slate('pl-pf', l, T5, [[0, `C = [[${DV.C[0].join(', ')}], [${DV.C[1].join(', ')}]]`], [1, 'Cw = λw,  λ = wᵀCw = λ|w|²'], [2, `λ ${DV.l[0]},  ${DV.l[1]}`], [3, 'across λⱼ − λₖ,  along −2λₖ'], [4, 'L = −wᵀCw/wᵀw never rises']], { h: 0.15 }),
  ];
}, (l) => [lab('bars', 'gold bars: the two eigenvalues of C', [PB.x0 + 1.0, TOP + 2.75, 0.45], { tone: 'light', size: 'xs', alpha: win(l, 7.8, 8.4, 13.6, 13.9) })]);

// the chalk board: fifty task A points as ticks while they are answered right, the cabinet's slates as categories
const BDX = -4.6; const BDY = TOP + 1.1; const CAB = -3.0;
const ticks = (id, n, x0, color) => (n > 0 ? [{ id, kind: 'tubes', material: 'chalk', channel: 3, tint: color, straight: true, thick: 0.008, g: 6 * n, float: 'chalk ticks drawn on the board', paths: range(n).map((i) => { const x = x0 + 0.11 * (i % 10); const y = BDY + 0.35 - 0.15 * Math.floor(i / 10); return [[x, y, 0.2], [x + 0.03, y - 0.04, 0.2], [x + 0.08, y + 0.05, 0.2]]; }) }] : []);
const chalkSet = set('ck', (l) => {
  const b = beatOf(l, T6); const u = cl((l - T6[1] - 0.6) / 2, 0, 1); const aRight = b === 0 ? Math.round(50 * cl((l - 0.6) / 3, 0, 1)) : b === 1 ? Math.round(50 - 49 * u) : 1;
  const bRight = b >= 1 ? Math.round(50 * (b === 1 ? u : 1)) : 0; const cats = b >= 3 ? (l - T6[3] > 1.5 ? 9 : 5) : 0;
  const Bd = slateBoard('ck-sb', { pos: [BDX, BDY, 0.12], size: [1.2, 0.9], floorY: TOP });
  return [
    floor('ck-floor'), ...Bd.pieces,
    ...(b <= 2 ? [...ticks('ck-a', aRight, BDX - 0.55, '#f3efe6'), ...ticks('ck-b', bRight, BDX + 0.05, '#e0b04a')] : []),
    ...(b >= 3 ? [{ id: 'ck-cab', kind: 'slab', material: 'wood', channel: 1, tint: '#4f3a28', pos: [CAB, TOP + 0.65, 0.1], size: [0.6, 1.2, 0.36], g: 80 },
      ...range(cats).map((i) => ({ id: `ck-sl${i}`, kind: 'slab', material: 'stone', channel: 2, tint: i < 5 ? '#3b3f44' : '#5a5f66', pos: [CAB, TOP + 0.2 + 0.11 * i, 0.38], size: [0.52, 0.0001, 0.08], g: 12, float: 'a slate resting on its cabinet runner' }))] : []),
    ...plotBoard('ck'), baseLine('ck-base'),
    bars('ck-acc', b >= 3 ? [0.012 * 100, 0.012 * 100, 0, 0.012 * 100, 0.012 * 100] : [0.012 * Number(V.FORGET.bpA), b >= 1 ? 0.012 * Number(V.FORGET.bpB) : 0.004, 0, b >= 1 ? 0.012 * Number(V.FORGET.bpA2) : 0.004, 0.004], { thick: 0.1, g: 60, material: 'thread', tint: '#e0b04a' }),
    say('ck-r0', b >= 3 ? `slates: ${cats}` : `task A ticks: ${aRight} of 50`, 0),
    say('ck-r1', b >= 3 ? 'a new slate only when none matches' : b >= 1 ? 'task B written over the same board' : 'one board: shared weights', 1),
    ...slate('ck-pf', l, T6, [[0, 'one set of weights for every task'], [1, `A ${V.FORGET.bpA} → ${V.FORGET.bpA2};  B ${V.FORGET.bpB}`], [2, 'Δw ∝ −∂E_B/∂w  for all w'], [3, `categories ${V.FORGET.c1} → ${V.FORGET.c2}`], [4, `A ${V.FORGET.artA},  B ${V.FORGET.artB}`], [5, 'stiffen what mattered']].map(([k, s]) => [k, s.replace('E_B', 'E(B)')]), { h: 0.15 }),
  ];
}, (l) => [
  lab('acc', 'percent right: A, B, then A again after B', [PB.x0 + 1.0, TOP + 0.03, 0.45], { tone: 'light', size: 'xs', alpha: win(l, 4.4, 5.0, 10.2, 10.5) }),
  lab('acc2', 'the categoriser: A and B, then A and B again', [PB.x0 + 1.0, TOP + 0.03, 0.45], { tone: 'light', size: 'xs', alpha: win(l, 11.4, 12.0, 17.0, 17.3) }),
  lab('brk', 'chalk is wiped stroke by stroke; a weight change touches all', [BDX, TOP + 2.3, 0.6], { tone: 'gold', size: 'xs', alpha: win(l, 7.8, 8.4, 10.2, 10.5) }),
]);

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'Standard mathematics in our own words: competitive learning and the dead unit, the dependence on order, Oja\'s rule derived from Hebb plus normalisation, its averaged flow, fixed points and their linearised rates, its Lyapunov function, and catastrophic forgetting against matched categories, worked from our own synthesis; W. Gerstner, W. M. Kistler, R. Naud and L. Paninski, Neuronal Dynamics (open online), 19.3, for plain Hebb turning the weights toward the first principal component while their length grows without bound, and competitive learning placing each winner at the centre of mass of a cluster; J. Kirkpatrick and others, Overcoming catastrophic forgetting in neural networks (PNAS 2017, open on PubMed Central), for forgetting as weights important to an old task being changed for a new one, and the remedy of stiffening those weights; Wikipedia (CC BY-SA 4.0), Oja\'s rule and Catastrophic interference; how the shown things are built: Wikipedia (CC BY-SA 4.0), Blackboard (a slate or dark painted board, a chalk tray below) and Compass (a magnetised needle balanced on a pivot)',
  href: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5380101/',
  note: 'No text or figure of Conscious Mind, Resonant Brain is reproduced. Every value is computed by learning.js (competitive, oja, ojaFlow), rf21-film.js (the linearised rates) and learn.js (the forgetting toy). Ours: the clusters, the starts, the rate, the diagonal points and the small network. Real filings move to magnets and real needles to the north: the breaks are said on screen.',
});
export const CAST = Object.freeze([
  part('competitive learning', 'magnet', 'iron', 'magnets',
    'for each filing in turn the nearer magnet slides 5 percent of the way to it; after 200 passes the magnets rest at (1.002, 0.098) and (0.102, 1.002), by the heaps\' centres; one placed at (5, 5) never moves', 'a wooden table, two heaps of iron filings, small iron magnets with brass caps',
    'rf21d1.magnets', 'Real filings move to magnets; here a rule moves the magnet toward the filing.'),
  part('Oja\'s rule', 'compass needle', 'iron', 'compass',
    'the needle is the weight vector: it swings from (1, 0) to (0.7077, 0.7065) and keeps length 1.0000, while plain Hebb\'s grows to 12060.4', 'a flat brass compass ring with an iron needle on a pivot among filings on a diagonal',
    'rf21d1.compass', 'A real needle turns to the north, whatever the filings; this one turns to the filings\' long axis by the rule.'),
  part('stable and unstable rests', 'compass needle', 'brass', 'poles',
    'pointing along (1, −1) the needle rests but a nudge grows at rate 1.7950; along (1, 1) every nudge dies, at rates −1.7950 and −3.6000', 'the same compass started near the minor axis',
    'rf21d1.compass', 'A real needle has inertia and swings past; the averaged rule creeps without overshoot.'),
  part('forgetting', 'chalk board', 'chalk', 'chalkboard',
    'task A\'s ticks vanish as task B is written over the same board, 50 to 1 of 50; beside it a cabinet gains slates, 5 to 9, and keeps both tasks', 'a slate board on an easel and a wooden cabinet of slates',
    'rf21d1.chalkboard', 'Chalk is wiped stroke by stroke, while a weight change touches every stored pattern at once; and a cabinet that grows for ever is not free.'),
]);

export const SETS = Object.freeze(gl({ magnets: magnetsSet, compass: compassSet, poles: polesSet, chalkboard: chalkSet }, PLAY, OBJ, PAT));
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
void _gl; void FG;

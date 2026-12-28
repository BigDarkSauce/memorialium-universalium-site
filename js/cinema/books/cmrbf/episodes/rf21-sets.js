/**
 * Film rf21 (book cmrbf): its first seven scenes as sets for the shared dive kit (meadow, runaway, regrow, seal, stamps, prototype,
 * lantern). A path sinks as deep as the computed weight, a wax column stands at the instar's computed value, the candle burns
 * exactly while the gate is open, the winner's candle is the one the competitive run chose, the moulds fill to the outstar's
 * weights, and the board plots the same values. Slates carry the derivations, one line a caption.
 */
import { set, lab, win, floor, TOP, range, clamp01, plotBoard, curve, bars, baseLine, PB, bP, meadow, steps, MD, mdTop, tablet, WT, lanternRow, LN, lnX } from './rf21-kit.js';
import { slate } from './rf07-sets.js';
import { T5, T6 } from './rf21-play.js';
import { beatOf } from './rf14-sets.js';
import { say, gold } from './rf19-sets.js';
import * as V from './rf21-values.js';

const fmt = V.fmt; const L = V.L; const F = V.F; const Lr = V.Lr;
export { say, gold };
const cl = (x, a, b) => Math.min(b, Math.max(a, x));
const PX = -4.15; const PX2 = -3.35; // the path, and a second path
const pathLab = (id, s, l, a, b) => lab(id, s, [MD.X0 + 1.4, mdTop + 0.95, 0.85], { tone: 'light', size: 'xs', alpha: win(l, a, a + 0.6, b, b + 0.3) });
const boardLab = (id, s, l, a, b, tone = 'light') => lab(id, s, [PB.x0 + 1.0, TOP + 0.03, 0.45], { tone, size: 'xs', alpha: win(l, a, a + 0.6, b, b + 0.3) });

// ================================================ meadow: Hebb's rule ======================================================================
/** Model time of the meadow at film moment l: 0 … 100 over the scene. */
export const meadowTime = (l) => cl((l - 0.6) * 6.6, 0, 100);
const meadowSet = set('md', (l) => {
  const tm = meadowTime(l); const z = L.hebb(V.ETA, tm);
  return [
    floor('md-floor'), ...meadow('md-m', [{ x: PX, depth: z / 10 }]), ...steps('md-steps', PX, z / 10, 1.6 * z),
    ...plotBoard('md'), baseLine('md-base'),
    curve('md-z', [[0, 0], [tm / 100, 0.14 * z]], { straight: true, material: 'thread', tint: '#e0b04a', thick: 0.012 }),
    gold('md-now', [bP(tm / 100, 0.14 * z, 1, 0.05)], { r: 0.045 }),
    say('md-r0', `t = ${fmt(tm, 0)}:  z = ${fmt(z, 2)}`, 0),
    say('md-r1', 'the path\'s depth is the weight z', 1),
    ...slate('md-pf', l, T5, [[0, 'use strengthens the link'], [1, 'dz/dt = η x y'], [2, 'needs only x, y and z'], [3, 'x = y = 1:  z = η t'], [3, `z = ${V.HEBB.z.join(', ')}`], [4, 'x, y ≥ 0  ⇒  dz/dt ≥ 0']], { h: 0.15 }),
  ];
}, (l) => [
  pathLab('depth', 'path depth: the weight, 0 to 10', l, 1.0, 13.6),
  boardLab('z', 'gold: z against t, 0 to 100', l, 14.4, 17.0),
]);

// ================================================ runaway: feedback and ceilings ===========================================================
const RU = { fb: (l) => cl((l - 0.6) * 15, 0, 100), cap: (l) => cl((l - T5[2] - 0.3) * 3.0, 0, 20), soft: (l) => cl((l - T5[4] - 0.2) * 9, 0, 30) };
const LOG = (z) => 0.42 * Math.log10(z / 0.1); // 0.1 … 2202.65: 0 … 1.82 on the board
const runawaySet = set('ru', (l) => {
  const b = beatOf(l, T5); let z; let depth; let pts;
  if (b <= 1) { const t = RU.fb(l); z = L.hebbFeedback(0.1, V.ETA, t); depth = clamp01(Math.log10(z / 0.1) / Math.log10(22026.5)); pts = [curve('ru-fb', range(81).map((i) => { const s = (t * i) / 80; return [s / 100, LOG(L.hebbFeedback(0.1, V.ETA, s))]; }), { material: 'thread', tint: '#e0b04a', thick: 0.012 }), gold('ru-now', [bP(t / 100, LOG(z), 1, 0.05)], { r: 0.045 })]; }
  else {
    const soft = b === 4; const t = soft ? RU.soft(l) : RU.cap(l); z = soft ? F.softBound(V.ETA, t) : V.ceilAt(t); depth = z;
    pts = [curve('ru-cap', range(61).map((i) => { const s = (20 * i) / 60; return [s / 30, 1.3 * V.ceilAt(s)]; }), { material: 'chalk', thick: 0.009 }),
      curve('ru-one', [[0, 1.3], [1, 1.3]], { straight: true, material: 'brass', thick: 0.006 }),
      ...(soft ? [curve('ru-soft', range(61).map((i) => { const s = (t * i) / 60; return [s / 30, 1.3 * F.softBound(V.ETA, s)]; }), { material: 'thread', tint: '#e0b04a', thick: 0.012 })] : []),
      gold('ru-now', [bP(t / 30, 1.3 * z, 1, 0.05)], { r: 0.045 })];
  }
  return [
    floor('ru-floor'), ...meadow('ru-m', [{ x: PX, depth }]), ...steps('ru-steps', PX, depth, 2 + 14 * depth),
    ...plotBoard('ru'), baseLine('ru-base'), ...pts,
    say('ru-r0', `z = ${fmt(z, z < 10 ? 4 : 2)}`, 0),
    say('ru-r1', b <= 1 ? 'a deeper path draws more walkers' : b === 4 ? 'soft bound: slower near the floor' : 'a stone floor at depth 1', 1),
    ...slate('ru-pf', l, T5, [[0, 'y = z x:  dz/dt = η x² z'], [1, `z = z₀ e^(ηx²t):  ${R(0)}, ${R(1)}, ${R(2)}`], [2, 'hard bound: z = min(ηt, 1)'], [2, `z(5) = ${V.RUN.z5};  1 at t = ${V.RUN.reach}`], [3, 'all used weights equal: no shares'], [4, 'dz/dt = η(1 − z):  1 − e^(−ηt)'], [4, `z(10) = ${V.RUN.soft10}`]], { h: 0.15 }),
  ];
}, (l) => [
  boardLab('log', 'gold: z on a log scale, 0.1 to 2202.65', l, 1.0, 6.8),
  boardLab('cap', 'chalk: the hard bound; brass: depth 1', l, 7.8, 13.6),
  boardLab('soft', 'gold: the soft bound, t up to 30', l, 14.4, 17.0),
]);
const R = (i) => V.RUN.fb[i];

// ================================================ regrow: decay, gating, normalisation ======================================================
/** Walkers on the gated path: bursts of use (y = 1) on [0, 1.2) and [2.8, 3.6) of the model clock, none otherwise. */
const BURSTS = [[0, 1.2], [2.8, 3.6]];
const gatedAt = (t) => { let z = 0; let s = 0; for (const [a, b] of BURSTS) { if (t <= a) break; z = 1 - (1 - z) * Math.exp(-(Math.min(t, b) - Math.max(s, a))); s = b; } return z; };
const passiveAt = (t) => (t <= 5 ? F.decayOn(t) : F.decayOff(F.decayOn(5), t - 5));
const C = [[0.9025, 0.8975], [0.8975, 0.9025]];
const OJA = L.ojaFlow(C, [1, 0], { dt: 0.02, T: 6 });
const OJA_DATA = range(11).map((i) => { const k = i - 5; const s = k % 2 ? 1 : -1; return [k * 0.3 + 0.05 * s, k * 0.3 - 0.05 * s]; });
const regrowSet = set('rg', (l) => {
  const b = beatOf(l, T6); const tm = cl((l - 0.6) * 0.75, 0, 8); const tg = cl((l - T6[3] - 0.2) * 1.2, 0, 4.2);
  const z = passiveAt(tm); const zg = b >= 3 ? gatedAt(tg) : 0; const walking = BURSTS.some(([a, c]) => tg >= a && tg < c);
  const oja = b >= 4; const k = Math.min(OJA.length - 1, Math.round(cl((l - T6[4] - 0.3) * 0.9, 0, 6) / 0.02)); const w = OJA[k].w;
  const OX = (v) => 0.5 + v / 4.0; const OY = (v) => 0.85 + v * 0.42;
  return [
    floor('rg-floor'), ...meadow('rg-m', [{ x: PX, depth: z }, ...(b >= 3 ? [{ x: PX2, depth: zg }] : [])]),
    ...steps('rg-steps', PX, z, tm < 5 ? 10 : 0), ...(b >= 3 ? steps('rg-steps2', PX2, zg, 8) : []),
    ...plotBoard('rg'), baseLine('rg-base'),
    ...(oja ? [gold('rg-data', OJA_DATA.map(([x, y]) => bP(OX(x), OY(y), 1, 0.04)), { r: 0.03 }),
      curve('rg-axes', [[[0.06, OY(0)], [0.94, OY(0)]], [[0.5, 0.25], [0.5, 1.45]]], { straight: true, thick: 0.004 }),
      curve('rg-w', [[0.5, OY(0)], [OX(1.6 * w[0]), OY(1.6 * w[1])]], { straight: true, material: 'brass', thick: 0.014 })]
      : [curve('rg-pass', range(81).map((i) => { const s = (tm * i) / 80; return [s / 8, 1.3 * passiveAt(s)]; }), { material: 'chalk', thick: 0.009 }),
        ...(b >= 3 ? [curve('rg-gate', range(61).map((i) => { const s = (tg * i) / 60; return [s / 8, 1.3 * gatedAt(s)]; }), { material: 'thread', tint: '#e0b04a', thick: 0.012 })] : []),
        gold('rg-now', [bP(tm / 8, 1.3 * z, 1, 0.05)], { r: 0.04 })]),
    say('rg-r0', oja ? `weights (${fmt(w[0], 3)}, ${fmt(w[1], 3)}), length ${fmt(Math.hypot(w[0], w[1]), 3)}` : b >= 3 ? `gated path ${fmt(zg, 3)}${walking ? ': walkers' : ': no walkers, kept'}` : `z = ${fmt(z, 4)}`, 0),
    say('rg-r1', oja ? 'Oja\'s weights turn onto the long axis' : tm < 5 ? 'walkers wear it; grass regrows' : 'no walkers: the grass returns', 1),
    ...slate('rg-pf', l, T6, [[0, 'dz/dt = −z + x y'], [1, `xy = 1:  1 − e^(−t),  ${V.REGROW.on5} at 5`], [2, `xy = 0:  × e^(−t):  ${V.REGROW.off3}`], [3, 'dz/dt = y (x − z):  y = 0 keeps z'], [4, 'Δw = η y (x − y w)'], [5, 'ends on the top eigenvector of C']], { h: 0.15 }),
  ];
}, (l) => [
  boardLab('pass', 'chalk: passive decay; gold: the gated path', l, 4.4, 13.6),
  boardLab('oja', 'gold: the inputs; brass: the weights', l, 14.4, 20.4),
]);

// ================================================ seal: the instar as gated steepest descent =================================================
const TX = -4.1; const TZ = 0.15;
export const sealTime = (l) => cl((l - 1.0) * 0.23, 0, 3);
const sealSet = set('sl', (l) => {
  const b = beatOf(l, T6); const off = b >= 5; const tm = sealTime(l); const z = off ? 0.3 : Lr.gsd(0, 1, 1, 1, tm);
  const T = tablet('sl-tb', TX, TZ, [z], [1], off ? 0 : 1, { w: 0.8 });
  return [
    floor('sl-floor'), ...T.pieces,
    ...plotBoard('sl'), baseLine('sl-base'),
    curve('sl-one', [[0, 1.4], [1, 1.4]], { straight: true, material: 'brass', thick: 0.005 }),
    ...(off ? [curve('sl-kept', [[0, 0.42], [1, 0.42]], { straight: true, material: 'thread', tint: '#e0b04a', thick: 0.012 })]
      : [curve('sl-z', range(61).map((i) => { const s = (tm * i) / 60; return [s / 3, 1.4 * Lr.gsd(0, 1, 1, 1, s)]; }), { material: 'thread', tint: '#e0b04a', thick: 0.012 }),
        ...(b >= 4 ? [curve('sl-half', [[Math.LN2 / 3, 0], [Math.LN2 / 3, 0.7]], { straight: true, material: 'chalk', thick: 0.006 })] : []),
        gold('sl-now', [bP(tm / 3, 1.4 * z, 1, 0.05)], { r: 0.045 })]),
    say('sl-r0', off ? `candle out: z stays ${fmt(z, 4)}` : `t = ${fmt(tm, 2)}:  z = ${fmt(z, 4)}`, 0),
    say('sl-r1', off ? 'the stamp presses; cold wax keeps' : 'the wax creeps toward the tooth', 1),
    ...slate('sl-pf', l, T6, [[0, 'dz/dt = f (S − z)'], [1, 'E = Σ (S − z)²/2'], [1, '∂E/∂z = −(S − z):  dz/dt = −f ∇E'], [2, 'linear:  z = h + (z₀ − h) e^(−Mft)'], [3, `${S(1)}, ${S(2)}, ${S(3)}, ${S(4)}`], [4, `half:  e^(−Mft) = ½,  t = ${V.SEAL.half}`], [5, `f = 0:  dz/dt = 0,  z = ${V.SEAL.kept}`]], { h: 0.15 }),
  ];
}, (l) => [
  boardLab('z', 'gold: the wax z, t 0 to 3; brass: the target 1', l, 11.0, 17.0),
  lab('tooth', 'the stamp\'s tooth: the target', [TX + 0.75, WT.TRAY + 1.2, 0.5], { tone: 'light', size: 'xs', alpha: win(l, 1.0, 1.6, 6.8, 7.1) }),
]);
const S = (i) => V.SEAL.z[i];

// ================================================ stamps: what an instar stores ============================================================
const A3 = [0.6, 0.3, 0.1];
const altAt = (tm) => { const k = Math.floor(tm / 0.2); let z = k ? Lr.alternation({ cycles: Math.min(40, k) }) : [0.2, 0.2, 0.2]; const r = tm - 0.2 * k; if (k < 40) { z = Lr.instar(z, [1, 0, 0], 1, Math.min(0.1, r)); if (r > 0.1) z = Lr.instar(z, [0, 1, 0], 1, r - 0.1); } return { z, first: r < 0.1 }; };
const ALT_TRACE = range(41).map((k) => (k ? Lr.alternation({ cycles: k }) : [0.2, 0.2, 0.2]));
const stampsSet = set('sp', (l) => {
  const b = beatOf(l, T6); let z; let target = A3; let pts;
  if (b <= 1) {
    const tm = cl((l - 0.6) * 0.5, 0, 3); z = Lr.instar([0, 0, 0], A3, 1, tm);
    pts = range(3).map((i) => curve(`sp-c${i}`, range(41).map((j) => { const s = (tm * j) / 40; return [s / 3, 2 * Lr.instar([0, 0, 0], A3, 1, s)[i]]; }), { material: i ? 'chalk' : 'thread', tint: i ? undefined : '#e0b04a', thick: i ? 0.008 : 0.012 }));
  } else if (b <= 3) {
    const tm = cl((l - T6[2] - 0.2) * 1.2, 0, 8); const a = altAt(tm); z = a.z; target = a.first ? [1, 0, 0] : [0, 1, 0];
    const kk = Math.min(40, Math.floor(tm / 0.2));
    pts = [0, 1].map((i) => curve(`sp-a${i}`, range(kk + 1).map((k) => [k / 40, 1.6 * ALT_TRACE[k][i]]), { material: i ? 'chalk' : 'thread', tint: i ? undefined : '#e0b04a', thick: 0.01 })).concat([curve('sp-mid', [[0, 0.8], [1, 0.8]], { straight: true, material: 'brass', thick: 0.004 })]);
  } else {
    z = A3;
    pts = b === 4 ? [bars('sp-rec', [0, 1, 2, 3].map((s) => 1.3 * F.recency(1, s)), { thick: 0.12, g: 60, material: 'thread', tint: '#e0b04a' })]
      : [bars('sp-cos', F.scores(A3, [A3, [1, 0, 0], [1, 1, 1], [0.1, 0.3, 0.6]]).map((c) => 1.3 * c), { thick: 0.12, g: 60, material: 'thread', tint: '#e0b04a' })];
  }
  const T = tablet('sp-tb', TX, TZ, z, target, b <= 3 ? 1 : 0);
  return [
    floor('sp-floor'), ...T.pieces, ...plotBoard('sp'), baseLine('sp-base'), ...pts,
    say('sp-r0', `z = ${V.vec(z)}`, 0),
    say('sp-r1', b <= 1 ? 'the stamp (0.6, 0.3, 0.1) presses' : b <= 3 ? `stamp ${target[0] ? '(1, 0, 0)' : '(0, 1, 0)'} presses` : 'learned: the candle is out', 1),
    ...slate('sp-pf', l, T6, [[0, 'zᵢ = Sᵢ (1 − e^(−t))'], [1, `t = 3:  ${V.STAMPS.t3}`], [2, '(1, 0, 0), (0, 1, 0) every 0.1'], [2, `40 cycles:  ${V.STAMPS.a40}`], [3, 'q = e^(−0.1):  q/(1 + q),  1/(1 + q)'], [4, 'z(t) = ∫ f e^(−f(t−s)) S(s) ds'], [5, 'u·w = cos θ ≤ 1  (Cauchy-Schwarz)']], { h: 0.15 }),
  ];
}, (l) => [
  boardLab('c', 'gold: z₁; chalk: z₂ and z₃, t 0 to 3', l, 1.0, 6.8),
  boardLab('a', 'gold: z₁, chalk: z₂ over 40 cycles', l, 7.8, 13.6),
  boardLab('rec', 'gold: weight of inputs 0 to 3 old', l, 14.4, 17.0),
  boardLab('cos', 'cosines: learned, (1, 0, 0), flat, reversed', l, 17.8, 20.4),
]);

// ================================================ prototype: winner-take-all and ART ======================================================
/** The competitive run, one sample per point presented: prototypes after each and the winner. */
const COMP_RUN = (() => {
  let W = [[0.6, 0.5], [0.5, 0.6]]; const out = [{ W, win: 0 }];
  for (let e = 0; e < 8; e += 1) for (const p of V.CLUSTERS) { const d = W.map((w) => (w[0] - p[0]) ** 2 + (w[1] - p[1]) ** 2); const j = d[0] <= d[1] ? 0 : 1; W = W.map((w, i) => (i === j ? w.map((x, k) => x + 0.05 * (p[k] - x)) : w)); out.push({ W, win: j }); }
  return out;
})();
const FINAL = L.competitive(V.CLUSTERS, [[0.6, 0.5], [0.5, 0.6]], { rate: 0.05, epochs: 200 }).W;
// one prototype starts far off at (5, 5) and never wins: the other wins every point and settles between the clusters
const LONE = L.competitive(V.CLUSTERS, [[5, 5], [0.6, 0.5]], { rate: 0.05, epochs: 200 }).W[1];
const CX = (v) => 0.12 + v * 0.62; const CY = (v) => 0.15 + v * 1.15;
const bits = (s) => [...s].map((c) => (c === '1' ? 0.85 : 0.08));
const prototypeSet = set('pt', (l) => {
  const b = beatOf(l, T6); const pieces = [];
  if (b <= 3) {
    const k = Math.min(COMP_RUN.length - 1, Math.floor(cl((l - 0.6) * 4, 0, 1e9))); const late = b >= 2; const W = late ? FINAL : COMP_RUN[k].W; const wn = late ? -1 : COMP_RUN[k].win;
    const dead = b === 3;
    pieces.push(...tablet('pt-a', -4.85, TZ, (dead ? LONE : W[0]).map((v) => v / 1.2), null, dead || wn === 0 ? 1 : 0, { w: 0.9 }).pieces, ...tablet('pt-b', -3.35, TZ, (dead ? [5, 5] : W[1]).map((v) => Math.min(1, v / 1.2)), null, wn === 1 ? 1 : 0, { w: 0.9 }).pieces);
    pieces.push(gold('pt-pts', V.CLUSTERS.map(([x, y]) => bP(CX(x), CY(y), 1, 0.04)), { r: 0.035 }),
      { id: 'pt-protos', kind: 'spheres', material: 'brass', channel: 3, points: (dead ? [LONE] : W).map(([x, y]) => bP(CX(x), CY(y), 1, 0.07)), radius: 0.06, g: 30, float: 'brass prototypes held taut on the woven sheet' },
      ...(dead ? [curve('pt-off', [[0.8, 1.5], [0.97, 1.75]], { straight: true, material: 'chalk', thick: 0.012 })] : []));
  } else {
    const fast = cl((l - T6[4] - 1.2) / 1.5, 0, 1); const w0 = bits(V.AND.w); const w1 = bits(V.AND.out); const w = w0.map((v, i) => v + (w1[i] - v) * fast);
    pieces.push(...tablet('pt-a', -4.1, TZ, w, bits(V.AND.I), fast < 1 ? 1 : 0, { w: 1.5 }).pieces);
    pieces.push(bars('pt-I', bits(V.AND.I).map((v) => 0.5 * v + 0.004), { thick: 0.1, g: 60, material: 'chalk', base: PB.base + 0.9 }), bars('pt-w', w.map((v) => 0.5 * v + 0.004), { thick: 0.1, g: 60, material: 'thread', tint: '#e0b04a' }));
  }
  return [
    floor('pt-floor'), ...pieces, ...plotBoard('pt'), baseLine('pt-base'),
    say('pt-r0', b <= 3 ? (b === 3 ? 'started at (5, 5): never nearest' : 'the nearer prototype wins the point') : `w = ${V.AND.w}  →  ${V.AND.out}`, 0),
    say('pt-r1', b === 2 ? '200 passes done: both candles out' : b <= 3 ? 'only the winner\'s candle burns' : `input ${V.AND.I}: unexpected bits dropped`, 1),
    ...slate('pt-pf', l, T6, [[0, 'winner j:  fⱼ > 0;  others f = 0'], [1, 'zⱼ moves toward the input'], [2, `${V.PROTO.W[0]},  ${V.PROTO.W[1]}`], [3, `${V.PROTO.dead}: ${V.PROTO.deadWins} wins`], [3, `the other ends at ${V.PROTO.lone}`], [4, `${V.AND.I} AND ${V.AND.w} = ${V.AND.out}`], [5, 'learn only what matches']], { h: 0.15 }),
  ];
}, (l) => [
  boardLab('pts', 'gold: the points; brass: the prototypes', l, 1.0, 13.6),
  boardLab('bits', 'chalk: the input; gold: the prototype', l, 14.4, 20.4),
  lab('dead', 'a dead unit: (5, 5) lies off the board', [PB.x0 + 1.7, TOP + 2.45, 0.4], { tone: 'gold', size: 'xs', alpha: win(l, 11.4, 12.0, 13.6, 13.9) }),
]);

// ================================================ lantern: the outstar ====================================================================
const lanternSet = set('ln', (l) => {
  const b = beatOf(l, T5); const tm = cl((l - 0.6) * 0.42, 0, 4); const recall = b >= 4;
  const z = recall ? Lr.outstar([0, 0, 0], V.TARGETS, 1, 0.5, 4) : Lr.outstar([0, 0, 0], V.TARGETS, 1, 0.5, tm); const s = z.reduce((a, c) => a + c, 0) || 1;
  return [
    floor('ln-floor'), ...lanternRow('ln-row', 1, V.TARGETS, z, { c: recall ? 0 : 1, beams: true }),
    ...plotBoard('ln'), baseLine('ln-base'),
    ...(b <= 2 ? range(3).map((i) => curve(`ln-c${i}`, range(41).map((j) => { const t = (tm * j) / 40; return [t / 4, 1.4 * Lr.outstar([0, 0, 0], V.TARGETS, 1, 0.5, t)[i]]; }), { material: i ? 'chalk' : 'thread', tint: i ? undefined : '#e0b04a', thick: i ? 0.008 : 0.012 }))
      : [bars('ln-share', z.map((v) => 2.4 * (v / s)), { thick: 0.14, g: 60, material: 'thread', tint: '#e0b04a' })]),
    say('ln-r0', `z = ${V.vec(z)}`, 0),
    say('ln-r1', recall ? 'candles out: the lantern alone' : z.reduce((a, c) => a + c, 0) > 1e-9 ? `shares ${z.map((v) => fmt(v / s, 3)).join(', ')}` : 'shares –  (nothing learned yet)', 1),
    ...slate('ln-pf', l, T5, [[0, 'source j gates zⱼᵢ for all i'], [1, 'dzⱼᵢ/dt = M f(xⱼ)(xᵢ − zⱼᵢ)'], [2, 'zᵢ = xᵢ (1 − e^(−Mft))'], [2, `t = 4:  ${V.LANTERN.z}`], [3, 'zᵢ/Σz = xᵢ/Σx  at every t'], [4, 'recall:  sends zⱼᵢ f(xⱼ)']], { h: 0.15 }),
  ];
}, (l) => [
  boardLab('c', 'gold: z₁; chalk: z₂ and z₃, t 0 to 4', l, 1.0, 10.2),
  boardLab('s', 'gold bars: each mould\'s share', l, 11.0, 17.0),
  lab('lamp', 'the lantern: the source cell', [LN.LX + 0.75, TOP + 1.45, 0.4], { tone: 'light', size: 'xs', alpha: win(l, 1.0, 1.6, 6.8, 7.1) }),
]);
void lnX; void clamp01;

export const SETS1 = { meadow: meadowSet, runaway: runawaySet, regrow: regrowSet, seal: sealSet, stamps: stampsSet, prototype: prototypeSet, lantern: lanternSet };

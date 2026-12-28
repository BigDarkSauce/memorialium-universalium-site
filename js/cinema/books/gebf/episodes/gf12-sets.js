/**
 * Film gf12 (book gebf): the first six scenes as sets for the shared dive kit (turntable, induction, subset, closure, house,
 * refute). Every run is automata.runDfa, every split automata.pumpRefute or gf12-cinema (./gf12-values.js).
 */
import { headBead, set, lab, win, floor, proof, inksFor, txt, GROUND, clamp01, ease, lerp, SLATE, plaque, kerb, dial, lamp, pebble, chute, turnAngle, stopAngle, boardFrame, board, path, rooms, roomX, chalkMark, pawn, ledge, tile, tileX } from './gf12-kit.js';
import * as V from './gf12-values.js';

const range = (n) => Array.from({ length: n }, (_, k) => k);
const L = (xs) => xs.join(', ');

/** Where a dial's arm points at time l while it reads `states` (start first), one symbol at each of `times`. */
export function armAt(l, states, times, n, dur = 0.5) {
  let k = times.filter((t) => l >= t).length; if (!k) return stopAngle(states[0], n);
  k = Math.min(k, states.length - 1); return turnAngle(states[k - 1], states[k], n, (l - times[k - 1]) / dur);
}
/** How many symbols have been read by time l (a symbol counts once its turn is done). */
export const readAt = (l, times, dur = 0.5) => times.filter((t) => l >= t + dur).length;
const bitTimes = (t0, n, dt) => range(n).map((k) => t0 + k * dt);

// ================================================ turntable =============================================================
const DX = -2.7; const DY = -0.1;
const RUN_A = { w: V.RUNS[0].w, states: V.RUNS[0].states, times: bitTimes(12.9, 3, 1.0) };
const RUN_B = { w: V.RUNS[1].w, states: V.RUNS[1].states, times: bitTimes(16.7, 4, 0.55) };
/** The dial reading a run: arm, digits, the digit being read, pebble on the chute, the lamp. */
function dialRun(id, l, run, n, o = {}) {
  const arm = armAt(l, run.states, run.times, n); const k = readAt(l, run.times); const done = k === run.w.length;
  const D = dial(id, o.x ?? DX, o.y ?? DY, 0, n, arm, { digits: run.w, at: done ? -1 : run.times.filter((t) => l >= t - 0.5).length - 1, lit: o.lit ?? [0], w: o.w, H: o.H, R: o.R, from: o.from });
  const B = D.B; const a = B.at(-1.15, 0.85, 0.16); const b = [D.c[0] - 0.55, D.c[1] + 0.62, B.z + 0.16];
  const falling = run.times.map((t) => (l - (t - 0.5)) / 0.5).find((u) => u >= 0 && u < 1);
  const state = run.states[Math.min(k, run.states.length - 1)];
  return { D, pieces: [
    ...D.pieces,
    chute(`${id}c`, a, b, { from: o.from }),
    ...(falling !== undefined ? [pebble(`${id}p`, [lerp(a[0], b[0], falling), lerp(a[1], b[1], falling) + 0.08, a[2] + 0.06])] : []),
    ...lamp(`${id}l`, B, (o.w ?? 2.6) / 2 - 0.3, 0.55, done && (o.lit ?? [0]).includes(state), { from: o.from }),
    txt(`${id}-acc`, 'accept', [B.x + (o.w ?? 2.6) / 2 - 0.3, B.y + 0.28, B.z + 0.12], { h: 0.14, ink: 'gold', from: o.from }),
  ] };
}
const TT = ['M = (Q, Σ, δ, q₀, F)', 'Q = {0, 1, 2},  Σ = {0, 1}', 'δ total: one arrow per symbol', 'q₀ = 0,  F = {0}', 'δ(r, b) = (2r + b) mod 3', ...V.RUNS.map((r) => `${r.w}: ${L(r.trace)}, ${r.accepted ? 'accept' : 'reject'}`)];
const turntable = set('tt', (l) => {
  const run = l < 16.4 ? RUN_A : RUN_B;
  return [
    floor('tt-floor'),
    ...dialRun('ttd', l, run, 3).pieces,
    ...proof('tt-pf', SLATE, TT, { h: 0.15, froms: [0, 0, 1, 1, 2, 3, 4, 4], inks: inksFor(l, [0.4, 4.4, 8.4, 12.4, 16.4], [0, 0, 1, 1, 2, 3, 4, 4]) }),
  ];
}, (l) => [
  lab('stop', 'the arm\'s stop is the whole memory', [-2.7, GROUND + 3.4, 0.3], { tone: 'light', size: 'xs', alpha: win(l, 5.0, 5.6, 8.0, 8.4) }),
]);

// ================================================ induction =============================================================
const INDL = ['val(wb) = 2·val(w) + b', 'claim: δ*(0, w) = val(w) mod 3', 'base: δ*(0, ε) = 0 = val(ε) mod 3', 'step: δ*(0, wb) = δ(δ*(0, w), b)', '  = (2·(val(w) mod 3) + b) mod 3', '  = (2·val(w) + b) mod 3', '  = val(wb) mod 3   ∎', `checked: ${V.AGREE3.agree} of 256 numerals`, `0 to 5 use all ${V.COVER6} arrows`];
const induction = set('in', (l) => {
  const D = dial('ind', DX, DY, 0, 3, stopAngle(0, 3), { digits: '' });
  const a = D.B.at(-1.15, 0.85, 0.16); const b = [D.c[0] - 0.55, D.c[1] + 0.62, D.B.z + 0.16];
  return [
    floor('in-floor'),
    ...D.pieces,
    chute('indc', a, b),
    { id: 'in-pebbles', kind: 'spheres', material: 'stone', channel: 2, tint: '#d8d0c2', points: range(9).map((k) => [lerp(a[0], b[0], k / 9), lerp(a[1], b[1], k / 9) + 0.08, a[2] + 0.06]), radius: 0.06, g: 90, from: 4, float: 'pebbles waiting in the chute' },
    ...plaque('in-pl', -0.75, ['any length:', 'still three stops'], { z: 0.5, h: 0.13, ink: 'rust', from: 4 }),
    ...proof('in-pf', SLATE, INDL, { h: 0.15, froms: [0, 1, 2, 2, 2, 2, 2, 3, 3], inks: inksFor(l, [0.4, 4.4, 8.4, 12.4], [0, 1, 2, 2, 2, 2, 2, 3, 3]) }),
  ];
}, (l) => [
  lab('keeps', 'it keeps where it stopped, never the pebbles', [-2.7, GROUND + 3.4, 0.3], { tone: 'ember', size: 'xs', alpha: win(l, 17.0, 17.6) }),
]);

// ================================================ subset ===================================================================
const NB = boardFrame([-2.7, -0.05, 0], 3.2, 2.5);
const QS = [[-1.0, 0.65], [0.0, 0.65], [1.0, 0.65]];
const SUBP = V.ALL_SUBSETS.map((s, i) => [-1.2 + (i % 4) * 0.8, i < 4 ? -0.2 : -0.75]);
const SUBL = ['δ(q0, 0) = {q0, q1}', 'δ(q0, 1) = {q0},  δ(q1, 1) = {q2}', 'accept: some path ends in q2', 'Δ(S, a) = all δ(q, a), q in S', `reached: ${V.SUB.states.join(', ')}`, `  ${V.SUB.states.length} of ${V.ALL_SUBSETS.length} sets`, `${V.ENDS_CHECK.ok} of ${V.ENDS_CHECK.total} strings agree`];
const arrowOn = (id, B, a, b, o = {}) => { const ux = b[0] - a[0]; const n = Math.abs(ux) || 1; const s = [a[0] + 0.2 * Math.sign(ux), a[1]]; const e = [b[0] - 0.2 * Math.sign(ux), b[1]]; return [path(id, B, [s, e], o), { id: `${id}-head`, kind: 'spheres', ...headBead(o.material ?? 'chalk'), channel: 2, points: [B.at(e[0] - 0.04 * Math.sign(ux), e[1], 0)], radius: 0.045, g: 12, float: 'an arrow\'s head drawn on the board', ...(o.from !== undefined ? { from: o.from } : {}) }].map((p) => ({ ...p, ...(n ? {} : {}) })); };
const subsetSet = set('sb', (l) => {
  const lit = l >= 8.4;
  return [
    floor('sb-floor'),
    ...board('sbb', NB),
    ...QS.map(([u, v], i) => ({ id: `sbq${i}-disc`, kind: 'disc', material: i === 2 ? 'gold' : 'stone', channel: 2, tint: i === 2 ? undefined : '#d8d0c2', pos: NB.at(u, v, 0.07), radius: 0.14, thick: 0.06, g: 40, float: 'a counter on the face of an upright board' })),
    ...QS.map(([u, v], i) => txt(`sbq${i}-n`, `q${i}`, [NB.x + u, NB.y + v - 0.38, NB.z + 0.12], { h: 0.15, ink: i === 2 ? 'gold' : 'chalk' })),
    { id: 'sb-loop', kind: 'ring', material: 'thread', tint: '#e8e2d0', channel: 2, pos: NB.at(QS[0][0], QS[0][1] + 0.28, 0), radius: 0.13, thick: 0.014, g: 40, float: 'a loop drawn on the board' },
    txt('sb-loopw', '0, 1', [NB.x + QS[0][0] + 0.42, NB.y + QS[0][1] + 0.3, NB.z + 0.12], { h: 0.12 }),
    ...arrowOn('sb-a01', NB, QS[0], QS[1]), txt('sb-a01w', '0', [NB.x - 0.5, NB.y + 0.75, NB.z + 0.12], { h: 0.12 }),
    ...arrowOn('sb-a12', NB, QS[1], QS[2]), txt('sb-a12w', '1', [NB.x + 0.5, NB.y + 0.75, NB.z + 0.12], { h: 0.12 }),
    ...SUBP.map(([u, v], i) => { const on = lit && V.SUB.states.includes(V.ALL_SUBSETS[i]); return { id: `sbs${i}-lamp`, kind: 'spheres', material: on ? 'gold' : 'glass', channel: 2, ...(on ? {} : { tint: '#3a3f46' }), points: [NB.at(u, v, 0.1)], radius: 0.09, g: 20, from: 1, float: 'a lamp set in the board' }; }),
    ...SUBP.map(([u, v], i) => txt(`sbs${i}-w`, V.ALL_SUBSETS[i], [NB.x + u, NB.y + v - 0.28, NB.z + 0.12], { h: 0.125, ink: lit && V.SUB.states.includes(V.ALL_SUBSETS[i]) ? 'gold' : 'chalk', from: 1 })),
    ...proof('sb-pf', SLATE, SUBL, { h: 0.15, froms: [0, 0, 1, 2, 3, 3, 3], inks: inksFor(l, [0.4, 4.4, 8.4, 12.4], [0, 0, 1, 2, 3, 3, 3]) }),
  ];
}, (l) => [
  lab('lit', 'lit: the sets the machine can be in', [-2.7, GROUND + 3.4, 0.3], { tone: 'gold', size: 'xs', alpha: win(l, 9.0, 9.6, 12.0, 12.4) }),
]);

// ================================================ closure ==================================================================
const PW = V.PAIR_W;
const RUN3 = { w: PW, states: V.PAIR_RUN.a, times: bitTimes(5.0, 4, 0.7) }; const RUN2 = { w: PW, states: V.PAIR_RUN.b, times: bitTimes(5.0, 4, 0.7) };
const CLL = ['states: pairs (r, s)', 'δ((r, s), b) = (δ₃(r, b), δ₂(s, b))', 'accept: both at 0', `${V.SIX.states.length} pairs, ${V.AGREE6.agree} of 256 agree`, `${PW} = ${V.PAIR_RUN.n}: (${V.PAIR_RUN.a.at(-1)}, ${V.PAIR_RUN.b.at(-1)}), ${V.PAIR_RUN.accepted ? 'accept' : 'reject'}`, 'complement: F becomes Q \\ F', `  ${V.NOT3.agree} of 256 agree`, 'nondeterministic: can fail'];
const closure = set('cl', (l) => {
  const swap = l >= 8.4;
  const A = dialRun('cla', l, RUN3, 3, { x: -3.8, w: 1.95, R: 0.48, lit: swap ? [1, 2] : [0] });
  const Bd = dialRun('clb', l, RUN2, 2, { x: -1.4, w: 1.95, R: 0.48, lit: [0] });
  const k = readAt(l, RUN3.times);
  return [
    floor('cl-floor'),
    ...A.pieces, ...Bd.pieces,
    ...kerb('cl-pair', -3.4, -1.8, 0.75, [[-2.6, `pair (${RUN3.states[k]}, ${RUN2.states[k]})`, 'gold']], { h: 0.14 }),
    ...proof('cl-pf', SLATE, CLL, { h: 0.15, froms: [0, 0, 0, 1, 1, 2, 2, 3], inks: inksFor(l, [0.4, 4.4, 8.4, 12.4], [0, 0, 0, 1, 1, 2, 2, 3]) }),
  ];
}, (l) => [
  lab('swap', 'gold stops swapped: not divisible by 3', [-2.6, GROUND + 3.4, 0.3], { tone: 'gold', size: 'xs', alpha: win(l, 9.0, 9.6, 12.0, 12.4) }),
]);

// ================================================ house ====================================================================
const RX0 = -4.6; const HOUSE_T = bitTimes(9.0, 4, 1.0);
const HS = [0, ...V.A.runDfa(V.MOD3, V.HOUSE_W).trace];
/** The walker's floor point at time l: room by room as the word is read, then round the loop y again. */
function walkerAt(l) {
  let k = HOUSE_T.filter((t) => l >= t).length; let x = roomX(RX0, HS[0]);
  if (k) { k = Math.min(k, HS.length - 1); const u = ease((l - HOUSE_T[k - 1]) / 0.7); x = lerp(roomX(RX0, HS[k - 1]), roomX(RX0, HS[k]), u); }
  return [x, 0.05];
}
const HOUSEL = ['M has p states: p rooms', 'p symbols: p + 1 visits', 'pigeonhole: a room twice', `  ${V.HOUSE_W}: rooms ${L(V.SPLIT.states)}`, `x = ${V.SPLIT.x}, y = ${V.SPLIT.y}, z = ${V.SPLIT.z}`, 'y leads from the room to itself', ...V.PUMPED.map((p) => `  i = ${p.i}: ${p.w} = ${p.n}, ${p.accepted ? 'accept' : 'reject'}`)];
const house = set('hs', (l) => {
  const [wx, wz] = walkerAt(l); const twice = l >= HOUSE_T[2] + 0.6;
  return [
    floor('hs-floor'),
    ...rooms('hsr', RX0, 0, 3),
    { ...pawn('hsw', [wx, GROUND + 0.09, wz], { material: 'brass', s: 1.6 }), g: 90 },
    ...(twice ? chalkMark('hsm', roomX(RX0, V.SPLIT.state) + 0.25, -0.1) : []),
    ...(l >= 12.4 ? [{ id: 'hs-loop', kind: 'tubes', material: 'chalk', channel: 2, paths: [range(17).map((j) => { const a = Math.PI * (j / 16); return [lerp(roomX(RX0, 1), roomX(RX0, 2), 0.5) - 0.62 * Math.cos(a), GROUND + 0.105, 0.02 + 0.15 * Math.sin(a)]; })], thick: 0.026, g: 60, float: 'a chalk line drawn on the floor' }] : []),
    ...kerb('hsk', RX0, RX0 + 3.6, 0.85, [0, 1, 2].map((r) => [roomX(RX0, r), `room ${r}`, r === V.SPLIT.state && twice ? 'gold' : 'chalk']), { h: 0.15 }),
    ...plaque('hs-pl', -0.3, ['walker: the route', 'machine: its room'], { z: 1.05, h: 0.155, ink: 'rust', from: 4 }),
    ...proof('hs-pf', SLATE, HOUSEL, { h: 0.15, froms: [0, 1, 1, 2, 2, 2, 3, 3, 3, 3], inks: inksFor(l, [0.4, 4.4, 8.4, 12.4], [0, 1, 1, 2, 2, 2, 3, 3, 3, 3]) }),
  ];
}, (l) => [
  lab('mark', 'chalk: a room entered twice', [-3.0, GROUND + 1.3, 0.3], { tone: 'gold', size: 'xs', alpha: win(l, 11.8, 12.3, 16.0, 16.4) }),
]);

// ================================================ refute ===================================================================
const FX0 = -4.6; const BX0 = -4.9; const PP = V.P4; const SP = V.SHOWN_SPLIT;
const W4 = 'a'.repeat(PP) + 'b'.repeat(PP);
const isY = (i) => i >= SP.x.length && i < SP.x.length + SP.y.length;
const RFL = ['suppose aⁿbⁿ regular, with p', 'w = aᵖbᵖ, |w| = 2p ≥ p', 'any split: |xy| ≤ p, |y| ≥ 1', '  so y = aᵏ with k ≥ 1', 'xy²z = aᵖ⁺ᵏbᵖ: not in', 'xz = aᵖ⁻ᵏbᵖ: not in', `p = 1 to 20: ${V.PUMP.splits} splits`, `  up: ${V.PUMP.failures} fail; down: ${V.PUMP_DOWN.failures}`, 'so aⁿbⁿ is not regular  ∎'];
const ink = (c) => (c === 'a' ? 'chalk' : 'gold');
const refute = set('rf', (l) => {
  const up = SP.pumped;
  return [
    floor('rf-floor'),
    ledge('rff', FX0 - 0.25, tileX(FX0, W4.length - 1) + 0.25, 0.3),
    ...[...W4].flatMap((c, i) => tile(`rff${i}`, tileX(FX0, i), GROUND + 0.3, 0.3, c, { ink: ink(c), tint: isY(i) ? '#5a4a2a' : '#34312e' })),
    ...kerb('rfk', FX0 - 0.25, tileX(FX0, W4.length - 1) + 0.25, 0.75, [[tileX(FX0, 0), 'x'], [lerp(tileX(FX0, 1), tileX(FX0, 2), 0.5), 'y', 'gold'], [lerp(tileX(FX0, 3), tileX(FX0, 7), 0.5), 'z']], { h: 0.14, from: 1 }),
    { id: 'rfb-ledge', kind: 'slab', material: 'stone', channel: 1, tint: '#4a4540', pos: [lerp(BX0 - 0.25, tileX(BX0, up.length - 1) + 0.25, 0.5), GROUND + 0.35, -0.5], size: [tileX(BX0, up.length - 1) - BX0 + 0.5, 0.7, 0.4], g: 60, from: 2 },
    ...[...up].flatMap((c, i) => tile(`rfb${i}`, tileX(BX0, i), GROUND + 0.7, -0.5, c, { ink: ink(c), tint: i >= 1 && i < 5 ? '#5a4a2a' : '#34312e', from: 2 })),
    ...plaque('rf-pl', -0.55, [`back: x y y z`, `  ${up.length - PP} a, ${PP} b`, `x z = ${V.SHOWN_DOWN}`], { z: 0.3, h: 0.13, inks: ['chalk', 'rust', 'rust'], froms: [2, 2, 3], from: 2 }),
    ...proof('rf-pf', SLATE, RFL, { h: 0.15, froms: [0, 1, 1, 1, 2, 3, 3, 3, 4], inks: inksFor(l, [0.4, 4.4, 8.4, 12.4, 16.4], [0, 1, 1, 1, 2, 3, 3, 3, 4]) }),
  ];
}, (l) => [
  lab('y', 'y is all a\'s: pumping breaks the balance', [-3.0, GROUND + 1.75, 0.3], { tone: 'gold', size: 'xs', alpha: win(l, 9.0, 9.6, 12.0, 12.4) }),
]);

export const SETS1 = { turntable, induction, subset: subsetSet, closure, house, refute };
export { dialRun, DX, DY };

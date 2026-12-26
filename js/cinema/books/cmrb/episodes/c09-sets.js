/**
 * Film c09 (book cmrb): its first four scenes as sets for the shared dive kit. Every height and angle is computed in
 * ./c09-values.js: the wax tablets are the instar and passive-decay traces (learn.instar, learn.passiveDecay), the outstar fan
 * is learn.outstar, the vanes are art.tune, the cups are shunting.equilibrium and signal.recurrent, the beads are our letters
 * run through art.art1 and its AND.
 */
import * as V from './c09-values.js';
import { floor, slate, FLOOR_Y, set, lab, win, clamp, clamp01, mix, tablet, pile, candle, beads, board, plate, vane, cup, gauge, bell, txt } from './c09-kit.js';

const { f2, f3, vec } = V;
const FY = FLOOR_Y + 0.04;

// =============================================== seals =====================================================================
const IX = [-3.6, -2.5, -1.4]; const ZROW = 0.5; const PED = 1.2; const CAND = [-2.5, FY + PED, -0.9];
const OX = [1.0, 1.85, 2.7, 3.55]; const OUT_H = [0.3, 0.9, 0.6, 0.2]; const OUT_Z0 = [0.5, 0.5, 0.5, 0.5]; const SAMPLER = [0.2, FY + PED, -0.9];
const SHIFTED = [0.2, 0.9, 0.5]; // the piles after the candle goes out (our values)
/** Model time of the instar run at local time l: lit 9.0-16.0 maps to 0-3, then idle 17.8-24.8 maps to 3-6. */
const tmSeal = (l) => (l < 17.8 ? 3 * clamp01((l - 9.0) / 7) : 3 + 3 * clamp01((l - 17.8) / 7));
const tmOut = (l) => 3 * clamp01((l - 26.6) / 4.5);

const sealsSet = set('se', (l) => {
  const tm = tmSeal(l); const z = V.instarAt(tm); const zd = V.decayAt(tm); const lit = tm < 3 && l >= 9.0 ? 1 : (l < 9 ? 0.15 : 0);
  const zo = V.L.outstar(OUT_Z0, OUT_H, 1, 1, tmOut(l));
  return [
    floor('se-floor', { size: [12, 0.06, 5] }),
    { id: 'se-ped', kind: 'slab', material: 'stone', channel: 1, tint: '#a0927f', pos: [CAND[0], FY + PED / 2, CAND[2]], size: [0.5, PED, 0.5], g: 60 },
    ...candle('se-cand', CAND, lit),
    ...IX.flatMap((x, i) => [
      pile(`se-pile${i}`, [x - 0.3, FY, ZROW], V.H[i] * 2.2, { r: 0.36, to: 2 }),
      pile(`se-pileB${i}`, [x - 0.3, FY, ZROW], SHIFTED[i] * 2.2, { r: 0.36, from: 2 }),
      tablet(`se-tab${i}`, [x + 0.24, FY, ZROW], z[i], { scale: 2.2, w: 0.46 }),
      tablet(`se-dec${i}`, [x + 0.24, FY, ZROW + 0.8], zd[i], { scale: 2.2, w: 0.46, tint: '#a8a296', from: 2, to: 3 }),
    ]),
    { id: 'se-fan', kind: 'tubes', material: 'thread', channel: 1, paths: IX.map((x) => [[x + 0.24, FY + 0.05, ZROW - 0.12], [CAND[0], CAND[1] + 0.3, CAND[2]]]), thick: 0.012, straight: true, g: 60 },
    // the outstar: one sampling candle, a fan of tablets copying a row of sand piles
    { id: 'se-ped2', kind: 'slab', material: 'stone', channel: 1, tint: '#a0927f', pos: [SAMPLER[0], FY + PED / 2, SAMPLER[2]], size: [0.5, PED, 0.5], g: 60, from: 3 },
    ...candle('se-samp', SAMPLER, l >= 26.6 && tmOut(l) < 3 ? 1 : 0.15, { from: 3 }),
    ...OX.flatMap((x, i) => [
      pile(`se-op${i}`, [x, FY, ZROW + 0.6], OUT_H[i] * 2.2, { r: 0.28, g: 140, from: 3 }),
      tablet(`se-ot${i}`, [x, FY, ZROW - 0.1], zo[i], { scale: 2.2, w: 0.4, from: 3 }),
    ]),
    { id: 'se-ofan', kind: 'tubes', material: 'thread', channel: 1, paths: OX.map((x) => [[SAMPLER[0], SAMPLER[1] + 0.3, SAMPLER[2]], [x, FY + 0.05, ZROW - 0.22]]), thick: 0.012, straight: true, g: 60, from: 3 },
    ...slate('se-slate', [0.3, 1.95, -0.9], [
      { text: 'z_ij: trace from feature i to category j', from: 0 },
      { text: 'instar: dz/dt = f_j(x_j) [h_i(x_i) − z_ij]', from: 1 },
      { text: 'z(t) = h + (z0 − h) e^(−f t)', from: 1 },
      { text: 'f_j = 0  ⇒  dz/dt = 0;  decay: dz/dt = −Mz + f h', from: 2 },
      { text: 'outstar: dz/dt = M f_i(x_i) [h_j(x_j) − z_ij]', from: 3 },
    ], { h: 0.16 }),
  ];
}, (l, end) => {
  const tm = tmSeal(l); const z = V.instarAt(tm); const zd = V.decayAt(tm);
  return [
    lab('cand', 'category j: its candle is the gate f_j', [CAND[0], CAND[1] + 1.05, CAND[2]], { tone: 'ember', size: 'xs', alpha: win(l, 1.0, 1.6, 8.6, 9.0) }),
    lab('fan', 'fan-in: many features, one category', [CAND[0], CAND[1] + 1.05, CAND[2]], { tone: 'thread', size: 'xs', alpha: win(l, 4.8, 5.4, 8.6, 9.0) }),
    lab('z', `wax z = ${vec(z)}  (model t = ${f2(tm)})`, [-2.5, FY + 2.35, ZROW], { tone: 'gold', size: 'sm', alpha: end(9.2) }),
    lab('h', `sand h = ${vec(l < 17.8 ? V.H : SHIFTED, 1)}`, [-2.5, FY + 1.95, ZROW], { tone: 'light', size: 'xs', alpha: end(9.6) }),
    lab('dec', `passive decay: ${vec(zd)}`, [-2.5, FY + 0.55, ZROW + 1.2], { tone: 'dim', size: 'xs', alpha: win(l, 19.0, 19.6, 25.6, 26.0) }),
    lab('date', 'laws of 1967-68 (PNAS); later in Kohonen\'s maps and counterpropagation', [0.9, 1.0, 0.4], { tone: 'dim', size: 'xs', alpha: win(l, 13.4, 14.0, 17.2, 17.6) }),
    lab('alt', `two patterns alternating: the wax settles at their average ${vec(V.ALTERNATE, 3)}`, [0.9, 1.0, 0.4], { tone: 'dim', size: 'xs', alpha: win(l, 22.2, 22.8, 25.6, 26.0) }),
    lab('out', 'outstar: the sampler\'s fan learns the row\'s pattern', [2.3, FY + 2.4, ZROW], { tone: 'gold', size: 'xs', alpha: end(27.0) }),
    lab('hebb', `growth only, dz/dt = h for 10 units: ${vec(V.HEBB, 1)}, unbounded`, [0.9, 1.0, 0.4], { tone: 'ember', size: 'xs', alpha: end(30.6) }),
    lab('brk', 'heat does not move weights: correlated activity does', [0.9, 1.0, 0.4], { tone: 'dim', size: 'xs', alpha: win(l, 17.8, 18.4, 21.4, 21.8) }),
  ];
});

// =============================================== dot product ===============================================================
const VX = [-3.1, -1.1, 0.9]; const VB = FY; const POST = 1.5;
const norm = (v) => Math.hypot(...v); const unit = (v) => v.map((x) => x / (norm(v) || 1));
/** The winner's vector at local time l: one tuning step every 2.2 s from 17.6, smoothly. */
function zOne(l) {
  const u = clamp((l - 17.6) / 2.2, 0, 4); const k = Math.floor(u); const r = u - k;
  const a = V.TUNE[Math.min(4, k)].z; const b = V.TUNE[Math.min(4, k + 1)].z; return a.map((x, d) => mix(x, b[d], r < 0.5 ? (r * 2) ** 2 / 2 : 1 - ((1 - r) * 2) ** 2 / 2));
}
const dirOf = (v) => [v[0], v[1], v[2]];
const dotSet = set('dp', (l) => {
  const z1 = zOne(l); const zs = [z1, V.ZV[1], V.ZV[2]]; const T = V.A.choice(V.S, zs).T;
  const swing = l > 13.2 && l < 17.0 ? 0.35 * Math.sin((l - 13.2) * 6) * (1 - (l - 13.2) / 3.8) : 0;
  return [
    floor('dp-floor', { size: [12, 0.06, 5] }),
    ...zs.flatMap((z, j) => vane(`dp-v${j}`, [VX[j], VB, 0], unit(dirOf(z)), { len: norm(z) * 1.1, post: POST })),
    ...T.map((t, j) => gauge(`dp-g${j}`, [VX[j] + 0.45, VB, 0.3], t, { scale: 1.3 })),
    bell('dp-bell', [VX[0] - 0.45, VB + POST + 0.25, 0], swing, { radius: 0.18, depth: 0.24 }),
    { id: 'dp-wind', kind: 'tubes', material: 'brass', channel: 3, paths: [[[-4.3, VB + 2.4, 0.8], [-4.3 + 0.8 * 1.3, VB + 2.4 + 0.6 * 1.3, 0.8]]], thick: 0.04, straight: true, g: 40 },
    { id: 'dp-smoke', kind: 'cloud', material: 'smoke', body: false, g: 700, k: 0.8, points: (j) => { const s = ((j * 0.618034) % 1) * 7; const lane = (j % 7) - 3; return [-4.6 + 0.8 * s + lane * 0.12, VB + 0.4 + 0.6 * s - lane * 0.16 + Math.sin(j) * 0.04, -0.6 + ((j * 0.37) % 1) * 1.2]; } },
    ...slate('dp-slate', [3.3, 1.05, -0.3], [
      { text: 'T_j = Σ S_k z_kj = S · z_j', from: 0 },
      { text: '    = |S| |z_j| cos θ_j', from: 0 },
      { text: `T = (${V.CHOICE.T.map(f2).join(', ')})`, from: 1 },
      { text: 'z₁ ← z₁ + 0.5 (S − z₁)', from: 2 },
    ], { h: 0.2 }),
  ];
}, (l, end) => {
  const z1 = zOne(l); const T1 = V.A.choice(V.S, [z1]).T[0]; const cos = V.A.cosine(V.S, z1);
  return [
    lab('S', `wind S = ${vec(V.S, 1)}`, [-3.3, VB + 3.2, 0.8], { tone: 'light', size: 'sm', alpha: end(1.0) }),
    ...V.ZV.map((z, j) => lab(`z${j}`, `z${j + 1} = ${vec(j === 0 ? z1 : z, 3)}`, [VX[j] - 0.15, VB + 0.55, 0.7], { tone: 'gold', size: 'xs', alpha: end(1.4 + 0.3 * j) })),
    lab('T1', `T₁ = ${f3(T1)} · cos θ₁ = ${f3(cos)}`, [VX[0] + 0.45, VB + 1.85, 0.4], { tone: 'gold', size: 'sm', alpha: end(13.4) }),
    lab('T', `T₂ = ${f2(V.CHOICE.T[1])} · T₃ = ${f2(V.CHOICE.T[2])}`, [VX[2], VB + 2.15, 0.4], { tone: 'light', size: 'xs', alpha: end(13.6) }),
    lab('rand', 'untuned weights: tiny inputs, chance winners', [0, 2.75, 0], { tone: 'dim', size: 'xs', alpha: win(l, 26.2, 26.8, 29.0, 29.4) }),
    lab('brk', 'real vectors have hundreds of components; a recurrent network, not a bell, chooses', [0, 2.75, 0], { tone: 'dim', size: 'xs', alpha: win(l, 8.9, 9.5, 12.6, 13.0) }),
    lab('drift', 'the next dive: a dune walking off its first marker', [0, 2.75, 0], { tone: 'dim', size: 'xs', alpha: end(29.8) }),
  ];
});

// =============================================== mercury cups ==============================================================
const GX = [-3.4, -1.15, 1.15, 3.4]; const CUP_DX = 0.48; const CUP_H = 1.3;
const tmRun = (l) => V.RUN_T * clamp01((l - 18.4) / 9) ** 1.6;
const cupsSet = set('mc', (l) => {
  const up = clamp01((l - 13.6) / 1.4); const ff = V.FF.x.map((x, i) => mix(x, V.FF10.x[i], up)); const Iin = [1, 2, 3, 4].map((v) => v * (1 + 9 * up));
  const tm = tmRun(l);
  return [
    floor('mc-floor', { size: [12, 0.06, 5] }),
    // feedforward: one group, input gauges beside each cup
    ...ff.flatMap((x, i) => cup(`mc-ff${i}`, [(i - 1.5) * 0.75 - 0.4, FY, 0], x, { h: CUP_H, to: 2 })),
    ...Iin.map((v, i) => gauge(`mc-in${i}`, [(i - 1.5) * 0.75 - 0.05, FY, 0.25], Math.log10(1 + v), { scale: 0.75, mat: 'iron', to: 2 })),
    // feedback: four groups run side by side from the same start
    ...V.PUMPS.flatMap((p, k) => { const x = V.runAt(k, tm); return x.flatMap((v, i) => cup(`mc-r${k}${i}`, [GX[k] + (i - 1.5) * CUP_DX, FY, 0], v, { h: CUP_H, w: 0.36, from: 2 })); }),
    ...slate('mc-slate', [0, 1.6, -0.6], [
      { text: 'dx_i/dt = −A x_i + (B − x_i) I_i − x_i Σ_{k≠i} I_k', from: 0, to: 2 },
      { text: 'x_i = B I_i / (A + I) = B (I_i/I) · I/(A + I)', from: 1, to: 2 },
      { text: 'dx_i/dt = −A x_i + (B − x_i) f(x_i) − x_i Σ_{k≠i} f(x_k)', from: 2 },
    ], { h: 0.17 }),
  ];
}, (l, end) => {
  const up = clamp01((l - 13.6) / 1.4); const ff = V.FF.x.map((x, i) => mix(x, V.FF10.x[i], up)); const tot = ff.reduce((a, b) => a + b, 0);
  const tm = tmRun(l);
  return [
    lab('ff', `x = ${vec(ff, 3)} · total ${f3(tot)} < B = 1`, [-0.4, FY + CUP_H + 0.35, 0.3], { tone: 'gold', size: 'sm', alpha: win(l, 9.2, 9.8, 17.6, 18.0) }),
    lab('in', `inputs ${up < 0.5 ? '1, 2, 3, 4' : '10, 20, 30, 40'} (iron, log scale)`, [-0.4, FY - 0.25, 0.6], { tone: 'light', size: 'xs', alpha: win(l, 9.4, 10.0, 17.6, 18.0) }),
    ...V.PUMPS.map((p, k) => lab(`g${k}`, `${p.name}: ${V.runAt(k, tm).map(f2).join(' ')}`, [GX[k], FY + CUP_H + 0.3, 0.3], { tone: k === 3 ? 'gold' : 'light', size: 'xs', alpha: end(19.0 + 0.3 * k) })),
    lab('start', `all start at ${V.X0.map(f2).join(', ')}`, [0, FY - 0.25, 0.6], { tone: 'dim', size: 'xs', alpha: win(l, 18.6, 19.2, 22.0, 22.4) }),
    lab('noise', 'linear amplifies noise too; faster suppresses all but the largest', [0, FY - 0.25, 0.6], { tone: 'dim', size: 'xs', alpha: win(l, 22.4, 23.0, 26.2, 26.6) }),
    lab('brk', 'cells conserve no fluid: saturation and the off-surround bound the total', [0, FY - 0.25, 0.6], { tone: 'dim', size: 'xs', alpha: end(27.0) }),
  ];
});

// =============================================== reseal ====================================================================
const PX = [-2.9, 0, 2.9]; const PY = 0.35; const CELL = 0.21;
const notIn = (v, w) => v.map((x, i) => (x && !w[i] ? 1 : 0));
const ALL = Array(25).fill(1); const H_ = V.letter('H');
const resealSet = set('rs', (l) => {
  const press = clamp01((l - 17.8) / 1.6); const trim = clamp01((l - 27.6) / 2.2);
  const o = { cell: CELL };
  return [
    floor('rs-floor', { size: [12, 0.06, 5] }),
    // the input C pressed into a pool of wax
    { id: 'rs-pool', kind: 'slab', material: 'wax', channel: 1, pos: [PX[0], PY, -0.1], size: [1.35, 1.35, 0.12], g: 90 },
    beads('rs-C', V.letter('C'), [PX[0], PY, 0.02], { ...o, mat: 'stone', tint: '#3d3530' }),
    // the prototype on a gold signet ring; it presses toward the impression and becomes X*
    { id: 'rs-ring', kind: 'disc', material: 'gold', channel: 1, pos: [PX[1] - 0.7 * press, PY, -0.1], radius: 0.78, thick: 0.1, g: 120 },
    beads('rs-V', press < 1 ? V.PROTO_AB : V.C_STAR, [PX[1] - 0.7 * press, PY, 0.0], { ...o, mat: 'brass' }),
    // matched X* glows gold; the features C has and V lacks cool to ash grey
    beads('rs-X', V.C_STAR, [PX[2], PY, 0.02], { ...o, from: 1 }),
    beads('rs-off', notIn(V.letter('C'), V.PROTO_AB), [PX[2], PY, 0.02], { ...o, mat: 'stone', tint: '#9a948c', from: 1 }),
    board('rs-bdX', [PX[2], PY, 0], { ...o, from: 1 }),
    // learning share: 20 ms reset against 300 ms resonance (two wax tablets on the floor)
    tablet('rs-t20', [-1.4, FY, 0.9], V.RESET_SHARE, { scale: 1.2, from: 2, to: 3 }),
    tablet('rs-t300', [-0.6, FY, 0.9], V.RESON_SHARE, { scale: 1.2, from: 2, to: 3 }),
    // a new category: every top-down weight on, trimmed to the first letter it codes (H)
    beads('rs-newH', H_, [PX[2], PY - 1.65, 0.02], { ...o, mat: 'stone', tint: '#c9c3b6', from: 3 }),
    beads('rs-newOff', notIn(ALL, H_), [PX[2], PY - 1.65, 0.02], { ...o, mat: 'stone', tint: '#c9c3b6', from: 3, alpha: 1 - trim }),
    ...slate('rs-slate', [-0.2, 2.15, -0.5], [
      { text: 'X* = I ∧ V   ·   match = |X*| / |I|', from: 1 },
      { text: 'resonance:  w ← I ∧ w;  share moved 1 − e^(−t/τ)', from: 2 },
      { text: 'new category: w = 1 1 … 1, then w ← I ∧ w', from: 3 },
    ], { h: 0.18 }),
  ];
}, (l, end) => [
  lab('I', 'input C in the wax', [PX[0], PY - 0.95, 0.3], { tone: 'light', size: 'sm', alpha: end(1.0) }),
  lab('V', l < 19.4 ? 'prototype V = A ∧ B' : 'prototype now X*', [PX[1], PY - 0.95, 0.3], { tone: 'gold', size: 'sm', alpha: end(1.4) }),
  lab('X', `X*: ${V.A.size(V.C_STAR)} kept, ${V.A.size(V.letter('C')) - V.A.size(V.C_STAR)} suppressed`, [PX[2], PY - 0.95, 0.3], { tone: 'gold', size: 'sm', alpha: win(l, 9.6, 10.2, 26.0, 26.4) }),
  lab('sum', 'several active categories would add their expectations', [0, -1.25, 0.6], { tone: 'dim', size: 'xs', alpha: win(l, 4.8, 5.4, 8.4, 8.8) }),
  lab('pn', 'a resonant match: the processing negativity (PN)', [0, -1.25, 0.6], { tone: 'dim', size: 'xs', alpha: win(l, 18.6, 19.2, 21.4, 21.8) }),
  lab('t', `20 ms: ${V.pc(V.RESET_SHARE)}% · 300 ms: ${V.pc(V.RESON_SHARE)}%`, [-1.0, FY + 0.1, 1.5], { tone: 'gold', size: 'xs', alpha: win(l, 22.0, 22.6, 26.0, 26.4) }),
  lab('new', 'blank ring: all on, then trimmed to H', [PX[2], PY - 2.55, 0.3], { tone: 'light', size: 'xs', alpha: end(26.8) }),
  lab('osc', 'order-preserving limit cycles keep relative sizes in every phase', [-1.5, -1.25, 0.6], { tone: 'dim', size: 'xs', alpha: end(30.2) }),
  lab('brk', 'a prototype is learned weights, not a rigid ring', [-1.5, -1.6, 0.6], { tone: 'dim', size: 'xs', alpha: win(l, 13.4, 14.0, 17.0, 17.4) }),
]);

export const SETS_A = Object.freeze({ seals: sealsSet, 'dot-product': dotSet, 'mercury-cups': cupsSet, reseal: resealSet });
export { txt };

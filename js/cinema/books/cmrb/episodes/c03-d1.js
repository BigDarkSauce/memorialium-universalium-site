/**
 * Film c03, deep dive 1: "Below rest: the adaptation level and noise suppression" (plan: coverage/s1.json, dive c03d1; branches
 * from the scene "window"). Brass buckets float in a harbour at heights set by their shares θ_i, and the water stands at the
 * adaptation level C/(B + C): a cell is active exactly when its bucket rides above the water (ch02.R.1). The level must sit low,
 * so excitation reaches far above rest and inhibition only a little below (R.2); at the level 1/n a uniform pattern sinks every
 * bucket to the line and no learning gate opens (R.3); two saws whose teeth meet in phase or out of phase show matching and
 * mismatch (R.4); a stamp with a narrow centre and a broad moat rolled over a relief prints only at its cliffs (S.1-S.3).
 * Words are our own (phase3/ch02.md); every number is computed by js/core/cmrb/shunting.js.
 */
import { hyperpolarizing, silencesUniform, kernelNetwork, suppressesUniform, stepInput, rampInput, extremes } from '../../../../core/cmrb/shunting.js';
import { rk4 } from '../../../../core/cmrb/signal.js';
import { makeDive, indexOf, part, P as proof } from '../../../dive-kit.js';
import { every } from '../../../episodes/ep01-parts.js';
import { phonedAt } from './c04-parts.js';
import { set, lab, win, fm as f, standSlate as slate, curve, clamp01, floor, pedestal, easel, FLOOR_TOP } from './c03-kit.js';

// ---- computed --------------------------------------------------------------------------------------------------------------
/** The worked pattern on ten cells (phase3 ch02.R.3, corrected from the nine-entry pattern of phase 2). */
export const PATTERN = Object.freeze([0.3, 0.2, 0.1, 0.1, 0.05, 0.05, 0.05, 0.05, 0.05, 0.05]);
export const R = Object.freeze({ A: 1, B: 9, C: 1, I: 10 });
const UNIFORM = Object.freeze(Array(10).fill(0.1));
export const act = (theta, I, p = R) => hyperpolarizing(theta.map((t) => t * I), p);
const SIM = Object.freeze({ C: { amp: 1, sigma: 1 }, E: { amp: 1, sigma: 4 }, p: { A: 1, B: 1, D: 0.25 } });
export const STEP = Object.freeze(kernelNetwork(stepInput(100, 50, 1, 3), SIM.C, SIM.E, SIM.p));
export const STEP10 = Object.freeze(kernelNetwork(stepInput(100, 50, 10, 30), SIM.C, SIM.E, SIM.p));
export const RAMP = Object.freeze(kernelNetwork(rampInput(100, 30, 40, 1, 3), SIM.C, SIM.E, SIM.p));
/** Matching on four cells (phase3 ch02.R.4): a, its mirror b, B = 3, C = 1, A = 1. */
export const MATCH = Object.freeze({ a: [0.4, 0.1, 0.4, 0.1], b: [0.1, 0.4, 0.1, 0.4], p: { A: 1, B: 3, C: 1 } });
const sumOf = (u, v) => u.map((x, i) => x + v[i]);
const shareOf = (I) => { const s = I.reduce((a, b) => a + b, 0); return I.map((x) => x / s); };
export const matched = (I) => hyperpolarizing(I, MATCH.p);

// ---- the harbour --------------------------------------------------------------------------------------------------------------
const BXS = PATTERN.map((_, i) => -3.6 + i * 0.8);
const Y0 = -1.7; const yOf = (theta) => Y0 + 4 * theta;
const WALL = { z: -2.3, top: 2.95 }; // the harbour's back wall stands on the floor; the derivation slate hangs on it
/** The harbour: a back wall, the water line drawn on it at the level, the water, and one brass bucket per cell riding on its
 *  own wooden piling at the height of its share (each bucket its own object). gates: learning gates on posts behind. */
const harbour = (id, { thetas, level, gates = null, from, to }) => {
  const t = { ...(from !== undefined ? { from } : {}), ...(to !== undefined ? { to } : {}) };
  const out = [
    floor(id),
    { id: `${id}-wall`, kind: 'slab', material: 'stone', channel: 1, pos: [0, (WALL.top + FLOOR_TOP) / 2, WALL.z], size: [8.2, WALL.top - FLOOR_TOP, 0.3], g: 260, k: 0.4, ...t },
    { id: `${id}-wall-line`, kind: 'bar', material: 'chalk', channel: 1, a: [-4.1, yOf(level), -2.12], b: [4.1, yOf(level), -2.12], thick: 0.025, g: 60, ...t },
    { id: `${id}-water`, kind: 'water', material: 'water', channel: 2, pos: [0, yOf(level), -0.6], radius: 4.1, g: 420, ...t },
  ];
  thetas.forEach((th, i) => {
    const pan = yOf(th) + 0.12;
    out.push({ id: `${id}-b${i}-pile`, kind: 'bar', material: 'wood', channel: 1, a: [BXS[i], FLOOR_TOP, 0], b: [BXS[i], pan - 0.16 - 0.012, 0], thick: 0.035, g: 20, ...t });
    out.push({ id: `${id}-b${i}-pan`, kind: 'bowl', material: 'brass', channel: 2, pos: [BXS[i], pan, 0], radius: 0.27, depth: 0.16, g: 50, ...t });
    if (gates) {
      const gy = 1.25 + (gates[i] > 1e-9 ? 0.45 : 0);
      out.push({ id: `${id}-g${i}-post`, kind: 'bar', material: 'iron', channel: 1, a: [BXS[i], FLOOR_TOP, -0.55], b: [BXS[i], gy - 0.04, -0.55], thick: 0.025, g: 20, ...t });
      out.push({ id: `${id}-g${i}-gate`, kind: 'slab', material: 'iron', channel: 1, pos: [BXS[i], gy, -0.55], size: [0.5, 0.08, 0.4], g: 30, ...t });
    }
  });
  return out;
};
const valueLabels = (x, thetas, alpha) => x.map((v, i) => lab(`x${i}`, f(v), [BXS[i], yOf(thetas[i]) + 0.45 + (i >= 2 && i % 2 ? 0.55 : 0), 0.2], { tone: v > 1e-9 ? 'gold' : v < -1e-9 ? 'ember' : 'dim', size: 'xs', alpha }));
const blend = (a, b, u) => a.map((x, i) => x + (b[i] - x) * clamp01(u));

const s1 = set('h1', (l) => {
  const u = win(l, 25.8, 27.4); const th = blend(UNIFORM.map(() => R.C / (R.B + R.C)), PATTERN, u);
  return [
    ...harbour('h1', { thetas: th, level: R.C / (R.B + R.C) }),
    ...slate('h1', [0, 2.05, WALL.z + 0.15 + 0.07], ['dx/dt = −A·x + (B − x)·Iᵢ − (x + C)·Jᵢ', '0 = −(A + I)·x + (B + C)·Iᵢ − C·I', '0 = −(A + I)·x + (B + C)·I·[θᵢ − C/(B + C)]', 'xᵢ = [(B + C)·I/(A + I)] · [θᵢ − C/(B + C)]'], { h: 0.2, froms: [0, 1, 2, 3], w: 6.8, stand: false }),
  ];
}, (l, end) => {
  const h = act(PATTERN, R.I); const u = win(l, 25.8, 27.4);
  return [
    lab('lv', `water line = adaptation level C/(B + C) = ${f(h.level, 1)}`, [-1.6, -2.3, 0.6], { tone: 'light', size: 'xs', alpha: end(21.8) }),
    lab('wf', `Weber factor (B + C)·I/(A + I) = ${f(h.factor)}`, [0, 0.75, 0.4], { tone: 'gold', size: 'xs', alpha: end(17.8) }),
    lab('j', 'Jᵢ = I − Iᵢ, the other inputs', [-2.8, 0.75, 0.4], { tone: 'dim', size: 'xs', alpha: win(l, 9.2, 9.8, 16.8, 17.4) }),
    ...valueLabels(h.x, PATTERN, u),
    lab('slip', 'pattern corrected to ten cells: (0.3, 0.2, 0.1, 0.1, 0.05 × 6)', [1.6, 0.3, 0.4], { fixed: true, tone: 'dim', size: 'xs', alpha: end(27.0) }),
    lab('br', 'the line is set inside each cell by B and C, not by the harbour', [1.6, -0.15, 0.4], { tone: 'dim', size: 'xs', alpha: end(31.0) }),
  ];
});

/** The level of scene 2 at scene time l: 0.5 (C = B), then 0.1 (B = 9C). */
export const level2 = (l) => 0.5 + (0.1 - 0.5) * win(l, 16.4, 18.4);
const PILLAR = [2.6, -0.4, 1.0];
const PZ = PILLAR[2] + 0.3; // the two reaches run up and down the pillar's front face
const s2 = set('h2', (l) => [
  ...harbour('h2', { thetas: PATTERN, level: level2(l) }),
  ...pedestal('h2-pil-col', PILLAR[0], PILLAR[2], PILLAR[1] - 0.25, { radius: 0.16, from: 1 }),
  { id: 'h2-pil-rest', kind: 'slab', material: 'stone', channel: 1, pos: PILLAR, size: [0.5, 0.5, 0.5], from: 1, g: 80 },
  { id: 'h2-pil-up', kind: 'bar', material: 'gold', channel: 3, a: [PILLAR[0], PILLAR[1], PZ], b: [PILLAR[0], PILLAR[1] + 2.4, PZ], thick: 0.05, from: 1, g: 80 },
  { id: 'h2-pil-down', kind: 'bar', material: 'rust', channel: 3, a: [PILLAR[0], PILLAR[1], PZ], b: [PILLAR[0], PILLAR[1] - 0.52, PZ], thick: 0.05, from: 1, g: 40 },
], (l, end) => {
  const lv = level2(l); const C = 1; const B = lv > 0.3 ? 1 : 9;
  const pos = act(PATTERN, R.I, { A: 1, B, C }).x.filter((v) => v > 1e-9).length;
  return [
    lab('lv', `level C/(B + C) = ${f(lv, 2)}`, [-1.6, -2.3, 0.6], { tone: 'light', size: 'sm', alpha: end(1.0) }),
    lab('n', `${B === 1 ? 'C = B' : 'B = 9C'}: ${pos} of 10 cells above rest`, [-2.0, 2.3, 0], { tone: 'gold', size: 'sm', alpha: end(9.0) }),
    lab('one', 'shares sum to one: at most one can exceed 0.5', [-2.0, 1.9, 0], { tone: 'ember', size: 'xs', alpha: win(l, 12.6, 13.2, 16.0, 16.4) }),
    lab('B', 'B: far above rest', [PILLAR[0] + 0.9, PILLAR[1] + 2.0, PILLAR[2]], { tone: 'gold', size: 'xs', alpha: end(21.2) }),
    lab('C', 'C: a little below', [PILLAR[0] + 0.9, PILLAR[1] - 0.45, PILLAR[2]], { tone: 'ember', size: 'xs', alpha: end(21.6) }),
  ];
});

/** Brightness of scene 3 at scene time l. */
export const bright3 = (l) => 10 ** (3 * win(l, 16.6, 22.0));
const s3 = set('h3', (l) => {
  const th = blend(UNIFORM, PATTERN, win(l, 24.6, 26.2)); const x = act(th, bright3(l)).x;
  return harbour('h3', { thetas: th, level: 0.1, gates: x });
}, (l, end) => {
  const th = blend(UNIFORM, PATTERN, win(l, 24.6, 26.2)); const I = bright3(l); const h = act(th, I);
  return [
    lab('I', `total input I = ${Math.round(I)}  ·  level 1/n = ${f(h.level, 1)}  ·  B/C = n − 1 = 9: ${silencesUniform(10, R) ? 'silenced' : 'not silenced'}`, [0, 2.4, 0], { tone: 'gold', size: 'sm', alpha: end(12.6) }),
    ...valueLabels(h.x, th, end(16.6)),
    lab('g', 'learning gates f(xᵢ): shut unless xᵢ > 0', [-2.6, 1.9, 0], { tone: 'light', size: 'xs', alpha: end(20.6) }),
    lab('blur', 'uniform input would pull every trace toward the same target', [0, -2.3, 0.6], { tone: 'ember', size: 'xs', alpha: win(l, 8.6, 9.2, 15.8, 16.4) }),
  ];
});

// ---- the saws ------------------------------------------------------------------------------------------------------------
const TX = [-1.2, -0.4, 0.4, 1.2]; const SAW_Y = -1.2;
const SAW_TOP = SAW_Y; // the bench's upper face: the bottom saw's teeth stand on it, the second pattern's teeth on theirs
/** A row of teeth: tooth i of height 2·I_i standing at y base_i (the top of whatever it stands on). */
const teeth = (id, I, base, mat, from, to, tint) => I.map((v, i) => ({ id: `${id}-t${i}`, kind: 'slab', material: mat, channel: 1, ...(tint ? { tint } : {}), pos: [TX[i] - 2.0, base(i) + v, 0], size: [0.55, v * 2.0, 0.3], from, to, g: 40 }));
const s4 = set('h4', () => [
  floor('h4'),
  { id: 'h4-bench', kind: 'slab', material: 'iron', channel: 1, pos: [-2.0, (SAW_TOP + FLOOR_TOP) / 2, 0], size: [3.4, SAW_TOP - FLOOR_TOP, 0.4], to: 3, g: 60 },
  ...teeth('h4-a', MATCH.a, () => SAW_TOP, 'iron', 0, 3),
  ...teeth('h4-m', MATCH.b, (i) => SAW_TOP + MATCH.a[i] * 2.0, 'iron', 1, 2, '#b8592e'),
  ...teeth('h4-p', MATCH.a, (i) => SAW_TOP + MATCH.a[i] * 2.0, 'iron', 2, 3, '#d8a95c'),
  ...slate('h4', [2.6, 0.9, 0], ['xᵢ = [(B + C)(I + J)/(A + I + J)]', '      · [θᵢ − C/(B + C)]', 'θᵢ = (Iᵢ + Jᵢ)/(I + J)'], { h: 0.22, to: 3 }),
  { id: 'h4-links-cell', kind: 'spheres', material: 'gold', channel: 2, radius: 0.16, points: [[0, 0.2, 0.4]], from: 3, g: 60, float: 'a wiring diagram: one cell and its links' },
  { id: 'h4-links-on', kind: 'tubes', material: 'thread', channel: 1, tint: '#ffd36b', paths: [[[0, 0.36, 0.4], [0, 1.6, 0.4]]], thick: 0.035, from: 3, g: 60, float: 'a wiring diagram: the one on-centre link' },
  { id: 'h4-links-off', kind: 'tubes', material: 'thread', channel: 1, tint: '#e0603a', paths: Array.from({ length: 9 }, (_, k) => { const a = Math.PI * (1.1 + (0.8 * k) / 8); return [[0, 0.2, 0.4], [1.9 * Math.cos(a), 0.2 + 1.9 * Math.sin(a) * 0.6, 0.4]]; }), thick: 0.02, from: 3, g: 180, float: 'a wiring diagram: the nine off-surround links' },
], (l, end) => {
  const alone = matched(MATCH.a); const mis = matched(sumOf(MATCH.a, MATCH.b)); const amp = matched(sumOf(MATCH.a, MATCH.a));
  const pick = l < 4.6 ? ['a alone', alone] : l < 13.0 ? ['a + its mirror: uniform', mis] : ['a + a: in phase', amp];
  return [
    lab('x', `${pick[0]}: x = ${pick[1].x.map((v) => f(v, 2)).join(', ')}`, [-2.0, 1.9, 0], { tone: 'gold', size: 'sm', alpha: l < 25.0 ? end(1.0) * (1 - win(l, 24.6, 25.2)) : 0 }),
    lab('wf', `Weber factor ${f(pick[1].factor)}`, [-2.0, 1.5, 0], { tone: 'gold', size: 'sm', alpha: l < 25.0 ? end(1.0) * (1 - win(l, 24.6, 25.2)) : 0 }),
    lab('sh', `shares ${shareOf(sumOf(MATCH.a, MATCH.b)).map((v) => f(v, 2)).join(' ')}: informational noise`, [-2.0, -2.0, 0.4], { tone: 'ember', size: 'xs', alpha: win(l, 8.8, 9.4, 12.6, 13.0) }),
    lab('art', 'later: the ART Matching Rule, where expectation alone only primes', [-2.0, -2.0, 0.4], { tone: 'light', size: 'xs', alpha: win(l, 21.6, 22.2, 24.8, 25.4) }),
    lab('one', 'one on-centre link', [0.5, 1.5, 0.4], { tone: 'gold', size: 'xs', alpha: end(26.0) }),
    lab('nine', 'n − 1 = 9 off-surround links  ·  C/B = 1/9', [0, -1.6, 0.4], { tone: 'ember', size: 'xs', alpha: end(26.4) }),
    lab('pred', 'untested: vary the reversal potentials of developing cells, count the surround links', [0, -2.1, 0.4], { tone: 'dim', size: 'xs', alpha: end(30.4) }),
  ];
});

// ---- the stamp -------------------------------------------------------------------------------------------------------------
const CX = (i) => -4.0 + i * 0.08; const PLY = -1.4;
const plot = (x, k) => x.map((v, i) => [CX(i), PLY + k * v, 0.45]);
const stampX = (l) => CX(4) + (CX(96) - CX(4)) * win(l, 8.8, 13.0);
const F = FLOOR_TOP; const RELIEF_Z = -0.4; const STAMP_Z = 0.25; const RAIL_Y = 1.86;
/** The relief the stamp reads: plateaus at -0.4 and 0.4 joined by a cliff (the step) or a slope (the ramp), standing on the floor. */
const relief = (id, x0, x1, o) => ({ id, kind: 'extrude', material: 'stone', channel: 1, pos: [0, 0, RELIEF_Z], outline: [[-4.0, F], [4.0, F], [4.0, 0.4], [x1, 0.4], [x0, -0.4], [-4.0, -0.4]], depth: 0.8, g: 260, k: 0.4, ...o });
const s5 = set('h5', (l) => {
  const sx = stampX(l); const ramp = l >= 25.6; const cx = ramp ? CX(70) : sx;
  return [
    floor('h5'),
    relief('h5-step', 0, 0, { to: 3 }), relief('h5-ramp', CX(30), CX(70), { from: 3 }),
    // the stamp hangs by a rod from a rail on two posts and is rolled along it, just in front of the relief
    ...[-4.6, 4.6].map((x, i) => ({ id: `h5-rail-post${'LR'[i]}`, kind: 'bar', material: 'iron', channel: 1, a: [x, F, STAMP_Z], b: [x, RAIL_Y + 0.03, STAMP_Z], thick: 0.04, g: 24 })),
    { id: 'h5-rail-bar', kind: 'bar', material: 'iron', channel: 1, a: [-4.6, RAIL_Y, STAMP_Z], b: [4.6, RAIL_Y, STAMP_Z], thick: 0.035, g: 60 },
    { id: 'h5-st-rod', kind: 'bar', material: 'iron', channel: 1, a: [cx, RAIL_Y - 0.03, STAMP_Z], b: [cx, 1.05, STAMP_Z], thick: 0.02, g: 16 },
    { id: 'h5-st-disc', kind: 'disc', material: 'brass', channel: 2, pos: [cx, 1.05, STAMP_Z], radius: 0.45, thick: 0.16, rot: [0, 0, -(sx - CX(4)) / 0.45], g: 120 },
    { id: 'h5-st-sponge', kind: 'band', material: 'wax', channel: 2, width: 0.14, closed: true, path: Array.from({ length: 25 }, (_, k) => { const a = (k / 24) * Math.PI * 2; return [cx + 0.75 * Math.cos(a), 1.05 + 0.75 * Math.sin(a), STAMP_Z + 0.08]; }), g: 80 },
    { id: 'h5-print', kind: 'slab', material: 'chalk', channel: 1, pos: [0, PLY, 0.35], size: [8.4, 0.9, 0.06], g: 120 },
    { id: 'h5-print-step', ...curve(plot(STEP, 6), { mat: 'iron', thick: 0.03, channel: 3, from: 1, to: 3, g: 220 }) },
    { id: 'h5-print-step10', ...curve(plot(STEP10, 6).map(([x, y, z]) => [x, y, z + 0.04]), { mat: 'chalk', thick: 0.018, channel: 3, from: 2, to: 3, g: 120 }) },
    { id: 'h5-print-ramp', ...curve(plot(RAMP, 30), { mat: 'iron', thick: 0.03, channel: 3, from: 3, g: 220 }) },
    ...slate('h5', [0, 2.55, -1.1], ['xᵢ = I·Σθₖ·Fₖᵢ / (A + I·Σθₖ·Gₖᵢ)', 'F = B·C − D·E (DOG)    G = C + E (SOG)', 'uniform silenced  ⇔  B·ΣC ≤ D·ΣE'], { h: 0.21, froms: [0, 0, 1], to: 3 }),
  ];
}, (l, end) => {
  const e1 = extremes(STEP); const e10 = extremes(STEP10); const er = extremes(RAMP);
  return [
    lab('pl', `plateaus: ${f(STEP[20], 4)} and ${f(STEP[80], 4)}  ·  ${suppressesUniform(SIM.C, SIM.E, SIM.p) ? 'B·ΣC = D·ΣE' : 'condition fails'}`, [-2.2, -2.2, 0.6], { tone: 'gold', size: 'xs', alpha: l < 25.4 ? end(13.6) * (1 - win(l, 25.0, 25.6)) : 0 }),
    lab('ed', `dark band ${f(e1.min)} at cell ${e1.argmin}, bright band +${f(e1.max)} at cell ${e1.argmax}`, [-2.2, -2.7, 0.6], { tone: 'light', size: 'xs', alpha: l < 25.4 ? end(17.6) * (1 - win(l, 25.0, 25.6)) : 0 }),
    lab('x10', `ten times the light: ${f(e10.min)} and +${f(e10.max)}`, [-2.2, -3.2, 0.6], { tone: 'light', size: 'xs', alpha: win(l, 21.8, 22.4, 25.0, 25.6) }),
    lab('mach', `Mach bands on the ramp: ${f(er.min, 4)} at its foot, +${f(er.max, 4)} at its top (drawn 5× taller)`, [-1.8, 2.0, 0.2], { tone: 'gold', size: 'xs', alpha: end(26.4) }),
    lab('sp', 'the sponge ring divides by the local sum (SOG): a plain stamp only subtracts', [1.6, -2.2, 0.6], { tone: 'dim', size: 'xs', alpha: win(l, 5.0, 5.6, 12.6, 13.0) }),
    lab('il', 'no contrast, no print: illusory contours need grouping (Chapter 3)', [-1.8, 1.65, 0.2], { tone: 'ember', size: 'xs', alpha: end(34.4) }),
  ];
});

export const PLAY = Object.freeze({
  id: 'c03d1',
  title: 'Below rest: the adaptation level and noise suppression',
  scenes: [
    {
      id: 'hyperpolarisation-adaptation-1', dur: 36, title: 'Step 1: below rest',
      beats: [
        { at: 0.4, say: 'Let inhibition push a cell below rest, down to −C.' },
        { at: 4.6, say: 'The surround now multiplies (x + C) instead of x.' },
        { at: 8.8, say: 'At rest, use I_i + J_i = I and J_i = I − I_i.' },
        { at: 13.0, say: 'Write I_i = θ_i·I: the C·I term joins the share.' },
        { at: 17.2, say: 'Solve: a Weber factor, the share, and an adaptation level.' },
        { at: 21.4, say: 'A bucket rides above the water exactly when θ_i > C/(B + C).' },
        { at: 25.6, say: 'Ten cells, B = 9, C = 1: the water stands at 0.1.' },
        { at: 29.8, say: 'Shares 0.3 and 0.2 rise; 0.1 sits on the line; 0.05 sinks.' },
      ],
      camera: phonedAt([{ at: 0, pos: [0, 0.7, 11.4], look: [0, 0.2, 0], span: 10.6 }, { at: 36, pos: [0.4, 0.6, 11.0], look: [0, 0.1, 0], span: 10.4 }], [[0, [0, 1.9, -2.1], 7.2], [22.1, [0, -0.6, 0], 8.4]]),
      shots: [{ at: 0.4, dur: 3.0, lift: 0.8, stagger: 0.5 }, { at: 8.8, dur: 1.2, stagger: 0.3 }, { at: 13.0, dur: 1.2, stagger: 0.3 }, { at: 17.2, dur: 1.2, stagger: 0.3 }],
      model: 'n = 10, A = 1, B = 9, C = 1, I = 10',
    },
    {
      id: 'hyperpolarisation-adaptation-2', dur: 32, title: 'Step 2: why excitation must win',
      beats: [
        { at: 0.4, say: 'Shares sum to one, so most of ten shares lie below 0.1.' },
        { at: 4.4, say: 'For enough cells to rise, the level C/(B + C) must sit low.' },
        { at: 8.4, say: 'Equal reaches, C = B: the water stands at 0.5.' },
        { at: 12.4, say: 'Then at most one cell of ten could ever be positive.' },
        { at: 16.4, say: 'B = 9C: the water falls to 0.1; every above-average share shows.' },
        { at: 20.4, say: 'Excitation reaches far above rest, inhibition only a little below.' },
        { at: 24.4, say: 'A broken symmetry in favour of excitation: adaptation-level theory.' },
        { at: 28.2, say: 'Its consequences should appear throughout the brain.' },
      ],
      camera: phonedAt([{ at: 2.5, pos: [0, 1.2, 10.8], look: [0, 0.3, 0], span: 10.2 }, { at: 32, pos: [0.6, 0.8, 10.4], look: [0.4, 0.2, 0], span: 10 }], [[0, [0, -0.3, 0], 8.2], [21.1, [2.6, 0.4, 1.0], 3.6]]),
      shots: [{ at: 0.4, dur: 1.6, stagger: 0.3 }, { at: 20.4, dur: 1.4, stagger: 0.3 }],
    },
    {
      id: 'hyperpolarisation-adaptation-3', dur: 32, title: 'Step 3: informational noise',
      beats: [
        { at: 0.4, say: 'Many inputs, equal totals at every cell: a uniform pattern.' },
        { at: 4.4, say: 'It favours no feature at all: informational noise.' },
        { at: 8.4, say: 'Learned, it would drag every memory toward the same blur.' },
        { at: 12.4, say: 'Choose the level C/(B + C) = 1/n.' },
        { at: 16.4, say: 'Then θ_i = 1/n gives x_i = 0 at every cell.' },
        { at: 20.4, say: 'However bright: no signal, and every learning gate stays shut.' },
        { at: 24.4, say: 'A real pattern still rises above the line and is learned.' },
        { at: 28.2, say: 'Noise suppressed, features kept: the broken symmetry pays.' },
      ],
      camera: phonedAt([{ at: 2.5, pos: [0, 1.0, 10.8], look: [0, 0.3, 0], span: 10.2 }, { at: 32, pos: [-0.4, 0.8, 10.6], look: [0, 0.2, 0], span: 10.2 }], [[0, [0, 0, 0], 8.2]]),
      shots: [{ at: 0.4, dur: 1.6, stagger: 0.3 }, { at: 24.4, dur: 1.2, stagger: 0.3 }],
      model: 'n = 10, A = 1, B = 9, C = 1',
    },
    {
      id: 'hyperpolarisation-adaptation-4', dur: 36, title: 'Step 4: matching, and a prediction',
      beats: [
        { at: 0.4, say: 'Two patterns meet at the same cells: bottom-up and top-down.' },
        { at: 4.6, say: 'Out of phase, teeth in the gaps: the sum is flat.' },
        { at: 8.8, say: 'Flat means uniform, suppressed as informational noise: mismatch cancels.' },
        { at: 13.0, say: 'In phase, teeth on teeth: the inputs add, ratios unchanged.' },
        { at: 17.2, say: 'The Weber factor grows from 2 to 2.667: the match is amplified.' },
        { at: 21.4, say: 'These seeds became the ART Matching Rule.' },
        { at: 25.4, say: 'Level 1/n gives C/B = 1/(n−1): one link in, n−1 links out.' },
        { at: 29.8, say: 'Prediction: a cell\'s voltage asymmetry steers how many surround links grow.' },
      ],
      camera: phonedAt([{ at: 2.5, pos: [0.2, 0.6, 10.0], look: [0.2, 0.1, 0], span: 9.0 }, { at: 24, pos: [0, 0.6, 9.6], look: [0, 0.1, 0], span: 9.0 }, { at: 36, pos: [0, 0.8, 9.2], look: [0, 0, 0], span: 8.6 }], [[0, [-2.1, -0.2, 0], 4.0], [26.1, [0, 0.2, 0.4], 4.4]]),
      shots: [{ at: 0.4, dur: 2.4, lift: 0.6, stagger: 0.4 }, { at: 4.6, dur: 1.2, stagger: 0.3 }, { at: 13.0, dur: 1.2, stagger: 0.3 }, { at: 25.4, dur: 1.6, stagger: 0.3 }],
      model: 'our worked case: n = 4, A = 1, B = 3, C = 1',
    },
    {
      id: 'distance-dependent', dur: 40, title: 'The stamp',
      beats: [
        { at: 0.4, say: 'Real surrounds weaken with distance: a narrow centre, a broad surround.' },
        { at: 4.6, say: 'The equilibrium divides a difference of Gaussians by their sum.' },
        { at: 8.8, say: 'Roll the stamp: on flat plateaus, high or low, it prints nothing.' },
        { at: 13.0, say: 'Uniform regions are silenced when B·ΣC ≤ D·ΣE.' },
        { at: 17.2, say: 'At the cliff: a dark band below, a bright band above.' },
        { at: 21.4, say: 'Ten times the light, nearly the same print: it reads the ratio.' },
        { at: 25.6, say: 'On a ramp, bands appear at its foot and its top: Mach bands.' },
        { at: 29.8, say: 'A contour detector that discounts the illuminant, before grouping and filling-in.' },
        { at: 34.0, say: 'It fails where contours have no contrast, as in illusory edges.' },
      ],
      camera: phonedAt([{ at: 2.5, pos: [0, 0.8, 10.8], look: [0, 0.1, 0], span: 9.6 }, { at: 40, pos: [0.3, 1.0, 10.4], look: [0.2, 0, 0], span: 9.6 }], [[0, [0, 0.4, 0], 9.6], [5.3, [0, 2.55, -1.1], 6.0], [9.5, [0, 0.4, 0], 9.6], [13.7, [0, 2.55, -1.1], 6.0], [17.9, [0, 0.4, 0], 9.6]]),
      shots: [{ at: 0.4, dur: 3.0, lift: 0.8, stagger: 0.5 }, { at: 13.0, dur: 1.4, stagger: 0.3 }, { at: 21.4, dur: 1.2, stagger: 0.3 }, { at: 25.6, dur: 1.6, stagger: 0.3 }],
      model: 'our kernels: widths 1 and 4, A = B = 1, D = 0.25, 100 cells',
    },
  ],
});

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'Difference of Gaussians and Mach bands, Wikipedia, CC BY-SA 4.0',
  href: 'https://en.wikipedia.org/wiki/Mach_bands',
  note: 'Captions are our own words after Grossberg, Conscious Mind, Resonant Brain (2021), chapter 2; no figure is reproduced. Activities, levels, factors, plateaus and bands are computed by js/core/cmrb/shunting.js.',
});

export const ANCHORS = Object.freeze({
  domain: 'Harbour',
  anchors: Object.freeze([
    Object.freeze({ noun: 'tide', shares: 'a water line every boat is measured against' }),
    Object.freeze({ noun: 'bucket', shares: 'floats above or sinks below the line by its load' }),
    Object.freeze({ noun: 'saw', shares: 'teeth that double in phase and fill each other\'s gaps out of phase' }),
    Object.freeze({ noun: 'sponge', shares: 'soaks up in proportion to the local amount' }),
    Object.freeze({ noun: 'map', shares: 'a relief of plateaus and cliffs to print from' }),
  ]),
});

export const CAST = Object.freeze([
  part('the adaptation level', 'tide', 'water', 'hyperpolarisation-adaptation-1', 'the level C/(B + C) a share must exceed for the cell to be active',
    'the water line of a harbour, above which a bucket shows and below which it sinks', 'c03d1.level',
    'the level is set inside each cell by B and C, not by any harbour shared from outside'),
  part('cells above and below rest', 'bucket', 'brass', 'hyperpolarisation-adaptation-2', 'a cell active when its share passes the level, hyperpolarised below it',
    'a brass bucket riding at the height of its load, above or under the water', 'c03d1.symmetry',
    'a bucket floats by weight; a cell\'s activity is computed from all the other inputs too'),
  part('matching and mismatch', 'saw', 'iron', 'hyperpolarisation-adaptation-4', 'two input patterns summed at the same cells, amplified in phase and cancelled out of phase',
    'two saws whose teeth stack on teeth or fill the gaps', 'c03d1.match',
    'real saws add height only; cells normalise the sum and grow their Weber factor'),
  part('the distance-dependent contour detector', 'stamp', 'brass', 'distance-dependent', 'a DOG divided by a SOG, silent on uniform regions and printing at edges',
    'a stamp with a raised centre and a broad moat, rolled over a relief, inking only at cliffs', 'c03d1.stamp',
    'the brain divides by the local sum as well as subtracting; a plain stamp only subtracts'),
]);

const range = (n, fn) => Array.from({ length: n }, (_, k) => fn(k));
const pattern = (n, seed) => { const raw = range(n, (i) => 0.05 + (((seed + 1) * 0.618034 + i * 0.7548777) % 1)); const s = raw.reduce((a, b) => a + b, 0); return raw.map((v) => v / s); };
const close = (a, b, e = 1e-6) => Math.abs(a - b) <= e * Math.max(1, Math.abs(a), Math.abs(b));

export const PROOFS = Object.freeze({
  'c03d1.level': proof('Integrating dx/dt = −A·x + (B − x)·I_i − (x + C)·J_i to rest lands on [(B + C)I/(A + I)]·[θ_i − C/(B + C)], and a cell is positive exactly when its share exceeds the level C/(B + C).', () => every(range(24, (k) => ({ th: pattern(4 + (k % 7), k), I: 10 ** ((k % 5) - 1), A: 0.5 + (k % 3) * 0.5, B: 3 + (k % 4) * 2, C: 0.5 + (k % 2) })), ({ th, I, A, B, C }) => {
    const In = th.map((t) => t * I); const tot = I; const n = th.length;
    const x = rk4((y, o) => { for (let i = 0; i < n; i += 1) o[i] = -A * y[i] + (B - y[i]) * In[i] - (y[i] + C) * (tot - In[i]); }, Array(n).fill(0), 0.1 / (A + tot), 600);
    const h = hyperpolarizing(In, { A, B, C });
    for (let i = 0; i < n; i += 1) { if (!close(x[i], h.x[i])) return `cell ${i}`; if ((h.x[i] > 1e-12) !== (th[i] > h.level + 1e-12)) return 'sign off the level'; }
    return true;
  })),
  'c03d1.symmetry': proof('Fewer than 1/level cells can be positive at once, since the shares sum to one: with C = B (level 0.5) at most one of ten, with B = 9C (level 0.1) up to nine; the worked pattern gives 0 and 2.', () => {
    const r = every(range(24, (k) => ({ th: pattern(10, k), BC: 1 + (k % 12) })), ({ th, BC }) => {
      const h = hyperpolarizing(th.map((t) => t * 10), { A: 1, B: BC, C: 1 }); const n = h.x.filter((v) => v > 1e-12).length;
      return n < 1 / h.level ? true : `${n} positive at level ${h.level}`;
    });
    if (!r.ok) return r;
    const c = [1, 9].map((B) => act(PATTERN, R.I, { A: 1, B, C: 1 }).x.filter((v) => v > 1e-9).length);
    return c.join() === '0,2' ? r : { ok: false, cases: r.cases, fault: c.join() };
  }),
  'c03d1.match': proof('A pattern plus its mirror is uniform and, at the level 1/n, silenced at every cell; a pattern plus itself keeps its shares while the Weber factor grows, so every active cell is amplified; the worked case gives 2 and 2.667.', () => {
    const r = every(range(24, (k) => ({ a: pattern(4, k), n: 4 })), ({ a, n }) => {
      const p = { A: 1, B: n - 1, C: 1 }; const mirror = a.map((v) => 2 / n - v);
      if (mirror.some((v) => v < 0)) return true;
      if (matched.length === 0) return 'no matcher';
      const mis = hyperpolarizing(sumOf(a, mirror), p); if (mis.x.some((v) => Math.abs(v) > 1e-12)) return 'mismatch not silenced';
      const one = hyperpolarizing(a, p); const two = hyperpolarizing(sumOf(a, a), p);
      if (!(two.factor > one.factor)) return 'no amplification';
      return two.x.every((v, i) => Math.abs(v) >= Math.abs(one.x[i]) - 1e-12) ? true : 'a cell shrank';
    });
    if (!r.ok) return r;
    const fs = [matched(MATCH.a).factor, matched(sumOf(MATCH.a, MATCH.a)).factor].map((v) => f(v));
    return fs.join() === '2.000,2.667' ? r : { ok: false, cases: r.cases, fault: fs.join() };
  }),
  'c03d1.stamp': proof('With B·ΣC = D·ΣE the kernel network is silent on any uniform input and on both plateaus of a step, whatever the levels, and its edge print keeps its sign pattern (dark below, bright above) when the light is scaled.', () => every(range(20, (k) => ({ lo: 0.5 + (k % 5), ratio: 1.5 + (k % 4), scale: 10 ** ((k % 3) - 1) })), ({ lo, ratio, scale }) => {
    if (!suppressesUniform(SIM.C, SIM.E, SIM.p)) return 'condition fails';
    const flat = kernelNetwork(Array(60).fill(lo * scale), SIM.C, SIM.E, SIM.p); if (flat.some((v) => Math.abs(v) > 1e-6)) return 'uniform not silenced';
    const x = kernelNetwork(stepInput(100, 50, lo * scale, lo * ratio * scale), SIM.C, SIM.E, SIM.p);
    if (Math.abs(x[15]) > 1e-6 || Math.abs(x[85]) > 1e-6) return 'plateau prints';
    const e = extremes(x); return e.min < 0 && e.max > 0 && e.argmin < 50 && e.argmax >= 50 ? true : 'edge print misplaced';
  })),
});

export function makeEpisode({ glyph, n } = {}) {
  return makeDive({ play: PLAY, sets: { 'hyperpolarisation-adaptation-1': s1, 'hyperpolarisation-adaptation-2': s2, 'hyperpolarisation-adaptation-3': s3, 'hyperpolarisation-adaptation-4': s4, 'distance-dependent': s5 }, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
}

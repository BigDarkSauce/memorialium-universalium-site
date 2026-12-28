/**
 * Film c10 (book cmrb): the sets of its first four scenes (seal-map, three-attentions, shroud, shroud-law) for the shared dive
 * kit. Every count, bit and drape is drawn from ./c10-values.js (js/core/cmrb attention, art, c10-seeing): the categories from
 * ART 1, the stencil from I ∧ V, the cloth's sag from the shroud network's computed activities.
 */
import { set, lab, win, slate, txt, cloud, trail, table, waxShape, cloth, clamp01, FY, FLOOR_TOP, easel } from './c10-kit.js';
import * as V from './c10-values.js';

const { f3 } = V;
const sh = (from, to) => ({ ...(from !== undefined ? { from } : {}), ...(to !== undefined ? { to } : {}) });
const bits = (v) => v.join(' ');

// =============================================== seal-map ===================================================================
const SEAL_X = -2.4; const MAP_X = 2.4; const COINS = [[-3.3, 0.5], [-2.6, -0.2], [-1.7, 0.6], [-3.0, -0.6], [-1.9, -0.4]];
const coinAt = (l) => Math.min(COINS.length - 1, Math.max(0, Math.floor((l - 1.0) / 1.6)));
const sealMap = set('sm', (l) => {
  const k = coinAt(l); const [cx, cz] = COINS[k]; const press = Math.max(0, Math.sin(Math.PI * clamp01(((l - 1.0) % 1.6) / 1.6)));
  return [
    table('sm-desk', [SEAL_X, 0], 3.4, 2.4), table('sm-map', [MAP_X, 0], 3.4, 2.4, { tint: '#3a332b' }),
    // the wall between the rooms: two jambs from the floor and a lintel across the doorway
    ...[[-0.9, 0.6], [1.05, 0.3]].map(([z, d], i) => ({ id: `sm-door-jamb${i}`, kind: 'slab', material: 'stone', channel: 1, tint: '#38332e', pos: [0, (FY + 2.0 + FLOOR_TOP) / 2, z], size: [0.3, FY + 2.0 - FLOOR_TOP, d], g: 60 })),
    { id: 'sm-door-lintel', kind: 'slab', material: 'stone', channel: 1, tint: '#38332e', pos: [0, FY + 1.85, 0.3], size: [0.3, 0.3, 1.8], g: 50 },
    { id: 'sm-wax', kind: 'slab', material: 'wax', channel: 2, tint: '#d8a35a', pos: [SEAL_X, FY + 0.03, 0], size: [2.6, 0.05, 1.8], g: 200, k: 0.6 },
    ...COINS.map(([x, z], i) => ({ id: `sm-imp${i}`, kind: 'disc', material: 'wax', channel: 2, tint: '#b8792f', pos: [x, FY + 0.08, z], rot: [-Math.PI / 2, 0, 0], radius: 0.2, thick: 0.04, g: 30, alpha: i <= k ? 1 : 0 })),
    ...COINS.map(([x, z], i) => ({ ...txt('A', [x, FY + 0.16, z + 0.05], { h: 0.22, ink: 'gold', font: 'serif' }), id: `sm-mk${i}`, alpha: i <= k ? 1 : 0 })),
    // the seal hangs from a swinging press arm on a post at the back of the desk, and comes down on each coin in turn
    { id: 'sm-press-foot', kind: 'slab', material: 'iron', channel: 1, pos: [SEAL_X, FY + 0.02, -1.06], size: [0.4, 0.04, 0.2], g: 20 },
    { id: 'sm-press-post', kind: 'bar', material: 'iron', channel: 1, a: [SEAL_X, FY + 0.04, -1.06], b: [SEAL_X, FY + 1.75, -1.06], thick: 0.05, g: 30 },
    { id: 'sm-press-arm', kind: 'bar', material: 'iron', channel: 1, a: [SEAL_X, FY + 1.75, -1.06], b: [cx, FY + 1.0 + 0.5 * (1 - press), cz], thick: 0.035, g: 30 },
    { id: 'sm-press-signet', kind: 'disc', material: 'gold', channel: 3, pos: [cx, FY + 0.35 + 0.5 * (1 - press), cz], rot: [-Math.PI / 2, 0, 0], radius: 0.24, thick: 0.12, g: 60 },
    { id: 'sm-press-handle', kind: 'bar', material: 'gold', channel: 3, a: [cx, FY + 0.42 + 0.5 * (1 - press), cz], b: [cx, FY + 1.0 + 0.5 * (1 - press), cz], thick: 0.05, g: 20 },
    { id: 'sm-grid', kind: 'grid', material: 'iron', channel: 1, pos: [MAP_X, FY + 0.03, 0], rot: [-Math.PI / 2, 0, 0], xs: [-1.4, -0.7, 0, 0.7, 1.4], ys: [-0.9, -0.3, 0.3, 0.9], z: 0, thick: 0.015, g: 120 },
    ...COINS.map(([x, z], i) => ({ id: `sm-c${i}`, kind: 'disc', material: 'brass', channel: 2, pos: [x + 4.8, FY + 0.06, z], rot: [-Math.PI / 2, 0, 0], radius: 0.16, thick: 0.05, g: 26 })),
    { id: 'sm-ptr', kind: 'bar', material: 'iron', channel: 2, a: [MAP_X + 1.6, FY + 0.6, 1.1], b: [cx + 4.8, FY + 0.12, cz], thick: 0.03, g: 30 },
    ...slate('sm-sl', [SEAL_X, 0.9, -1.6], [`our shape at ${V.POS.specific} places`, `view-specific ART: ${V.POS.specific} categories`, 'invariant: 1 category'], { h: 0.17, from: 2, ink: 'gold' }),
    ...slate('sm-tl', [MAP_X, 0.9, -1.6], [`${V.TALLY.objects} × ${V.TALLY.views} × ${V.TALLY.places} × ${V.TALLY.sizes} = ${V.SPECIFIC}`, 'specific categories to link'], { h: 0.17, from: 2, froms: [2, 2], ink: 'gold' }),
    { ...trail('light', [[-0.6, FY + 0.8, 0.3], [0, FY + 0.95, 0.3], [0.6, FY + 0.8, 0.3]], { g: 240, jitter: 0.12, from: 4 }), id: 'sm-door' },
    { ...txt('What', [SEAL_X, FY + 0.25, 1.35], { h: 0.3, ink: 'gold', font: 'serif', from: 4 }), id: 'sm-what' },
    { ...txt('Where', [MAP_X, FY + 0.25, 1.35], { h: 0.3, ink: 'gold', font: 'serif', from: 4 }), id: 'sm-where' },
  ];
}, (l, end) => [
  lab('same', 'the same mark, wherever the coin lay', [SEAL_X, FY + 0.9, 0.9], { tone: 'gold', size: 'xs', alpha: win(l, 1.6, 2.2, 8.6, 9.0) }),
  lab('noloc', 'it names, but cannot say where', [SEAL_X, FY + 1.6, 0.9], { tone: 'light', size: 'xs', alpha: win(l, 5.4, 6.0, 12.8, 13.2) }),
  lab('map', 'the map locates every coin, names none', [MAP_X, FY + 1.2, 0.9], { tone: 'light', size: 'xs', alpha: win(l, 18.6, 19.2, 22.0, 22.4) }),
  lab('it', 'ITp: view categories · ITa: invariant categories', [-2.4, 1.75, -1.4], { tone: 'light', size: 'xs', alpha: end(24.2) }),
  lab('brk', 'the analogy breaks: the streams are pathways in graded two-way contact, and the seal\'s invariance is learned while scanning', ([0, FY - 0.35, 1.6]).map((v, i) => v + [0, 2, 0][i]), { tone: 'dim', size: 'xs', alpha: win(l, 22.8, 23.4, 27.2, 27.8) }),
]);

// =============================================== three-attentions ===========================================================
const ST_X = -2.9; const LAMP_X = 0; const TH_X = 2.9; const FX = (i) => ST_X - 0.84 + 0.24 * i;
const threeAttentions = set('ta', (l) => {
  const glowRun = clamp01((l - 18.4) / 2.2); const OY = FY + 0.32; const outline = [[TH_X - 0.75, OY, -0.45], [TH_X + 0.75, OY, -0.45], [TH_X + 0.75, OY, 0.45], [TH_X - 0.75, OY, 0.45], [TH_X - 0.75, OY, -0.45]]; // along the top edge of the second shape
  const lit = outline.slice(0, 1 + Math.round(glowRun * 4));
  return [
    table('ta-bench', [0, 0], 9.0, 2.2, { tint: '#3a2f26' }),
    ...V.STENCIL.I.map((b, i) => (b ? { id: `ta-i${i}`, kind: 'spheres', material: 'stone', channel: 2, tint: '#8d8780', radius: 0.08, points: [[FX(i), FY + 0.1, 0.5]], g: 20 } : null)),
    { id: 'ta-sten-plate', kind: 'slab', material: 'brass', channel: 1, pos: [ST_X, FY + 0.55, 0.5], size: [2.1, 0.06, 0.5], g: 120, from: 1 },
    ...[-1, 1].map((sx, i) => ({ id: `ta-sten-leg${'LR'[i]}`, kind: 'bar', material: 'brass', channel: 1, a: [ST_X + sx * 0.98, FY, 0.5], b: [ST_X + sx * 0.98, FY + 0.52, 0.5], thick: 0.04, g: 16, from: 1 })),
    ...V.STENCIL.V.map((b, i) => (b ? { id: `ta-sten-h${i}`, kind: 'slab', material: 'stone', channel: 1, tint: '#141216', pos: [FX(i), FY + 0.59, 0.5], size: [0.13, 0.02, 0.2], g: 10, from: 1 } : null)),
    ...V.PASSED.map((b, i) => (b ? { id: `ta-sten-p${i}`, kind: 'spheres', material: 'gold', channel: 3, radius: 0.08, points: [[FX(i), FY + 0.69, 0.5]], g: 20, from: 1 } : null)),
    ...slate('ta-sl', [ST_X, 0.55, -1.35], [`I    ${bits(V.STENCIL.I)}`, `V    ${bits(V.STENCIL.V)}`, `I∧V  ${bits(V.PASSED)}`], { h: 0.16, from: 1, ink: 'gold' }),
    ...waxShape('ta-obj', [LAMP_X, 0.2], [1.2, 0.5, 0.8], { lit: win(l, 14.0, 15.0) }),
    { id: 'ta-lamp-foot', kind: 'slab', material: 'iron', channel: 1, pos: [LAMP_X - 1.1, FY + 0.02, -0.6], size: [0.36, 0.04, 0.36], g: 20 },
    { id: 'ta-lamp-post', kind: 'bar', material: 'iron', channel: 1, a: [LAMP_X - 1.1, FY + 0.04, -0.6], b: [LAMP_X - 1.1, 1.3, -0.6], thick: 0.04, g: 30 },
    { id: 'ta-lamp-arm', kind: 'bar', material: 'iron', channel: 1, a: [LAMP_X - 1.1, 1.3, -0.6], b: [LAMP_X, 1.3, 0.1], thick: 0.035, g: 30 },
    { id: 'ta-lamp-shade', kind: 'bowl', material: 'brass', channel: 2, pos: [LAMP_X, 1.25, 0.1], rot: [Math.PI, 0, 0], radius: 0.24, depth: 0.2, g: 60 },
    { ...cloud('light', [LAMP_X, -0.3, 0.2], [1.25, 2.4, 0.85], { g: 420, k: 0.9, from: 2 }), id: 'ta-beam' },
    ...waxShape('ta-obj2', [TH_X, 0], [1.5, 0.3, 0.9], { lit: 0.4, glow: false }),
    { id: 'ta-thread', kind: 'tubes', straight: true, material: 'thread', channel: 3, tint: '#f6dc8e', paths: [outline], thick: 0.02, g: 120, k: 0.6 + glowRun, from: 3 },
    { ...trail('light', lit.length > 1 ? lit : [outline[0], outline[0]], { g: 260, jitter: 0.04, from: 3 }), id: 'ta-glow' },
    { ...txt('stencil', [ST_X, FY + 0.15, 1.2], { h: 0.24, ink: 'gold', font: 'serif' }), id: 'ta-n0' },
    { ...txt('lamp', [LAMP_X, FY + 0.15, 1.2], { h: 0.24, ink: 'gold', font: 'serif', from: 2 }), id: 'ta-n1' },
    { ...txt('thread', [TH_X, FY + 0.15, 1.2], { h: 0.24, ink: 'gold', font: 'serif', from: 3 }), id: 'ta-n2' },
  ];
}, (l, end) => [
  lab('pa', 'prototype attention: which features (What)', [ST_X, 1.45, 0.5], { tone: 'gold', size: 'xs', alpha: win(l, 5.6, 6.2, 13.0, 13.4) }),
  lab('sa', 'surface attention: which places (Where)', [LAMP_X, 1.9, 0.1], { tone: 'gold', size: 'xs', alpha: win(l, 14.4, 15.0, 21.8, 22.2) }),
  lab('ba', 'boundary attention: along a grouping', [TH_X, 0.2, 0], { tone: 'gold', size: 'xs', alpha: end(19.0) }),
  lab('brk', 'the analogy breaks: these are brain processes that interact through feedback, not separate instruments', [0, FY - 0.35, 1.5], { tone: 'dim', size: 'xs', alpha: win(l, 22.8, 23.4, 27.2, 27.8) }),
]);

// =============================================== shroud =====================================================================
export const SHAPES = Object.freeze([{ c: [-1.3, 0], w: 1.3, d: 1.0, top: FY + 0.5 }, { c: [1.3, 0], w: 1.3, d: 1.0, top: FY + 0.5 }]);
/** Scene time to model time: inputs on over 5..17 s (20 units), then off over 17..25 s (40 units). */
export const modelTime = (l) => (l < 5 ? 0 : l < 17 ? ((l - 5) / 12) * 20 : Math.min(60, 20 + ((l - 17) / 8) * 40));
const drapeOf = (x) => clamp01(x / 0.55);
const shroudSet = set('sr', (l) => {
  const m = modelTime(l); const x = V.SQ.at(m); const on = m < 20 ? 1 : 0; const inputs = [1, 0.9];
  return [
    table('sr-table', [0, 0], 6.2, 2.8, { tint: '#221f24' }),
    ...SHAPES.flatMap((s, i) => waxShape(`sr-s${i}`, s.c, [s.w, 0.5, s.d], { tint: i ? '#d9cdb2' : '#f6ecd2', lit: clamp01(0.25 + 0.5 * on * inputs[i] + 0.9 * x[i]) })),
    ...cloth('sr-cloth', SHAPES, l < 5 ? [0, 0] : x.map(drapeOf), { Y: 0.9 }),
    { ...trail('light', [[-1.3, FY + 0.6, 0], [-1.3, 0.2, 0], [-1.3, 0.85, 0]], { g: Math.round(40 + 220 * x[0]), jitter: 0.08, from: 1 }), id: 'sr-up0' },
    { ...trail('light', [[1.3, FY + 0.6, 0], [1.3, 0.2, 0], [1.3, 0.85, 0]], { g: Math.round(40 + 220 * x[1]), jitter: 0.08, from: 1 }), id: 'sr-up1' },
    { ...txt('1.0', [-1.3, FY + 0.25, 0.65], { h: 0.2, ink: 'gold' }), id: 'sr-i0' },
    { ...txt('0.9', [1.3, FY + 0.25, 0.65], { h: 0.2, ink: 'gold' }), id: 'sr-i1' },
    ...slate('sr-o', [0, 1.0, -2.3], [`at offset: ${f3(V.SQ.atOffset[0])} | ${f3(V.SQ.atOffset[1])}`, `40 units later: ${f3(V.SQ.final[0])} | ${f3(V.SQ.final[1])}`], { h: 0.2, from: 2, froms: [2, 3], ink: 'gold' }),
  ];
}, (l, end) => [
  lab('v4', 'V4: two lit surfaces', [0, FY + 0.2, 1.4], { tone: 'light', size: 'xs', alpha: win(l, 1.4, 2.0, 8.6, 9.0) }),
  lab('ppc', 'PPC: the cloth above', [0, 1.05, 1.2], { tone: 'gold', size: 'xs', alpha: win(l, 5.4, 6.0, 12.8, 13.2) }),
  lab('x', `shroud now: ${f3(V.SQ.at(modelTime(l))[0])} | ${f3(V.SQ.at(modelTime(l))[1])}`, [0, 1.6, 0.4], { tone: 'gold', size: 'sm', alpha: win(l, 5.6, 6.2, 17.6, 18.0) }),
  lab('off', 'inputs off: the cloth keeps its winner', [0, FY + 0.2, 1.4], { tone: 'gold', size: 'xs', alpha: win(l, 17.2, 17.8, 25.8, 26.2) }),
  lab('brk', 'the analogy breaks: a shroud\'s total is bounded by shunting competition; the cloth\'s fixed size only hints at it', [0, FY - 0.4, 1.6], { tone: 'dim', size: 'xs', alpha: end(26.8) }),
]);

// =============================================== shroud-law =================================================================
const LAW = ['dxᵢ/dt = −A·xᵢ', '   + (B − xᵢ)·[Iᵢ + f(xᵢ)]', '   − xᵢ·Σₖ≠ᵢ f(xₖ)'];
const RUNS = [['f = 4x²', V.SQ], ['sigmoid', V.SIG], ['f = 2x', V.LIN]];
const law = set('lw', () => {
  const out = [
    table('lw-dais', [0, 0], 9.0, 2.0, { tint: '#26232a' }),
    { id: 'lw-board-slate', kind: 'slab', material: 'stone', channel: 1, tint: '#1e1c22', pos: [-1.7, 1.15, -1.3], size: [5.0, 2.0, 0.14], g: 200, k: 0.45 },
    ...easel('lw-board-ez', { x: [-4.2, 0.8], y: [0.15, 2.15], z: -1.3, d: 0.14 }),
    ...LAW.map((t, i) => ({ ...txt(t, [-4.0, 1.75 - 0.5 * i, -1.1], { h: 0.24, ink: 'gold', align: 'left', from: i + 1 }), id: `lw-t${i}` })),
    { ...txt('A = B = 1 (ours)', [-1.7, 0.35, -1.1], { h: 0.16, ink: 'chalk', from: 1 }), id: 'lw-ab' },
  ];
  RUNS.forEach(([name, r], k) => {
    const x = 1.6 + 1.3 * k; const from = k === 0 ? 4 : 5; const base = FY + 0.5;
    out.push({ id: `lw-pl${k}`, kind: 'slab', material: 'stone', channel: 1, tint: '#3a3530', pos: [x, FY + 0.25, 0.2], size: [1.1, 0.5, 0.5], g: 60, from });
    r.final.forEach((v, i) => out.push({ id: `lw-c${k}${i}`, kind: 'slab', material: 'gold', channel: 2, tint: i ? '#b08a3e' : undefined, pos: [x - 0.24 + 0.48 * i, base + Math.max(0.02, 3.2 * v) / 2, 0.2], size: [0.34, Math.max(0.02, 3.2 * v), 0.3], g: 30, from }));
    out.push({ ...txt(name, [x, FY + 0.34, 0.6], { h: 0.16, ink: 'gold', from }), id: `lw-n${k}` });
    out.push({ ...txt(`${f3(r.final[0])} | ${f3(r.final[1])}`, [x, FY + 0.12, 0.6], { h: 0.13, ink: 'chalk', from }), id: `lw-v${k}` });
  });
  return out.map((p) => (p.tint === undefined ? (({ tint, ...q }) => q)(p) : p));
}, (l, end) => [
  lab('d', 'decay toward rest', [-1.7, 2.45, -1.3], { tone: 'light', size: 'xs', alpha: win(l, 5.4, 6.0, 8.8, 9.2) }),
  lab('e', 'excitation, shunted by the room left', [-1.7, 2.45, -1.3], { tone: 'light', size: 'xs', alpha: win(l, 9.6, 10.2, 13.2, 13.6) }),
  lab('i', 'the off-surround: inhibition scaled by x itself', [-1.7, 2.45, -1.3], { tone: 'light', size: 'xs', alpha: win(l, 14.0, 14.6, 17.6, 18.0) }),
  lab('c', 'choice and storage', [1.6, 1.25, 0.2], { tone: 'gold', size: 'xs', alpha: end(18.8) }),
  lab('n', 'no choice: both stored', [4.2, 0.55, 0.2], { tone: 'ember', size: 'xs', alpha: end(23.2) }),
]);

export const SETS1 = Object.freeze({ 'seal-map': sealMap, 'three-attentions': threeAttentions, shroud: shroudSet, 'shroud-law': law });
export { sh };

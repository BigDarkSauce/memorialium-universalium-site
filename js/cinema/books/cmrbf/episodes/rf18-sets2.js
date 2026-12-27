/**
 * Film rf18 (book cmrbf): its last seven scenes as sets for the shared dive kit (divide, below, dials, columns, network,
 * cable, coda) and the hold "Divide, don't subtract". The cistern stands at the computed steady voltage of the branches it
 * shows; the mercury jars at the computed shunting equilibria; the trough's cisterns at the computed exp(−x/λ).
 */
import { set, lab, win, floor, TOP, range, clamp01, plotBoard, curve, bars, baseLine, PB, bP, mercuryColumn, jarLevelY, cistern, tap, CS, trough, tgX, troughTap, surfY } from './rf18-kit.js';
import { tray, jarX, TR, totalX } from './rf06-kit.js';
import { slate } from './rf07-sets.js';
import { T4, T5, T6 } from './rf18-play.js';
import { beatOf, go } from './rf14-sets.js';
import { say, apparatus, LV } from './rf18-sets.js';
import * as V from './rf18-values.js';

const M = V.M; const fmt = V.fmt;
const gold = (id, pts) => ({ id, float: 'held taut on the woven sheet in front of its board', kind: 'spheres', material: 'gold', channel: 3, points: pts, radius: 0.04, g: 12 * pts.length + 12 });
const dep = (gE, gI, EI = -70) => M.depolarisation(gE, gI, { EI });

// ================================================ divide: shunting inhibition ==========================================================
const DIV = [[1, 0], [1, 0], [1, 1], [0, 1], [2, 2], [4, 4]];
const DIVSEQ = [[1, 0], [1, 1], [1, 3], [0, 1], [2, 2], [4, 4]]; const DIVAT = [T6[1], T6[2], T6[2] + 1.6, T6[3], T6[4], T6[4] + 1.6];
const divPair = (l) => { const b = beatOf(l, T6); if (b === 2) return l < T6[2] + 1.6 ? [1, 1] : [1, 3]; if (b === 4) return l < T6[4] + 1.6 ? [2, 2] : [4, 4]; if (b === 5) return [4, 4]; return DIV[b]; };
const divideSet = set('dv', (l) => {
  const b = beatOf(l, T6); const [gE, gI] = divPair(l); const u = dep(gE, gI);
  const shown = DIVSEQ.filter((p, i) => l >= DIVAT[i]);
  return [
    floor('dv-floor'), ...apparatus('dv', l, { gE, gI, Vnow: -70 + u }),
    ...plotBoard('dv'), baseLine('dv-base'), curve('dv-35', [[0, 0.035 * 35], [1, 0.035 * 35]], { straight: true, material: 'brass', thick: 0.006 }),
    bars('dv-u', [0, 1, 2, 3, 4, 5].map((i) => (shown[i] ? 0.035 * dep(...shown[i]) : 0)), { thick: 0.1, g: 120, material: 'thread', tint: '#e0b04a' }),
    say('dv-r0', `gₑ = ${gE}, gᵢ = ${gI}: rise ${fmt(u, 2)} mV`, 0),
    say('dv-r1', b >= 5 ? 'brass line: 70 × ½ = 35.00' : 'the right drain\'s mouth: at rest', 1),
    ...slate('dv-pf', l, T6, [[0, 'Eᵢ = Eₗ:  gᵢ(Eᵢ − Eₗ) = 0'], [1, 'u = gₑ(Eₑ − Eₗ)/(gₗ + gₑ + gᵢ)'], [2, `70/2 = ${V.DRAIN.dep[0]},  70/3 = ${V.DRAIN.dep[1]}`], [2, `70/5 = ${V.DRAIN.dep[2]}`], [3, `gₑ = 0:  u = ${V.DRAIN.alone}`], [4, `140/5 = ${V.DRAIN.scaled[0]},  280/9 = ${V.DRAIN.scaled[1]}`], [5, `70k/(1 + 2k) → ${V.DRAIN.limit}`]], { h: 0.15 }),
  ];
}, (l) => [
  lab('mouth', 'the inhibitory drain: its mouth at the rest line', [-2.4, TOP + 0.05, 1.1], { tone: 'gold', size: 'xs', alpha: win(l, 1.0, 1.6, 3.4, 3.7) }),
  lab('bars', 'bars: the rise for each pair, in turn', [PB.x0 + 1.0, TOP + 0.03, 0.45], { tone: 'light', size: 'xs', alpha: win(l, 7.8, 8.4, 9.9, 10.2) }),
]);

// ================================================ below: hyperpolarising inhibition =======================================================
const belowSet = set('bw', (l) => {
  const b = beatOf(l, T5); const gEs = V.HYPER.gE; const gE = b === 2 ? 0 : b === 3 ? gEs[Math.min(3, Math.floor((l - T5[3]) / 0.85))] : 1; const v = M.steadyV([[1, -70], [gE, 0], [1, -90]]);
  return [
    floor('bw-floor'), ...apparatus('bw', l, { gE, gI: 1, EI: -90, Vnow: v }),
    ...plotBoard('bw'), baseLine('bw-base', { base: TOP + 0.95 }),
    bars('bw-sh', [...V.HYPER.shuntV.map((u) => 0.016 * u), 0, 0, 0, 0], { thick: 0.08, g: 80, base: TOP + 0.95 }),
    bars('bw-hy', [0, 0, 0, 0, ...V.HYPER.hyperV.map((u) => 0.016 * u)], { thick: 0.08, g: 80, base: TOP + 0.95, material: 'thread', tint: '#e0b04a' }),
    say('bw-r0', `gₑ = ${gE}, gᵢ = 1, Eᵢ = −90: ${fmt(v, 2)} mV`, 0),
    say('bw-r1', 'bars: brass shunting, gold −90', 1),
    ...slate('bw-pf', l, T5, [[0, 'gᵢ(Eᵢ − Eₗ) = −20 gᵢ'], [1, `(−70 + 0 − 90)/3 = ${V.HYPER.V}`], [2, `(−70 − 90)/2 = ${V.HYPER.alone}`], [3, `u = (70gₑ − 20)/(2 + gₑ)`], [4, 'divides and subtracts']], { h: 0.15 }),
  ];
}, (l) => [
  lab('low', 'the drain\'s mouth moved below rest, to −90 mV', [-2.4, TOP + 0.05, 1.1], { tone: 'gold', size: 'xs', alpha: win(l, 1.0, 1.6, 6.8, 7.1) }),
]);

// ================================================ dials: the hold ==========================================================================
export const START = Object.freeze({ gE: 1, gI: 1, EI: -90 });
export const DIALS = Object.freeze([
  Object.freeze({ id: 'gE', label: 'excitation gₑ', min: 0, max: 4, step: 0.5 }),
  Object.freeze({ id: 'gI', label: 'inhibition gᵢ', min: 0, max: 6, step: 0.5 }),
  Object.freeze({ id: 'EI', label: 'the drain\'s level Eᵢ', min: -90, max: -50, step: 5, unit: 'mV' }),
]);
const snap = (v, lo, hi, st) => Math.min(hi, Math.max(lo, Math.round(v / st) * st));
const readS = (s) => ({ gE: snap(s.gE ?? START.gE, 0, 4, 0.5), gI: snap(s.gI ?? START.gI, 0, 6, 0.5), EI: snap(s.EI ?? START.EI, -90, -50, 5) });
export const readings = (state) => {
  const r = readS(state); const alone = dep(0, r.gI, r.EI); const rise = dep(r.gE, r.gI, r.EI); const x4 = dep(4 * r.gE, 4 * r.gI, r.EI);
  const limit = r.gE + r.gI > 0 ? (r.gE * 70 + r.gI * (r.EI + 70)) / (r.gE + r.gI) : 0;
  return { ...r, alone, rise, x4, limit, V: -70 + rise };
};
/** Won when inhibition alone moves the resting cell 0 mV (Eᵢ = −70, with the drain open) and the rise shows 23.33 mV. */
export function judge(state) {
  const m = readings(state);
  if (m.gI <= 0) return { won: false, say: 'Open the inhibitory drain (gᵢ above 0) to test its level.' };
  if (Math.abs(m.alone) > 1e-9) return { won: false, say: `Inhibition alone moves the cell ${fmt(m.alone, 2)} mV: move its level until that is 0.` };
  if (fmt(m.rise, 2) !== V.HOLDV.target) return { won: false, say: `Eᵢ = −70: silent alone. The rise is ${fmt(m.rise, 2)} mV; make it ${V.HOLDV.target}.` };
  return { won: true, say: `Divided: ${fmt(m.rise, 2)} mV. Both ×4: ${fmt(m.x4, 2)} mV, toward ${fmt(m.limit, 2)}.` };
}
export const readout = (state) => { const m = readings(state); return `gₑ ${fmt(m.gE, 1)}, gᵢ ${fmt(m.gI, 1)}, Eᵢ ${fmt(m.EI, 0)} mV: alone ${fmt(m.alone, 2)} mV, rise ${fmt(m.rise, 2)} mV; both ×4: ${fmt(m.x4, 2)} mV.`; };
/** The parts the dials move: the cistern and its three branches at the dialled values, the board's bars (now, ×4, limit). */
export function holdLayout(state, prev, mix = 1, time = 0) {
  const m = readings(state); const pm = prev ? readings(prev) : m; const u = clamp01(mix); const v = pm.V + (m.V - pm.V) * u;
  return [
    floor('dl-floor'), ...apparatus('dl', time, { gE: m.gE, gI: m.gI, EI: m.EI, Vnow: v, gmax: 6 }),
    ...plotBoard('dl'), baseLine('dl-base', { base: TOP + 0.95 }),
    bars('dl-b', [m.alone, m.rise, m.x4, m.limit].map((x) => 0.016 * x), { thick: 0.14, g: 120, base: TOP + 0.95, material: 'thread', tint: '#e0b04a' }),
    curve('dl-t', [[0, 0.016 * 23.333 + 0.4], [1, 0.016 * 23.333 + 0.4]], { straight: true, material: 'brass', thick: 0.006, base: TOP + 0.55 }),
  ];
}
const dialsSet = set('dl', (l) => holdLayout(START, null, 1, l));

// ================================================ columns: the shunting equation ============================================================
const XA = -4.6; const XB = -3.2; const HC = 1.6;
/** A jar for x in [−C, B] (B = 1): mercury standing at x, a chalk ring at rest (x = 0). */
const cellJar = (id, x, xv, C) => {
  const v = (xv + C) / (1 + C); const ring = C / (1 + C);
  return [...mercuryColumn(id, [x, TOP, CS.Z], v, { h: HC, r: 0.17, ringAt: 1 }),
    { id: `${id}-rest`, float: 'a chalk line drawn round the column', kind: 'tubes', material: 'chalk', channel: 1, paths: [range(25).map((k) => [x + 0.19 * Math.cos((k / 24) * 6.283), jarLevelY(TOP, HC, ring), CS.Z + 0.19 * Math.sin((k / 24) * 6.283)])], thick: 0.012, g: 30 }];
};
const colJ = (l) => { const b = beatOf(l, T6); if (b === 4 || b === 5) return V.JS[Math.min(3, Math.floor((l - T6[b]) / 0.85))]; return 0; };
const columnsSet = set('co', (l) => {
  const b = beatOf(l, T6); const J = colJ(l);
  const a = V.CELL.x0V[V.JS.indexOf(J)]; const c = V.CELL.x1V[V.JS.indexOf(J)];
  const xs = (C) => range(61).map((i) => { const jj = (5 * i) / 60; return [i / 60, 0.5 + 1.1 * ((1 * 1 - C * jj) / (1 + 1 + jj))]; });
  return [
    floor('co-floor'), ...cellJar('co-a', XA, a, 0), ...(b >= 2 ? cellJar('co-b', XB, c, 0.5) : []),
    ...plotBoard('co'), baseLine('co-base'), curve('co-zero', [[0, 0.5], [1, 0.5]], { straight: true, thick: 0.005 }),
    curve('co-c0', xs(0), { material: 'thread', tint: '#e0b04a', thick: 0.012 }), ...(b >= 5 ? [curve('co-c1', xs(0.5), { material: 'brass', thick: 0.009 })] : []),
    ...(b >= 4 ? [gold('co-pts', V.JS.filter((j) => j <= J || b === 5).map((j, i) => bP(j / 5, 0.5 + 1.1 * V.CELL.x0V[i], 1, 0.05)))] : []),
    say('co-r0', b === 3 ? `E = J = 5: ${V.CELL.wallB} at B, ${V.CELL.wallC} at −C` : b >= 4 ? `J = ${J}: x* = ${V.CELL.x0[V.JS.indexOf(J)]}${b >= 5 ? `;  C = 0.5: ${V.CELL.x1[V.JS.indexOf(J)]}` : ''}` : `B = ${V.CELL.B} mV above rest`, 0),
    say('co-r1', b >= 2 ? 'left C = 0, right C = 0.5' : 'ceiling B; chalk ring: rest', 1),
    ...slate('co-pf', l, T6, [[0, 'x = V − Eₗ'], [1, 'dx/dt = −Ax + (B − x)E − (x + C)J'], [2, 'A = gₗ/C,  E = gₑ/C,  J = gᵢ/C'], [3, 'x = B: rate ≤ 0;  x = −C: ≥ 0'], [4, 'x* = (BE − CJ)/(A + E + J)'], [5, 'rate A + E + J = 2, 3, 4, 6']], { h: 0.15 }),
  ];
}, (l) => [
  lab('jar', 'mercury: x; brass ring: the ceiling B; chalk: rest', [-3.9, TOP + 0.05, 1.05], { tone: 'light', size: 'xs', alpha: win(l, 1.0, 1.6, 6.8, 7.1) }),
]);

// ================================================ network: jars on one tray ==================================================================
const netSet = set('nw', (l) => {
  const b = beatOf(l, T5); const unc = b >= 4; const big = b === 3; const x = big ? V.NET.x10V : V.NET.x1V; const tot = big ? Number(V.NET.t10) : Number(V.NET.t1);
  const lv = unc ? V.NET.uncV : x;
  return [
    floor('nw-floor'),
    ...(unc ? lv.flatMap((v, i) => mercuryColumn(`nw-u${i}`, [jarX(i), TOP + 0.04, TR.Z], v, {})) : tray('nw-tr', lv, { total: b >= 2 ? tot : undefined })),
    ...(unc ? lv.map((_, i) => ({ id: `nw-u${i}-cupbase`, kind: 'slab', material: 'stone', channel: 1, tint: '#6a6258', pos: [jarX(i), TOP + 0.02, TR.Z], size: [0.5, 0.04, 0.5], g: 12 })) : []),
    ...plotBoard('nw'), baseLine('nw-base'),
    bars('nw-x', [...(unc ? V.NET.uncV : x), unc ? 0 : tot].map((v) => 1.4 * v), { thick: 0.14, g: 120, material: unc ? 'brass' : 'thread', tint: unc ? undefined : '#e0b04a' }),
    curve('nw-B', [[0, 1.4], [1, 1.4]], { straight: true, material: 'brass', thick: 0.006 }),
    say('nw-r0', unc ? `uncoupled: ${V.NET.unc.join(', ')}` : big ? `inputs 10, 20, 10: total ${V.NET.t10}` : 'inputs 1, 2, 1 on one tray', 0),
    say('nw-r1', unc ? 'each on its own cup: all near the brim' : b >= 2 ? 'the widest jar: the total, under B' : 'own input fills; the others press', 1),
    ...slate('nw-pf', l, T5, [[0, 'dxᵢ/dt = −Axᵢ + (B − xᵢ)Iᵢ − xᵢ Σ Iₖ'], [1, 'xᵢ = B Iᵢ/(A + I),  I = Σ Iₖ'], [2, `(1, 2, 1): ${V.NET.x1.join(', ')}`], [3, `(10, 20, 10): ${V.NET.x10.join(', ')}`], [3, `totals ${V.NET.t1}, ${V.NET.t10}, ${V.NET.t100}`], [4, 'alone: x = BI/(A + I) → B']], { h: 0.15 }),
  ];
}, (l) => [
  lab('total', 'the total grows toward B: nothing is conserved', [-3.9, TOP + 0.05, 1.05], { tone: 'gold', size: 'xs', alpha: win(l, 7.8, 8.4, 9.9, 10.2) }),
]);

// ================================================ cable: the space constant =================================================================
const NC = 9; const STEP = 250; // μm between the trough's cisterns
const cableSet = set('cb', (l) => {
  const b = beatOf(l, T5); const lam = b >= 3 && l > T5[3] + 1.6 ? V.CABLE.thickV : V.CABLE.thinV; const fill = go(l, 0.6, 1.5);
  const lv = range(NC).map((i) => 0.9 * fill * Math.exp(-(i * STEP) / lam));
  return [
    floor('cb-floor'), ...trough('cb-tg', lv), ...troughTap('cb-tap', 0, NC, true, l),
    ...range(NC).filter((i) => i % 2 === 0).map((i) => ({ id: `cb-x${i}`, kind: 'text', text: `${i * STEP}`, pos: [tgX(i, NC) - 0.12, TOP + 0.12 + 1.25 + 0.08, 0.15], height: 0.13, font: 'mono', material: 'chalk', channel: 3, g: 50 })),
    ...plotBoard('cb'), baseLine('cb-base'),
    curve('cb-thin', range(61).map((i) => [i / 60, 1.5 * Math.exp(-(2000 * i) / 60 / V.CABLE.thinV)]), { material: 'thread', tint: '#e0b04a', thick: 0.012 }),
    curve('cb-thick', range(61).map((i) => [i / 60, 1.5 * Math.exp(-(2000 * i) / 60 / V.CABLE.thickV)]), { material: 'brass', thick: 0.009 }),
    ...(b >= 3 ? [gold('cb-pts', [bP(0.25, 1.5 * Number(V.CABLE.at500), 1, 0.05), bP(0.25, 1.5 * Number(V.CABLE.at500thick), 1, 0.05)])] : []),
    say('cb-r0', `λ = ${fmt(lam, 0)} μm: diameter ${lam > 700 ? 4 : 1} μm`, 0),
    say('cb-r1', 'numbers: μm from the tap', 1),
    ...slate('cb-pf', l, T5, [[0, 'V(x) = V(0) exp(−x/λ)'], [1, 'λ = √(Rm d / (4 Ri))'], [2, `d = 1 μm: ${V.CABLE.thin} μm`], [2, `d = 4 μm: ${V.CABLE.thick} μm`], [3, `e⁻¹ = ${V.CABLE.at500},  e⁻⁰·⁵ = ${V.CABLE.at500thick}`], [4, `1000 μm, thin: ${V.CABLE.at1000}`]], { h: 0.15 }),
  ];
}, (l) => [
  lab('trough', 'a hewn stone trough of cisterns: a dendrite', [-3.9, TOP + 0.05, 1.1], { tone: 'light', size: 'xs', alpha: win(l, 1.0, 1.6, 6.8, 7.1) }),
  lab('curves', 'gold: 1 μm across;  brass: 4 μm', [PB.x0 + 1.0, TOP + 0.03, 0.45], { tone: 'light', size: 'xs', alpha: win(l, 7.8, 8.4, 9.9, 10.2) }),
]);

// ================================================ coda =========================================================================================
const codaSet = set('cd', (l) => [floor('cd-floor'), ...cistern('cd-cis', CS.X, 0.9, {}), ...tap('cd-tap', CS.X - 1.3, CS.X - 0.15, CS.Z, CS.H + 0.1, 0.4, surfY(0.9), l), say('cd-r0', 'a leaky tank, a shunting law', 0)]);

export const SETS2 = { divide: divideSet, below: belowSet, dials: dialsSet, columns: columnsSet, network: netSet, cable: cableSet, coda: codaSet };
void T4; void totalX; void LV;

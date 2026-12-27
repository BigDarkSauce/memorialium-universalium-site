/**
 * Film rf09 (book cmrbf): its last five scenes as sets for the shared dive kit (derive, campfires, rest, symmetry, coda), and the
 * hold "Break the symmetry". The jars hold the computed activities and the gauge the computed V; each fire is as tall as the
 * computed May-Leonard activity; the hold's pipes take their bores from the dials, and its board draws the computed V at each of
 * the run's 100 checks with every rise marked.
 */
import { set, lab, win, floor, txt, TOP, board, BZ, P, FL, ringOfFires, HEARTHS, gauge, bench, jars, siphons, oneWay, JARS, levelY, waxTray, seal, TRAYW } from './rf09-kit.js';
import { createDialHold } from '../../../dial-hold.js';
import { slate, T5 } from './rf07-sets.js';
import { clampT, above, netAt, jarSet, vGauge } from './rf09-sets.js';
import * as V from './rf09-values.js';

const F = V.fmt;
const T6 = [...T5, 20.8];

// ================================================ derive: the gauge of total head ==========================================
const deriveSet = set('dv', (l) => {
  const tm = 200 * clampT(l / 23, 0, 1) ** 2; const s = netAt(tm);
  return [
    floor('dv-floor'), ...jarSet('dv', s),
    above('dv-r0', `V = ${F(s.V, 4)}`, 0, { y: TOP + 2.45 }),
    above('dv-r1', l < 4.4 ? 'the gauge: total head V' : l < 8.4 ? 'step 1: each jar\'s own drive' : l < 16.8 ? 'steps 2, 3: the siphons, both ways' : 'steps 4, 5: the gauge only falls', 1, { y: TOP + 2.45 }),
    ...slate('dv-pf', l, T6, [[0, 'V = −Σᵢ ∫₀ˣⁱ bᵢ dᵢ′ ds'], [0, '      + ½ Σⱼₖ cⱼₖ dⱼ dₖ'], [1, '1: (∫₀ˣⁱ bᵢ dᵢ′ ds)′ = bᵢ dᵢ′ xᵢ′'], [2, '2: ½Σ cⱼₖ dⱼ′xⱼ′ dₖ + ½Σ cⱼₖ dⱼ dₖ′xₖ′'], [3, '3: j ↔ k, cₖⱼ = cⱼₖ: Σⱼ dⱼ′xⱼ′ Σₖ cⱼₖ dₖ'], [4, '4: dV/dt = −Σ dᵢ′xᵢ′ [bᵢ − Σₖ cᵢₖ dₖ]'], [4, '5: = −Σ aᵢ dᵢ′ [bᵢ − Σₖ cᵢₖ dₖ]² ≤ 0'], [5, 'c = S + A,  A = (c − cᵀ)/2'], [5, `c₁₂ 0.2, c₂₁ 1.8: extra ${V.GAP}`]], { h: 0.14 }),
  ];
}, (l) => [
  lab('once', 'symmetry is used here, once', [JARS.xs[1], levelY(0) + JARS.H + 0.65, JARS.z], { tone: 'gold', size: 'xs', alpha: win(l, 13.4, 14.0, 16.4, 16.8) }),
]);

// ================================================ campfires: three fires in a ring ==========================================
const RV = V.RINGRUN.map((s) => s.V); const RVMIN = Math.min(...RV); const RVMAX = Math.max(...RV);
const ringAt = (t) => { const k = clampT(t / V.RING_DT, 0, V.RINGRUN.length - 1); const i = Math.min(V.RINGRUN.length - 2, Math.floor(k)); const u = k - i; const a = V.RINGRUN[i]; const b = V.RINGRUN[i + 1]; return { x: a.x.map((v, d) => v + (b.x[d] - v) * u), V: a.V + (b.V - a.V) * u }; };
const winAt = (t) => V.at(V.WINRUN, clampT(t, 0, 40), V.RING_DT);
const campfiresSet = set('cf', (l) => {
  const still = l >= 16.8; const tm = still ? clampT((l - 17) * 10, 0, 40) : clampT((l - 0.6) * 15.5, 0, 300);
  const s = still ? { x: winAt(tm), V: null } : ringAt(tm);
  return [
    floor('cf-floor'), ...ringOfFires('cf-h', s.x),
    ...(still ? [] : gauge('cf-gauge', -0.75, 0.15, (s.V - RVMIN) / (RVMAX - RVMIN), [{ v: 1, say: 'high' }, { v: 0, say: 'low' }], { H: 1.6, side: 'right' })),
    above('cf-r0', `t = ${F(tm, 1)}${still ? ', still air' : ''}`, 0, { y: TOP + 2.45 }),
    above('cf-r1', `fires (${s.x.map((v) => F(v, 2)).join(', ')})`, 1, { y: TOP + 2.45 }),
    ...slate('cf-pf', l, T5, [[0, 'xᵢ′ = xᵢ(1 − xᵢ − 0.8xᵢ₊₁ − 1.3xᵢ₊₂)'], [1, 'aᵢ = xᵢ,  bᵢ = 1 − xᵢ,  d = x'], [1, 'c₁₂ = 0.8,  but  c₂₁ = 1.3'], [2, 'peaks: maxima of x₁ above 0.5'], [2, `t = ${V.RING.peaks.join(', ')}`], [3, 'V with 1.05 off the diagonal'], [3, `rose in ${V.RING.rises} of ${V.RING.checks} checks`], [4, `both 1.05: ${V.RING.win}`]], { h: 0.15 }),
  ];
}, (l) => [
  lab('smoke', 'smoke drifts round the ring: 1.3 ahead, 0.8 behind', [-3.2, TOP + 1.9, -0.4], { tone: 'light', size: 'xs', alpha: win(l, 1.2, 1.8, 4.0, 4.4) }),
  lab('ember', 'an ember near zero is not out: the second dive', [HEARTHS[2][0], TOP + 1.7, HEARTHS[2][1]], { tone: 'gold', size: 'xs', alpha: win(l, 13.4, 14.0, 16.4, 16.8) }),
]);

// ================================================ rest: embers, jars and hollows ============================================
const P1 = [1, 1, 1, -1, -1, -1];
const restSet = set('rs', (l) => {
  const end = netAt(200);
  return [
    floor('rs-floor'),
    ...(l < 4.4 ? jarSet('rs', end) : [
      ...waxTray('rs-tray', l < 8.4 ? [-1, 1, 1, -1, -1, -1] : P1, { hollows: l >= 8.4 ? [-0.7, 0.7] : [] }),
      ...seal('rs-seal0', TRAYW.cx - 0.7, TOP + (l >= 8.4 ? 0.15 : 0.65), TRAYW.cz - 0.15),
      ...seal('rs-seal1', TRAYW.cx + 0.7, TOP + (l >= 8.4 ? 0.15 : 0.65), TRAYW.cz - 0.15),
      ...(l < 8.4 ? [0.7, -0.7].map((dx, k) => ({ id: `rs-seal${1 - k}-stand`, kind: 'bar', material: 'wood', channel: 1, a: [TRAYW.cx + dx + 0.42, TOP + 0.14, TRAYW.cz - 0.15], b: [TRAYW.cx + dx + 0.42, TOP + 1.15, TRAYW.cz - 0.15], thick: 0.05, g: 10 })) : []),
      ...(l < 8.4 ? [0.7, -0.7].map((dx, k) => ({ id: `rs-seal${1 - k}-arm`, kind: 'bar', material: 'wood', channel: 1, a: [TRAYW.cx + dx + 0.42, TOP + 1.15, TRAYW.cz - 0.15], b: [TRAYW.cx + dx, TOP + 1.15, TRAYW.cz - 0.15], thick: 0.04, g: 8 })) : []),
    ]),
    above('rs-r0', l < 4.4 ? `at rest: ${V.NETS.end}` : l < 8.4 ? 'six pins: +1 up, −1 down' : 'two seals pressed: two hollows', 0, { y: TOP + 2.2 }),
    ...slate('rs-pf', l, T5, [[0, `rest: x = ${V.NETS.end}`], [1, 'cue → nearest stored pattern'], [2, 'W = p₁p₁ᵀ + p₂p₂ᵀ,  Wᵢᵢ = 0'], [3, '−p is stored too; odd mixtures'], [4, 'about 0.14 n (published)']], { h: 0.15 }),
  ];
}, (l) => [
  lab('dive1', 'first dive: memories as hollows', [TRAYW.cx, TOP + 1.3, TRAYW.cz], { tone: 'gold', size: 'xs', alpha: win(l, 5.2, 5.8, 8.0, 8.4) }),
  lab('dive2', 'second dive: checking the theorem', [JARS.xs[1], TOP + 1.95, JARS.z], { tone: 'gold', size: 'xs', alpha: win(l, 1.2, 1.8, 3.8, 4.2) }),
]);

// ================================================ symmetry: the hold, Break the symmetry ====================================
export const START = Object.freeze({ c12: 1, c21: 1 });
export const DIALS = Object.freeze([
  Object.freeze({ id: 'c12', label: 'link c₁₂ (jar 2 on jar 1)', min: 0, max: 2, step: 0.1 }),
  Object.freeze({ id: 'c21', label: 'link c₂₁ (jar 1 on jar 2)', min: 0, max: 2, step: 0.1 }),
]);
const readDial = (s, id) => { const d = DIALS.find((x) => x.id === id); const v = Math.round(((s[id] ?? START[id]) - d.min) / d.step) * d.step + d.min; return Math.min(d.max, Math.max(d.min, Math.round(v * 10) / 10)); };
export const readings = (state) => V.hold(readDial(state, 'c12'), readDial(state, 'c21'));
/**
 * The goal: having seen V rise in some run (seen.rose), find a run in which it never rises with the two links equal. Pure in its
 * arguments; the panel (createHold below) carries what the viewer has seen.
 */
export function judge(state, seen = { rose: false }) {
  const m = readings(state); const sym = m.c12 === m.c21;
  if (!seen.rose && m.rises === 0) return { won: false, say: sym ? `Symmetric links: V rose 0 times in ${m.checks}. Set the two links apart until V rises.` : `Unequal links, yet V rose 0 times in ${m.checks}: inequality alone need not do it. Pull them further apart.` };
  if (m.rises > 0) return { won: false, say: `V rose ${m.rises} times in ${m.checks} checks: no Lyapunov function for this run. Now make the links equal again.` };
  if (sym) return { won: true, say: `Done: with c₁₂ = c₂₁ = ${F(m.c12, 1)} V rose 0 times in ${m.checks}, as the theorem promises.` };
  return { won: false, say: `V rose 0 times, but c₁₂ ≠ c₂₁: the theorem says nothing here. Make them equal.` };
}
export const readout = (state) => { const m = readings(state); return `c₁₂ = ${F(m.c12, 1)}, c₂₁ = ${F(m.c21, 1)}: V rose ${m.rises} times in ${m.checks} checks; end (${m.end.map((v) => F(v, 3)).join(', ')}).`; };
/** The dial panel, remembering whether this viewer has made V rise since the panel opened. */
export function createHold(host, opts) {
  let rose = false;
  const panel = createDialHold(host, { ...opts, hold: { ...opts.hold, judge: (s) => { if (readings(s).rises > 0) rose = true; return judge(s, { rose }); } } });
  const open = panel.open; return { ...panel, open() { rose = false; open(); } };
}
const PT = { ox: -1.4, oy: TOP + 0.55, u: 1 };
/** The parts the dials move: the pipes' bores, the jars at the run's end, and the board of V at every check with its rises. */
export function holdLayout(state) {
  const m = readings(state); const vs = m.values; const lo = Math.min(...vs); const hi = Math.max(...vs); const span = Math.max(1e-6, hi - lo);
  const pts = vs.map((v, k) => [(k / (vs.length - 1)) * 1.55, 0.05 + ((v - lo) / span) * 1.05]);
  const ups = vs.map((v, k) => (k && v > vs[k - 1] + 1e-9 ? pts[k] : null)).filter(Boolean);
  return [
    floor('sy-floor'), ...bench('sy-bench'), ...jars('sy-jar', m.end),
    ...siphons('sy-siphon', V.F.withPair(V.F.C3, m.c12, m.c21), { skip: 0 }), ...oneWay('sy-pipe', m.c12, m.c21),
    ...board('sy-bd', -0.62, 1.9, 1.5),
    { id: 'sy-trace', float: FL, kind: 'tubes', material: 'thread', channel: 3, tint: '#e0b04a', paths: [pts.map((p) => P(PT, p, 0.02))], thick: 0.008, g: 60 },
    { id: 'sy-axes', float: FL, kind: 'tubes', material: 'chalk', channel: 1, straight: true, paths: [[P(PT, [0, 0], 0.01), P(PT, [1.6, 0], 0.01)], [P(PT, [0, 0], 0.01), P(PT, [0, 1.15], 0.01)]], thick: 0.007, g: 30 },
    ...(ups.length ? [{ id: 'sy-ups', float: FL, kind: 'spheres', material: 'brass', tint: '#c8423a', channel: 2, points: ups.map((p) => P(PT, p, 0.04)), radius: 0.03, g: 40 }] : []),
    txt('sy-ax', 'V at each check', [PT.ox + 0.05, PT.oy + 1.22, BZ + 0.15], { h: 0.15, ink: 'chalk', align: 'left' }),
    above('sy-t0', `V rose ${m.rises} of ${m.checks}`, 0, { x: -4.6, y: TOP + 2.45 }),
    above('sy-t1', `c₁₂ = ${F(m.c12, 1)},  c₂₁ = ${F(m.c21, 1)}`, 1, { x: -4.6, y: TOP + 2.45 }),
  ];
}
const symmetrySet = set('sy', () => holdLayout(START));

// ================================================ coda =====================================================================
const codaSet = set('cd', (l) => [
  floor('cd-floor'), ...jarSet('cd', netAt(200 * clampT(l / 10, 0, 1) ** 2)),
  above('cd-r0', 'symmetric siphons: the gauge only falls', 0, { y: TOP + 2.45 }),
]);
void vGauge;

export const SETS2 = { derive: deriveSet, campfires: campfiresSet, rest: restSet, symmetry: symmetrySet, coda: codaSet };

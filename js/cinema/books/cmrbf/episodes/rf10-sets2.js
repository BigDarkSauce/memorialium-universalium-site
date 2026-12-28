/**
 * Film rf10 (book cmrbf): its last five scenes as sets for the shared dive kit (switch, sweep, edge, memory, coda), and the hold
 * "Make a memory switch". The switch's blade tip stands at the computed settled state x of the self-exciting cell, its slider
 * at the input I; the board's curve is the computed rest set I = Φ(x); the ghost's marble rides a computed RK4 run; the jars
 * hold the computed levels of two lone populations, one started above the threshold and one below.
 */
import { set, lab, win, floor, txt, TOP, snapSwitch, lamp, cord, respBoard, respCurve, hP, SW, DG, BZ, hourglass, lineJar, trough, troughMarble, TR } from './rf10-kit.js';
import { createDialHold } from '../../../dial-hold.js';
import { slate, T5 } from './rf07-sets.js';
import { clampT, beatOf, above, profOf, troughAt } from './rf10-sets.js';
import * as V from './rf10-values.js';

const F = V.fmt;
const T6 = [...T5, 20.8];
const lowRest = (w, I) => V.settle(w, I, 0);
/** The switch, its cord and lamp at state x and input I. */
const rig = (id, x, I, o = {}) => [...snapSwitch(`${id}-sw`, x, I, o), cord(`${id}-cord`), ...lamp(`${id}-lamp`, x)];
/** Gold beads on the response board at points [I, x]. */
const beadsOn = (id, pts, o = {}) => (pts.length ? [{ id, float: 'beads held on the board\'s face', kind: 'spheres', material: o.material ?? 'gold', channel: 3, points: pts.map(([I, x]) => hP(I, x, 0.04)), radius: o.r ?? 0.035, g: 30 }] : []);
const sayOn = (id, s, I, x, o = {}) => txt(id, s, hP(I, x, 0.15).map((v, i) => v + [o.dx ?? 0.06, o.dy ?? 0.05, 0][i]), { h: 0.13, ink: o.ink ?? 'gold', align: o.align ?? 'left' });

// ================================================ switch: a switch that snaps ===============================================
const SWT = [0.4, 4.4, 8.4, 12.6, 16.8, 20.8];
const switchSet = set('sw', (l) => {
  const k = beatOf(l, SWT); const w = k === 3 ? 4 : 6; const x0 = V.REST0X[0];
  const H = V.B.hysteresis(6);
  return [
    floor('sw-floor'), ...rig('sw', x0, 0), ...respBoard('sw-b'),
    ...(k >= 1 ? respCurve('sw-c', w, V.phi) : []),
    ...(k === 4 ? respCurve('sw-c8', 8, V.phi, { thick: 0.01 }) : []),
    ...(k === 4 ? [...beadsOn('sw-folds', [[H.up, H.x], [H.down, H.xHigh]]), sayOn('sw-up', `+${V.HYS.up6}`, H.up, H.x), sayOn('sw-dn', V.HYS.down6, H.down, H.xHigh, { dx: -0.06, align: 'right' })] : []),
    ...(k === 5 ? [...beadsOn('sw-rests', V.REST0X.map((x) => [0, x])), sayOn('sw-lo', V.LAMP0.lo, 0, V.REST0X[0]), sayOn('sw-hi', V.LAMP0.hi, 0, V.REST0X[2]), sayOn('sw-mid', `${V.LAMP0.mid} unstable`, 0, 0.5, { ink: 'chalk' })] : []),
    above('sw-r0', k === 3 ? 'w = 4: the cusp' : `w = ${w},  I = 0`, 0, { y: TOP + 1.55 }),
    above('sw-r1', `lamp x = ${F(x0, 3)}`, 1, { y: TOP + 1.55 }),
    ...slate('sw-pf', l, T6, [[0, 'x′ = −x + S(w(x − ½) + I)'], [1, 'S⁻¹(x) = ln(x/(1 − x))'], [1, 'I = Φ(x) = ln(x/(1 − x)) − w(x − ½)'], [2, 'Φ′ = 1/x + 1/(1 − x) − w'], [2, '   = 1/(x(1 − x)) − w = 0'], [3, 'x(1 − x) ≤ ¼  ⇒  w ≥ 4'], [4, `w = 6: x = ${V.HYS.x6},  I = ±${V.HYS.up6}`], [4, `w = 8: I = ±${V.HYS.up8}`], [5, `f′ = −1 + w x(1 − x): ${V.LAMP0.sLo}, +${V.LAMP0.sMid}`]], { h: 0.14 }),
  ];
}, (l) => [
  lab('spring', 'the curved spring: the cell exciting itself', [SW.x0 + 0.62, TOP + 0.75, SW.z], { tone: 'gold', size: 'xs', alpha: win(l, 1.2, 1.8, 3.8, 4.2) }),
]);

// ================================================ sweep: sweeping the input ================================================
const N = V.SWEEP.states.length;
const sweepAt = (l) => { const k = clampT(Math.floor((l - 0.8) * 16), 0, N - 1); return { k, s: V.SWEEP.states[k] }; };
const pulseAt = (l) => { const ts = [13.0, 13.4, 14.6, 15.0]; const I = l < ts[0] ? 0 : l < ts[2] ? 0.6 : 0; const xs = V.PULSE; const u = clampT((l - ts[1]) / 0.6, 0, 1); const v = clampT((l - ts[3]) / 0.6, 0, 1); return { I, x: l < ts[1] ? xs[0] : l < ts[3] ? xs[0] + (xs[1] - xs[0]) * u : xs[1] + (xs[2] - xs[1]) * v }; };
const sweepSet = set('sp', (l) => {
  const b = beatOf(l, T5); let I; let x; let w = 6; let seen = [];
  if (b <= 1) { const { k, s } = sweepAt(l); I = s.I; x = s.x; seen = V.SWEEP.states.slice(0, k + 1).map((q) => [q.I, q.x]); }
  else if (b === 2) { I = 0; x = V.REST0X[2]; seen = V.SWEEP.states.filter((q) => Math.abs(q.I) < 1e-9).map((q) => [q.I, q.x]); }
  else if (b === 3) ({ I, x } = pulseAt(l));
  else { w = 3; const k = clampT(Math.floor((l - 17.2) * 16), 0, 60); I = V.SMOOTH.states[k].I; x = V.SMOOTH.states[k].x; }
  return [
    floor('sp-floor'), ...rig('sp', x, I, { spring: w > 4 }), ...respBoard('sp-b'), ...respCurve('sp-c', w, V.phi),
    ...beadsOn('sp-seen', seen.filter((_, i) => i % 2 === 0 || i === seen.length - 1), { material: 'brass', r: 0.022 }),
    ...beadsOn('sp-now', [[I, x]], { r: 0.045 }),
    ...(b === 2 ? [sayOn('sp-rise', `${V.SWEEPV.rise} rising`, 0, V.REST0X[0]), sayOn('sp-fall', `${V.SWEEPV.fall} falling`, 0, V.REST0X[2])] : []),
    above('sp-r0', `w = ${w},  I = ${F(I, 2)}`, 0, { y: TOP + 1.55 }),
    above('sp-r1', `lamp x = ${F(x, 3)}`, 1, { y: TOP + 1.55 }),
    ...slate('sp-pf', l, T5, [[0, 'I: −1.5 → 1.5 → −1.5, step 0.05'], [0, 'settle 40 time units at each'], [1, `up: dim until ${V.SWEEPV.up} (fold ${V.HYS.up6})`], [1, `down: lit until ${V.SWEEPV.down}`], [2, `I = 0: ${V.SWEEPV.rise} or ${V.SWEEPV.fall}`], [3, 'pulse to 0.6, back to 0: still lit'], [4, 'w = 3: one rest for each I']], { h: 0.15 }),
  ];
}, (l) => [
  lab('jump', 'the jump: the dim rest is gone', [SW.lampX, TOP + 1.12, SW.z], { tone: 'gold', size: 'xs', alpha: win(l, 4.6, 5.2, 7.6, 8.0) }),
  lab('nospring', 'no spring: no snap, no memory', [SW.x0 + 0.62, TOP + 0.85, SW.z], { tone: 'gold', size: 'xs', alpha: win(l, 17.6, 18.2, 20.2, 20.6) }),
]);

// ================================================ edge: the neck and the jars ================================================
const jarL = (v) => Math.min(1, v);
const edgeSet = set('eg', (l) => {
  const b = beatOf(l, T5);
  if (b <= 1) {
    const tm = clampT((l - 0.8) * 1.75, 0, 30.5); const x = V.at1(V.GHOST, tm, V.GHOST_DT);
    return [
      floor('eg-floor'), ...troughAt('eg', 'saddle-node', 0.01, x),
      above('eg-r0', `r = 0.01,  t = ${F(tm, 1)}`, 0), above('eg-r1', `x = ${F(x, 3)}`, 1),
      ...slate('eg-pf', l, T5, egRows, { h: 0.15 }),
    ];
  }
  if (b === 2) return [floor('eg-floor'), ...troughAt('eg', 'saddle-node', -0.01, -0.1), above('eg-r0', 'r = −0.01: a shallow hollow', 0), ...slate('eg-pf', l, T5, egRows, { h: 0.15 })];
  const tm = clampT((l - 12.9) * 6, 0, 60); const up = V.jarAt(V.JAR_UP, tm); const dn = V.jarAt(V.JAR_DOWN, tm); const line = V.survivorLevel(1, V.QA).threshold;
  return [
    floor('eg-floor'),
    ...lineJar('eg-jarA', -3.55, 0.35, jarL(up), line), ...lineJar('eg-jarB', -2.75, 0.35, jarL(dn), line),
    ...(b === 4 ? hourglass('eg-glass', { foot: [-4.6, TOP, 0.35], height: 1.25, done: clampT((l - 17) / 4, 0, 1) }).pieces : []),
    above('eg-r0', `started ${V.JARV.s0}: ${F(up, 3)}`, 0, { x: -4.0, y: TOP + 1.75 }),
    above('eg-r1', `started ${V.JARV.s1}: ${F(dn, 4)}`, 1, { x: -4.0, y: TOP + 1.75 }),
    ...slate('eg-pf', l, T5, egRows, { h: 0.15 }),
  ];
}, (l) => [
  lab('ghost', 'the ghost of the two rests: the marble crawls', [TR.cx, TOP + 1.0, TR.z], { tone: 'gold', size: 'xs', alpha: win(l, 1.6, 2.2, 3.9, 4.3) }),
  lab('chalk', 'the line is chalk on the glass, not in the mercury', [-3.15, TOP + 0.1, 1.1], { tone: 'gold', size: 'xs', alpha: win(l, 13.4, 14.0, 16.2, 16.6) }),
]);
const egRows = [[0, 'T = (2/√r) arctan(10/√r)'], [1, `r = 0.01, 0.04, 0.16: ${V.PASS.exact.join(', ')}`], [1, `π/√r: ${V.PASS.pi.join(', ')}`], [2, 'slope at −√(−r): −2√(−r)'], [2, `1/(2√(−r)): ${V.RET.a} and ${V.RET.b}`], [3, '(A + m)x² − Bx + AK² = 0'], [3, `stored ${V.QUENCH.stored},  threshold ${V.QUENCH.thr}`], [4, 'two dives: necks; thresholds']];

// ================================================ memory: the hold, Make a memory switch ======================================
export const START = Object.freeze({ w: 3, I: 0 });
export const DIALS = Object.freeze([
  Object.freeze({ id: 'w', label: 'gain w (self-excitation)', min: 0, max: 10, step: 0.5 }),
  Object.freeze({ id: 'I', label: 'input I', min: -2, max: 2, step: 0.05 }),
]);
const readDial = (s, id) => { const d = DIALS.find((q) => q.id === id); const v = Math.round(((s[id] ?? START[id]) - d.min) / d.step) * d.step + d.min; return Math.min(d.max, Math.max(d.min, Math.round(v * 100) / 100)); };
/** The lamp's state for a panel state: the remembered x (set by the panel), else settled from dark. */
export const readings = (state) => { const w = readDial(state, 'w'); const I = readDial(state, 'I'); const x = Number.isFinite(state.x) ? state.x : lowRest(w, I); return { w, I, x, loop: V.B.hysteresis(w) }; };
/** What the viewer has done so far (pure: the next record from the last and the new state). */
export function advance(seen, state) {
  const m = readings(state); const s = { loop: false, lit: false, offPulse: false, ...seen };
  if (m.loop) s.loop = true;
  if (m.loop && Math.abs(m.I) < 1e-9 && m.x > 0.5) s.lit = true;
  if (s.lit && m.loop && m.I <= m.loop.down && m.x < 0.5) s.offPulse = true;
  return s;
}
/** The goal: open a loop (w > 4), leave the lamp lit at I = 0 after a pulse, then switch it off with a pulse below the lower switching input. */
export function judge(state, seen = {}) {
  const m = readings(state); const s = advance(seen, state);
  if (!s.loop) return { won: false, say: `w = ${F(m.w, 1)}: no loop (it needs w > 4); the lamp follows I alone.` };
  if (!s.lit) return { won: false, say: `Loop open: switching inputs ±${F(m.loop ? m.loop.up : 0, 3)}. Push I past the upper one, then bring it back to 0.` };
  if (!s.offPulse) return { won: false, say: `Lit at I = 0 (x = ${F(m.x, 3)}): the lamp remembers. Now switch it off with a negative pulse.` };
  return { won: true, say: `Done: lit by one pulse, held at I = 0, switched off by a pulse below ${F(m.loop ? m.loop.down : 0, 3)}.` };
}
export const readout = (state) => { const m = readings(state); return `w = ${F(m.w, 1)}, I = ${F(m.I, 2)}: lamp x = ${F(m.x, 3)}; ${m.loop ? `switching inputs ±${F(m.loop.up, 3)}` : 'no loop'}.`; };
/** The dial panel; it carries the lamp's memory (each move settles from the last state) and what the viewer has done. */
export function createHold(host, opts) {
  let x = lowRest(START.w, START.I); let seen = {};
  const onMove = opts.onMove ?? (() => {});
  const panel = createDialHold(host, {
    ...opts,
    hold: { ...opts.hold, judge: (s) => { const m = readings({ ...s, x: undefined }); x = V.settle(m.w, m.I, x); const st = { ...s, x }; seen = advance(seen, st); return judge(st, seen); }, readout: (s) => readout({ ...s, x }) },
    onMove: (s, prev) => onMove({ ...s, x }, { ...prev }),
  });
  const open = panel.open; return { ...panel, open() { x = lowRest(START.w, START.I); seen = {}; open(); } };
}
/** The parts the dials move: the blade and slider, the spring (only when w > 4), the lamp, the board's curve and the state bead. */
export function holdLayout(state) {
  const m = readings(state);
  return [
    floor('mm-floor'), ...rig('mm', m.x, m.I, { spring: m.w > 4 }), ...respBoard('mm-b'), ...respCurve('mm-c', Math.max(0.5, m.w), V.phi),
    ...beadsOn('mm-now', [[m.I, m.x]], { r: 0.045 }),
    ...(m.loop ? beadsOn('mm-folds', [[m.loop.up, m.loop.x], [m.loop.down, m.loop.xHigh]], { material: 'brass', r: 0.03 }) : []),
    above('mm-t0', `w = ${F(m.w, 1)},  I = ${F(m.I, 2)}`, 0, { y: TOP + 1.55 }),
    above('mm-t1', m.loop ? `switching ±${F(m.loop.up, 3)}` : 'no loop: w ≤ 4', 1, { y: TOP + 1.55 }),
  ];
}
const memorySet = set('mm', () => holdLayout(START));

// ================================================ coda ======================================================================
const codaSet = set('cd', (l) => [
  floor('cd-floor'), ...rig('cd', l < 4.4 ? V.REST0X[2] : V.REST0X[0], 0),
  above('cd-r0', 'two folds: a memory', 0, { y: TOP + 1.55 }),
]);
void trough; void troughMarble; void profOf; void DG; void BZ;

export const SETS2 = { switch: switchSet, sweep: sweepSet, edge: edgeSet, memory: memorySet, coda: codaSet };

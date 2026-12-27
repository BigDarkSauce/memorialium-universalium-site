/**
 * Film rf20 (book cmrbf): its last seven scenes as sets for the shared dive kit (twins, rebound, relief, flood, weirs, dials, coda)
 * and the hold "Make a rebound". Both stores stand at the levels dipole.simulate computes for the inputs the caption names, the
 * plates lift by the inputs I + J and I, the flows are the gated signals, the needle shows their difference and the axle turns by
 * its integral; the board plots the same runs.
 */
import { set, lab, win, floor, TOP, range, plotBoard, curve, bars, baseLine, PB, bP, twins, TW, txt } from './rf20-kit.js';
import { createDialHold } from '../../../dial-hold.js';
import { slate } from './rf07-sets.js';
import { T4, T5, T6 } from './rf20-play.js';
import { beatOf } from './rf14-sets.js';
import { say, gold } from './rf20-sets.js';
import * as V from './rf20-values.js';

const fmt = V.fmt; const P = V.P; const D = V.D; const Gt = V.Gt;
const sampleAt = Gt.sampleAt;

// ---- the dipole's state at a model time of a simulation ---------------------------------------------------------------------------
const cumNet = new WeakMap();
const turnOf = (sim, t) => { let c = cumNet.get(sim); if (!c) { c = new Float64Array(sim.net.length); for (let k = 1; k < c.length; k += 1) c[k] = c[k - 1] + sim.net[k] * sim.dt; cumNet.set(sim, c); } return 3 * c[Math.max(0, Math.min(c.length - 1, Math.round(t / sim.dt)))]; };
/** What the twin stores draw at model time t of a run: stores, plate lifts (inputs), flows, needle and the axle's turn. */
export function stateOf(sim, t, o = {}) {
  const I = sampleAt(sim, 'I', t); const J = sampleAt(sim, 'J', t);
  return { y1: sampleAt(sim, 'y1', t), y2: sampleAt(sim, 'y2', t), w1: I + J, w2: I, T1: sampleAt(sim, 'T1', t), T2: sampleAt(sim, 'T2', t), net: sampleAt(sim, 'net', t), turn: o.turn ?? turnOf(sim, t), I, J };
}
const RUNS = V.TWINS.sims; // (0.5, 1), (1, 2), (3, 2): J on at 1, off at 13
const SIM = RUNS.map((r) => r.sim);
const RUN0 = V.F.simulatedRebound({ I: 0, J: 2, ...P });
const OFF = RUNS[1].off;
const NX = (t) => t / 16; const NY = (v) => 0.55 + 0.9 * v; // the net output on the board: zero line at 0.55
const netCurve = (id, sim, tEnd, o = {}) => curve(id, range(Math.max(2, Math.round(tEnd * 8)) + 1).map((i, _, a) => { const t = (tEnd * i) / (a.length - 1); return [NX(t), NY(sampleAt(sim, 'net', t))]; }), { material: 'thread', tint: '#e0b04a', thick: 0.012, ...o });
const zeroLine = (id) => curve(id, [[0, NY(0)], [1, NY(0)]], { straight: true, thick: 0.005 });
const twinsBoard = (id) => [...plotBoard(id), zeroLine(`${id}-zero`)];
const readings2 = (s) => `ON flow ${fmt(s.T1, 3)},  OFF flow ${fmt(s.T2, 3)}`;

// ================================================ twins: the ON response ================================================================
const twinsSet = set('tw', (l) => {
  const b = beatOf(l, T6); const k = b === 4 ? Math.min(2, Math.floor((l - T6[4]) / 1.1)) : 1; const sim = SIM[k];
  const t = b === 4 ? 12 : Math.min(12, 0.3 + Math.max(0, l - 0.6) * 0.9); const s = stateOf(sim, t);
  return [
    floor('tw-floor'), ...twins('tw', s, l),
    ...twinsBoard('tw'), netCurve('tw-net', sim, b === 4 ? 12 : t),
    gold('tw-now', [bP(NX(t), NY(s.net), 1, 0.05)], { r: 0.045 }),
    say('tw-r0', `I = ${fmt(s.I, 1)},  J = ${fmt(s.J, 1)}:  net ${fmt(s.net, 4)}`, 0),
    say('tw-r1', b >= 2 ? readings2(s) : 'plates lift: I + J left, I right', 1),
    ...slate('tw-pf', l, T6, [[0, 'ON: f(I + J) y₁;  OFF: f(I) y₂'], [2, 'net = f(I + J) y₁ − f(I) y₂'], [3, 'yₖ = AB/(A + Sₖ);  S₁ = f(I + J)'], [3, 'ON = AB[S₁/(A+S₁) − S₂/(A+S₂)]'], [3, '   = A²B(S₁ − S₂)/((A+S₁)(A+S₂))'], [4, `${V.TWINS.on.join(', ')}`], [5, `y₁ ${V.TWINS.y1[2]},  y₂ ${V.TWINS.y2[2]} at (3, 2)`]], { h: 0.15 }),
  ];
}, (l) => [
  lab('needle', 'needle right: ON wins; left: OFF', [TW.AX, TOP + 0.04, 1.25], { tone: 'light', size: 'xs', alpha: win(l, 1.0, 1.6, 6.8, 7.1) }),
  lab('pairs', 'gold: net output at three settings', [PB.x0 + 1.0, TOP + 0.03, 0.45], { tone: 'gold', size: 'xs', alpha: win(l, 14.6, 15.2, 17.0, 17.3) }),
]);

// ================================================ rebound: the antagonistic rebound ======================================================
/** Model time of the rebound scene: J stops 0.8 s into the first caption. */
export const reboundTime = (l) => Math.min(16, OFF - 0.8 + l * 0.6);
const ungated = (t) => (t < OFF ? 2 : 0); // with no stores the net is B(f(I + J) − f(I)) while J runs, 0 after
const reboundSet = set('rb', (l) => {
  const b = beatOf(l, T6); const t = b === 3 ? OFF + Math.min(1, Math.max(0, l - T6[3] - 0.4) * 0.4) : reboundTime(l);
  const none = b >= 5; const s = none ? { y1: 1, y2: 1, w1: t < OFF ? 3 : 1, w2: 1, T1: t < OFF ? 3 : 1, T2: 1, net: 0.5 * ungated(t) / 2, turn: 0 } : stateOf(SIM[1], t);
  return [
    floor('rb-floor'), ...twins('rb', { ...s, net: none ? (t < OFF ? 2 : 0) / 4 : s.net }, l, none ? { refill: 1 } : {}),
    ...twinsBoard('rb'), netCurve('rb-net', SIM[1], Math.max(0.1, t)),
    ...(none ? [curve('rb-none', [[0, NY(0)], [NX(1), NY(0)], [NX(1), NY(2 / 4)], [NX(OFF), NY(2 / 4)], [NX(OFF), NY(0)], [1, NY(0)]], { straight: true, material: 'chalk', thick: 0.009 })] : []),
    gold('rb-now', [bP(NX(t), NY(none ? 0 : s.net), 1, 0.05)], { r: 0.045 }),
    say('rb-r0', none ? 'stores held full: no memory, no swing' : `t ${fmt(t - OFF, 2)} after J stops:  net ${fmt(s.net, 4)}`, 0),
    say('rb-r1', none ? 'chalk: no stores, at ¼ size' : `stores y₁ ${fmt(s.y1, 3)},  y₂ ${fmt(s.y2, 3)}`, 1),
    ...slate('rb-pf', l, T6, [[0, 'J off: net = f(I)(y₁ − y₂) < 0'], [1, 'OFF = f(I)(y₂ − y₁)'], [1, '    = ABf(I)(S₁ − S₂)/((A+S₁)(A+S₂))'], [2, 'OFF/ON = f(I)/A'], [3, `RK4: ${V.TWINS.simReb.join(', ')}`], [3, `a unit later ${V.TWINS.later} = 0.25 e⁻²`], [4, `rates ${V.TWINS.decay.map((x) => x.replace(/\.?0+$/, '')).join(', ')} = A + f(I)`], [5, 'y₁ = y₂ = B:  f(I)B − f(I)B = 0']], { h: 0.15 }),
  ];
}, (l) => [
  lab('swing', 'gold below the line: OFF wins', [PB.x0 + 1.0, TOP + 0.03, 0.45], { tone: 'light', size: 'xs', alpha: win(l, 7.8, 8.4, 10.2, 10.5) }),
  lab('decay', 'gold: RK4; a unit later 0.0338', [PB.x0 + 1.0, TOP + 0.03, 0.45], { tone: 'light', size: 'xs', alpha: win(l, 11.4, 12.0, 17.0, 17.3) }),
]);

// ================================================ relief: what a rebound means =========================================================
const reliefRun = (b) => (b === 1 ? RUN0 : b === 2 ? RUNS[2] : RUNS[1]);
const reliefSet = set('rl', (l) => {
  const b = beatOf(l, T4); const run = reliefRun(b); const sim = run.sim; const t0 = T4[b] + 0.4; const t = Math.min(15.5, OFF - 1.2 + Math.max(0, l - t0) * 0.9); const s = stateOf(sim, t);
  return [
    floor('rl-floor'), ...twins('rl', s, l),
    ...twinsBoard('rl'), netCurve('rl-net', sim, 16, { material: 'chalk', thick: 0.008 }), netCurve('rl-now', sim, Math.max(0.1, t)),
    gold('rl-pt', [bP(NX(t), NY(s.net), 1, 0.05)], { r: 0.045 }),
    say('rl-r0', `I = ${fmt(s.I, 0)}:  ON ${fmt(run.on, 4)},  rebound ${fmt(Math.max(0, run.rebound), 4)}`, 0),
    say('rl-r1', b === 1 ? 'no arousal: the OFF plate stays shut' : b === 2 ? 'f(I) = 3 > A: a bigger swing back' : 'offset: the opposite answer', 1),
    ...slate('rl-pf', l, T4, [[0, 'offset → the opposite response'], [1, `I = 0:  f(I)(y₂ − y₁) = ${V.TWINS.noArousal}`], [2, 'OFF > ON  ⇔  f(I) > A'], [3, 'gates as their cause: a model claim']], { h: 0.15 }),
  ];
}, (l) => [
  lab('model', 'observed: relief and afterimages; the gates: the model', [-3.9, TOP + 2.25, 0.8], { tone: 'gold', size: 'xs', alpha: win(l, 11.0, 11.6, 14.2, 14.5) }),
]);

// ================================================ flood: the novelty rebound ===========================================================
const T0 = 12;
const JUMPS = [2, 0.5].map((dI) => D.simulate({ I: [[0, 1], [T0, 1 + dI]], J: [[0, 2]] }, { ...P, dt: 0.005, T: T0 + 3 }));
const floodSet = set('fd', (l) => {
  const b = beatOf(l, T5); const k = b === 2 && l > T5[2] + 1.7 ? 1 : b >= 3 ? 0 : 0; const sim = JUMPS[k];
  const start = b === 2 && k === 1 ? T5[2] + 1.7 : b === 2 ? T5[2] : 0.8; const t = Math.min(T0 + 3, T0 - 0.6 + Math.max(0, l - start) * 0.7); const s = stateOf(sim, t);
  return [
    floor('fd-floor'), ...twins('fd', s, l),
    ...plotBoard('fd'), curve('fd-zero', [[0, 0.55], [1, 0.55]], { straight: true, thick: 0.005 }),
    curve('fd-net', range(61).map((i) => { const tt = T0 - 1 + (4 * i) / 60; return [i / 60, 0.55 + 1.6 * sampleAt(sim, 'net', Math.min(T0 + 3, tt))]; }).filter((p) => p[0] <= (t - T0 + 1) / 4 + 1e-9), { material: 'thread', tint: '#e0b04a', thick: 0.012 }),
    say('fd-r0', `arousal ${fmt(s.I, 1)} (was 1):  net ${fmt(s.net, 4)}`, 0),
    say('fd-r1', k === 1 ? 'ON halved, yet still winning' : 'both plates lift together', 1),
    ...slate('fd-pf', l, T5, [[0, 'after: f(I+ΔI) y₂ − f(I+ΔI+J) y₁'], [1, 'f = Cw;  over (A + CI)(A + C(I + J)):'], [1, 'C terms: −ACJ;  C² terms: C²JΔI'], [1, 'OFF = ABCJ(CΔI − A)/(…)'], [2, `ΔI 2: ${V.FLOOD.v[0]};  ΔI 0.5: ${V.FLOOD.v[1]}`], [3, 'rebound  ⇔  CΔI > A'], [4, 'mismatch → arousal → reset']], { h: 0.15 }),
  ];
}, (l) => [
  lab('net', 'gold: net output; below the line OFF wins', [PB.x0 + 1.0, TOP + 0.03, 0.45], { tone: 'light', size: 'xs', alpha: win(l, 4.4, 5.0, 10.2, 10.5) }),
]);

// ================================================ weirs: the Inverted U ================================================================
const UX = (I) => I / 4; const UY = (v) => 1.8 * v;
const weirI = (l) => { const b = beatOf(l, T6); if (b === 1) return V.U_I[Math.min(4, Math.floor((l - T6[1]) / 0.68))]; if (b === 3) return 1; if (b === 4) return 0.5; if (b === 5) return 2; return b === 2 ? (l < T6[2] + 1.7 ? 0.5 : 2) : 1.5; };
const weirsSet = set('wr', (l) => {
  const b = beatOf(l, T6); const I = weirI(l); const J = b >= 4 ? 3 : V.UJ; const f = D.threshold(V.GAMMA); const d = D.steady({ I, J, f, ...P });
  const s = { y1: d.y1, y2: d.y2, w1: I + J, w2: I, T1: d.T1, T2: d.T2, net: d.on, turn: 1.2 * l * d.on };
  return [
    floor('wr-floor'), ...twins('wr', s, l, { crest: V.GAMMA }),
    ...plotBoard('wr'), baseLine('wr-base'),
    curve('wr-U', range(81).map((i) => { const x = (4 * i) / 80; return [UX(x), UY(V.curveU(x))]; }), { material: 'thread', tint: '#e0b04a', thick: 0.012 }),
    curve('wr-G', [[UX(1), 0], [UX(1), 1.45]], { straight: true, material: 'brass', thick: 0.005 }),
    ...(b >= 4 ? [curve('wr-U3', range(81).map((i) => { const x = (4 * i) / 80; return [UX(x), UY(D.invertedU({ J: 3, G: 1, ...P }, x))]; }), { material: 'chalk', thick: 0.009 })] : []),
    gold('wr-now', [bP(UX(I), UY(d.on), 1, 0.05)], { r: 0.045 }),
    say('wr-r0', `I = ${fmt(I, 1)},  J = ${fmt(J, 0)}:  ON ${fmt(d.on, 4)}`, 0),
    say('wr-r1', I < V.GAMMA ? 'the OFF plate is below the crest: dry' : 'both plates clear the crest Γ', 1),
    ...slate('wr-pf', l, T6, [[0, 'f(w) = [w − Γ]⁺'], [1, `${V.WEIRS.on.slice(0, 3).join(', ')} …`], [1, `… ${V.WEIRS.on.slice(3).join(', ')}`], [2, 'I ≤ Γ:  ON = ABs/(A + s), s ↑'], [2, 'I ≥ Γ:  ON = A²BJ/(…), ↓'], [3, `peak I = ${V.WEIRS.peakI},  ON ${V.WEIRS.peakOn}`], [4, `threshold Γ − I = ${V.WEIRS.thr}`], [5, `J 3: ${V.WEIRS.big[0]} at 0.5,  ${V.WEIRS.big[1]} at 2`]], { h: 0.15 }),
  ];
}, (l) => [
  lab('U', 'gold: ON for I 0 to 4; brass: crest Γ', [PB.x0 + 1.0, TOP + 0.03, 0.45], { tone: 'light', size: 'xs', alpha: win(l, 4.4, 5.0, 13.6, 13.9) }),
  lab('crest', 'stone weirs: none below the crest', [TW.FON, TOP + 0.75, 0.5], { tone: 'light', size: 'xs', alpha: win(l, 1.0, 1.6, 6.8, 7.1) }),
  lab('weir', 'a real weir: flow ∝ head^(3/2)', [-3.9, TOP + 2.25, 0.8], { tone: 'gold', size: 'xs', alpha: win(l, 11.0, 11.6, 13.6, 13.9) }),
  lab('U3', 'chalk: the same with J = 3', [PB.x0 + 1.0, TOP + 0.03, 0.45], { tone: 'light', size: 'xs', alpha: win(l, 14.6, 15.2, 20.4, 20.7) }),
]);

// ================================================ dials: the hold =======================================================================
export const START = Object.freeze({ I: 1, J: 2, A: 1 });
export const DIALS = Object.freeze([
  Object.freeze({ id: 'I', label: 'tonic arousal I', min: 0, max: 4, step: 0.25 }),
  Object.freeze({ id: 'J', label: 'phasic input J', min: 0, max: 3, step: 0.25 }),
  Object.freeze({ id: 'A', label: 'refill rate A', min: 0.25, max: 4, step: 0.25 }),
]);
const snap = (v, d) => Math.min(d.max, Math.max(d.min, Math.round(v / d.step) * d.step));
/** The dialled dipole (f(w) = w, B = 1): its ON response, the rebound just after J stops, and their ratio. */
export const readings = (state) => {
  const [dI, dJ, dA] = DIALS; const I = snap(state.I ?? START.I, dI); const J = snap(state.J ?? START.J, dJ); const A = snap(state.A ?? START.A, dA);
  const d = D.steady({ I, J, A, B: 1 }); return { I, J, A, on: d.on, rebound: d.rebound, y1: d.y1, y2: d.y2, T1: d.T1, T2: d.T2, decay: d.decayRate };
};
/** What the viewer has made so far (pure). */
export function advance(seen, state) {
  const m = readings(state); const s = { bigger: false, none: false, ...seen };
  if (m.on > 1e-9 && m.rebound > m.on + 1e-9) s.bigger = true;
  if (m.rebound < 1e-12) s.none = true;
  return s;
}
/** Won once a rebound bigger than the ON response and a setting with no rebound have both been made. */
export function judge(state, seen = advance({}, state)) {
  const m = readings(state); const s = advance(seen, state);
  if (!s.bigger) return { won: false, say: `ON ${fmt(m.on, 4)}, rebound ${fmt(m.rebound, 4)}. Make the rebound the bigger of the two.` };
  if (!s.none) return { won: false, say: `Rebound ${fmt(m.rebound, 4)} against ON ${fmt(m.on, 4)}. Now find a setting with no rebound at all.` };
  return { won: true, say: `Both made. Here rebound/ON = ${m.on > 1e-9 ? fmt(m.rebound / m.on, 4) : '–'} and f(I)/A = ${fmt(m.I / m.A, 4)}: the law.` };
}
export const readout = (state) => { const m = readings(state); return `I ${fmt(m.I, 2)}, J ${fmt(m.J, 2)}, A ${fmt(m.A, 2)}: ON ${fmt(m.on, 4)}, rebound ${fmt(m.rebound, 4)}.`; };
/** The dial panel; it carries what the viewer has made. */
export function createHold(host, opts) {
  let seen = {};
  const panel = createDialHold(host, { ...opts, hold: { ...opts.hold, judge: (s) => { seen = advance(seen, s); return judge(s, seen); }, readout } });
  const open = panel.open; return { ...panel, open() { seen = {}; open(); } };
}
const CYCLE = 6; // seconds: J runs for half, then stops
/** The twin stores at the dialled setting: J on for 3 s (ON), then off for 3 s (the rebound fading at rate A + I, slowed tenfold). */
export function holdLayout(state, prev, mix = 1, time = 0) {
  const m = readings(state); const ph = ((time % CYCLE) + CYCLE) % CYCLE; const onNow = ph < CYCLE / 2; void prev; void mix;
  const tau = onNow ? 0 : (ph - CYCLE / 2) / 10; const y1 = onNow ? m.y1 : m.y2 + (m.y1 - m.y2) * Math.exp(-m.decay * tau);
  const net = onNow ? m.on : m.I * (y1 - m.y2);
  const s = { y1, y2: m.y2, w1: onNow ? m.I + m.J : m.I, w2: m.I, T1: (onNow ? m.I + m.J : m.I) * y1, T2: m.I * m.y2, net, turn: 0.8 * time * net };
  return [
    floor('dl-floor'), ...twins('dl', s, time),
    ...plotBoard('dl'), baseLine('dl-base'),
    bars('dl-bars', [1.2 * Math.min(1.2, m.on), 0, 1.2 * Math.min(1.2, m.rebound)], { thick: 0.1, g: 60, material: 'thread', tint: '#e0b04a' }),
    txt('dl-bON', 'ON', [PB.x0 + PB.w / 6, PB.base - 0.18, 0.0], { h: 0.13, ink: 'gold', align: 'center' }),
    txt('dl-bOFF', 'rebound', [PB.x0 + (5 * PB.w) / 6, PB.base - 0.18, 0.0], { h: 0.13, ink: 'chalk', align: 'center' }),
  ];
}
const dialsSet = set('dl', (l) => holdLayout(START, null, 1, l));

// ================================================ coda ==================================================================================
const codaSet = set('cd', (l) => { const t = Math.min(16, OFF - 1 + l * 0.5); return [floor('cd-floor'), ...twins('cd', stateOf(SIM[1], t), l), say('cd-r0', 'a store that empties; two that oppose', 0)]; });

export const SETS2 = { twins: twinsSet, rebound: reboundSet, relief: reliefSet, flood: floodSet, weirs: weirsSet, dials: dialsSet, coda: codaSet };
void TW;

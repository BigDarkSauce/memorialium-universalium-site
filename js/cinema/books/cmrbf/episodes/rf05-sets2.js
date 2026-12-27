/**
 * Film rf05 (book cmrbf): its last five scenes as sets for the shared dive kit (bucket, limit, dial, walk, coda). Each checked
 * cistern's water stands at its mark plus the gap Euler's or RK4's step computed after the checks so far (ode.js iterated on
 * dx/dt = −10 x), held between checks; the graphs draw the true decay and RK4's factor per step; the hold's graphs draw the
 * iterates of the two steps the dials set.
 */
import { set, lab, win, floor, txt, graph, TOP, range, checked, CK, hourglass, slope, stoneRow, figure } from './rf05-kit.js';
import { slate } from './rf02-sets.js';
import { T4, T5, M } from './rf05-sets.js';
import * as V from './rf05-values.js';

const F = V.fmt; const { O, R } = V;
const run = (l, a, b) => Math.min(1, Math.max(0, (l - a) / (b - a)));
const label = (id, s, x, y, o = {}) => txt(id, s, [x - 0.45, TOP + y, CK.Z + 0.45], { h: 0.15, align: 'left', ...o });

// ================================================ bucket: three cisterns, three steps =========================================
const GB = [-0.85, -0.5, -0.3]; const GBS = [1.3, 0.9];
const bucketSet = set('bk', (l) => {
  const u = 10 * run(l, 4.6, 15.8); const n = Math.min(10, Math.floor(u)); const frac = n >= 10 ? 1 : u - n;
  return [
    floor('bk-floor'),
    ...V.BUCKET.flatMap((b, i) => [
      ...checked(`bk-c${i}`, CK.XS[i], b.xs[n], l),
      label(`bk-d${i}`, `dt ${b.dt}`, CK.XS[i], CK.H + 0.5),
      label(`bk-f${i}`, `× (${b.f})`, CK.XS[i], CK.H + 0.27, { ink: 'gold' }),
    ]),
    ...hourglass('bk-hg', { foot: [-3.05, TOP, 0.95], height: 0.5, done: frac }).pieces,
    txt('bk-n', `check ${n} of 10`, [-5.15, TOP + 2.3, CK.Z + 0.45], { h: 0.16, ink: 'gold', align: 'left' }),
    ...graph('bk-gr', GB, GBS, [0, 1.5], [-1.1, 1.1], [{ fn: (t) => Math.exp(-10 * t) }], { dots: V.BUCKET[0].xs.slice(0, 10).map((x, k) => ({ x: 0.15 * k, y: x })) }).pieces,
    txt('bk-gt', 'true decay e⁻¹⁰ᵗ', [GB[0] - 0.8, GB[1] + GBS[1] / 2 + 0.4, GB[2] + 0.08], { h: 0.14, align: 'left' }),
    ...slate('bk-pf', l, T5, [[0, 'xₙ₊₁ = xₙ − A dt xₙ = (1 − A dt) xₙ'], [0, 'xₙ = (1 − A dt)ⁿ x₀'], [1, `dt 0.15: (${V.BUCKET[0].f})¹⁰ = ${V.BUCKET[0].x10}`], [2, `dt 0.2:  (${V.BUCKET[1].f})¹⁰ = ${V.BUCKET[1].x10}`], [3, `dt 0.25: (${V.BUCKET[2].f})¹⁰ = ${V.BUCKET[2].x10}`], [4, 'truth: e⁻¹⁰ᵗ, no swing at all']], { h: 0.16 }),
  ];
}, (l) => [
  lab('aim', 'the mark: where the gap is zero', [CK.XS[0], -1.05, 0.7], { tone: 'light', size: 'xs', alpha: win(l, 0.8, 1.4, 4.0, 4.4) }),
  lab('over', 'too big a correction slops over', [CK.XS[2], -1.25, 0.9], { tone: 'gold', size: 'xs', alpha: win(l, 13.0, 13.6, 16.4, 16.8) }),
]);

// ================================================ limit: RK4 at 0.27 and 0.28 ===================================================
const RK27 = R.iterates(O.stepRK4, V.A, 0.27, 200); const RK28 = R.iterates(O.stepRK4, V.A, 0.28, 200);
const LX = [-4.65, -3.35]; const GL = [-1.3, -0.5, -0.3]; const GLS = [1.3, 0.9];
const limitSet = set('lm', (l) => {
  const n = Math.min(200, Math.floor(200 * run(l, 8.8, 12.4)));
  return [
    floor('lm-floor'),
    ...[RK27, RK28].flatMap((xs, i) => [
      ...checked(`lm-c${i}`, LX[i], Math.max(-3, Math.min(3, xs[n])), l),
      label(`lm-d${i}`, `RK4, dt ${['0.27', '0.28'][i]}`, LX[i] - 0.05, CK.H + 0.5),
      label(`lm-x${i}`, `x = ${Math.abs(xs[n]) < 1e-3 ? V.sci(xs[n], 2) : F(xs[n], 3)}`, LX[i] - 0.05, CK.H + 0.27, { ink: 'gold' }),
    ]),
    txt('lm-n', `step ${n} of 200`, [-5.2, TOP + 2.3, CK.Z + 0.45], { h: 0.16, ink: 'gold', align: 'left' }),
    ...graph('lm-gr', GL, GLS, [-3, 0], [0, 1.6], [{ fn: (z) => Math.abs(O.rk4Amplification(z)) }, { fn: () => 1 }], { dots: [{ x: O.rk4Limit(), y: 1 }] }).pieces,
    txt('lm-gt', '|RK4 factor| against z', [GL[0] - 0.85, GL[1] + GLS[1] / 2 + 0.4, GL[2] + 0.08], { h: 0.14, align: 'left' }),
    ...slate('lm-pf', l, T5, [[0, '|1 − A dt| < 1:  0 < A dt < 2'], [0, `A = 10:  dt < ${V.EU_EDGE}`], [1, `|P(z)| = 1 at z = ${V.RK_LIMIT}`], [1, `dt < ${V.RK_LIMIT.slice(1)}/10 = ${V.RK_EDGE}`], [2, `0.27: x₂₀₀ = ${V.RK_027}`], [2, `0.28: x₂₀₀ = ${V.RK_028}`], [3, 'explicit: P is a polynomial'], [4, 'swing of two steps: the method']], { h: 0.16 }),
  ];
}, (l) => [
  lab('edge', 'factor 1: the edge', [GL[0] - 0.2, 0.25, 0.2], { tone: 'gold', size: 'xs', alpha: win(l, 4.8, 5.4, 8.0, 8.4) }),
]);

// ================================================ dial: the station's hold, Find the stable step ==============================
export const START = Object.freeze({ dtE: 0.1, dtR: 0.1 });
export const DIALS = Object.freeze([
  Object.freeze({ id: 'dtE', label: 'Euler\'s step dt', min: 0.05, max: 0.35, step: 0.01 }),
  Object.freeze({ id: 'dtR', label: 'RK4\'s step dt', min: 0.05, max: 0.35, step: 0.01 }),
]);
const readDial = (s, k) => { const d = DIALS.find((x) => x.id === k); const v = Math.round(((s[k] ?? START[k]) - d.min) / d.step) * d.step + d.min; return Math.round(Math.min(d.max, Math.max(d.min, v)) * 100) / 100; };
const fate = (stable, f) => (stable ? 'dies away' : Math.abs(Math.abs(f) - 1) < 1e-9 ? 'swings forever' : 'grows');
function readings(state) {
  const e = readDial(state, 'dtE'); const r = readDial(state, 'dtR');
  const fe = 1 - V.A * e; const fr = O.rk4Amplification(-V.A * r);
  return { e, r, fe, fr, se: O.eulerStable(V.A, e), sr: O.rk4Stable(V.A, r) };
}
export function judge(state) {
  const m = readings(state); const okE = m.e === V.HOLD_GOAL.dtE; const okR = m.r === V.HOLD_GOAL.dtR;
  if (okE && okR) return { won: true, say: `Done: Euler's largest decaying step is ${F(m.e, 2)}, RK4's is ${F(m.r, 2)}; one hundredth more and each stops dying away.` };
  const hint = (ok, s, name) => (ok ? `${name} is at its limit` : s ? `${name} still dies away: try a larger step` : `${name} does not die away: try a smaller step`);
  return { won: false, say: `${hint(okE, m.se, 'Euler')}; ${hint(okR, m.sr, 'RK4')}.` };
}
export const readout = (state) => { const m = readings(state); return `Euler dt ${F(m.e, 2)}: factor ${F(m.fe, 3)}, ${fate(m.se, m.fe)}. RK4 dt ${F(m.r, 2)}: factor ${F(m.fr, 3)}, ${fate(m.sr, m.fr)}.`; };
export const GE = [-2.1, -0.55, -0.2]; export const GR = [0.3, -0.55, -0.2]; const GS = [1.5, 1.0]; const NS = 12;
const curveOf = (xs) => (u) => { const i = Math.min(NS - 1, Math.floor(u)); return xs[i] + (xs[i + 1] - xs[i]) * (u - i); };
/** The parts the dials move: the iterates of each step drawn on its own graph, with the factor and fate written above. */
export function holdLayout(state) {
  const m = readings(state); const xe = R.iterates(O.stepEuler, V.A, m.e, NS); const xr = R.iterates(O.stepRK4, V.A, m.r, NS);
  const one = (id, pos, xs, name, dt, f, st) => [
    ...graph(id, pos, GS, [0, NS], [-1.6, 1.6], [{ fn: curveOf(xs) }, { fn: () => 0 }], { dots: xs.map((x, k) => ({ x: k, y: x })) }).pieces,
    txt(`${id}-n`, `${name}, dt ${F(dt, 2)}`, [pos[0] - 0.8, pos[1] + GS[1] / 2 + 0.86, pos[2] + 0.08], { h: 0.16, align: 'left' }),
    txt(`${id}-f`, `× ${F(f, 3)}: ${fate(st, f)}`, [pos[0] - 0.8, pos[1] + GS[1] / 2 + 0.58, pos[2] + 0.08], { h: 0.16, ink: 'gold', align: 'left' }),
  ];
  return [floor('dl-floor'), ...one('dl-e', GE, xe, 'Euler', m.e, m.fe, m.se), ...one('dl-r', GR, xr, 'RK4', m.r, m.fr, m.sr)];
}
const dialSet = set('dl', () => holdLayout(START));

// ================================================ walk and coda: the walker at the foot =========================================
const RK10 = V.rk4Run(0.1).map((s) => ({ t: s.t, x: s.x[0] }));
function walkSet(id) {
  return set(id, () => [
    floor(`${id}-floor`), ...slope(`${id}-sl`, V.EXACT, M),
    ...stoneRow(`${id}-r`, RK10, M, RK10.length, null, { compass: false }),
    figure(`${id}-walker`, [M.X1 + 0.35, TOP, M.ZS]),
    txt(`${id}-w0`, 'RK4, dt = 0.1, stated', [M.X0 + 0.1, TOP + 2.25, 0.6], { h: 0.18, ink: 'gold', align: 'left' }),
  ]);
}
void range; void T4;

export const SETS2 = { bucket: bucketSet, limit: limitSet, dial: dialSet, walk: walkSet('wk'), coda: walkSet('cd') };

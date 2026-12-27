/**
 * Station rf05 (book cmrbf): every number its films and dives show, computed from js/core/cmrbf/ode.js and
 * js/core/cmrbf/rf05-film.js and the cmrb cores shunting.js and signal.js, then rounded half up for the screen
 * (js/core/cmrb/round.js). Nothing is typed by hand except the parameters (the plan's, section 4 rf05, or ours, labelled
 * "our example" on screen). Minus signs on screen are the true minus (−); powers of ten use superscripts (× 10⁻⁷).
 * The dives' long runs (c03's network, May–Leonard) are computed on first use, so the main film never pays for them.
 */
import * as O from '../../../../core/cmrbf/ode.js';
import * as R from '../../../../core/cmrbf/rf05-film.js';
import { timeCourse, timeToThreshold } from '../../../../core/cmrb/shunting.js';
import { recurrent, mayLeonard, SIGNALS } from '../../../../core/cmrb/signal.js';
import { fmt as fmt0 } from '../../../../core/cmrb/round.js';

export { O, R };
export const fmt = (x, d = 2) => fmt0(x, d).replace(/^-/, '−');
const SUP = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
/** x as m × 10ᵉ with d decimals in m (the mantissa rounded half up; 9.9996 never shows as 10.000). */
export function sci(x, d = 3) {
  if (x === 0) return '0';
  const scale = (k) => (k > -300 ? x * 10 ** -k : x * 1e300 * 10 ** (-k - 300)); // 10^k itself underflows below 1e-308
  let e = Math.floor(Math.log10(Math.abs(x))); let m = fmt0(scale(e), d);
  if (Math.abs(Number(m)) >= 10) { e += 1; m = fmt0(scale(e), d); }
  return `${m.replace(/^-/, '−')} × 10${String(e).split('').map((c) => SUP[c]).join('')}`;
}
/** A whole number with thousands separated by commas (13,945). */
export const grouped = (x) => fmt0(x, 0).replace(/\B(?=(\d{3})+(?!\d))/g, ',');

// ---- the decay law dx/dt = −x, x(0) = 1, read at T = 1 --------------------------------------------------------------------
export const DECAY = (t, x) => [-x[0]];
export const EXACT = (t) => Math.exp(-t);
export const TRUE1 = fmt(EXACT(1), 6); // 0.367879
export const eulerRun = (dt, T = 1) => O.euler(DECAY, [1], { dt, T });
export const rk4Run = (dt, T = 1) => O.rk4(DECAY, [1], { dt, T });
export const EU01 = fmt(eulerRun(0.1).at(-1).x[0], 6); // 0.348678
export const N1000 = fmt(eulerRun(0.001).at(-1).x[0], 6); // 0.367695
export const LOCAL = fmt(R.localError(0.1), 6); // 0.004837
export const HALF_SQ = fmt(0.1 ** 2 / 2, 3); // 0.005
export const AFTER1 = fmt(O.stepEuler(DECAY, 0, [1], 0.1)[0], 1); // 0.9
export const EXP01 = fmt(Math.exp(-0.1), 6); // 0.904837
const EUH = R.halving(O.euler, DECAY, EXACT, [1], [0.1, 0.05, 0.025], 1);
export const EU_ERR = EUH.errors.map((e) => fmt(e, 6)); // 0.019201 0.009394 0.004647
export const EU_RAT = EUH.ratios.map((r) => fmt(r, 3)); // 2.044 2.021
const RKH = R.halving(O.rk4, DECAY, EXACT, [1], [0.1, 0.05], 1);
export const RK_X = fmt(rk4Run(0.1).at(-1).x[0], 9); // 0.367879774
export const TRUE9 = fmt(EXACT(1), 9); // 0.367879441
export const RK_ERR = RKH.errors.map((e) => sci(e, 3)); // 3.332 × 10⁻⁷, 1.998 × 10⁻⁸
export const RK_RAT = fmt(RKH.ratios[0], 2); // 16.68
export const AMP01 = fmt(O.rk4Amplification(-0.1), 7); // 0.9048375
export const EXP01_7 = fmt(Math.exp(-0.1), 7); // 0.9048374
export const EQ = O.equalCost(DECAY, EXACT, [1], { dt: 0.1, T: 1 });
export const EQ_SHOW = { euler: fmt(EQ.euler, 6), rk4: sci(EQ.rk4, 3), gain: grouped(EQ.gain) }; // 0.004647, 3.332 × 10⁻⁷, 13,945
export const TENTH = fmt(10 ** 0.25, 2); // 1.78: RK4's extra steps for ten times the accuracy

// ---- the stability of a step on dx/dt = −10 x ---------------------------------------------------------------------------------
export const A = 10;
export const BUCKET = [0.15, 0.2, 0.25].map((dt) => ({ dt, f: fmt(1 - A * dt, 2), x10: fmt(R.iterates(O.stepEuler, A, dt, 10).at(-1), 4), xs: R.iterates(O.stepEuler, A, dt, 10) }));
// −0.50 0.0010 | −1.00 1.0000 | −1.50 57.6650
export const EU_EDGE = fmt(2 / A, 1); // 0.2 (where the factor reaches −1; the iterating proofs check the edge)
export const RK_LIMIT = fmt(O.rk4Limit(), 4); // −2.7853
export const RK_EDGE = fmt(-O.rk4Limit() / A, 5); // 0.27853
export const RK_027 = sci(R.iterates(O.stepRK4, A, 0.27, 200).at(-1), 2); // 6.05 × 10⁻¹²
export const RK_028 = fmt(R.iterates(O.stepRK4, A, 0.28, 200).at(-1), 0); // 84
export const GRID = Array.from({ length: 31 }, (_, k) => Math.round((5 + k) * 1) / 100); // 0.05 … 0.35
export const EU_BEST = fmt(R.largestDecaying(O.stepEuler, A, GRID), 2); // 0.19
export const RK_BEST = fmt(R.largestDecaying(O.stepRK4, A, GRID), 2); // 0.27
/** the hold's goal: the largest decaying grid step of each method */
export const HOLD_GOAL = Object.freeze({ dtE: R.largestDecaying(O.stepEuler, A, GRID), dtR: R.largestDecaying(O.stepRK4, A, GRID) });

// ---- dive 1: checking against the truth --------------------------------------------------------------------------------------
export const SHUNT = { A: 1, B: 1, Ii: 1, S: 1 };
export const SH_LAW = (t, x) => [-x[0] + (1 - x[0]) * 1];
export const shExact = (t) => timeCourse(t, SHUNT);
export const SH_EXACT = fmt(shExact(1), 6); // 0.432332
export const SH_RK = fmt(O.rk4(SH_LAW, [0], { dt: 0.1, T: 1 }).at(-1).x[0], 6); // 0.432330
export const SH_ERR = sci(O.globalError(O.rk4, SH_LAW, shExact, [0], { dt: 0.1, T: 1 }), 2); // 2.13 × 10⁻⁶
export const SH_EU = fmt(O.euler(SH_LAW, [0], { dt: 0.1, T: 1 }).at(-1).x[0], 6); // 0.446313
export const SH_EU_ERR = fmt(O.globalError(O.euler, SH_LAW, shExact, [0], { dt: 0.1, T: 1 }), 3); // 0.014
export const SH_T = fmt(timeToThreshold(0.25, SHUNT), 4); // 0.3466
export const OSC = (t, [x, v]) => [v, -x];
export const OSC_EU = fmt(R.radiusAfter(O.euler, 0.1, 6.3), 4); // 1.3681 (63 steps)
export const OSC_RK = fmt(R.radiusAfter(O.rk4, 0.1, 62.8), 7); // 0.9999956 (628 steps, ten periods)
export const OSC_GROW = fmt(1 + 0.1 ** 2, 2); // 1.01 per step on the squared radius
/** the fewest Euler steps per unit that keep the error at T = 1 below 0.0005 (searched, not estimated) */
export function eulerStepsFor(tol) { for (let n = 10; n < 100000; n += 1) if (O.globalError(O.euler, DECAY, EXACT, [1], { dt: 1 / n, T: 1 }) < tol) return n; throw new RangeError('no step found'); }
const NEED = eulerStepsFor(0.0005);
export const EU_NEED = { n: String(NEED), dt: fmt(1 / NEED, 4) }; // 369, 0.0027
export const RK_HALF = fmt(O.globalError(O.rk4, DECAY, EXACT, [1], { dt: 0.5, T: 1 }), 5); // 0.00029 with two steps
export const FRAMES3 = { eu: [fmt(eulerRun(0.1).at(-1).x[0], 3), fmt(eulerRun(0.05).at(-1).x[0], 3)], rk: [fmt(rk4Run(0.1).at(-1).x[0], 3), fmt(rk4Run(0.05).at(-1).x[0], 3)] }; // 0.349 0.358 | 0.368 0.368

// ---- dive 2: stiffness and the fastest rate ----------------------------------------------------------------------------------
export const RATES = [1, 10, 100].map((I) => 1 + I); // 2, 11, 101 (shunting A = 1)
export const FAST_DT = 0.02;
export const FAST = RATES.map((r) => ({ r, f: fmt(1 - r * FAST_DT, 2), xs: R.iterates(O.stepEuler, r, FAST_DT, 10) })); // 0.96 0.78 −1.02
export const FAST_LIM = { eu: fmt(2 / 101, 4), rk: fmt(-O.rk4Limit() / 101, 4) }; // 0.0198 0.0276
const ST_BAD = R.stiff(O.euler, 0.0025, 1); const ST_OK = R.stiff(O.euler, 0.001, 1);
export const STIFF_SHOW = { bad: sci(ST_BAD.y, 1), ok: { x: fmt(ST_OK.x, 4), y: fmt(ST_OK.y, 4) } }; // −2.7 × 10⁷⁰ | 0.3677 0.3681
export const IMPL = {
  fwd: fmt(1 - 1000 * 0.01, 2), fwd5: fmt(O.euler((t, x) => [-1000 * x[0]], [1], { dt: 0.01, T: 0.05 }).at(-1).x[0], 0), // −9.00, −59049
  bwd: fmt(O.backwardEuler(1000, 0.01), 4), bwd5: fmt(O.backwardEuler(1000, 0.01, 1, 5), 7), // 0.0909, 0.0000062
  truth: fmt(Math.exp(-10), 6), // 0.000045
  one: fmt(O.backwardEuler(1, 1), 1), oneTrue: fmt(Math.exp(-1), 4), // 0.5 against 0.3679
};
export const fwdSteps = (n) => R.iterates(O.stepEuler, 1000, 0.01, n);
export const bwdSteps = (n) => Array.from({ length: n + 1 }, (_, k) => O.backwardEuler(1000, 0.01, 1, k));
const FULL = R.stiff(O.rk4, 0.0005, 1); const RED = R.reduced(0.01, 1); const FULL100 = R.stiff(O.rk4, 0.005, 1, 100);
export const REDUCE = { full: fmt(FULL.y, 6), red: fmt(RED.y, 6), gap: sci(FULL.y - RED.y, 2), est: sci(RED.x / 1000, 2), gap100: sci(FULL100.y - RED.y, 2), est100: sci(RED.x / 100, 2) };
// 0.368248 0.367879 3.68 × 10⁻⁴ ≈ 3.68 × 10⁻⁴; rate 100: 3.72 × 10⁻³

// ---- dive 3: trusting a run --------------------------------------------------------------------------------------------------
export const C03 = Object.freeze({ x0: [0.3, 0.25, 0.2, 0.05, 0.02], A: 0.1, B: 1, dt: 0.01, T: 400 });
let c03 = null;
/** c03's linear recurrent run (RK4, dt = 0.01, T = 400), computed once on first use. */
export function c03Run() { return (c03 ??= recurrent(C03.x0, SIGNALS.linear, { A: C03.A, B: C03.B, dt: C03.dt, T: C03.T })); }
export const c03Show = () => ({ total: fmt(c03Run().total, 3), x: c03Run().x.map((v) => fmt(v, 3)), bA: fmt(C03.B - C03.A, 3) }); // 0.900
let may = null;
/** c03's May–Leonard run (α = 0.8, β = 1.3, RK4 dt = 0.01, T = 400), computed once on first use. */
export function mayRun() { return (may ??= mayLeonard({ dt: 0.01, T: 400 })); }
export const mayShow = () => { const p = mayRun().peaks; return { peaks: p.map((v) => fmt(v, 1)), gaps: p.slice(1).map((v, i) => fmt(v - p[i], 1)), loser: sci(mayRun().x[0], 1) }; };
// 3.8 53.9 120.5 250.8 | 50.1 66.6 130.3 | 3.0 × 10⁻¹¹
export const FLOOR_DBL = sci(Number.MIN_VALUE, 1); // 4.9 × 10⁻³²⁴
export const INTERP = { h: 0.25, err: fmt(R.interpError(0.25, 4), 4), bound: fmt(0.25 ** 2 / 8 * 1, 4) }; // 0.0069 under 0.0078 (max |x″| = 1 on t ≥ 0)

/**
 * Station rf10 (book cmrbf): every number its films show, computed from js/core/cmrbf/bifurcation.js and ode.js and the cmrb
 * cores signal.js (survivorLevel, recurrent) and gwave.js (hPrimeMid, regime, leap), then rounded half up for the screen.
 * Nothing is typed by hand except the parameters (the plan's, section 4 rf10, or ours, labelled "our example" on screen).
 * Runs a scene draws are computed once, at load, and only read by time in the sets.
 */
import * as B from '../../../../core/cmrbf/bifurcation.js';
import { rk4 } from '../../../../core/cmrbf/ode.js';
import { survivorLevel, recurrent, sigmoid } from '../../../../core/cmrb/signal.js';
import * as GW from '../../../../core/cmrb/gwave.js';
import { fmt, vec } from './rf07-values.js';

export { B, GW, fmt, vec };

/** A run of samples [{ t, x }] read at time t (clamped), linear between samples dt apart; x is a number here. */
export function at1(run, t, dt) {
  const n = run.length - 1; const s = Math.min(n, Math.max(0, t / dt)); const i = Math.min(n - 1, Math.floor(s)); const u = s - i;
  return run[i].x[0] + (run[i + 1].x[0] - run[i].x[0]) * u;
}

// ---- the families of flows on a line, each as f(x; r) = r g(x) + q(x) so that its diagram is r = −q(x)/g(x) -----------------
export const H_BIAS = 0.1; // the imperfect pitchfork's constant (the plan's)
/** f, its slope in x, and the potential V with f = −V′ (V(0) = 0). */
export const FAMILIES = Object.freeze({
  'saddle-node': { f: (x, r) => r + x * x, fx: (x) => 2 * x, V: (x, r) => -r * x - x ** 3 / 3, rOf: (x) => -x * x },
  transcritical: { f: (x, r) => r * x - x * x, fx: (x, r) => r - 2 * x, V: (x, r) => -r * x * x / 2 + x ** 3 / 3, rOf: (x) => x, zero: true },
  pitchfork: { f: (x, r) => r * x - x ** 3, fx: (x, r) => r - 3 * x * x, V: (x, r) => -r * x * x / 2 + x ** 4 / 4, rOf: (x) => x * x, zero: true },
  subcritical: { f: (x, r) => r * x + x ** 3 - x ** 5, fx: (x, r) => r + 3 * x * x - 5 * x ** 4, V: (x, r) => -r * x * x / 2 - x ** 4 / 4 + x ** 6 / 6, rOf: (x) => x ** 4 - x * x, zero: true },
  imperfect: { f: (x, r) => H_BIAS + r * x - x ** 3, fx: (x, r) => r - 3 * x * x, V: (x, r) => -H_BIAS * x - r * x * x / 2 + x ** 4 / 4, rOf: (x) => (x ** 3 - H_BIAS) / x },
});
/** Fixed points of a family at r, found by sign changes and bisection (bifurcation.js), with their slopes. */
export const restsOf = (kind, r, span = [-2.2, 2.2]) => {
  const F = FAMILIES[kind]; const f = (x) => F.f(x, r);
  const xs = B.fixedPoints1d(f, span, 4400);
  const zero = F.zero && !xs.some((x) => Math.abs(x) < 1e-9) ? [0] : [];
  return [...xs, ...zero].sort((a, b) => a - b).map((x) => ({ x, slope: B.slope(f, x) }));
};

// ---- trough: x′ = x² − 1 (r = −1) ---------------------------------------------------------------------------------------
const SN1 = B.normalForm('saddle-node', -1);
export const TROUGH = { lo: fmt(SN1.points[0].x, 0), hi: fmt(SN1.points[1].x, 0), sLo: fmt(SN1.points[0].slope, 0), sHi: fmt(SN1.points[1].slope, 0), vLo: fmt(FAMILIES['saddle-node'].V(-1, -1), 3) };
// −1 +1 −2 2 −0.667
/** The marble released at 0.9 in honey: RK4 of x′ = x² − 1 to t = 6. */
export const CREEP = rk4((t, x) => [x[0] * x[0] - 1], [0.9], { dt: 0.01, T: 6 });
export const CREEP_DT = 0.01;
export const HALF = fmt(Math.log(2) / Math.abs(SN1.points[0].slope), 3); // 0.347
/** A nudge of 0.35 at −1 decaying by RK4 (the trough's own law). */
export const NUDGE = rk4((t, x) => [x[0] * x[0] - 1], [-0.65], { dt: 0.01, T: 4 });
export const NUDGE_HALF = (() => { const u0 = 0.35; const k = NUDGE.findIndex((s) => s.x[0] + 1 < u0 / 2); return fmt(NUDGE[k].t, 2); })();

// ---- the three normal forms at the plan's values ---------------------------------------------------------------------------
const nf = (kind, r, d = 1) => B.normalForm(kind, r).points.map((p) => ({ x: fmt(p.x, Number.isInteger(p.x) ? 0 : d), s: fmt(p.slope, Number.isInteger(Math.round(p.slope * 1e9) / 1e9) ? 0 : d) }));
export const SN = nf('saddle-node', -0.25); // (−0.5, −1.0) (0.5, 1.0)
export const TC = nf('transcritical', 0.5); // (0.0, 0.5) (0.5, −0.5)
export const PF = nf('pitchfork', 1, 0); // (−1, −2) (0, 1) (1, −2)
const SUB = restsOf('subcritical', -0.1);
export const SUBV = { inner: fmt(SUB.find((p) => p.x > 0.1 && p.x < 0.6).x, 3), outer: fmt(SUB.at(-1).x, 3) }; // 0.336 0.942
const IMP = restsOf('imperfect', 1);
export const IMPV = { pts: IMP.map((p) => fmt(p.x, 3)), one: fmt(restsOf('imperfect', -0.5)[0].x, 3), rc: fmt(3 * (H_BIAS / 2) ** (2 / 3), 3) };
// −0.946 −0.101 1.047; 0.187; 0.407

// ---- switch: the self-exciting lamp -------------------------------------------------------------------------------------
export const S = (u) => 1 / (1 + Math.exp(-u));
export const lampF = (w, I) => (x) => -x + S(w * (x - 0.5) + I);
/** I = Φ(x) = ln(x/(1 − x)) − w(x − ½): the input at which x is a rest point. */
export const phi = (w, x) => Math.log(x / (1 - x)) - w * (x - 0.5);
const H6 = B.hysteresis(6); const H8 = B.hysteresis(8);
export const HYS = { x6: fmt(H6.x, 3), up6: fmt(H6.up, 3), down6: fmt(H6.down, 3), up8: fmt(H8.up, 3), down8: fmt(H8.down, 3) };
// 0.211 0.415 −0.415 1.066 −1.066
const REST0 = B.fixedPoints1d(lampF(6, 0), [1e-6, 1 - 1e-6]);
export const LAMP0 = { lo: fmt(REST0[0], 3), mid: fmt(REST0[1], 1), hi: fmt(REST0[2], 3), sLo: fmt(B.slope(lampF(6, 0), REST0[0]), 3), sMid: fmt(B.slope(lampF(6, 0), REST0[1]), 1) };
// 0.071 0.5 0.929 −0.606 0.5
export const REST0X = REST0;

// ---- sweep: up and down in steps of 0.05 ------------------------------------------------------------------------------------
const UP = Array.from({ length: 61 }, (_, k) => Math.round((-1.5 + k * 0.05) * 100) / 100);
export const SWEEP_IS = [...UP, ...UP.slice(0, -1).reverse()];
export const SWEEP = B.sweep(6, SWEEP_IS);
const at0 = SWEEP.states.filter((s) => Math.abs(s.I) < 1e-9);
export const SWEEPV = { up: fmt(SWEEP.jumps[0].I, 2), down: fmt(SWEEP.jumps[1].I, 2), rise: fmt(at0[0].x, 3), fall: fmt(at0[1].x, 3), before: fmt(SWEEP.jumps[0].from, 3) };
// 0.45 −0.45 0.071 0.929 0.176
/** The lamp settled at (w, I) from x0 (RK4, 40 time units): the panel's and the pulse's memory. */
export const settle = (w, I, x0) => B.sweep(w, [I], { x0 }).end;
/** A pulse: from rest at I = 0 (low), up to 0.6, back to 0; then down to −0.6 and back to 0. */
export const PULSE = (() => { const a = settle(6, 0, 0); const b = settle(6, 0.6, a); const c = settle(6, 0, b); const d = settle(6, -0.6, c); const e = settle(6, 0, d); return [a, b, c, d, e]; })();
/** Below the cusp (w = 3): one rest point for each input, a smooth response. */
export const SMOOTH = B.sweep(3, SWEEP_IS);

// ---- edge: the bottleneck, critical slowing, the quenching threshold ----------------------------------------------------------
export const RS = [0.01, 0.04, 0.16];
export const PASS = { exact: RS.map((r) => fmt(B.passageExact(r), 2)), rk: RS.map((r) => fmt(B.passage(r), 2)), pi: RS.map((r) => fmt(Math.PI / Math.sqrt(r), 2)) };
// 31.22 15.51 7.65; 31.42 15.71 7.85
/** The ghost's crawl: x′ = 0.01 + x² from −2 (RK4) to t = 34. */
export const GHOST = rk4((t, x) => [0.01 + x[0] * x[0]], [-2], { dt: 0.01, T: 33 }).filter((s) => Number.isFinite(s.x[0]) && s.x[0] < 3);
export const GHOST_DT = 0.01;
export const RET = { a: fmt(B.returnTime(-1), 1), b: fmt(B.returnTime(-0.01), 0), half: fmt(Math.log(2) * B.returnTime(-0.01), 2) }; // 0.5 5 3.47
export const QA = Object.freeze({ A: 0.1, B: 1, K: 0.2 });
const Q1 = survivorLevel(1, QA);
export const QUENCH = { stored: fmt(Q1.stored, 3), thr: fmt(Q1.threshold, 4) }; // 0.905 0.0040

// ---- the hold: make a memory switch -----------------------------------------------------------------------------------------
export const holdLamp = (w, I, x0) => settle(w, I, x0);
export { recurrent, sigmoid, survivorLevel };

// ---- edge: two lone populations, one started above the threshold and one below ------------------------------------------------
const lone = (x0) => recurrent([x0], sigmoid(QA.K), { A: QA.A, B: QA.B, dt: 0.01, T: 60, sampleDt: 0.25 });
export const JAR_UP = lone(0.006); export const JAR_DOWN = lone(0.003);
export const JARV = { up: fmt(JAR_UP.x[0], 3), down: fmt(JAR_DOWN.x[0], 3), s0: '0.006', s1: '0.003' }; // 0.905 0.000
/** A lone population's level at time t of its run. */
export const jarAt = (runj, t) => { const k = Math.min(runj.times.length - 1, Math.max(0, Math.round(t / 0.25))); return runj.frames[k]; };

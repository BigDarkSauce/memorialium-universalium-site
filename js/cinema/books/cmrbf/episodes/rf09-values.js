/**
 * Station rf09 (book cmrbf): every number its main film shows, computed from js/core/cmrbf/lyapunov.js, rf09-film.js, linalg.js,
 * ode.js and the cmrb core signal.js (mayLeonard), then rounded half up for the screen. Nothing is typed by hand except the
 * parameters (the plan's, section 4 rf09, or ours, labelled "our example" on screen). Runs a scene draws are computed here
 * once, at load, and only read by time in the sets. The dives' heavier runs live in ./rf09-values2.js.
 */
import * as L from '../../../../core/cmrbf/linalg.js';
import { energyTrace, gradientRun, cgV, vRises } from '../../../../core/cmrbf/lyapunov.js';
import * as F from '../../../../core/cmrbf/rf09-film.js';
import { mayLeonard } from '../../../../core/cmrb/signal.js';
import { fmt, vec } from './rf07-values.js';

export { L, F, fmt, vec };

/** A run of samples [{ t, x }] read at time t (clamped), linear between samples dt apart. */
export function at(run, t, dt) {
  const n = run.length - 1; const s = Math.min(n, Math.max(0, t / dt)); const i = Math.min(n - 1, Math.floor(s)); const u = s - i;
  return run[i].x.map((v, d) => v + (run[i + 1].x[d] - v) * u);
}
/** Every k-th sample's state, up to time t. */
export const pathTo = (run, t, dt, max = 80) => { const k = Math.min(run.length - 1, Math.floor(t / dt)); const step = Math.max(1, Math.ceil(k / (max - 2))); const out = []; for (let i = 0; i <= k; i += step) out.push(run[i].x); out.push(at(run, t, dt)); return out.length < 2 ? [run[0].x, run[0].x] : out; };
/** 4.540 × 10⁻⁵ from 4.54e-5 (d digits after the point). */
const SUP = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
export const sci = (x, d = 3) => { const [m, e] = x.toExponential(d).split('e'); return `${m} × 10${[...String(Number(e))].map((c) => SUP[c]).join('')}`; };

// ---- bowls: the damped oscillator and its energy ------------------------------------------------------------------------------
export const C_DAMP = 0.5;
const OSC = energyTrace(C_DAMP, [1, 0], { dt: 0.001, T: 10 });
export const ENERGY = { e0: fmt(OSC.run[0].E, 4), e5: fmt(OSC.run[5000].E, 4), e10: fmt(OSC.run[10000].E, 4), rises: String(OSC.rises), steps: String(OSC.run.length - 1) }; // 0.5000 0.0437 0.0038 0 10000
/** The swing thinned for drawing (every 20th step, dt 0.02): x[0] position, x[1] speed; E alongside. */
export const SWING = OSC.run.filter((_, k) => k % 20 === 0).map((s) => ({ t: s.t, x: s.x, E: s.E }));
export const SWING_DT = 0.02;
const EIG_OSC = L.eig2([[0, 1], [-1, -C_DAMP]]);
export const OSC_EIG = `${fmt(EIG_OSC.re, 2)} ± ${fmt(EIG_OSC.im, 3)}i`; // −0.25 ± 0.968i

// ---- honey: a gradient system ---------------------------------------------------------------------------------------------
export const VG = (p) => (p[0] ** 2 + 4 * p[1] ** 2) / 2;
const GR = gradientRun(VG, [1, 1], { dt: 0.001, T: 1 });
export const GRAD = { v0: fmt(GR.run[0].V, 3), v1: fmt(GR.run.at(-1).V, 4), end: vec(GR.end, 4), rises: String(GR.rises) }; // 2.500 0.0683 (0.3679, 0.0183)
/** The creep for drawing: the same field to t = 3, every 10th step. */
export const CREEP = gradientRun(VG, [1, 1], { dt: 0.01, T: 3 }).run.map((s) => ({ t: s.t, x: s.x }));
export const CREEP_DT = 0.01;

// ---- silent: x' = −x³ against x' = −x --------------------------------------------------------------------------------------
const CUBE = F.cubeRun(10, 0.001);
export const CUBEV = { x10: fmt(CUBE.run.at(-1).x[0], 4), exact: fmt(CUBE.exact(10), 4), lin: sci(Math.exp(-10), 3) }; // 0.2182 0.2182 4.540 × 10⁻⁵
export const cubeAt = (t) => CUBE.exact(t); // drawn from the closed form the run agrees with (rigor: rf09.rings)
export const linAt = (t) => Math.exp(-t);

// ---- siphons and derive: the plan's shunting network ----------------------------------------------------------------------
export const START = Object.freeze([0.4, 0.5, 0.3]);
const NET = F.cgRun(F.SHUNT, START, { dt: 0.01, T: 200 });
const NETV = vRises(NET, (x) => cgV(F.SHUNT, x), { every: 100 });
const END = NET.at(-1).x;
export const NETS = {
  v0: fmt(NETV.values[0], 4), v1: fmt(NETV.values.at(-1), 4), checks: String(NETV.checks), rises: String(NETV.rises), end: vec(END, 3),
  bracket: fmt(F.brackets(F.SHUNT, END)[0], 4),
}; // −0.4761 −0.5612 200 0 (0.000, 0.303, 0.700) −0.0622
/** The network's run for drawing: every 50th step (dt 0.5), with V at each. */
export const NETRUN = NET.filter((_, k) => k % 50 === 0).map((s) => ({ t: s.t, x: s.x, V: cgV(F.SHUNT, s.x) }));
export const NET_DT = 0.5;
export const V_HI = NETV.values[0]; export const V_LO = NETV.values.at(-1);
/** The surviving term at the start when c₁₂ = 0.2, c₂₁ = 1.8: measured dV/dt minus the derived rate. */
export const GAP = fmt(F.rateGap(F.shunt(F.withPair(F.C3, 0.2, 1.8)), START), 4); // 0.1169

// ---- campfires: May-Leonard and its symmetrised V ---------------------------------------------------------------------------
const ML = F.cgRun(F.ML, [0.5, 0.3, 0.2], { dt: 0.01, T: 200 });
const MLR = vRises(ML, (x) => cgV(F.ML_SYM, x), { every: 10, tol: 1e-12 });
const PEAKS = mayLeonard({ dt: 0.01, T: 300 }).peaks.slice(0, 4);
const WIN = F.cgRun(F.ML_SYM, [0.5, 0.3, 0.2], { dt: 0.01, T: 200 });
export const RING = { rises: String(MLR.rises), checks: String(MLR.checks), peaks: PEAKS.map((t) => fmt(t, 1)), win: vec(WIN.at(-1).x, 3) }; // 919 2000 3.8 53.9 120.5 250.8 (0.999, 0.000, 0.000)
/** The ring's run for drawing to t = 300 (every 0.1), and the winner's run to t = 40. */
export const RINGRUN = (() => { const r = F.cgRun(F.ML, [0.5, 0.3, 0.2], { dt: 0.01, T: 300 }); return r.filter((_, k) => k % 10 === 0).map((s) => ({ t: s.t, x: s.x, V: cgV(F.ML_SYM, s.x, { N: 2 }) })); })();
export const RING_DT = 0.1;
export const WINRUN = WIN.filter((_, k) => k % 10 === 0 && k <= 4000).map((s) => ({ t: s.t, x: s.x }));

// ---- the hold: break the symmetry ---------------------------------------------------------------------------------------
export const hold = (c12, c21) => F.brokenRun(c12, c21);
export const HOLDV = { broken: String(F.brokenRun(0.2, 1.8).rises), whole: String(F.brokenRun(1, 1).rises), checks: String(F.brokenRun(1, 1).checks) }; // 37 0 100

/**
 * Station rf08 (book cmrbf): every number its films and dives show, computed from js/core/cmrbf/phase.js, linalg.js, ode.js,
 * rf08-film.js and the cmrb cores morph.js and dipole.js, then rounded half up for the screen (js/core/cmrb/round.js).
 * Nothing is typed by hand except the parameters (the plan's, section 4 rf08, or ours, labelled "our example" on screen).
 * Every trajectory a scene draws is computed here once, at load, and only read by time in the sets.
 */
import * as L from '../../../../core/cmrbf/linalg.js';
import * as Ph from '../../../../core/cmrbf/phase.js';
import * as R from '../../../../core/cmrbf/rf08-film.js';
import { gmSteady, gmJacobian, gmCriticalDy } from '../../../../core/cmrb/morph.js';
import { steady as dipSteady, offsetRebound, simulate as dipSim } from '../../../../core/cmrb/dipole.js';
import { fmt, vec, mat } from './rf07-values.js';

export { L, Ph, R, fmt, vec, mat };
const pt = (p, d = 4) => vec(p, d);

// ---- stream: x' = −x, y' = −2y (leaves on the stream) ------------------------------------------------------------------------
export const SINK = [[-1, 0], [0, -2]];
export const SINKF = R.linear(SINK);
/** Eight leaves dropped round the still pool (plane units). */
export const DROPS = Array.from({ length: 8 }, (_, k) => { const a = (Math.PI / 4) * k + Math.PI / 8; return [1.05 * Math.cos(a), 1.05 * Math.sin(a)]; });
export const LEAVES = DROPS.map((s) => R.run(SINKF, s, { dt: 0.02, T: 5 }));
export const S07 = R.run(SINKF, [1, 1], { dt: 0.01, T: 0.7 }).pts.at(-1);
export const STREAM = { at07: pt(S07), sq: fmt(S07[0] ** 2, 4), a11: vec(SINKF([1, 1])), a1m: vec(SINKF([1, -1])) }; // (0.4966, 0.2466) 0.2466 (−1, −2) (−1, 2)
/** The ninth leaf: dropped where leaf 0 is at t = 0.5; it follows leaf 0's path. */
export const NINTH_T = 0.5;
export const NINTH = R.run(SINKF, R.pointAt(LEAVES[0], NINTH_T), { dt: 0.02, T: 4.5 });

// ---- uniqueness: x' = 3x^(2/3) has two solutions from 0 -------------------------------------------------------------------
export const CUBE = (t) => t ** 3;
export const CUBEQ = { t: 0.8, x: fmt(0.8 ** 3, 3), rate: fmt(3 * (0.8 ** 3) ** (2 / 3), 2), d: fmt(3 * 0.8 ** 2, 2) }; // 0.512 1.92 1.92
/** A gust: a field that changes with time, g(t, x) = (−x + 1.5 cos 1.5t, −2y + 1.5 sin 1.5t); two leaves from one point at different times. */
export const GUST = (t, p) => [-p[0] + 1.5 * Math.cos(1.5 * t), -2 * p[1] + 1.5 * Math.sin(1.5 * t)];
export const GUST_AT = [0.15, -0.25];
export const GUSTS = [0, 2.1].map((t0) => R.forcedRun(GUST, GUST_AT, t0, { dt: 0.02, T: 3 }));

// ---- simulating: RK4 on M, Euler on a circle ---------------------------------------------------------------------------------
export const MSYM = [[-2, 1], [1, -2]];
export const MRUN = R.run(R.linear(MSYM), [1, 0], { dt: 0.01, T: 1 });
const E = L.eig2(MSYM);
const EXACT = (t) => [0.5 * Math.exp(-t) + 0.5 * Math.exp(-3 * t), 0.5 * Math.exp(-t) - 0.5 * Math.exp(-3 * t)];
export const RK = { at1: pt(MRUN.pts.at(-1)), exact: pt(EXACT(1)), gap: fmt(Math.hypot(MRUN.pts.at(-1)[0] - EXACT(1)[0], MRUN.pts.at(-1)[1] - EXACT(1)[1]) * 1e9, 1) };
export const TURN = R.turnRadius(0.1);
export const TURN_S = { steps: String(TURN.steps), euler: fmt(TURN.euler, 3), rk4: fmt(TURN.rk4, 6), grow: fmt(Math.sqrt(1 + 0.01), 5) }; // 63 1.368 1.000000 1.00499
export const CIRCLE = R.linear([[0, -1], [1, 0]]);
export const EULER_RUN = R.eulerRun(CIRCLE, [1, 0], { dt: 0.1, T: TURN.steps * 0.1 });
export const RK4_RUN = R.run(CIRCLE, [1, 0], { dt: 0.1, T: TURN.steps * 0.1 });

// ---- competition: nullclines, equilibria, sharing and choosing --------------------------------------------------------------
export const A_SHARE = 0.5; export const A_CHOOSE = 2;
export const EQ = { share: Ph.equilibria(A_SHARE), choose: Ph.equilibria(A_CHOOSE) };
export const STARTS = [[0.3, 0.2], [0.2, 0.3], [0.25, 0.25]];
const comp = (a, s, T = 40) => R.run(Ph.competition(a), s, { dt: 0.05, T });
export const SHARE_RUNS = STARTS.map((s) => comp(A_SHARE, s));
export const CHOOSE_RUNS = STARTS.map((s) => comp(A_CHOOSE, s));
const ends = (runs) => runs.map((r) => pt(r.pts.at(-1), 3));
export const COMP = {
  co: pt(EQ.share[3].x, 3), coC: pt(EQ.choose[3].x, 3), shareEnds: ends(SHARE_RUNS), chooseEnds: ends(CHOOSE_RUNS),
  eqList: EQ.share.map((e) => pt(e.x, e.x.every(Number.isInteger) ? 0 : 3)).join(', '),
};
// at rest is not stable
export const PUSH = 1e-6;
export const GAP_T = R.timeToGap(A_CHOOSE, PUSH, 0.5);
export const REST_RUN = comp(A_CHOOSE, [1 / 3 + PUSH, 1 / 3], 60);
export const REST = { t: fmt(GAP_T, 1), guess: fmt(3 * Math.log(1e6), 0), grow: fmt(L.eig2(EQ.choose[3].J).values[0], 3) }; // 39.8 41 0.333

// ---- linear systems: x = v e^(λt) ----------------------------------------------------------------------------------------------
export const EIGM = { l1: fmt(E.values[0], 0), l2: fmt(E.values[1], 0), tr: fmt(L.trace2(MSYM), 0), det: fmt(L.det2(MSYM), 0) }; // −1 −3 −4 3
export const FIT = { slow: fmt(0.5 * Math.exp(-1), 4), fast: fmt(0.5 * Math.exp(-3), 4), at1: pt(EXACT(1)) }; // 0.1839 0.0249
export const EXACT_AT = EXACT;
export const TRAY_RUN = R.run(R.linear(MSYM), [1, 0], { dt: 0.02, T: 4 });

// ---- the four portraits and the trace-determinant plane ------------------------------------------------------------------
export const PORTRAITS = Object.freeze([
  { id: 'node', M: [[-1, 0], [0, -2]], start: [0.85, 0.75], T: 6 },
  { id: 'saddle', M: [[1, 0], [0, -1]], start: [0.03, 1.05], T: 4.2 },
  { id: 'focus', M: [[-0.1, -1], [1, -0.1]], start: [1.0, 0], T: 20 },
  { id: 'centre', M: [[0, -1], [1, 0]], start: [0.8, 0], T: 12.6 },
].map((p) => Object.freeze({ ...p, tr: L.trace2(p.M), det: L.det2(p.M), type: L.classify2(p.M), run: R.run(R.linear(p.M), p.start, { dt: 0.02, T: p.T }) })));
export const TD = Object.fromEntries(PORTRAITS.map((p) => [p.id, { tr: fmt(p.tr, p.id === 'focus' ? 1 : 0), det: fmt(p.det, p.id === 'focus' ? 2 : 0), type: p.type }]));
export const FOCUS_EIG = (() => { const e = L.eig2(PORTRAITS[2].M); return `${fmt(e.re, 1)} ± ${fmt(e.im, 0)}i`; })(); // −0.1 ± 1i
export const UFOCUS = [[0.2, -1], [1, 0.2]];
export const UF_RUN = R.run(R.linear(UFOCUS), [1, 0], { dt: 0.02, T: 10 });
export const UF = { tr: fmt(L.trace2(UFOCUS), 1), det: fmt(L.det2(UFOCUS), 2), r10: fmt(Math.hypot(...UF_RUN.pts.at(-1)), 3), e2: fmt(Math.exp(2), 3), type: L.classify2(UFOCUS) }; // 0.4 1.04 7.389
export const DAMPED = [[-0.08, -1], [0.98, -0.08]];
export const DAMP_RUN = R.run(R.linear([[-0.08, -1], [1, -0.08]]), [0.8, 0], { dt: 0.02, T: 14 });
export const DAMP = { type: L.classify2([[-0.08, -1], [1, -0.08]]), r: fmt(Math.hypot(...DAMP_RUN.pts.at(-1)), 3) };

// ---- linearisation: Jacobians of the competition model ---------------------------------------------------------------------
/** A matrix with whole entries shown whole and the rest to d decimals. */
export const matS = (M, d = 3) => `[${M.map((r) => `[${r.map((x) => { const y = Math.round(x * 1e6) / 1e6; return fmt(y, Number.isInteger(y) ? 0 : d); }).join(', ')}]`).join(', ')}]`;
const J = (e, d = 3) => mat(e.J.map((r) => r.map((x) => Math.round(x * 1e6) / 1e6)), d);
const ev = (e, d = 3) => L.eig2(e.J).values.map((x) => fmt(x, d));
export const JAC = {
  s10: matS(EQ.share[1].J, 1), s10t: EQ.share[1].type, s10e: L.eig2(EQ.share[1].J).values.map((x) => fmt(x, Number.isInteger(Math.round(x * 1e6) / 1e6) ? 0 : 1)),
  sco: J(EQ.share[3]), scoE: ev(EQ.share[3]), scoT: EQ.share[3].type,
  cco: J(EQ.choose[3]), ccoE: ev(EQ.choose[3]), ccoT: EQ.choose[3].type,
  c10: mat(EQ.choose[1].J.map((r) => r.map((x) => Math.round(x * 1e6) / 1e6)), 0), c10T: EQ.choose[1].type, s00T: EQ.share[0].type,
};
export const SCO_EIG = L.eig2(EQ.share[3].J); export const CCO_EIG = L.eig2(EQ.choose[3].J);
// the centre that is not one
export const POLAR = { in: fmt(Ph.polarRadius(-1, 1, 1), 3), out: fmt(Ph.polarRadius(1, 0.5, 1), 3), blow: fmt(1 / (2 * 1 * 0.25), 0) }; // 0.577 0.707 2
export const POLAR_RUNS = [R.run(Ph.polarField(-1), [1, 0], { dt: 0.01, T: 6 }), R.run(Ph.polarField(1), [0.5, 0], { dt: 0.01, T: 1.6 })];
export const POLAR_RK = POLAR_RUNS.map((r, i) => fmt(Math.hypot(...R.pointAt(r, 1)), 3));
export const LINERR = [0.01, 0.05, 0.1, 0.2, 0.4].map((d) => ({ d, e: R.linearError(A_SHARE, d) }));
export const LINERR_S = LINERR.map((x) => fmt(x.e, x.d === 0.4 ? 2 : 3)); // 0.009 0.043 0.082 0.151 0.26

// ---- the hold: share or choose -------------------------------------------------------------------------------------------
const HOLD_CACHE = new Map();
/** Two starts mirrored across the diagonal, (0.25 + g, 0.25 − g) and (0.25 − g, 0.25 + g), run under competition(a). */
export function contest(a, g) {
  const key = `${a.toFixed(2)}|${g.toFixed(2)}`; const hit = HOLD_CACHE.get(key); if (hit) return hit;
  const eq = Ph.equilibria(a); const runs = [[0.25 + g, 0.25 - g], [0.25 - g, 0.25 + g]].map((s) => R.run(Ph.competition(a), s, { dt: 0.1, T: 80 }));
  const out = Object.freeze({ a, g, eq, runs, line: eq.line, type: eq.line ? 'a line of rest points' : eq[3].type, ends: runs.map((r) => r.pts.at(-1)) });
  if (HOLD_CACHE.size > 64) HOLD_CACHE.delete(HOLD_CACHE.keys().next().value);
  HOLD_CACHE.set(key, out); return out;
}

// ---- dive 1: the fire and its ash --------------------------------------------------------------------------------------------
export const GM = Object.freeze({ Ax: 1, Ay: 2 });
const GS = gmSteady(GM); const GJ = gmJacobian(GM); const GE = L.eig2(GJ.J);
export const GMV = {
  x: fmt(GS.x, 0), y: fmt(GS.y, 0), J: mat(GJ.J), tr: fmt(GJ.trace, 0), det: fmt(GJ.det, 0), re: fmt(GE.re, 1), im: fmt(GE.im, 4),
  disc: fmt(GJ.trace ** 2 - 4 * GJ.det, 0), type: L.classify2(GJ.J), dy: fmt(gmCriticalDy({ ...GM, Dx: 1 }), 2), period: fmt((2 * Math.PI) / GE.im, 2), shrink: fmt(Math.exp(GE.re), 3),
  four: fmt(4 * GJ.det, 0), sq: fmt(GJ.trace ** 2, 0),
};
export const GM_RUN = R.run(R.gmField(GM), [2.2, 2], { dt: 0.01, T: 12 });
export const GM_PASS = [2.5, 5, 7.5].map((t) => ({ t, p: pt(R.pointAt(GM_RUN, t), 3) })); // (1.939, 1.981) (2.020, 2.014) (1.994, 1.994)
export const GM_CHECK = { f22: vec(R.gmField(GM)([GS.x, GS.y]), 0), jnum: mat(L.jacobian(R.gmField(GM), [GS.x, GS.y]).map((r) => r.map((x) => Math.round(x * 1e6) / 1e6)), 0) };

// ---- dive 2: the gated dipole as a slow plane --------------------------------------------------------------------------------
export const DIP = Object.freeze({ I: 0.5, J: 1, A: 1, B: 1 });
const DS = dipSteady(DIP);
export const DIPV = {
  zOn: fmt(DS.y1, 1), zOff: fmt(DS.y2, 3), on: fmt(DS.on, 3), T1: fmt(DS.T1, 1), T2: fmt(DS.T2, 3), reb: fmt(DS.rebound, 3), rate: fmt(DS.decayRate, 1),
  Ion: fmt(DIP.I * DS.y1, 1), Ioff: fmt(DIP.I * DS.y2, 3), series: [0, 0.5, 1, 2].map((t) => fmt(offsetRebound(t, DIP), 3)), ratio: fmt(DS.ratio, 1),
};
/** The dipole's time course: J on until t = 4, then off; RK4 on both gates (dipole.js simulate). */
export const DIP_OFF = 4;
export const DIP_SIM = dipSim({ I: [[0, DIP.I]], J: [[0, DIP.J], [DIP_OFF, 0]] }, { A: DIP.A, B: DIP.B, dt: 0.01, T: 8 });
const after = Array.from(DIP_SIM.t).map((t, k) => [t, DIP_SIM.off[k]]).filter(([t, v]) => t > DIP_OFF + 0.005 && t <= DIP_OFF + 2 && v > 0);
export const DIP_RATE = R.decayRate(after.map(([t]) => t - DIP_OFF), after.map(([, v]) => v));
export const DIPM = { rate: fmt(DIP_RATE, 3) };
/** Sampled gates (y1 ON, y2 OFF) and outputs at local time u (0 … 8) of the time course. */
export function dipAt(u) {
  const k = Math.min(DIP_SIM.t.length - 1, Math.max(0, Math.round(u / DIP_SIM.dt)));
  return { y1: DIP_SIM.y1[k], y2: DIP_SIM.y2[k], on: DIP_SIM.on[k], off: DIP_SIM.off[k], J: DIP_SIM.J[k] };
}
// reductions: the uniform and zero-sum modes of rf07's on-centre off-surround matrix, a = 1, b = 0.5, n = 3
export const MODE = { uni: fmt(1 - 2 * 0.5, 0), pat: fmt(1 + 0.5, 1) };

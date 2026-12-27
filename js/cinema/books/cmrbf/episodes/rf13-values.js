/**
 * Station rf13 (book cmrbf): every number its films show, computed from js/core/cmrbf/competition.js, rf13-film.js and the
 * cmrb cores shunting.js and signal.js, then rounded half up for the screen. Nothing is typed by hand except the parameters (the
 * plan's, section 4 rf13, or ours, labelled "our example" on screen). The runs the scenes draw are computed once, at load, and
 * only read by time in the sets; the hold's runs are computed when the dial first stops at a value, and kept.
 */
import { noiseSaturation, tie, nudge, zeroProfit } from '../../../../core/cmrbf/competition.js';
import * as F from '../../../../core/cmrbf/rf13-film.js';
import { recurrent, recurrentAt, relativeDrift, survivorLevel, sigmoid, power, SIGNALS, abcMarket, mayLeonard } from '../../../../core/cmrb/signal.js';
import { equilibrium, hyperpolarizing } from '../../../../core/cmrb/shunting.js';
import { fmt } from './rf07-values.js';

export { F, fmt, recurrentAt };
const vec = (v, d) => `(${v.map((x) => fmt(x, d)).join(', ')})`;
const U = { A: 1, B: 1 };

// ---- brim: one bounded cell, and the additive surround --------------------------------------------------------------------
const one = noiseSaturation([1, 10, 100], U); const two = noiseSaturation([2, 20, 200], U);
export const ONE = Object.freeze({
  a: one.uncoupled.map((v) => fmt(v, 3)), b: two.uncoupled.map((v) => fmt(v, 3)), av: one.uncoupled.slice(), bv: two.uncoupled.slice(),
  ratio: two.uncoupled.map((v, i) => fmt(v / one.uncoupled[i], 3)),
}); // 0.500 0.909 0.990 | 0.667 0.952 0.995 | 1.333 1.048 1.005
const add1 = noiseSaturation([1, 2, 1], U).additive; const add10 = noiseSaturation([10, 20, 10], U).additive;
export const ADD = Object.freeze({ s: vec(add1, 0), t: vec(add10, 0), v: add1.slice(), v10: add10.slice() }); // (−2, 0, −2) (−20, 0, −20)

// ---- tricks: logarithms ----------------------------------------------------------------------------------------------------
export const LOG = Object.freeze({ a: [1, 2, 1].map((v) => fmt(Math.log10(v), 3)), b: [10, 20, 10].map((v) => fmt(Math.log10(v), 3)), av: [1, 2, 1].map(Math.log10), bv: [10, 20, 10].map(Math.log10) }); // 0.000 0.301 | 1.000 1.301

// ---- tray and budget: the feedforward network ------------------------------------------------------------------------------
const e1 = equilibrium([1, 2, 1], U); const e10 = equilibrium([10, 20, 10], U); const e100 = equilibrium([100, 200, 100], U);
const raised = equilibrium([3, 2, 1], U);
const b1 = F.bandTime([1, 2, 1], U);
export const FF = Object.freeze({
  s: vec(e1.x, 2), t: vec(e10.x, 4), tot1: fmt(e1.total, 2), tot1b: fmt(e1.total, 4), tot10: fmt(e10.total, 4), tot100: fmt(e100.total, 4),
  rate1: fmt(e1.rate, 0), rate10: fmt(e10.rate, 0), pred: fmt(b1.predicted, 3), meas: fmt(b1.measured, 3),
  raised: vec(raised.x, 3), x1: e1.x.slice(), x10: e10.x.slice(), xr: raised.x.slice(), theta: e1.theta.map((v) => fmt(v, 2)),
}); // (0.20, 0.40, 0.20) 0.80 (0.2439, 0.4878, 0.2439) 0.9756 0.9975 5 41 0.921 0.922 (0.429, 0.286, 0.143)

// ---- floor: the lower bound −C ----------------------------------------------------------------------------------------------
const lowU = hyperpolarizing([5, 5, 5], { A: 1, B: 2, C: 1 }); const lowP = hyperpolarizing([1, 2, 1], { A: 1, B: 2, C: 1 });
const lowB = hyperpolarizing([5, 5, 5], { A: 1, B: 1, C: 1 });
export const LOW = Object.freeze({ u: vec(lowU.x, 0), p: vec(lowP.x, 1), b: fmt(lowB.x[0], 4), uv: lowU.x.slice(), pv: lowP.x.slice(), bv: lowB.x.slice(), level: fmt(lowP.level, 3) }); // (0, 0, 0) (−0.2, 0.4, −0.2) −0.3125
const mach = F.machEdge();
export const MACH = Object.freeze({ dim: fmt(mach.farDim, 3), dip: fmt(mach.dip, 3), peak: fmt(mach.peak, 3), bright: fmt(mach.farBright, 3), x: mach.x.slice() }); // 0.005 −0.165 0.116 0.006

// ---- valves and shapes: the recurrent network ------------------------------------------------------------------------------
export const P = Object.freeze({ A: 0.1, B: 1, dt: 0.05, T: 400 });
export const X0 = Object.freeze([0.30, 0.25, 0.20, 0.05, 0.02]);
export const DRIFT = Object.freeze(relativeDrift([0.3, 0.2], (w) => w, 1).map((v) => fmt(v, 3))); // 0.024 −0.024
export const RUN = Object.freeze({ lin: recurrent(X0, SIGNALS.linear, P), slow: recurrent(X0, SIGNALS.slower, P), fast: recurrent(X0, SIGNALS.faster, P) });
export const REC = Object.freeze({
  lin: vec(RUN.lin.x, 3), linTot: fmt(RUN.lin.total, 3), slow: fmt(RUN.slow.x[0], 3), fast: fmt(RUN.fast.x[0], 3), ba: fmt(P.B - P.A, 3),
}); // (0.329, 0.274, 0.220, 0.055, 0.022) 0.900 0.191 0.887
const tail = F.loserTail(X0, SIGNALS.faster, P);
const sup = (n) => String(n).split('').map((c) => '⁰¹²³⁴⁵⁶⁷⁸⁹'['0123456789'.indexOf(c)] ?? (c === '-' ? '⁻' : c)).join('');
export const powTen = (v) => (v > 0 ? `10${sup(Math.floor(Math.log10(v)))}` : '0');
export const TAIL = Object.freeze({ exp: `10${sup(Math.floor(Math.log10(tail.largest)))}`, rate: fmt(tail.rate, 3), expN: Math.floor(Math.log10(tail.largest)) }); // 10⁻¹⁵² 0.887

// ---- threshold and drain: the sigmoid -----------------------------------------------------------------------------------------
export const SIG = Object.freeze({
  g: [0.1, 0.2, 0.3].map((w) => fmt(F.gOf(0.2, w), 2)), // 2.00 2.50 2.31
  k2: recurrent(X0, sigmoid(0.2), P), k5: recurrent(X0, sigmoid(0.5), P),
});
const s3 = survivorLevel(3, { A: 0.1, B: 1, K: 0.2 }); const s1 = survivorLevel(1, { A: 0.1, B: 1, K: 0.5 });
const k53 = F.equalStability(3, 0.5, P);
export const SIGV = Object.freeze({
  three: fmt(SIG.k2.x[0], 3), three4: fmt(s3.stored, 4), one: fmt(SIG.k5.x[0], 3), one4: fmt(s1.stored, 4),
  k53: fmt(k53.level, 4), k53t: fmt(k53.threshold, 4), k53e: `+${fmt(k53.top, 2)}`,
}); // 0.319 0.3185 0.883 0.8834 0.2953 0.0273 +0.42
export const SWEEP_K = Object.freeze([0.05, 0.1, 0.2, 0.3, 0.5]);
export const SWEEP = Object.freeze(SWEEP_K.map((K) => F.survivors(X0, K, P).count)); // 5 4 3 2 1
const q = [1, 2, 3, 4].map((m) => survivorLevel(m, { A: 0.1, B: 1, K: 0.2 }));
export const QUENCH = Object.freeze({
  t1: fmt(q[0].threshold, 4), stored: q.map((l) => fmt(l.stored, 3)), th: q.map((l) => fmt(l.threshold, 5)), sv: q.map((l) => l.stored), tv: q.map((l) => l.threshold),
  rough: [1, 2, 3, 4].map((m) => fmt(1 / (0.1 + m), 3)),
}); // 0.0040 | 0.905 0.472 0.319 0.240 | 0.00402 … 0.00407
/** Equal storage that unequal pushes destroy (m cells, sigmoid K), by the Jacobian's sign; the plan's section 7d list. */
export const UNSTABLE = Object.freeze([1, 2, 3, 4].flatMap((m) => [0.1, 0.2, 0.3, 0.5, 1.0].filter((K) => { const e = F.equalStability(m, K, P); return e && e.top > 0; }).map((K) => `(${m}, ${K})`)));

// ---- tie ----------------------------------------------------------------------------------------------------------------------
const tie2 = tie([0.2, 0.2], power(2), P); const nud = nudge([0.2, 0.2], 0.0001, power(2), P);
export const TIE = Object.freeze({ level: fmt(tie2.level, 4), nudged: vec(nud.x, 3), run: recurrent([0.2, 0.2], power(2), P), nrun: recurrent(nud.start, power(2), P) }); // 0.3618 (0.000, 0.887)

// ---- the hold: the sigmoid's K on the five cells -------------------------------------------------------------------------------
const holdCache = new Map();
/** The run at the dialled K (computed when first asked, kept). */
export function holdAt(K) {
  const key = Math.round(K * 100) / 100; if (holdCache.has(key)) return holdCache.get(key);
  const s = F.survivors(X0, key, P); const kept = s.x.filter((v) => v > 1e-3); const lv = kept.length ? survivorLevel(kept.length, { A: 0.1, B: 1, K: key }) : null;
  const out = Object.freeze({ K: key, x: s.x.slice(), count: s.count, level: kept.length ? kept[0] : 0, threshold: lv ? lv.threshold : null });
  holdCache.set(key, out); return out;
}

// ---- the dive: the market, the bonfires, graded competition ---------------------------------------------------------------------
export const MKT = Object.freeze({ base: [1, 1.5, 3], slope: 0.5, demand: 4 });
const zp = zeroProfit(MKT);
export const MARKET = Object.freeze({ run: abcMarket({ dt: 0.01, T: 200 }), x: vec(zp.x, 1), price: fmt(zp.price, 1), lose: fmt(zp.price - MKT.base[2], 1), xv: zp.x.slice(), pv: zp.price,
  check: [0, 1].map((i) => `${fmt(MKT.base[i], 1)} + ${fmt(MKT.slope * zp.x[i], 1)}`) }); // (1.6, 0.6, 0.0) 1.8 −1.2
export const ML = Object.freeze(mayLeonard({ dt: 0.01, T: 300 }));
export const MLV = Object.freeze({ peaks: ML.peaks.slice(0, 4).map((t) => fmt(t, 1)) }); // 3.8 53.9 120.5 250.8
const k005 = F.survivors(X0, 0.05, P);
export const GRADED = Object.freeze({ level05: fmt(k005.x[0], 3), lin: RUN.lin.x.slice() }); // 0.196
const attn = recurrent([0.30, 0.31, 0.20, 0.05, 0.02], sigmoid(0.5), P);
export const ATTN = Object.freeze({ run: attn, winner: attn.x.indexOf(Math.max(...attn.x)), level: fmt(Math.max(...attn.x), 3) }); // 1 0.883
export { recurrent, sigmoid, power, SIGNALS };

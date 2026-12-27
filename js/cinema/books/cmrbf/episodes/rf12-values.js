/**
 * Station rf12 (book cmrbf): every number its main film shows, computed from js/core/cmrbf/diffusion.js, rf12-film.js and the
 * cmrb cores filling.js and morph.js, then rounded half up for the screen. Nothing is typed by hand except the parameters (the
 * plan's, section 4 rf12, or ours, labelled "our example" on screen). Runs the scenes draw are computed once, at load, and only
 * read by time in the sets; the hold's runs are computed when the dial first stops at a value, and kept.
 */
import { walkDistribution, gaussWidth, eulerAmplification } from '../../../../core/cmrbf/diffusion.js';
import * as F from '../../../../core/cmrbf/rf12-film.js';
import { line20, compartmentMean, diffuse } from '../../../../core/cmrb/filling.js';
import { gmCriticalDy } from '../../../../core/cmrb/morph.js';
import { fmt } from './rf07-values.js';

export { F, fmt };

// ---- salt: the walk ------------------------------------------------------------------------------------------------------
const W10 = walkDistribution(10);
const cAt = (x) => W10.counts[W10.positions.indexOf(x)];
export const WALK = Object.freeze({
  total: String(W10.total), c0: String(cAt(0)), c2: String(cAt(2)), c10: String(cAt(10)),
  p0: fmt(cAt(0) / W10.total, 4), p2: fmt(cAt(2) / W10.total, 4), p10: fmt(cAt(10) / W10.total, 6),
  varr: fmt(W10.variance, 0), rms: fmt(Math.sqrt(W10.variance), 3), counts: W10.counts.slice(), positions: W10.positions.slice(),
}); // 1024 252 210 1 0.2461 0.2051 0.000977 10 3.162
/** Exhaustively, every n = 1..10: the mean of S² over all 2ⁿ paths (enumerated, not from the formula). */
export const EXH = Object.freeze((() => { let paths = 0; const ms = []; for (let n = 1; n <= 10; n += 1) { let sq = 0; for (let m = 0; m < 2 ** n; m += 1) { let x = 0; for (let b = 0; b < n; b += 1) x += (m >> b) & 1 ? 1 : -1; sq += x * x; } paths += 2 ** n; ms.push(sq / 2 ** n); } return { paths: String(paths), means: ms }; })()); // 2046, [1..10]
const BW = F.biasedWalk(10, 0.6);
export const BIAS = Object.freeze({ mean: fmt(BW.mean, 1), varr: fmt(BW.variance, 1), probs: BW.probs.slice() }); // 2.0 9.6
export const ROWS = F.spreadRows(10);
export const ROW4 = ROWS[4].filter((v) => v > 0).map((v) => fmt(v * 16, 0)).join(', '); // 1, 4, 6, 4, 1
/** The falling salt: 240 seeded grains through ten rows, and one grain marked in ink. */
export const GRAINS = F.saltGrains(240, 10, 1201);
export const MARKED = F.saltGrains(1, 10, 1212)[0];

// ---- ink: the diffusion equation ----------------------------------------------------------------------------------------
export const WIDTH = Object.freeze([1, 4, 16].map((t) => fmt(gaussWidth(1, t), 3))); // 1.414 2.828 5.657

// ---- cups: the discrete equation -----------------------------------------------------------------------------------------
export const CUP0 = Object.freeze([2.1, 0, 0, 0, 0, 0, 0]);
export const CUP_DT = 0.05;
export const CUPS = F.cupsRun(CUP0.slice(), 1, 40, { dt: 0.005, every: 10 });
export const CUPV = Object.freeze({ total: fmt(CUPS[0].total, 3), end: fmt(CUPS.at(-1).total, 3), mean: fmt(CUPS.at(-1).u.reduce((a, b) => a + b, 0) / 7, 3), last: CUPS.at(-1).u.map((v) => fmt(v, 3)) }); // 2.100 2.100 0.300
export const SRC_X = Object.freeze([0.3, 0, 0, 0, 0, 0, 0]); export const LEAK = 0.1;
export const SRC = F.cupsRun(Array(7).fill(0), 1, 120, { dt: 0.005, every: 40, X: SRC_X.slice(), A: LEAK });
export const SRCV = Object.freeze({ goal: fmt(SRC_X.reduce((a, b) => a + b, 0) / LEAK, 3), end: fmt(SRC.at(-1).total, 3) }); // 3.000 3.000

// ---- step: Euler's limit ---------------------------------------------------------------------------------------------------
export const AMP = Object.freeze([0.25, 0.5, 0.6].map((r) => fmt(eulerAmplification(r), 2))); // 0.00 −1.00 −1.40
const R04 = F.eulerRipple(20, 0.4, 20); const R06 = F.eulerRipple(20, 0.6, 20);
export const RIPPLE = Object.freeze({ lo: fmt(R04.sizes[20], 3), hi: fmt(R06.sizes[20], 1), limit: fmt(F.eulerLimit(20), 4), implicit: fmt(F.implicitFactor(0.6), 3), weight: fmt(1 - 2 * 0.6, 1) }); // 0.001 8.1 0.5031 0.294 −0.2
/** Seven cups under Euler with an alternating start, r = 0.25, 0.5 and 0.6 (the levels after each step). */
export const SLOSH = Object.freeze([0.25, 0.5, 0.6].map((r) => F.eulerRipple(7, r, 12).states.map((u) => u.map((v) => v * 30))));

// ---- wax: filling-in ------------------------------------------------------------------------------------------------------
const WL = line20('walled'); const OP = line20('open'); const LK = line20('leaky');
export const LINES = Object.freeze({ walled: Array.from(WL.S), open: Array.from(OP.S), leaky: Array.from(LK.S) });
export const FILL = Object.freeze({
  pred: fmt(compartmentMean(WL.X.slice(0, 10), 0.01), 3), predOut: fmt(compartmentMean(WL.X.slice(10), 0.01), 3),
  inMean: fmt(WL.inside.mean, 3), inMin: fmt(WL.inside.min, 2), inMax: fmt(WL.inside.max, 2), outMean: fmt(WL.outside.mean, 3),
  open0: fmt(OP.S[0], 2), open9: fmt(OP.S[9], 2), openIn: fmt(OP.inside.mean, 3), openOut: fmt(OP.outside.mean, 3),
  leakIn: fmt(LK.inside.mean, 2), reach: fmt(Math.sqrt(1 / 0.01), 0), global: fmt(OP.globalMean, 1),
}); // 20.000 −5.000 20.000 19.22 21.17 −5.000 12.26 7.95 9.544 5.456 17.25 10 7.5

// ---- the hold: Space the fires -------------------------------------------------------------------------------------------
export const CRIT = Object.freeze({ dy: fmt(gmCriticalDy({ Ax: 1, Ay: 2, Dx: 1 }), 2), dy4: fmt(gmCriticalDy({ Ax: 1, Ay: 2, Dx: 1 }), 4) }); // 11.66 11.6569
const HOLDS = new Map();
/** The hold's run at Dy (rounded to the dial's whole numbers), computed once and kept. */
export function holdAt(Dy) { const k = Math.round(Dy); if (!HOLDS.has(k)) HOLDS.set(k, F.gmHold(k)); return HOLDS.get(k); }
/** The ripple's size after each of 20 Euler steps on 20 closed-end cells, r = 0.4 and 0.6. */
export const RIP_LO = Object.freeze(F.eulerRipple(20, 0.4, 20).sizes); export const RIP_HI = Object.freeze(F.eulerRipple(20, 0.6, 20).sizes);
/** Filling-in in time (RK4, step 0.1): from rest with the wall; from the walled state with the wax scraped away; from the open state
 * with thin wax. Each run keeps a sample every 8 time units up to 800. */
const fillRun = (S0, P, X) => { const out = [Array.from(S0)]; diffuse(Float64Array.from(S0), P, X, 0.01, { dt: 0.1, steps: 8000, onStep: (S, k) => { if ((k + 1) % 80 === 0) out.push(Array.from(S)); } }); return out; };
export const FILL_DT = 8;
export const WALL_RUN = fillRun(new Array(20).fill(0), WL.P, WL.X);
export const OPEN_RUN = fillRun(WL.S, OP.P, OP.X);
export const LEAK_RUN = fillRun(OP.S, LK.P, LK.X);
/** A run read at time t (clamped), linear between samples. */
export const fillAt = (run, t) => { const s = Math.min(run.length - 1, Math.max(0, t / FILL_DT)); const k = Math.min(run.length - 2, Math.floor(s)); const u = s - k; return run[k].map((v, i) => v + (run[k + 1][i] - v) * u); };

/**
 * Station rf21 (CMRB foundations, book cmrbf, "Learning rules and why they converge"): the computations its films need beyond
 * js/core/cmrbf/learning.js, linalg.js and the read-only cmrb learn.js and art.js. Pure: no DOM, no clock, no Math.random (a seeded
 * generator where noise is wanted).
 *
 *   seeded(seed)                 Mulberry32, a small reproducible generator in [0, 1)
 *   softBound(eta, t)            dz/dt = eta (1 − z) from 0: 1 − e^(−eta t) (a soft ceiling, our model)
 *   decayOn(t), decayOff(z0, t)  passive decay dz/dt = −z + xy with xy = 1 from 0: 1 − e^(−t); with xy = 0: z0 e^(−t)
 *   recency(f, s)                the weight e^(−f s) an input s time units old keeps in a constant-gate instar
 *   scores(w, inputs)            cosines of each input with the learned weight vector (Cauchy-Schwarz: 1 only along w)
 *   matchAnd(I, w)               ART1's fast-learning target I AND w for binary strings ('11010', '10111' → '10010')
 *   outstarRun(theta, o)         RK4 of dz_i/dt = M f(t)(c(t) θ_i − z_i) with a fluctuating intensity c and gate f; ratios z_i/Σz
 *   sampleSequence(A, B, o)      an outstar sampling pattern A for a while, then B: the ratios it ends with
 *   averageNoise(o)              a seeded experiment: root-mean-square error of three learning rates on noisy samples
 *   instarRun(S, z0, gate, o)    RK4 of dz/dt = M f(t)(S − z) with V = Σ(S − z)²/2 at each step (and the claimed dV/dt)
 *   ojaRates(C)                  the linearised rates of Oja's averaged rule at each unit eigenvector of a symmetric C
 *   randomSPD(rng, n)            a random symmetric positive definite matrix
 *   stdp(dt, o), rateRule(o)     a pair-based timing window (our model) and a rate rule that sees only spike counts
 *   calciumRule(pre, post, o)    our toy calcium rule: NMDA admits calcium only when both are active; its level picks the sign
 *   teach(state, o)              the hold: two tablets, stamps in turn, a candle rule and a rate; distances at the end
 *   twoTasks(seed, o)            the delta rule on task A then task B with shared weights: A's error before and after
 */
import { rk4 } from './ode.js';
import { dot, norm, normalize, symEigen } from './linalg.js';
import { instar } from '../cmrb/learn.js';

function positive(name, v) { if (!(Number.isFinite(v) && v > 0)) throw new RangeError(`${name} must be a positive number, got ${v}`); }

/** Mulberry32. @param {number} seed @returns {() => number} */
export function seeded(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
/** A standard normal draw from two uniforms (Box-Muller). */
const gauss = (rng) => Math.sqrt(-2 * Math.log(1 - rng())) * Math.cos(2 * Math.PI * rng());

/** Soft ceiling: dz/dt = eta (1 − z), z(0) = 0. */
export function softBound(eta, t) { positive('eta', eta); return 1 - Math.exp(-eta * t); }
/** Passive decay with xy = 1 from 0. */
export const decayOn = (t) => 1 - Math.exp(-t);
/** Passive decay with xy = 0 from z0. */
export const decayOff = (z0, t) => z0 * Math.exp(-t);
/** Weight of an input s units old under a constant gate f. */
export const recency = (f, s) => Math.exp(-f * s);

/** Cosine of each input with w. @param {number[]} w @param {number[][]} inputs @returns {number[]} */
export function scores(w, inputs) { const u = normalize(w); return inputs.map((x) => dot(u, normalize(x))); }

/** I AND w for binary strings of one length. */
export function matchAnd(I, w) {
  if (typeof I !== 'string' || typeof w !== 'string' || I.length !== w.length || !/^[01]+$/.test(I + w)) throw new RangeError('two binary strings of one length');
  return [...I].map((c, i) => (c === '1' && w[i] === '1' ? '1' : '0')).join('');
}

/** The fluctuating intensity and gate of the outstar theorem (ours): c(t) = 1 + 0.8 sin 1.7t, f(t) = 0.6 + 0.5 cos 0.9t. */
export const flickerC = (t) => 1 + 0.8 * Math.sin(1.7 * t);
export const flickerF = (t) => 0.6 + 0.5 * Math.cos(0.9 * t);
/**
 * RK4 of the outstar dz_i/dt = M f(t)(c(t) θ_i − z_i).
 * @param {number[]} theta @param {{ M?: number, T?: number, dt?: number, z0?: number[], c?: Function, f?: Function }} [o]
 * @returns {{ z: number[], ratios: number[], run: Array<{ t: number, x: number[] }> }}
 */
export function outstarRun(theta, { M = 0.5, T = 7, dt = 0.001, z0, c = flickerC, f = flickerF } = {}) {
  const start = z0 ?? theta.map(() => 0);
  const run = rk4((t, z) => z.map((zi, i) => M * f(t) * (c(t) * theta[i] - zi)), start, { dt, T });
  const z = run.at(-1).x; const s = z.reduce((a, b) => a + b, 0);
  return { z, ratios: z.map((v) => v / s), run };
}

/** Outstar with gate 1 sampling A for tA, then B for tB, from zero (exact). */
export function sampleSequence(A, B, { M = 1, tA = 2, tB = 2 } = {}) {
  const z = instar(instar(A.map(() => 0), A, M, tA), B, M, tB);
  const s = z.reduce((a, b) => a + b, 0);
  return { z, ratios: z.map((v) => v / s) };
}

/**
 * Root-mean-square error at the end of `runs` runs of n noisy samples (mean m, sd 1) for the rates 1/k, a constant 0.25 and
 * 1/k², each from z = 0 (seeded).
 */
export function averageNoise({ runs = 400, n = 2000, m = 4, rate = 0.25, seed = 21 } = {}) {
  const rng = seeded(seed); const sq = [0, 0, 0];
  for (let r = 0; r < runs; r += 1) {
    const z = [0, 0, 0];
    for (let k = 1; k <= n; k += 1) {
      const x = m + gauss(rng);
      z[0] += (x - z[0]) / k; z[1] += rate * (x - z[1]); z[2] += (x - z[2]) / (k * k);
    }
    z.forEach((v, i) => { sq[i] += (v - m) ** 2; });
  }
  const rms = sq.map((s) => Math.sqrt(s / runs));
  return { mean: rms[0], constant: rms[1], fast: rms[2], theoryMean: 1 / Math.sqrt(n), theoryConstant: Math.sqrt(rate / (2 - rate)) };
}

/**
 * RK4 of the instar dz_i/dt = M f(t)(S_i(t) − z_i), V = Σ(S − z)²/2 and the claimed rate −M f Σ(S − z)² at every step.
 * @returns {Array<{ t: number, z: number[], V: number, claim: number }>}
 */
export function instarRun(S, z0, gate, { M = 1, dt = 0.01, T = 6, sign = 1 } = {}) {
  const tg = typeof S === 'function' ? S : () => S; const f = typeof gate === 'function' ? gate : () => gate;
  return rk4((t, z) => { const s = tg(t); return z.map((zi, i) => sign * M * f(t) * (s[i] - zi)); }, z0, { dt, T }).map(({ t, x }) => {
    const s = tg(t); let V = 0; let q = 0;
    x.forEach((zi, i) => { V += (s[i] - zi) ** 2 / 2; q += (s[i] - zi) ** 2; });
    return { t, z: x, V, claim: -M * f(t) * q };
  });
}

/** Linearised rates of dw/dt = Cw − (wᵀCw)w at each unit eigenvector e_k: λ_j − λ_k across, −2λ_k along. */
export function ojaRates(C) {
  const { values, vectors } = symEigen(C);
  return values.map((lk, k) => ({ value: lk, vector: vectors[k], across: values.filter((_, j) => j !== k).map((lj) => lj - lk), along: -2 * lk }));
}

/** A random symmetric positive definite n × n matrix (A Aᵀ + 0.1 I). */
export function randomSPD(rng, n) {
  const A = Array.from({ length: n }, () => Array.from({ length: n }, () => 2 * rng() - 1));
  return A.map((r, i) => A.map((s, j) => dot(r, s) + (i === j ? 0.1 : 0)));
}

/** Pair-based timing window (our model): Δt = t_post − t_pre in ms; potentiation for Δt > 0, depression for Δt < 0. */
export function stdp(dtMs, { Ap = 1, Am = 0.5, tp = 15, tm = 30 } = {}) {
  if (dtMs > 0) return Ap * Math.exp(-dtMs / tp);
  if (dtMs < 0) return -Am * Math.exp(dtMs / tm);
  return 0;
}
/** Sum of the window over every pre/post pair of two spike trains (times in ms). */
export const stdpTrains = (pre, post, o) => pre.reduce((s, a) => s + post.reduce((u, b) => u + stdp(b - a, o), 0), 0);
/** A rate rule's change for two trains over a window: η × (pre count / T) × (post count / T); it cannot see order. */
export const rateRule = (pre, post, { T = 1000, eta = 1 } = {}) => eta * (pre.length / T) * (post.length / T);

/**
 * Our toy calcium rule: calcium = a·pre + b·pre·post (the NMDA term needs both); the change is 0 below θd, depression between
 * θd and θp, potentiation above θp (the sign by the calcium level, as BCM-like rules have it).
 */
export function calciumRule(pre, post, { a = 0.3, b = 1, thD = 0.35, thP = 0.7 } = {}) {
  const ca = a * pre + b * pre * post;
  return { ca, sign: ca >= thP ? 1 : ca >= thD ? -1 : 0 };
}

export const STAMP_A = Object.freeze([0.6, 0.3, 0.1]); export const STAMP_B = Object.freeze([0.1, 0.3, 0.6]);
export const TEACH_START = Object.freeze([1 / 3, 1 / 3, 1 / 3]);
/**
 * The hold "Teach a prototype": stamp A presses for one unit, then stamp B, `cycles` times. Candle one (under tablet one) burns
 * by `rule`: 0 never, 1 while stamp A presses, 2 while stamp B presses, 3 under both. Candle two (tablet two, which already holds
 * B) burns whenever a stamp presses and candle one is out (one category wins each press). Instar law with rate M; exact.
 * @returns {{ one: number[], two: number[], d1: number, moved: number, path: Array<{ t: number, one: number[], two: number[] }> }}
 */
export function teach({ rule = 1, M = 1 } = {}, { cycles = 6 } = {}) {
  let one = TEACH_START.slice(); let two = STAMP_B.slice(); const path = [{ t: 0, one, two }];
  const lit = (k) => rule === 3 || (rule === 1 && k === 0) || (rule === 2 && k === 1);
  for (let c = 0; c < cycles; c += 1) for (const [k, S] of [[0, STAMP_A], [1, STAMP_B]]) {
    if (lit(k)) one = instar(one, S, M, 1); else two = instar(two, S, M, 1);
    path.push({ t: 2 * c + k + 1, one, two });
  }
  const dist = (a, b) => Math.hypot(...a.map((x, i) => x - b[i]));
  return { one, two, d1: dist(one, STAMP_A), moved: dist(two, STAMP_B), path };
}
/** Tablets at model time t of a teaching run (between its steps the law's exact creep). */
export function teachAt(state, t, o) {
  const r = teach(state, o); const k = Math.max(0, Math.min(r.path.length - 2, Math.floor(t))); const u = Math.max(0, Math.min(1, t - k));
  const a = r.path[k]; const stamp = k % 2 === 0 ? STAMP_A : STAMP_B;
  const rule = state.rule ?? 1; const lit1 = rule === 3 || (rule === 1 && k % 2 === 0) || (rule === 2 && k % 2 === 1);
  return { one: lit1 ? instar(a.one, stamp, state.M ?? 1, u) : a.one, two: lit1 ? a.two : instar(a.two, stamp, state.M ?? 1, u), stamp: k % 2, lit1, r };
}

/**
 * Two linear tasks with shared weights (dimension d): targets t = w_A·x for task A, w_B·x for task B, inputs seeded. The delta
 * rule trains A, then B alone. Returns A's mean squared error after A and after B, and B's after B.
 */
export function twoTasks(seed, { d = 4, n = 20, rate = 0.05, epochs = 300 } = {}) {
  const rng = seeded(seed); const rv = () => Array.from({ length: d }, () => 2 * rng() - 1);
  const wA = rv(); const wB = rv(); const XA = Array.from({ length: n }, rv); const XB = Array.from({ length: n }, rv);
  const train = (w, X, wt) => { let v = w.slice(); for (let e = 0; e < epochs; e += 1) for (const x of X) { const err = dot(wt, x) - dot(v, x); v = v.map((vi, i) => vi + rate * err * x[i]); } return v; };
  const mse = (w, X, wt) => X.reduce((s, x) => s + (dot(wt, x) - dot(w, x)) ** 2, 0) / X.length;
  const w1 = train(rv().map(() => 0), XA, wA); const w2 = train(w1, XB, wB);
  return { afterA: mse(w1, XA, wA), afterB: mse(w2, XA, wA), bAfterB: mse(w2, XB, wB), gap: norm(wA.map((x, i) => x - wB[i])) };
}

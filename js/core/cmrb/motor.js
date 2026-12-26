/**
 * Reaching and speaking of Conscious Mind, Resonant Brain (book `cmrb`): Chapter 12, sections C to I (Figures 12.2-12.16).
 * Equations as corrected in docs/rebuild/cmrb-study/phase3/ch12.md.
 *
 *   VITE (Fig 12.2)        D_i = T_i - P_i (difference vector: target minus present position, from outflow)
 *   full model [ext: Bullock and Grossberg 1988; the book plots V but prints no equation]
 *                          dV_i/dt = alpha(-V_i + T_i - P_i),   dP_i/dt = G(t) [V_i]+
 *   instantaneous limit    dP_i/dt = G(t)[T_i - P_i]+   (PDF 435 prints [D]+ and G[D]+)
 *   synchrony, step by step: x_i = T_i - P_i; dx_i/dt = -G x_i; d(ln x_i)/dt = -G (same for every i);
 *                          x_i(t) = x_i(0) exp(-S(t)), S(t) = integral of G; every coordinate covers the same fraction
 *   size invariance        (x, V) -> (k x, k V) maps solutions to solutions ([kV]+ = k[V]+), so profiles scale exactly
 *   alpha -> infinity toy, G = g t: x = D0 exp(-g t^2/2); v = g t D0 exp(-g t^2/2); dv/dt = 0 at t = 1/sqrt(g);
 *                          peak D0 sqrt(g) e^{-1/2} = 0.6065 D0 sqrt(g); half distance at sqrt(2 ln 2/g); 98% at
 *                          sqrt(2 ln 50/g); SR = sqrt(ln 2/ln 50) = 0.421 for every g (the toy cannot show SR rising)
 *   symmetry ratio         SR = (time to half the distance) / (time to 98% of it)
 *   population vector (Fig 12.3)  sum of rate_k (cos phi_k, sin phi_k)
 *   VAM (Fig 12.9) [ours, the book prints no law]  D = z T - k P,  z <- z - eps T D (one step per babbled posture)
 *   DIRECT (Fig 12.13)     spatial direction = target - present (delayed), turned into joint rotations posture by posture
 *   DIVA (Fig 12.15)       a target is a region; the articulator moves only as far as needed to enter it
 *
 * [ours]: alpha = 30, G = g t or g t^2, the gains g = 5, 20, 80, 320 and the switching onsets 0.1-0.5 (phase3 ch12.E); the VAM
 * step eps = 0.5 and postures; the DIRECT arm (segments 0.3, 0.3, tool 0.15, start and target chosen here); the DIVA regions.
 * The book's own numbers are the figure readings 2.3 (switching, Fig 12.7) and ~3 (size, Fig 12.5).
 *
 * Pure: no DOM, no clock, no randomness. RK4 with the step passed in; runs are cached.
 */

const CACHE_LIMIT = 64;
const runCache = new Map();
const switchCache = new Map();

function remember(cache, key, value) {
  if (cache.size >= CACHE_LIMIT) cache.delete(cache.keys().next().value);
  cache.set(key, value);
  return value;
}
function positive(name, v) {
  if (!Number.isFinite(v) || v <= 0) throw new RangeError(`${name} must be a positive number (got ${v})`);
}

/** D = T - P. @param {number[]} T @param {number[]} P @returns {number[]} */
export function difference(T, P) {
  if (T.length !== P.length) throw new RangeError('T and P need the same number of coordinates');
  return T.map((v, i) => v - P[i]);
}

/**
 * S(t) = integral from 0 to t of G, for G(u) = g u^p: g t^(p+1)/(p+1).
 * @param {{g: number, p: number}} go @param {number} t @returns {number}
 */
export function goIntegral({ g, p }, t) {
  return (g * t ** (p + 1)) / (p + 1);
}

/** x_i(t) = x_i(0) exp(-S). @param {number[]} x0 @param {number} S @returns {number[]} */
export function synchrony(x0, S) {
  const k = Math.exp(-S);
  return x0.map((v) => v * k);
}

/**
 * The alpha -> infinity toy with G = g t (closed form).
 * @param {number} g @param {number} [D0]
 * @returns {{tPeak: number, peak: number, tHalf: number, t98: number, SR: number}}
 */
export function toy(g, D0 = 1) {
  positive('g', g);
  const tPeak = 1 / Math.sqrt(g);
  const tHalf = Math.sqrt((2 * Math.LN2) / g);
  const t98 = Math.sqrt((2 * Math.log(50)) / g);
  return { tPeak, peak: D0 * Math.sqrt(g) * Math.exp(-0.5), tHalf, t98, SR: tHalf / t98 };
}

/**
 * @typedef {object} ViteRun
 * @property {Float64Array} t sample times
 * @property {Float64Array[]} P present position per coordinate, at the sample times
 * @property {Float64Array[]} V difference-vector cells per coordinate
 * @property {Float64Array} speed |dP/dt| at the sample times
 * @property {number} peak largest speed (checked at every step)
 * @property {number} tPeak its time
 * @property {number|null} tHalf time half the distance is covered (interpolated)
 * @property {number|null} t98 time 98 percent is covered
 * @property {number} SR tHalf / t98 (NaN if 98 percent is never reached)
 * @property {number[]} final P at tEnd
 * @property {number} sampleDt
 */

/**
 * Full VITE with RK4: dV/dt = alpha(-V + T - P), dP/dt = G(t + onset) * rectified V. Each coordinate uses the channel that
 * its initial difference calls for (agonist for D0 > 0, antagonist for D0 < 0), so a coordinate that overshoots stays put
 * as in the one-channel simulations of phase3; `opponent: true` uses both channels (dP/dt = G V) and pulls it back.
 * @param {{alpha: number, g: number, p?: number, T: number[], P0: number[], onset?: number, dt: number, tEnd: number,
 *   sampleDt?: number, opponent?: boolean}} o
 * @returns {ViteRun}
 */
export function viteRun(o) {
  const { alpha, g, p = 1, T, P0, onset = 0, dt, tEnd, opponent = false } = o;
  const sampleDt = o.sampleDt ?? Math.max(dt, 0.005);
  const key = JSON.stringify([alpha, g, p, T, P0, onset, dt, tEnd, sampleDt, opponent]);
  const hit = runCache.get(key);
  if (hit) return hit;
  positive('alpha', alpha); positive('dt', dt); positive('tEnd', tEnd);
  if (!(g >= 0)) throw new RangeError(`g must be non-negative (got ${g})`);
  const n = T.length;
  const D0 = difference(T, P0);
  const sign = D0.map((d) => (d < 0 ? -1 : 1));
  let lead = 0;
  for (let i = 1; i < n; i++) if (Math.abs(D0[i]) > Math.abs(D0[lead])) lead = i;
  const span = D0[lead];
  const G = (t) => g * Math.max(t + onset, 0) ** p;
  const rate = (i, v, Gt) => (opponent ? Gt * v : Gt * sign[i] * Math.max(sign[i] * v, 0));
  // state: V_0..V_{n-1}, P_0..P_{n-1}
  const deriv = (t, s, out) => {
    const Gt = G(t);
    for (let i = 0; i < n; i++) {
      out[i] = alpha * (-s[i] + T[i] - s[n + i]);
      out[n + i] = rate(i, s[i], Gt);
    }
  };
  const m = 2 * n;
  const s = new Float64Array(m);
  for (let i = 0; i < n; i++) s[n + i] = P0[i];
  const k1 = new Float64Array(m); const k2 = new Float64Array(m); const k3 = new Float64Array(m); const k4 = new Float64Array(m);
  const y = new Float64Array(m);
  const steps = Math.round(tEnd / dt);
  const every = Math.max(1, Math.round(sampleDt / dt));
  const count = Math.floor(steps / every) + 1;
  const ts = new Float64Array(count); const speed = new Float64Array(count);
  const Ps = Array.from({ length: n }, () => new Float64Array(count));
  const Vs = Array.from({ length: n }, () => new Float64Array(count));
  const speedAt = (t) => {
    const Gt = G(t);
    let q = 0;
    for (let i = 0; i < n; i++) q += rate(i, s[i], Gt) ** 2;
    return Math.sqrt(q);
  };
  const record = (j, t, v) => {
    ts[j] = t; speed[j] = v;
    for (let i = 0; i < n; i++) { Ps[i][j] = s[n + i]; Vs[i][j] = s[i]; }
  };
  record(0, 0, speedAt(0));
  let peak = 0; let tPeak = 0; let tHalf = null; let t98 = null;
  let fPrev = 0;
  for (let k = 1; k <= steps; k++) {
    const t = (k - 1) * dt;
    deriv(t, s, k1);
    for (let i = 0; i < m; i++) y[i] = s[i] + 0.5 * dt * k1[i];
    deriv(t + 0.5 * dt, y, k2);
    for (let i = 0; i < m; i++) y[i] = s[i] + 0.5 * dt * k2[i];
    deriv(t + 0.5 * dt, y, k3);
    for (let i = 0; i < m; i++) y[i] = s[i] + dt * k3[i];
    deriv(t + dt, y, k4);
    for (let i = 0; i < m; i++) s[i] += (dt / 6) * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i]);
    const tk = k * dt;
    const v = speedAt(tk);
    if (v > peak) { peak = v; tPeak = tk; }
    const f = span === 0 ? 1 : (s[n + lead] - P0[lead]) / span;
    if (tHalf === null && f >= 0.5) tHalf = tk - dt + (dt * (0.5 - fPrev)) / (f - fPrev);
    if (t98 === null && f >= 0.98) t98 = tk - dt + (dt * (0.98 - fPrev)) / (f - fPrev);
    fPrev = f;
    if (k % every === 0) record(k / every, tk, v);
  }
  const final = Array.from({ length: n }, (_, i) => s[n + i]);
  const run = Object.freeze({
    t: ts, P: Ps, V: Vs, speed, peak, tPeak, tHalf, t98, SR: t98 === null ? NaN : tHalf / t98, final, sampleDt: every * dt,
  });
  return remember(runCache, key, run);
}

/**
 * State of a run at time t (linear interpolation between samples; proportions across coordinates are kept exactly).
 * @param {ViteRun} run @param {number} t @returns {{P: number[], V: number[], speed: number}}
 */
export function viteAt(run, t) {
  const last = run.t.length - 1;
  const x = Math.min(Math.max(t / run.sampleDt, 0), last);
  const j = Math.min(Math.floor(x), last - 1 < 0 ? 0 : last - 1);
  const f = last === 0 ? 0 : x - j;
  const lerp = (a) => a[j] + f * ((a[j + 1] ?? a[j]) - a[j]);
  return { P: run.P.map(lerp), V: run.V.map(lerp), speed: lerp(run.speed) };
}

/**
 * Target switching: a unit movement started when G has already grown to g * onset^p, against the same movement started with
 * G at zero. With `target` instead of `onset`, the onset giving that peak ratio is found by bisection on [0, 1].
 * @param {{alpha: number, g: number, p?: number, onset?: number, target?: number, dt: number, tEnd?: number}} o
 * @returns {{onset: number, gain: number}}
 */
export function switchGain(o) {
  const { alpha, g, p = 1, dt, tEnd = 3 } = o;
  const key = JSON.stringify([alpha, g, p, o.onset, o.target, dt, tEnd]);
  const hit = switchCache.get(key);
  if (hit) return hit;
  const peakAt = (onset) => viteRun({ alpha, g, p, T: [1], P0: [0], onset, dt, tEnd, sampleDt: tEnd }).peak;
  const base = peakAt(0);
  const gainAt = (onset) => peakAt(onset) / base;
  let result;
  if (o.target === undefined) {
    result = { onset: o.onset ?? 0, gain: gainAt(o.onset ?? 0) };
  } else {
    let lo = 0; let hi = 1;
    if (gainAt(hi) < o.target) throw new RangeError(`no onset in [0, 1] reaches a gain of ${o.target}`);
    for (let k = 0; k < 30; k++) {
      const mid = 0.5 * (lo + hi);
      if (gainAt(mid) < o.target) lo = mid; else hi = mid;
    }
    result = { onset: 0.5 * (lo + hi), gain: gainAt(0.5 * (lo + hi)) };
  }
  return remember(switchCache, key, Object.freeze(result));
}

/**
 * Population vector of cells with preferred directions (degrees) firing at the given rates.
 * @param {number[]} rates @param {number[]} prefsDeg
 * @returns {{x: number, y: number, length: number, angleDeg: number}}
 */
export function populationVector(rates, prefsDeg) {
  let x = 0; let y = 0;
  rates.forEach((rt, k) => {
    const a = (prefsDeg[k] * Math.PI) / 180;
    x += rt * Math.cos(a); y += rt * Math.sin(a);
  });
  if (Math.abs(x) < 1e-15) x = 0;
  if (Math.abs(y) < 1e-15) y = 0;
  return { x, y, length: Math.hypot(x, y), angleDeg: (Math.atan2(y, x) * 180) / Math.PI };
}

/** Rectified cosine tuning max(0, cos(move - preferred)). @param {number} moveDeg @param {number[]} prefsDeg @returns {number[]} */
export function cosineRates(moveDeg, prefsDeg) {
  return prefsDeg.map((p) => Math.max(0, Math.cos(((moveDeg - p) * Math.PI) / 180)));
}

/**
 * VAM mismatch learning in the babbling situation (T = P after the Now Print gate): D = (z - k) T, z <- z - eps T D.
 * One babbled posture per trial, cycling through `postures`.
 * @param {{z0: number, k: number, eps: number, postures: number[], trials: number}} o
 * @returns {{z: number[], D: number[]}} z before trial 1 and after every trial; D at every trial
 */
export function vamTrials({ z0, k, eps, postures, trials }) {
  const z = [z0]; const D = [];
  let w = z0;
  for (let t = 0; t < trials; t++) {
    const T = postures[t % postures.length];
    const d = w * T - k * T;
    D.push(d);
    w -= eps * T * d;
    z.push(w);
  }
  return { z, D };
}

function armPoints(l1, l2, tool, [a, b]) {
  const e = [Math.cos(a + b), Math.sin(a + b)];
  const hand = [l1 * Math.cos(a) + l2 * e[0], l1 * Math.sin(a) + l2 * e[1]];
  return { hand, tip: [hand[0] + tool * e[0], hand[1] + tool * e[1]] };
}

/** Joint rates that move a point at distance `ext` past the hand along the forearm with velocity u. */
function jacobians(l1, l2, tool, [a, b]) {
  const s1 = Math.sin(a); const c1 = Math.cos(a); const s12 = Math.sin(a + b); const c12 = Math.cos(a + b);
  const hand = [[-l1 * s1 - l2 * s12, -l2 * s12], [l1 * c1 + l2 * c12, l2 * c12]];
  const L = l2 + tool;
  const tip = [[-l1 * s1 - L * s12, -L * s12], [l1 * c1 + L * c12, L * c12]];
  return { hand, tip };
}

function solve2([[a, b], [c, d]], [u, v]) {
  const det = a * d - b * c;
  if (Math.abs(det) < 1e-12) throw new RangeError('the arm is at a singular posture');
  return [(d * u - b * v) / det, (a * v - c * u) / det];
}

const angleBetween = (p, q) => {
  const c = (p[0] * q[0] + p[1] * q[1]) / (Math.hypot(...p) * Math.hypot(...q));
  return (Math.acos(Math.min(1, Math.max(-1, c))) * 180) / Math.PI;
};

/**
 * DIRECT toy [ours]: a two-joint planar arm (shoulder at the origin) holding a tool along the forearm, steered by the bare
 * hand's exact inverse kinematics, given at every step only the seen direction from the tool tip to the target.
 * @param {{l1: number, l2: number, tool: number, theta0: [number, number], target: [number, number], step: number,
 *   maxSteps?: number}} o
 * @returns {{firstMisdirectionDeg: number, pathLength: number, straight: number, error: number, path: number[][],
 *   theta: number[]}}
 */
export function directReach({ l1, l2, tool, theta0, target, step, maxSteps = 20000 }) {
  positive('step', step);
  let th = [...theta0];
  let { tip } = armPoints(l1, l2, tool, th);
  const straight = Math.hypot(target[0] - tip[0], target[1] - tip[1]);
  const path = [tip];
  let length = 0; let first = null;
  for (let k = 0; k < maxSteps; k++) {
    const d = [target[0] - tip[0], target[1] - tip[1]];
    const dist = Math.hypot(...d);
    if (dist < 1e-4) break;
    const u = [d[0] / dist, d[1] / dist];
    const J = jacobians(l1, l2, tool, th);
    const dth = solve2(J.hand, u); // joint rates that move the bare hand along u at unit speed
    if (first === null) first = angleBetween([J.tip[0][0] * dth[0] + J.tip[0][1] * dth[1], J.tip[1][0] * dth[0] + J.tip[1][1] * dth[1]], u);
    const h = Math.min(step, dist);
    th = [th[0] + h * dth[0], th[1] + h * dth[1]];
    const next = armPoints(l1, l2, tool, th).tip;
    length += Math.hypot(next[0] - tip[0], next[1] - tip[1]);
    tip = next;
    path.push(tip);
  }
  return {
    firstMisdirectionDeg: first ?? 0, pathLength: length, straight,
    error: Math.hypot(target[0] - tip[0], target[1] - tip[1]), path, theta: th,
  };
}

/**
 * DIVA toy [ours]: each sound's target is an interval of an articulator coordinate; from wherever the articulator is, it moves
 * only to the nearest point of the region (coarticulation: the realised position depends on the previous sound).
 * @param {Array<[number, number]>} regions @param {number} start @returns {number[]} realised positions
 */
export function divaReach(regions, start) {
  const out = [];
  let x = start;
  for (const [lo, hi] of regions) {
    x = Math.min(Math.max(x, lo), hi);
    out.push(x);
  }
  return out;
}

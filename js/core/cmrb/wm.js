/**
 * Working memory and speech sequences of Conscious Mind, Resonant Brain (book `cmrb`): Chapter 12, sections T to AH
 * (Figures 12.31-12.68). Equations as corrected in docs/rebuild/cmrb-study/phase3/ch12.md (and ch01/ch02 for the shunting law).
 *
 *   store (Fig 12.36; ch01 Fig 1.6)  dx_i/dt = -A x_i + (B - x_i)(I_i + f(x_i)) - x_i sum_{k != i}(I_k + f(x_k))
 *                          with linear f = c x every old cell shares one growth rate while a new item is written, so the
 *                          ratios of old items are kept (LTM Invariance) and the total is bounded by B (Normalization)
 *   algebraic model (Fig 12.39, top) shunt x_i -> w x_i at each arrival, newcomer gets the freed 1 - w:
 *                          x_1 = w^(n-1), x_i = w^(n-i)(1 - w). CORRECTION: the printed fourth row's second entry
 *                          (1-w)^2(1-w)w is a slip for w^2(1-w) (the row must sum to 1). Primacy for two iff w > 1/2;
 *                          for n >= 3, x_1 > x_2 < x_3 < ... < x_n: the bow appears at the third item
 *   general model (Figs 12.39 bottom, 12.40)  x_i(j) = u_i prod_{k=i+1}^{j} w_k, S_k = w_k S_{k-1} + u_k,
 *                          S_k = u_1 theta_k + M(1 - theta_k), so w_k = (u_1 theta_k + M(1 - theta_k) - u_k) /
 *                          (u_1 theta_{k-1} + M(1 - theta_{k-1})). CORRECTION: the printed denominator u_1 theta_k + ...
 *                          must carry theta_{k-1} (it is S_{k-1}); the printed product from r = m must start at m + 1
 *   neighbour lemma [ours] x_i(j)/x_{i+1}(j) = u_i w_{i+1}/u_{i+1}, fixed once item i + 1 is stored
 *   spans [ours]           top-down support cancels a fraction gamma of the shunting loss that arrivals 2..cover inflict on
 *                          items 1..cover: w -> 1 - (1 - w)(1 - gamma). Transient span 4, immediate span 7 in the worked case
 *   read-out (ch12.T.3)    the largest cell is performed, then held at zero (self-inhibition); the rest renormalize
 *   adaptive filter        T_j = sum_i x_i z_ij; a common shunt x -> w x leaves every ratio T_j/T_k unchanged
 *   masking field (Figs 12.46-12.47) [ours: toy] dx_j/dt = -x_j + (1 - x_j)(I_j + 4 (n_j/2) f(x_j)) - x_j sum_{k != j}
 *                          2 n_k f(x_k), f(x) = max(0, x - 0.3)^2, n_j the chunk's size (MY 2, SELF 4, MYSELF 6)
 *   ARTWORD race [ours]    items m = e^{-s/300}, GRAY gates y = 0.4 + 0.6 e^{-s/150}; GRAY = m y, GREAT = 0.75 m + 0.15
 *                          while m > 0.5 (silence s in ms)
 *   PHONET [ours: symbols] s = g I d, g = k/d  ->  s = k I, independent of duration d
 *   habituation (ch13; ARTPHONE) dy/dt = A(B - y) - S y: y* = AB/(A + S), output S y* (js/core/cmrb/gate.js)
 *   LIST PARSE (Fig 12.43) [ours: equations] dA/dt = a(-A + v), dB/dt = b(-B + v), a > b; the rehearsal gate opens when
 *                          B - A > 0, to first order (1/b - 1/a)(-v'), i.e. while velocity falls
 *
 * [ours]: every numerical parameter in the tests (A = 0.1, B = 1, c = 2 or 4, item 0.5 + silence 0.5; u1 = 1, u_inf = 0.2,
 * phi = 0.8, M = 3, theta = 0.6^(i-1); gamma = 0.25; the masking, ARTWORD, PHONET, microstimulation and LIST PARSE numbers).
 *
 * Pure: no DOM, no clock, no randomness. RK4 with the step passed in; simulations are cached.
 */

import { steady } from './gate.js';

const CACHE_LIMIT = 32;
const cache = new Map();
function cached(key, make) {
  const hit = cache.get(key);
  if (hit) return hit;
  if (cache.size >= CACHE_LIMIT) cache.delete(cache.keys().next().value);
  const v = make();
  cache.set(key, v);
  return v;
}

/** In-place RK4 over n coordinates with a derivative deriv(x, out). */
function rk4Steps(deriv, x, dt, steps) {
  const n = x.length;
  const k1 = new Float64Array(n); const k2 = new Float64Array(n); const k3 = new Float64Array(n); const k4 = new Float64Array(n);
  const y = new Float64Array(n);
  for (let s = 0; s < steps; s++) {
    deriv(x, k1);
    for (let i = 0; i < n; i++) y[i] = x[i] + 0.5 * dt * k1[i];
    deriv(y, k2);
    for (let i = 0; i < n; i++) y[i] = x[i] + 0.5 * dt * k2[i];
    deriv(y, k3);
    for (let i = 0; i < n; i++) y[i] = x[i] + dt * k3[i];
    deriv(y, k4);
    for (let i = 0; i < n; i++) x[i] += (dt / 6) * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i]);
  }
  return x;
}

// --- The algebraic and general gradients --------------------------------------------------------------------------------

/** x_1 = w^(n-1), x_i = w^(n-i)(1 - w). @param {number} n @param {number} w @returns {number[]} */
export function algebraic(n, w) {
  if (!(w > 0 && w < 1)) throw new RangeError(`w must lie in (0, 1) (got ${w})`);
  return Array.from({ length: n }, (_, k) => (k === 0 ? w ** (n - 1) : w ** (n - 1 - k) * (1 - w)));
}

/** Two items in primacy order iff w > 1 - w. @param {number} w @returns {boolean} */
export function primacyPair(w) {
  return w > 1 - w;
}

/** 1-based position of the smallest activity. @param {number[]} x @returns {number} */
export function minimumAt(x) {
  let m = 0;
  for (let i = 1; i < x.length; i++) if (x[i] < x[m]) m = i;
  return m + 1;
}

/** u_i = u1 phi^(i-1) + uInf(1 - phi^(i-1)). @param {{u1: number, uInf: number, phi: number}} a @param {number} n @returns {number[]} */
export function attention({ u1, uInf, phi }, n) {
  return Array.from({ length: n }, (_, k) => u1 * phi ** k + uInf * (1 - phi ** k));
}

/** theta_i = r^(i-1). @param {number} r @param {number} n @returns {number[]} */
export function thetaPath(r, n) {
  return Array.from({ length: n }, (_, k) => r ** k);
}

const total = (u, theta, M, k) => u[0] * theta[k - 1] + M * (1 - theta[k - 1]);

/**
 * Shunts w_k = (S_k - u_k)/S_{k-1} for k = 2..n (index k - 1; w_1 = 1, nothing to shunt).
 * @param {number[]} u @param {number[]} theta @param {number} M @param {number} n @returns {number[]}
 */
export function shunts(u, theta, M, n) {
  if (u.length < n || theta.length < n) throw new RangeError(`u and theta need at least ${n} entries`);
  return Array.from({ length: n }, (_, j) => {
    const k = j + 1;
    return k === 1 ? 1 : (total(u, theta, M, k) - u[k - 1]) / total(u, theta, M, k - 1);
  });
}

/**
 * Stored pattern after j items (Fig 12.40, corrected), optionally with top-down support.
 * @param {number[]} u entry strengths @param {number[]} theta normalization path (theta_1 = 1) @param {number} M ceiling
 * @param {number} j items stored @param {{gamma?: number, cover?: number}} [td] fraction gamma of the loss cancelled for
 *   items and arrivals up to `cover`
 * @returns {number[]}
 */
export function general(u, theta, M, j, { gamma = 0, cover = 0 } = {}) {
  const w = shunts(u, theta, M, j);
  return Array.from({ length: j }, (_, a) => {
    const i = a + 1;
    let v = u[a];
    for (let k = i + 1; k <= j; k++) {
      const wk = w[k - 1];
      v *= i <= cover && k <= cover ? 1 - (1 - wk) * (1 - gamma) : wk;
    }
    return v;
  });
}

/**
 * Neighbour test u_i w_{i+1} against u_{i+1} for i = 1..n-1.
 * @param {number[]} u @param {number[]} theta @param {number} M @param {number} n
 * @returns {Array<{i: number, left: number, right: number, primacy: boolean}>}
 */
export function neighbours(u, theta, M, n) {
  const w = shunts(u, theta, M, n);
  return Array.from({ length: n - 1 }, (_, a) => {
    const left = u[a] * w[a + 1];
    return { i: a + 1, left, right: u[a + 1], primacy: left > u[a + 1] };
  });
}

/**
 * Longest list stored as a strict primacy gradient (up to u.length items).
 * @param {number[]} u @param {number[]} theta @param {number} M @param {{gamma?: number, cover?: number}} [td] @returns {number}
 */
export function primacySpan(u, theta, M, td = {}) {
  let span = 1;
  for (let j = 2; j <= u.length; j++) {
    const x = general(u, theta, M, j, td);
    if (!x.every((v, i) => i === 0 || v < x[i - 1])) break;
    span = j;
  }
  return span;
}

// --- The shunting store and its read-out ---------------------------------------------------------------------------------

function storeDeriv(c, A, B, I, held) {
  const n = I.length;
  return (x, out) => {
    let F = 0;
    for (let k = 0; k < n; k++) F += I[k] + c * x[k];
    for (let i = 0; i < n; i++) {
      if (held && held[i]) { out[i] = 0; continue; }
      const e = I[i] + c * x[i];
      out[i] = -A * x[i] + (B - x[i]) * e - x[i] * (F - e);
    }
  };
}

/**
 * Items presented one after another (input J_i for `on`, then silence for `off`) to the shunting store with f = c x.
 * @param {{c: number, J: number[], A?: number, B?: number, on?: number, off?: number, dt: number}} o
 * @returns {number[][]} the stored pattern after each item's silence
 */
export function storeList({ c, J, A = 0.1, B = 1, on = 0.5, off = 0.5, dt }) {
  return cached(JSON.stringify(['store', c, J, A, B, on, off, dt]), () => {
    const n = J.length;
    const x = new Float64Array(n);
    const I = new Float64Array(n);
    const out = [];
    for (let item = 0; item < n; item++) {
      I.fill(0); I[item] = J[item];
      rk4Steps(storeDeriv(c, A, B, I), x, dt, Math.round(on / dt));
      I.fill(0);
      rk4Steps(storeDeriv(c, A, B, I), x, dt, Math.round(off / dt));
      out.push(Array.from(x.subarray(0, item + 1)));
    }
    return Object.freeze(out);
  });
}

/**
 * Read-out with self-inhibition: the largest unperformed cell is performed and held at zero, the rest evolve for `hold`.
 * @param {number[]} x0 stored pattern @param {{c: number, A?: number, B?: number, hold?: number, dt: number}} o
 * @returns {{order: number[], levels: number[]}} 1-based order and the activity each item had when performed
 */
export function readout(x0, { c, A = 0.1, B = 1, hold = 1, dt }) {
  return cached(JSON.stringify(['readout', x0, c, A, B, hold, dt]), () => {
    const n = x0.length;
    const x = Float64Array.from(x0);
    const done = new Array(n).fill(false);
    const I = new Float64Array(n);
    const order = []; const levels = [];
    for (let r = 0; r < n; r++) {
      let w = -1;
      for (let i = 0; i < n; i++) if (!done[i] && (w < 0 || x[i] > x[w])) w = i;
      order.push(w + 1); levels.push(x[w]);
      done[w] = true; x[w] = 0;
      rk4Steps(storeDeriv(c, A, B, I, done), x, dt, Math.round(hold / dt));
    }
    return Object.freeze({ order, levels });
  });
}

// --- Chunks -----------------------------------------------------------------------------------------------------------

/** T_j = sum_i x_i z_ij. @param {number[]} x @param {number[]} z @returns {number} */
export function chunkInput(x, z) {
  return x.reduce((s, v, i) => s + v * (z[i] ?? 0), 0);
}

/**
 * Fraction of each chunk's full input (weights 1/n per letter) delivered by the letters heard so far.
 * @param {string} heard @param {Record<string, string>} chunks name -> letters @returns {Record<string, number>}
 */
export function maskingInputs(heard, chunks) {
  const out = {};
  for (const [name, letters] of Object.entries(chunks)) {
    const pool = [...heard];
    let hit = 0;
    for (const ch of letters) {
      const at = pool.indexOf(ch);
      if (at >= 0) { hit++; pool.splice(at, 1); }
    }
    out[name] = hit / letters.length;
  }
  return out;
}

/**
 * The masking-field toy run to rest from zero: size-scaled self-excitation and inhibition.
 * @param {number[]} I inputs @param {number[]} n chunk sizes (set all equal for size-blind inhibition)
 * @param {{dt: number, T: number}} o @returns {number[]}
 */
export function maskingField(I, n, { dt, T }) {
  return cached(JSON.stringify(['mask', I, n, dt, T]), () => {
    const m = I.length;
    const f = (v) => Math.max(0, v - 0.3) ** 2;
    const deriv = (x, out) => {
      for (let j = 0; j < m; j++) {
        let inh = 0;
        for (let k = 0; k < m; k++) if (k !== j) inh += 2 * n[k] * f(x[k]);
        out[j] = -x[j] + (1 - x[j]) * (I[j] + 4 * (n[j] / 2) * f(x[j])) - x[j] * inh;
      }
    };
    return Object.freeze(Array.from(rk4Steps(deriv, new Float64Array(m), dt, Math.round(T / dt))));
  });
}

// --- ARTWORD, PHONET, habituation, microstimulation, ranks ------------------------------------------------------------

/**
 * The habituation race at a silence of s ms.
 * @param {number} s @returns {{m: number, y: number, gray: number, great: number|null, winner: 'GRAY'|'GREAT'}}
 */
export function artwordRace(s) {
  const m = Math.exp(-s / 300);
  const y = 0.4 + 0.6 * Math.exp(-s / 150);
  const gray = m * y;
  const great = m > 0.5 ? 0.75 * m + 0.15 : null;
  return { m, y, gray, great, winner: great !== null && great > gray ? 'GREAT' : 'GRAY' };
}

/** Silences (ms) between which GREAT wins: the GRAY-GREAT crossing, and m = 0.5 at 300 ln 2. @returns {[number, number]} */
export function artwordWindow() {
  let lo = 0; let hi = 200;
  for (let k = 0; k < 60; k++) {
    const mid = 0.5 * (lo + hi);
    const r = artwordRace(mid);
    if (r.great > r.gray) hi = mid; else lo = mid;
  }
  return [0.5 * (lo + hi), 300 * Math.LN2];
}

/**
 * PHONET transient-to-sustained gain control: s = g I d with g = k/d (or a fixed gain); ratio T/s.
 * @param {{k?: number, I: number, d: number, fixedGain?: number, T?: number}} o
 * @returns {{gain: number, s: number, ratio: number}}
 */
export function phonet({ k = 1, I, d, fixedGain, T = 1 }) {
  const gain = fixedGain ?? k / d;
  const s = gain * I * d;
  return { gain, s, ratio: T / s };
}

/** Habituative gate at rest under signal S. @param {number} S @param {{A: number, B: number}} [p] @returns {{y: number, T: number}} */
export function habituation(S, p = { A: 1, B: 1 }) {
  return steady(S, p);
}

/**
 * Stored activities read through habituated gates: output = activity x gate; performed largest first.
 * @param {number[]} stored @param {number[]} gates @returns {{outputs: number[], order: number[]}}
 */
export function microstim(stored, gates) {
  const outputs = stored.map((v, i) => v * gates[i]);
  const order = outputs.map((v, i) => [v, i + 1]).sort((a, b) => b[0] - a[0]).map(([, i]) => i);
  return { outputs, order };
}

/**
 * Item-Order-Rank storage: each occurrence of an item takes the next rank sector of its hypercolumn.
 * @param {string[]} list @returns {Array<{item: string, rank: number, position: number}>}
 */
export function rankStore(list) {
  const seen = new Map();
  return list.map((item, k) => {
    const rank = (seen.get(item) ?? 0) + 1;
    seen.set(item, rank);
    return { item, rank, position: k + 1 };
  });
}

// --- LIST PARSE deceleration sensing ------------------------------------------------------------------------------------

/**
 * Two leaky integrators of the bell velocity v = (2/T) sin^2(pi t/T) on [0, T] (zero after), run from rest over [0, 2T].
 * @param {number} T movement duration @param {{a: number, b: number, dt: number}} o
 * @returns {{openAt: number|null, diffAt: (frac: number) => number, firstOrderAt: (frac: number) => number}}
 *   openAt: first time B - A turns positive; diffAt(frac): B - A at t = frac T; firstOrderAt: (1/b - 1/a)(-v'(frac T))
 */
export function decelerationGate(T, { a, b, dt }) {
  return cached(JSON.stringify(['decel', T, a, b, dt]), () => {
    const v = (t) => (t < T ? (2 / T) * Math.sin((Math.PI * t) / T) ** 2 : 0);
    const steps = Math.round((2 * T) / dt);
    const diff = new Float64Array(steps + 1);
    let A = 0; let B = 0; let openAt = null; let seenNegative = false;
    for (let s = 1; s <= steps; s++) {
      const t = (s - 1) * dt; const h = dt;
      const fA = (x, tt) => a * (-x + v(tt)); const fB = (x, tt) => b * (-x + v(tt));
      const a1 = fA(A, t); const b1 = fB(B, t);
      const a2 = fA(A + 0.5 * h * a1, t + 0.5 * h); const b2 = fB(B + 0.5 * h * b1, t + 0.5 * h);
      const a3 = fA(A + 0.5 * h * a2, t + 0.5 * h); const b3 = fB(B + 0.5 * h * b2, t + 0.5 * h);
      const a4 = fA(A + h * a3, t + h); const b4 = fB(B + h * b3, t + h);
      A += (h / 6) * (a1 + 2 * a2 + 2 * a3 + a4);
      B += (h / 6) * (b1 + 2 * b2 + 2 * b3 + b4);
      diff[s] = B - A;
      if (diff[s] < 0) seenNegative = true;
      if (openAt === null && seenNegative && diff[s] > 0) openAt = (s - 1) * dt + (dt * -diff[s - 1]) / (diff[s] - diff[s - 1]);
    }
    const diffAt = (frac) => {
      const x = Math.min(Math.max((frac * T) / dt, 0), steps);
      const j = Math.min(Math.floor(x), steps - 1);
      return diff[j] + (x - j) * (diff[j + 1] - diff[j]);
    };
    const firstOrderAt = (frac) => {
      const t = frac * T;
      const vPrime = t < T ? ((2 * Math.PI) / (T * T)) * Math.sin((2 * Math.PI * t) / T) : 0;
      return (1 / b - 1 / a) * -vPrime;
    };
    return Object.freeze({ openAt, diffAt, firstOrderAt });
  });
}

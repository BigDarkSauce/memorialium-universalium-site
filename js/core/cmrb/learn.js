/**
 * Learning laws of Conscious Mind, Resonant Brain (book `cmrb`), computed.
 *
 *   Fig. 2.11 (ch02.J): gated steepest descent, dz_ki/dt = M_k f_k(x_k) [h_i(x_i) - z_ki]; closed form for a constant gate
 *     z(t) = h + (z0 - h) e^{-M f t}; a shut gate (f = 0) keeps the trace.
 *   Fig. 5.11 (ch05.K.2): instar, dz_ij/dt = f_j(x_j) [h_i(x_i) - z_ij] (printed without a rate constant), beside the
 *     passive-decay law dz_ij/dt = -M z_ij + f_i(x_i) h_j(x_j) that forgets whenever the category is idle.
 *   Fig. 5.14 (ch05.K.3): outstar, dz_ij/dt = M f_i(x_i) [h_j(x_j) - z_ij], again beside passive decay.
 *   Fig. 5.17: winner-take-all instar, dz_ij/dt = eps x_2j [-z_ij + x_1i], x_2j in {0, 1}.
 *   ch02.F.2: serial learning, item cells dx_i/dt = -a x_i + I_i(t), traces dz_jk/dt = M x_j (x_k - z_jk); the forward trace
 *     z_BC ends above the backward z_BA because the law weights recent samples [inf, our simulation].
 *   ch02.G.1: Hovland toy (bowed serial position curve) [ours]; ch02.L.3: catastrophic forgetting toy [ours].
 *
 * Toy parameters [ours]: a = 0.5 /s, pulses of height 1 lasting 0.5 s, M = 1 (serial list); a = 0.35, M = 2, 8 items,
 * 12 trials (Hovland); a 2-8-1 network, seed 1, 50 points per task, learning rate 0.1, 200 epochs (forgetting).
 * Pure: no DOM, no clock, no Math.random (a seeded generator); ODEs by fixed-step RK4 with the step passed in.
 * Expensive results are cached by their arguments.
 */

/**
 * Gated steepest descent, closed form for constant gate f and target h (Fig. 2.11).
 * @param {number} z0 @param {number} h @param {number} M rate @param {number} f gate @param {number} t
 * @returns {number}
 */
export function gsd(z0, h, M, f, t) {
  const m = M * f;
  return m === 0 ? z0 : h + (z0 - h) * Math.exp(-m * t);
}

/** Instar rate (Fig. 5.11): f_j [h_i - z_ij]. @param {number} z @param {number} h @param {number} f @returns {number} */
export function instarRate(z, h, f) { return f * (h - z); }

/** Outstar rate (Fig. 5.14): M f_i [h_j - z_ij]. @param {number} z @param {number} h @param {number} f @param {number} M */
export function outstarRate(z, h, f, M) { return M * f * (h - z); }

/** Passive-decay rate (Figs 5.11, 5.14): -M z + f h. @param {number} z @param {number} f @param {number} h @param {number} M */
export function passiveDecayRate(z, f, h, M) { return -M * z + f * h; }

/**
 * Fixed-step RK4 from t0 to t0 + T (T/dt rounded to whole steps).
 * @param {(t: number, y: number[]) => number[]} deriv @param {number[]} y0 @param {number} t0 @param {number} T @param {number} dt
 * @returns {number[]}
 */
export function rk4(deriv, y0, t0, T, dt) {
  let y = y0.slice();
  const steps = Math.round(T / dt);
  for (let q = 0; q < steps; q++) {
    const t = t0 + q * dt;
    const k1 = deriv(t, y);
    const k2 = deriv(t + dt / 2, y.map((v, i) => v + (dt / 2) * k1[i]));
    const k3 = deriv(t + dt / 2, y.map((v, i) => v + (dt / 2) * k2[i]));
    const k4 = deriv(t + dt, y.map((v, i) => v + dt * k3[i]));
    y = y.map((v, i) => v + (dt / 6) * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i]));
  }
  return y;
}

/**
 * Instar trace vector after time t with category gate f held and feature signals h held (exact solution of Fig. 5.11).
 * @param {number[]} z @param {number[]} h @param {number} f @param {number} t @returns {number[]}
 */
export function instar(z, h, f, t) { return z.map((zi, i) => gsd(zi, h[i], 1, f, t)); }

/**
 * Outstar trace vector after time t with sampling signal f and sampled signals h held (exact solution of Fig. 5.14).
 * @param {number[]} z @param {number[]} h @param {number} f @param {number} M @param {number} t @returns {number[]}
 */
export function outstar(z, h, f, M, t) { return z.map((zi, i) => gsd(zi, h[i], M, f, t)); }

/**
 * Passive-decay law, exact solution with f and h held: z* = f h / M, z(t) = z* + (z0 - z*) e^{-M t}.
 * @param {number[]} z @param {number} f @param {number[]} h @param {number} M @param {number} t @returns {number[]}
 */
export function passiveDecay(z, f, h, M, t) {
  const e = Math.exp(-M * t);
  return z.map((zi, i) => { const s = (f * h[i]) / M; return s + (zi - s) * e; });
}

/**
 * Winner-take-all instar (Fig. 5.17): only the winning category's row moves toward x1. Returns a new matrix.
 * @param {number[][]} Z rows = categories @param {number[]} x1 @param {number} winner @param {number} eps @param {number} t
 * @returns {number[][]}
 */
export function wtaInstar(Z, x1, winner, eps, t) {
  return Z.map((row, j) => (j === winner ? row.map((z, i) => gsd(z, x1[i], eps, 1, t)) : row.slice()));
}

/**
 * Hebb-only growth dz/dt = rate (ch02.J.1, ch05.K.4), optionally capped at max.
 * @param {{ rate: number | number[], start?: number | number[], max?: number }} o
 * @returns {{ reachesMaxAt: number, at: (t: number) => any }}
 */
export function hebbBounded({ rate, start = 0, max = Infinity }) {
  const one = (r, s, t) => Math.min(s + r * t, max);
  const vec = Array.isArray(rate);
  const at = (t) => (vec ? rate.map((r, i) => one(r, Array.isArray(start) ? start[i] : start, t)) : one(rate, start, t));
  const r0 = vec ? Math.max(...rate) : rate; const s0 = vec ? (Array.isArray(start) ? start[rate.indexOf(r0)] : start) : start;
  return { reachesMaxAt: max === Infinity ? Infinity : (max - s0) / r0, at };
}

/**
 * Two patterns (1, 0, 0) and (0, 1, 0) alternate every tau while the category is on (gate 1), the second last
 * (ch05.K.2). Exact piecewise solution.
 * @param {{ start?: number[], tau?: number, cycles?: number }} [o] @returns {number[]}
 */
export function alternation({ start = [0.2, 0.2, 0.2], tau = 0.1, cycles = 40 } = {}) {
  let z = start.slice();
  for (let c = 0; c < cycles; c++) { z = instar(z, [1, 0, 0], 1, tau); z = instar(z, [0, 1, 0], 1, tau); }
  return z;
}

/**
 * ch02.J.3: targets h_i(t) = c(t) theta_i with a fluctuating common factor and a fluctuating gate; z starts at 0.
 * Every trace is theta_i times one weighted average of c, so z_i / sum z = theta_i exactly. c and gate are [ours].
 * @param {{ theta: number[], T?: number, dt?: number }} o @returns {{ z: number[] }}
 */
export function syncPattern({ theta, T = 7, dt = 0.01 }) {
  const c = (t) => 1 + 0.8 * Math.sin(1.7 * t);
  const m = (t) => 0.6 + 0.5 * Math.cos(0.9 * t);
  const z = rk4((t, y) => y.map((v, i) => m(t) * (c(t) * theta[i] - v)), theta.map(() => 0), 0, T, dt);
  return { z };
}

/**
 * Item cells and directed traces under a pulse train (shared engine of serialList and hovland).
 * Item i of trial k gets a pulse of height 1 on [k P + i w, k P + i w + dur), with period P = (n - 1) w + W.
 * onMeasure(j, z) is called at each item onset (anticipation of item j + 1) before the step is taken.
 */
function listRun({ n, w, W, trials, a, M, dur, dt, tail, onMeasure }) {
  const P = (n - 1) * w + W;
  const T = (trials - 1) * P + (n - 1) * w + tail;
  const steps = Math.round(T / dt);
  const onsetStep = new Map();
  for (let k = 0; k < trials; k++) for (let i = 0; i < n; i++) onsetStep.set(Math.round((k * P + i * w) / dt), i);
  const inp = (i, t) => {
    const k = Math.floor((t - i * w + 1e-9) / P);
    if (k < 0 || k >= trials) return 0;
    const tt = t - k * P - i * w;
    return tt >= -1e-9 && tt < dur - 1e-9 ? 1 : 0;
  };
  const N = n + n * n;
  const deriv = (t, s, d) => {
    for (let i = 0; i < n; i++) d[i] = -a * s[i] + inp(i, t);
    for (let j = 0; j < n; j++) for (let k = 0; k < n; k++) {
      const p = n + j * n + k;
      d[p] = j === k ? 0 : M * s[j] * (s[k] - s[p]);
    }
  };
  let s = new Float64Array(N);
  const k1 = new Float64Array(N); const k2 = new Float64Array(N); const k3 = new Float64Array(N); const k4 = new Float64Array(N);
  const y = new Float64Array(N);
  const zOf = () => Array.from({ length: n }, (_, j) => Array.from(s.subarray(n + j * n, n + j * n + n)));
  for (let q = 0; q < steps; q++) {
    const t = q * dt;
    if (onMeasure && onsetStep.has(q)) onMeasure(onsetStep.get(q), s, n);
    deriv(t, s, k1);
    for (let i = 0; i < N; i++) y[i] = s[i] + (dt / 2) * k1[i];
    deriv(t + dt / 2, y, k2);
    for (let i = 0; i < N; i++) y[i] = s[i] + (dt / 2) * k2[i];
    deriv(t + dt / 2, y, k3);
    for (let i = 0; i < N; i++) y[i] = s[i] + dt * k3[i];
    deriv(t + dt, y, k4);
    const next = new Float64Array(N);
    for (let i = 0; i < N; i++) next[i] = s[i] + (dt / 6) * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i]);
    s = next;
  }
  return { z: zOf(), x: Array.from(s.subarray(0, n)) };
}

const serialCache = new Map();

/**
 * Serial learning (ch02.F.2): items A, B, C, ... presented once (or for several trials) at spacing w; returns the trace
 * matrix z[j][k] (from item j to item k) after activity has died away (tail seconds after the last onset).
 * @param {{ w: number, n?: number, W?: number, trials?: number, a?: number, M?: number, dur?: number, dt?: number, tail?: number }} o
 * @returns {{ z: number[][], x: number[] }}
 */
export function serialList({ w, n = 3, W = 0, trials = 1, a = 0.5, M = 1, dur = 0.5, dt = 0.01, tail = 40 }) {
  const key = JSON.stringify([w, n, W, trials, a, M, dur, dt, tail]);
  const hit = serialCache.get(key);
  if (hit) return hit;
  const res = Object.freeze(listRun({ n, w, W, trials, a, M, dur, dt, tail }));
  serialCache.set(key, res);
  return res;
}

const hovCache = new Map();

/**
 * Hovland toy (ch02.G.1) [ours]: n items, spacing w, rest W between the last onset and the next first onset, repeated for
 * several trials. At the onset of item j (j < n - 1) on every trial the anticipation error is 1 - z_{j,j+1} / sum_k z_{jk}
 * (1 when nothing is learned yet); errors are summed over trials per position.
 * @param {{ w: number, W: number, n?: number, trials?: number, a?: number, M?: number, dur?: number, dt?: number }} o
 * @returns {{ errors: number[], total: number }}
 */
export function hovland({ w, W, n = 8, trials = 12, a = 0.35, M = 2, dur = 0.5, dt = 0.01 }) {
  const key = JSON.stringify([w, W, n, trials, a, M, dur, dt]);
  const hit = hovCache.get(key);
  if (hit) return hit;
  const errors = new Array(n - 1).fill(0);
  const onMeasure = (j, s) => {
    if (j >= n - 1) return;
    let sum = 0;
    for (let k = 0; k < n; k++) if (k !== j) sum += s[n + j * n + k];
    errors[j] += sum > 0 ? 1 - s[n + j * n + j + 1] / sum : 1;
  };
  listRun({ n, w, W, trials, a, M, dur, dt, tail: dur, onMeasure });
  const res = Object.freeze({ errors: Object.freeze(errors), total: errors.reduce((p, v) => p + v, 0) });
  hovCache.set(key, res);
  return res;
}

/** Mulberry32: a small seeded generator (pure, reproducible). */
function seeded(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Task points: first coordinate in [lo, hi], second in [-1, 1]; label = (second > 0), inverted when flip. */
function task(rng, n, lo, hi, flip) {
  return Array.from({ length: n }, () => {
    const x1 = lo + (hi - lo) * rng(); const x2 = -1 + 2 * rng();
    return { x: [x1, x2], y: (x2 > 0) !== flip ? 1 : 0 };
  });
}

/** 2-H-1 network (tanh hidden, logistic output) trained by per-sample gradient descent on cross-entropy. */
function backprop(rng, A, B, { H, lr, epochs }) {
  const r = () => rng() * 2 - 1;
  const W1 = Array.from({ length: H }, () => [r(), r()]); const b1 = new Array(H).fill(0);
  const W2 = Array.from({ length: H }, () => r()); let b2 = 0;
  const fwd = (x) => {
    const h = W1.map((w, i) => Math.tanh(w[0] * x[0] + w[1] * x[1] + b1[i]));
    return { h, o: 1 / (1 + Math.exp(-(h.reduce((s, v, i) => s + v * W2[i], 0) + b2))) };
  };
  const train = (D) => {
    for (let e = 0; e < epochs; e++) for (const { x, y } of D) {
      const { h, o } = fwd(x); const d = o - y;
      for (let i = 0; i < H; i++) {
        const dh = d * W2[i] * (1 - h[i] * h[i]);
        W2[i] -= lr * d * h[i]; W1[i][0] -= lr * dh * x[0]; W1[i][1] -= lr * dh * x[1]; b1[i] -= lr * dh;
      }
      b2 -= lr * d;
    }
  };
  const acc = (D) => Math.round((100 * D.filter(({ x, y }) => (fwd(x).o > 0.5 ? 1 : 0) === y).length) / D.length);
  train(A); const afterA = { A: acc(A) };
  train(B);
  return { afterA, afterB: { A: acc(A), B: acc(B) } };
}

/**
 * Simplified fuzzy ARTMAP: complement coding of x scaled to [0, 1], choice T_j = |I ^ w_j| / (alpha + |w_j|), match
 * |I ^ w_j| / |I| against vigilance (baseline 0), fast learning w <- I ^ w, match tracking on a wrong label.
 */
function artmap(A, B, { alpha = 0.001, eps = 1e-6 } = {}) {
  const cats = [];
  const code = (x) => { const u = x.map((v) => (v + 1) / 2); return [...u, ...u.map((v) => 1 - v)]; };
  const and = (I, w) => I.reduce((s, v, i) => s + Math.min(v, w[i]), 0);
  const norm = (v) => v.reduce((s, x) => s + x, 0);
  const order = (I) => cats.map((c, j) => ({ j, T: and(I, c.w) / (alpha + norm(c.w)) })).sort((p, q) => q.T - p.T || p.j - q.j);
  const learn = ({ x, y }) => {
    const I = code(x); let rho = 0;
    for (const { j } of order(I)) {
      const m = and(I, cats[j].w) / norm(I);
      if (m < rho) continue;
      if (cats[j].y === y) { cats[j] = { w: cats[j].w.map((v, i) => Math.min(v, I[i])), y }; return; }
      rho = m + eps;
    }
    cats.push({ w: I, y });
  };
  const predict = (x) => { const o = order(code(x)); return o.length ? cats[o[0].j].y : -1; };
  const acc = (D) => Math.round((100 * D.filter(({ x, y }) => predict(x) === y).length) / D.length);
  A.forEach(learn); const afterA = { A: acc(A) }; const categoriesAfterA = cats.length;
  B.forEach(learn);
  return { afterA, afterB: { A: acc(A), B: acc(B) }, categoriesAfterA, categoriesAfterB: cats.length };
}

let forgettingCache = null;

/**
 * Catastrophic forgetting (ch02.L.3) [ours]: task A (x1 in [-1, 0], label x2 > 0) then task B (x1 in [0, 1], opposite
 * rule). Back propagation forgets A; the ART-like categoriser learns each task in one pass and keeps both.
 * Accuracies are training-set percentages.
 * @returns {{ backprop: { afterA: { A: number }, afterB: { A: number, B: number } },
 *   art: { afterA: { A: number }, afterB: { A: number, B: number }, categoriesAfterA: number, categoriesAfterB: number },
 *   params: object }}
 */
export function forgetting() {
  if (forgettingCache) return forgettingCache;
  const params = { seed: 1, points: 50, H: 8, lr: 0.1, epochs: 200 };
  const rng = seeded(params.seed);
  const A = task(rng, params.points, -1, 0, false);
  const B = task(rng, params.points, 0, 1, true);
  forgettingCache = Object.freeze({ backprop: backprop(rng, A, B, params), art: artmap(A, B), params });
  return forgettingCache;
}

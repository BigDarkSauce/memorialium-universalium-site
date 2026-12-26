/**
 * Computations the c02 films (station "The birth of brain theory and the equations of memory") need that the shared cmrb core
 * does not hold. Everything here is [ours]: toy models and checks built from Chapter 2's laws (docs/rebuild/cmrb-study/phase3/ch02.md),
 * labelled as our models on screen. Pure: no DOM, no clock, no Math.random (a seeded generator); ODEs by fixed-step RK4.
 *
 *   illuminant(R, L)           three-ns: luminances R·L and their ratios to the mean (ch02.B.1)
 *   serialTrace(o)             arrow-of-time: item activities and directed traces sampled through one list (ch02.F.2)
 *   predictors(n, k)           chunks: over every list of n items from k letters, can the last item, or the list so far, name the next (ch02.H.3)
 *   resonance(o)               behavioural-success: an item heard only after a later item supports it (ch02.D.2-3)
 *   chimeInverse(S1, T1, S2, T2) behaviour-brain: a habituative gate's two rates recovered from two measured outputs
 *   shuntRate / additiveRate / tankRun   the Additive and Shunting Models of one cell (ch02.K.1-2)
 *   mp(w, theta, x) / separates(points, labels, grid)   binary units and linear separability (ch02.L.1-2)
 *   forgettingSeeds(seed)      a gradient learner against a prototype categoriser on two tasks (ch02.L.3)
 *   hrm(e, B, n)               Hartline-Ratliff-Miller steady state for n identical cells (ch02.M.2)
 *   gsdGradient(z, h, M, f) / backpropGrads(o)   steepest descent local and nonlocal (ch02.J.2, ch02.U.2)
 *   ablate(I, p, drop)         the minimal anatomy of the shunting cell (ch02.T.1)
 *   rng(seed)                  a small seeded generator for case lists
 */

/** Mulberry32 (pure, reproducible). @param {number} seed @returns {() => number} */
export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const sum = (xs) => xs.reduce((s, v) => s + v, 0);

/**
 * Reflectances R under an illuminant L: luminances R_i L and ratios to their mean (ch02.B.1).
 * @param {number[]} R @param {number} L @returns {{ lum: number[], ratio: number[] }}
 */
export function illuminant(R, L) {
  const lum = R.map((r) => r * L); const mean = sum(lum) / lum.length;
  return { lum, ratio: lum.map((v) => v / mean) };
}

const traceCache = new Map();

/**
 * One presentation of a list of n items at spacing w (ch02.F.2, the same laws as learn.js serialList): item cells
 * dx_i/dt = -a x_i + I_i(t) (pulse of height 1 lasting dur at i·w), directed traces dz_jk/dt = M x_j (x_k - z_jk) from 0.
 * Samples every `every` seconds up to (n - 1) w + tail.
 * @param {{ w: number, n?: number, a?: number, M?: number, dur?: number, dt?: number, tail?: number, every?: number }} o
 * @returns {{ t: number[], x: number[][], z: number[][][], end: number[][] }} x[s][i], z[s][j][k] at sample s; end the final traces
 */
export function serialTrace({ w, n = 3, a = 0.5, M = 1, dur = 0.5, dt = 0.01, tail = 40, every = 0.1 }) {
  const key = JSON.stringify([w, n, a, M, dur, dt, tail, every]);
  if (traceCache.has(key)) return traceCache.get(key);
  const inp = (i, t) => { const u = t - i * w; return u >= -1e-9 && u < dur - 1e-9 ? 1 : 0; };
  const N = n + n * n;
  const deriv = (t, s) => {
    const d = new Float64Array(N);
    for (let i = 0; i < n; i += 1) d[i] = -a * s[i] + inp(i, t);
    for (let j = 0; j < n; j += 1) for (let k = 0; k < n; k += 1) if (j !== k) { const p = n + j * n + k; d[p] = M * s[j] * (s[k] - s[p]); }
    return d;
  };
  const T = (n - 1) * w + tail; const steps = Math.round(T / dt); const per = Math.max(1, Math.round(every / dt));
  let s = new Float64Array(N);
  const out = { t: [], x: [], z: [] };
  const snap = (q) => {
    out.t.push(q * dt); out.x.push(Array.from(s.subarray(0, n)));
    out.z.push(Array.from({ length: n }, (_, j) => Array.from(s.subarray(n + j * n, n + j * n + n))));
  };
  for (let q = 0; q < steps; q += 1) {
    if (q % per === 0) snap(q);
    const t = q * dt;
    const k1 = deriv(t, s);
    const k2 = deriv(t + dt / 2, s.map((v, i) => v + (dt / 2) * k1[i]));
    const k3 = deriv(t + dt / 2, s.map((v, i) => v + (dt / 2) * k2[i]));
    const k4 = deriv(t + dt, s.map((v, i) => v + dt * k3[i]));
    s = s.map((v, i) => v + (dt / 6) * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i]));
  }
  snap(steps);
  const res = Object.freeze({ ...out, end: out.z.at(-1) });
  traceCache.set(key, res);
  return res;
}

/** Linear interpolation of a sampled series f(s) at time t. @param {{ t: number[] }} tr @param {(s: number) => number} f @param {number} t */
export function sampleSeries(tr, f, t) {
  const h = tr.t[1] - tr.t[0]; const u = Math.min(Math.max(t / h, 0), tr.t.length - 1);
  const i = Math.min(Math.floor(u), tr.t.length - 2); const v = u - i;
  return f(i) + (f(i + 1) - f(i)) * v;
}

/**
 * Over every list of n items drawn from k letters (k^n lists): does "the item just seen" determine the next item, and
 * does "the list so far" (a chunk of the sequence) determine it? Chaining fails on a list when one letter is followed by
 * two different letters in it; the list so far never repeats inside one list, so it always does (ch02.H.3).
 * @param {number} n @param {number} k
 * @returns {{ lists: number, chainFails: number, chunkFails: number, example: string }}
 */
export function predictors(n, k) {
  const letters = 'ABCDEFGHIJ'.slice(0, k);
  let lists = 0; let chainFails = 0; let chunkFails = 0; let example = '';
  const total = k ** n;
  for (let c = 0; c < total; c += 1) {
    let v = c; let s = '';
    for (let i = 0; i < n; i += 1) { s = letters[v % k] + s; v = Math.floor(v / k); }
    lists += 1;
    const next = new Map(); let chainOk = true;
    for (let i = 0; i + 1 < n; i += 1) { const was = next.get(s[i]); if (was !== undefined && was !== s[i + 1]) chainOk = false; next.set(s[i], s[i + 1]); }
    const pre = new Map(); let chunkOk = true;
    for (let i = 0; i + 1 < n; i += 1) { const p = s.slice(0, i + 1); const was = pre.get(p); if (was !== undefined && was !== s[i + 1]) chunkOk = false; pre.set(p, s[i + 1]); }
    if (!chainOk) { chainFails += 1; if (!example) example = s; }
    if (!chunkOk) chunkFails += 1;
  }
  return { lists, chainFails, chunkFails, example };
}

const resCache = new Map();

/**
 * Our toy of an item heard late (ch02.D.2-3, ch01.S.3 in spirit): two item cells and one list chunk.
 *   dx1/dt = -a x1 + I1(t) + F c (1 - x1),  dx2/dt = -a x2 + I2(t) + F c (1 - x2),  dc/dt = -b c + G x1 x2 (1 - c).
 * Item one's input is on over [0, 0.1) s; item two's over [later, later + 0.1) (later = null: never). An item is heard
 * when its activity first reaches the threshold theta (half its range). Parameters [ours]: a = 4, b = 2, F = 8, G = 20,
 * input height 4, theta = 0.5, RK4 with dt = 0.001 over 8 s. The loop is bistable: it ignites (both items resonate) or dies away to rest.
 * @param {{ later: number | null }} o
 * @returns {{ heard1: number | null, heard2: number | null, peakAlone: number (the peak of x1 over the run), final: number, t: number[], x1: number[], x2: number[], c: number[] }}
 */
export function resonance({ later }) {
  const key = String(later);
  if (resCache.has(key)) return resCache.get(key);
  const a = 4; const b = 2; const F = 8; const G = 20; const H = 4; const theta = 0.5; const dt = 0.001; const T = 8;
  const I1 = (t) => (t >= 0 && t < 0.1 ? H : 0);
  const I2 = (t) => (later !== null && t >= later && t < later + 0.1 ? H : 0);
  const d = (t, [x1, x2, c]) => [-a * x1 + I1(t) + F * c * (1 - x1), -a * x2 + I2(t) + F * c * (1 - x2), -b * c + G * x1 * x2 * (1 - c)];
  let y = [0, 0, 0]; let heard1 = null; let heard2 = null; let peakAlone = 0;
  const out = { t: [], x1: [], x2: [], c: [] };
  const steps = Math.round(T / dt);
  for (let q = 0; q <= steps; q += 1) {
    const t = q * dt;
    if (q % 10 === 0) { out.t.push(t); out.x1.push(y[0]); out.x2.push(y[1]); out.c.push(y[2]); }
    if (heard1 === null && y[0] >= theta) heard1 = t;
    if (heard2 === null && y[1] >= theta) heard2 = t;
    peakAlone = Math.max(peakAlone, y[0]);
    const k1 = d(t, y); const k2 = d(t + dt / 2, y.map((v, i) => v + (dt / 2) * k1[i]));
    const k3 = d(t + dt / 2, y.map((v, i) => v + (dt / 2) * k2[i])); const k4 = d(t + dt, y.map((v, i) => v + dt * k3[i]));
    y = y.map((v, i) => v + (dt / 6) * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i]));
  }
  const res = Object.freeze({ heard1, heard2, peakAlone, final: y[0], ...out });
  resCache.set(key, res);
  return res;
}

/**
 * The habituative gate's steady output T = A B S/(A + S) (gate.js) read backwards: 1/T = 1/(B S) + 1/(A B) is a line in 1/S
 * with slope 1/B and intercept 1/(A B), so two measured outputs fix both rates.
 * @param {number} S1 @param {number} T1 @param {number} S2 @param {number} T2 @returns {{ A: number, B: number }}
 */
export function chimeInverse(S1, T1, S2, T2) {
  const m = (1 / T1 - 1 / T2) / (1 / S1 - 1 / S2); const c = 1 / T1 - m / S1;
  const B = 1 / m; return { A: 1 / (B * c), B };
}

/**
 * Rate of one shunting cell (Figure 2.10 with lumped inputs): dx/dt = -A x + (B - C x) exc - (E x + F) inh.
 * @param {number} x @param {{ A: number, B: number, C: number, E: number, F: number }} p @param {number} exc @param {number} inh
 */
export const shuntRate = (x, { A, B, C, E, F }, exc, inh) => -A * x + (B - C * x) * exc - (E * x + F) * inh;
/** The Additive Model of the same cell (Figure 2.9): dx/dt = -A x + B exc - F inh (the case C = E = 0). */
export const additiveRate = (x, { A, B, F }, exc, inh) => -A * x + B * exc - F * inh;

/**
 * A cell driven by excitation exc(t) and inhibition inh(t) under either model, by RK4 (dt) for T seconds from x0.
 * @param {'shunting' | 'additive'} model @param {object} p @param {(t: number) => number} exc @param {(t: number) => number} inh
 * @param {{ T: number, dt?: number, x0?: number }} o @returns {{ min: number, max: number, end: number }}
 */
export function tankRun(model, p, exc, inh, { T, dt = 0.005, x0 = 0 }) {
  const r = model === 'shunting' ? shuntRate : additiveRate;
  const d = (t, x) => r(x, p, exc(t), inh(t));
  let x = x0; let min = x0; let max = x0;
  for (let q = 0; q < Math.round(T / dt); q += 1) {
    const t = q * dt; const k1 = d(t, x); const k2 = d(t + dt / 2, x + (dt / 2) * k1); const k3 = d(t + dt / 2, x + (dt / 2) * k2); const k4 = d(t + dt, x + dt * k3);
    x += (dt / 6) * (k1 + 2 * k2 + 2 * k3 + k4); min = Math.min(min, x); max = Math.max(max, x);
  }
  return { min, max, end: x };
}

/** McCulloch-Pitts unit (ch02.L.1): sgn(Σ w_j x_j - theta) in {+1, 0, -1}. */
export function mp(w, theta, x) { const v = sum(w.map((wj, j) => wj * x[j])) - theta; return v > 0 ? 1 : v < 0 ? -1 : 0; }

/**
 * Does any (w1, w2, theta) on a grid separate the points (label 1: w·x > theta, label 0: w·x < theta)?
 * @param {number[][]} points @param {number[]} labels @param {number[]} grid values tried for each of w1, w2, theta
 * @returns {{ found: [number, number, number] | null, tried: number }}
 */
export function separates(points, labels, grid) {
  let tried = 0;
  for (const w1 of grid) for (const w2 of grid) for (const th of grid) {
    tried += 1;
    if (points.every((p, i) => { const v = w1 * p[0] + w2 * p[1] - th; return labels[i] ? v > 0 : v < 0; })) return { found: [w1, w2, th], tried };
  }
  return { found: null, tried };
}

/** Task points: first coordinate in [lo, hi], second in [-1, 1]; label = second > 0, flipped when flip. */
function task(r, n, lo, hi, flip) {
  return Array.from({ length: n }, () => { const x = [lo + (hi - lo) * r(), -1 + 2 * r()]; return { x, y: (x[1] > 0) !== flip ? 1 : 0 }; });
}

const forgetCache = new Map();

/**
 * Catastrophic forgetting, our toy over a seed (ch02.L.3): task A (first coordinate in [-1, 0], label: second above 0),
 * then task B (first coordinate in [0, 1], the opposite rule), 40 points each.
 * A logistic unit trained by gradient descent (rate 0.5, 300 epochs per task) against a prototype categoriser that opens a
 * new category whenever the nearest one is farther than 0.5 or names the wrong label, and otherwise moves it a quarter of
 * the way to the point. Accuracies are percentages on the training points.
 * @param {number} seed @returns {{ grad: { aAfterA: number, aAfterB: number, bAfterB: number }, proto: { aAfterA: number, aAfterB: number, bAfterB: number, cats: number } }}
 */
export function forgettingSeeds(seed) {
  if (forgetCache.has(seed)) return forgetCache.get(seed);
  const r = rng(seed); const A = task(r, 40, -1, 0, false); const B = task(r, 40, 0, 1, true);
  const pct = (D, f) => Math.round((100 * D.filter((p) => f(p.x) === p.y).length) / D.length);
  let w = [r() - 0.5, r() - 0.5]; let b = 0;
  const out = (x) => 1 / (1 + Math.exp(-(w[0] * x[0] + w[1] * x[1] + b)));
  const train = (D) => { for (let e = 0; e < 300; e += 1) for (const p of D) { const g = out(p.x) - p.y; w = [w[0] - 0.5 * g * p.x[0], w[1] - 0.5 * g * p.x[1]]; b -= 0.5 * g; } };
  const gradPred = (x) => (out(x) > 0.5 ? 1 : 0);
  train(A); const gA = pct(A, gradPred); train(B);
  const grad = { aAfterA: gA, aAfterB: pct(A, gradPred), bAfterB: pct(B, gradPred) };
  const cats = [];
  const near = (x) => { let best = -1; let bd = Infinity; cats.forEach((c, i) => { const dd = Math.hypot(c.c[0] - x[0], c.c[1] - x[1]); if (dd < bd) { bd = dd; best = i; } }); return { best, bd }; };
  const learn = (p) => { const { best, bd } = near(p.x); if (best < 0 || bd > 0.5 || cats[best].y !== p.y) cats.push({ c: p.x.slice(), y: p.y }); else cats[best].c = cats[best].c.map((v, d) => v + 0.25 * (p.x[d] - v)); };
  const protoPred = (x) => cats[near(x).best].y;
  A.forEach(learn); const pA = pct(A, protoPred); B.forEach(learn);
  const res = Object.freeze({ grad, proto: { aAfterA: pA, aAfterB: pct(A, protoPred), bAfterB: pct(B, protoPred), cats: cats.length } });
  forgetCache.set(seed, res);
  return res;
}

/**
 * Hartline-Ratliff-Miller at steady state (Figure 2.13) for n identical cells, threshold 0 and the time average equal to
 * h/A with A = 1: h = e - (n - 1) B h, so h = e/(1 + (n - 1) B). Returned with the fixed point reached by iterating the law.
 * @param {number} e @param {number} B @param {number} n @returns {{ closed: number, iterated: number }}
 */
export function hrm(e, B, n) {
  let h = e; for (let k = 0; k < 400; k += 1) h = 0.5 * h + 0.5 * Math.max(0, e - (n - 1) * B * Math.max(0, h));
  return { closed: e / (1 + (n - 1) * B), iterated: h };
}

/**
 * Gated steepest descent as a gradient: dz/dt = M f (h - z) = -d/dz [M f (h - z)²/2]; returns the law's rate and the
 * numerical negative gradient of that local error.
 */
export function gsdGradient(z, h, M, f) {
  const E = (q) => (M * f * (h - q) ** 2) / 2; const e = 1e-6;
  return { rate: M * f * (h - z), grad: -(E(z + e) - E(z - e)) / (2 * e) };
}

/**
 * A two-layer linear chain y = w2 · (w1 · x) with error (target - y)²/2: the gradient for the hidden weight w1 needs w2 and
 * the output error, both held elsewhere (back propagation's nonlocal transport).
 * @param {{ x: number, w1: number, w2: number, target: number }} o @returns {{ dw1: number, dw2: number }}
 */
export function backpropGrads({ x, w1, w2, target }) {
  const hdn = w1 * x; const err = target - w2 * hdn;
  return { dw1: err * w2 * x, dw2: err * hdn };
}

/**
 * The feedforward shunting cell with parts removed (ch02.T.1, the method of minimal anatomies):
 *   full: dx_i/dt = -A x_i + (B - x_i) I_i - x_i Σ_{k≠i} I_k  ->  x_i = B I_i/(A + I)
 *   'ceiling' (excitation without its gain B - x_i): x_i = (B I_i)/(A + Σ_{k≠i} I_k)
 *   'surround' (no off-surround): x_i = B I_i/(A + I_i)
 * @param {number[]} I @param {{ A: number, B: number }} p @param {'none' | 'ceiling' | 'surround'} drop @returns {number[]}
 */
export function ablate(I, { A, B }, drop) {
  const tot = sum(I);
  if (drop === 'ceiling') return I.map((v) => (B * v) / (A + tot - v));
  if (drop === 'surround') return I.map((v) => (B * v) / (A + v));
  return I.map((v) => (B * v) / (A + tot));
}

/**
 * The run of learn.js syncPattern (ch02.J.3) sampled through time: targets c(t) θ_i with c = 1 + 0.8 sin 1.7t and gate
 * m = 0.6 + 0.5 cos 0.9t (the same toy functions), traces from 0, RK4 with step dt. Samples every `every` seconds.
 * @param {{ theta: number[], T?: number, dt?: number, every?: number }} o
 * @returns {{ t: number[], z: number[][], c: number[], m: number[] }}
 */
export function syncTrace({ theta, T = 7, dt = 0.01, every = 0.05 }) {
  const c = (t) => 1 + 0.8 * Math.sin(1.7 * t); const m = (t) => 0.6 + 0.5 * Math.cos(0.9 * t);
  const d = (t, y) => y.map((v, i) => m(t) * (c(t) * theta[i] - v));
  let y = theta.map(() => 0); const out = { t: [], z: [], c: [], m: [] };
  const steps = Math.round(T / dt); const per = Math.max(1, Math.round(every / dt));
  for (let q = 0; q <= steps; q += 1) {
    const t = q * dt;
    if (q % per === 0) { out.t.push(t); out.z.push(y.slice()); out.c.push(c(t)); out.m.push(m(t)); }
    if (q === steps) break;
    const k1 = d(t, y); const k2 = d(t + dt / 2, y.map((v, i) => v + (dt / 2) * k1[i]));
    const k3 = d(t + dt / 2, y.map((v, i) => v + (dt / 2) * k2[i])); const k4 = d(t + dt, y.map((v, i) => v + dt * k3[i]));
    y = y.map((v, i) => v + (dt / 6) * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i]));
  }
  return out;
}

/**
 * One cell under either model driven by excitation and inhibition schedules, sampled every `every` seconds (RK4, dt).
 * @param {'shunting' | 'additive'} model @param {object} p @param {(t: number) => number} exc @param {(t: number) => number} inh
 * @param {{ T: number, dt?: number, every?: number, x0?: number }} o @returns {{ t: number[], x: number[] }}
 */
export function tankSeries(model, p, exc, inh, { T, dt = 0.005, every = 0.05, x0 = 0 }) {
  const r = model === 'shunting' ? shuntRate : additiveRate; const d = (t, x) => r(x, p, exc(t), inh(t));
  let x = x0; const out = { t: [], x: [] }; const steps = Math.round(T / dt); const per = Math.max(1, Math.round(every / dt));
  for (let q = 0; q <= steps; q += 1) {
    const t = q * dt; if (q % per === 0) { out.t.push(t); out.x.push(x); }
    if (q === steps) break;
    const k1 = d(t, x); const k2 = d(t + dt / 2, x + (dt / 2) * k1); const k3 = d(t + dt / 2, x + (dt / 2) * k2); const k4 = d(t + dt, x + dt * k3);
    x += (dt / 6) * (k1 + 2 * k2 + 2 * k3 + k4);
  }
  return out;
}

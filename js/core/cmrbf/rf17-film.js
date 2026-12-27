/**
 * Station rf17 (CMRB foundations, "Waves, Fourier analysis and filters"): the few computations its films need beyond
 * fourier.js, integral.js and linalg.js. Pure: no DOM, no random source, no clock. Each is checked in tests/cinema-rf17.test.mjs.
 *
 *   harmonicAmps(wave, N, H)       amplitudes 2|X_k|/N, k = 1..H, of one period of wave(θ) sampled N times (θ = 2π n/N)
 *   clip(c)                        a sinusoid squeezed at ±c: θ ↦ max(−c, min(c, sin θ))
 *   squareEnergyLeft(N)            mean-square error of the square wave's partial sum to harmonic N: 1 − Σ b_k²/2
 *   dogWeighted(k, sc, ss, w)      e^{−k² sc²/2} − w e^{−k² ss²/2}: a centre minus a surround of weight w
 *   peakSearch(f, lo, hi)          the k of the largest f(k) on [lo, hi], by a fine scan and golden-section refinement
 *   dogKernel(sc, ss, w, m)        the DOG sampled at x = −m..m (unit-area Gaussians, the surround weighted w)
 *   widthProduct(g, G, T, W, n)    σ_t σ_ω of |g|² and |G|² by the midpoint rule over [−T, T] and [−W, W]
 *   fourierAt(g, w, T, n)          ∫ g(t) cos(w t) dt over [−T, T] (an even g's transform), by the midpoint rule
 */

function int(name, v, lo = 1) {
  if (!(Number.isInteger(v) && v >= lo)) throw new RangeError(`${name} must be an integer >= ${lo}, got ${v}`);
}

/**
 * The 200 Hz component of max(0, sum) for unit-amplitude tones of 400, 600 and 800 Hz: the amplitude 2|c₁| over one 5 ms
 * period, sampled N times (θ = 2π n/N, so θ advances 2π per 5 ms and the tones are harmonics 2, 3 and 4). phase 0 gives
 * sine phases, π/2 cosine phases. Settled to four digits by N = 1024 (0.3793 sine, 0.3953 cosine; within 1e-5 of N = 8192 and 65536).
 * @param {number} phase @param {number} [N] @returns {number}
 */
export function rectifiedFundamental(phase, N = 1024) {
  return harmonicAmps((t) => Math.max(0, Math.sin(2 * t + phase) + Math.sin(3 * t + phase) + Math.sin(4 * t + phase)), N, 1)[0];
}

/** @param {(theta: number) => number} wave @param {number} [N] @param {number} [H] @returns {number[]} */
export function harmonicAmps(wave, N = 256, H = 7) {
  int('N', N, 4); int('H', H);
  if (H >= N / 2) throw new RangeError('H must be below N/2');
  const xs = Array.from({ length: N }, (_, n) => wave((2 * Math.PI * n) / N));
  return Array.from({ length: H }, (_, i) => {
    const k = i + 1; let re = 0; let im = 0;
    for (let n = 0; n < N; n += 1) { const a = (-2 * Math.PI * k * n) / N; re += xs[n] * Math.cos(a); im += xs[n] * Math.sin(a); }
    return (2 * Math.hypot(re, im)) / N;
  });
}

/** @param {number} c the fret's reach (0 < c) @returns {(theta: number) => number} */
export function clip(c) {
  if (!(c > 0)) throw new RangeError(`c must be positive, got ${c}`);
  return (t) => Math.max(-c, Math.min(c, Math.sin(t)));
}

/** @param {number} N odd harmonic limit */
export function squareEnergyLeft(N) {
  int('N', N);
  let s = 0;
  for (let k = 1; k <= N; k += 2) s += (4 / (Math.PI * k)) ** 2 / 2;
  return 1 - s;
}

/** @param {number} k @param {number} sc @param {number} ss @param {number} w */
export function dogWeighted(k, sc, ss, w) {
  if (!(sc > 0 && ss > 0)) throw new RangeError('widths must be positive');
  return Math.exp(-(k * k * sc * sc) / 2) - w * Math.exp(-(k * k * ss * ss) / 2);
}

/** @param {(k: number) => number} f @param {number} lo @param {number} hi @returns {{ at: number, value: number }} */
export function peakSearch(f, lo, hi) {
  if (!(hi > lo)) throw new RangeError('hi must exceed lo');
  const n = 2000; const h = (hi - lo) / n; let best = 0;
  for (let i = 1; i <= n; i += 1) if (f(lo + i * h) > f(lo + best * h)) best = i;
  let a = lo + Math.max(0, best - 1) * h; let b = lo + Math.min(n, best + 1) * h;
  const g = (Math.sqrt(5) - 1) / 2;
  for (let it = 0; it < 200 && b - a > 1e-13; it += 1) { const x1 = b - g * (b - a); const x2 = a + g * (b - a); if (f(x1) < f(x2)) a = x1; else b = x2; }
  const at = (a + b) / 2;
  return { at, value: f(at) };
}

/** @param {number} sc @param {number} ss @param {number} w @param {number} m half-width in samples */
export function dogKernel(sc, ss, w, m) {
  int('m', m, 0);
  const gs = (x, s) => Math.exp(-(x * x) / (2 * s * s)) / (s * Math.sqrt(2 * Math.PI));
  return Array.from({ length: 2 * m + 1 }, (_, i) => { const x = i - m; return gs(x, sc) - w * gs(x, ss); });
}

/** @param {(t: number) => number} g an even function @param {number} w @param {number} T @param {number} [n] */
export function fourierAt(g, w, T, n = 4000) {
  int('n', n);
  const h = (2 * T) / n; let s = 0;
  for (let i = 0; i < n; i += 1) { const t = -T + (i + 0.5) * h; s += g(t) * Math.cos(w * t); }
  return s * h;
}

/**
 * Spread in time times spread in frequency: σ_t² = ∫t²|g|²/∫|g|², σ_ω² = ∫ω²|G|²/∫|G|². A Gaussian gives 0.5, the least.
 * @param {(t: number) => number} g @param {(w: number) => number} G @param {number} T @param {number} W @param {number} [n]
 */
export function widthProduct(g, G, T, W, n = 4000) {
  int('n', n);
  const spread = (f, L) => { const h = (2 * L) / n; let m0 = 0; let m2 = 0; for (let i = 0; i < n; i += 1) { const x = -L + (i + 0.5) * h; const p = f(x) ** 2; m0 += p; m2 += x * x * p; } return Math.sqrt(m2 / m0); };
  return spread(g, T) * spread(G, W);
}

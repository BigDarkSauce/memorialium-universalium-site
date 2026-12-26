/**
 * Waves, Fourier analysis and filters (CMRB foundations, station rf17 `fourier`; also rf22, rf23, rf25). Pure: no DOM, no random
 * source, no clock. Binding decision (plan section 5): integral.js owns `convolve`; it is re-exported here, not redefined.
 *
 *   sinusoid(t, { A, f, phase })   A sin(2 pi f t + phase)
 *   beat(f1, f2)                   |f1 - f2|: 440 and 444 Hz beat 4 times a second
 *   squareCoef(k)                  sine coefficient of the unit square wave: 4/(pi k) for odd k, 0 for even
 *   partialSquare(x, N)            sum over odd k <= N of 4/(pi k) sin(k x)
 *   gibbsPeak(N)                   { value, at }: the first maximum of the partial sum, by search (1.2732 ... 1.1790)
 *   inner(f, g, n, a, b)           midpoint-rule integral of f g on [a, b] (default [0, 2 pi])
 *   dft(x), idft(X)                the discrete Fourier transform X_k = sum x_n e^{-2 pi i k n/N} and its inverse
 *   magnitudes(X)                  |X_k|
 *   parseval(x)                    { time: sum x^2, spectrum: sum |X_k|^2 / N }
 *   dftCost(N)                     { direct: N^2, fft: N log2 N } complex multiplications
 *   convolve(s, k, { edge })       (from integral.js)
 *   movingAverageGain(N, f)        |sin(pi f N)/(N sin(pi f))|: 0.8727, 0.5393, 0, 0.3333 for N = 3 at f = 0.1, 0.2, 1/3, 0.5
 *   lowPass(f, tau)                first-order low-pass { gain, phaseDeg }: 0.7071 and -45 at 1/(2 pi tau)
 *   dogResponse(k, sc, ss)         balanced difference of Gaussians in frequency: e^{-k^2 sc^2/2} - e^{-k^2 ss^2/2}
 *   dogPeak(sc, ss)                sqrt(2 ln(r^2)/(r^2 - 1))/sc, r = ss/sc: 0.7412 for widths 1 and 3
 *   alias(f, fs)                   the frequency a sampled tone shows: 900 Hz at fs 1000 shows as 100 Hz
 *   nyquistCpd(spacingArcmin)      30 / spacing: 60 cycles per degree for 0.5 arcmin
 */
export { convolve } from './integral.js';

/** @typedef {{ re: number, im: number }} Complex */

const CACHE_LIMIT = 256;
function positive(name, v) {
  if (!(Number.isFinite(v) && v > 0)) throw new RangeError(`${name} must be a positive number, got ${v}`);
}

/** @param {number} t @param {{ A?: number, f?: number, phase?: number }} [o] */
export function sinusoid(t, { A = 1, f = 1, phase = 0 } = {}) {
  return A * Math.sin(2 * Math.PI * f * t + phase);
}

/** Beat rate of two tones (the loudness swells): the difference of the frequencies. */
export function beat(f1, f2) {
  positive('f1', f1); positive('f2', f2);
  return Math.abs(f1 - f2);
}

/** Sine coefficient b_k of the square wave sign(sin x). @param {number} k (>= 1) */
export function squareCoef(k) {
  if (!(Number.isInteger(k) && k >= 1)) throw new RangeError(`k must be an integer >= 1, got ${k}`);
  return k % 2 ? 4 / (Math.PI * k) : 0;
}

/** Partial Fourier sum of the square wave with harmonics up to N. @param {number} x @param {number} N */
export function partialSquare(x, N) {
  let s = 0;
  for (let k = 1; k <= N; k += 2) s += (4 / (Math.PI * k)) * Math.sin(k * x);
  return s;
}

const gibbsCache = new Map();
/**
 * First local maximum of partialSquare(., N) on (0, pi/2], found by a fine scan and golden-section refinement (not from the
 * closed form t = pi/(N + 1), which the tests use as an independent check). Peaks 1.2732, 1.2004, 1.1823, 1.1791, 1.1790
 * for N = 1, 3, 9, 49, 199.
 * @param {number} N odd harmonic limit (>= 1) @returns {{ value: number, at: number }}
 */
export function gibbsPeak(N) {
  if (!(Number.isInteger(N) && N >= 1)) throw new RangeError(`N must be an integer >= 1, got ${N}`);
  if (gibbsCache.has(N)) return gibbsCache.get(N);
  const f = (x) => partialSquare(x, N);
  const steps = 64 * (N + 1);
  const h = Math.PI / 2 / steps;
  let i = 1;
  while (i < steps && f((i + 1) * h) > f(i * h)) i++;
  let a = (i - 1) * h; let b = Math.min(Math.PI / 2, (i + 1) * h);
  const g = (Math.sqrt(5) - 1) / 2;
  for (let it = 0; it < 200 && b - a > 1e-14; it++) {
    const x1 = b - g * (b - a); const x2 = a + g * (b - a);
    if (f(x1) < f(x2)) a = x1; else b = x2;
  }
  const at = (a + b) / 2;
  const out = Object.freeze({ value: f(at), at });
  if (gibbsCache.size >= CACHE_LIMIT) gibbsCache.delete(gibbsCache.keys().next().value);
  gibbsCache.set(N, out);
  return out;
}

/**
 * Inner product of two functions by the midpoint rule. sin 2t . sin 3t = 0, sin 2t . sin 2t = pi on [0, 2 pi].
 * @param {(t: number) => number} f @param {(t: number) => number} g @param {number} [n] @param {number} [a] @param {number} [b]
 */
export function inner(f, g, n = 4096, a = 0, b = 2 * Math.PI) {
  if (!(Number.isInteger(n) && n >= 1)) throw new RangeError(`n must be an integer >= 1, got ${n}`);
  const h = (b - a) / n;
  let s = 0;
  for (let i = 0; i < n; i++) { const t = a + (i + 0.5) * h; s += f(t) * g(t); }
  return s * h;
}

/** Discrete Fourier transform by its definition (O(N^2)). @param {number[]} x @returns {Complex[]} */
export function dft(x) {
  const N = x.length;
  return Array.from({ length: N }, (_, k) => {
    let re = 0; let im = 0;
    for (let n = 0; n < N; n++) {
      const a = (-2 * Math.PI * k * n) / N;
      re += x[n] * Math.cos(a); im += x[n] * Math.sin(a);
    }
    return { re, im };
  });
}

/** Inverse DFT; returns the real parts (exact for spectra of real signals). @param {Complex[]} X @returns {number[]} */
export function idft(X) {
  const N = X.length;
  return Array.from({ length: N }, (_, n) => {
    let re = 0;
    for (let k = 0; k < N; k++) {
      const a = (2 * Math.PI * k * n) / N;
      re += X[k].re * Math.cos(a) - X[k].im * Math.sin(a);
    }
    return re / N;
  });
}

/** @param {Complex[]} X @returns {number[]} */
export function magnitudes(X) {
  return X.map(({ re, im }) => Math.hypot(re, im));
}

/** Energy in time and from the spectrum (Parseval: equal). @param {number[]} x */
export function parseval(x) {
  const time = x.reduce((a, v) => a + v * v, 0);
  const spectrum = magnitudes(dft(x)).reduce((a, m) => a + m * m, 0) / x.length;
  return { time, spectrum };
}

/** Operation counts: 1048576 against 10240 for N = 1024. @param {number} N a power of two */
export function dftCost(N) {
  if (!(Number.isInteger(N) && N >= 1 && (N & (N - 1)) === 0)) throw new RangeError(`N must be a power of two, got ${N}`);
  return { direct: N * N, fft: N * Math.log2(N) };
}

/** Gain of an N-point moving average at f cycles per sample. @param {number} N @param {number} f */
export function movingAverageGain(N, f) {
  if (!(Number.isInteger(N) && N >= 1)) throw new RangeError(`N must be an integer >= 1, got ${N}`);
  const s = Math.sin(Math.PI * f);
  if (Math.abs(s) < 1e-15) return 1;
  return Math.abs(Math.sin(Math.PI * f * N) / (N * s));
}

/**
 * First-order low-pass tau dy/dt = x - y at frequency f: gain 1/sqrt(1 + (2 pi f tau)^2), phase -atan(2 pi f tau).
 * tau = 10 ms: 0.8467 and -32.14 degrees at 10 Hz, 0.1572 and -80.96 at 100 Hz.
 * @param {number} f @param {number} tau
 */
export function lowPass(f, tau) {
  positive('tau', tau);
  const w = 2 * Math.PI * f * tau;
  return { gain: 1 / Math.sqrt(1 + w * w), phaseDeg: (-Math.atan(w) * 180) / Math.PI };
}

/**
 * Frequency response of a balanced difference of Gaussians (centre and surround of equal area, so zero at k = 0).
 * Widths 1 and 3: 0.0000, 0.0390, 0.5578, 0.5954, 0.1353 at k = 0, 0.1, 0.5, 1, 2.
 * @param {number} k angular spatial frequency @param {number} sc centre width @param {number} ss surround width
 */
export function dogResponse(k, sc, ss) {
  positive('sc', sc); positive('ss', ss);
  return Math.exp(-(k * k * sc * sc) / 2) - Math.exp(-(k * k * ss * ss) / 2);
}

/** Preferred frequency of the balanced DOG, from setting the derivative to zero. @param {number} sc @param {number} ss (> sc) */
export function dogPeak(sc, ss) {
  positive('sc', sc);
  if (!(ss > sc)) throw new RangeError('the surround must be wider than the centre');
  const r2 = (ss / sc) ** 2;
  return Math.sqrt((2 * Math.log(r2)) / (r2 - 1)) / sc;
}

/** Apparent frequency of a tone f sampled at fs (folding about multiples of fs/2). @param {number} f @param {number} fs */
export function alias(f, fs) {
  positive('fs', fs);
  if (!(f >= 0)) throw new RangeError(`f must be >= 0, got ${f}`);
  const r = ((f % fs) + fs) % fs;
  return r > fs / 2 ? fs - r : r;
}

/** Nyquist limit in cycles per degree for samples spacingArcmin apart (two samples per cycle, 60 arcmin per degree). */
export function nyquistCpd(spacingArcmin) {
  positive('spacingArcmin', spacingArcmin);
  return 60 / (2 * spacingArcmin);
}

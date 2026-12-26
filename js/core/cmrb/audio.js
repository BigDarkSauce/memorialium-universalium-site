/**
 * Hearing of Conscious Mind, Resonant Brain (book `cmrb`): Chapter 12, sections K to S (Figures 12.17-12.29). Equations and
 * numbers as corrected in docs/rebuild/cmrb-study/phase3/ch12.md.
 *
 *   harmonics (ch12.L.1)   f_n = n f0; on a log2 axis log2(n): 0, 1, 1.585, 2 (gaps 1, 0.585, 0.415 shrink), the same for
 *                          every f0, which is why a harmonic template can slide along a log spectrum
 *   ITD (ch12.O.1)         path / c: 0.2 m / 343 m/s = 0.583 ms; phase unambiguous while half a period exceeds it
 *                          (below 1/(2 ITD) = 858 Hz) [ours]; Woodworth r(theta + sin theta)/c, r = 0.0875 m [ext]
 *   SPINET (Fig 12.20)     level 6 harmonic weighting on a log frequency axis, level 7 summation and competition: the pitch
 *                          cell whose harmonic sieve catches most spectral energy wins. Our sieve [ours]: score(p) =
 *                          sum_k a_k exp(-d_k^2 / (2 tol^2)) / n_k^decay, d_k = log2(f_k / (n_k p)), n_k = round(f_k / p)
 *   pitch shift (Fig 12.21) f_n = n f0 + Delta (Schouten 1962; Patterson and Wightman 1976); first-order rule of de Boer
 *                          [ext]: pitch = centre component / its harmonic number (1120/11 = 101.8 Hz for f0 = 100, Delta = 20);
 *                          maximally ambiguous at Delta = l f0, l = 1/2, 3/2, ...
 *   ARTSTREAM (Figs 12.18-12.19)  strip map with asymmetric competition: strip 1 picks a pitch, its top-down on-centre keeps
 *                          that pitch's harmonics (exclusive allocation), the frequencies it suppresses are released to
 *                          strip 2, which picks the next pitch, and so on
 *   NormNet (Fig 12.26)    on a log axis a scaling is a translation: x_normalized = log2 f - log2 f_anchor [ours: notation];
 *                          Peterson and Barney (1952) "hot": F2 spread 0.330 octave raw, 0.167 from F1 as anchor
 *   SpaN (Fig 12.28)       Weber-law code [ours: Gaussian on ln n, sd 0.2]: d' = ln(b/a)/(sd sqrt 2), proportion Phi(d')
 *   ESpaN (Fig 12.29)      place value as What-to-Where fusion: "seven" picks the seven strip, "ty" the tens stream; their
 *                          intersection codes 70
 *   Zeno (ch12.S.3)        1/2 + 1/4 + ... + 1/2^n = 1 - 2^-n
 *
 * Pure: no DOM, no clock, no randomness. Sieve results are cached.
 */

const SPEED_OF_SOUND = 343; // m/s
const HEAD_RADIUS = 0.0875; // m [ext: Woodworth's formula]
const CACHE_LIMIT = 128;
const sieveCache = new Map();

/**
 * @param {number} f0 @param {number} n
 * @returns {{freqs: number[], log2: number[], gaps: number[]}} frequencies, log2 positions relative to f0, and the gaps
 */
export function harmonics(f0, n) {
  const freqs = Array.from({ length: n }, (_, k) => (k + 1) * f0);
  const log2 = freqs.map((f) => Math.log2(f / f0));
  return { freqs, log2, gaps: log2.slice(1).map((v, k) => v - log2[k]) };
}

/** Interaural time difference (s) for a path difference (m). @param {number} path @param {number} [c] @returns {number} */
export function itd(path, c = SPEED_OF_SOUND) {
  return path / c;
}

/** Highest frequency whose half period exceeds the ITD: 1/(2 ITD). @param {number} itdS @returns {number} */
export function phaseLimit(itdS) {
  return 1 / (2 * itdS);
}

/** Woodworth's ITD r(theta + sin theta)/c. @param {number} theta radians @param {number} [r] @param {number} [c] @returns {number} */
export function woodworth(theta, r = HEAD_RADIUS, c = SPEED_OF_SOUND) {
  return (r * (theta + Math.sin(theta))) / c;
}

/** f_n = n f0 + Delta. @param {number} f0 @param {number} delta @param {number[]} ns @returns {number[]} */
export function shiftedComplex(f0, delta, ns) {
  return ns.map((n) => n * f0 + delta);
}

/**
 * First-order rule of de Boer: pitch = centre component / its harmonic number, the number being the centre over the spacing,
 * rounded. When the centre sits halfway between two harmonic numbers the complex is ambiguous and both are given.
 * @param {number[]} comps equally spaced components, ascending
 * @returns {{pitch: number, n: number, ambiguous: boolean, candidates: number[]}}
 */
export function deBoerPitch(comps) {
  if (comps.length < 2) throw new RangeError('need at least two components');
  const spacing = (comps.at(-1) - comps[0]) / (comps.length - 1);
  const centre = comps[Math.floor((comps.length - 1) / 2) + (comps.length % 2 === 0 ? 1 : 0)];
  const ratio = centre / spacing;
  const frac = ratio - Math.floor(ratio);
  const ambiguous = Math.abs(frac - 0.5) < 0.05;
  const n = Math.round(ratio);
  const candidates = ambiguous ? [centre / Math.floor(ratio), centre / Math.ceil(ratio)] : [centre / n];
  return { pitch: centre / n, n, ambiguous, candidates };
}

function sieveScore(comps, p, tol, nmax, decay) {
  let s = 0;
  for (const c of comps) {
    const n = Math.max(1, Math.round(c.f / p));
    if (n > nmax) continue;
    const d = Math.log2(c.f / (n * p)) / tol;
    s += (c.a * Math.exp(-0.5 * d * d)) / n ** decay;
  }
  return s;
}

/**
 * The harmonic sieve [ours, after SPINET levels 6-7]: scan candidate pitches on a log grid (one cent), refine the winner.
 * @param {Array<number | {f: number, a?: number}>} components frequencies (Hz) or {f, a} with amplitude a
 * @param {{lo?: number, hi?: number, tol?: number, nmax?: number, decay?: number}} [o] pitch range (Hz), tolerance (octaves),
 *   largest harmonic number, harmonic weight exponent
 * @returns {{pitch: number, score: number}}
 */
export function sieve(components, o = {}) {
  const { lo = 50, hi = 500, tol = 0.03, nmax = 16, decay = 0.5 } = o;
  const comps = components.map((c) => (typeof c === 'number' ? { f: c, a: 1 } : { f: c.f, a: c.a ?? 1 }));
  const key = JSON.stringify([comps, lo, hi, tol, nmax, decay]);
  const hit = sieveCache.get(key);
  if (hit) return hit;
  const steps = Math.round(1200 * Math.log2(hi / lo));
  let best = lo; let bestS = -1;
  for (let s = 0; s <= steps; s++) {
    const p = lo * 2 ** (s / 1200);
    const sc = sieveScore(comps, p, tol, nmax, decay);
    if (sc > bestS + 1e-12) { bestS = sc; best = p; }
  }
  for (let s = -100; s <= 100; s++) { // refine to 0.01 cent around the grid winner
    const p = best * 2 ** (s / 120000);
    const sc = sieveScore(comps, p, tol, nmax, decay);
    if (sc > bestS) { bestS = sc; best = p; }
  }
  const out = Object.freeze({ pitch: best, score: bestS });
  if (sieveCache.size >= CACHE_LIMIT) sieveCache.delete(sieveCache.keys().next().value);
  sieveCache.set(key, out);
  return out;
}

/**
 * ARTSTREAM strip competition [ours: discrete steps]: strip 1 chooses the sieve winner and keeps the components within
 * `claim` octaves of its harmonics; the rest are released to strip 2, and so on until the strips or the components run out.
 * @param {number[]} components frequencies (Hz)
 * @param {{strips?: number, claim?: number, lo?: number, hi?: number}} [o]
 * @returns {Array<{strip: number, pitch: number, members: number[]}>}
 */
export function streams(components, o = {}) {
  const { strips = 3, claim = 0.02, lo, hi } = o;
  let rest = [...components];
  const out = [];
  for (let s = 1; s <= strips && rest.length > 0; s++) {
    const { pitch } = sieve(rest, { lo, hi });
    const fits = (f) => Math.abs(Math.log2(f / (Math.max(1, Math.round(f / pitch)) * pitch))) < claim;
    const members = rest.filter(fits);
    if (members.length === 0) break;
    out.push({ strip: s, pitch, members });
    rest = rest.filter((f) => !fits(f));
  }
  return out;
}

/** log2(f / anchor) per pair. @param {number[]} f @param {number[]} anchor @returns {number[]} */
export function normalizeToAnchor(f, anchor) {
  return f.map((v, i) => Math.log2(v / anchor[i]));
}

/** max - min. @param {number[]} v @returns {number} */
export function spread(v) {
  return Math.max(...v) - Math.min(...v);
}

/** Standard normal CDF (Abramowitz and Stegun 7.1.26 erf, error below 1.5e-7). */
function phi(x) {
  const z = Math.abs(x) / Math.SQRT2;
  const t = 1 / (1 + 0.3275911 * z);
  const erf = 1 - t * (0.254829592 + t * (-0.284496736 + t * (1.421413741 + t * (-1.453152027 + t * 1.061405429)))) * Math.exp(-z * z);
  return x >= 0 ? 0.5 * (1 + erf) : 0.5 * (1 - erf);
}

/**
 * Weber-law number comparison [ours]: n coded by a Gaussian on ln n with standard deviation sd.
 * @param {number} a @param {number} b @param {number} [sd]
 * @returns {{ratio: number, separation: number, dprime: number, pc: number}}
 */
export function numberDiscrimination(a, b, sd = 0.2) {
  const separation = Math.abs(Math.log(b / a));
  const dprime = separation / (sd * Math.SQRT2);
  return { ratio: Math.max(a, b) / Math.min(a, b), separation, dprime, pc: phi(dprime) };
}

const DIGITS = Object.freeze({ one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9 });
const PLACES = Object.freeze({ ty: 1, hundred: 2, thousand: 3 });

/**
 * ESpaN place value: a digit word picks its strip, a place word its stream; the intersection codes digit x 10^stream.
 * @param {string[]} words e.g. ['seven', 'ty'] @returns {{strip: number, stream: number, value: number}}
 */
export function espan(words) {
  let strip = null; let stream = 0;
  for (const w of words) {
    if (w in DIGITS) strip = DIGITS[w];
    else if (w in PLACES) stream = PLACES[w];
    else throw new RangeError(`unknown number word "${w}"`);
  }
  if (strip === null) throw new RangeError('a digit word is needed to pick a strip');
  return { strip, stream, value: strip * 10 ** stream };
}

/** Zeno's dichotomy after n terms: 1 - 2^-n. @param {number} n @returns {number} */
export function zeno(n) {
  return 1 - 2 ** -n;
}

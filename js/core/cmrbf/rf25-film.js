/**
 * Station rf25 (book cmrbf), "Sound, the cochlea and pitch": the computations its films need beyond hearing.js and the
 * read-only cmrb audio.js. Pure: no DOM, no random source, no clock.
 *
 *   speedOfSound(T)          331.3 √(1 + T/273.15) m/s, dry air at T °C [ext]: 20 °C -> 343.2 (the films use 343)
 *   intensityLevelOfPressure the decibel of a pressure ratio taken as an intensity ratio of its square: equal to 20 log10
 *   distanceLevel(r1, r2)    a point source's level change from r1 to r2: 10 log10((r1/r2)²); doubling -> -6.02 dB
 *   erb(f)                   Glasberg and Moore (1990), moderate levels: 24.7 (4.37 f/1000 + 1) Hz [ext]; 1 kHz -> 132.6
 *   erbNumber(f)             21.4 log10(0.00437 f + 1) [ext]; 1 kHz -> 15.59
 *   resolvedUpTo(f0)         the largest harmonic number n with erb(n f0) < f0: our rough resolvability criterion; 200 Hz -> 8
 *   rectified(n)             mean, fundamental and second-harmonic amplitudes of [sin]+ by averaging n samples (1/π, 1/2, 2/3π)
 *   sieveScoreAt(comps, p)   the score audio.sieve maximises, at one candidate p (same formula, tol 0.03, weight n^-1/2)
 *   jeffress(itd, n, step)   n coincidence detectors, left delays 0..(n-1)step, right the reverse: arrival gaps and the winner
 *   coincide(a, b)           [a + b - 1.5]+, the AND of two pulses
 *   woodworthLow(theta)      the low-frequency limit of a rigid sphere, 3 r sin θ / c [ext: Kuhn 1977, via Hartmann and Macaulay 2014]
 *   nearestHarmonics(f0, F)  the harmonic of f0 nearest each formant F
 *   placeOfOctaves(fs)       Greenwood places of several frequencies and their steps
 *   envelope(x, xf)          our sketch of the travelling wave's envelope on the membrane, peaked at xf, steep on the apical side
 */
import { greenwood, greenwoodInverse, GREENWOOD_HUMAN } from './hearing.js';

export const SOUND_C = 343;
export const HEAD_R = 0.0875;

const positive = (name, v) => { if (!(Number.isFinite(v) && v > 0)) throw new RangeError(`${name} must be a positive number, got ${v}`); };

/** Speed of sound in dry air at T °C (m/s): 331.3 √(1 + T/273.15). */
export function speedOfSound(T = 20) {
  if (!(Number.isFinite(T) && T > -273.15)) throw new RangeError(`temperature must be above absolute zero, got ${T}`);
  return 331.3 * Math.sqrt(1 + T / 273.15);
}

/** The level of a pressure ratio r, found as 10 log10 of the intensity ratio r² (intensity goes as the square of pressure). */
export function intensityLevelOfPressure(r) { positive('ratio', r); return 10 * Math.log10(r * r); }

/** A point source's level change (dB) from distance r1 to r2: the power spreads over 4πr², so I2/I1 = (r1/r2)². */
export function distanceLevel(r1, r2) {
  positive('r1', r1); positive('r2', r2);
  const area = (r) => 4 * Math.PI * r * r;
  return 10 * Math.log10(area(r1) / area(r2));
}

/** Equivalent rectangular bandwidth (Hz) at centre frequency f (Hz), Glasberg and Moore (1990), moderate levels. */
export function erb(f) { positive('frequency', f); return 24.7 * ((4.37 * f) / 1000 + 1); }
/** The ERB-number (Cams) of f. */
export function erbNumber(f) { positive('frequency', f); return 21.4 * Math.log10(0.00437 * f + 1); }
/** Our rough criterion: harmonic n of f0 stands in a band of its own while the band at n f0 is narrower than f0. */
export function resolvedUpTo(f0) {
  positive('f0', f0);
  let n = 0; while (n < 200 && erb((n + 1) * f0) < f0) n += 1;
  return n;
}

/** The half-wave rectified sine [sin]+ averaged over n samples of one period: mean, |c1|, |c2| (amplitudes of the cosine series). */
export function rectified(n = 100000) {
  if (!(Number.isInteger(n) && n >= 8)) throw new RangeError(`samples must be an integer of at least 8, got ${n}`);
  let m = 0; const a = [0, 0, 0]; const b = [0, 0, 0];
  for (let i = 0; i < n; i += 1) {
    const t = (2 * Math.PI * (i + 0.5)) / n; const w = Math.max(0, Math.sin(t)); m += w;
    for (let k = 1; k <= 2; k += 1) { a[k] += w * Math.cos(k * t); b[k] += w * Math.sin(k * t); }
  }
  const amp = (k) => (2 / n) * Math.hypot(a[k], b[k]);
  return Object.freeze({ mean: m / n, first: amp(1), second: amp(2) });
}

/** The sieve's score at one candidate pitch p (the formula of js/core/cmrb/audio.js, which keeps it private). */
export function sieveScoreAt(components, p, { tol = 0.03, nmax = 16, decay = 0.5 } = {}) {
  positive('pitch', p);
  let s = 0;
  for (const c of components) {
    const f = typeof c === 'number' ? c : c.f; const amp = typeof c === 'number' ? 1 : c.a ?? 1;
    const n = Math.max(1, Math.round(f / p)); if (n > nmax) continue;
    const d = Math.log2(f / (n * p)) / tol; s += (amp * Math.exp(-0.5 * d * d)) / n ** decay;
  }
  return s;
}

/**
 * Jeffress's delay lines: detector j hears the left ear after j·step and the right ear after (n-1-j)·step (ms); the sound reaches
 * the right ear itd ms after the left (itd > 0: from the left). gaps[j] = |arrival right - arrival left| at detector j.
 */
export function jeffress(itd, n = 7, step = 0.1) {
  if (!Number.isFinite(itd)) throw new RangeError(`itd must be finite, got ${itd}`);
  if (!(Number.isInteger(n) && n >= 2)) throw new RangeError(`detectors must be an integer of at least 2, got ${n}`);
  positive('step', step);
  const gaps = Array.from({ length: n }, (_, j) => Math.abs((itd + (n - 1 - j) * step) - j * step));
  let best = 0; gaps.forEach((g, j) => { if (g < gaps[best] - 1e-12) best = j; });
  return Object.freeze({ gaps: Object.freeze(gaps), winner: best, exact: gaps[best] < 1e-9 });
}

/** A coincidence detector: [a + b - 1.5]+ for pulses a, b in [0, 1]. */
export function coincide(a, b) { return Math.max(0, a + b - 1.5); }

/** The low-frequency ITD of a rigid sphere with antipodal ears, 3 r sin θ / c (s). */
export function woodworthLow(theta, r = HEAD_R, c = SOUND_C) { positive('radius', r); positive('speed', c); return (3 * r * Math.sin(theta)) / c; }

/** The harmonic of f0 nearest each frequency in F. */
export function nearestHarmonics(f0, F) { positive('f0', f0); return F.map((f) => Math.max(1, Math.round(f / f0)) * f0); }

/** Greenwood places of several frequencies (human constants) and the steps between them. */
export function placeOfOctaves(fs, p = GREENWOOD_HUMAN) {
  const x = fs.map((f) => greenwoodInverse(f, p));
  return Object.freeze({ x: Object.freeze(x), steps: Object.freeze(x.slice(1).map((v, k) => v - x[k])) });
}

/** The width of the place band an ERB covers at f: greenwoodInverse(f + erb/2) - greenwoodInverse(f - erb/2). */
export function erbPlaceWidth(f) { const e = erb(f); return greenwoodInverse(f + e / 2) - greenwoodInverse(Math.max(1e-6, f - e / 2)); }

/** Our sketch of the travelling wave's envelope at place x for a tone peaking at xf (apex 0, base 1): it grows slowly from the
 *  base side and dies within a short distance on the apical side. Not a solved wave. */
export function envelope(x, xf) {
  const d = x - xf;
  return d >= 0 ? Math.exp(-((d / 0.16) ** 2)) : Math.exp(-((d / 0.045) ** 2));
}

export { greenwood, greenwoodInverse };

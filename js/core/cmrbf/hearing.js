/**
 * Sound, the cochlea and pitch (CMRB foundations, station rf25 `hearing`). Pure: no DOM, no random source, no clock.
 * Target values: docs/rebuild/cmrbf-study/01-PALACE-PLAN.md rf25 "Core" and phase3/ch25.md. js/core/cmrb/audio.js (read-only)
 * supplies harmonics, sieve, shiftedComplex, deBoerPitch, itd, phaseLimit, woodworth and streams.
 *
 *   wavelength(f, c)          c/f metres, c = 343 m/s [ext]: 1 kHz -> 0.343 m
 *   dbSpl(p, p0)              20 log10(p/p0), p0 = 20 micropascals: 1 Pa -> 93.98 dB SPL
 *   dbRatio(r, kind)          20 log10 r for a pressure ratio, 10 log10 r for an intensity ratio: pressure x2 -> 6.02 dB
 *   greenwood(x, p)           A (10^(a x) - k), human A = 165.4 Hz, a = 2.1, k = 0.88 [ext]; x from apex (0) to base (1): 0.5 -> 1710.3 Hz
 *   greenwoodInverse(f, p)    log10(f/A + k)/a: 1 kHz -> 0.400
 */

export const SPEED_OF_SOUND = 343;
export const P0 = 20e-6;
/** Greenwood's human constants [ext: Wikipedia, "Greenwood function"]. */
export const GREENWOOD_HUMAN = Object.freeze({ A: 165.4, a: 2.1, k: 0.88 });

function positive(name, v) {
  if (!(Number.isFinite(v) && v > 0)) throw new RangeError(`${name} must be a positive number, got ${v}`);
}

/** @param {number} f frequency (Hz) @param {number} [c] speed of sound (m/s) @returns {number} m: 20 Hz 17.150, 1 kHz 0.343, 20 kHz 0.01715 */
export function wavelength(f, c = SPEED_OF_SOUND) {
  positive('frequency', f); positive('speed', c);
  return c / f;
}

/** Sound pressure level. @param {number} p RMS pressure (Pa) @param {number} [p0] reference @returns {number} dB: 1 Pa 93.98, 20 uPa 0 */
export function dbSpl(p, p0 = P0) {
  positive('pressure', p); positive('reference pressure', p0);
  return 20 * Math.log10(p / p0);
}

/**
 * Level change for a ratio. @param {number} r ratio (> 0) @param {'pressure'|'intensity'} [kind]
 * @returns {number} dB: pressure x2 6.02; intensity x10 10.00, x2 3.01, x1/4 -6.02
 */
export function dbRatio(r, kind = 'pressure') {
  positive('ratio', r);
  if (kind === 'pressure') return 20 * Math.log10(r);
  if (kind === 'intensity') return 10 * Math.log10(r);
  throw new RangeError(`kind must be 'pressure' or 'intensity', got ${kind}`);
}

function checkParams({ A, a, k }) {
  positive('A', A); positive('a', a);
  if (!(Number.isFinite(k) && k < 1)) throw new RangeError(`k must be finite and below 1, got ${k}`);
}

/**
 * Greenwood's place-frequency map. @param {number} x relative place, apex 0 to base 1 @param {{ A?: number, a?: number, k?: number }} [p]
 * @returns {number} Hz: x 0 19.8, 0.25 408.5, 0.5 1710.3, 0.75 6070.8, 1 20677.1
 */
export function greenwood(x, p = GREENWOOD_HUMAN) {
  const q = { ...GREENWOOD_HUMAN, ...p };
  checkParams(q);
  if (!Number.isFinite(x)) throw new RangeError(`place must be finite, got ${x}`);
  return q.A * (10 ** (q.a * x) - q.k);
}

/**
 * Where a frequency peaks on the membrane. @param {number} f Hz (> A (-k), i.e. above the map's floor) @param {{ A?: number, a?: number, k?: number }} [p]
 * @returns {number} relative place: 1 kHz 0.400
 */
export function greenwoodInverse(f, p = GREENWOOD_HUMAN) {
  const q = { ...GREENWOOD_HUMAN, ...p };
  checkParams(q);
  const arg = f / q.A + q.k;
  if (!(arg > 0)) throw new RangeError(`frequency ${f} lies below the map`);
  return Math.log10(arg) / q.a;
}

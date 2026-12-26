/**
 * Display rounding for every number the cmrb films, dives and lessons show (CLAUDE.md: shown results are the model's values
 * rounded half up). Number.prototype.toFixed rounds the binary value, so 1.005 (stored as 1.00499999999999989) shows as
 * 1.00; shifting the decimal point through the string form rounds the decimal the code computed. Half up means a tie goes
 * toward +infinity (Math.round), so -0.125 shows as -0.12.
 *
 *   halfUp(x, d) -> number rounded half up to d decimals
 *   fmt(x, d)    -> its string with exactly d decimals ('-0' shown as '0')
 */

/** @param {number} x @param {number} [d] @returns {number} */
export function halfUp(x, d = 2) {
  if (!Number.isFinite(x)) return x;
  if (!Number.isInteger(d) || d < 0 || d > 12) throw new RangeError(`halfUp: decimals ${d} out of 0..12`);
  if (Math.abs(x) >= 1e15) return x; // already integral at double precision: nothing to round
  // A value printed in exponent form (1e-7, 1e21) cannot take a second exponent: round it arithmetically instead.
  const r = /e/i.test(String(x)) ? Math.round(x * 10 ** d) / 10 ** d : Number(`${Math.round(Number(`${x}e${d}`))}e-${d}`);
  return Object.is(r, -0) ? 0 : r;
}

/** @param {number} x @param {number} [d] @returns {string} */
export function fmt(x, d = 2) {
  if (!Number.isFinite(x)) return String(x);
  const s = halfUp(x, d).toFixed(d);
  return /^-0\.?0*$/.test(s) ? s.slice(1) : s;
}

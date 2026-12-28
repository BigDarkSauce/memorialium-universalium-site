/**
 * Station rf26 (CMRB foundations, `brainmap`): the computations its films need beyond js/core/cmrbf/brainmap.js and the read-only
 * cmrb cores (dipole, timing, grid, cogem), each written from first principles so that the films' proofs compare two independent
 * routes. Pure: no DOM, no random source, no clock.
 *
 *   dipoleStores({ I, J, A, B })     the gated dipole from its stores: y = AB/(A + S), outputs S y, while J is on and just after
 *   chainEffect(signs, o)            a small rise at the start of a chain of linear links, followed to its end (finite difference)
 *   lcmSearch(ps, limit)             the first positive x every period divides, found by walking the multiples of the largest
 *   stripeCrossings(s, angles, R)    points within R of the origin lying on every family of parallel stripes (angles in degrees)
 *   nearestDistances(points, k)      the k smallest distinct distances from the origin to the other points
 *   shareTenths(counts)              each count's share in percent, rounded half up to a tenth (on the decimal value)
 */
import { fmt } from '../cmrb/round.js';

/**
 * The gated dipole (our toy, the parameters c18 and rf20 use): ON channel input I + J, OFF channel I, linear signals S, each
 * gated by a transmitter store at its equilibrium y = AB/(A + S). While J is on the stores sit at those levels; the instant J
 * goes off both signals are I but the stores have not moved yet.
 * @param {{ I: number, J: number, A?: number, B?: number }} p
 * @returns {{ y1: number, y2: number, on: { fear: number, relief: number, net: number }, off: { fear: number, relief: number, net: number }, decay: number }}
 *   net is fear minus relief; I = 1, J = 2, A = B = 1: stores 0.25 and 0.5, on 0.75 - 0.5 = 0.25, off 0.25 - 0.5 = -0.25, decay rate 2
 */
export function dipoleStores({ I, J, A = 1, B = 1 }) {
  if (![I, J, A, B].every((v) => Number.isFinite(v) && v >= 0) || A <= 0 || B <= 0) throw new RangeError('dipoleStores needs I, J >= 0 and A, B > 0');
  const s1 = I + J; const s2 = I; const y1 = (A * B) / (A + s1); const y2 = (A * B) / (A + s2);
  const on = { fear: s1 * y1, relief: s2 * y2 }; const off = { fear: s2 * y1, relief: s2 * y2 };
  return { y1, y2, on: { ...on, net: on.fear - on.relief }, off: { ...off, net: off.fear - off.relief }, decay: A + s2 };
}

/**
 * A chain of linear stages, each firing at a baseline plus its link's sign times its input; a small rise eps at the start is
 * followed to the end and returned divided by eps. Built without multiplying signs, so it can check pathwaySign.
 * @param {Array<1 | -1>} signs @param {{ base?: number, eps?: number }} [o] @returns {number} +1 or -1 (to rounding)
 */
export function chainEffect(signs, { base = 10, eps = 1e-3 } = {}) {
  if (!Array.isArray(signs) || !signs.length || signs.some((s) => s !== 1 && s !== -1)) throw new RangeError('signs are +1 or -1');
  const run = (x0) => signs.reduce((x, s) => base + s * (x - base), x0);
  return (run(base + eps) - run(base)) / eps;
}

/**
 * The least positive common multiple of whole periods, found by walking the multiples of the largest one.
 * @param {number[]} ps whole periods >= 1 @param {number} [limit] @returns {number | null}
 */
export function lcmSearch(ps, limit = 1e7) {
  if (!ps.length || ps.some((p) => !(Number.isInteger(p) && p >= 1))) throw new RangeError('periods are whole numbers >= 1');
  const m = Math.max(...ps);
  for (let x = m; x <= limit; x += m) if (ps.every((p) => x % p === 0)) return x;
  return null;
}

/**
 * Crossings of stripe families: family k fires on the lines x cos a_k + y sin a_k = m s. Points are found where the first two
 * families cross and kept when every other family also passes through them (within tol), out to radius R.
 * @param {number} s spacing @param {number[]} angles degrees @param {number} R @param {number} [tol]
 * @returns {Array<[number, number]>}
 */
export function stripeCrossings(s, angles, R, tol = 1e-9) {
  if (!(s > 0) || angles.length < 2) throw new RangeError('need a spacing and two or more families');
  const [a, b] = angles.map((d) => (d * Math.PI) / 180); const det = Math.cos(a) * Math.sin(b) - Math.sin(a) * Math.cos(b);
  if (Math.abs(det) < 1e-12) throw new RangeError('the first two families are parallel');
  const M = Math.ceil((2 * R) / s) + 2; const out = [];
  for (let i = -M; i <= M; i += 1) for (let j = -M; j <= M; j += 1) {
    const p = i * s; const q = j * s; const x = (p * Math.sin(b) - q * Math.sin(a)) / det; const y = (q * Math.cos(a) - p * Math.cos(b)) / det;
    if (Math.hypot(x, y) > R) continue;
    const onAll = angles.slice(2).every((d) => { const c = (d * Math.PI) / 180; const u = (x * Math.cos(c) + y * Math.sin(c)) / s; return Math.abs(u - Math.round(u)) < tol * Math.max(1, Math.abs(u)) + 1e-9; });
    if (onAll) out.push([x, y]);
  }
  return out;
}

/** The k smallest distinct distances from the origin to the other points (rounded to 1e-9 to merge equal ones). */
export function nearestDistances(points, k = 3) {
  const d = [...new Set(points.map(([x, y]) => Math.round(Math.hypot(x, y) * 1e9) / 1e9).filter((r) => r > 1e-9))].sort((u, v) => u - v);
  return d.slice(0, k);
}

/** Each count's share in percent with one decimal, rounded half up on the decimal value (js/core/cmrb/round.js). */
export function shareTenths(counts) {
  const vals = Object.values(counts); const total = vals.reduce((a, b) => a + b, 0);
  if (!(total > 0) || vals.some((v) => !(v >= 0))) throw new RangeError('counts must be non-negative with a positive total');
  return Object.fromEntries(Object.entries(counts).map(([k, v]) => [k, fmt((100 * v) / total, 1)]));
}

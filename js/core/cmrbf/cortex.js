/**
 * Visual pathways, maps and the laminar cortex (CMRB foundations, station rf23 `cortex`). Pure: no DOM, no random source, no clock.
 * Target values: docs/rebuild/cmrbf-study/01-PALACE-PLAN.md rf23 "Core" and phase3/ch23.md. Reused unchanged from js/core/cmrb
 * (read-only): attention.magnification, attention.criticalSpacing, heading.logPolar, heading.toCortex, heading.pooledWidth,
 * laminar.onCenter, laminar.attend, laminar.attentionCrossover, boundary.complex.
 *
 *   hemisphereOf(quadrant, eye)        where a fibre from one quadrant of the visual field through one eye ends (8 cases)
 *   corticalDistance(E, { M0, E2 })    M0 E2 ln(1 + E/E2) mm from the fovea's representation: 10 deg -> 15.98 mm
 *   trapezoid(f, a, b, n)              composite trapezoid rule: M from 0 to 10 deg in 10000 steps -> 15.975528
 *   tuningHalfWidth(k)                 half width at half height of cos^k tuning, degrees: k = 2 -> 45.0, k = 8 -> 23.5
 */

/** @typedef {'upper-left'|'upper-right'|'lower-left'|'lower-right'} Quadrant */
/**
 * @typedef {{ quadrant: Quadrant, eye: 'left'|'right', retinaSide: 'left'|'right', retinaHalf: 'upper'|'lower',
 *   hemiretina: 'nasal'|'temporal', crosses: boolean, hemisphere: 'left'|'right', bank: 'upper'|'lower' }} Route
 */

const QUADRANTS = Object.freeze(['upper-left', 'upper-right', 'lower-left', 'lower-right']);
const opposite = (s) => ({ left: 'right', right: 'left', upper: 'lower', lower: 'upper' })[s];

/**
 * Route of a point in one visual-field quadrant through one eye, derived step by step from two optical facts and one rule:
 * (1) the lens inverts the image, so the field's left half falls on each retina's right half and the upper field on the lower
 * retina; (2) for the left eye the retina's right half is nasal, for the right eye it is temporal; (3) nasal fibres cross at the
 * chiasm, temporal fibres do not. A fibre from the retina's right half (crossing from the left eye or staying in the right eye)
 * ends in the right hemisphere; the lower retina (upper field) maps to the lower bank of the calcarine fissure.
 * @param {Quadrant} quadrant @param {'left'|'right'} eye @returns {Readonly<Route>}
 */
export function hemisphereOf(quadrant, eye) {
  if (!QUADRANTS.includes(quadrant)) throw new RangeError(`quadrant must be one of ${QUADRANTS.join(', ')}, got ${quadrant}`);
  if (eye !== 'left' && eye !== 'right') throw new RangeError(`eye must be 'left' or 'right', got ${eye}`);
  const [vertical, side] = quadrant.split('-');
  const retinaSide = opposite(side);
  const retinaHalf = opposite(vertical);
  const nasalSide = eye === 'left' ? 'right' : 'left'; // the half of the retina nearer the nose
  const hemiretina = retinaSide === nasalSide ? 'nasal' : 'temporal';
  const crosses = hemiretina === 'nasal';
  // the fibre's own side is the eye's side; crossing moves it to the other side
  const hemisphere = crosses ? opposite(eye) : eye;
  return Object.freeze({ quadrant, eye, retinaSide, retinaHalf, hemiretina, crosses, hemisphere, bank: retinaHalf });
}

/**
 * Distance along V1 from the fovea's representation to eccentricity E: the integral of M(e) = M0/(1 + e/E2) from 0 to E,
 * M0 E2 ln(1 + E/E2) (M0 = 8 mm/deg, E2 = 0.75 deg: the cmrb parameters, illustrative).
 * @param {number} E eccentricity (deg, >= 0) @param {{ M0?: number, E2?: number }} [p]
 * @returns {number} mm: 1 deg 5.08, 5 deg 12.22, 10 deg 15.98, 40 deg 23.97
 */
export function corticalDistance(E, { M0 = 8, E2 = 0.75 } = {}) {
  if (!(E >= 0)) throw new RangeError(`eccentricity must be >= 0, got ${E}`);
  if (!(M0 > 0 && E2 > 0)) throw new RangeError('M0 and E2 must be positive');
  return M0 * E2 * Math.log1p(E / E2);
}

/**
 * Composite trapezoid rule: h (f(a)/2 + f(a + h) + ... + f(b - h) + f(b)/2), h = (b - a)/n. Error falls as 1/n^2.
 * @param {(x: number) => number} f @param {number} a @param {number} b @param {number} n intervals (whole, >= 1)
 * @returns {number} M from 0 to 10 deg, n = 10000: 15.975528 (closed form 15.975527)
 */
export function trapezoid(f, a, b, n) {
  if (!Number.isInteger(n) || n < 1) throw new RangeError(`intervals must be a whole number >= 1, got ${n}`);
  const h = (b - a) / n;
  let s = (f(a) + f(b)) / 2;
  for (let i = 1; i < n; i++) s += f(a + i * h);
  return s * h;
}

/**
 * Half width at half height of the tuning curve cos^k(theta) (our model, k even): arccos(2^(-1/k)) in degrees.
 * @param {number} k exponent (> 0) @returns {number} k = 2: 45.0, 4: 32.8, 8: 23.5, 16: 16.7
 */
export function tuningHalfWidth(k) {
  if (!(Number.isFinite(k) && k > 0)) throw new RangeError(`k must be a positive number, got ${k}`);
  return (Math.acos(2 ** (-1 / k)) * 180) / Math.PI;
}

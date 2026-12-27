/**
 * The eye: optics, retina and receptive fields (CMRB foundations, station rf22 `eye`). Pure: no DOM, no random source, no clock.
 * Target values: docs/rebuild/cmrbf-study/01-PALACE-PLAN.md rf22 "Core" and phase3/ch22.md.
 *
 *   thinLens(f, d)               image distance 1/(1/f - 1/d) (same unit as f; d = Infinity gives f): 17 mm, 1 m -> 17.29 mm
 *   power(f)                     1/f dioptres for f in metres: 0.017 m -> 58.82 D
 *   visualAngle(s, d)            2 atan(s/(2d)) degrees: a 2 cm thumb at 60 cm -> 1.910
 *   retinalMmPerDeg(n)           n pi/180 for a nodal distance n mm: 17 -> 0.297 mm per degree
 *   nyquist(spacingMm, n)        half the sampling rate of a mosaic, cycles per degree: 2.5 um cones -> 59.3
 *   nakaRushton(I, sigma, o)     Rmax I^n/(I^n + sigma^n): 1/1 -> 0.500, 10/1 -> 0.909
 *   univariance(l, peak, width)  intensity factor 1/S(l) that matches unit light at the peak, S Gaussian [width ours]: 600 nm -> 1.296
 *   dogDisk(r, sc, ss, ks, kc)   balanced-or-not difference of Gaussians lit by a centred disk of radius r
 *   dogBestRadius(sc, ss, ks, kc) the disk radius of largest response, closed form: (1, 3) -> 2.223 (response 0.675)
 *   blindWidth(deg, d)           width 2 d tan(deg/2) of a patch subtending deg at distance d: 5.5 deg at 100 cm -> 9.61 cm
 */

const DEG = Math.PI / 180;

function positive(name, v) {
  if (!(Number.isFinite(v) && v > 0)) throw new RangeError(`${name} must be a positive number, got ${v}`);
}

/**
 * Thin-lens image distance from 1/f = 1/d_o + 1/d_i. An object inside the focal length gives a negative (virtual) image
 * distance; an object at the focal point gives Infinity.
 * @param {number} f focal length (> 0) @param {number} d object distance (> 0, may be Infinity), same unit as f
 * @returns {number} image distance in the unit of f. f = 17 mm: 17.00 (d = Infinity), 17.29 (1000), 18.24 (250), -24.29 (10)
 */
export function thinLens(f, d) {
  positive('f (focal length)', f);
  if (!(d > 0)) throw new RangeError(`object distance must be positive, got ${d}`);
  if (d === Infinity) return f;
  const inv = 1 / f - 1 / d;
  return inv === 0 ? Infinity : 1 / inv;
}

/**
 * Optical power in dioptres. @param {number} f focal length in metres (> 0) @returns {number} 0.017 -> 58.82 D
 */
export function power(f) {
  positive('f (metres)', f);
  return 1 / f;
}

/**
 * Exact visual angle of an object of size s at distance d (same unit). @param {number} s @param {number} d
 * @returns {number} degrees. Thumb 2 cm at 60 cm: 1.910; the Moon 3474.8 km at 384400 km: 0.5179
 */
export function visualAngle(s, d) {
  if (!(s >= 0)) throw new RangeError(`size must be >= 0, got ${s}`);
  positive('distance', d);
  return 2 * Math.atan(s / (2 * d)) / DEG;
}

/**
 * Retinal distance covered by one degree for a nodal distance n (small-angle arc length).
 * @param {number} [n] nodal distance in mm (default the 17 mm reduced eye) @returns {number} 0.297 mm per degree
 */
export function retinalMmPerDeg(n = 17) {
  positive('nodal distance', n);
  return n * DEG;
}

/**
 * Nyquist limit of a receptor mosaic: samples per degree = 1/(spacing in degrees), limit = half of that.
 * @param {number} spacingMm centre-to-centre spacing on the retina in mm @param {number} [n] nodal distance in mm
 * @returns {number} cycles per degree. 0.0025 mm at 17 mm: spacing 0.506 arcmin, 118.68 samples per degree, 59.34 cpd
 */
export function nyquist(spacingMm, n = 17) {
  positive('spacing', spacingMm);
  const spacingDeg = spacingMm / retinalMmPerDeg(n);
  return 0.5 / spacingDeg;
}

/**
 * Saturating response of a receptor or cell (Naka-Rushton; Michaelis-Menten for n = 1).
 * @param {number} I intensity (>= 0) @param {number} sigma half-saturation intensity (> 0)
 * @param {{ n?: number, Rmax?: number }} [o] exponent and ceiling
 * @returns {number} sigma 1: 0.500, 0.909, 0.990 at I = 1, 10, 100; sigma 100: 0.500, 0.909 at 100, 1000
 */
export function nakaRushton(I, sigma, { n = 1, Rmax = 1 } = {}) {
  if (!(I >= 0)) throw new RangeError(`intensity must be >= 0, got ${I}`);
  positive('sigma', sigma);
  positive('n', n);
  const a = I ** n;
  return (Rmax * a) / (a + sigma ** n);
}

/**
 * Univariance: a receptor with Gaussian spectral sensitivity S(l) = exp(-(l - peak)^2/(2 width^2)) catches I S(l) from light
 * of intensity I at wavelength l, so light at l must be 1/S(l) times as intense as light at the peak to give the same catch.
 * Peak 564 nm is the L cone [ext]; the width 50 nm is our simplification (real curves are asymmetric).
 * @param {number} l wavelength (nm) @param {number} [peak] @param {number} [width]
 * @returns {number} matching factor 1/S(l): 600 nm 1.296, 530 nm 1.260, 528 nm 1.296 (L cone)
 */
export function univariance(l, peak = 564, width = 50) {
  if (!Number.isFinite(l)) throw new RangeError(`wavelength must be finite, got ${l}`);
  positive('width', width);
  return Math.exp(((l - peak) ** 2) / (2 * width * width));
}

function capture(r, s) {
  return -Math.expm1(-(r * r) / (2 * s * s));
}

/**
 * Response of a difference-of-Gaussians field w = kc G(sc) - ks G(ss) (normalised 2D Gaussians, each integrating to 1) to a
 * centred disk of unit light and radius r: kc (1 - exp(-r^2/2sc^2)) - ks (1 - exp(-r^2/2ss^2)).
 * @param {number} r disk radius (>= 0, Infinity = uniform light) @param {number} sc centre width @param {number} ss surround width
 * @param {number} [ks] surround weight (1 = balanced) @param {number} [kc] centre weight
 * @returns {number} (1, 3) balanced: r = 1 0.339, r = 2.2235 0.675, r = 6 0.135, r = 10 0.0039; uniform light 0 (ks 0.8: 0.200)
 */
export function dogDisk(r, sc, ss, ks = 1, kc = 1) {
  if (!(r >= 0)) throw new RangeError(`radius must be >= 0, got ${r}`);
  positive('sigma_c', sc); positive('sigma_s', ss);
  if (r === Infinity) return kc - ks;
  return kc * capture(r, sc) - ks * capture(r, ss);
}

/**
 * Best disk radius for a DOG field, from dR/dr = 0: (kc/sc^2) e^(-r^2/2sc^2) = (ks/ss^2) e^(-r^2/2ss^2), so
 * r^2 = (2 sc^2 ss^2/(ss^2 - sc^2)) ln(kc ss^2/(ks sc^2)). When the logarithm is not positive there is no interior maximum and 0
 * is returned.
 * @param {number} sc @param {number} ss (> sc) @param {number} [ks] @param {number} [kc]
 * @returns {number} (1, 3): 2.2235 (2.223 at three decimals); ks = 0.8: 2.3336 (2.334; ch22 wrote 2.333)
 */
export function dogBestRadius(sc, ss, ks = 1, kc = 1) {
  positive('sigma_c', sc); positive('sigma_s', ss); positive('ks', ks); positive('kc', kc);
  if (!(ss > sc)) throw new RangeError(`the surround must be wider than the centre (sigma_s ${ss} <= sigma_c ${sc})`);
  const ln = Math.log((kc * ss * ss) / (ks * sc * sc));
  if (!(ln > 0)) return 0;
  return Math.sqrt(((2 * sc * sc * ss * ss) / (ss * ss - sc * sc)) * ln);
}

/**
 * Width of a patch that subtends deg degrees at distance d: 2 d tan(deg/2) (same unit as d).
 * @param {number} deg @param {number} d @returns {number} blind spot 5.5 deg at 100 cm: 9.61 cm (7.5 deg high: 13.11 cm)
 */
export function blindWidth(deg, d) {
  if (!(deg >= 0 && deg < 180)) throw new RangeError(`angle must be in [0, 180), got ${deg}`);
  positive('distance', d);
  return 2 * d * Math.tan((deg * DEG) / 2);
}

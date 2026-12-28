/**
 * Station rf22 (CMRB foundations, book cmrbf, "The eye: optics, retina and receptive fields"): the computations its films need
 * beyond js/core/cmrbf/eye.js, fourier.js and the read-only cmrb shunting.js. Pure: no DOM, no clock, no random source.
 * Units are stated per function; the reduced eye has its nodal point 17 mm in front of the retina (eye.js).
 *
 *   imageHeight(h, d, n)        retinal image height −h n/d (mm, n in mm, h and d in one unit): 1.8 m at 10 m → −3.06 mm
 *   focusPower(d, n)            the power (D) that images distance d (m) on a retina n m behind the lens: 1/d + 1/n
 *   nearPoint(A)                the nearest sharp distance (cm) for an accommodation amplitude A dioptres: 100/A
 *   farPoint(len, f)            the object distance (mm) imaged on a retina len mm behind a lens of focal length f mm
 *   snellen(dist, arcmin)       the size dist·tan(arcmin) of a letter part at dist (same unit): 6000 mm, 5′ → 8.73 mm
 *   resolution(E, E2)           relative resolution 1/(1 + E/E2) at eccentricity E degrees (the cortical magnification form)
 *   cones(l, o)                 catches [L, M] of unit light at wavelength l for Gaussian cones (peaks 564, 534 nm; width ours)
 *   metamer(target, a, b, o)    the amounts of lights a and b whose L and M catches equal those of unit light at target
 *   usefulRange(lo, hi)         the intensity factor and decades over which I/(I + σ) climbs from lo to hi: 81, 1.908
 *   weberStep(R0, dR)           the fractional increment dI/I that lifts I/(I + σ) from R0 by dR, for any σ: 0.0408
 *   pooled(n)                   signal-to-noise gain √n and field width √n (in receptor spacings) of n pooled receptors
 *   saccades(rate, dur, hours)  the share of time in flight, the mean fixation (s) and the count in waking hours
 *   tileShade(x, f, w)          the mean of 0.5 + 0.5 cos(2π f u) over a tile of width w centred on x (a box average)
 *   diskScan(sc, ss, o)         the radius of largest disk response found by a scan of step o.step (an independent check)
 */
const DEG = Math.PI / 180;
function positive(name, v) { if (!(Number.isFinite(v) && v > 0)) throw new RangeError(`${name} must be a positive number, got ${v}`); }

/** Retinal image height (mm) of an object h at distance d (same unit), nodal distance n mm; negative: inverted. */
export function imageHeight(h, d, n = 17) {
  positive('distance', d); positive('nodal distance', n);
  if (!Number.isFinite(h)) throw new RangeError(`height must be finite, got ${h}`);
  return (-h * n) / d;
}

/** Power in dioptres needed to image an object at d metres on a retina n metres behind a thin lens. */
export function focusPower(d, n = 0.017) {
  if (!(d > 0)) throw new RangeError(`object distance must be positive, got ${d}`);
  positive('retina distance', n);
  return (d === Infinity ? 0 : 1 / d) + 1 / n;
}

/** Near point in cm for an accommodation amplitude of A dioptres. */
export function nearPoint(A) {
  positive('amplitude', A);
  return 100 / A;
}

/** Object distance (mm) whose image falls len mm behind a thin lens of focal length f mm (len > f): the far point of a long eye. */
export function farPoint(len, f = 17) {
  positive('eye length', len); positive('focal length', f);
  if (!(len > f)) throw new RangeError(`the retina must lie beyond the focal point (len ${len} <= f ${f})`);
  return 1 / (1 / f - 1 / len);
}

/** dist · tan(arcmin): the linear size of a part subtending arcmin minutes of arc at dist. */
export function snellen(dist, arcmin) {
  positive('distance', dist);
  if (!(arcmin >= 0)) throw new RangeError(`angle must be >= 0, got ${arcmin}`);
  return dist * Math.tan((arcmin / 60) * DEG);
}

/** Relative resolution at eccentricity E (degrees) if it falls like cortical magnification, 1/(1 + E/E2). */
export function resolution(E, E2 = 0.75) {
  if (!(E >= 0)) throw new RangeError(`eccentricity must be >= 0, got ${E}`);
  positive('E2', E2);
  return 1 / (1 + E / E2);
}

/** Catches [L, M] of unit light at l nm by Gaussian cones (peaks 564 and 534 nm external, width 50 nm ours). */
export function cones(l, { L = 564, M = 534, width = 50 } = {}) {
  if (!Number.isFinite(l)) throw new RangeError(`wavelength must be finite, got ${l}`);
  positive('width', width);
  const g = (p) => Math.exp(-((l - p) ** 2) / (2 * width * width));
  return [g(L), g(M)];
}

/** Amounts [p, q] of lights at a and b nm with p·cones(a) + q·cones(b) = cones(target): a two-cone metamer (Cramer's rule). */
export function metamer(target, a, b, o = {}) {
  const [la, ma] = cones(a, o); const [lb, mb] = cones(b, o); const [lt, mt] = cones(target, o);
  const det = la * mb - lb * ma;
  if (Math.abs(det) < 1e-12) throw new RangeError('the two lights give proportional catches: no unique match');
  const p = (lt * mb - lb * mt) / det; const q = (la * mt - lt * ma) / det;
  return { amounts: [p, q], catches: [p * la + q * lb, p * ma + q * mb], target: [lt, mt] };
}

/** I/(I + σ) climbs from lo to hi as I goes from σ lo/(1 − lo) to σ hi/(1 − hi): the factor between them and its decades. */
export function usefulRange(lo = 0.1, hi = 0.9) {
  if (!(lo > 0 && hi < 1 && lo < hi)) throw new RangeError(`need 0 < lo < hi < 1, got ${lo}, ${hi}`);
  const factor = (hi / (1 - hi)) / (lo / (1 - lo));
  return { factor, decades: Math.log10(factor) };
}

/** The fraction dI/I lifting R = I/(I + σ) from R0 to R0 + dR (independent of σ). */
export function weberStep(R0 = 0.5, dR = 0.01) {
  const R1 = R0 + dR;
  if (!(R0 > 0 && R1 < 1 && dR > 0)) throw new RangeError(`need 0 < R0 < R0 + dR < 1, got ${R0}, ${dR}`);
  const I0 = R0 / (1 - R0); const I1 = R1 / (1 - R1);
  return I1 / I0 - 1;
}

/** n receptors with independent noise summed into one cell: signal ×n, noise ×√n, so SNR ×√n; the field spans √n spacings. */
export function pooled(n) {
  positive('n', n);
  return { snr: Math.sqrt(n), width: Math.sqrt(n) };
}

/** Saccades at `rate` a second lasting `dur` s: share of time in flight, mean fixation (s), count over `hours` waking hours. */
export function saccades(rate = 3, dur = 0.04, hours = 16) {
  positive('rate', rate); positive('duration', dur); positive('hours', hours);
  const flight = rate * dur;
  if (!(flight < 1)) throw new RangeError('the eye cannot be in flight all the time');
  return { flight, fixation: (1 - flight) / rate, perDay: Math.round(rate * 3600 * hours) };
}

/** Mean of 0.5 + 0.5 cos(2π f u) over u in [x − w/2, x + w/2] (w > 0): what a tile of width w averages from stripes of frequency f. */
export function tileShade(x, f, w) {
  positive('tile width', w);
  if (!(f >= 0)) throw new RangeError(`frequency must be >= 0, got ${f}`);
  if (f === 0) return 1;
  const k = 2 * Math.PI * f;
  return 0.5 + (0.5 * (Math.sin(k * (x + w / 2)) - Math.sin(k * (x - w / 2)))) / (k * w);
}

/** The radius of largest balanced-DOG disk response, found by a scan (step o.step, to o.max): kc(1 − e^(−r²/2sc²)) − ks(1 − e^(−r²/2ss²)). */
export function diskScan(sc, ss, { step = 1e-4, max, ks = 1, kc = 1 } = {}) {
  positive('sigma_c', sc); positive('sigma_s', ss); positive('step', step);
  const top = max ?? 4 * ss; let best = 0; let bestR = -Infinity;
  for (let i = 0; i * step <= top; i += 1) {
    const r = i * step;
    const R = kc * -Math.expm1(-(r * r) / (2 * sc * sc)) - ks * -Math.expm1(-(r * r) / (2 * ss * ss));
    if (R > bestR) { bestR = R; best = r; }
  }
  return { r: best, R: bestR };
}

/**
 * Station rf23 of the CMRB foundations (book cmrbf), visual pathways, maps and the laminar cortex: the film's own helpers on top
 * of js/core/cmrbf/cortex.js and the read-only cmrb cores (attention, heading, boundary, laminar). Pure: no DOM, no clock, no
 * random source. Every value a scene of rf23, rf23d1 or rf23d2 shows that the cores do not already return is computed here.
 *
 *   routes()                       the eight cases of the crossing rule (four quadrants x two eyes), each a cortex.hemisphereOf route
 *   cut(where)                     which of the eight routes a cut destroys: 'left nerve', 'chiasm', 'right tract'
 *   sees(lost)                     what each eye still sees after a cut: { left: [quadrants], right: [quadrants] }
 *   coverCells(k)                  cells of cos^k tuning needed so every orientation drives one to half its peak: ceil(180/(2h))
 *   hypercolumnDeg(E, mm)          degrees of field one millimetre (or mm) of V1 covers at eccentricity E: mm/M(E)
 *   doubling(E)                    cortex taken by the step from E to 2E: u(2E) - u(E); its limit M0 E2 ln 2
 *   radialShare(E, Emax)           share of the map's radial length from the fovea to E: u(E)/u(Emax)
 *   foveaRatio()                   our map's cortical mm per degree at the fovea over the human eye's retinal mm per degree: 26.96
 *   spanOutward(E, mm)             degrees of field that mm of cortex covers outward from E, by the integral: (E + E2)(e^(mm/(M0 E2)) - 1)
 *   mapScaleFor(mm, b)             the M0 E2 a log map needs for a radial gap of mm to be Bouma's b E: mm/ln(1 + b)
 *   gaussWidth(xs, ys)             standard deviation of a sampled non-negative profile
 *   convolvedWidth(s1, s2, dx)     width of the sampled convolution of two Gaussians (integral.convolve, the full sum)
 *   stagesFor(target, grow)        stages a field needs to grow `target` times: quadrature (target^2) or doubling (log2 target)
 *   subtract(input, prediction)    a predictive-coding stage's output: the error max(input - prediction, 0)
 *   excite(Eb)                     the layer 4 cell with purely excitatory feedback (J_t = 0): a hallucination at E_b = 0
 *   millSpeed(Eb, pump)            layer 4 with or without the pump (A = B = C = 1, E_t = 1, J_t = 0.8): laminar.onCenter
 */
import { hemisphereOf, corticalDistance, tuningHalfWidth } from './cortex.js';
import { retinalMmPerDeg } from './eye.js';
import { convolve } from './integral.js';
import { magnification } from '../cmrb/attention.js';
import { onCenter } from '../cmrb/laminar.js';

export const QUADRANTS = Object.freeze(['upper-left', 'upper-right', 'lower-left', 'lower-right']);
export const EYES = Object.freeze(['left', 'right']);
/** Our layer 4 cell (the cmrb parameters): A = B = C = 1; the pump's on-centre E_t = 1 and off-surround J_t = 0.8. */
export const CELL = Object.freeze({ A: 1, B: 1, C: 1, Et: 1, Jt: 0.8 });

/** The eight routes, quadrant by quadrant, left eye before right. */
export const routes = () => QUADRANTS.flatMap((q) => EYES.map((e) => hemisphereOf(q, e)));

const CUTS = Object.freeze({
  'left nerve': (r) => r.eye === 'left', // every fibre of the left eye, before the crossing
  chiasm: (r) => r.crosses, // the middle of the chiasm carries exactly the crossing fibres
  'right tract': (r) => r.hemisphere === 'right', // past the crossing the right tract carries all that ends on the right
});
/** The routes a cut destroys, read off each route's own eye, crossing and hemisphere. @param {'left nerve'|'chiasm'|'right tract'} where */
export function cut(where) {
  const f = CUTS[where]; if (!f) throw new RangeError(`cut must be one of ${Object.keys(CUTS).join(', ')}, got ${where}`);
  return routes().filter(f);
}
/** What each eye still sees: the quadrants whose route survives. @param {ReturnType<typeof routes>} lost */
export function sees(lost) {
  const gone = new Set(lost.map((r) => `${r.quadrant}|${r.eye}`));
  return Object.fromEntries(EYES.map((e) => [e, QUADRANTS.filter((q) => !gone.has(`${q}|${e}`))]));
}

/** Cells needed so every orientation drives some cell to half its peak: preferred orientations at most 2h apart over 180°. */
export function coverCells(k) { const h = tuningHalfWidth(k); return { h, exact: 180 / (2 * h), cells: Math.ceil(180 / (2 * h) - 1e-12) }; }

/** Degrees of field that mm millimetres of V1 cover at eccentricity E (the cmrb map M0 = 8, E2 = 0.75). */
export function hypercolumnDeg(E, mm = 1) { if (!(mm > 0)) throw new RangeError('mm must be positive'); return mm / magnification(E); }

/** Cortex taken by one doubling of eccentricity, E to 2E, and its far limit M0 E2 ln 2. */
export function doubling(E) { if (!(E > 0)) throw new RangeError('E must be positive'); return corticalDistance(2 * E) - corticalDistance(E); }
export const DOUBLING_LIMIT = 8 * 0.75 * Math.LN2;
/** Share of the radial length of the map from the fovea out to Emax that the central E takes. */
export function radialShare(E, Emax = 40) { if (!(Emax > 0) || E < 0 || E > Emax) throw new RangeError('0 <= E <= Emax'); return corticalDistance(E) / corticalDistance(Emax); }
/** How much more the fovea's map in V1 spreads a degree than the retina does (rf22: 0.297 mm a degree). */
export function foveaRatio() { return magnification(0) / retinalMmPerDeg(); }

/** Degrees of field that mm millimetres of cortex cover outward from E, by the cortical-distance integral (the cmrb map). */
export function spanOutward(E, mm = 1, { M0 = 8, E2 = 0.75 } = {}) { if (!(E >= 0 && mm > 0)) throw new RangeError('E >= 0, mm > 0'); return (E + E2) * Math.expm1(mm / (M0 * E2)); }
/** The scale M0 E2 of a log map on which a radial gap of mm millimetres is Bouma's spacing b E (far from the fovea): mm/ln(1 + b). */
export function mapScaleFor(mm, b = 0.5) { if (!(mm > 0 && b > 0)) throw new RangeError('mm and b must be positive'); return mm / Math.log1p(b); }

/** Standard deviation of a sampled non-negative profile ys at positions xs. */
export function gaussWidth(xs, ys) {
  const m0 = ys.reduce((a, b) => a + b, 0); if (!(m0 > 0)) throw new RangeError('profile must have positive mass');
  const mu = xs.reduce((a, x, i) => a + x * ys[i], 0) / m0;
  return Math.sqrt(xs.reduce((a, x, i) => a + (x - mu) ** 2 * ys[i], 0) / m0);
}
const sampled = (s, dx, half) => { const n = Math.round(half / dx); return Array.from({ length: 2 * n + 1 }, (_, i) => Math.exp(-(((i - n) * dx) ** 2) / (2 * s * s))); };
/** Width of the convolution of sampled Gaussians of widths s1 and s2 (step dx, each out to 8 widths), by the full discrete sum. */
export function convolvedWidth(s1, s2, dx = 0.02) {
  if (!(s1 > 0 && s2 > 0 && dx > 0)) throw new RangeError('widths and step must be positive');
  const out = convolve(sampled(s1, dx, 8 * s1), sampled(s2, dx, 8 * s2), { edge: 'full' });
  return gaussWidth(out.map((_, i) => i * dx), out);
}
/** Stages needed to grow a field `target` times: equal-width pooling adds widths in quadrature (n = target²); doubling needs log₂. */
export function stagesFor(target) {
  if (!(target >= 1)) throw new RangeError('target must be >= 1');
  return { quadrature: target * target, doubling: Math.log2(target), doublingWhole: Math.ceil(Math.log2(target) - 1e-12) };
}

/** A subtracting (predictive-coding) stage sends forward only the part of the input the prediction did not explain. */
export function subtract(input, prediction) { return Math.max(0, input - prediction); }
/** The layer 4 cell with feedback that only excites (J_t = 0). */
export function excite(Eb, p = CELL) { return onCenter({ ...p, Eb, Jt: 0 }); }
/** The layer 4 cell's activity, the mill's speed: with the pump (E_t, J_t) or without it. */
export function millSpeed(Eb, pump = true, p = CELL) { return pump ? onCenter({ ...p, Eb }) : onCenter({ ...p, Eb, Et: 0, Jt: 0 }); }

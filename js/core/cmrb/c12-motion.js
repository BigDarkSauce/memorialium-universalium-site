/**
 * Station c12 of Conscious Mind, Resonant Brain (book `cmrb`), Chapter 8: the few computations its films need that
 * js/core/cmrb/motion.js and gwave.js do not carry. Every function is [ours]: a toy that illustrates a mechanism the book
 * states in words (docs/rebuild/cmrb-study/phase3/ch08.md), labelled on screen as our model.
 *
 *   accumulationPeak   a short-range cell dx/dt = -A x + I while a contour stays in its field: peak (I/A)(1 - e^{-A dwell})
 *   scaleResponses     scales of n inputs under a moving dot whose transient trail lasts p: unnormalized k = min(n, v p),
 *                      normalized k/n, and a competition in which each scale is inhibited by the next larger one
 *   averagingCorner    the corner of a barberpole read by averaging: unit votes 0 deg (weight sin phi) and 270 deg (cos phi)
 *   chopsticks         two crossing bars: an intersection vote against each bar's terminator vote plus a bias
 *   primeMatch         one MT- direction under bottom-up input and top-down priming, by the ART Matching Rule
 *   flashCell          the additive cell of Fig 8.18 under one flash, in closed form
 *
 * Pure: no DOM, no clock, no randomness.
 */
import { kernel } from './gwave.js';

const DEG = Math.PI / 180;
const wrapDeg = (a) => ((a % 360) + 360) % 360;

/**
 * Peak of a leaky integrator driven at I for `dwell` seconds from rest.
 * @param {{ A: number, I: number, dwell: number }} p @returns {number}
 */
export function accumulationPeak({ A, I, dwell }) {
  if (!(A > 0) || !(dwell >= 0)) throw new RangeError('accumulationPeak needs A > 0 and dwell >= 0');
  return (I / A) * (1 - Math.exp(-A * dwell));
}

/**
 * How long a contour moving at speed v stays in an elongated field: along its length s when aligned (alpha = 0), across
 * its width d at angle alpha otherwise (the shorter of the two crossings).
 * @param {{ s: number, d: number, v: number, alphaDeg: number }} p @returns {number} seconds
 */
export function dwell({ s, d, v, alphaDeg }) {
  const sn = Math.abs(Math.sin(alphaDeg * DEG)); const cs = Math.abs(Math.cos(alphaDeg * DEG));
  const along = cs > 1e-12 ? s / (v * cs) : Infinity; const across = sn > 1e-12 ? d / (v * sn) : Infinity;
  return Math.min(along, across);
}

/**
 * Scales of widths n_s (increasing) under a dot moving at speed v whose transient trail lasts p: k_s = min(n_s, v p) inputs
 * are active in each field. Unnormalized activity k_s (weights 1); normalized a_s = k_s / n_s (weights 1/n_s, equal total);
 * competitive output out_s = [a_s - a_{s+1}]+ (the largest scale is inhibited by none). Each competitive output but the
 * last rises with v up to v = n_s / p and falls after: a preferred speed n_s / p.
 * @param {{ widths: number[], p: number, v: number }} q
 * @returns {{ raw: number[], norm: number[], out: number[], winner: number }}
 */
export function scaleResponses({ widths, p, v }) {
  for (let i = 1; i < widths.length; i += 1) if (!(widths[i] > widths[i - 1])) throw new RangeError('widths must increase');
  const raw = widths.map((n) => Math.min(n, v * p));
  const norm = raw.map((k, i) => k / widths[i]);
  const out = norm.map((a, i) => Math.max(0, a - (i + 1 < norm.length ? norm[i + 1] : 0)));
  let winner = 0; out.forEach((o, i) => { if (o > out[winner]) winner = i; });
  return { raw, norm, out, winner };
}

/**
 * Direction of a barberpole corner by averaging the two terminator votes, weighted by their contact: horizontal-edge
 * terminators move at 0 deg (weight sin phi), vertical-edge ones at 270 deg (weight cos phi). Smooth in phi.
 * @param {number} phiDeg line orientation from horizontal, 0..90 @returns {number} degrees
 */
export function averagingCorner(phiDeg) {
  const s = Math.sin(phiDeg * DEG); const c = Math.cos(phiDeg * DEG);
  return wrapDeg(Math.atan2(-c, s) / DEG);
}

/**
 * Two crossing bars A and B. The crossing votes "both move up together" with weight 1 on each bar; each bar's own
 * terminators vote "slide my way" with weight termWeight (weak, about 0.2, when occluders make them extrinsic; 1 when
 * they are the bars' own ends), plus the bias on A (bias > 0) or on B (bias < 0). A bar whose own vote beats the crossing
 * by more than `tie` wins it, its boundary is completed through the crossing and it is seen near; the other bar's
 * boundary then has end gaps, the crossing no longer exists for it, and it slides its own way, far. Within `tie`: unstable.
 * @param {{ termWeight: number, bias: number, tie?: number }} p
 * @returns {{ state: 'together' | 'apart' | 'unstable', near: 'A' | 'B' | null, dirA: string, dirB: string, depths: number }}
 */
export function chopsticks({ termWeight, bias, tie = 1e-9 }) {
  const ownA = termWeight + Math.max(0, bias); const ownB = termWeight + Math.max(0, -bias);
  const lead = Math.max(ownA, ownB);
  if (lead < 1 - tie) return { state: 'together', near: null, dirA: 'up', dirB: 'up', depths: 1 };
  if (Math.abs(ownA - ownB) <= tie || Math.abs(lead - 1) <= tie) return { state: 'unstable', near: null, dirA: '?', dirB: '?', depths: 1 };
  const near = ownA > ownB ? 'A' : 'B';
  return { state: 'apart', near, dirA: 'left', dirB: 'right', depths: 2 };
}

/**
 * One direction cell of MT- under the ART Matching Rule [ours]: bottom-up input b for this direction; top-down priming t
 * for this direction (match) multiplies, priming c for other directions divides (driving off-surround):
 *   a = b (1 + g t) / (1 + k c).
 * Priming alone (b = 0) gives nothing; matching priming amplifies; conflicting priming weakens.
 * @param {{ b: number, t?: number, c?: number, g?: number, k?: number }} p @returns {number}
 */
export function primeMatch({ b, t = 0, c = 0, g = 0.5, k = 1 }) {
  return (b * (1 + g * t)) / (1 + k * c);
}

/**
 * The cell of Fig 8.18, dx/dt = -A x + J while a flash is on [on, on + T], closed form.
 * @param {number} t @param {{ A: number, J: number, T: number, on?: number }} p @returns {number}
 */
export function flashCell(t, { A, J, T, on = 0 }) {
  const s = t - on;
  if (s <= 0) return 0;
  if (s <= T) return (J / A) * (1 - Math.exp(-A * s));
  return (J / A) * (1 - Math.exp(-A * T)) * Math.exp(-A * (s - T));
}

/** One flash spread by the kernel: x(t) g(w). Its maximum over w is at w = 0 whenever x > 0. */
export const oneFlashField = (w, x, K) => x * kernel(w, K);

// --- Added for lesson u12 (2026-12-26): the two streams, formotion and the toy midpoint time [ours] ---------------------

const clean = (x) => (Math.abs(x) < 1e-12 ? 0 : x);

/**
 * Two streams for one image (ch08.A) [ours, a linear toy]: a form-stream complex cell tuned to the orientation prefOrient,
 * blind to direction and to contrast polarity (cos² of the orientation difference), and a motion-stream cell tuned to the
 * direction prefDir, pooling orientations and polarities ([cos of the direction difference]⁺).
 * @param {{ lineDeg: number, moveDeg: number, prefOrient?: number, prefDir?: number }} s
 * @returns {{ form: number, motion: number }} vertical line moving right: 1, 1; moving left: 1, 0; a 45° line moving right: 0.5, 1
 */
export function streamCells({ lineDeg, moveDeg, prefOrient = 90, prefDir = 0 }) {
  const c = Math.cos((lineDeg - prefOrient) * DEG);
  const d = Math.cos((moveDeg - prefDir) * DEG);
  return { form: clean(c * c), motion: clean(Math.max(0, d)) };
}

/**
 * Formotion (ch08.E) [ours]: what two apparent-motion frames share. Each frame lists the marks drawn and the boundaries the
 * form stream completes from them; motion can only be carried by what both frames contain.
 * @param {{ marks: string[], boundaries: string[] }} f1 @param {{ marks: string[], boundaries: string[] }} f2
 * @returns {{ marks: string[], boundaries: string[], shared: string[] }} four discs and eight lines, each completing a square:
 *   no shared mark, one shared boundary ('square')
 */
export function correspondence(f1, f2) {
  const both = (a, b) => [...new Set(a)].filter((x) => b.includes(x));
  const marks = both(f1.marks, f2.marks); const boundaries = both(f1.boundaries, f2.boundaries);
  return { marks, boundaries, shared: [...marks, ...boundaries] };
}

/**
 * With the toy weights x0 = e^{-t/tau}, xL = 1 - e^{-t/tau} (gwave.js toyWeights) the two traces are equal, and the summit
 * stands at L/2 for every L < 2K, at t = tau ln 2. @param {number} tau seconds @returns {number} seconds (0.1 -> 0.0693)
 */
export function toyMidTime(tau) {
  if (!(tau > 0)) throw new RangeError('toyMidTime needs tau > 0');
  return tau * Math.LN2;
}

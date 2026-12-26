/**
 * Object motion in Conscious Mind, Resonant Brain (book `cmrb`), Chapter 8. Equations and worked numbers follow
 * docs/rebuild/cmrb-study/phase3/ch08.md:
 *
 *   ch08.C   aperture problem: a detector sees only the normal component (v . n) n; barberpole terminators vote (Figs 8.3-8.4)
 *   ch08.H-I Motion BCS (Fig 8.25): sustained polarity x transient sign gives direction at Level 4, Level 5 pools 4n channels;
 *            Ternus element and group motion from ON/OFF transients through the Gaussian long-range filter (Figs 8.27-8.28)
 *   ch08.J   plaid: the intersection of constraints v . n1 = s1, v . n2 = s2 (Fig 8.29); tilted-line speed (Fig 8.30)
 *   ch08.L-O MT- to MSTv capture: MSTv chooses the direction with most evidence over its field; feedback obeys the ART
 *            Matching Rule (modulatory on-centre, driving off-surround) so the true direction spreads from the ends cycle by
 *            cycle and speed labels are untouched (Figs 8.31, 8.35, 8.37); front timing T = tau L / (2r)
 *   ch08.N   line motion and split priming; induced motion (modulation times nothing is nothing)
 *   ch08.Q   transparency: gated dipole between opposite directions (z = A/(A + B S)); near-to-far inhibition between scales
 *   ch08.S-T directional peak shift f(th) = A G(th - th_p; s_e) - B G(th - th_c; s_i) on the circle (Fig 8.49); Johansson and
 *            Duncker decompositions (Figs 8.48, 8.55)
 *   ch08.U   MODE: dx_i/dt = -A x_i + (B - x_i)(f(x_i) + I_i) - x_i sum_{k != i}(f(x_k) + I_k) (Fig 8.57); the leaky
 *            accumulator and the Bayes identity used as illustrations
 *
 * [ours] (toy parameters, not the book's): Ternus A = 5/s, transient threshold 0.3, K = 1.6 spacings, saturating frames;
 * capture fans (ends 1 for the true direction; interior 0.3 true, 0.35 normal, 0.3 twice for flank directions), on-centre gain
 * 1.5 with ceiling 1, decision margin 0.25, MSTv window radius 1; corner rule; MODE inputs; every worked number in phase3
 * marked [inf] there (line motion, split priming, accumulator, transparency, peak-shift settings, Bayes priors).
 *
 * Pure: no DOM, no clock, no randomness. RK4 takes the step from the caller; finished runs are cached.
 */
import { steady as gateSteady } from './gate.js';
import { kernel } from './gwave.js';

const DEG = Math.PI / 180;
const wrapDeg = (a) => ((a % 360) + 360) % 360;
const dirDegOf = (v) => wrapDeg(Math.atan2(v[1], v[0]) / DEG);

// --- Aperture, plaid, tilted lines -------------------------------------------------------------------------------------

/**
 * What a detector inside the window reports: the component of v along the contour's unit normal.
 * @param {[number, number]} v true velocity @param {number} normalDeg direction of the unit normal
 * @returns {{ vec: [number, number], speed: number, dirDeg: number }}
 */
export function normalComponent(v, normalDeg) {
  const n = [Math.cos(normalDeg * DEG), Math.sin(normalDeg * DEG)];
  const s = v[0] * n[0] + v[1] * n[1];
  const vec = /** @type {[number, number]} */ ([s * n[0], s * n[1]]);
  return { vec, speed: Math.abs(s), dirDeg: s >= 0 ? wrapDeg(normalDeg) : wrapDeg(normalDeg + 180) };
}

/**
 * Intersection of constraints: the one velocity whose normal components match both gratings (v . n_i = s_i).
 * @param {{ normalDeg: number, speed: number }[]} gratings exactly two, with different normals
 * @returns {[number, number]}
 */
export function intersectionOfConstraints(gratings) {
  if (gratings.length !== 2) throw new RangeError('intersection of constraints needs exactly two gratings');
  const [a, b] = gratings.map((g) => [Math.cos(g.normalDeg * DEG), Math.sin(g.normalDeg * DEG), g.speed]);
  const det = a[0] * b[1] - a[1] * b[0];
  if (Math.abs(det) < 1e-12) throw new RangeError('parallel normals: the constraints do not intersect in one point');
  return [(a[2] * b[1] - a[1] * b[2]) / det, (a[0] * b[2] - a[2] * b[0]) / det];
}

/** Perceived speed of a briefly seen line tilted theta from vertical, equal weights for ends and interior: (1 + cos)/2. */
export function tiltedLineSpeed(thetaDeg) {
  return (1 + Math.cos(thetaDeg * DEG)) / 2;
}

// --- Motion BCS -------------------------------------------------------------------------------------------------------

/**
 * Level 2 to Level 5 for a vertical edge on a line: polarity +1 is dark-left/light-right. At a fixed point the luminance
 * changes at dI/dt = -velocity * polarity, so ON transients fire for one sign and OFF for the other; the Level 4 cell for
 * (polarity, ON) codes leftward motion of a +1 edge, and Level 5, pooling both polarities, recovers the true direction.
 * @param {{ polarity: 1 | -1, velocity: 1 | -1 }} edge
 * @returns {{ transient: 'ON' | 'OFF', level4: { polarity: number, transient: 'ON' | 'OFF', direction: number }, direction: number }}
 */
export function edgeDirection({ polarity, velocity }) {
  const transient = -velocity * polarity > 0 ? 'ON' : 'OFF';
  const direction = transient === 'ON' ? -polarity : polarity;
  return { transient, level4: { polarity, transient, direction }, direction };
}

/** Level 4 channels pooled by one Level 5 direction cell: 2 polarities x n orientations x 2 eyes. */
export function level5Channels(n) { return 4 * n; }

/** Combining a sustained and a transient signal: the product needs both, a sum fires to either alone. */
export function combine(sustained, transient, kind) {
  return kind === 'product' ? sustained * transient : sustained + transient;
}

// --- Ternus -----------------------------------------------------------------------------------------------------------

/** Three equal Gaussians at 0, 1, 2 (unit spacing) summed, at the given offsets. */
export function ternusProfile(K, offsets) {
  return offsets.map((w) => kernel(w, K) + kernel(w - 1, K) + kernel(w - 2, K));
}

const sumG = (src, w, K) => { let s = 0; for (const p of src) s += kernel(w - p, K); return s; };

/** Local maxima of S1 + q S2 on a grid of step 0.01, refined by golden section. */
function maximaOf(S1, S2, q, K, lo, hi) {
  const f = (w) => sumG(S1, w, K) + q * sumG(S2, w, K);
  const step = 0.01; const out = [];
  let a = f(lo - step); let b = f(lo);
  for (let w = lo + step; w <= hi + step / 2; w += step) {
    const c = f(w);
    if (b > a && b >= c) out.push(golden(f, w - 2 * step, w));
    a = b; b = c;
  }
  return out.map((w) => ({ w, y: f(w) }));
}

function golden(f, a, b) {
  const g = (Math.sqrt(5) - 1) / 2;
  let c = b - g * (b - a); let d = a + g * (b - a);
  for (let k = 0; k < 60; k++) {
    if (f(c) > f(d)) b = d; else a = c;
    c = b - g * (b - a); d = a + g * (b - a);
  }
  return (a + b) / 2;
}

const ternusCache = new Map();

/**
 * A Ternus display (frame 1 discs at 0, 1, 2; frame 2 at 1, 2, 3) read by transient cells [ours: saturating frames].
 * Polarity-specific sustained cells: at a shared position with the same contrast the frame 1 cell wanes by
 * delta = 1 - e^{-A ISI} during the ISI and waxes back by delta; transients fire only above the threshold. A position joins
 * the frame-1 sources if its waning exceeds the threshold, the frame-2 sources if its waxing does. With reversed contrast the
 * frame 1 (white) cell loses everything and the frame 2 (black) cell gains everything at every shared position. The sources
 * feed the Gaussian long-range filter as a G-wave from the frame-1 group to the frame-2 group.
 * @param {{ ISI: number, A?: number, threshold?: number, K?: number, reverse?: boolean }} p
 * @returns {{ kind: 'element' | 'group' | 'mixed', from: number[], to: number[], start: number, end: number, continuous: boolean, delta: number }}
 */
export function ternus({ ISI, A = 5, threshold = 0.3, K = 1.6, reverse = false }) {
  const key = `${ISI}|${A}|${threshold}|${K}|${reverse}`;
  const hit = ternusCache.get(key);
  if (hit) return hit;
  const f1 = [0, 1, 2]; const f2 = [1, 2, 3];
  const delta = 1 - Math.exp(-A * ISI);
  const from = []; const to = [];
  for (const p of [0, 1, 2, 3]) {
    const in1 = f1.includes(p); const in2 = f2.includes(p);
    const shared = in1 && in2 && !reverse;
    const wane = in1 ? (shared ? delta : 1) : 0;
    const wax = in2 ? (shared ? delta : 1) : 0;
    if (wane > threshold) from.push(p);
    if (wax > threshold) to.push(p);
  }
  const kind = from.length === 1 && to.length === 1 ? 'element' : from.length === 3 && to.length === 3 ? 'group' : 'mixed';
  const lo = -1; const hi = 4;
  let continuous = true;
  for (let c = -15; c <= 15; c += 0.15) {
    if (maximaOf(from, to, Math.exp(c), K, lo, hi).length > 1) { continuous = false; break; }
  }
  const top = (m) => m.reduce((p, q) => (q.y > p.y ? q : p)).w;
  const out = Object.freeze({
    kind, from, to, delta, continuous,
    start: top(maximaOf(from, [], 0, K, lo, hi)), end: top(maximaOf([], to, 1, K, lo, hi)),
  });
  ternusCache.set(key, out);
  return out;
}

// --- Barberpole --------------------------------------------------------------------------------------------------------

/**
 * Terminators of lines at orientation phi (from horizontal, unit spacing) on the edges of a width x height aperture:
 * 2 width sin(phi) on the horizontal edges (they move horizontally, 0 deg) and 2 height cos(phi) on the vertical ones
 * (moving down, 270 deg). The majority captures the stripes.
 * @param {{ width: number, height: number, phiDeg: number }} p
 * @returns {{ horizontal: number, vertical: number, dirDeg: number }}
 */
export function barberpole({ width, height, phiDeg }) {
  const horizontal = 2 * width * Math.abs(Math.sin(phiDeg * DEG));
  const vertical = 2 * height * Math.abs(Math.cos(phiDeg * DEG));
  return { horizontal, vertical, dirDeg: horizontal >= vertical ? 0 : 270 };
}

/**
 * Corner of a rectangular aperture under the cancellation reading (ch08.P.2, informal observation the book reports): the
 * corner motion follows the edge closest to perpendicular to the line; tied edges cancel and leave the line's normal
 * (phi - 90). [ours] band in degrees around 45 counted as a tie.
 * @param {number} phiDeg line orientation, 0..90 @param {number} [band] @returns {number} direction in degrees
 */
export function cornerDirection(phiDeg, band = 0) {
  if (Math.abs(phiDeg - 45) <= band) return wrapDeg(phiDeg - 90);
  return phiDeg > 45 ? 0 : 270;
}

// --- MT- to MSTv capture -------------------------------------------------------------------------------------------------

/** A modulatory on-centre multiplies existing activity: it can enhance but never create (gain x 0 = 0). */
export function modulate(gain, activity) { return gain * activity; }

const captureCache = new Map();

/**
 * Toy MT- to MSTv loop on a line of n positions [ours]. Directions: 0 true (speed label 1), 1 normal (speed label cos theta),
 * 2-3 flank. Each cycle every MSTv cell sums its window per direction; if its winner leads the runner-up by the margin it
 * feeds back: a modulatory on-centre (activity x gain, ceiling 1) at its own MT- position and a driving off-surround that
 * silences the other directions there. Undecided cells send nothing. Synchronous updates.
 * radius is the pooling window, not the front's speed: the margin decides how far the front moves. Measured on 40
 * positions, it advances 1 position per end per cycle at radius 1 and 2, and 2 at radius 3 (after a first cycle that
 * takes 2 at radius 2 and 3). The films use radius 1; captureFront's r per cycle is the book's reading, not this toy.
 * @param {{ n?: number, thetaDeg?: number, gain?: number, margin?: number, radius?: number, maxCycles?: number }} [p]
 * @returns {{ cycles: number, captured: number[], speed: number[], final: number[] }} captured and speed (mean speed label of
 *   each position's strongest direction) before the first cycle and after each; final the winning direction per position
 */
export function capture({ n = 20, thetaDeg = 45, gain = 1.5, margin = 0.25, radius = 1, maxCycles = 200 } = {}) {
  const key = `${n}|${thetaDeg}|${gain}|${margin}|${radius}|${maxCycles}`;
  const hit = captureCache.get(key);
  if (hit) return hit;
  const labels = [1, Math.cos(thetaDeg * DEG), 0, 0];
  let a = Array.from({ length: n }, (_, i) => (i === 0 || i === n - 1 ? [1, 0, 0, 0] : [0.3, 0.35, 0.3, 0.3]));
  const best = (v) => v.reduce((bi, x, i) => (x > v[bi] ? i : bi), 0);
  const settled = (st) => st.filter((v) => v.filter((x) => x > 0).length === 1 && v[0] > 0).length;
  const meanSpeed = (st) => st.reduce((s, v) => s + labels[best(v)], 0) / n;
  const captured = [settled(a)]; const speed = [meanSpeed(a)];
  let cycles = 0;
  while (captured[captured.length - 1] < n && cycles < maxCycles) {
    const next = a.map((v, i) => {
      const sum = [0, 0, 0, 0];
      for (let j = Math.max(0, i - radius); j <= Math.min(n - 1, i + radius); j++) for (let d = 0; d < 4; d++) sum[d] += a[j][d];
      const w = best(sum);
      const second = Math.max(...sum.filter((_, d) => d !== w));
      if ((sum[w] - second) / sum[w] < margin) return v;
      return v.map((x, d) => (d === w ? Math.min(1, modulate(gain, x)) : 0));
    });
    a = next; cycles++;
    captured.push(settled(a)); speed.push(meanSpeed(a));
  }
  const out = Object.freeze({ cycles, captured, speed, final: a.map(best) });
  captureCache.set(key, out);
  return out;
}

/**
 * Capture front read from the book's mechanism [inf]: each cycle of length tau extends the captured region by r from each
 * end, so a line of length L is done at T = tau L / (2r).
 * @param {{ L: number, r: number, tau: number, t: number }} p
 * @returns {{ perEnd: number, uncaptured: number, done: number }}
 */
export function captureFront({ L, r, tau, t }) {
  const perEnd = Math.min(L / 2, (r * t) / tau);
  return { perEnd, uncaptured: Math.max(0, L - 2 * perEnd), done: (tau * L) / (2 * r) };
}

// --- Transparency ----------------------------------------------------------------------------------------------------

/**
 * Opponent directions through habituative gates (z = A/(A + B S)): steady outputs with the motion input on, and the
 * rebound at its offset before the gates recover (the waterfall aftereffect).
 * @param {{ A: number, B: number, J: number, I: number }} p tonic J to both, motion input I to the on channel
 */
export function transparencyDipole({ A, B, J, I }) {
  // gate.js writes dy/dt = A(B - y) - S y; the book's dz/dt = A(1 - z) - B S z is that law with maximum 1 and S scaled by B.
  const zOn = gateSteady(B * (J + I), { A, B: 1 }).y;
  const zOff = gateSteady(B * J, { A, B: 1 }).y;
  const on = (J + I) * zOn; const off = J * zOff;
  return { zOn, zOff, on, off, net: on - off, reboundOn: J * zOn, reboundOff: J * zOff, rebound: J * zOff - J * zOn };
}

/**
 * Linear illustration of near-to-far inhibition (ch08.Q.3): within-scale opponent weight w, big (near) to small (far)
 * weight v within each direction, inputs 1 and a fractional boost to big-scale rightward. Solves
 *   bR = 1 + boost - w bL,  bL = 1 - w bR,  sR = 1 - w sL - v bR,  sL = 1 - w sR - v bL.
 * @param {{ w: number, v: number, boost: number }} p
 */
export function transparencyScales({ w, v, boost }) {
  const d = 1 - w * w;
  const bigRight = (1 + boost - w) / d; const bigLeft = 1 - w * bigRight;
  const a = 1 - v * bigRight; const c = 1 - v * bigLeft;
  const smallRight = (a - w * c) / d; const smallLeft = c - w * smallRight;
  return { bigRight, bigLeft, smallRight, smallLeft };
}

// --- Directional peak shift and vector decomposition --------------------------------------------------------------------

const angDiff = (a, b) => { const d = wrapDeg(a - b); return d > 180 ? d - 360 : d; };

/**
 * f(theta) = A exp(-d_p^2/(2 s_e^2)) - B exp(-d_c^2/(2 s_i^2)) with circular differences; its global maximum.
 * @param {{ thetaP: number, thetaC: number, A: number, sigmaE: number, B: number, sigmaI: number }} p degrees
 * @returns {{ peak: number, height: number, f: (theta: number) => number }}
 */
export function directionalPeakShift({ thetaP, thetaC, A, sigmaE, B, sigmaI }) {
  const f = (t) => {
    const dp = angDiff(t, thetaP) / sigmaE; const dc = angDiff(t, thetaC) / sigmaI;
    return A * Math.exp(-0.5 * dp * dp) - B * Math.exp(-0.5 * dc * dc);
  };
  let bi = 0; let by = -Infinity;
  for (let t = 0; t < 360; t += 0.5) { const y = f(t); if (y > by) { by = y; bi = t; } }
  const peak = wrapDeg(golden(f, bi - 0.5, bi + 0.5));
  return { peak, height: f(peak), f };
}

/** A part's velocity relative to its frame. @param {[number, number]} part @param {[number, number]} frame */
export function frameSubtract(part, frame) {
  return [part[0] - frame[0], part[1] - frame[1]];
}

/**
 * Johansson's two dots, (0, a sin wt) and (a sin wt, 0): the shared component along the 45 deg diagonal and each dot's
 * relative part along the other diagonal.
 * @param {number} t @param {{ a: number, omega: number }} p
 */
export function johansson(t, { a, omega }) {
  const s = a * Math.sin(omega * t);
  const dots = [[0, s], [s, 0]];
  const common = [s / 2, s / 2];
  const relative = dots.map((d) => frameSubtract(/** @type {[number, number]} */ (d), /** @type {[number, number]} */ (common)));
  /** Split one velocity into its projection on the diagonal (1, 1) and the rest. @param {[number, number]} v */
  const splitVelocity = (v) => {
    const m = (v[0] + v[1]) / 2;
    const c = /** @type {[number, number]} */ ([m, m]);
    const rel = frameSubtract(v, c);
    return { common: c, relative: rel, commonDeg: dirDegOf(c), relativeDeg: dirDegOf(rel) };
  };
  return { dots, common, relative, splitVelocity };
}

/**
 * Duncker's wheel, radius 1 rolling right at unit angular speed: rim (t - sin t, 1 - cos t), hub (t, 1); relative position
 * (-sin t, -cos t) is a unit circle traversed clockwise.
 * @param {number} t
 */
export function duncker(t) {
  return {
    rim: [t - Math.sin(t), 1 - Math.cos(t)], hub: [t, 1], relative: [-Math.sin(t), -Math.cos(t)],
    rimVel: [1 - Math.cos(t), Math.sin(t)], hubVel: [1, 0], relVel: [-Math.cos(t), Math.sin(t)],
  };
}

// --- MODE and decisions ----------------------------------------------------------------------------------------------

const modeCache = new WeakMap();

/**
 * The LIP recurrent shunting field of MODE, integrated by RK4 with inputs on for t < inputUntil:
 *   dx_i/dt = -A x_i + (B - x_i)(f(x_i) + I_i) - x_i sum_{k != i}(f(x_k) + I_k).
 * @param {{ I: number[], A: number, B: number, f: (w: number) => number, dt: number, T: number, inputUntil: number }} p
 *   f should be a memoised signal (signal.js power or sigmoid) so repeated calls hit the cache
 * @returns {{ x: number[], winner: number, min: number, max: number, times: Float64Array, frames: Float64Array }}
 */
export function modeRun({ I, A, B, f, dt, T, inputUntil }) {
  const key = `${I.join(',')}|${A}|${B}|${dt}|${T}|${inputUntil}`;
  let byF = modeCache.get(f);
  if (!byF) { byF = new Map(); modeCache.set(f, byF); }
  const hit = byF.get(key);
  if (hit) return hit;
  const n = I.length; const steps = Math.round(T / dt);
  const deriv = (x, on, out) => {
    let S = 0; const e = new Float64Array(n);
    for (let i = 0; i < n; i++) { e[i] = f(x[i]) + (on ? I[i] : 0); S += e[i]; }
    for (let i = 0; i < n; i++) out[i] = -A * x[i] + (B - x[i]) * e[i] - x[i] * (S - e[i]);
  };
  let x = new Float64Array(n);
  const k = [0, 1, 2, 3].map(() => new Float64Array(n)); const y = new Float64Array(n);
  const times = new Float64Array(steps + 1); const frames = new Float64Array((steps + 1) * n);
  let min = 0; let max = 0;
  for (let s = 1; s <= steps; s++) {
    const on = (s - 0.5) * dt < inputUntil;
    deriv(x, on, k[0]);
    for (let i = 0; i < n; i++) y[i] = x[i] + 0.5 * dt * k[0][i];
    deriv(y, on, k[1]);
    for (let i = 0; i < n; i++) y[i] = x[i] + 0.5 * dt * k[1][i];
    deriv(y, on, k[2]);
    for (let i = 0; i < n; i++) y[i] = x[i] + dt * k[2][i];
    deriv(y, on, k[3]);
    const nx = new Float64Array(n);
    for (let i = 0; i < n; i++) {
      nx[i] = x[i] + (dt / 6) * (k[0][i] + 2 * k[1][i] + 2 * k[2][i] + k[3][i]);
      if (nx[i] < min) min = nx[i];
      if (nx[i] > max) max = nx[i];
      frames[s * n + i] = nx[i];
    }
    x = nx; times[s] = s * dt;
  }
  const xs = Array.from(x);
  const out = Object.freeze({ x: xs, winner: xs.indexOf(Math.max(...xs)), min, max, times, frames });
  byF.set(key, out);
  return out;
}

/**
 * Leaky accumulator dx/dt = -a x + k c from 0: reaches theta at t* = -(1/a) ln(1 - a theta/(k c)) only if k c > a theta.
 * @param {{ a: number, k: number, theta: number, c: number }} p @returns {number}
 */
export function accumulatorTime({ a, k, theta, c }) {
  const q = (a * theta) / (k * c);
  return q < 1 ? -Math.log(1 - q) / a : Infinity;
}

/**
 * Line motion by an attentional gradient: input L everywhere plus a(x) = amp exp(-x^2/(2 width^2)); a cell
 * dv/dt = -v + L + a(x) from 0 reaches theta at t(x) = -ln(1 - theta/(L + a(x))) where L + a(x) > theta.
 * @param {{ L?: number, amp?: number, width?: number, theta?: number }} [p]
 */
export function lineMotion({ L = 0.6, amp = 0.5, width = 1, theta = 0.8 } = {}) {
  const reach = theta - L < amp ? width * Math.sqrt(2 * Math.log(amp / (theta - L))) : 0;
  const time = (x) => {
    const v = L + amp * Math.exp(-(x * x) / (2 * width * width));
    return v > theta ? -Math.log(1 - theta / v) : Infinity;
  };
  return { reach, time };
}

/**
 * Split priming: primes are Gaussians of the given width at both ends of a bar, each decaying with time constant tau from
 * its dot's onset; the second dot comes `second` before the bar, the first `lead` earlier still. The fronts meet at the
 * weakest point of the summed primes between the dots.
 * @param {{ lead: number, length?: number, width?: number, tau?: number, second?: number }} p seconds and bar units
 * @returns {number} distance from the first dot
 */
export function splitPriming({ lead, length = 4, width = 1, tau = 0.2, second = 0.05 }) {
  const a1 = Math.exp(-(second + lead) / tau); const a2 = Math.exp(-second / tau);
  const P = (x) => a1 * kernel(x, width) + a2 * kernel(x - length, width);
  return golden((x) => -P(x), 0.25 * length, 0.75 * length);
}

/**
 * p(S | I) = p(S) p(I | S) / p(I), with p(I) = sum p(S) p(I | S).
 * @param {number[]} priors @param {number[]} likelihoods
 * @returns {{ evidence: number, posterior: number[] }}
 */
export function bayes(priors, likelihoods) {
  const joint = priors.map((p, i) => p * likelihoods[i]);
  const evidence = joint.reduce((s, v) => s + v, 0);
  return { evidence, posterior: joint.map((v) => v / evidence) };
}

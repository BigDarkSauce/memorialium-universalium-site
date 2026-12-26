/**
 * Conscious Mind, Resonant Brain (book `cmrb`): attentional shrouds, crowding, remapping and invariant recognition, computed.
 *
 * Implements Chapter 6 (pp. 250-279, PDF 277-306; Figures 6.1-6.19): the surface-shroud resonance as a recurrent shunting
 * on-centre off-surround network between V4 and PPC (ch06.C.1, Figs 6.1-6.2), extinction in neglect (ch06.F.2), contrast
 * normalization in change blindness (ch06.I.2), cortical magnification, log-polar mapping and crowding (ch06.H.1, Figs 6.9-6.11),
 * salient features on the surface contour and the saccade sequence they drive (ch06.K.3, M.1, Fig. 6.15), predictive remapping
 * by gain fields (ch06.N.1, Fig. 6.3), shroud-gated reset of invariant categories (ARTSCAN, ch06.L.1, Fig. 6.14), view-category
 * integrators (pARTSCAN, ch06.O, Figs 6.17-6.19), target swapping (Li and DiCarlo, ch06.P.1) and volitional imagery (ch06.J.2).
 * Equations follow docs/rebuild/cmrb-study/phase3/ch06.md; the chapter itself prints none, so every formula is [inf]:
 *     shroud network   dx_i/dt = -A x_i + (B - x_i)[I_i + f(x_i)] - x_i Σ_{k≠i} f(x_k)
 *     magnification    M(E) = M0/(1 + E/E2) mm/deg [ext: a common fit, M0 = 8, E2 = 0.75, illustrative]
 *     log-polar        u(E) = ∫0^E M = M0 E2 ln(1 + E/E2)
 * [ours]: A = B = 1, inputs 1.0 and 0.9 for 20 time units then 40 off, f = 4x², 4x²/(0.25 + x²) or 2x; the merging distance
 * w = 3 mm; the lesion halving an input; the resonance level 0.3; salience values; gain-field grid (retinal -24..24, eye -16..16,
 * step 2, width 3); the event model of ARTSCAN (a logic, not the published network).
 *
 * Pure: no DOM, no clock, no randomness. The shroud run is fixed-step RK4 (signal.js) with the step passed in, cached; everything
 * else is closed form or a short pass. Reuses shunting.js and signal.js.
 */

import { rk4 } from './signal.js';
import { equilibrium } from './shunting.js';

// --- The surface-shroud resonance (ch06.C.1) ------------------------------------------------------------------------------

/** The three feedback signals of the worked run: faster than linear, sigmoid, linear. */
export const SHROUD_SIGNALS = Object.freeze({
  square: (x) => 4 * x * x,
  sigmoid: (x) => (4 * x * x) / (0.25 + x * x),
  linear: (x) => 2 * x,
});

const shroudCache = new Map();
const fnIds = new WeakMap();
let nextFn = 1;
const fnId = (f) => { if (!fnIds.has(f)) fnIds.set(f, nextFn++); return fnIds.get(f); };

/**
 * The PPC shroud competition: inputs on for `on` time units, then off for `off`; RK4 with step dt; samples every 0.1.
 * @param {{ f: (x: number) => number, inputs?: number[], on?: number, off?: number, dt: number, A?: number, B?: number }} p
 * @returns {{ atOffset: number[], final: number[], winner: number|null, at: (t: number) => number[] }}
 *   winner is the index holding all the stored activity (others below 1e-3), or null when several are stored.
 *   f = 4x²: 0.653, 0.331 at offset, 0.51 and 0 at the end; sigmoid: 0.732 and 0; f = 2x: 0.257 and 0.243 (no choice).
 */
export function shroud({ f, inputs = [1, 0.9], on = 20, off = 40, dt, A = 1, B = 1 }) {
  const key = `${fnId(f)}|${inputs.join(',')}|${on}|${off}|${dt}|${A}|${B}`;
  const hit = shroudCache.get(key);
  if (hit) return hit;
  const n = inputs.length;
  const every = Math.max(1, Math.round(0.1 / dt));
  const samples = [];
  let lit = true;
  const F = new Float64Array(n);
  const deriv = (x, out) => {
    let total = 0;
    for (let i = 0; i < n; i++) { F[i] = f(x[i]); total += F[i]; }
    for (let i = 0; i < n; i++) out[i] = -A * x[i] + (B - x[i]) * ((lit ? inputs[i] : 0) + F[i]) - x[i] * (total - F[i]);
  };
  const stepsOn = Math.round(on / dt);
  const mid = rk4(deriv, new Float64Array(n), dt, stepsOn, (x, s) => { if (s % every === 0) samples.push(Array.from(x)); });
  lit = false;
  const end = rk4(deriv, mid, dt, Math.round(off / dt), (x, s) => { if (s > 0 && (s + stepsOn) % every === 0) samples.push(Array.from(x)); });
  const final = Array.from(end);
  const alive = final.map((v, i) => (v > 1e-3 ? i : -1)).filter((i) => i >= 0);
  const r = {
    atOffset: Array.from(mid),
    final,
    winner: alive.length === 1 ? alive[0] : null,
    at: (t) => samples[Math.min(samples.length - 1, Math.max(0, Math.round(t / (every * dt))))],
  };
  if (shroudCache.size > 32) shroudCache.clear();
  shroudCache.set(key, r);
  return r;
}

// --- Neglect and change blindness: normalized shares (ch06.F.2, I.2) ------------------------------------------------------

/**
 * Extinction (ch06.F.2): feedforward normalization x_i = I_i/(1 + Σ I) (shunting.js equilibrium, A = B = 1); a lesion scaling
 * the left input lets it win alone but lose to an intact right input.
 * @param {{ lesion: number }} p the left input's remaining fraction
 * @returns {{ alone: number, withRival: { left: number, right: number } }} 0.5: 0.333; 0.2 against 0.4.
 */
export function extinction({ lesion }) {
  const alone = equilibrium([lesion], { A: 1, B: 1 }).x[0];
  const [left, right] = equilibrium([lesion, 1], { A: 1, B: 1 }).x;
  return { alone, withRival: { left, right } };
}

/**
 * Change blindness (ch06.I.2): every flicker lights n regions equally; each gets 1/(1 + n).
 * @param {number} n @param {{ resonance?: number }} [p] the level a shroud needs (0.3, [ours])
 * @returns {{ share: number, resonates: boolean }} n = 1, 2, 4, 10: 0.5, 0.333, 0.2, 0.091.
 */
export function changeBlindness(n, { resonance = 0.3 } = {}) {
  const share = equilibrium(Array(n).fill(1), { A: 1, B: 1 }).x[0];
  return { share, resonates: share >= resonance };
}

/**
 * A volitional focus multiplying one region's input against `others` unit regions.
 * @param {{ boost: number, others: number }} p @returns {{ focus: number, other: number, ratio: number }} 3 and 9: 3/13, 1/13.
 */
export function focusAdvantage({ boost, others }) {
  const x = equilibrium([boost, ...Array(others).fill(1)], { A: 1, B: 1 }).x;
  return { focus: x[0], other: x[1], ratio: x[0] / x[1] };
}

// --- Cortical magnification and crowding (ch06.H.1) -----------------------------------------------------------------------

const MAG = Object.freeze({ M0: 8, E2: 0.75, w: 3 });

/** M(E) = M0/(1 + E/E2), mm of V1 per degree. @param {number} E eccentricity (deg) @param {{ M0?: number, E2?: number }} [p] */
export function magnification(E, { M0 = MAG.M0, E2 = MAG.E2 } = {}) { return M0 / (1 + E / E2); }

/** Linearized cortical separation of two points s degrees apart at E: s M(E). @param {number} s @param {number} E */
export function corticalDistance(s, E, p) { return s * magnification(E, p); }

/**
 * Critical spacing in the linear form (shrouds merge closer than w mm): s_c = w (1 + E/E2)/M0; s_c/E → w/(M0 E2) = 0.5 (Bouma).
 * @param {number} E @param {{ M0?: number, E2?: number, w?: number }} [p] @returns {number} E = 1, 5, 10, 20: 0.875, 2.875, 5.375, 10.375.
 */
export function criticalSpacing(E, { M0 = MAG.M0, E2 = MAG.E2, w = MAG.w } = {}) { return (w * (1 + E / E2)) / M0; }

/** Log-polar cortical position u(E) = M0 E2 ln(1 + E/E2) (the integral of M). @param {number} E @param {{ M0?: number, E2?: number }} [p] */
export function corticalPosition(E, { M0 = MAG.M0, E2 = MAG.E2 } = {}) { return M0 * E2 * Math.log(1 + E / E2); }

/**
 * Exact merging spacing on the log-polar map: u(E + s) - u(E) = w ⇒ s_c = (E2 + E)(e^{w/(M0 E2)} - 1); s_c/E → e^{0.5} - 1 = 0.649.
 * The linear form above is its first-order term. @param {number} E @param {{ M0?: number, E2?: number, w?: number }} [p]
 */
export function criticalSpacingLogPolar(E, { M0 = MAG.M0, E2 = MAG.E2, w = MAG.w } = {}) {
  return (E2 + E) * (Math.exp(w / (M0 * E2)) - 1);
}

/** Do two items s degrees apart, the nearer at E, share one shroud (log-polar distance below w)? */
export function crowded(E, s, { M0 = MAG.M0, E2 = MAG.E2, w = MAG.w } = {}) {
  return corticalPosition(E + s, { M0, E2 }) - corticalPosition(E, { M0, E2 }) < w;
}

// --- Salient features and saccades (ch06.K.3, M.1) ------------------------------------------------------------------------

/**
 * Salience of each vertex of a closed surface contour: its turning angle over π (corners outrank straight stretches).
 * @param {[number, number][]} pts polygon vertices in order @returns {number[]} square 0.5 each, equilateral triangle 2/3.
 */
export function contourSalience(pts) {
  const n = pts.length;
  return pts.map((p, i) => {
    const a = pts[(i + n - 1) % n]; const b = pts[(i + 1) % n];
    const t1 = Math.atan2(p[1] - a[1], p[0] - a[0]); const t2 = Math.atan2(b[1] - p[1], b[0] - p[0]);
    let d = t2 - t1;
    while (d > Math.PI) d -= 2 * Math.PI;
    while (d < -Math.PI) d += 2 * Math.PI;
    return Math.abs(d) / Math.PI;
  });
}

/**
 * The Target Position stage: choose the most salient position, which then inhibits itself, and so on (ch06.M.1).
 * @param {number[]} salience @param {{ count?: number }} [p] @returns {number[]} visit order (ties: lower index first)
 *   corners 1.0, 0.9, 0.8, 0.7 with midpoints 0.4: the corners in order, then the midpoints.
 */
export function saccadeSequence(salience, { count = salience.length } = {}) {
  const left = salience.slice();
  const order = [];
  for (let k = 0; k < count; k++) {
    let best = -1;
    for (let i = 0; i < left.length; i++) if (left[i] !== -Infinity && (best < 0 || left[i] > left[best])) best = i;
    if (best < 0) break;
    order.push(best); left[best] = -Infinity;
  }
  return order;
}

// --- Predictive remapping (ch06.N.1) --------------------------------------------------------------------------------------

/** Head-centred position = retinal position + eye position (one dimension, degrees). */
export function headCentred(retinal, eye) { return retinal + eye; }

/**
 * A saccade across an attended surface: the outflow command sets the eye position at once; the image moves later.
 * @param {{ retinal: number, eye: number, saccade: number, predictive: boolean }} p
 * @returns {{ before: number, during: number, after: number, shroudHolds: boolean }} +8, -3, +6: 5, 5, 5 predictive; 5, 11, 5 not.
 */
export function remap({ retinal, eye, saccade, predictive }) {
  const before = headCentred(retinal, eye);
  const eyeAfter = eye + saccade; const retinalAfter = retinal - saccade;
  const during = predictive ? headCentred(retinalAfter, eyeAfter) : headCentred(retinal, eyeAfter);
  const after = headCentred(retinalAfter, eyeAfter);
  return { before, during, after, shroudHolds: during === before };
}

const GF = (() => {
  const units = [];
  for (let r = -24; r <= 24; r += 2) for (let e = -16; e <= 16; e += 2) units.push([r, e]);
  return { units, sigma: 3 };
})();

/**
 * A gain-field population (LIP): each unit multiplies a retinal tuning by an eye-position tuning (both Gaussian); the
 * head-centred position is read out as the activity-weighted mean of r_pref + e_pref.
 * @param {number} retinal @param {number} eye
 * @returns {{ head: number, peak: number }} decodes retinal + eye inside the grid (e.g. +8, -3 -> 5.0).
 */
export function gainField(retinal, eye) {
  const k = 1 / (2 * GF.sigma * GF.sigma);
  let s = 0; let m = 0; let peak = 0;
  for (const [r, e] of GF.units) {
    const a = Math.exp(-k * (retinal - r) ** 2) * Math.exp(-k * (eye - e) ** 2);
    s += a; m += a * (r + e); if (a > peak) peak = a;
  }
  return { head: m / s, peak };
}

// --- Shroud-gated reset and invariant learning (ch06.L, O, P) -------------------------------------------------------------

/**
 * Two inhibitions in series (shroud ⊣ Category Reset ⊣ ITa): the logic table of ch06.L.1.
 * @param {{ shroud: boolean, viewChanged?: boolean, collapsed?: boolean }} p
 * @returns {{ viewReset: boolean, invariantReset: boolean }}
 */
export function resetGate({ shroud: on, viewChanged = false, collapsed = false }) {
  if (on) return { viewReset: viewChanged, invariantReset: false };
  return { viewReset: viewChanged || collapsed, invariantReset: viewChanged || collapsed };
}

/**
 * ARTSCAN as a logic of events (ours, after Figs 6.3, 6.14 and 6.19). Events: { look: surface, view } fixates a surface and
 * yields a view; { swap: object, view } replaces the object during a saccade (no attention shift); { saccade: true } shuts
 * the current view category off. A shroud on a surface protects the active invariant category; attending another surface
 * collapses it and the reset burst clears the category. A known view activates its category; a new view joins the active one,
 * or founds a new one. With `integrators` (pARTSCAN) views stay integrated across saccades until the shroud collapses, so a
 * known view binds every integrated view of the episode to its category (absorbing a category founded in the episode).
 * `lesion` removes shrouds: every view change resets.
 * @param {object[]} events @param {{ integrators?: boolean, lesion?: boolean }} [o]
 * @returns {{ categories: string[][], resets: number }}
 */
export function artscan(events, { integrators = false, lesion = false } = {}) {
  const cats = []; const home = new Map();
  let shroudOn = null; let active = null; let episode = []; let founded = new Set(); let resets = 0; let lastView = null;
  const bind = (view, k) => { if (!cats[k].includes(view)) cats[k].push(view); home.set(view, k); };
  for (const ev of events) {
    if (ev.saccade) { if (!integrators) episode = []; continue; }
    const view = ev.view;
    if (lesion) {
      if (active !== null && view !== lastView) { active = null; resets++; }
    } else if (ev.look !== undefined && shroudOn !== ev.look) {
      if (shroudOn !== null) { resets++; active = null; episode = []; founded = new Set(); }
      shroudOn = ev.look;
    }
    lastView = view;
    if (home.has(view)) {
      const k = home.get(view);
      if (integrators) {
        for (const v of episode) {
          const from = home.get(v);
          if (from !== k && founded.has(from)) cats[from] = cats[from].filter((u) => u !== v);
          bind(v, k);
        }
      }
      active = k;
    } else if (active !== null) bind(view, active);
    else { cats.push([]); active = cats.length - 1; founded.add(active); bind(view, active); }
    episode.push(view);
  }
  return { categories: cats.filter((c) => c.length > 0), resets };
}

// --- Volitional imagery (ch06.J.2) ----------------------------------------------------------------------------------------

/**
 * A top-down on-centre gives net input E - scale·inh; balanced priming (scale 1, E = inh) gives zero; the basal ganglia's
 * volitional signal scales inhibition down so the expectation can fire its cells.
 * @param {{ E: number, inh: number, scale: number, theta: number }} p @returns {{ net: number, fires: boolean }}
 */
export function volition({ E, inh, scale, theta }) {
  const net = E - scale * inh;
  return { net, fires: net > theta };
}

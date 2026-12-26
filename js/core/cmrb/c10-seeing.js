/**
 * Conscious Mind, Resonant Brain (book `cmrb`), station c10 "Conscious seeing and invariant recognition": the computations its
 * films need beyond js/core/cmrb/attention.js (Chapter 6 and the Chapter 1 preview P; docs/rebuild/cmrb-study/phase3/ch06.md,
 * ch01.md). Every one is a toy of ours, labelled so on screen:
 *
 *   synchrony     two bells (seeing and knowing) as phase oscillators that lock when coupled strongly enough (ch06.G.1:
 *                 the two resonances synchronize through shared areas). φ' = Δω - 2K sin φ, locked iff |Δω| <= 2K, at
 *                 φ* = asin(Δω/(2K)).
 *   surfaceContour  filling-in on a line inside a closed or an open boundary (filling.js steady state), then a contrast-
 *                 sensitive on-centre off-surround read of the filled surface: strong at the rims of a closed surface,
 *                 weak everywhere for an open one (ch06.K.1).
 *   stereogram    a random dot stereogram built as the chapter describes (ch06.Q.1): copy one random image, shift the
 *                 hidden region in the copy, the shift covers some dots and leaves a gap that is refilled at random.
 *   positions     how many view- and position-specific ART 1 categories one shape makes when shown at several places
 *                 (art.js art1), against one invariant category (ch06.A.1: the combinatorial explosion avoided).
 *   differenceVector, recalibrate  inhibitory matching T - P and mismatch learning that tracks a growing arm (ch01.P.2).
 *
 * Pure: no DOM, no clock, no Math.random (the stereogram's dots come from a fixed linear congruential sequence).
 */
import { rk4 } from './signal.js';
import { permeability, steady } from './filling.js';
import { art1 } from './art.js';

// --- Two bells in step (ch06.G.1) ------------------------------------------------------------------------------------------

/**
 * Phase difference of two coupled oscillators, natural frequencies apart by dw, each pulled toward the other with strength K.
 * @param {{ dw: number, K: number, phi0?: number, T?: number, dt?: number }} p
 * @returns {{ phi: number, rate: number, locked: boolean, phiStar: number|null, slips: number, at: (t: number) => number }}
 *   phi is unwrapped; slips counts whole turns of 2π gained; at(t) samples φ every 0.05.
 */
export function synchrony({ dw, K, phi0 = 2, T = 20, dt = 0.01 }) {
  const deriv = (x, out) => { out[0] = dw - 2 * K * Math.sin(x[0]); };
  const every = Math.max(1, Math.round(0.05 / dt)); const samples = [];
  const end = rk4(deriv, [phi0], dt, Math.round(T / dt), (x, s) => { if (s % every === 0) samples.push(x[0]); });
  const phi = end[0]; const rate = dw - 2 * K * Math.sin(phi);
  const locked = Math.abs(dw) <= 2 * K;
  return {
    phi, rate, locked,
    phiStar: locked ? Math.asin(dw / (2 * K)) : null,
    slips: Math.floor(Math.abs(phi - phi0) / (2 * Math.PI)),
    at: (t) => samples[Math.min(samples.length - 1, Math.max(0, Math.round(t / (every * dt))))],
  };
}

// --- Surface contours (ch06.K.1) ------------------------------------------------------------------------------------------

/**
 * A surface filled in on a line of n cells from sources on [from, to); a closed boundary walls both ends of the region, an
 * open one has no walls (the boundary has gaps), so the filling leaks out. The surface contour at cell i is the on-centre
 * off-surround contrast max(0, S_i - (S_{i-1} + S_{i+1})/2) (a line end mirrors itself), divided by the largest filled value of the closed case.
 * @param {{ closed: boolean, n?: number, from?: number, to?: number, D?: number, delta?: number }} p
 * @returns {{ S: number[], C: number[], peak: number, rims: number[] }} rims: the contour at the cells just inside each end
 */
export function surfaceContour({ closed, n = 24, from = 7, to = 17, D = 0.01, delta = 1 }) {
  const X = Array.from({ length: n }, (_, i) => (i >= from && i < to ? 1 : 0));
  const walls = closed ? [from - 1, to - 1] : [];
  const P = permeability(new Array(n).fill(0), { delta, epsilon: 0, walls });
  const S = Array.from(steady(X, P, D));
  const ref = closed ? Math.max(...S) : Math.max(...Array.from(steady(X, permeability(new Array(n).fill(0), { delta, epsilon: 0, walls: [from - 1, to - 1] }), D)));
  const C = S.map((s, i) => {
    const l = i > 0 ? S[i - 1] : s; const r = i < n - 1 ? S[i + 1] : s;
    return Math.max(0, s - (l + r) / 2) / ref;
  });
  return { S, C, peak: Math.max(...C), rims: [C[from], C[to - 1]] };
}

// --- A random dot stereogram (ch06.Q.1) -----------------------------------------------------------------------------------

/** A fixed pseudo-random sequence (Park-Miller): the same seed always gives the same dots. */
function lcg(seed) { let s = (Math.floor(seed) % 2147483646) + 1; return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }

/**
 * @param {{ w?: number, h?: number, region?: [number, number, number, number], d?: number, seed?: number }} p
 *   region [x0, x1, y0, y1): the hidden square; d: its shift (to the left) in the right eye's image.
 * @returns {{ left: number[][], right: number[][], refilled: [number, number][], region: number[], d: number }}
 */
export function stereogram({ w = 16, h = 12, region = [5, 11, 3, 9], d = 2, seed = 7 } = {}) {
  const rnd = lcg(seed); const [x0, x1, y0, y1] = region;
  const left = Array.from({ length: h }, () => Array.from({ length: w }, () => (rnd() < 0.5 ? 1 : 0)));
  const right = left.map((row) => row.slice());
  const refilled = [];
  for (let y = y0; y < y1; y += 1) {
    for (let x = x0; x < x1; x += 1) right[y][x - d] = left[y][x];
    for (let x = x1 - d; x < x1; x += 1) { right[y][x] = rnd() < 0.5 ? 1 : 0; refilled.push([x, y]); }
  }
  return { left, right, refilled, region, d };
}

/** The share of cells of a row band where the right image at x - dd equals the left image at x (dots fuse at disparity dd). */
export function fuseShare(rds, dd, { xs, ys }) {
  let hit = 0; let all = 0;
  for (const y of ys) for (const x of xs) { if (x - dd < 0 || x - dd >= rds.left[0].length) continue; all += 1; if (rds.right[y][x - dd] === rds.left[y][x]) hit += 1; }
  return all ? hit / all : 0;
}

// --- View-specific against invariant categories (ch06.A.1) ----------------------------------------------------------------

/**
 * A shape (a bit pattern) shown at `places` positions on a retina, each shifted by its own width so no two copies overlap;
 * ART 1 at vigilance rho learns one view- and position-specific category per place. One invariant category would do.
 * @param {number[]} shape @param {number} places @param {{ rho?: number }} [o]
 * @returns {{ specific: number, invariant: number, retina: number }}
 */
export function positions(shape, places, { rho = 0.9 } = {}) {
  const L = shape.length * places;
  const inputs = Array.from({ length: places }, (_, k) => ({ id: `p${k}`, v: Array.from({ length: L }, (_, i) => (i >= k * shape.length && i < (k + 1) * shape.length ? shape[i - k * shape.length] : 0)) }));
  return { specific: art1(inputs, { rho }).categories.length, invariant: 1, retina: L };
}

// --- Inhibitory matching and mismatch learning (ch01.P.2) ----------------------------------------------------------------

/** The difference vector D = T - P and its length. @param {number[]} T @param {number[]} P */
export function differenceVector(T, P) {
  const D = T.map((t, i) => t - P[i]);
  return { D, length: Math.hypot(...D) };
}

/**
 * A gain that recalibrates by mismatch: each trial w += r (L - w), where L is the arm's length that year; the error L - w
 * drives learning and vanishes at success, so the gain follows the growing body and keeps no trace of the old one.
 * @param {{ lengths: number[], r: number, trials: number, w0?: number }} p
 * @returns {{ w: number[], err: number[] }} w and the error left at the end of each year
 */
export function recalibrate({ lengths, r, trials, w0 = lengths[0] }) {
  let w = w0; const ws = []; const errs = [];
  for (const L of lengths) { for (let k = 0; k < trials; k += 1) w += r * (L - w); ws.push(w); errs.push(L - w); }
  return { w: ws, err: errs };
}

// --- Seeing and knowing: two resonances and their lesions (ch06.F.3, G.1, G.2) -------------------------------------------

/**
 * Which resonances can form with V4 intact and IT and PPC each intact or lesioned (our logic of Figures 6.27 and 6.28):
 * knowing is a feature-category resonance through V4 and IT, seeing a surface-shroud resonance through V4 and PPC, and
 * reaching is guided by the shroud. A V1 lesion (blindsight) removes the V4 surface itself.
 * @param {{ v4?: boolean, it?: boolean, ppc?: boolean }} p
 * @returns {{ knows: boolean, sees: boolean, reaches: boolean, inStep: boolean }} inStep: both ring, sharing V2 and V4
 */
export function resonances({ v4 = true, it = true, ppc = true } = {}) {
  const knows = v4 && it; const sees = v4 && ppc;
  return { knows, sees, reaches: sees, inStep: knows && sees };
}

// --- Why V4: seen against recognized surfaces (ch06.D.1) -----------------------------------------------------------------

/**
 * A vertical bar behind a horizontal occluder, along a line of n positions: the occluder covers [o0, o1), the bar's visible
 * parts cover [b0, b1) outside it. V2 completes the bar across the occluder (amodal, for recognition); V4 holds, at each
 * position, only the nearest opaque surface (for seeing). Were V2's completion seen too, two surfaces would stand at one
 * place: the occluder would look transparent there.
 * @param {{ n: number, occluder: [number, number], bar: [number, number] }} p
 * @returns {{ v2: number[], v4: number[], doubled: number[] }} v2: 1 where the bar is represented (completed);
 *   v4: the number of surfaces seen at each place (0 or 1); doubled: places with two surfaces if V2 were seen
 */
export function occlusion({ n, occluder: [o0, o1], bar: [b0, b1] }) {
  const v2 = []; const v4 = []; const doubled = [];
  for (let i = 0; i < n; i += 1) {
    const occ = i >= o0 && i < o1; const bar = i >= b0 && i < b1;
    v2.push(bar ? 1 : 0);
    v4.push(occ || bar ? 1 : 0);
    if (occ && bar) doubled.push(i);
  }
  return { v2, v4, doubled };
}

// --- Cerebral dominance and the split brain (ch01.P.3) -------------------------------------------------------------------

/**
 * A flash in one visual half-field reaches the opposite hemisphere; speech is in the left hemisphere; the corpus callosum
 * carries it across when intact.
 * @param {{ field: 'left'|'right', callosum: boolean }} p @returns {{ reaches: 'left'|'right', named: boolean }}
 */
export function splitBrain({ field, callosum }) {
  const reaches = field === 'left' ? 'right' : 'left';
  return { reaches, named: reaches === 'left' || callosum };
}

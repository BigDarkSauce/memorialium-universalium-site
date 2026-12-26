/**
 * Conscious Mind, Resonant Brain (book `cmrb`): how boundaries form and choose, computed.
 *
 * Implements Chapter 4, sections I-S and W (Figures 4.15-4.37, 4.52-4.53): simple cells and half-wave rectification
 * (Fig. 4.19), complex cells and full-wave rectification, end gaps and end cuts by two short-range competitive stages
 * (Figs 4.22-4.26), Type 2 end gaps and neon spreading (ch04.M), the bipole AND rule (Fig. 4.31), the chance of alignment
 * that fuzzy end cuts buy (ch04.N.1), hyperacuity by attraction and repulsion (Badcock and Westheimer, ch04.R), the Inverted-U
 * from spatial competition (Lesher and Mingolla, ch04.S.1) and the pruning range of a brighter square (Fig. 4.53, ch04.W.4);
 * boundary contrast in the watercolour illusion (Chapter 3, ch03.S.1); and from Chapter 10 the bipole with one normalized
 * inhibitory pool (ch10.F.2, PDF 387-388), the CC loop's square-law choice (ch10.G.2) and the Polat flanker crossover
 * (Fig. 10.16, ch10.K.2). Equations follow docs/rebuild/cmrb-study/phase3/ch03.md, ch04.md and ch10.md.
 *
 * The book states these mechanisms in words and figures; every formula here is a toy rendering that phase3 marks [inf].
 * [ours] marks our own parameters: Gamma = 0.1; the end-cut line's gain 2, spatial inhibition 0.8 and range 3; the bipole's
 * w = v = 1, a = 0.1 and threshold 0.3; the AND toy's pole bound 1 and threshold 1.5; jitter +-10 deg and band +-5 deg; the
 * square law; e = 0.3, k = 0.6; the Inverted-U's side 10, inhibition 0.6 per neighbour and width 1; the hyperacuity flank
 * amplitude 0.3 at distances 0.8 and 2; the pruning exponential with lambda = theta = 1.
 *
 * Pure: no DOM, no clock, no randomness. Everything is closed form or a short pass; the Gaussian peaks reuse gauss.js.
 */

import { peaksOf } from './gauss.js';

const pos = (v) => (v > 0 ? v : 0);

// --- The front end (ch04.I) ---------------------------------------------------------------------------------------------

/**
 * Odd simple cell output (ch04.I.2): net input s = light on the excitatory lobe minus light on the inhibitory lobe, then
 * half-wave rectified, f(s) = max(s - Gamma, 0): polarity-specific (the reversed edge drives s negative and is silent).
 * @param {number} s net input @param {number} Gamma threshold
 * @returns {number}
 */
export function simple(s, Gamma) { return pos(s - Gamma); }

/**
 * Complex cell (ch04.I.3): pools the two opposite-polarity simple cells at one position and orientation,
 *   c = max(s - Gamma, 0) + max(-s - Gamma, 0) = max(|s| - Gamma, 0)   (full-wave rectification: the sign is discarded).
 * @param {number} s @param {number} Gamma
 * @returns {number}
 */
export function complex(s, Gamma) { return simple(s, Gamma) + simple(-s, Gamma); }

// --- End cuts: two short-range competitive stages (ch04.L) --------------------------------------------------------------

/**
 * One position just beyond a line end (ch04.L.2 toy). First competitive stage: the vertical cell, tonic level T, is pushed
 * down by spatial inhibition from like-oriented cells along the line, w_v = max(0, T - inhibition); the horizontal cell gets
 * none, w_h = T. Second competitive stage, perpendicular orientations compete: y_k = max(w_k - w_K, 0).
 * @param {{ tonic: number, inhibition: number }} p
 * @returns {{ wv: number, wh: number, yv: number, yh: number }} T = 1, inhibition 0.8: y_h = 0.8, y_v = 0.
 */
export function endCut({ tonic, inhibition }) {
  const wv = pos(tonic - inhibition);
  const wh = tonic;
  return { wv, wh, yv: pos(wv - wh), yh: pos(wh - wv) };
}

/**
 * End cuts along a vertical line's axis [ours]: positions 0..n-1, the line occupies from..to (vertical complex input 1).
 * First stage at each position: w_v(i) = max(0, T + g c(i) - k N(i)), N(i) = (number of line cells within r on either side)/r,
 * so a cell just past an end sees r neighbours on one side (N = 1) and one in mid-line sees 2r (N = 2); w_h(i) = T.
 * Second stage: y_v = max(w_v - w_h, 0), y_h = max(w_h - w_v, 0). Mid-line y_v = g - 2k, near an end g - k (endstopping);
 * just past an end y_h = k (the end cut, at the first empty cell: positionally hyperacute), falling to 0 beyond r.
 * @param {{ n: number, from: number, to: number, tonic?: number, gain?: number, k?: number, r?: number }} p
 * @returns {{ wv: number[], yv: number[], yh: number[] }}
 */
export function endCutLine({ n, from, to, tonic = 1, gain = 2, k = 0.8, r = 3 }) {
  const c = (i) => (i >= from && i <= to ? 1 : 0);
  const wv = []; const yv = []; const yh = [];
  for (let i = 0; i < n; i++) {
    let N = 0;
    for (let d = 1; d <= r; d++) N += c(i - d) + c(i + d);
    const w = pos(tonic + gain * c(i) - (k * N) / r);
    wv.push(w); yv.push(pos(w - tonic)); yh.push(pos(tonic - w));
  }
  return { wv, yv, yh };
}

/**
 * Type 2 end gap (ch04.M.1): where a low-contrast (red) line meets a high-contrast (black) one, spatial competition leaves
 * w_red = max(0, J_red - k J_black) and w_black = max(0, J_black - k J_red); a gap opens when J_black ≥ J_red/k.
 * @param {{ Jred: number, Jblack: number, k: number }} p
 * @returns {{ red: number, black: number, threshold: number, gap: boolean }}
 */
export function typeTwoGap({ Jred, Jblack, k }) {
  const red = pos(Jred - k * Jblack);
  return { red, black: pos(Jblack - k * Jred), threshold: Jred / k, gap: red === 0 };
}

/**
 * Boundary contrast (ch03.S.1, Pinna and Grossberg 2005): a stronger boundary inhibits a nearby weaker one more than the
 * reverse, b_w' = max(0, b_w - k b_s), b_s' = max(0, b_s - k b_w). The same first competitive stage as typeTwoGap.
 * @param {{ strong: number, weak: number, k: number }} p
 * @returns {{ strong: number, weak: number }} 1, 0.4, k = 0.5: 0.8 and 0 (the weak boundary is gone, colour flows).
 */
export function boundaryContrast({ strong, weak, k }) {
  const g = typeTwoGap({ Jred: weak, Jblack: strong, k });
  return { strong: g.black, weak: g.red };
}

// --- Long-range cooperation: bipole cells (ch04.N, ch10.F) ---------------------------------------------------------------

/**
 * Bipole net input with one shared, normalized inhibitory pool (ch10.F.2):
 *   u = b + w (L + R) - v S/(a + S),  S = L + R;   fires iff u > theta.
 * With shared = false each flank brings its own inhibition v L/(a + L) + v R/(a + R) (the circuit that never groups).
 * @param {number} L left-flank activity @param {number} R right-flank activity
 * @param {{ b?: number, w: number, v: number, a: number, theta?: number, shared?: boolean }} p
 * @returns {{ u: number, excitation: number, inhibition: number, fires: boolean }}
 *   w = v = 1, a = 0.1: one flank 0.091, two 1.048 (inhibition 0.909 and 0.952), bottom-up 0.5 alone fires at theta 0.3.
 */
export function bipole(L, R, { b = 0, w, v, a, theta = 0.3, shared = true }) {
  const S = L + R;
  const excitation = b + w * S;
  const inhibition = shared ? (S > 0 ? (v * S) / (a + S) : 0) : (v * L) / (a + L) + (v * R) / (a + R);
  const u = excitation - inhibition;
  return { u, excitation, inhibition, fires: u > theta };
}

/**
 * The AND rule in its barest form (ch04.N.2 toy): each pole contributes g(x) = min(x, 1); the cell fires on direct bottom-up
 * input to its body, or when g(L) + g(R) exceeds the threshold. Bounded poles make one pole alone insufficient.
 * @param {number} L @param {number} R @param {{ threshold?: number, bound?: number, centre?: boolean }} [p]
 * @returns {{ sum: number, fires: boolean }}
 */
export function bipoleAnd(L, R, { threshold = 1.5, bound = 1, centre = false } = {}) {
  const sum = Math.min(L, bound) + Math.min(R, bound);
  return { sum, fires: centre || sum > threshold };
}

/**
 * Probability that every inducer of a grouping falls within the accepted orientation band (ch04.N.1): orientation jittered
 * uniformly over ±jitter, accepted within ±band of the required one, inducers independent: (min(band, jitter)/jitter)^n.
 * @param {{ jitter: number, band: number, inducers: number }} p
 * @returns {number} ±10 and ±5: 0.5 for one inducer, 0.25 for two; band 0 (sharp end cuts): 0.
 */
export function alignment({ jitter, band, inducers }) {
  return (Math.min(band, jitter) / jitter) ** inducers;
}

// --- Choosing the grouping: the CC loop (ch04.O, ch10.G) ------------------------------------------------------------------

/**
 * The cooperative-competitive loop as a square-law cycle (ch10.G.2 toy): each cycle passes the shares through a faster-than-
 * linear signal (squaring) and renormalizes, so the ratio of two contenders is squared each pass.
 * @param {number[]} shares starting shares (renormalized first)
 * @param {number} n cycles
 * @returns {{ cycles: number[][], ratios: number[] }} cycles[0] is the start; ratios[k] = cycles[k][0]/cycles[k][1].
 *   (0.40, 0.35, 0.25): 0.464 0.355 0.181; 0.575 0.337 0.088; 0.732 0.2514 0.017; ratios 1.14, 1.31, 1.71, 2.91.
 */
export function ccLoop(shares, n) {
  const norm = (xs) => { const s = xs.reduce((a, b) => a + b, 0); return xs.map((x) => x / s); };
  const cycles = [norm(shares)];
  for (let k = 0; k < n; k++) cycles.push(norm(cycles[k].map((x) => x * x)));
  return { cycles, ratios: cycles.map((c) => c[0] / c[1]) };
}

/**
 * Analog coherence (ch10.G.2): once rivals are gone the winner returns to its bottom-up equilibrium E/(1 + E), set by its own
 * evidence E, not by the loop. 0.5 gives 0.333, 2 gives 0.667.
 * @param {number} E @returns {number}
 */
export function analogLevel(E) { return E / (1 + E); }

/**
 * Polat flanker toy (ch10.K.2): alone x0 = b/(1 + b); with collinear flankers excitation e enters numerator and denominator,
 * the normalized inhibition k the denominator only: x = (b + e)/(1 + b + e + k).
 * @param {number} b target contrast drive @param {{ e: number, k: number }} p
 * @returns {{ alone: number, flanked: number, facilitated: boolean }}
 */
export function flanker(b, { e, k }) {
  const alone = b / (1 + b);
  const flanked = (b + e) / (1 + b + e + k);
  return { alone, flanked, facilitated: flanked > alone };
}

/**
 * The flanker crossover: b/(1 + b) = (b + e)/(1 + b + e + k) ⇒ b(1 + b + e + k) = (b + e)(1 + b) ⇒ b k = e ⇒ b = e/k.
 * @param {{ e: number, k: number }} p @returns {{ b: number, x: number }} e = 0.3, k = 0.6: b = 0.5, both responses 1/3.
 */
export function flankerCrossover({ e, k }) {
  const b = e / k;
  return { b, x: b / (1 + b) };
}

// --- The Inverted-U from spatial competition (ch04.S.1) ------------------------------------------------------------------

/**
 * n inducing lines along a side of length `side`, spacing s = side/n; each line end's signal after spatial competition from
 * its two neighbours is max(0, 1 - 2 inh e^{-s²/(2 width²)}); the contour strength is n times that.
 * @param {number} n @param {{ side?: number, inh?: number, width?: number }} [p]
 * @returns {{ n: number, spacing: number, perLine: number, total: number }}
 *   n = 2..20: 2.00, 2.99, 3.79, 4.19, 4.20, 3.97, 3.60, (10) 2.72, ..., (15) 0.59, (20) 0.00.
 */
export function invertedU(n, { side = 10, inh = 0.6, width = 1 } = {}) {
  const spacing = side / n;
  const perLine = pos(1 - 2 * inh * Math.exp(-(spacing * spacing) / (2 * width * width)));
  return { n, spacing, perLine, total: n * perLine };
}

/**
 * The Inverted-U sampled for n = from..to.
 * @param {number} from @param {number} to @param {{ side?: number, inh?: number, width?: number }} [p]
 * @returns {{ n: number, spacing: number, perLine: number, total: number }[]}
 */
invertedU.curve = function curve(from, to, p) {
  const out = [];
  for (let n = from; n <= to; n++) out.push(invertedU(n, p));
  return out;
};

// --- Hyperacuity: attraction and repulsion (ch04.R.2) -------------------------------------------------------------------

const hyperCache = new Map();

/**
 * Perceived position as the peak of the test's activity profile e^{-x²/2} plus a flank term amp e^{-(x - at)²/2}:
 * amp < 0 at long range is the polarity-blind spatial inhibition centred on the flank (repulsion); at short range amp > 0 is a
 * same-polarity flank pooled in one simple cell (attraction), amp < 0 an opposite-polarity one (repulsion).
 * @param {{ amp: number, at: number, sigma?: number }} p
 * @returns {{ peak: number, height: number }} (-0.3, 2): -0.073; (+0.3, 0.8): +0.159; (-0.3, 0.8): -0.185.
 */
export function hyperacuity({ amp, at, sigma = 1 }) {
  const key = `${amp}|${at}|${sigma}`;
  let r = hyperCache.get(key);
  if (!r) {
    const comps = [{ mu: 0, sigma }, { mu: at, sigma, amp }];
    const ps = peaksOf(comps, { lo: -3 * sigma, hi: 3 * sigma, step: 0.01 * sigma });
    const best = ps.reduce((a, b) => (b.y > a.y ? b : a));
    r = Object.freeze({ peak: best.x, height: best.y });
    hyperCache.set(key, r);
  }
  return r;
}

// --- Pruning: why brighter squares look closer (ch04.W.4) ---------------------------------------------------------------

/**
 * Depth range behind a square over which its surface-contour pruning P(d) = S e^{-d/lambda} exceeds the threshold theta:
 *   S e^{-d/lambda} > theta ⇒ e^{-d/lambda} > theta/S ⇒ -d/lambda > ln(theta/S) ⇒ d < lambda ln(S/theta).
 * @param {{ S: number, theta: number, lambda: number }} p
 * @returns {number} lambda = theta = 1: S = 2 gives 0.693, S = 4 gives 1.386 (0 when S ≤ theta).
 */
export function pruneRange({ S, theta, lambda }) {
  return pos(lambda * Math.log(S / theta));
}

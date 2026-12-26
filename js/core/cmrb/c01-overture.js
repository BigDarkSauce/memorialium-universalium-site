/**
 * Station c01 of Conscious Mind, Resonant Brain (book `cmrb`), "Why a mind is hard to see": the small computations its
 * overture and dives show beyond the shared core (Preface and Chapter 1 A-C, Q, U-W; docs/rebuild/cmrb-study/phase3/ch00.md,
 * ch01.md). Each is a toy rendering of a principle the book states in words, built on the shared laws:
 *
 *   switches(I, theta)        an all-or-none switchboard (the digital picture of ch00.A.2) [ours]: 1 where I > theta, else 0
 *   lightRead(R, L, p)        a reflectance pattern R under illumination L read by the shunting network (shunting.equilibrium):
 *                             activities, ratios to the largest, and the bounded total (ch00.A.1 "one equation, two readings")
 *   beadThread(ends, range)   the offset grating's line ends threaded by bipole cells (boundary.bipoleAnd, the AND rule):
 *                             each cell between two rows fires iff a line end lies within `range` rows on both sides; and
 *                             the spans the film draws, found separately from the gaps between consecutive ends (ch01.A.2)
 *   edgeReadings(s, Gamma)    one edge read by the two surveyors: the boundary (complex cell, polarity pooled) and the
 *                             surface (which side is lighter), and recoverEdge(...) that needs both (ch01.Q.1) [ours]
 *   clayRun(order, rho, rule) ART 1 with fast learning (art.art1) over our letters, repeated for three epochs, under the
 *                             matching rule or with prototypes replaced (no matching): new categories and changes per epoch,
 *                             and whether any prototype ever gained a feature (ch01.C: learning without forgetting)
 *   junction(g)               Adelson and Anandan's X-junction rule for transparency [ext; ours as a toy]: the greys of the
 *                             four regions decide bistable transparency, one layer in front, or a flat opaque reading (ch01.B.4)
 *   leak(n, src, walls, D)    filling-in on a line (filling.steady) inside walls, and with one wall missing (ch00.G.1)
 *
 * Pure: no DOM, no clock, no randomness.
 */
import { equilibrium } from './shunting.js';
import { bipoleAnd, complex, simple } from './boundary.js';
import { art1, grid, LETTERS } from './art.js';
import { steady } from './filling.js';

/** An all-or-none switchboard [ours]: 1 where the input exceeds theta, 0 elsewhere. */
export function switches(I, theta) {
  return I.map((v) => (v > theta ? 1 : 0));
}

/**
 * A reflectance pattern R under illumination L, read by the feedforward shunting network at equilibrium.
 * @param {number[]} R reflectances @param {number} L illumination @param {{ A: number, B: number }} p
 * @returns {{ x: number[], ratios: number[], total: number, I: number[] }} ratios x_i / max x
 */
export function lightRead(R, L, p) {
  const I = R.map((r) => r * L);
  const { x, total } = equilibrium(I, p);
  const top = Math.max(...x);
  return { x, ratios: x.map((v) => (top > 0 ? v / top : 0)), total, I };
}

/**
 * The bipole cells threading a column of line ends. Rows 0..n-1 carry a line end where ends[r] is 1. Cell k lies between
 * rows k and k + 1 (k = -1 and k = n - 1 lie beyond the column); its left flank sees rows k - range + 1 .. k, its right
 * flank rows k + 1 .. k + range, each flank saturating at one end (boundary.bipoleAnd: one flank alone never fires).
 * @param {number[]} ends 0/1 per row @param {number} [range]
 * @returns {{ cells: { k: number, L: number, R: number, fires: boolean }[], spans: [number, number][] }} spans: the rows
 *   [a, b] of consecutive ends no more than `range` rows apart, merged (what the film draws as the thread)
 */
export function beadThread(ends, range = 2) {
  const n = ends.length;
  const has = (a, b) => { for (let r = Math.max(0, a); r <= Math.min(n - 1, b); r += 1) if (ends[r]) return 1; return 0; };
  const cells = [];
  for (let k = -1; k < n; k += 1) {
    const L = has(k - range + 1, k); const R = has(k + 1, k + range);
    cells.push({ k, L, R, fires: bipoleAnd(L, R).fires });
  }
  const rows = ends.map((e, r) => (e ? r : -1)).filter((r) => r >= 0);
  const spans = [];
  for (let i = 1; i < rows.length; i += 1) {
    if (rows[i] - rows[i - 1] > range) continue;
    const last = spans.at(-1);
    if (last && last[1] === rows[i - 1]) last[1] = rows[i];
    else spans.push([rows[i - 1], rows[i]]);
  }
  return { cells, spans };
}

/**
 * One edge of contrast s read by the two surveyors [ours]. The boundary surveyor is a complex cell: it pools both
 * polarities (boundary.complex) and so knows how strong the edge is, not which side is lighter; the two simple cells it
 * pools are polarity specific. The surface surveyor knows which side is lighter (the sign) but, filled in over a region,
 * not where the edge lies.
 * @param {number} s signed contrast @param {number} Gamma threshold
 * @returns {{ boundary: number, on: number, off: number, lighter: number }} lighter: +1, -1 or 0
 */
export function edgeReadings(s, Gamma) {
  return { boundary: complex(s, Gamma), on: simple(s, Gamma), off: simple(-s, Gamma), lighter: Math.sign(s) };
}

/** The edge rebuilt from both readings: strength from the boundary, polarity from the surface (needs both). */
export function recoverEdge(boundary, lighter, Gamma) {
  return boundary > 0 ? lighter * (boundary + Gamma) : 0;
}

/** Our letters A-H (art.LETTERS) as ART 1 inputs. */
export const LETTER_INPUTS = Object.freeze(Object.keys(LETTERS).map((id) => Object.freeze({ id, v: Object.freeze(grid(LETTERS[id])) })));

/**
 * ART 1 with fast learning over the letters in `order`, three epochs (art.art1), under the matching rule or with the winner's
 * prototype replaced by the input (no top-down matching).
 * @param {string} order letters, e.g. 'ABCDEFGH' @param {number} rho vigilance @param {'match'|'replace'} rule
 * @param {number} [epochs]
 * @returns {{ categories: number, perEpoch: { fresh: number, changed: number }[], gained: boolean, overwrites: number,
 *   firstKept: boolean }} gained: some prototype acquired a feature it lacked; overwrites: changes of a committed prototype
 *   to a pattern that is not a subset of it; firstKept: the first letter's first prototype survives unchanged or refined
 */
export function clayRun(order, rho, rule, epochs = 3) {
  const by = new Map(LETTER_INPUTS.map((x) => [x.id, x]));
  const one = [...order].map((id) => by.get(id));
  const inputs = Array.from({ length: epochs }, () => one).flat();
  const { categories, trace } = art1(inputs, { rho, rule });
  const W = []; let gained = false; let overwrites = 0;
  const perEpoch = Array.from({ length: epochs }, () => ({ fresh: 0, changed: 0 }));
  trace.forEach((s, i) => {
    const e = perEpoch[Math.floor(i / one.length)];
    if (s.isNew) { W[s.chosen] = s.w; e.fresh += 1; return; }
    const old = W[s.chosen];
    if (s.changed) {
      e.changed += 1;
      const subset = s.w.every((v, k) => !v || old[k]);
      if (!subset) { gained = true; overwrites += 1; }
    }
    W[s.chosen] = s.w;
  });
  const first = trace[0];
  const firstKept = W[first.chosen].every((v, k) => !v || first.w[k]);
  return { categories: categories.length, perEpoch, gained, overwrites, firstKept };
}

/**
 * Adelson and Anandan's X-junction rule [ext: Adelson and Anandan 1990; ours as a toy]. A square P overlaps a square Q on a
 * background: g = { bg, p, q, pq } are the greys of the background, P alone, Q alone and the overlap. Along P's border the
 * contrast pair (bg -> p, q -> pq) keeps or reverses its sign; likewise along Q's (bg -> q, p -> pq). No reversal on either:
 * bistable transparency; a reversal on one only: one layer seen in front (the one whose border keeps its sign); reversals on
 * both, or a zero contrast: no transparency (a flat, opaque reading). The layer seen in front is the one whose border may
 * reverse: a filter in front scales the contrast across the other layer's border by its transmittance, so that border
 * always keeps its sign (corrected 2026-12-26: the rule had named the layer behind).
 * @param {{ bg: number, p: number, q: number, pq: number }} g
 * @returns {{ kind: 'bistable' | 'front' | 'opaque', front: 'P' | 'Q' | null }}
 */
export function junction({ bg, p, q, pq }) {
  const keeps = (a, b, c, d) => { const s1 = Math.sign(b - a); const s2 = Math.sign(d - c); return s1 !== 0 && s1 === s2; };
  const kP = keeps(bg, p, q, pq); const kQ = keeps(bg, q, p, pq);
  if (kP && kQ) return { kind: 'bistable', front: null };
  if (kP) return { kind: 'front', front: 'Q' };
  if (kQ) return { kind: 'front', front: 'P' };
  return { kind: 'opaque', front: null };
}

/**
 * Filling-in on a line of n cells (filling.steady): a feature contour source of strength 1 at the cells in `src`, links of
 * permeability 1 except the links in `walls` (barriers), passive decay D.
 * @param {number} n @param {number[]} src @param {number[]} walls link indices (link i joins cells i and i + 1) @param {number} D
 * @returns {Float64Array} the steady brightness of each cell
 */
export function leak(n, src, walls, D) {
  const X = new Float64Array(n); for (const i of src) X[i] = 1;
  const P = new Float64Array(n - 1).fill(1); for (const w of walls) P[w] = 0;
  return steady(X, P, D);
}

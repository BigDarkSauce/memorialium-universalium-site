/**
 * Station c08 of Conscious Mind, Resonant Brain (book `cmrb`), "Attention and the ART Matching Rule": the computations its
 * film and dives show beyond js/core/cmrb/art.js (Chapter 5 A-J, Chapter 1 T; docs/rebuild/cmrb-study/phase3/ch05.md, ch01.md).
 *
 *   cell(E, N, s)          one feature cell under the counting rule, x = (B E - C s N)/(A + E + s N) (art.matchCell); s < 1 is
 *                          volition weakening the on-centre's inhibition (ch05.J.1)
 *   fullCell(...)          the ch01.T.1 cell with bottom-up I, top-down T, own off-surround αT and others' off-surround U
 *   row(...)               a row of feature cells under one prototype slid over the input (the hold's balances): each cell's
 *                          E, N, x and case (bottom-up, prime, match, mismatch, pressed, rest)
 *   drift(...)             our toy of learning under the two kinds of matching (ch05.I.1): the attended pattern is I ∧ w (ART)
 *                          or the residual max(I - w, 0) (explaining away), and slow learning w <- w + r (X - w)
 *   rareEvents(rule)       ART 1 with fast learning (art.art1) on our letters A-D three times, then H once, then A again
 *   ehrenstein(...)        our difference-of-Gaussians LGN cells around one dark line, and the matched V1 feedback (ch05.G)
 *
 * Parameters: the chapter's counting values A = 0.5, B = C = 1 (ch01.T.1 worked case); everything marked [ours] is our toy.
 * Pure: no DOM, no clock, no randomness; results of the larger runs are cached by their arguments.
 */
import { matchCell, art1, LETTERS, grid, and, size } from './art.js';
import { singleCell } from './shunting.js';
import { gainToy } from './laminar.js';

/** The chapter's counting values (ch01.T.1: B = C = 1, A = 0.5). */
export const P0 = Object.freeze({ A: 0.5, B: 1, C: 1 });

/** One feature cell: E excitatory and N inhibitory unit inputs, inhibition scaled by s (volition, 1 = balanced). */
export function cell(E, N, s = 1, p = P0) {
  return matchCell({ ...p, E, N: s * N });
}

/**
 * The ch01.T.1 feature cell: dx/dt = -A x + (B - x)(I + T) - (C + x)(αT + U), at rest
 * x = [B(I + T) - C(αT + U)]/[A + I + T + αT + U].
 * @param {{ A: number, B: number, C: number, I: number, T: number, alpha: number, U: number }} q
 */
export function fullCell({ A, B, C, I, T, alpha, U }) {
  return singleCell({ A, B, C, E: I + T, J: alpha * T + U });
}

/** The rate of the ch01.T.1 cell at x (zero exactly at fullCell). */
export function fullRate(x, { A, B, C, I, T, alpha, U }) {
  return -A * x + (B - x) * (I + T) - (C + x) * (alpha * T + U);
}

/** Our feature row [ours]: eight features of the input, a five-feature prototype that slides over them (shift 0..3). */
export const ROW = Object.freeze({ I: Object.freeze([0, 1, 1, 0, 1, 1, 1, 0]), V: Object.freeze([1, 1, 0, 1, 1]), shifts: 4 });

/** The prototype placed at shift over n feature cells (zeros outside its window). */
export function placed(V, shift, n) {
  return Array.from({ length: n }, (_, i) => (i >= shift && i < shift + V.length ? V[i - shift] : 0));
}

const KIND = (b, t, expect) => {
  if (b && t) return 'match';
  if (b && expect) return 'mismatch';
  if (b) return 'bottom-up';
  if (t) return 'prime';
  return expect ? 'pressed' : 'rest';
};

/**
 * A row of feature cells. Bottom-up input b_i = I_i when the input is on; the top-down on-centre t_i = V placed at shift when
 * the expectation is on; the off-surround reaches every cell with one unit while the expectation is on (scaled by s).
 * @param {{ I?: number[], V?: number[], shift?: number, expect?: boolean | number, input?: boolean | number, s?: number }} o
 * @returns {{ cells: { b: number, t: number, E: number, N: number, x: number, kind: string, fires: boolean }[],
 *   attended: number[], overlap: number, primed: number, suppressed: number }}
 */
export function row({ I = ROW.I, V = ROW.V, shift = 0, expect = true, input = true, s = 1 } = {}, p = P0) {
  const n = I.length; const top = expect ? placed(V, shift, n) : new Array(n).fill(0);
  const cells = I.map((v, i) => {
    const b = input ? v : 0; const t = top[i]; const E = b + t; const N = expect ? 1 : 0;
    const x = cell(E, N, s, p);
    return { b, t, E, N, x, kind: KIND(b, t, !!expect), fires: x > 1e-12 };
  });
  const attended = cells.map((c) => (c.fires ? 1 : 0));
  return {
    cells, attended,
    overlap: cells.filter((c) => c.kind === 'match').length,
    primed: cells.filter((c) => c.kind === 'prime').length,
    suppressed: cells.filter((c) => c.kind === 'mismatch').length,
  };
}

/** The shift at which the prototype overlaps the input most (first on a tie) and that overlap. */
export function bestShift(I = ROW.I, V = ROW.V) {
  let best = 0; let most = -1;
  for (let s = 0; s + V.length <= I.length; s += 1) { const k = size(and(I, placed(V, s, I.length))); if (k > most) { most = k; best = s; } }
  return { shift: best, overlap: most };
}

/**
 * Our learning toy for the two kinds of matching (ch05.I.1) [ours]. Each trial the same input I arrives; the active F1
 * pattern is X = min(I, w) (ART: matched features kept) or X = max(I - w, 0) (explaining away: the residual); slow learning
 * moves the prototype w <- w + r (X - w).
 * @param {{ rule: 'art' | 'suppress', I: number[], w0: number[], r: number, trials: number }} o
 * @returns {{ w: number[], X: number[], total: number }[]} entry k is the state before trial k + 1 (entry 0 the start)
 */
export function drift({ rule, I, w0, r, trials }) {
  const out = []; let w = w0.slice();
  for (let k = 0; k <= trials; k += 1) {
    const X = I.map((v, i) => (rule === 'art' ? Math.min(v, w[i]) : Math.max(v - w[i], 0)));
    out.push({ w, X, total: w.reduce((a, b) => a + b, 0) });
    w = w.map((v, i) => v + r * (X[i] - v));
  }
  return out;
}

/** The drift toy's case on screen [ours]: the input is the prototype plus one unexpected feature (the last). */
export const DRIFT = Object.freeze({ I: Object.freeze([1, 1, 1, 1, 1]), w0: Object.freeze([1, 1, 1, 1, 0]), r: 0.3, trials: 12 });

const cache = new Map();
const cached = (key, make) => { if (!cache.has(key)) cache.set(key, Object.freeze(make())); return cache.get(key); };

/** Our letters as binary vectors (art.js LETTERS). */
export const LETTER = Object.freeze(Object.fromEntries(Object.entries(LETTERS).map(([k, v]) => [k, Object.freeze(grid(v))])));

/**
 * A rare event under fast learning [ours]: our letters A B C D presented three times, then H once, then A again, to ART 1
 * (art.art1, vigilance rho) with the matching rule, or with the winner replaced by the input (no top-down matching).
 * @param {'match' | 'replace'} rule @param {number} [rho]
 * @returns {{ before: number[][], after: number[][], H: object, A: object, kept: boolean }} kept: every category learned
 *   before H has the same prototype after H and the return of A
 */
export function rareEvents(rule, rho = 0.9) {
  return cached(`rare|${rule}|${rho}`, () => {
    const seq = []; for (let r = 0; r < 3; r += 1) for (const k of 'ABCD') seq.push({ id: `${k}${r}`, v: LETTER[k] });
    const before = art1(seq, { rho, rule });
    const after = art1([...seq, { id: 'H', v: LETTER.H }, { id: 'A', v: LETTER.A }], { rho, rule });
    const b = before.categories.map((c) => c.w); const a = after.categories.map((c) => c.w);
    const kept = b.every((w, j) => a[j] && w.every((v, i) => v === a[j][i]));
    return { before: b, after: a, H: after.trace.at(-2), A: after.trace.at(-1), kept, n: seq.length };
  });
}

// ---- the Ehrenstein disk (ch05.G) [ours] ---------------------------------------------------------------------------------

/** Our LGN toy [ours]: a dark line of width 1 and length 12 on white, centre and surround Gaussians of σ 0.5 and 1.5. */
export const EHR = Object.freeze({ len: 12, width: 1, sc: 0.5, ss: 1.5, gap: 0.75, gain: 1, side: 0.5, dx: 0.05 });

const gauss2 = (dx, dy, s) => Math.exp(-(dx * dx + dy * dy) / (2 * s * s)) / (2 * Math.PI * s * s);

/** Gaussian of width s integrated over the dark line [0, len] × [-w/2, w/2] seen from (x, y) (midpoint rule, step dx). */
function overLine(x, y, s, { len, width, dx }) {
  let sum = 0;
  for (let u = dx / 2; u < len; u += dx) for (let v = -width / 2 + dx / 2; v < width / 2; v += dx) sum += gauss2(x - u, y - v, s);
  return sum * dx * dx;
}

/**
 * Unoriented LGN cells around the line. On white (luminance 1) with dark D = 1 on the line, a balanced centre-surround cell
 * gives ON(p) = (G_s * D)(p) - (G_c * D)(p) and OFF = -ON (each rectified): silent on uniform paper, ON outside the line, OFF
 * inside it. Points: beside the flank and beyond the end at the same gap, and inside the line one unit from its end and at
 * its middle.
 * The V1 feedback (matching rule [ours]): at the ends a modulatory on-centre gain (laminar.gainToy, gain gT), at the flanks an
 * off-surround of strength `side` (shunting.singleCell); responses are scaled so the flank's ON is one unit.
 */
export function ehrenstein(o = EHR) {
  const key = JSON.stringify(o);
  return cached(`ehr|${key}`, () => {
    const on = (x, y) => Math.max(0, overLine(x, y, o.ss, o) - overLine(x, y, o.sc, o));
    const off = (x, y) => Math.max(0, overLine(x, y, o.sc, o) - overLine(x, y, o.ss, o));
    const flank = on(o.len / 2, o.width / 2 + o.gap); const end = on(o.len + o.gap, 0);
    const offEnd = off(o.len - 1, 0); const offMid = off(o.len / 2, 0);
    const k = 1 / flank; const F = flank * k; const Eend = end * k;
    const before = { flank: F / (1 + F), end: Eend / (1 + Eend) };
    const after = { flank: Math.max(0, singleCell({ A: 1, B: 1, C: 1, E: F, J: o.side })), end: gainToy(Eend, { A: 1, B: 1, gT: o.gain }).after };
    const dry = gainToy(0, { A: 1, B: 1, gT: o.gain }).after;
    return { flank, end, offEnd, offMid, ratio: end / flank, before, after, dry };
  });
}

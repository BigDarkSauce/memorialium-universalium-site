/**
 * Station c17 of Conscious Mind, Resonant Brain (book `cmrb`), "Working memory, numbers and chunks": the few computations its
 * films need that js/core/cmrb/wm.js, audio.js and art.js do not already give. Everything here composes those modules or is a
 * plain closed form, and every toy is labelled ours on screen.
 *
 *   slicing(n, w)            the cake re-sliced guest by guest (Fig 12.39, top): an independent step-by-step check of
 *                            wm.algebraic: each arrival multiplies every seated share by w and the newcomer takes 1 - w
 *   printedRow4(w)           the book's printed fourth row (second entry (1-w)^2(1-w)w, a slip) beside the corrected row
 *   fig1240(u, θ, M, j, o)   the general model's stored pattern with the corrected denominator S_{k-1} or the printed one
 *                            (u_1 θ_k + M(1 - θ_{k-1})), and the totals each gives against the normalization path S_j
 *   recallOrder(x)           competitive queuing order: largest first (1-based), ties by position
 *   heard(bands, o)          the ART Matching Rule band by band (art.js matchCell, a counting rule): E = noise + expected,
 *                            N = 1 while an expectation is active; a band is heard iff its cell is above zero
 *   cartword(seq, chunks)    our toy of cARTWORD's choice and restoration: the list chunk that best fits the heard items wins
 *                            (wm.maskingInputs fractions; the longest full chunk), then every slot is matched by heard()
 *   perform(levels, rhythm, go)  factorization of order and rhythm: the order comes from the stored gradient (read out
 *                            largest first), each item's duration from the rhythm store divided by the GO signal
 *   primeTarget(kind, p)     our lexical-decision toy on wm.maskingField: the target's list chunk after a related (R),
 *                            neutral (N) or unrelated (U) prime of residual strength p (two chunks of equal size)
 *
 * Pure: no DOM, no clock, no randomness.
 */
import { algebraic, maskingInputs, maskingField } from './wm.js';
import { matchCell } from './art.js';

const MATCH = Object.freeze({ A: 1, B: 1, C: 1 });

/** The cake re-sliced guest by guest: shares after n arrivals with shunt w (the first guest gets the whole cake). */
export function slicing(n, w) {
  if (!(w > 0 && w < 1)) throw new RangeError(`w must lie in (0, 1) (got ${w})`);
  let shares = [1];
  for (let k = 2; k <= n; k += 1) shares = [...shares.map((s) => s * w), 1 - w];
  return shares;
}

/** The fourth row of Fig 12.39 as printed (with its slip) and corrected, and their sums. */
export function printedRow4(w) {
  const printed = [w ** 3, (1 - w) ** 2 * (1 - w) * w, w * (1 - w), 1 - w];
  const corrected = algebraic(4, w);
  const sum = (a) => a.reduce((s, v) => s + v, 0);
  return { printed, corrected, printedSum: sum(printed), correctedSum: sum(corrected) };
}

/**
 * The general model x_i(j) = u_i prod_{k=i+1}^{j} w_k with w_k = (S_k - u_k)/D_k, where S_k = u_1 θ_k + M(1 - θ_k) and D_k is the
 * corrected S_{k-1} = u_1 θ_{k-1} + M(1 - θ_{k-1}) or the printed u_1 θ_k + M(1 - θ_{k-1}).
 * @returns {{ x: number[], total: number, path: number }} the stored pattern, its total and the normalization path S_j
 */
export function fig1240(u, theta, M, j, { printed = false } = {}) {
  const S = (k) => u[0] * theta[k - 1] + M * (1 - theta[k - 1]);
  const D = (k) => (printed ? u[0] * theta[k - 1] + M * (1 - theta[k - 2]) : S(k - 1));
  const w = (k) => (S(k) - u[k - 1]) / D(k);
  const x = Array.from({ length: j }, (_, a) => {
    let v = u[a];
    for (let k = a + 2; k <= j; k += 1) v *= w(k);
    return v;
  });
  return { x, total: x.reduce((s, v) => s + v, 0), path: S(j) };
}

/** Competitive queuing: positions (1-based) in the order a rehearsal wave reads them, largest first. */
export function recallOrder(x) {
  return x.map((v, i) => [v, i]).sort((a, b) => b[0] - a[0] || a[1] - b[1]).map(([, i]) => i + 1);
}

/**
 * The ART Matching Rule band by band: each band cell counts E = noise + expected and N = 1 while any expectation is active.
 * @param {number} bands @param {{ noise: Set<number>|number[], expected: Set<number>|number[]|null }} o (bands 1-based)
 * @returns {number[]} the bands heard (cell above zero)
 */
export function heard(bands, { noise, expected }) {
  const N = new Set(noise); const X = expected ? new Set(expected) : null;
  const out = [];
  for (let b = 1; b <= bands; b += 1) {
    const E = (N.has(b) ? 1 : 0) + (X && X.has(b) ? 1 : 0);
    if (matchCell({ ...MATCH, E, N: X ? 1 : 0 }) > 0) out.push(b);
  }
  return out;
}

/**
 * Our cARTWORD toy: a sequence of slots, each an item name, 'noise' or 'silence'; learned chunks are strings of item names. The
 * chunk with the largest fraction of its items heard (and, on a tie, the longest) wins; then each slot is matched: a real item
 * is heard if the chunk expects it there, noise is heard as the chunk's item in that slot, silence stays a gap.
 * @param {string[]} seq @param {string[]} chunks
 * @returns {{ chunk: string|null, heard: (string|null)[], fractions: Record<string, number> }}
 */
export function cartword(seq, chunks) {
  const items = seq.filter((s) => s !== 'noise' && s !== 'silence').join('');
  const fractions = maskingInputs(items, Object.fromEntries(chunks.map((c) => [c, c])));
  let chunk = null;
  for (const c of chunks) {
    if (c.length !== seq.length) continue;
    const fits = [...c].every((ch, i) => seq[i] === ch || seq[i] === 'noise' || seq[i] === 'silence');
    if (!fits) continue;
    if (chunk === null || fractions[c] > fractions[chunk] || (fractions[c] === fractions[chunk] && c.length > chunk.length)) chunk = c;
  }
  const out = seq.map((s, i) => {
    const expectedHere = chunk ? chunk[i] : null;
    if (s === 'silence') return null;
    if (s === 'noise') return expectedHere && matchCell({ ...MATCH, E: 2, N: 1 }) > 0 ? expectedHere : (chunk ? null : 'noise');
    const E = 1 + (expectedHere === s ? 1 : 0);
    return matchCell({ ...MATCH, E, N: chunk ? 1 : 0 }) > 0 ? s : null;
  });
  return { chunk, heard: out, fractions };
}

/**
 * Factorization of order and rhythm: items read out largest first (the order store), each lasting rhythm[k] / go (the rhythm
 * store, in the order of performance, and the GO signal's amplitude).
 * @returns {{ order: number[], onsets: number[], durations: number[], total: number }}
 */
export function perform(levels, rhythm, go = 1) {
  if (rhythm.length !== levels.length) throw new RangeError('one rhythm entry per item');
  if (!(go > 0)) throw new RangeError('the GO signal must be positive');
  const order = recallOrder(levels);
  const durations = rhythm.map((r) => r / go);
  const onsets = durations.map((_, k) => durations.slice(0, k).reduce((s, v) => s + v, 0));
  return { order, onsets, durations, total: durations.reduce((s, v) => s + v, 0) };
}

/**
 * Our lexical-decision toy: two list chunks of equal size (the target word and another word) in wm.maskingField; the target's
 * input is 1, plus the prime's residue p if the prime was related (R); an unrelated prime (U) leaves residue p on the other
 * chunk; a neutral prime (N) leaves nothing. Returns the target's settled activity and the other chunk's.
 */
export function primeTarget(kind, p, { dt = 0.01, T = 30 } = {}) {
  const I = kind === 'R' ? [1 + p, 0] : kind === 'U' ? [1, p] : [1, 0];
  const [target, other] = maskingField(I, [2, 2], { dt, T });
  return { target, other };
}

/**
 * The two leaky integrators of LIST PARSE's deceleration gate sampled over [0, 2T] (our equations, as in wm.decelerationGate):
 * dA/dt = a(-A + v), dB/dt = b(-B + v), v = (2/T) sin^2(pi t/T) on [0, T]. Exact for piecewise-linear v between samples is not
 * needed: RK4 with step dt, sampled every `every` steps.
 * @returns {{ t: number[], v: number[], A: number[], B: number[] }}
 */
export function leakyPair(T, { a, b, dt = 1e-3, every = 20 }) {
  const v = (t) => (t < T ? (2 / T) * Math.sin((Math.PI * t) / T) ** 2 : 0);
  const out = { t: [0], v: [0], A: [0], B: [0] };
  let A = 0; let B = 0; const steps = Math.round((2 * T) / dt);
  for (let s = 1; s <= steps; s += 1) {
    const t = (s - 1) * dt; const h = dt;
    const fA = (x, tt) => a * (-x + v(tt)); const fB = (x, tt) => b * (-x + v(tt));
    const a1 = fA(A, t); const a2 = fA(A + 0.5 * h * a1, t + 0.5 * h); const a3 = fA(A + 0.5 * h * a2, t + 0.5 * h); const a4 = fA(A + h * a3, t + h);
    const b1 = fB(B, t); const b2 = fB(B + 0.5 * h * b1, t + 0.5 * h); const b3 = fB(B + 0.5 * h * b2, t + 0.5 * h); const b4 = fB(B + h * b3, t + h);
    A += (h / 6) * (a1 + 2 * a2 + 2 * a3 + a4); B += (h / 6) * (b1 + 2 * b2 + 2 * b3 + b4);
    if (s % every === 0) { out.t.push(s * dt); out.v.push(v(s * dt)); out.A.push(A); out.B.push(B); }
  }
  return out;
}

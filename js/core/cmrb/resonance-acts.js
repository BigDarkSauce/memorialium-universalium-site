/**
 * Conscious Mind, Resonant Brain (book `cmrb`), lessons u8 and u9 (stations c08, c09): the few toys their acts need beyond
 * js/core/cmrb/art.js, c08-matching.js and c09-art.js. Every one is ours [ours] and the lessons label it so.
 *
 *   recallOnly(W, I, rho)  present an input to fixed prototypes with learning shut: search by choice value, resonate on the
 *                          first match at or above vigilance, or find nothing (no category is ever committed or changed)
 *   rareCases(rho)         our letters A B C D three times, then H once, then A again, under three regimes: the matching rule
 *                          (art1, rule 'match'), the winner replaced by its input (rule 'replace'), and learning shut after the
 *                          first twelve presentations (our toy of an amnesic who keeps old learning and stores nothing new)
 *   markers({ I, Xs, rho }) our reading of the three event-related markers of an ART cycle: a mismatch (|X*| < |I|) where an
 *                          N200 would be recorded, and a reset (ρ|I| − |X*| > 0) where a P300 would follow
 * Pure: no DOM, no clock, no randomness; the larger runs are cached by their arguments.
 */
import { art1, and, size } from './art.js';
import { LETTER, rareEvents } from './c08-matching.js';

const EPS = 1e-12;

/**
 * One input against fixed prototypes, learning shut: candidates in order of T_j = |I ∧ w_j|/(α + |w_j|) (first on a tie);
 * each is tested by |I ∧ w_j|/|I| ≥ ρ; nothing is learned and no new category can be founded.
 * @param {number[][]} W prototypes @param {number[]} I input @param {number} rho @param {number} [alpha]
 * @returns {{ chosen: number, match: number, resets: number }} chosen -1 when every candidate is reset
 */
export function recallOnly(W, I, rho, alpha = 0.5) {
  const nI = size(I);
  if (!(nI > 0)) throw new RangeError('recallOnly: the input has no active feature');
  const order = W.map((w, j) => ({ j, T: size(and(I, w)) / (alpha + size(w)) })).sort((a, b) => b.T - a.T || a.j - b.j);
  let resets = 0;
  for (const { j } of order) {
    const match = size(and(I, W[j])) / nI;
    if (match >= rho - EPS) return { chosen: j, match, resets };
    resets += 1;
  }
  return { chosen: -1, match: 0, resets };
}

const cache = new Map();
const cached = (key, make) => { if (!cache.has(key)) cache.set(key, Object.freeze(make())); return cache.get(key); };

/**
 * The rare-event run under three regimes [ours]. before: categories after the twelve presentations of A-D; after: once H and
 * then A have come; learnsNew: H founded a category of its own; kept: every category learned before H has the same
 * prototype afterwards; recognised: which of H and A resonated with a category founded before it.
 * @param {number} [rho] @returns {Record<'match'|'replace'|'shut', { before: number, after: number, learnsNew: boolean,
 *   kept: boolean, recognised: { H: boolean, A: boolean } }>}
 */
export function rareCases(rho = 0.9) {
  if (!(rho > 0 && rho <= 1)) throw new RangeError(`rareCases: vigilance in (0, 1] (got ${rho})`);
  return cached(`rare|${rho}`, () => {
    const out = {};
    for (const rule of ['match', 'replace']) {
      const r = rareEvents(rule, rho);
      const nb = r.before.length;
      out[rule] = { before: nb, after: r.after.length, learnsNew: r.H.isNew, kept: r.kept, recognised: { H: !r.H.isNew && r.H.chosen < nb, A: !r.A.isNew && r.A.chosen < nb } };
    }
    const seq = []; for (let k = 0; k < 3; k += 1) for (const id of 'ABCD') seq.push({ id: `${id}${k}`, v: LETTER[id] });
    const W = art1(seq, { rho }).categories.map((c) => c.w);
    const h = recallOnly(W, LETTER.H, rho); const a = recallOnly(W, LETTER.A, rho);
    out.shut = { before: W.length, after: W.length, learnsNew: false, kept: true, recognised: { H: h.chosen >= 0, A: a.chosen >= 0 } };
    return out;
  });
}

/**
 * Our marker reading of one ART cycle per case [ours]: input size |I|, attended size |X*| and vigilance ρ. gap = |I| − |X*|
 * (a mismatch, N200, when > 0); net = ρ|I| − |X*| (a reset, then a P300, when > 0).
 * @param {{ I: number, Xs: number[], rho: number }} p
 * @returns {{ gap: number, net: number, n200: boolean, p300: boolean }[]}
 */
export function markers({ I, Xs, rho }) {
  if (!(I > 0) || !Array.isArray(Xs) || !(rho >= 0 && rho <= 1)) throw new RangeError('markers: I > 0, a list of attended sizes and ρ in [0, 1]');
  return Xs.map((X) => {
    if (!(X >= 0 && X <= I)) throw new RangeError(`markers: 0 ≤ |X*| ≤ |I| (got ${X})`);
    const gap = I - X; const net = rho * I - X;
    return { gap, net, n200: gap > EPS, p300: net > EPS };
  });
}

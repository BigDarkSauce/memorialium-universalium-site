// What it asks: put the steps of a mechanism or a derivation in order. Facet: procedure.
// spec:   { target, facet?, steps: [id] }  in their true order, at least three.
// item:   { ..., steps: [id] shuffled and never already in order, key: [id] }
// answer: [id], every step once.  score: right only when exact; partial when at most a quarter of the
//         pairs are out of order (Kendall distance); else wrong.
// Seed:   the order in which the steps are handed over.

import { ItemError, head, distinctIds, rng, shuffled, result } from './_base.js';

const MIN_STEPS = 3;
const PARTIAL_DISTANCE = 0.25;
const sameOrder = (a, b) => a.every((id, i) => id === b[i]);

/** The [before, after] pairs of a partial order, checked against the steps; null when the spec gives none. */
function pairsOf(spec, key) {
  if (spec.pairs === undefined) return null;
  const ok = Array.isArray(spec.pairs) && spec.pairs.length > 0 && spec.pairs.every((p) => Array.isArray(p) && p.length === 2 && key.includes(p[0]) && key.includes(p[1]) && p[0] !== p[1]);
  if (!ok) throw new ItemError('spec.pairs must be [before, after] pairs of two different steps of spec.steps');
  if (!meets(key, spec.pairs)) throw new ItemError('spec.steps must themselves stand in an order that spec.pairs allow');
  return spec.pairs.map(([before, after]) => [before, after]);
}
const meets = (order, pairs) => pairs.every(([before, after]) => order.indexOf(before) < order.indexOf(after));

/**
 * With `spec.pairs` (a model's own partial order: nothing may stand before what feeds it) every order that
 * meets all the pairs is right, and `key` is one of them (the one the spec gave). Without, the one order is the key.
 */
function make(spec, seed) {
  const base = head('order', spec, seed, 'procedure');
  const key = distinctIds(spec.steps, 'spec.steps');
  if (key.length < MIN_STEPS) throw new ItemError('spec.steps must hold at least three steps');
  const pairs = pairsOf(spec, key);
  const right = (order) => (pairs ? meets(order, pairs) : sameOrder(order, key));
  let steps = shuffled(key, rng(seed));
  // Never handed over already right: turned until it is not (the reverse of a right order never is).
  for (let turn = 0; turn < key.length && right(steps); turn += 1) steps = [...steps.slice(1), steps[0]];
  if (right(steps)) steps = [...key].reverse();
  return { ...base, steps, key: [...key], ...(pairs ? { pairs } : {}) };
}

/** The share of pairs whose order is not the right one, from 0 to 1: the given pairs, or every pair of the key. */
function distance(answer, key, given) {
  const place = new Map(answer.map((id, i) => [id, i]));
  const pairs = given ?? key.flatMap((a, i) => key.slice(i + 1).map((b) => [a, b]));
  return pairs.filter(([before, after]) => place.get(before) > place.get(after)).length / pairs.length;
}

function score(item, answer) {
  const ok = Array.isArray(answer) && answer.length === item.key.length && new Set(answer).size === answer.length
    && answer.every((id) => item.key.includes(id));
  if (!ok) throw new ItemError('the answer must hold every step once');
  const d = distance(answer, item.key, item.pairs ?? null);
  return result(item, d === 0 ? 'right' : d <= PARTIAL_DISTANCE ? 'partial' : 'wrong', { distance: d });
}

export default Object.freeze({ type: 'order', make, score });

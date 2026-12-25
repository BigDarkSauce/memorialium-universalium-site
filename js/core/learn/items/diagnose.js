// What it asks: the model is shown with one fault in it; find the element and choose the repair.
// Facet: explain.
// spec:   { target, facet?, elements: [id], repairs: [id], faults: [{ element, repair }] }  each fault is
//         one the model can show (a flipped sign, a swapped edge, a missing step) with its one repair.
// item:   { ..., elements: [id], repairs: [id], key: { element, repair } }  the host draws the model with
//         the fault at key.element; the key itself is never shown.
// answer: { element, repair }.  score: right when both match, partial when only the element is found.
// Seed:   which declared fault is injected, and the order of the repairs.

import { ItemError, head, distinctIds, rng, shuffled, result } from './_base.js';

function make(spec, seed) {
  const base = head('diagnose', spec, seed, 'explain');
  const elements = distinctIds(spec.elements, 'spec.elements');
  const repairs = distinctIds(spec.repairs, 'spec.repairs');
  if (!Array.isArray(spec.faults) || spec.faults.length < 1) throw new ItemError('spec.faults must hold at least one fault');
  for (const f of spec.faults) {
    if (!elements.includes(f.element)) throw new ItemError('a fault names an element that is not in spec.elements');
    if (!repairs.includes(f.repair)) throw new ItemError('a fault names a repair that is not in spec.repairs');
  }
  const next = rng(seed);
  const fault = spec.faults[Math.floor(next() * spec.faults.length)];
  return { ...base, elements: [...elements], repairs: shuffled(repairs, next), key: { element: fault.element, repair: fault.repair } };
}

function score(item, answer) {
  if (!answer || !item.elements.includes(answer.element)) throw new ItemError('the answer must name an element of the model');
  if (!item.repairs.includes(answer.repair)) throw new ItemError('the answer must name a repair that was offered');
  if (answer.element !== item.key.element) return result(item, 'wrong');
  return result(item, answer.repair === item.key.repair ? 'right' : 'partial');
}

export default Object.freeze({ type: 'diagnose', make, score });

// What it asks: pick the term for a definition or picture among its siblings. Facet: recall.
// spec:   { target, facet?, answer: id, candidates: [id] }  the candidates are real siblings in the graph.
// item:   { ..., options: [id], key }  at most three options.  answer: one option id.
// Recognition is not production: a right answer here never earns credit toward shown or secure.

import { ItemError, head, distinctIds, choice, scoreChoice } from './_base.js';

function make(spec, seed) {
  const base = head('recognise', spec, seed, 'recall');
  const candidates = distinctIds(spec.candidates, 'spec.candidates');
  if (!candidates.includes(spec.answer)) throw new ItemError('spec.answer must be one of spec.candidates');
  const lures = candidates.filter((id) => id !== spec.answer);
  if (lures.length < 1) throw new ItemError('spec.candidates must hold at least one lure');
  return { ...base, options: choice(spec.answer, lures, seed), key: spec.answer };
}

export default Object.freeze({ type: 'recognise', make, score: scoreChoice });

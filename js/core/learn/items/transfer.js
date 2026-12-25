// What it asks: the same model under values or conditions the lesson did not use. Facet: transfer.
// spec:   { target, facet?, trained?: caseId, cases: [{ id, answer, tolerance? }] }  each case's answer is
//         computed by the model before the item is made; a number carries a tolerance (default 0), an
//         id is matched exactly. The trained case is never drawn.
// item:   { ..., case: id, numeric, tolerance, key }.  answer: a number or an id.
// Seed:   which untrained case is drawn. A case's answer never changes.

import { ItemError, head, distinctIds, isId, rng, result } from './_base.js';

const isAnswer = (v) => Number.isFinite(v) || isId(v);

function make(spec, seed) {
  const base = head('transfer', spec, seed, 'transfer');
  if (!Array.isArray(spec.cases)) throw new ItemError('spec.cases must be a list');
  distinctIds(spec.cases.map((c) => c.id), 'spec.cases');
  for (const c of spec.cases) {
    if (!isAnswer(c.answer)) throw new ItemError(`case "${c.id}" needs an answer: a number or an id`);
    if (c.tolerance !== undefined && !(Number.isFinite(c.tolerance) && c.tolerance >= 0)) throw new ItemError(`case "${c.id}" has a tolerance that is not a number, zero or more`);
  }
  const open = spec.cases.filter((c) => c.id !== spec.trained);
  if (open.length < 1) throw new ItemError('spec.cases must hold at least one untrained case');
  const drawn = open[Math.floor(rng(seed)() * open.length)];
  const numeric = typeof drawn.answer === 'number';
  return { ...base, case: drawn.id, numeric, tolerance: numeric ? drawn.tolerance ?? 0 : 0, key: drawn.answer };
}

function score(item, answer) {
  if (!item.numeric) {
    if (!isId(answer)) throw new ItemError('the answer must be an id');
    return result(item, answer === item.key ? 'right' : 'wrong');
  }
  if (!Number.isFinite(answer)) throw new ItemError('the answer must be a number');
  // A hair of slack so that a tolerance of 0.05 accepts 4.05 against 4.0 despite binary fractions.
  return result(item, Math.abs(answer - item.key) <= item.tolerance + 1e-9 ? 'right' : 'wrong');
}

export default Object.freeze({ type: 'transfer', make, score });

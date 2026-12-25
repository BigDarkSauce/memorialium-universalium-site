// FORM (the exemplar the other item types copy).
// What it asks: before the model shows it, which outcome follows. Facet: predict.
// spec:   { target, facet?, options: [{ id, correct }] }  exactly one correct, at least one lure. The
//         options come from the model: the correct one is what the model computes, each lure is what a
//         perturbed model or a recorded misconception gives. Never free text.
// item:   { type, template, seed, target, facet, options: [id], key }  at most three options (note 24, R4).
// answer: one option id.  score: right or wrong.
// Seed:   which lures are drawn and the order of the options. The key never changes.

import { ItemError, head, distinctIds, choice, scoreChoice } from './_base.js';

function make(spec, seed) {
  const base = head('predict', spec, seed, 'predict');
  if (!Array.isArray(spec.options)) throw new ItemError('spec.options must be a list');
  distinctIds(spec.options.map((o) => o.id), 'spec.options');
  const right = spec.options.filter((o) => o.correct === true);
  if (right.length !== 1) throw new ItemError('spec.options must hold exactly one right option');
  const lures = spec.options.filter((o) => o.correct !== true).map((o) => o.id);
  if (lures.length < 1) throw new ItemError('spec.options must hold at least one lure');
  return { ...base, options: choice(right[0].id, lures, seed), key: right[0].id };
}

export default Object.freeze({ type: 'predict', make, score: scoreChoice });

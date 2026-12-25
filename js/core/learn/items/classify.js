// What it asks: sort instances into categories. Facet: explain (where a category's boundary lies).
// spec:   { target, facet?, categories: [id], instances: [{ id, category }] }
// item:   { ..., categories: [id], instances: [id], key: { instanceId: category } }
// answer: { instanceId: category }.  score: right when every instance is sorted, partial from half.
// Seed:   the order of the instances.

import { ItemError, head, distinctIds, rng, shuffled, byShare } from './_base.js';

function make(spec, seed) {
  const base = head('classify', spec, seed, 'explain');
  const categories = distinctIds(spec.categories, 'spec.categories');
  if (!Array.isArray(spec.instances) || spec.instances.length < 2) throw new ItemError('spec.instances must hold at least two instances');
  const ids = distinctIds(spec.instances.map((i) => i.id), 'spec.instances');
  for (const i of spec.instances) {
    if (!categories.includes(i.category)) throw new ItemError(`instance "${i.id}" names a category that is not in spec.categories`);
  }
  const key = Object.fromEntries(spec.instances.map((i) => [i.id, i.category]));
  return { ...base, categories: [...categories], instances: shuffled(ids, rng(seed)), key };
}

function score(item, answer) {
  const given = answer ?? {};
  for (const category of Object.values(given)) {
    if (!item.categories.includes(category)) throw new ItemError('the answer names a category that was not offered');
  }
  const right = item.instances.filter((id) => Object.hasOwn(given, id) && given[id] === item.key[id]).length;
  return byShare(item, right, item.instances.length);
}

export default Object.freeze({ type: 'classify', make, score });

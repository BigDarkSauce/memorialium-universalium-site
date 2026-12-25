// What it asks: two nodes are shown; give the relation between them and, where it has one, its sign.
// Facet: explain. This is how a dashed edge of the atlas becomes a drawn one.
// spec:   { target, facet?, from, to, relation, sign?, relations: [type] }
// item:   { ..., from, to, relations: [type], signed, key: { relation, sign } }
// answer: { relation, sign? }.  score: right when both match; the right relation with the wrong sign is
//         partial; anything else wrong.
// Seed:   the order of the relation types.

import { ItemError, head, distinctIds, isId, rng, shuffled, result } from './_base.js';

function make(spec, seed) {
  const base = head('edge', spec, seed, 'explain');
  if (!isId(spec.from) || !isId(spec.to)) throw new ItemError('spec.from and spec.to must be ids');
  const relations = distinctIds(spec.relations, 'spec.relations');
  if (!relations.includes(spec.relation)) throw new ItemError('spec.relation must be one of spec.relations');
  const signed = spec.sign !== undefined;
  return { ...base, from: spec.from, to: spec.to, relations: shuffled(relations, rng(seed)), signed, key: { relation: spec.relation, sign: spec.sign } };
}

function score(item, answer) {
  if (!answer || !item.relations.includes(answer.relation)) throw new ItemError('the answer must name a relation that was offered');
  if (answer.relation !== item.key.relation) return result(item, 'wrong');
  return result(item, !item.signed || answer.sign === item.key.sign ? 'right' : 'partial');
}

export default Object.freeze({ type: 'edge', make, score });

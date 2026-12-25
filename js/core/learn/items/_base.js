// Shared by every item type. An item is made from typed data (`spec`) and a whole-number seed, and scored
// against a key computed from that data. The seed changes order and which lures or cases are drawn; it
// never changes a fact or a key. No random source: the generator below is seeded.

import { FACETS, TARGET_KINDS } from '../ledger.js';

export class ItemError extends RangeError {}

/** A small seeded generator (mulberry32): the same seed gives the same sequence on every machine. */
export function rng(seed) {
  let a = (seed >>> 0) + 0x6d2b79f5;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A shuffled copy (Fisher and Yates). */
export function shuffled(list, next) {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(next() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export const isId = (v) => typeof v === 'string' && v.length > 0 && v.length <= 200;

export function distinctIds(ids, what) {
  if (!Array.isArray(ids) || !ids.every(isId)) throw new ItemError(`${what} must be a list of ids`);
  if (new Set(ids).size !== ids.length) throw new ItemError(`${what} names an id twice`);
  return ids;
}

/** The fields every item starts with; refuses a bad seed, target or facet. */
export function head(type, spec, seed, defaultFacet) {
  if (!Number.isInteger(seed) || seed < 0) throw new ItemError('seed must be a whole number, zero or more');
  if (!spec || typeof spec !== 'object') throw new ItemError('spec must be an object');
  const t = spec.target;
  if (!t || !TARGET_KINDS.includes(t.kind) || !isId(t.id)) throw new ItemError('spec.target must be { kind, id }');
  const facet = spec.facet ?? defaultFacet;
  if (!FACETS.includes(facet)) throw new ItemError(`facet must be one of ${FACETS.join(', ')}`);
  const target = isId(t.lesson) ? { kind: t.kind, id: t.id, lesson: t.lesson } : { kind: t.kind, id: t.id };
  return { type, template: type, seed, target, facet };
}

export const result = (item, outcome, extra = {}) => ({ outcome, facet: item.facet, ...extra });

/** right when every part is right, partial from half, else wrong. */
export function byShare(item, right, total) {
  const outcome = right === total ? 'right' : right * 2 >= total ? 'partial' : 'wrong';
  return result(item, outcome, { right, total });
}

/** One right option among at most `MAX_OPTIONS`, lures drawn and order set by the seed. */
export const MAX_OPTIONS = 3;
export function choice(key, lures, seed) {
  const next = rng(seed);
  const drawn = shuffled(lures, next).slice(0, MAX_OPTIONS - 1);
  return shuffled([key, ...drawn], next);
}

export function scoreChoice(item, answer) {
  if (!item.options.includes(answer)) throw new ItemError('the answer is not one of the options offered');
  return result(item, answer === item.key ? 'right' : 'wrong');
}

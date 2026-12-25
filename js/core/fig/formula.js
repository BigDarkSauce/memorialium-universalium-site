/**
 * Compiled formulas in a figure (plan 3.7: "one id per term, so terms move and morph by id and are
 * colour-keyed to the things they measure"). A compiled formula is what tools/formula.mjs writes:
 *
 *   { id, tex, viewBox: [0, 0, w, h], terms: [{ id, d, bbox }], rest: [{ d, bbox }], mathml }
 *
 *   placeFormula(compiled, { x, y, scale, inks, restInk }) -> objects
 *       one object of kind 'term' per term, id `<formulaId>.<termId>`, and `<formulaId>._rest` for the
 *       glyphs that belong to no term; (x, y) is where the formula's top left corner goes
 *   matchTerms(a, b, timing) -> anims
 *       carries every term of `a` whose id is also in `b` onto it, fades the others out and in
 *   formulaSize(compiled, scale) -> { w, h }
 */
import { match, fade } from './verbs.js';

export const REST = '_rest';
const termId = (compiled, id) => `${compiled.id}.${id}`;

/** @returns {Array<object>} objects of a mu-fig/1 description */
export function placeFormula(compiled, { x = 0, y = 0, scale = 1, inks = {}, restInk = 'ink' } = {}) {
  if (!compiled || typeof compiled.id !== 'string' || !Array.isArray(compiled.terms)) throw new TypeError('placeFormula needs a compiled formula (tools/formula.mjs)');
  const objects = compiled.terms.map((t) => ({ id: termId(compiled, t.id), kind: 'term', d: t.d, x, y, scale, ink: Object.hasOwn(inks, t.id) ? inks[t.id] : restInk }));
  const rest = (compiled.rest ?? []).map((r) => r.d).join('');
  if (rest) objects.push({ id: termId(compiled, REST), kind: 'term', d: rest, x, y, scale, ink: restInk });
  return objects;
}

/** @returns {Array<object>} animations */
export function matchTerms(a, b, timing = {}) {
  const inB = new Set(b.terms.map((t) => t.id)); const inA = new Set(a.terms.map((t) => t.id));
  const anims = [];
  for (const t of a.terms) anims.push(inB.has(t.id) ? match(termId(a, t.id), termId(b, t.id), timing) : fade(termId(a, t.id), { ...timing, to: 0 }));
  for (const t of b.terms) if (!inA.has(t.id)) anims.push(fade(termId(b, t.id), timing));
  if ((a.rest ?? []).length) anims.push(fade(termId(a, REST), { ...timing, to: 0 }));
  if ((b.rest ?? []).length) anims.push(fade(termId(b, REST), timing));
  return anims;
}

export const formulaSize = (compiled, scale = 1) => ({ w: compiled.viewBox[2] * scale, h: compiled.viewBox[3] * scale });

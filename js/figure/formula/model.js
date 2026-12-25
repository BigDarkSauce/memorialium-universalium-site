/**
 * Figure type formula: a compiled formula (tools/formula.mjs) fitted into a box, one object per term. Copied
 * from the dot-plot exemplar (read js/figure/dot-plot/FORM.md, then this folder's FORM.md). Pure.
 *
 *   data = { compiled, inks: { termId: ink }, restInk }     compiled: assets/formulas/<id>.json
 *   box  = { x, y, w, h }                                   the formula is fitted inside, top left
 *
 *   scaleOf(data, box)          -> { scale, x, y, w, h }           sheet units per formula unit, and the space taken
 *   placesOf(data, box)         -> { [termId]: { x, y, w, h } }    x, y: the middle of the term on the sheet
 *   objectsOf(data, box, opts)  -> objects                         ids `<formulaId>.<termId>` and `<formulaId>._rest`
 *
 * A term is keyed by its id, so a caller brings it in from the thing it measures (`fromCopy(label, term)`)
 * and carries it to the next formula (`matchTerms`, js/core/fig/formula.js).
 */
import { placeFormula } from '../../core/fig/index.js';

export const ID = 'formula';
const round = (n) => Math.round(n * 100) / 100 + 0;

function compiledOf(data) {
  const c = data?.compiled;
  if (!c || typeof c.id !== 'string' || !Array.isArray(c.terms) || !Array.isArray(c.viewBox)) throw new TypeError(`${ID}: data.compiled is a compiled formula (tools/formula.mjs)`);
  return c;
}

export function scaleOf(data, box) {
  const c = compiledOf(data);
  if (!(box?.w > 0 && box?.h > 0)) throw new RangeError(`${ID}: the box is { x, y, w, h } above zero`);
  const [, , w, h] = c.viewBox;
  const scale = Math.min(box.w / w, box.h / h);
  return { scale, x: box.x, y: box.y, w: w * scale, h: h * scale };
}

/** Where each term's middle is on the sheet, and how large it is there. */
export function placesOf(data, box) {
  const c = compiledOf(data); const s = scaleOf(data, box); const places = {};
  for (const t of c.terms) places[t.id] = { x: round(s.x + (t.bbox.x + t.bbox.w / 2) * s.scale), y: round(s.y + (t.bbox.y + t.bbox.h / 2) * s.scale), w: round(t.bbox.w * s.scale), h: round(t.bbox.h * s.scale) };
  return places;
}

/** One object of kind `term` per term, then the glyphs that belong to no term. */
export function objectsOf(data, box) {
  const c = compiledOf(data); const s = scaleOf(data, box);
  const known = new Set(c.terms.map((t) => t.id));
  for (const id of Object.keys(data.inks ?? {})) if (!known.has(id)) throw new RangeError(`${ID}: the formula "${c.id}" has no term "${id}"`);
  return placeFormula(c, { x: s.x, y: s.y, scale: s.scale, inks: data.inks ?? {}, restInk: data.restInk ?? 'ink' });
}

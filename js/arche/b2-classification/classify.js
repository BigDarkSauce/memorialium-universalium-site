/**
 * Pattern B2, classification matrix: the classifier of a mu-class/1 model (FORM.md "Model"). Pure.
 *
 *   bandOf(model, value)        -> the column band a number falls in, or null
 *   classOf(model, values)      -> the class an item's values put it in, or null
 *   classesAt(model, values)    -> every class those values meet (more than one is an overlap)
 *   probeValues(model)          -> numbers that test every band edge (edges, a step either side, midpoints)
 *
 * A band holds its lower edge (unless `minExcl`) and not its upper one (unless `maxIncl`). A value may be a number or
 * `{ band }` when the document gives only the band (e.g. "a mafic dyke"), never a number it does not state.
 */
const list = (v) => (Array.isArray(v) ? v : []);
const STEP = 0.5;

/** Is the number inside this band? */
export function inBand(b, v) {
  return typeof v === 'number' && Number.isFinite(v) && (b.minExcl ? v > b.min : v >= b.min) && (b.maxIncl ? v <= b.max : v < b.max);
}

/** Every band a number falls in (more than one means the bands overlap). */
export const bandsOf = (model, v) => list(model?.cols?.bands).filter((b) => inBand(b, v));

export const bandOf = (model, v) => bandsOf(model, v)[0] ?? null;

/** The band ids a value stands for: by its number, or the band it names. */
function bandIds(model, v) {
  if (v && typeof v === 'object' && typeof v.band === 'string') return list(model?.cols?.bands).some((b) => b.id === v.band) ? [v.band] : [];
  return bandsOf(model, v).map((b) => b.id);
}

/** @param {object} model @param {Record<string, number|string|{band:string}>} values */
export function classesAt(model, values) {
  const cols = new Set(bandIds(model, values?.[model?.cols?.attr]));
  const row = values?.[model?.rows?.attr];
  return list(model?.classes).filter((c) => cols.has(c.col) && c.row === row);
}

export const classOf = (model, values) => {
  const at = classesAt(model, values);
  return at.length === 1 ? at[0] : null;
};

/** Numbers that test every edge of the bands inside the column's declared range. */
export function probeValues(model) {
  const { min = 0, max = 100 } = model?.cols ?? {};
  const out = new Set([min, max]);
  for (const b of list(model?.cols?.bands)) {
    for (const v of [b.min, b.max, b.min - STEP, b.min + STEP, b.max - STEP, b.max + STEP, (b.min + b.max) / 2]) {
      if (v >= min && v <= max) out.add(v);
    }
  }
  return [...out].sort((a, b) => a - b);
}

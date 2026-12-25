/**
 * Dependants of a figure (plan 3.7): "dependants are pure functions". A description names a function of
 * this fixed registry and hands it values; it never carries code.
 *
 * A value is a number, or
 *   { tracker: 'n' }                                  a tracker of the figure
 *   { table: 'name', by: value, index?, lerp? }       fig.data.tables[name][round(by)] (and [index]); with
 *                                                     lerp, between the two whole rows around `by`
 *   { op, args: [values] }                            add sub mul div sqrt neg min max round(v, digits)
 *                                                     map(v, d0, d1, r0, r1): linear, d0..d1 onto r0..r1
 *
 * Functions (inputs -> patch of the object's properties):
 *   put          { props: { x: value, ... }, add: { x: value, ... } } numbers set, and numbers added to what is there
 *   say          { template: 'n = {n}', values: { n: { value, digits } }, mark }   text; mark is the decimal
 *                                                                     mark, '.' (default) or ','
 *   span         { from, to, y, cap }                                 a bracket path between two x
 *   normalCurve  { mean, sd, lo, hi, x0, x1, base, gain, steps }      a bell path: value lo..hi on pixels x0..x1,
 *                                                                     height gain × density above `base`
 *   showWhen     { value, equals, tolerance }                         on the sheet only while the value matches
 */

const num = (v, what) => { if (typeof v !== 'number' || !Number.isFinite(v)) throw new RangeError(`figure: ${what} is not a number`); return v; };
const round = (n, digits = 2) => { const k = 10 ** digits; return Math.round(n * k) / k; };
const MAX_STEPS = 400;    // validate.js names the same bound before anything draws
const MAX_DIGITS = 20;

const OPS = Object.freeze({
  add: (a) => a.reduce((s, v) => s + v, 0),
  sub: ([a, b]) => a - b,
  mul: (a) => a.reduce((s, v) => s * v, 1),
  div: ([a, b]) => a / b,
  sqrt: ([a]) => Math.sqrt(a),
  neg: ([a]) => -a,
  min: (a) => Math.min(...a),
  max: (a) => Math.max(...a),
  round: ([a, digits = 0]) => round(a, digits),
  map: ([v, d0, d1, r0, r1]) => r0 + ((v - d0) / (d1 - d0)) * (r1 - r0),
});
export const VALUE_OPS = Object.freeze(Object.keys(OPS));

function rowOf(table, key, index, name) {
  const row = table[key];
  if (row === undefined) throw new RangeError(`figure: the table "${name}" has no row ${key}`);
  return index === undefined ? row : row[index];
}

/** @param {number|object} spec @param {{ trackers: object, tables: object }} ctx @returns {number} */
export function valueOf(spec, ctx) {
  if (typeof spec === 'number') return spec;
  if (spec && typeof spec.tracker === 'string') return num(ctx.trackers[spec.tracker], `the tracker "${spec.tracker}"`);
  if (spec && typeof spec.table === 'string') {
    const table = ctx.tables?.[spec.table];
    if (!table) throw new RangeError(`figure: unknown table "${spec.table}"`);
    const by = valueOf(spec.by, ctx);
    if (!spec.lerp || Number.isInteger(by)) return num(rowOf(table, Math.round(by), spec.index, spec.table), `the table "${spec.table}" at ${Math.round(by)}`);
    const lo = Math.floor(by); const a = num(rowOf(table, lo, spec.index, spec.table), spec.table); const b = num(rowOf(table, lo + 1, spec.index, spec.table), spec.table);
    return a + (b - a) * (by - lo);
  }
  if (spec && Object.hasOwn(OPS, spec.op) && Array.isArray(spec.args)) return num(OPS[spec.op](spec.args.map((a) => valueOf(a, ctx))), `the result of "${spec.op}"`);
  throw new RangeError('figure: a value is a number, a tracker, a table row or an operation');
}

function put({ props = {}, add = {} }, ctx, self = {}) {
  const patch = {};
  for (const [k, v] of Object.entries(props)) patch[k] = valueOf(v, ctx);
  // `add` shifts what the animations left, so a mark can arrive by a verb and still follow a tracker.
  for (const [k, v] of Object.entries(add)) patch[k] = (patch[k] ?? self[k] ?? 0) + valueOf(v, ctx);
  return patch;
}

export const DECIMAL_MARKS = Object.freeze(['.', ',']);

function say({ template = '', values = {}, mark = '.' }, ctx) {
  if (!DECIMAL_MARKS.includes(mark)) throw new RangeError('figure: a decimal mark is a point or a comma');
  const text = String(template).replace(/\{(\w+)\}/g, (whole, name) => {
    if (!Object.hasOwn(values, name)) return whole;
    const v = values[name];
    const digits = v.digits ?? 0;
    if (!(Number.isInteger(digits) && digits >= 0 && digits <= MAX_DIGITS)) throw new RangeError(`figure: digits are a whole number from 0 to ${MAX_DIGITS}`);
    // Rounded half up first, as a card's number is (the lesson check's Math.round(v * 10) / 10): toFixed alone
    // writes 29.45 as "29.4", one digit off the card beside it.
    const scale = 10 ** digits;
    const written = (Math.round(valueOf(v.value, ctx) * scale) / scale).toFixed(digits);
    return mark === '.' ? written : written.replace('.', mark);
  });
  return { text };
}

function span({ from, to, y, cap = 6 }, ctx) {
  const a = round(valueOf(from, ctx)); const b = round(valueOf(to, ctx)); const at = round(valueOf(y, ctx));
  return { d: `M${a} ${at - cap}L${a} ${at + cap}M${a} ${at}L${b} ${at}M${b} ${at - cap}L${b} ${at + cap}` };
}

function normalCurve({ mean, sd, lo, hi, x0, x1, base, gain, steps = 80 }, ctx) {
  const m = valueOf(mean, ctx); const s = valueOf(sd, ctx);
  if (!(s > 0)) throw new RangeError('figure: a bell needs a spread above zero');
  const g = valueOf(gain, ctx); const b = valueOf(base, ctx);
  const from = valueOf(lo, ctx); const to = valueOf(hi, ctx); const left = valueOf(x0, ctx); const right = valueOf(x1, ctx);
  if (!(Number.isInteger(steps) && steps >= 2 && steps <= MAX_STEPS)) throw new RangeError(`figure: the steps of a bell are a whole number from 2 to ${MAX_STEPS}`);
  let d = '';
  for (let i = 0; i <= steps; i += 1) {
    const v = from + ((to - from) * i) / steps;
    const density = Math.exp(-0.5 * ((v - m) / s) ** 2) / (s * Math.sqrt(2 * Math.PI));
    d += `${i ? 'L' : 'M'}${round(left + ((right - left) * i) / steps)} ${round(b - density * g)}`;
  }
  return { d };
}

function showWhen({ value, equals, tolerance = 0.5 }, ctx) {
  return { gate: Math.abs(valueOf(value, ctx) - valueOf(equals, ctx)) <= tolerance ? 1 : 0 };
}

export const DERIVES = Object.freeze({ put, say, span, normalCurve, showWhen });
export const DERIVE_NAMES = Object.freeze(Object.keys(DERIVES));

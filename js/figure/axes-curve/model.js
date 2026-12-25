/**
 * Figure type axes-curve: a curve over a value axis, and points on it. Copied from the dot-plot exemplar
 * (read js/figure/dot-plot/FORM.md, then this folder's FORM.md). Pure.
 *
 *   data = { min, max, yMax, curve?: [[x, y], ...], bell?: { mean, sd, gain }, points?: [{ id, x, y, ink? }] }
 *       curve: points in the data's units. bell: a normal curve drawn `gain × density` sheet units above the
 *       axis (so a bell can be laid over a dot plot: gain = dots × bin step × pitch). yMax is the value at
 *       the top of the box for `curve` and `points`; a bell does not use it.
 *   box  = { x, y, w, h }     the value axis is the bottom edge
 *
 *   scaleOf(data, box)          -> { toX, toY, toValueX, toValueY, base, unit, min, max }
 *   placesOf(data, box)         -> { [pointId]: { x, y } }
 *   objectsOf(data, box, opts)  -> objects    opts = { id, ink, axisInk, axes = true, tick, steps, width, dash }
 *   bellPath(data, box, bell, steps) -> the bell's path
 *   derivesOf(data, box, opts)  -> derives    the bell as a dependant: data.bell's mean, sd and gain may be values
 *                                             of js/core/fig/derive.js (a tracker, a table row, an operation)
 */
import { derive } from '../../core/fig/index.js';

export const ID = 'axes-curve';
const TICK_LENGTH = 6;
const LABEL_SIZE = 12;
const STEPS = 80;
const MAX_TICKS = 200;

const isNum = (v) => typeof v === 'number' && Number.isFinite(v);
const round = (n) => Math.round(n * 100) / 100 + 0;

export function scaleOf(data, box) {
  if (!(isNum(data?.min) && isNum(data?.max) && data.min < data.max)) throw new RangeError(`${ID}: the axis needs min below max`);
  if (!(isNum(box?.x) && isNum(box?.y) && box.w > 0 && box.h > 0)) throw new RangeError(`${ID}: the box is { x, y, w, h } above zero`);
  const unit = box.w / (data.max - data.min); const base = box.y + box.h;
  const yUnit = isNum(data.yMax) && data.yMax > 0 ? box.h / data.yMax : 1;
  return {
    min: data.min, max: data.max, unit, base,
    toX: (value) => box.x + (value - data.min) * unit, toValueX: (x) => data.min + (x - box.x) / unit,
    toY: (value) => base - value * yUnit, toValueY: (y) => (base - y) / yUnit,
  };
}

const onAxis = (data, x, what) => {
  if (!isNum(x)) throw new RangeError(`${ID}: ${what} is not a number`);
  if (x < data.min || x > data.max) throw new RangeError(`${ID}: ${what} (${x}) is off the axis ${data.min} to ${data.max}`);
};

export function placesOf(data, box) {
  const s = scaleOf(data, box); const places = {};
  for (const p of data.points ?? []) {
    if (Object.hasOwn(places, p.id)) throw new RangeError(`${ID}: the id "${p.id}" is given twice`);
    onAxis(data, p.x, `"${p.id}"`);
    places[p.id] = { x: round(s.toX(p.x)), y: round(s.toY(p.y)) };
  }
  return places;
}

/** A normal curve over the axis: the same sum the dependant `normalCurve` draws, so the two agree to the digit. */
export function bellPath(data, box, bell, steps = STEPS) {
  const s = scaleOf(data, box);
  if (!(isNum(bell?.sd) && bell.sd > 0)) throw new RangeError(`${ID}: a bell needs a spread above zero`);
  const x0 = s.toX(data.min); const x1 = s.toX(data.max); let d = '';
  for (let i = 0; i <= steps; i += 1) {
    const v = data.min + ((data.max - data.min) * i) / steps;
    const density = Math.exp(-0.5 * ((v - bell.mean) / bell.sd) ** 2) / (bell.sd * Math.sqrt(2 * Math.PI));
    d += `${i ? 'L' : 'M'}${round(x0 + ((x1 - x0) * i) / steps)} ${round(s.base - density * bell.gain)}`;
  }
  return d;
}

function curvePath(data, s) {
  return (data.curve ?? []).map(([x, y], i) => { onAxis(data, x, `curve point ${i}`); return `${i ? 'L' : 'M'}${round(s.toX(x))} ${round(s.toY(y))}`; }).join('');
}

function ticksOf(data, s, every) {
  const out = [];
  if (!(isNum(every) && every > 0)) throw new RangeError(`${ID}: the tick distance is a number above zero`);
  if ((data.max - data.min) / every > MAX_TICKS) throw new RangeError(`${ID}: a tick every ${every} makes more than ${MAX_TICKS} ticks`);
  for (let k = 0; data.min + k * every <= data.max + 1e-9; k += 1) out.push(round(data.min + k * every));
  return out.map((value) => ({ value, x: round(s.toX(value)) }));
}

/** The objects, in order: the axis group and its members (when opts.axes), the curve, then the points. */
export function objectsOf(data, box, { id = ID, ink = 'b', axisInk = 'ink-3', axes = true, tick, steps = STEPS, width = 2.2, dash } = {}) {
  const s = scaleOf(data, box); const places = placesOf(data, box);
  const objects = [];
  if (axes) {
    const ticks = ticksOf(data, s, tick ?? (data.max - data.min) / 4);
    objects.push(
      { id, kind: 'group', x: 0, y: 0 },
      { id: `${id}.axis`, kind: 'line', in: id, x: round(box.x - 8), y: s.base, x2: round(box.x + box.w + 8), y2: s.base, ink: 'ink', width: 1.5 },
      { id: `${id}.ticks`, kind: 'path', in: id, d: ticks.map((t) => `M${t.x} ${s.base}L${t.x} ${s.base + TICK_LENGTH}`).join(''), ink: axisInk, width: 1.2 },
      ...ticks.map((t) => ({ id: `${id}.tick.${t.value}`, kind: 'text', in: id, x: t.x, y: s.base + TICK_LENGTH + LABEL_SIZE + 2, text: String(t.value), anchor: 'middle', size: LABEL_SIZE, ink: axisInk })),
    );
  }
  const d = data.bell ? bellPath(data, box, data.bell, steps) : curvePath(data, s);
  if (d) objects.push({ id: `${id}.curve`, kind: 'path', d, ink, width, ...(dash ? { dash } : {}) });
  for (const p of data.points ?? []) objects.push({ id: p.id, kind: 'dot', x: places[p.id].x, y: places[p.id].y, r: p.r ?? 5, ink: p.ink ?? ink });
  return objects;
}

/** The bell as a dependant of whatever its mean, spread and gain are given as. */
export function derivesOf(data, box, { id = ID, steps = STEPS } = {}) {
  const s = scaleOf(data, box);
  if (!data.bell) return [];
  return [derive(`${id}.curve`, 'normalCurve', { mean: data.bell.mean, sd: data.bell.sd, gain: data.bell.gain, lo: data.min, hi: data.max, x0: s.toX(data.min), x1: s.toX(data.max), base: s.base, steps })];
}

/**
 * Figure type dot-plot: values as dots stacked over a number axis. The exemplar figure type: read FORM.md
 * before copying this folder. Pure: values in, objects of a mu-fig/1 description out (js/core/fig).
 *
 *   data = { min, max, step, tick, r, values: [{ id, value, ink?, stands? }] }
 *       step: the width of a bin, in the data's own unit; tick: the distance between labelled ticks
 *   box  = { x, y, w, h }     where the plot goes on the sheet; the axis is the bottom edge
 *
 *   scaleOf(data, box)          -> { toX(value), toValue(x), base, unit, min, max }
 *   placesOf(data, box)         -> { [id]: { x, y, bin, level } }      where each dot rests
 *   objectsOf(data, box, opts)  -> objects     opts = { id, ink, axisInk, label }
 *
 * The caller gives every value its id and brings the objects in with verbs; a dot is not a member of the
 * axis group, so it can travel to another figure and keep its id.
 */

export const ID = 'dot-plot';   // FILL: the figure type's name, the folder's name
const TICK_LENGTH = 6;
const LABEL_SIZE = 12;
const MAX_TICKS = 200;
const GAP = 1;               // sheet units between two stacked dots

const isNum = (v) => typeof v === 'number' && Number.isFinite(v);
const round = (n) => Math.round(n * 100) / 100 + 0;

// FILL: the scale. A figure type on another kind of axis (two axes, a log axis) changes this function
// and keeps its name and what it returns, adding toY where it has a second axis.
export function scaleOf(data, box) {
  if (!(isNum(data?.min) && isNum(data?.max) && data.min < data.max)) throw new RangeError(`${ID}: the axis needs min below max`);
  if (!(isNum(data.step) && data.step > 0)) throw new RangeError(`${ID}: the bin step is a number above zero`);
  if (!(isNum(box?.x) && isNum(box?.y) && box.w > 0 && box.h > 0)) throw new RangeError(`${ID}: the box is { x, y, w, h } above zero`);
  const unit = box.w / (data.max - data.min);
  return {
    min: data.min, max: data.max, unit, base: box.y + box.h,
    toX: (value) => box.x + (value - data.min) * unit,
    toValue: (x) => data.min + (x - box.x) / unit,
  };
}

// FILL: where each value's mark rests. Here: the middle of its bin, stacked in the order given.
export function placesOf(data, box) {
  const s = scaleOf(data, box);
  const r = data.r ?? 5;
  // data.pitch (optional): the rise from one dot to the next; below 2r + 1 the dots of a column overlap.
  if (data.pitch !== undefined && !(isNum(data.pitch) && data.pitch > 0)) throw new RangeError(`${ID}: the pitch is a number above zero`);
  const pitch = data.pitch ?? 2 * r + GAP;
  const height = new Map(); const places = {};
  for (const v of data.values ?? []) {
    if (Object.hasOwn(places, v.id)) throw new RangeError(`${ID}: the id "${v.id}" is given twice`);
    if (!isNum(v.value)) throw new RangeError(`${ID}: the value of "${v.id}" is not a number`);
    if (v.value < data.min || v.value > data.max) throw new RangeError(`${ID}: "${v.id}" (${v.value}) is off the axis ${data.min} to ${data.max}`);
    const bin = Math.round((v.value - data.min) / data.step);
    const level = height.get(bin) ?? 0;
    height.set(bin, level + 1);
    const y = s.base - r - GAP - level * pitch;
    if (y - r < box.y) throw new RangeError(`${ID}: the column at ${data.min + bin * data.step} is taller than the box (${level + 1} dots): use a smaller r, a taller box or a wider step`);
    places[v.id] = { x: round(s.toX(data.min + bin * data.step)), y: round(y), bin, level };
  }
  return places;
}

function ticksOf(data, s) {
  const every = data.tick ?? data.step; const out = [];
  if (!(isNum(every) && every > 0)) throw new RangeError(`${ID}: the tick distance is a number above zero`);
  if ((data.max - data.min) / every > MAX_TICKS) throw new RangeError(`${ID}: a tick every ${every} makes more than ${MAX_TICKS} ticks`);
  for (let k = 0; data.min + k * every <= data.max + 1e-9; k += 1) out.push(round(data.min + k * every));
  return out.map((value) => ({ value, x: round(s.toX(value)) }));
}

// FILL: the objects. Keep the order: the group, its members (axis, ticks, labels), then the marks.
export function objectsOf(data, box, { id = ID, ink = 'd', axisInk = 'ink-3', label = '' } = {}) {
  const s = scaleOf(data, box); const places = placesOf(data, box); const ticks = ticksOf(data, s);
  const objects = [
    { id, kind: 'group', x: 0, y: 0 },
    { id: `${id}.axis`, kind: 'line', in: id, x: round(box.x - 8), y: s.base, x2: round(box.x + box.w + 8), y2: s.base, ink: 'ink', width: 1.5 },
    { id: `${id}.ticks`, kind: 'path', in: id, d: ticks.map((t) => `M${t.x} ${s.base}L${t.x} ${s.base + TICK_LENGTH}`).join(''), ink: axisInk, width: 1.2 },
    ...ticks.map((t) => ({ id: `${id}.tick.${t.value}`, kind: 'text', in: id, x: t.x, y: s.base + TICK_LENGTH + LABEL_SIZE + 2, text: String(t.value), anchor: 'middle', size: LABEL_SIZE, ink: axisInk })),
  ];
  if (label) objects.push({ id: `${id}.label`, kind: 'text', in: id, x: round(box.x + box.w + 8), y: s.base + TICK_LENGTH + 2 * LABEL_SIZE + 8, text: label, anchor: 'end', size: LABEL_SIZE, weight: 600, ink: axisInk });
  for (const v of data.values ?? []) {
    const p = places[v.id];
    objects.push({ id: v.id, kind: 'dot', x: p.x, y: p.y, r: data.r ?? 5, ink: v.ink ?? ink, ...(v.stands ? { stands: [...v.stands] } : {}) });
  }
  return objects;
}

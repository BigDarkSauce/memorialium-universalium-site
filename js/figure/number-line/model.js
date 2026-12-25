/**
 * Figure type number-line: one value as a marker on a line, with ticks at named values. Copied from the
 * dot-plot exemplar (read js/figure/dot-plot/FORM.md, then this folder's FORM.md). Pure.
 *
 *   data = { min, max, ticks: [values], value, r }      value: where the marker stands
 *   box  = { x, y, w, h }      the line is the bottom edge of the box
 *
 *   scaleOf(data, box)          -> { toX(value), toValue(x), base, unit, min, max }
 *   placesOf(data, box)         -> { marker: { x, y }, 'tick.<value>': { x, y } }
 *   objectsOf(data, box, opts)  -> objects     opts = { id, ink, lineInk, label, labelInk, size, free: { tracker, step, label } }
 *   derivesOf(data, box, opts)  -> derives     opts = { id, tracker, template }: marker and label follow a tracker
 *
 * The marker is not a member of the line's group, so it can be a free input (js/figure/stage.js drags it).
 */
import { derive } from '../../core/fig/index.js';

export const ID = 'number-line';
const TICK_LENGTH = 5;
const LABEL_SIZE = 11;

const isNum = (v) => typeof v === 'number' && Number.isFinite(v);
const round = (n) => Math.round(n * 100) / 100 + 0;

export function scaleOf(data, box) {
  if (!(isNum(data?.min) && isNum(data?.max) && data.min < data.max)) throw new RangeError(`${ID}: the line needs min below max`);
  if (!(isNum(box?.x) && isNum(box?.y) && box.w > 0 && box.h > 0)) throw new RangeError(`${ID}: the box is { x, y, w, h } above zero`);
  const unit = box.w / (data.max - data.min);
  return {
    min: data.min, max: data.max, unit, base: box.y + box.h,
    toX: (value) => box.x + (value - data.min) * unit,
    toValue: (x) => data.min + (x - box.x) / unit,
  };
}

const onLine = (data, v, what) => {
  if (!isNum(v)) throw new RangeError(`${ID}: ${what} is not a number`);
  if (v < data.min || v > data.max) throw new RangeError(`${ID}: ${what} (${v}) is off the line ${data.min} to ${data.max}`);
};

/** Where the marker and each tick stand: on the line, no stacking. */
export function placesOf(data, box) {
  const s = scaleOf(data, box);
  onLine(data, data.value, 'the value');
  const places = { marker: { x: round(s.toX(data.value)), y: s.base } };
  for (const t of data.ticks ?? []) { onLine(data, t, `the tick ${t}`); places[`tick.${t}`] = { x: round(s.toX(t)), y: s.base }; }
  return places;
}

/** The objects, in order: the group, its members (track, ticks, tick labels, label), then the marker. */
export function objectsOf(data, box, { id = ID, ink = 'a', lineInk = 'ink-3', label = '', labelInk = 'a-ink', size = LABEL_SIZE, free = null } = {}) {
  const s = scaleOf(data, box); const places = placesOf(data, box); const r = data.r ?? 8;
  const ticks = (data.ticks ?? []).map((value) => ({ value, x: places[`tick.${value}`].x }));
  const objects = [
    { id, kind: 'group', x: 0, y: 0 },
    { id: `${id}.track`, kind: 'line', in: id, x: box.x, y: s.base, x2: round(box.x + box.w), y2: s.base, ink: lineInk, width: 3 },
    { id: `${id}.ticks`, kind: 'path', in: id, d: ticks.map((t) => `M${t.x} ${s.base - TICK_LENGTH}L${t.x} ${s.base + TICK_LENGTH}`).join('') || `M${box.x} ${s.base}`, ink: lineInk, width: 1.2 },
    ...ticks.map((t) => ({ id: `${id}.tick.${t.value}`, kind: 'text', in: id, x: t.x, y: round(s.base + r + size + 2), text: String(t.value), anchor: 'middle', size, ink: lineInk })),
  ];
  if (label) objects.push({ id: `${id}.label`, kind: 'text', in: id, x: round(box.x + box.w), y: round(s.base - r - 7), text: label, anchor: 'end', size: size + 2, weight: 700, ink: labelInk });
  const marker = { id: `${id}.marker`, kind: 'dot', x: places.marker.x, y: s.base, r, ink };
  if (free) marker.free = { tracker: free.tracker, axis: 'x', min: data.min, max: data.max, step: free.step ?? 1, from: round(s.toX(data.min)), to: round(s.toX(data.max)), label: free.label ?? label };
  objects.push(marker);
  return objects;
}

/** The marker follows `tracker`; with a template (`'size {v}'`) the label says the tracker's whole value. */
export function derivesOf(data, box, { id = ID, tracker, template = '', digits = 0 } = {}) {
  const s = scaleOf(data, box);
  const derives = [derive(`${id}.marker`, 'put', { props: { x: { op: 'map', args: [{ tracker }, data.min, data.max, round(s.toX(data.min)), round(s.toX(data.max))] } } })];
  if (template) derives.push(derive(`${id}.label`, 'say', { template, values: { v: { value: { op: 'round', args: [{ tracker }, digits] }, digits } } }));
  return derives;
}

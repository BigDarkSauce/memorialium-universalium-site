// Function plots: fixed axes with units, one inked curve per function, marks that ride their curve,
// a reading line at a chosen x, sliders for the named parameters inside their declared ranges, and
// an A/B overlay: hold the present curves as "A" (dashed) and move the parameters to see "B".
// This file describes the plot as a scene (plain data, like graphplate.js); plotdriver.js binds
// the rendered scene to live values. The axes never rescale while a parameter moves: the y range
// is fixed from the same parameter extremes the checker tried, which is what lets two settings be
// compared by eye.

import { solve } from '../core/check/index.js';
import * as rough from './rough.js';
import { ellipsePoly, overlap } from './geom.js';
import { wrap, wrapAll, measure, TYPE, LINE } from './labels.js';
import { castBand, castElements, seriesLinks } from './cast.js';
import { inkPicture, seriesPicture } from './picture.js';

export const PLOT_AREA = Object.freeze({ w: 928, h: 506 });
/** Margins of the plotting area: tick labels on the left and below, curve pictures and names on the right. */
export const PLOT_MARGIN = Object.freeze({ l: 72, r: 186, t: 32, b: 50 });
/**
 * Every curve is a node of the plot and carries a picture at its right-hand end, beside its name
 * (round 6): the object of the scene it is tied to, or its own shape in small. side: the picture's
 * square; gap: between the curve's end and the picture, and between the picture and the name.
 */
export const END_PIC = Object.freeze({ side: 36, gap: 8, name: 6 });
/** The square a mark's point is rung with, the square a finger or pointer takes it by (24 CSS px on a tablet), and the room its note may take. */
export const MARK = Object.freeze({ box: 14, hit: 34, noteW: 200, noteLines: 3 });
const M = PLOT_MARGIN;
const END_LINES = 3;
const TONES = Object.freeze(['a', 'b', 'c', 'd', 'e']);
const num = (v) => String(Number(v.toPrecision(3)));
const blank = (id, type, title, needs) => ({ id, type, needs, title, note: '', box: { x: PLOT_AREA.w / 2, y: PLOT_AREA.h / 2, w: PLOT_AREA.w - M.l - M.r, h: PLOT_AREA.h - M.t - M.b }, wash: [], hatch: [], fill: [], ink: [], text: [], hit: null, tone: null });
/** Whole lines when they fit in `max`; otherwise the last line says that there was more. */
const lines = (text, width, face, max) => { const all = wrapAll(text, width, TYPE, face); return all.length <= max ? all : wrap(text, width, TYPE, face, max); };

/**
 * Round a range outwards to a 1-2-5 step.
 * @param {number} lo
 * @param {number} hi
 * @param {number} [target] about how many steps
 * @returns {{ lo: number, hi: number, step: number, ticks: number[] }}
 */
export function niceScale(lo, hi, target = 5) {
  const span = hi - lo > 1e-12 ? hi - lo : Math.abs(hi) || 1;
  const raw = span / target;
  const mag = 10 ** Math.floor(Math.log10(raw));
  const step = (raw / mag < 1.5 ? 1 : raw / mag < 3 ? 2 : raw / mag < 7 ? 5 : 10) * mag;
  const clean = (v) => (Math.abs(v) < step * 1e-9 ? 0 : Number(v.toPrecision(10))); // no 5.5e-17 where zero is meant
  const from = clean(Math.floor(lo / step + 1e-9) * step);
  const reach = clean(Math.ceil(hi / step - 1e-9) * step);
  const to = reach > from ? reach : clean(from + step);
  return { lo: from, hi: to, step, ticks: Array.from({ length: Math.round((to - from) / step) + 1 }, (_, i) => clean(from + i * step)) };
}

/** The y range over the starting parameters and each parameter's extremes (what the checker samples). */
function yRange(inst) {
  const settings = [{}];
  for (const [name, v] of Object.entries(inst.vars ?? {})) {
    if (v.type === 'enum') (v.values ?? []).forEach((val) => settings.push({ [name]: val }));
    else settings.push({ [name]: v.min }, { [name]: v.max });
  }
  let [lo, hi] = [Infinity, -Infinity];
  for (const set of settings) for (const pts of Object.values(solve(inst, set, 33).series)) for (const [, y] of pts) if (y !== null) { lo = Math.min(lo, y); hi = Math.max(hi, y); }
  if (!Number.isFinite(lo)) return niceScale(0, 1);
  return niceScale(lo > 0 && lo < (hi - lo) * 0.35 ? 0 : lo, hi); // a range that nearly reaches zero is drawn from zero
}

function axesElement(inst, model, seed) {
  const { px, py, ys, plot } = model;
  const axes = blank('axes', 'derived', 'axes', []);
  axes.furniture = true; // what every curve is read against: never dimmed
  const [right, bottom] = [plot.l + plot.w, plot.t + plot.h];
  const xt = niceScale(inst.x.min, inst.x.max, 6).ticks.filter((t) => t >= inst.x.min - 1e-9 && t <= inst.x.max + 1e-9);
  const grid = [...xt.slice(1).map((t) => `M${rough.r1(px(t))} ${plot.t}V${bottom}`), ...ys.ticks.slice(1).map((t) => `M${plot.l} ${rough.r1(py(t))}H${right}`)].join('');
  const ticks = [...xt.map((t) => `M${rough.r1(px(t))} ${bottom}v6`), ...ys.ticks.map((t) => `M${plot.l} ${rough.r1(py(t))}h-6`)].join('');
  axes.ink.push({ d: grid, cls: 'grid', dash: null });
  rough.line(seed('x-axis'), [plot.l - 8, bottom], [right + 10, bottom], { over: 0, rough: 0.8 }).forEach((d) => axes.ink.push({ d, cls: '', dash: null }));
  rough.line(seed('y-axis'), [plot.l, bottom + 8], [plot.l, plot.t - 10], { over: 0, rough: 0.8 }).forEach((d) => axes.ink.push({ d, cls: '', dash: null }));
  axes.ink.push({ d: ticks, cls: 'hair', dash: null });
  xt.forEach((t) => axes.text.push({ x: px(t), y: bottom + 21, lines: [num(t)], cls: 'tick', size: TYPE, anchor: 'middle' }));
  ys.ticks.forEach((t) => axes.text.push({ x: plot.l - 10, y: py(t) + 4.2, lines: [num(t)], cls: 'tick', size: TYPE, anchor: 'end' }));
  axes.text.push({ x: right, y: bottom + 41, lines: [inst.x.unit ? `${inst.x.var}, ${inst.x.unit}` : inst.x.var], cls: 'axis', size: TYPE + 0.5, anchor: 'end' });
  return axes;
}

/** Where the picture at a curve's end is drawn, its centre at height `y` (plotdriver.js moves it with the curve's end). */
export const endPictureBox = (model, y = 0) => ({ x: model.plot.l + model.plot.w + END_PIC.gap + END_PIC.side / 2, y, w: END_PIC.side, h: END_PIC.side });

function curveElement(inst, model, f, i, opts) {
  const { px, py, ys, plot } = model;
  const el = blank(f.id, 'fn', f.label, undefined);
  el.tone = TONES[i % TONES.length];
  el.ink.push({ d: '', cls: 'curve', tone: el.tone, dash: null }, { d: '', cls: 'curve hair', tone: el.tone, dash: null });
  // the curve's name at its right-hand end, beside its picture, wrapped into the margin kept for it
  const nameAt = plot.l + plot.w + END_PIC.gap + END_PIC.side + END_PIC.name;
  el.text.push({ x: nameAt, y: 0, lines: lines(f.label, PLOT_AREA.w - 6 - nameAt, 'sans', END_LINES), cls: 'curve-end', size: TYPE, anchor: 'start', tone: el.tone, key: 'end', lh: TYPE * LINE });
  el.hit = { d: 'M0 0' };
  // where marks on this curve are drawn: along the curve at the starting parameters
  const start = solve(inst, {}, 25).series[f.id].filter(([, y]) => y !== null && y >= ys.lo && y <= ys.hi).map(([x, y]) => [px(x), py(y)]);
  el.path = start.length >= 2 ? start : [[plot.l, plot.t + plot.h / 2], [plot.l + plot.w, plot.t + plot.h / 2]];
  // its picture: drawn about height 0 and carried to the curve's end by the driver (a transform on the
  // picture's own paths, and data-pic-box), so the lift finds it where the reader sees it
  const actor = opts.actor ?? null;
  const shape = start.map(([x, y]) => [12 + ((x - plot.l) / plot.w) * 76, 14 + ((y - plot.t) / plot.h) * 70].map((v) => Math.round(v * 10) / 10));
  const at = endPictureBox(model, 0);
  const pic = inkPicture(`${opts.seed}/end/${f.id}`, seriesPicture(actor, shape, el.tone, f.label ?? f.id, inst.title ?? ''), at, opts.angles, el.tone);
  el.wash.push(...pic.wash.map((w) => ({ ...w, pic: true })));
  el.hatch.push(...pic.hatch);
  el.fill.push(...pic.fill.map((x) => ({ ...x, pic: true })));
  el.ink.push(...pic.ink.map((k) => ({ ...k, pic: true })));
  // a picture that stands for no object of the scene is not handed to the lift (svg.js reads `lift`)
  el.picture = { ...pic.drawn, box: at, tone: el.tone, actor: actor?.id ?? null, lift: Boolean(actor) };
  return el;
}

/**
 * Where a mark sits under given parameter values: on its curve at its x, or on the top of the
 * plot when it names no curve (it is then an upright rule).
 * @param {object} inst
 * @param {{ px: Function, py: Function, plot: object }} model
 * @param {{ x: number, fn?: string }} mk
 * @param {Record<string, unknown>} [values]
 * @returns {{ sx: number, sy: number|null }} sy is null when the curve has no value there
 */
export function markPoint(inst, model, mk, values = {}) {
  const y = mk.fn ? solve(inst, { ...values, [inst.x.var]: mk.x }, 2).values[mk.fn] : null;
  return { sx: model.px(mk.x), sy: y === null || y === undefined ? null : model.py(y) };
}

/** The box and the ring outline of a mark at a point: what a step's mark is drawn around. */
export function markBox(model, at) {
  const y = at.sy ?? model.plot.t + MARK.box / 2;
  return { box: { x: at.sx, y, w: MARK.box, h: MARK.box }, outline: ellipsePoly(at.sx, y, MARK.box / 2, MARK.box / 2, 10) };
}

const CURVE_CLEAR = 3; // a note keeps this far from a curve's stroke, plate units
const CURVE_PROBES = 9; // points along a note's width at which each curve is asked where it runs

/**
 * Whether a curve on stage runs through a box of the plot (a note, a label) under given values.
 * @param {object} inst
 * @param {{ px: Function, py: Function, plot: object }} model
 * @param {{ x: number, y: number, w: number, h: number }} box centre-based, plate units
 * @param {Record<string, unknown>} [values]
 * @param {(id: string) => boolean} [onStage]
 * @returns {boolean}
 */
export function curveCrosses(inst, model, box, values = {}, onStage = () => true) {
  const { plot } = model;
  const fns = (inst.fns ?? []).filter((f) => onStage(f.id));
  if (fns.length === 0) return false;
  const [top, bottom] = [box.y - box.h / 2 - CURVE_CLEAR, box.y + box.h / 2 + CURVE_CLEAR];
  const span = inst.x.max - inst.x.min;
  let before = new Map();
  for (let k = 0; k < CURVE_PROBES; k += 1) {
    const sx = Math.max(plot.l, Math.min(plot.l + plot.w, box.x - box.w / 2 + (box.w * k) / (CURVE_PROBES - 1)));
    const solved = solve(inst, { ...values, [inst.x.var]: inst.x.min + ((sx - plot.l) / plot.w) * span }, 2).values;
    const now = new Map();
    for (const f of fns) {
      const v = solved[f.id];
      if (v === null || v === undefined) continue;
      const sy = model.py(v);
      if (sy >= top && sy <= bottom) return true;
      // between two probes a steep curve may pass from over the box to under it
      const was = before.get(f.id);
      if (was !== undefined && (was < top) !== (sy < top)) return true;
      now.set(f.id, sy);
    }
    before = now;
  }
  return false;
}

/**
 * Where every mark's note goes under given values: beside its point, on the side with more room,
 * at the first height where it lies inside the plot and on no note already set. Notes on stage
 * are seated first, so a hidden note never takes their place.
 * @param {object} inst
 * @param {object} model from buildPlot
 * @param {Map<string, object>} elements scene elements by id
 * @param {Record<string, unknown>} values
 * @param {(id: string) => boolean} [onStage]
 * @returns {Map<string, { at: { sx: number, sy: number|null }, tx: number, ty: number, side: 1|-1, box: { x: number, y: number, w: number, h: number } }>}
 *   tx, ty: start of the first line; box: what the note covers
 */
export function seatNotes(inst, model, elements, values, onStage = () => true) {
  const { plot } = model;
  const lh = TYPE * LINE;
  const out = new Map();
  const taken = [];
  for (const mk of [...(inst.marks ?? [])].sort((a, b) => Number(onStage(b.id)) - Number(onStage(a.id)))) {
    const note = elements.get(mk.id).text[0];
    const at = markPoint(inst, model, mk, values);
    const w = Math.max(1, ...note.lines.map((line) => measure(line, TYPE, 'serif')));
    const h = (note.lines.length - 1) * lh + TYPE;
    const side = at.sx + 22 + w < plot.l + plot.w - 4 ? 1 : -1;
    const tx = at.sx + 22 * side;
    const base = at.sy ?? plot.t + 12;
    const seats = [22, -30, 48, -58, 76, -86, 104, -114].map((rise) => {
      const ty = Math.max(plot.t + TYPE, Math.min(plot.t + plot.h - 6 - (note.lines.length - 1) * lh, base - rise));
      return { at, tx, ty, side, box: { x: tx + (side * w) / 2, y: ty - TYPE * 0.8 + h / 2, w: w + 6, h: h + 4 } };
    });
    // a curve is ink too: a note keeps off every curve on stage (its own included), not only off the other notes
    const free = (s) => taken.every((other) => overlap(s.box, other, 2) === 0);
    const seat = (onStage(mk.id) ? seats.find((s) => free(s) && !curveCrosses(inst, model, s.box, values, onStage)) ?? seats.find(free) : null) ?? seats[0];
    if (onStage(mk.id)) taken.push(seat.box);
    out.set(mk.id, seat);
  }
  return out;
}

const READ_GAP = 17; // a reading stands this far from its dot: clear of the ring a step may draw round the point

/**
 * Where the value of each curve is written beside the reading line: kept a line apart from the
 * lowest upwards; on the left of the line (notes and rings stand on the right of a point) unless
 * the line is at the left edge, and on the other side where a note already stands on this one.
 * @param {object} inst
 * @param {object} model from buildPlot
 * @param {{ x: number, values: Record<string, number|null> }} solved from solve() at the line's x
 * @param {(id: string) => boolean} onStage
 * @param {{ x: number, y: number, w: number, h: number }[]} notes boxes of the notes on stage
 * @returns {{ i: number, text: string, x: number, y: number, side: 1|-1, box: { x: number, y: number, w: number, h: number } }[]}
 *   i: index of the curve; (x, y): where the number starts or ends; box: what it covers
 */
export function seatReadings(inst, model, solved, onStage, notes) {
  const { plot } = model;
  const lh = TYPE * LINE;
  const sx = model.px(solved.x);
  const on = inst.fns.map((f, i) => ({ f, i, v: solved.values[f.id] })).filter(({ f, v }) => onStage(f.id) && v !== null && v !== undefined);
  const out = [];
  let floor = plot.t + plot.h - 4;
  for (const { i, v } of [...on].sort((a, b) => model.py(b.v) - model.py(a.v))) {
    const y = Math.min(model.py(v) + 4, floor);
    floor = y - lh;
    const w = measure(num(v), TYPE, 'mono');
    const boxAt = (side) => ({ x: sx + side * (READ_GAP + w / 2), y: y - TYPE * 0.3, w, h: TYPE });
    const hit = (side) => notes.reduce((sum, note) => sum + overlap(boxAt(side), note, 2), 0) + (side < 0 && sx - READ_GAP - w < plot.l ? 1e6 : 0) + (side > 0 && sx + READ_GAP + w > plot.l + plot.w ? 1e6 : 0);
    const side = hit(-1) <= hit(1) ? -1 : 1;
    out.push({ i, text: num(v), x: sx + side * READ_GAP, y, side, box: boxAt(side) });
  }
  return out;
}

function markElement(inst, model, mk) {
  const el = blank(mk.id, 'mark', mk.label ?? mk.id, undefined);
  // a mark is a point: its box is the point's, not the plot's, so a ring drawn on it rings the point
  Object.assign(el, markBox(model, markPoint(inst, model, mk)));
  el.ink.push({ d: '', cls: 'hair', dash: null });
  el.fill.push({ d: '', tone: 'ink' });
  el.text.push({ x: 0, y: 0, lines: lines(mk.label ?? '', MARK.noteW, 'serif', MARK.noteLines), cls: 'mark-note', size: TYPE, anchor: 'start', key: 'note', lh: TYPE * LINE });
  el.hit = { box: { x: 0, y: 0, w: MARK.hit, h: MARK.hit } };
  return el;
}

/** The two overlays every plot has: the held "A" curves and the reading line. Empty until used. */
function overlayElements(inst) {
  const compare = blank('compare', 'derived', 'held curves', []);
  compare.furniture = true;
  inst.fns.forEach(() => compare.ink.push({ d: '', cls: 'ghost', dash: '5 4' }));
  const cursor = blank('cursor', 'derived', 'reading line', []);
  cursor.furniture = true;
  cursor.ink.push({ d: '', cls: 'hair', dash: '2 3' });
  cursor.fill.push({ d: '', tone: 'accent' });
  // where the line stands, written over it; each curve's value is written beside its own dot
  cursor.text.push({ x: 0, y: M.t - 12, lines: [''], cls: 'value read', size: TYPE, anchor: 'middle', key: 'reading' });
  inst.fns.forEach((f, i) => cursor.text.push({ x: 0, y: 0, lines: [''], cls: 'value read', size: TYPE, anchor: 'start', key: `at-${i}`, tone: TONES[i % TONES.length] }));
  return [compare, cursor];
}

/**
 * Describe a plot as a scene (same element shape as graphplate.js).
 * @param {object} inst a valid plot instrument
 * @param {object} report its checker report (the numbers come from solve)
 * @param {{ seed: string, scene?: object|null, angles?: Record<string, number> }} opts seed: "lessonId/instrumentId"; scene: the lesson's scene, whose objects get a strip of pictures
 * @returns {{ kind: 'plot', area: { w: number, h: number }, elements: object[], derived: { id: string, needs: string[] }[], runOrder: string[],
 *   vars: { name: string, unit: string }[], model: { px: (x: number) => number, py: (y: number) => number, ys: object, plot: { l: number, t: number, w: number, h: number } } }}
 * @throws {RangeError} when the instrument is not a plot or cannot be drawn
 */
export function buildPlot(inst, report, opts) {
  if (inst?.kind !== 'plot') throw new RangeError('buildPlot: not a plot instrument');
  if (typeof opts?.seed !== 'string' || opts.seed === '') throw new TypeError('buildPlot: opts.seed must be the identity string "lessonId/instrumentId"');
  const ys = yRange(inst);
  // the scene's objects have their pictures in a strip under the x axis (cast.js): a chart has no nodes to rise from
  const band = castBand(opts.scene ?? null, inst, PLOT_AREA.w);
  const plot = { l: M.l, t: M.t, w: PLOT_AREA.w - M.l - M.r, h: PLOT_AREA.h - M.t - M.b - band.h };
  const model = {
    ys, plot,
    px: (x) => plot.l + ((x - inst.x.min) / (inst.x.max - inst.x.min)) * plot.w,
    py: (y) => plot.t + (1 - (y - ys.lo) / (ys.hi - ys.lo)) * plot.h,
  };
  const axes = axesElement(inst, model, (id) => `${opts.seed}/${id}`);
  const overlays = overlayElements(inst);
  const angles = { a: 45, b: 135, c: 0, d: 90, e: 68, accent: 22, ink: 112, ...opts.angles };
  const cast = castElements(band, PLOT_AREA, opts.seed, angles);
  const tied = new Map(seriesLinks(inst, opts.scene ?? null).map((n) => [n.id, n.actor]));
  const actorOf = (id) => (Array.isArray(opts.scene?.actors) ? opts.scene.actors.find((a) => a?.id === tied.get(id)) ?? null : null);
  const curves = inst.fns.map((f, i) => curveElement(inst, model, f, i, { seed: opts.seed, angles, actor: actorOf(f.id) }));
  const elements = [axes, ...curves, ...(inst.marks ?? []).map((mk) => markElement(inst, model, mk)), ...overlays, ...cast];
  const byId = new Map(elements.map((el) => [el.id, el]));
  return {
    kind: 'plot', area: PLOT_AREA, elements,
    derived: [axes, ...overlays, ...cast].map((d) => ({ id: d.id, needs: [] })), runOrder: [],
    vars: Object.entries(inst.vars ?? {}).map(([name, v]) => ({ name, unit: v?.unit ?? '' })),
    model,
    // where the notes of the marks lie under given values (the driver draws them there; a tag keeps off them)
    notes: (values, onStage) => seatNotes(inst, model, byId, values, onStage),
    // what the readings beside the reading line cover under given values (a tag keeps off them too)
    readings: (values, onStage = () => true) => {
      if (typeof values?.[inst.x.var] !== 'number') return [];
      const seats = [...seatNotes(inst, model, byId, values, onStage)].filter(([id]) => onStage(id)).map(([, seat]) => seat.box);
      return seatReadings(inst, model, solve(inst, values, 2), onStage, seats).map((r) => r.box);
    },
  };
}

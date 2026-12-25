// Binds a rendered plot (scene from plot.js) to live values: the curves, the marks that ride them,
// the reading line at a chosen x, the parameter sliders, and the A/B hold. Every number comes from
// solve() in js/core/check, so what is drawn is the model the checker sampled.

import { solve } from '../core/check/index.js';
import { stream } from '../core/util/rng.js';
import * as rough from './rough.js';
import { svg } from './svg.js';
import { measure, TYPE, LINE } from './labels.js';
import { createSlider } from './slider.js';
import { CELLS, FIG, sliderRow } from './plate.js';
import { markPoint, markBox, seatReadings, MARK, END_PIC, endPictureBox } from './plot.js';

const SAMPLES = 97;
const LH = TYPE * LINE;
const HOLD_W = 92; // the "hold as A" button, top right of the figure
const HOLD_PAD = 33; // the height it is taken by
const UNIT_W = 48; // a unit no wider than this follows its number on the slider's own line
const num = (v) => String(Number(v.toPrecision(3)));

/** Low-frequency wobble for a curve pass: the pen's hand, fixed per sample so it never flickers. */
function wobbleOf(id, pass) {
  const rnd = stream(`${id}#${pass}`).next;
  const raw = Array.from({ length: SAMPLES + 8 }, () => (rnd() * 2 - 1) * (pass === 0 ? 0.7 : 1.1));
  return Array.from({ length: SAMPLES }, (_, i) => (raw[i] + raw[i + 2] + raw[i + 4] + raw[i + 6] + raw[i + 8]) / 5 + (pass === 0 ? 0 : 0.5));
}

/** Screen points of a sampled curve; null where the function has no value or leaves the frame. */
function curvePoints(pts, model) {
  const { plot } = model;
  return pts.map(([x, y]) => {
    const sy = y === null ? null : model.py(y);
    return sy === null || sy < plot.t - 8 || sy > plot.t + plot.h + 8 ? null : [model.px(x), sy];
  });
}

/** Path of a sampled curve; the pen lifts where the function has no value or leaves the frame. */
function curvePath(pts, model, wobble) {
  let d = '';
  let pen = false;
  curvePoints(pts, model).forEach((p, i) => {
    if (p === null) { pen = false; return; }
    d += `${pen ? 'L' : 'M'}${rough.r1(p[0])} ${rough.r1(p[1] + (wobble ? wobble[i % wobble.length] : 0))}`;
    pen = true;
  });
  return d;
}

const keyed = (parts, id, key) => parts.get(id).label?.querySelector(`[data-key="${key}"]`) ?? null;

/** A mark: a dot on its curve with a note (seated by plot.seatNotes) and a short leader, or an upright rule when it names no curve. */
function drawMark(model, parts, mk, seat) {
  const part = parts.get(mk.id);
  const { plot } = model;
  const { tx, ty, side, at: { sx, sy } } = seat;
  part.strokes[0].setAttribute('d', sy === null ? `M${rough.r1(sx)} ${plot.t}V${plot.t + plot.h}` : `M${rough.r1(sx + 4 * side)} ${rough.r1(sy + (ty < sy ? -4 : 4))}L${rough.r1(tx - 3 * side)} ${rough.r1(ty - 3)}`);
  part.body.firstChild.setAttribute('d', sy === null ? '' : rough.disc(sx, sy, 3.2));
  const note = keyed(parts, mk.id, 'note');
  if (note) {
    for (const node of [note, ...note.children]) node.setAttribute('x', rough.r1(tx));
    note.setAttribute('y', rough.r1(ty));
    note.setAttribute('text-anchor', side > 0 ? 'start' : 'end');
  }
  part.hit.setAttribute('x', rough.r1(sx - MARK.hit / 2));
  part.hit.setAttribute('y', rough.r1((sy ?? plot.t + MARK.hit / 2) - MARK.hit / 2));
}

/**
 * The reading line: an upright rule at x with the place written over it, and on every curve that
 * is on stage a dot with that curve's value beside it. Nothing is written for a curve the view
 * has not revealed, and no text is longer than a number, so the reading always fits the plot.
 */
function drawCursor(inst, model, parts, values, solved, shown, notes) {
  const part = parts.get('cursor');
  const { plot } = model;
  const reading = keyed(parts, 'cursor', 'reading');
  const tags = inst.fns.map((_, i) => keyed(parts, 'cursor', `at-${i}`));
  if (typeof values[inst.x.var] !== 'number') {
    part.strokes[0].setAttribute('d', '');
    part.body.firstChild.setAttribute('d', '');
    for (const node of [reading, ...tags]) node.textContent = '';
    return;
  }
  const sx = model.px(solved.x);
  const on = inst.fns.map((f, i) => ({ f, i, v: solved.values[f.id] })).filter(({ f, v }) => shown(f.id) && v !== null && v !== undefined);
  part.strokes[0].setAttribute('d', `M${rough.r1(sx)} ${plot.t}V${plot.t + plot.h}`);
  part.body.firstChild.setAttribute('d', on.map(({ v }) => rough.disc(sx, model.py(v), 3)).join(''));
  const at = `${inst.x.var} = ${num(solved.x)}${inst.x.unit ? ` ${inst.x.unit}` : ''}`;
  const half = measure(at, TYPE, 'mono') / 2;
  reading.textContent = at;
  reading.setAttribute('x', rough.r1(Math.max(plot.l + half, Math.min(plot.l + plot.w - half, sx))));
  // values beside their dots, seated by plot.js (the same seats a step's tag keeps off)
  tags.forEach((node) => { node.textContent = ''; });
  for (const r of seatReadings(inst, model, solved, shown, notes)) {
    tags[r.i].textContent = r.text;
    tags[r.i].setAttribute('x', rough.r1(r.x));
    tags[r.i].setAttribute('y', rough.r1(r.y));
    tags[r.i].setAttribute('text-anchor', r.side < 0 ? 'end' : 'start');
  }
}

/** The first baseline of a block of `rows` lines whose middle is at height c. */
const baselineOf = (c, rows) => c - ((rows - 1) * LH - 0.54 * TYPE) / 2;
/** Clear space under the "hold as A" button over the margin: no curve's name or picture goes higher. */
const END_TOP = 34;

/** Carry a curve's end picture to height c: its paths are moved, and the lift is told where it now is. */
function placeEndPicture(model, part, c) {
  const t = `translate(0 ${rough.r1(c)})`;
  for (const node of [...part.ink.querySelectorAll('[data-of="pic"]'), ...(part.body?.querySelectorAll('[data-of="pic"]') ?? [])]) if (node.getAttribute('transform') !== t) node.setAttribute('transform', t);
  if (part.ink.dataset.picBox) { const b = endPictureBox(model, c); part.ink.dataset.picBox = [b.x, b.y, b.w, b.h].map((v) => rough.r1(v)).join(' '); }
}

/** Curves, their hit paths, the held "A" curves, and the names and pictures at the right-hand ends. */
function drawCurves(inst, model, parts, wobbles, solved, ghost) {
  const { plot } = model;
  const ends = [];
  inst.fns.forEach((f, i) => {
    const part = parts.get(f.id);
    const pts = solved.series[f.id];
    // the curve's own strokes; the picture at its end keeps its drawing
    part.strokes.filter((path) => path.dataset.of !== 'pic').forEach((path, k) => path.setAttribute('d', curvePath(pts, model, wobbles.get(f.id)[k])));
    part.hit.setAttribute('d', curvePath(pts.filter((_, n) => n % 4 === 0), model, null) || 'M0 0');
    const last = [...pts].reverse().find(([, y]) => y !== null && model.py(y) >= plot.t && model.py(y) <= plot.t + plot.h);
    const rows = part.el.text[0].lines.length;
    // a name and its picture stand as one block, centred on the height where the curve ends
    const c = last ? model.py(last[1]) : plot.t + 12 + i * (END_PIC.side + 4);
    ends.push({ part, node: keyed(parts, f.id, 'end'), rows, on: part.label?.style.display !== 'none', c, half: Math.max(END_PIC.side / 2, ((rows - 1) * LH + 1.1 * TYPE) / 2) });
    parts.get('compare').strokes[i].setAttribute('d', ghost ? curvePath(ghost.series[f.id], model, null) : '');
  });
  // the ends keep clear of the axis, of the button over the margin and of one another, whole blocks at a time
  let floor = plot.t + plot.h - 2;
  for (const e of [...ends].sort((a, b) => Number(b.on) - Number(a.on) || b.c - a.c)) {
    e.c = Math.max(END_TOP + e.half, Math.min(e.c, floor - e.half));
    if (e.on) floor = e.c - e.half - 3;
    e.node?.setAttribute('y', rough.r1(baselineOf(e.c, e.rows)));
    placeEndPicture(model, e.part, e.c);
  }
}

/**
 * Where a plot's parameter sliders stand in the register cell. A unit too long to follow its
 * number ("% of the healthy") gets the line under its slider when there are few enough sliders
 * for that; with more, the number stands alone and the unit is in the slider's name for
 * assistive technology and in the card.
 * @param {object} inst a plot instrument
 * @returns {{ names: string[], tall: boolean, y: (i: number) => number, bottom: number }} bottom: lowest baseline used, 0 with no sliders
 */
export function sliderRows(inst) {
  const names = Object.keys(inst.vars ?? {}).filter((n) => inst.vars[n].type !== 'enum');
  const long = names.some((n) => measure(` ${inst.vars[n].unit ?? ''}`, TYPE, 'mono') > UNIT_W);
  const tall = long && names.length <= 2;
  const y = (i) => sliderRow(i, names.length, tall);
  return { names, tall, y, bottom: names.length === 0 ? 0 : y(names.length - 1) + (tall ? LH : 0) };
}

function makeSliders(inst, plate, hooks) {
  const { names, tall, y } = sliderRows(inst);
  return new Map(names.map((name, i) => {
    const v = inst.vars[name];
    const s = createSlider({
      seed: `${hooks.seed}/slider/${name}`, x: CELLS.register.x + 8, y: y(i), w: CELLS.register.w - 16,
      name, unit: v.unit, unitAt: measure(` ${v.unit ?? ''}`, TYPE, 'mono') <= UNIT_W ? 'after' : tall ? 'below' : 'none',
      min: v.min, max: v.max, step: v.type === 'int' ? 1 : (v.max - v.min) / 100, value: v.init,
      onInput: (value) => hooks.onValue(name, value),
    });
    plate.layers.over.append(s.node);
    return [name, s];
  }));
}

/**
 * @param {object} inst a plot instrument
 * @param {object} scene from buildPlot
 * @param {object} plate from createPlate
 * @param {Map<string, import('./svg.js').Part>} parts
 * @param {{ seed: string, onValue: (name: string, value: number) => void, onCompare: (held: object|null) => void }} hooks
 *   onCompare is asked to hold (an object of values) or to release (null); the owner answers by calling hold()
 * @returns {{ show: (values: Record<string, unknown>) => void, stage: (shown: Set<string>) => void,
 *   place: (id: string, values: Record<string, unknown>) => object|null, hold: (values: object|null) => void, held: () => object|null, destroy: () => void }}
 *   stage: which elements the view has on stage (readings and notes are made only for those);
 *   place: the scene element `id` as it lies under `values` (a mark rides its curve), or null
 */
export function plotDriver(inst, scene, plate, parts, hooks) {
  const { model } = scene;
  const wobbles = new Map(inst.fns.map((f) => [f.id, [wobbleOf(`${hooks.seed}/${f.id}`, 0), wobbleOf(`${hooks.seed}/${f.id}`, 1)]]));
  const sliders = makeSliders(inst, plate, hooks);
  const marks = new Map((inst.marks ?? []).map((mk) => [mk.id, mk]));
  let held = null;
  let last = {};
  let staged = null;
  const shown = (id) => staged === null || staged.has(id);
  const label = svg('text', { class: 'mu-pl-t button', x: -HOLD_W / 2 + 4, y: 0, 'font-size': TYPE, 'text-anchor': 'middle' }, ['hold as A']);
  // the drawn button is small; the square it is taken by is a finger's (24 CSS px on a tablet)
  const pad = svg('rect', { class: 'mu-pl-pad', x: -HOLD_W, y: -20, width: HOLD_W + 8, height: HOLD_PAD });
  const button = svg('g', { class: 'mu-pl-button', role: 'button', tabindex: 0, 'aria-pressed': 'false', 'aria-label': 'Hold the present curves as A, to compare', transform: `translate(${FIG.x + scene.area.w - 8} ${FIG.y + 20})` }, [pad, svg('rect', { class: 'mu-pl-track', x: -HOLD_W + 4, y: -14, width: HOLD_W, height: 21 }), label]);
  const toggle = () => hooks.onCompare(held ? null : { ...last });
  const onKey = (ev) => { if (ev.key === 'Enter' || ev.key === ' ') { toggle(); ev.preventDefault(); } };
  button.addEventListener('click', toggle);
  button.addEventListener('keydown', onKey);
  plate.layers.over.append(button);

  const show = (values) => {
    last = { ...values };
    const solved = solve(inst, values, SAMPLES);
    drawCurves(inst, model, parts, wobbles, solved, held ? solve(inst, held, SAMPLES) : null);
    const seats = scene.notes(values, shown);
    for (const mk of inst.marks ?? []) drawMark(model, parts, mk, seats.get(mk.id));
    drawCursor(inst, model, parts, values, solved, shown, [...seats].filter(([id]) => shown(id)).map(([, seat]) => seat.box));
    for (const [name, s] of sliders) if (typeof values[name] === 'number') s.set(values[name]);
  };

  return {
    show,
    stage(ids) { staged = new Set(ids); },
    place(id, values) {
      const el = parts.get(id)?.el;
      if (!el) return null;
      if (marks.has(id)) return { ...el, ...markBox(model, markPoint(inst, model, marks.get(id), values)) };
      if (el.type !== 'fn') return null;
      const path = curvePoints(solve(inst, values, 25).series[id], model).filter(Boolean);
      return path.length >= 2 ? { ...el, path } : el;
    },
    hold(values) {
      const { [inst.x.var]: _x, ...params } = values ?? {};
      held = values ? params : null;
      button.setAttribute('aria-pressed', held ? 'true' : 'false');
      label.textContent = held ? 'release A' : 'hold as A';
      show(last);
    },
    held: () => (held ? { ...held } : null),
    destroy() {
      button.removeEventListener('click', toggle);
      button.removeEventListener('keydown', onKey);
      for (const s of sliders.values()) s.destroy();
    },
  };
}

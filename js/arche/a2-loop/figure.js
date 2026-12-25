/**
 * Pattern A2, drawing: pictures and the moves between them, as mu-fig/1 descriptions (js/core/fig), drawn by the
 * feedback-loop figure type (js/figure/feedback-loop). Pure. The same contract as A3's and A11's figure.js:
 *
 *   figureKey(state, { compact })               -> string
 *   pictureOf(state, { compact, thumb })        -> { fig, trackers, formulas, look? }
 *   transition(prev | null, state, { compact }) -> { fig, trackers, formulas }
 *   trackersOf(state)  freeOf(state)  marksOf(state, id) -> the marks that stand for a variable or a loop
 *   figureFaults(lesson) -> can every node be drawn, on every sheet, in both languages
 *
 * Both sheets draw the same 3 by 3 diagram (every box in its own cell from the first node, pencil until shown),
 * so nothing moves; the run's graph is added under it once a node shows the run. A stamp is the wide picture
 * without its words. A node that lets the learner drag the bottleneck carries a slider under the graph.
 */
import { validateFig, fade, draw, become } from '../../core/fig/index.js';
import { FIG_INKS } from '../../figure/_core/inks.js';
import { objectsOf, sizeOf, linkPoints } from '../../figure/feedback-loop/model.js';
import { runAnims } from '../../figure/_core/connect-motion.js';
import { hasPictures, pictureFor, directionsOf } from './figure-pictures.js';
import { objectsOf as lineObjects, derivesOf as lineDerives } from '../../figure/number-line/model.js';
import { compile, stateFor } from './state.js';
import { cropToDrawn, textOutside, withPlate, WIDE_ASPECT } from '../_shared/crop.js';

/**
 * The wide sheet follows what is drawn (unnamed boxes leave no slot). Text keeps its role's screen size whatever
 * the crop (js/core/fig/roles.js), so the crop is tight; its shape stays near the stage's, never a sliver.
 */
const fitted = (fig, compact) => (compact ? withPlate(cropToDrawn(fig, { margin: 10, only: 'x', width: PHONE_MAX_W })) : cropToDrawn(fig, { margin: 16, aspect: WIDE_ASPECT }));

const FORMAT = 'mu-fig/1';
const TEXT = Object.freeze({ wide: 13, compact: 12 });
const MARGIN = 14;
const PHONE_MAX_W = 376;
const STATIC = new Set(['id', 'kind', 'shown', 'free']);
const T = Object.freeze({ out: 0.3, move: 0.6, in: 0.45 });
/** The marker is a finger's size on the phone's sheet (drawn near 1:1 there): 44 across; 24 on the wide sheet. */
const SLIDER = Object.freeze({ id: 'cap', tracker: 'cap', side: 60, r: { wide: 12, compact: 22 } });

export const trackersOf = (state) => (state?.free ? { [SLIDER.tracker]: state.free.value } : {});
export function freeOf(state) {
  const f = state?.free;
  return f ? { markId: `${SLIDER.id}.marker`, param: f.param, min: f.min, max: f.max, step: f.step } : null;
}

/**
 * The wide sheet is spread to at least 600 by 300 units: the room fits a sheet to its stage, and a small sheet
 * would draw its words past 22 px. The phone's sheet stays at its natural size (the phone is narrow already).
 */
const WIDE_MIN = Object.freeze({ w: 760, h: 300 });
/** A node with a slider adds a band under the sheet; the wide sheet widens with it, so it keeps the stage's shape. */
const WIDE_MIN_FREE = Object.freeze({ w: 840, h: 300 });
/** Each box carries its instrument at the direction the shown run computes (figure-pictures.js); a run's links keep trails. */
function dataOf(state, compact = false) {
  const picSlot = hasPictures(state.lesson);
  const { dirs, ran } = directionsOf(state.lesson, state);
  const vars = picSlot ? state.vars.map((v) => ({ ...v, picture: pictureFor(state.lesson, { ...v, dir: dirs[v.id] }) })) : state.vars;
  const links = state.links.map((l) => (ran.has(l.id) ? { ...l, ran: true } : l));
  return { vars, links, loops: state.loops, graph: state.graph, picSlot: picSlot && (compact ? 'top' : 'side'), ...(compact ? {} : { min: state.free ? WIDE_MIN_FREE : WIDE_MIN }) };
}

export function figureKey(state, { compact = false } = {}) {
  return JSON.stringify([compact, state.node, state.lang, state.hidden, state.focus, state.links.map((l) => [l.id, l.onPath === true]), state.loops.map((l) => l.id),
    state.graph ? [state.graph.series.length, state.graph.capacity] : null, state.free ? [state.free.value, state.free.tried] : null]);
}

const figOf = (sheet, id, objects, anims, extra = {}) => ({
  format: FORMAT, id, size: { ...sheet.size }, trackers: extra.trackers ?? {}, data: { tables: {} }, objects, derives: extra.derives ?? [], beats: [{ id: 'move', anims, hold: anims.length ? 0.1 : 0 }],
});

function sheetOf(state, compact) {
  const size = compact ? TEXT.compact : TEXT.wide;
  const need = sizeOf(dataOf(state, compact), { size });
  const w = need.w + 2 * MARGIN;
  if (compact && w > PHONE_MAX_W) throw new RangeError(`A2: the phone's diagram needs ${need.w} units; the phone has ${PHONE_MAX_W - 2 * MARGIN}`);
  return { size: { w, h: need.h + 2 * MARGIN }, box: { x: MARGIN, y: MARGIN, w: need.w, h: need.h }, text: size };
}

/** The slider's line, ticks and marker in a band added under the sheet; its marker follows the tracker while dragged. */
function sliderOf(state, sheet, size, compact) {
  const f = state.free;
  const r = compact ? SLIDER.r.compact : SLIDER.r.wide;
  const box = { x: SLIDER.side, y: sheet.size.h + 4, w: sheet.size.w - 2 * SLIDER.side, h: r + size + 10 };
  const band = 4 + box.h + r + size + 8;
  const data = { min: f.min, max: f.max, ticks: [...new Set([f.min, f.base, f.max])], value: f.value, r };
  const objects = lineObjects(data, box, { id: SLIDER.id, ink: 'accent', label: `${f.label} ${f.value}`, labelInk: 'ink', size, free: { tracker: SLIDER.tracker, step: f.step, label: f.label } });
  const derives = lineDerives(data, box, { id: SLIDER.id, tracker: SLIDER.tracker, template: `${f.label} {v}` });
  return { objects, derives, size: { w: sheet.size.w, h: sheet.size.h + band } };
}

function objectsFor(state, { compact = false, thumb = false } = {}) {
  const sheet = sheetOf(state, compact);
  const objects = objectsOf(dataOf(state, compact), sheet.box, { size: sheet.text });
  if (state.free && !thumb) {
    const s = sliderOf(state, sheet, sheet.text, compact);
    return { sheet: { ...sheet, size: s.size }, objects: [...objects, ...s.objects], derives: s.derives };
  }
  return { sheet, objects: thumb ? objects.filter((o) => o.kind !== 'text') : objects, derives: [] };
}

/** The part of the phone's sheet a node adds: the graph when it shows the run, else the diagram. */
function lookOf(state, sheet, objects) {
  const graphFirst = Boolean(state.graph) && (state.act === 'window' || state.free || state.focus.length === 0);
  const inGraph = (o) => /^(axis|tick|run|cap)/.test(o.id);
  const part = objects.filter((o) => (inGraph(o) ? graphFirst : !graphFirst));
  const ys = part.flatMap((o) => (o.kind === 'text' ? [o.y - o.size, o.y] : o.kind === 'line' ? [o.y, o.y2] : o.kind === 'dot' ? [o.y - o.r, o.y + o.r] : []));
  if (!ys.length) return { y0: 0, y1: sheet.size.h };
  return { y0: Math.max(0, Math.min(...ys) - 8), y1: Math.min(sheet.size.h, Math.max(...ys) + 8) };
}

export function pictureOf(state, { compact = false, thumb = false } = {}) {
  const { sheet, objects, derives } = objectsFor(state, { compact: compact && !thumb, thumb });
  const id = thumb ? 'a2-thumb' : compact ? 'a2-compact' : 'a2';
  const trackers = thumb ? {} : trackersOf(state);
  // A connector's moving parts (token, pulse) and an untravelled trail stay hidden at rest.
  const fig = figOf(sheet, id, objects.map((o) => ({ ...o, shown: o.shown !== false })), [], { trackers, derives });
  return { fig: thumb ? fig : fitted(fig, compact), trackers, formulas: [], ...(compact && !thumb ? { look: lookOf(state, sheet, objects) } : {}) };
}

function changes(a, b) {
  const props = {};
  for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) if (!STATIC.has(k) && a[k] !== b[k] && b[k] !== undefined) props[k] = b[k];
  return props;
}

const entry = (o, at) => (o.kind === 'path' && o.fill === undefined ? draw(o.id, { dur: T.in, at }) : fade(o.id, { dur: T.in, at }));
const shownAt = (o) => o.shown !== false;
const RIDE = 0.5;

/** The run's motion: the ↑/↓ token rides each link the run newly passes along, in the loop's order; trails stay. */
function rides(prev, state, compact) {
  const was = prev ? directionsOf(prev.lesson, prev).ran : new Set();
  const fresh = state.links.filter((l) => directionsOf(state.lesson, state).ran.has(l.id) && !was.has(l.id));
  if (!fresh.length) return { anims: [], ids: new Set() };
  const sheet = sheetOf(state, compact);
  const pts = linkPoints(dataOf(state, compact), sheet.box, { size: sheet.text });
  const anims = fresh.map((l, i) => runAnims({ id: l.id, type: 'causes', sign: l.sign, points: pts[l.id] }, { dur: RIDE, at: T.out + T.move + i * RIDE }));
  return { anims, ids: new Set(fresh.map((l) => `${l.id}.trail`)) };
}

/** One beat: what stays moves (become), what is new arrives, what has gone fades out, and a new run rides its links. */
export function transition(prev, state, { compact = false } = {}) {
  const { sheet, objects: B, derives } = objectsFor(state, { compact });
  const id = compact ? 'a2-compact' : 'a2';
  const trackers = trackersOf(state);
  const end = pictureOf(state, { compact }).fig;
  const framed = (fig) => (compact ? withPlate({ ...fig, size: end.size, view: end.view }) : { ...fig, size: end.size, view: end.view });
  const ride = rides(prev, state, compact);
  const arrive = (o, at) => (shownAt(o) && !ride.ids.has(o.id) ? [entry(o, at)] : []);
  if (!prev) return { fig: framed(figOf(sheet, id, B.map((o) => ({ ...o })), [...B.flatMap((o) => arrive(o, 0)), ...ride.anims], { trackers, derives })), trackers, formulas: [] };
  const a = new Map(objectsFor(prev, { compact }).objects.map((o) => [o.id, o]));
  const b = new Set(B.map((o) => o.id));
  const objects = []; const anims = [];
  for (const o of B) {
    const was = a.get(o.id);
    // A group's members (the slider's track and ticks) arrive, move and leave with their group: the engine
    // animates only the group (validateFig: "animate the group").
    if (o.in) { objects.push({ ...o, shown: true }); continue; }
    if (!was || was.kind !== o.kind) { objects.push({ ...o, shown: false }); anims.push(...arrive(o, T.out)); continue; }
    objects.push({ ...was, ...(o.free ? { free: o.free } : {}), shown: shownAt(was) });
    const props = changes(was, o);
    if (Object.keys(props).length) anims.push(become(o.id, props, { dur: T.move }));
    if (!shownAt(was) && shownAt(o) && !ride.ids.has(o.id)) anims.push(fade(o.id, { dur: T.in, at: T.out }));
    if (shownAt(was) && !shownAt(o)) anims.push(fade(o.id, { to: 0, dur: T.out }));
  }
  // What leaves fades out; a leaving free input is no longer one (it may lie off the new sheet).
  for (const [key, o] of a) {
    if (b.has(key) || !shownAt(o)) continue;
    const { free: _gone, ...rest } = o;
    // A leaving member stays in its leaving group, which fades for both.
    objects.push({ ...rest, id: key, shown: true }); if (!o.in) anims.push(fade(key, { to: 0, dur: T.out }));
  }
  return { fig: framed(figOf(sheet, id, objects, [...anims, ...ride.anims], { trackers, derives })), trackers, formulas: [] };
}

export function marksOf(state, key) {
  const drawn = new Set(objectsFor(state, {}).objects.map((o) => o.id));
  return [key, `${key}.label`, `${key}.ring`, `${key}.sign`].filter((id) => drawn.has(id));
}

/** Every node's picture, solved and not, on each sheet and in each language: valid and inside its sheet. */
export function figureFaults(lesson) {
  const out = [];
  let compiled;
  try { compiled = compile(lesson); } catch (e) { return [{ code: 'lesson-figure', id: '', message: String(e.message) }]; }
  for (const node of lesson.reason?.nodes ?? []) {
    for (const lang of lesson.languages ?? ['en']) {
      for (const solved of node.act ? [false, true] : [false]) {
        const state = stateFor(lesson, compiled, node.id, { lang, solved });
        for (const [compact, thumb] of [[false, false], [true, false], [false, true]]) {
          const where = `${lang} ${thumb ? 'thumbnail' : compact ? 'compact' : 'wide'}`;
          try {
            const { fig } = pictureOf(state, { compact, thumb });
            const errors = validateFig(fig, { inks: FIG_INKS });
            const outside = textOutside(fig);
            if (errors.length || outside.length) out.push({ code: 'lesson-figure', id: node.id, message: `${where}: ${errors[0]?.message ?? `"${outside[0].id}" is off the sheet`}` });
          } catch (e) {
            if (!(e instanceof RangeError)) throw e;
            out.push({ code: 'lesson-figure', id: node.id, message: `${where}: ${e.message}` });
          }
        }
      }
    }
  }
  return out;
}

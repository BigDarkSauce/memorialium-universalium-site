/**
 * Pattern A3, drawing: pictures and the moves between them, as mu-fig/1 descriptions (js/core/fig), drawn by
 * the stock-flow figure type (js/figure/stock-flow). Pure. The same contract as A11's figure.js:
 *
 *   figureKey(state, { compact })               -> string
 *   pictureOf(state, { compact, thumb })        -> { fig, trackers, formulas, look? }
 *   transition(prev | null, state, { compact }) -> { fig, trackers, formulas }
 *   trackersOf() -> {}   freeOf() -> null   marksOf(state, id) -> the marks that stand for a flow or the stock
 *   figureFaults(lesson) -> can every node be drawn, on every sheet, in both languages
 *
 * A stamp is the wide picture without its words. On the phone the sheet is taller than the stage: `look` tells
 * the room's window which part a node adds (the drawing, or the graph).
 */
import { validateFig, fade, draw, become } from '../../core/fig/index.js';
import { FIG_INKS } from '../../figure/_core/inks.js';
import { objectsOf, sheetOf } from '../../figure/stock-flow/model.js';
import { pointsOfPath } from '../../figure/_core/connect.js';
import { runAnims } from '../../figure/_core/connect-motion.js';
import { objectsOf as lineObjects, derivesOf as lineDerives } from '../../figure/number-line/model.js';
import { compile, stateFor } from './state.js';

const FORMAT = 'mu-fig/1';
const TEXT = Object.freeze({ wide: 13, compact: 12 });
const STATIC = new Set(['id', 'kind', 'shown', 'free']);
const T = Object.freeze({ out: 0.3, move: 0.6, in: 0.45 });
const GRAPH_IDS = /^(run\.|now|balance|settle|half|goal|try|axis\.|tick\.|load)/;
/** The slider the learner drags (docs/rebuild/PATTERN-CONTRACT.md, free values): a number line under the graph. */
/** The marker is a finger's size on the phone's sheet (drawn near 1:1 there): 44 across; 24 on the wide sheet. */
const SLIDER = Object.freeze({ id: 'load', tracker: 'load', side: 90, r: { wide: 12, compact: 22 } });

export const trackersOf = (state) => (state?.free ? { [SLIDER.tracker]: state.free.value } : {});
export function freeOf(state) {
  const f = state?.free;
  return f ? { markId: `${SLIDER.id}.marker`, param: f.param, min: f.min, max: f.max, step: f.step } : null;
}

const dataOf = (state, compact) => ({ compact, stock: state.stock, inflows: state.inflows, outflows: state.outflows, graph: state.graph, note: state.note ?? null });

export function figureKey(state, { compact = false } = {}) {
  return JSON.stringify([compact, state.node, state.lang, state.focus, state.inflows.map((f) => [f.shown, f.value, f.cut]), state.outflows.map((f) => [f.shown, f.value]),
    state.graph.paths.map((p) => p.id), state.graph.levels.map((l) => l.id), state.graph.marks.map((m) => m.id), state.free ? [state.free.value, state.free.tried] : null]);
}

const figOf = (sheet, id, objects, anims, extra = {}) => ({
  format: FORMAT, id, size: { ...sheet.size }, trackers: extra.trackers ?? {}, data: { tables: {} }, objects, derives: extra.derives ?? [], beats: [{ id: 'move', anims, hold: anims.length ? 0.1 : 0 }],
});

/** The slider's line, ticks and marker in a band added under the sheet; its marker follows the tracker while dragged. */
function sliderOf(state, sheet, size, compact) {
  const f = state.free;
  const r = compact ? SLIDER.r.compact : SLIDER.r.wide;
  // The label stands above the marker (radius + 7 + size), the tick words below it (radius + size + 2).
  const box = { x: SLIDER.side, y: sheet.size.h + 4, w: sheet.size.w - 2 * SLIDER.side, h: r + size + 10 };
  const band = 4 + box.h + r + size + 8;
  const data = { min: f.min, max: f.max, ticks: [...new Set([f.min, f.base, f.max])], value: f.value, r };
  const objects = lineObjects(data, box, { id: SLIDER.id, ink: 'accent', label: `${f.label} ${f.value}`, labelInk: 'ink', size, free: { tracker: SLIDER.tracker, step: f.step, label: f.label } });
  const derives = lineDerives(data, box, { id: SLIDER.id, tracker: SLIDER.tracker, template: `${f.label} {v}` });
  return { objects, derives, size: { w: sheet.size.w, h: sheet.size.h + band } };
}

function objectsFor(state, { compact = false, thumb = false } = {}) {
  const size = compact ? TEXT.compact : TEXT.wide;
  const data = dataOf(state, compact);
  const sheet = sheetOf(data, { size });
  const objects = objectsOf(data, sheet, { size });
  if (state.free && !thumb) {
    const s = sliderOf(state, sheet, size, compact);
    return { sheet: { ...sheet, size: s.size }, objects: [...objects, ...s.objects], derives: s.derives };
  }
  return { sheet, objects: thumb ? objects.filter((o) => o.kind !== 'text') : objects, derives: [] };
}

/** The part of the phone's sheet a node adds: the graph when its newest layer is there, else the drawing. */
function lookOf(state, sheet, objects) {
  const graphFirst = state.act === 'shape' || state.act === 'level' || state.act === 'time' || state.act === 'set' || (state.focus.length === 0 && state.graph.paths.length > 0);
  const part = objects.filter((o) => (GRAPH_IDS.test(o.id) ? graphFirst : !graphFirst));
  const ys = part.flatMap((o) => (o.kind === 'text' ? [o.y - o.size, o.y] : o.kind === 'line' ? [o.y, o.y2] : o.kind === 'dot' ? [o.y - o.r, o.y + o.r] : []));
  if (!ys.length) return { y0: 0, y1: sheet.size.h };
  return { y0: Math.max(0, Math.min(...ys) - 8), y1: Math.min(sheet.size.h, Math.max(...ys) + 8) };
}

export function pictureOf(state, { compact = false, thumb = false } = {}) {
  const { sheet, objects, derives } = objectsFor(state, { compact: compact && !thumb, thumb });
  const id = thumb ? 'a3-thumb' : compact ? 'a3-compact' : 'a3';
  const trackers = thumb ? {} : trackersOf(state);
  // A pipe's beads and trail are motion only: hidden at rest.
  return { fig: figOf(sheet, id, objects.map((o) => ({ ...o, shown: o.shown !== false })), [], { trackers, derives }), trackers, formulas: [], ...(compact && !thumb ? { look: lookOf(state, sheet, objects) } : {}) };
}

function changes(a, b) {
  const props = {};
  for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) if (!STATIC.has(k) && a[k] !== b[k] && b[k] !== undefined) props[k] = b[k];
  return props;
}

const entry = (o, at) => (o.kind === 'path' && o.fill === undefined ? draw(o.id, { dur: T.in, at }) : fade(o.id, { dur: T.in, at }));

/**
 * The model runs when the learner changes a rate (a cut, the slider): beads ride each shown flow whose computed
 * rate changed, faster at a higher rate (connect-motion.js). Beads only: the pipe's width already holds the rate,
 * so no trail is left and reduced motion loses nothing. Flows merely shown for the first time do not move.
 */
function beadsFor(prev, state, objects) {
  const before = new Map([...prev.inflows, ...prev.outflows].filter((f) => f.shown).map((f) => [f.id, f.rate]));
  const flows = [...state.inflows, ...state.outflows].filter((f) => f.shown);
  const maxRate = Math.max(1e-9, ...flows.map((f) => Math.abs(f.rate) || 0));
  const moved = flows.filter((f) => before.has(f.id) && before.get(f.id) !== f.rate && Math.abs(f.rate) > 0);
  return moved.flatMap((f) => {
    const pipe = objects.find((o) => o.id === `${f.id}.pipe`);
    const pts = pipe ? pointsOfPath(pipe.d) : [];
    if (pts.length < 2) return [];
    const ride = runAnims({ id: f.id, type: 'flows-into', points: pts, rate: Math.abs(f.rate), maxRate, provenance: 'computed' }, { dur: 0.9, at: T.out + T.move, laps: 2 });
    return [{ ...ride, anims: ride.anims.filter((x) => x.id !== `${f.id}.trail`) }];
  });
}

/** One beat: what stays moves (become), what is new arrives, what has gone fades out. */
export function transition(prev, state, { compact = false } = {}) {
  const { sheet, objects: B, derives } = objectsFor(state, { compact });
  const id = compact ? 'a3-compact' : 'a3';
  const trackers = trackersOf(state);
  const shownAt = (o) => o.shown !== false;
  if (!prev) return { fig: figOf(sheet, id, B.map((o) => ({ ...o })), B.filter(shownAt).map((o) => entry(o, 0)), { trackers, derives }), trackers, formulas: [] };
  const a = new Map(objectsFor(prev, { compact }).objects.map((o) => [o.id, o]));
  const b = new Set(B.map((o) => o.id));
  const objects = []; const anims = [];
  // A member of a group (the slider's line, ticks and words) moves with its group: only the group is animated.
  for (const o of B) {
    const was = a.get(o.id);
    if (!was || was.kind !== o.kind) { objects.push({ ...o, shown: false }); if (!o.in && shownAt(o)) anims.push(entry(o, T.out)); continue; }
    objects.push({ ...was, ...(o.free ? { free: o.free } : {}), shown: shownAt(was) });
    const props = changes(was, o);
    if (Object.keys(props).length && !o.in) anims.push(become(o.id, props, { dur: T.move }));
  }
  anims.push(...beadsFor(prev, state, objectsFor(state, { compact }).objects));
  // What leaves fades out; a leaving free input is no longer one (it may lie off the new sheet).
  for (const [key, o] of a) {
    if (b.has(key) || !shownAt(o)) continue;
    const { free: _gone, ...rest } = o;
    objects.push({ ...rest, id: key, shown: true });
    if (!o.in) anims.push(fade(key, { to: 0, dur: T.out }));
  }
  return { fig: figOf(sheet, id, objects, anims, { trackers, derives }), trackers, formulas: [] };
}

export function marksOf(state, key) {
  const drawn = new Set(objectsFor(state, {}).objects.map((o) => o.id));
  return [key, `${key}.pipe`, `${key}.label`, `${key}.value`].filter((x) => drawn.has(x));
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
            const outside = fig.objects.filter((o) => o.kind === 'text' && (o.y - o.size < 0 || o.y > fig.size.h || o.x < 0 || o.x > fig.size.w));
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

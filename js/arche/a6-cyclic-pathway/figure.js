/**
 * Pattern A6, drawing: pictures and the moves between them, as mu-fig/1 descriptions (js/core/fig), drawn by the
 * cycle-ring figure type. Pure. The same contract as A4's figure.js:
 *
 *   figureKey(state, { compact })               -> string
 *   pictureOf(state, { compact, thumb })        -> { fig, trackers, formulas, look? }
 *   transition(prev | null, state, { compact }) -> { fig, trackers, formulas }
 *   trackersOf() -> {}   freeOf() -> null   marksOf(state, id) -> the marks that stand for a station or step
 *   figureFaults(lesson) -> can every node be drawn, on every sheet, in both languages
 *
 * A stamp is the wide picture without its words.
 */
import { validateFig, fade, draw, become } from '../../core/fig/index.js';
import { FIG_INKS } from '../../figure/_core/inks.js';
import { objectsOf, sheetOf } from '../../figure/cycle-ring/model.js';
import { cropToDrawn, cropTextWidth, WIDE_ASPECT } from '../_shared/crop.js';
import { ridesOf } from '../../figure/_core/instruments/rides.js';
import { compile, stateFor } from './state.js';

const FORMAT = 'mu-fig/1';
const TEXT = Object.freeze({ wide: 15, compact: 12 });
const STATIC = new Set(['id', 'kind', 'shown']);
const T = Object.freeze({ out: 0.3, move: 0.6, in: 0.45 });

export const trackersOf = () => ({});
export const freeOf = () => null;

const dataOf = (state, compact) => ({ compact, title: state.title, stations: state.stations, arcs: state.arcs, leave: state.leave, ledger: state.ledger, focal: state.focal });

export function figureKey(state, { compact = false } = {}) {
  return JSON.stringify([compact, state.node, state.lang, state.focus, state.focal, state.stations.map((s) => [s.id, s.shown, s.count]), state.arcs.map((a) => [a.id, a.shown, a.hidden, a.ran]), state.leave?.shown, state.leave?.ran, state.ledger?.shown]);
}

/** The relations a run may move: each step round the ring, then the product leaving. */
const edgesOf = (state) => [...(state?.arcs ?? []).map((a) => ({ id: a.id, type: 'transforms-into', ran: Boolean(a.ran) })),
  ...(state?.leave ? [{ id: 'leave', type: 'transforms-into', ran: Boolean(state.leave.ran && state.leave.shown) }] : [])];
const shownAt = (o) => o.shown !== false;

const figOf = (sheet, id, objects, anims) => ({
  format: FORMAT, id, size: { ...sheet.size }, trackers: {}, data: { tables: {} }, objects, derives: [], beats: [{ id: 'move', anims, hold: anims.length ? 0.1 : 0 }],
});

function objectsFor(state, { compact = false, thumb = false } = {}) {
  const size = compact ? TEXT.compact : TEXT.wide;
  const data = dataOf(state, compact);
  const sheet = sheetOf(data, { size });
  const objects = objectsOf(data, sheet, { size });
  return { sheet, objects: thumb ? objects.filter((o) => o.kind !== 'text') : objects };
}

const ysOf = (o) => (o.kind === 'text' ? [o.y - o.size, o.y] : o.kind === 'path' ? o.d.match(/-?[\d.]+/g).filter((_, i) => i % 2 === 1).map(Number) : []);

/** The part of the phone's sheet a node is about: its focused stations and steps (with their words), else all. */
function lookOf(state, sheet, objects) {
  const ids = new Set(state.focus.flatMap((f) => [f, `st.${f}`]));
  // Words and station boxes only: the closing step's line runs the whole height of the column and would pull the
  // window back to the top.
  const owns = (o) => ids.has(o.id) || ids.has(o.id.replace(/\.[^.]+$/, '')) || ids.has(o.id.split('.').slice(0, 2).join('.'));
  const mine = objects.filter((o) => owns(o) && (o.kind === 'text' || o.id.startsWith('st.')));
  const ys = mine.flatMap(ysOf);
  if (!ys.length) return { y0: 0, y1: sheet.size.h };
  return { y0: Math.max(0, Math.min(...ys) - 10), y1: Math.min(sheet.size.h, Math.max(...ys) + 10) };
}

export function pictureOf(state, { compact = false, thumb = false } = {}) {
  const { sheet, objects } = objectsFor(state, { compact: compact && !thumb, thumb });
  const id = thumb ? 'a6-thumb' : compact ? 'a6-compact' : 'a6';
  // A step's pulse and an untravelled trail stay hidden at rest.
  const fig = figOf(sheet, id, objects.map((o) => ({ ...o, shown: o.shown !== false })), []);
  // The wide sheet is cropped to the ring as drawn (its words shrank to their role's screen size).
  // The phone's column loses its empty foot (stations not yet reached leave no slot); its window stays in place.
  if (thumb) return { fig, trackers: {}, formulas: [] };
  if (compact) {
    const cut = cropToDrawn(fig, { margin: 16, only: 'foot' }); const look = lookOf(state, sheet, objects);
    return { fig: cut, trackers: {}, formulas: [], look: { y0: Math.min(look.y0, cut.size.h - 1), y1: Math.min(look.y1, cut.size.h) } };
  }
  return { fig: cropToDrawn(fig, { margin: 16, aspect: WIDE_ASPECT }), trackers: {}, formulas: [] };
}

/** A move ends on the cropped view of the picture it leads to. */
const framedA6 = (fig, state, compact) => {
  const end = pictureOf(state, { compact }).fig;
  return { ...fig, size: end.size, view: end.view };
};

function changes(a, b) {
  const props = {};
  for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) if (!STATIC.has(k) && a[k] !== b[k] && b[k] !== undefined) props[k] = b[k];
  return props;
}

const entry = (o, at) => (o.kind === 'path' && o.fill === undefined ? draw(o.id, { dur: T.in, at }) : fade(o.id, { dur: T.in, at }));

/** One beat: what stays moves (become), what is new arrives, what has gone fades out. */
export function transition(prev, state, { compact = false } = {}) {
  const { sheet, objects: B } = objectsFor(state, { compact });
  const id = compact ? 'a6-compact' : 'a6';
  // The steps the learner's act brought ride once round the ring, in its order, and leave their trails.
  const ride = ridesOf(edgesOf(prev), edgesOf(state), B, { at: T.out + T.move, step: 0.45 });
  const arrive = (o, at) => (shownAt(o) && !ride.ids.has(o.id) ? [entry(o, at)] : []);
  if (!prev) return { fig: framedA6(figOf(sheet, id, B.map((o) => ({ ...o })), [...B.flatMap((o) => arrive(o, 0)), ...ride.anims]), state, compact), trackers: {}, formulas: [] };
  const a = new Map(objectsFor(prev, { compact }).objects.map((o) => [o.id, o]));
  const b = new Set(B.map((o) => o.id));
  const objects = []; const anims = [];
  for (const o of B) {
    const was = a.get(o.id);
    if (!was || was.kind !== o.kind || (was.fill === undefined) !== (o.fill === undefined) || (was.dash === undefined) !== (o.dash === undefined)) { objects.push({ ...o, shown: false }); anims.push(...arrive(o, T.out)); continue; }
    objects.push({ ...was, shown: shownAt(was) });
    const props = changes(was, o);
    if (Object.keys(props).length) anims.push(become(o.id, props, { dur: T.move }));
    if (!shownAt(was) && shownAt(o) && !ride.ids.has(o.id)) anims.push(fade(o.id, { dur: T.in, at: T.out }));
    if (shownAt(was) && !shownAt(o)) anims.push(fade(o.id, { to: 0, dur: T.out }));
  }
  for (const [key, o] of a) if (!b.has(key) && shownAt(o)) { objects.push({ ...o, id: key, shown: true }); anims.push(fade(key, { to: 0, dur: T.out })); }
  return { fig: framedA6(figOf(sheet, id, objects, [...anims, ...ride.anims]), state, compact), trackers: {}, formulas: [] };
}

export function marksOf(state, key) {
  const drawn = new Set(objectsFor(state, {}).objects.map((o) => o.id));
  return [key, `st.${key}`, `${key}.line`, `${key}.head`, `${key}.label`, `st.${key}.label`, `st.${key}.count`].filter((x) => drawn.has(x));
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
            // Measured as the crop measures it; the room's X14 checks the drawn text against the sheet's edge.
            const w = (o) => cropTextWidth(o);
            const left = (o) => (o.anchor === 'end' ? o.x - w(o) : o.anchor === 'middle' ? o.x - w(o) / 2 : o.x);
            const v = fig.view ?? { x: 0, y: 0, w: fig.size.w, h: fig.size.h };
            const outside = fig.objects.filter((o) => o.kind === 'text' && (o.y - o.size < v.y || o.y > v.y + v.h || left(o) < v.x || left(o) + w(o) > v.x + v.w));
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

/**
 * Pattern B1, drawing: pictures and the moves between them, as mu-fig/1 descriptions (js/core/fig), drawn by
 * the timeline figure type (js/figure/timeline). Pure. The same contract as pattern A7's figure.js:
 *
 *   figureKey(state, { compact })               -> string
 *   pictureOf(state, { compact, thumb })        -> { fig, trackers, formulas }   the settled picture
 *   transition(prev | null, state, { compact }) -> { fig, trackers, formulas }   one beat from prev's picture to state's
 *   trackersOf(state) -> {}      freeOf(state) -> null      (a timeline has no dragged value)
 *   marksOf(state, eventId)      -> the marks that stand for an event
 *   figureFaults(lesson)         -> can every picture of every node be drawn, on both sheets, in both languages
 *
 * An event's mark id is the event's id in every picture, so an event never jumps: it is placed by its date.
 */
import { validateFig, fade, draw, become } from '../../core/fig/index.js';
import { FIG_INKS } from '../../figure/_core/inks.js';
import { objectsOf } from '../../figure/timeline/model.js';
import { compile, stateFor } from './state.js';
import { SHEETS, dataOf } from './sheet.js';

const FORMAT = 'mu-fig/1';
const STATIC = new Set(['id', 'kind', 'shown']);
const T = Object.freeze({ out: 0.3, move: 0.6, in: 0.45 });

export const trackersOf = () => ({});

/**
 * Motion only where the learner acts (docs/research/43 R4b): a relation the node brings is drawn once along its arc
 * and leaves its trail; a step later the trail is put away. Under reduced motion the room shows the end: the trail.
 */
const trailsOf = (state) => new Set(state.relations.filter((r) => r.focus).map((r) => `${r.id}.trail`));
const settle = (objects, lit) => objects.map((o) => ({ ...o, shown: lit.has(o.id) || o.shown !== false }));
export const freeOf = () => null;

/**
 * The sheet a state is drawn on. The wide sheet is cut to the band the lesson's pictures use (state.crop):
 * its box moves up by the cut, so every mark keeps its place relative to the others and nothing moves.
 */
function sheetOf(compact, thumb, state = null) {
  if (thumb) return SHEETS.thumb;
  // Both the wide and the phone's sheet are cut to the band the lesson's pictures use (one cut per lesson).
  const crop = compact ? state?.cropCompact : state?.crop;
  const sheet = compact ? SHEETS.compact : SHEETS.wide;
  if (!crop) return sheet;
  const { size, box, text } = sheet;
  return { size: { w: size.w, h: crop.h }, box: { ...box, y: box.y - crop.top }, text };
}

export function figureKey(state, { compact = false } = {}) {
  return JSON.stringify([compact, state.node, state.lang, state.hidden]);
}

const figOf = (sheet, id, objects, anims) => ({
  format: FORMAT, id, size: { ...sheet.size }, trackers: {}, data: { tables: {} }, objects, derives: [], beats: [{ id: 'move', anims, hold: anims.length ? 0.1 : 0 }],
});

function objectsFor(state, opts) {
  const sheet = sheetOf(opts.compact, opts.thumb, state);
  return objectsOf(dataOf(state, opts), sheet.box, { id: 'tl', size: sheet.text });
}

export function pictureOf(state, { compact = false, thumb = false } = {}) {
  const sheet = sheetOf(compact, thumb, state);
  const objects = settle(objectsFor(state, { compact, thumb }), thumb ? new Set() : trailsOf(state));
  return { fig: figOf(sheet, thumb ? 'b1-thumb' : compact ? 'b1-compact' : 'b1', objects, []), trackers: {}, formulas: [] };
}

function changes(a, b) {
  const props = {};
  for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) if (!STATIC.has(k) && a[k] !== b[k] && b[k] !== undefined) props[k] = b[k];
  return props;
}

const entry = (o, at) => (o.kind === 'path' || o.kind === 'line' ? draw(o.id, { dur: T.in, at }) : fade(o.id, { dur: T.in, at }));

/** One beat: what stays moves to its new place (become), what is new arrives, what has gone fades out. */
export function transition(prev, state, { compact = false } = {}) {
  const sheet = sheetOf(compact, false, state);
  const B = objectsFor(state, { compact });
  const id = compact ? 'b1-compact' : 'b1';
  const lit = trailsOf(state);
  if (!prev) return { fig: figOf(sheet, id, B.map((o) => ({ ...o })), B.filter((o) => o.shown !== false || lit.has(o.id)).map((o) => entry(o, 0))), trackers: {}, formulas: [] };
  const a = new Map(objectsFor(prev, { compact }).map((o) => [o.id, o]));
  const b = new Set(B.map((o) => o.id));
  const objects = []; const anims = [];
  for (const o of B) {
    const was = a.get(o.id);
    if (lit.has(o.id)) { objects.push({ ...o, shown: false }); anims.push(draw(o.id, { dur: T.move, at: T.out + T.in })); continue; }
    if (o.shown === false) { objects.push({ ...o }); continue; }
    if (!was || was.kind !== o.kind) { objects.push({ ...o }); anims.push(entry(o, T.out)); continue; }
    objects.push({ ...was, shown: true });
    const props = changes(was, o);
    if (Object.keys(props).length) anims.push(become(o.id, props, { dur: T.move }));
  }
  for (const [key, o] of a) if (!b.has(key)) { objects.push({ ...o, id: key, shown: true }); anims.push(fade(key, { to: 0, dur: T.out })); }
  return { fig: figOf(sheet, id, objects, anims), trackers: {}, formulas: [] };
}

/** The marks that stand for an event (its mark, its lead and its label), on the wide sheet. */
export function marksOf(state, key) {
  const drawn = new Set(objectsFor(state, {}).map((o) => o.id));
  return [key, `${key}.lead`, `${key}.label`].filter((id) => drawn.has(id));
}

/** Can every node's picture be drawn, on each sheet and in each language: valid, inside its sheet, under the mark limit. */
export function figureFaults(lesson) {
  const out = [];
  let compiled;
  try { compiled = compile(lesson); } catch (e) { return [{ code: 'lesson-figure', id: '', message: String(e.message) }]; }
  for (const node of lesson.reason?.nodes ?? []) {
    for (const lang of lesson.languages ?? ['en']) {
      for (const [compact, thumb] of [[false, false], [true, false], [false, true]]) {
        try {
          const { fig } = pictureOf(stateFor(lesson, compiled, node.id, { lang }), { compact, thumb });
          const errors = validateFig(fig, { inks: FIG_INKS });
          const outside = fig.objects.filter((o) => o.kind === 'text' && (o.y - o.size < 0 || o.y > fig.size.h));
          if (errors.length || outside.length) out.push({ code: 'lesson-figure', id: node.id, message: `${lang} ${thumb ? 'thumbnail' : compact ? 'compact' : 'wide'}: ${errors[0]?.message ?? `"${outside[0].id}" is off the sheet`}` });
        } catch (e) {
          if (!(e instanceof RangeError)) throw e;
          out.push({ code: 'lesson-figure', id: node.id, message: `${lang}: ${e.message}` });
        }
      }
    }
  }
  return out;
}

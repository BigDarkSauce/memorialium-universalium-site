/**
 * Pattern A4, drawing: pictures and the moves between them, as mu-fig/1 descriptions (js/core/fig), drawn by
 * the mass-balance figure type (js/figure/mass-balance). Pure. The same contract as A3's figure.js:
 *
 *   figureKey(state, { compact })               -> string
 *   pictureOf(state, { compact, thumb })        -> { fig, trackers, formulas, look? }
 *   transition(prev | null, state, { compact }) -> { fig, trackers, formulas }
 *   trackersOf() -> {}   freeOf() -> null   marksOf(state, id) -> the marks that stand for a row
 *   figureFaults(lesson) -> can every node be drawn, on every sheet, in both languages
 *
 * A stamp is the wide picture without its words.
 */
import { validateFig, fade, draw, become } from '../../core/fig/index.js';
import { FIG_INKS } from '../../figure/_core/inks.js';
import { objectsOf, sheetOf } from '../../figure/mass-balance/model.js';
import { ridesOf } from '../../figure/_core/instruments/rides.js';
import { compile, stateFor } from './state.js';

const FORMAT = 'mu-fig/1';
/** The wide sheet's text is sized for a laptop, so the room keeps it (with its step lanes) at 1024 as at 1440. */
const TEXT = Object.freeze({ wide: 15, compact: 12 });
const STATIC = new Set(['id', 'kind', 'shown']);
const T = Object.freeze({ out: 0.3, move: 0.6, in: 0.45 });

export const trackersOf = () => ({});
export const freeOf = () => null;

const dataOf = (state, compact) => ({ compact, max: state.max, rows: state.rows, equation: state.equation, links: state.links, focal: state.focal });

export function figureKey(state, { compact = false } = {}) {
  return JSON.stringify([compact, state.node, state.lang, state.input, state.focus, state.focal, state.rows.map((r) => [r.id, r.shown, r.hidden, r.value]), state.equation?.shown, (state.links ?? []).map((l) => [l.id, l.shown, l.ran])]);
}

/** The steps a run may move: each carries its feed into what it makes, once, and leaves its trail. */
const edgesOf = (state) => (state?.links ?? []).map((l) => ({ id: l.id, type: 'transforms-into', ran: Boolean(l.ran) }));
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

/** The part of the phone's sheet a node is about: its focused rows (and the equation when it is focused), else all. */
function lookOf(state, sheet, objects) {
  const ids = new Set([...state.focus, ...(state.equation?.focus ? ['eq'] : [])]);
  const mine = objects.filter((o) => ids.has(o.id.split('.')[0]));
  const ys = mine.flatMap((o) => (o.kind === 'text' ? [o.y - o.size, o.y] : o.kind === 'path' ? o.d.match(/-?[\d.]+/g).filter((_, i) => i % 2 === 1).map(Number) : o.kind === 'line' ? [o.y, o.y2] : []));
  if (!ys.length) return { y0: 0, y1: sheet.size.h };
  return { y0: Math.max(0, Math.min(...ys) - 8), y1: Math.min(sheet.size.h, Math.max(...ys) + 8) };
}

export function pictureOf(state, { compact = false, thumb = false } = {}) {
  const { sheet, objects } = objectsFor(state, { compact: compact && !thumb, thumb });
  const id = thumb ? 'a4-thumb' : compact ? 'a4-compact' : 'a4';
  // A step's pulse and an untravelled trail stay hidden at rest.
  return { fig: figOf(sheet, id, objects.map((o) => ({ ...o, shown: o.shown !== false })), []), trackers: {}, formulas: [], ...(compact && !thumb ? { look: lookOf(state, sheet, objects) } : {}) };
}

function changes(a, b) {
  const props = {};
  for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) if (!STATIC.has(k) && a[k] !== b[k] && b[k] !== undefined) props[k] = b[k];
  return props;
}

const entry = (o, at) => (o.kind === 'path' && o.fill === undefined ? draw(o.id, { dur: T.in, at }) : fade(o.id, { dur: T.in, at }));

/** One beat: what stays moves (become), what is new arrives, what has gone fades out. */
export function transition(prev, state, { compact = false } = {}) {
  const { sheet, objects: B } = objectsFor(state, { compact });
  const id = compact ? 'a4-compact' : 'a4';
  // The steps the learner's act brought carry their feed once into what they make, then keep their trails.
  const ride = ridesOf(edgesOf(prev), edgesOf(state), B, { at: T.out + T.move, step: 0.45 });
  const arrive = (o, at) => (shownAt(o) && !ride.ids.has(o.id) ? [entry(o, at)] : []);
  if (!prev) return { fig: figOf(sheet, id, B.map((o) => ({ ...o })), [...B.flatMap((o) => arrive(o, 0)), ...ride.anims]), trackers: {}, formulas: [] };
  const a = new Map(objectsFor(prev, { compact }).objects.map((o) => [o.id, o]));
  const b = new Set(B.map((o) => o.id));
  const objects = []; const anims = [];
  for (const o of B) {
    const was = a.get(o.id);
    if (!was || was.kind !== o.kind || (was.fill === undefined) !== (o.fill === undefined)) { objects.push({ ...o, shown: false }); anims.push(...arrive(o, T.out)); continue; }
    objects.push({ ...was, shown: shownAt(was) });
    const props = changes(was, o);
    if (Object.keys(props).length) anims.push(become(o.id, props, { dur: T.move }));
    if (!shownAt(was) && shownAt(o) && !ride.ids.has(o.id)) anims.push(fade(o.id, { dur: T.in, at: T.out }));
    if (shownAt(was) && !shownAt(o)) anims.push(fade(o.id, { to: 0, dur: T.out }));
  }
  for (const [key, o] of a) if (!b.has(key) && shownAt(o)) { objects.push({ ...o, id: key, shown: true }); anims.push(fade(key, { to: 0, dur: T.out })); }
  return { fig: figOf(sheet, id, objects, [...anims, ...ride.anims]), trackers: {}, formulas: [] };
}

export function marksOf(state, key) {
  const drawn = new Set(objectsFor(state, {}).objects.map((o) => o.id));
  return [`${key}.c`, `${key}.o`, `${key}.label`, `${key}.value`].filter((x) => drawn.has(x));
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

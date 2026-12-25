/**
 * Pattern B4, drawing: pictures and the moves between them, as mu-fig/1 descriptions (js/core/fig), drawn by
 * the tradeoff figure type (js/figure/tradeoff). Pure. The same contract as A11's figure.js:
 *
 *   figureKey(state, { compact })               -> string
 *   pictureOf(state, { compact, thumb })        -> { fig, trackers, formulas }
 *   transition(prev | null, state, { compact }) -> { fig, trackers, formulas }
 *   trackersOf() -> {}   freeOf() -> null   marksOf(state, id) -> the marks that stand for an option, row or cell
 *   figureFaults(lesson) -> can every node be drawn, on every sheet, in both languages
 *
 * Both sheets draw the whole grid (pencil for what is not yet shown), so a cell's place never changes; the
 * phone's sheet writes smaller words. A stamp is the grid without words.
 */
import { validateFig, fade, become, draw } from '../../core/fig/index.js';
import { FIG_INKS } from '../../figure/_core/inks.js';
import { objectsOf, sizeOf } from '../../figure/tradeoff/model.js';
import { compile, stateFor } from './state.js';
import { cropToDrawn, textOutside, WIDE_ASPECT as CROP_ASPECT } from '../_shared/crop.js';

const FORMAT = 'mu-fig/1';
const TEXT = Object.freeze({ wide: 15, compact: 12, thumb: 6 });
const MARGIN = 12;
const PHONE_MAX_W = 376;
const STATIC = new Set(['id', 'kind', 'shown']);
const T = Object.freeze({ out: 0.3, move: 0.5, in: 0.4 });

export const trackersOf = () => ({});

/**
 * Motion only where the learner acts (docs/research/43 R4b): a consequence the node brings runs its influence once,
 * from the option down to the bearer, and leaves its trail; under reduced motion the room shows the end, the trail.
 * A trail is lit on the node that brings its cell (its row or option in focus), and pencilled out afterwards.
 */
function trailsOf(state) {
  const focus = new Set([...state.rows.filter((r) => r.focus).map((r) => r.id), ...state.options.filter((o) => o.focus).map((o) => o.id)]);
  return new Set(state.cells.filter((c) => c.state === 'effect' && (focus.has(c.row) || focus.has(c.option))).map((c) => `${c.row}|${c.option}.arrow.trail`));
}
const settle = (objects, lit) => objects.map((o) => ({ ...o, shown: lit.has(o.id) || o.shown !== false }));
export const freeOf = () => null;

/**
 * Only what has been named is drawn: an option appears as a column and a criterion or stakeholder as a row once a
 * node shows it, and a cell not yet shown is left out rather than drawn as a "?". The asked cell ("hidden") is the
 * one mark of something to come, because it is the question. Before anything is named the grid shows its options.
 */
export function visibleOf(state) {
  const anyShown = state.options.some((o) => o.shown);
  const options = anyShown ? state.options.filter((o) => o.shown) : state.options.map((o) => ({ ...o, shown: true }));
  const rows = state.rows.filter((r) => r.shown);
  const optIds = new Set(options.map((o) => o.id)); const rowIds = new Set(rows.map((r) => r.id));
  const cells = state.cells.filter((c) => optIds.has(c.option) && rowIds.has(c.row) && c.state !== 'pencil');
  return { options, rows, cells };
}

const dataOf = (state, thumb, narrow = false) => {
  const v = visibleOf(state);
  return { options: v.options, rows: v.rows, cells: v.cells, words: state.words, weighed: state.weighed, shapes: thumb, narrow };
};

/** The wide sheet is spread to a stage's proportions, so the room fits it without empty bands at its sides. */
const WIDE_ASPECT = 1.45;

function dataFor(state, { compact = false, thumb = false } = {}) {
  const text = thumb ? TEXT.thumb : compact ? TEXT.compact : TEXT.wide;
  const data = dataOf(state, thumb, compact && !thumb);
  if (thumb) return { data, text };
  if (compact) {
    // The phone's sheet is as wide as the whole grid at every node, so the room draws its words at one size throughout.
    const whole = dataOf({ ...state, options: state.options.map((o) => ({ ...o, shown: true })), rows: state.rows.map((r) => ({ ...r, shown: true })) }, false, true);
    return { data: { ...data, minW: sizeOf(whole, { size: text }).w }, text };
  }
  const plain = sizeOf(data, { size: text });
  return { data: { ...data, minW: (plain.h + 2 * MARGIN) * WIDE_ASPECT - 2 * MARGIN }, text };
}

function sheetOf(state, opts = {}) {
  const { compact = false, thumb = false } = opts;
  const { data, text } = dataFor(state, opts);
  const need = sizeOf(data, { size: text });
  const w = need.w + 2 * MARGIN;
  if (compact && !thumb && w > PHONE_MAX_W) throw new RangeError(`B4: the phone's grid needs ${need.w} units; the phone has ${PHONE_MAX_W - 2 * MARGIN}`);
  return { size: { w, h: need.h + 2 * MARGIN }, box: { x: MARGIN, y: MARGIN, w: need.w, h: need.h }, text };
}

export function figureKey(state, { compact = false } = {}) {
  return JSON.stringify([compact, state.node, state.lang, state.weighed, state.cells.map((c) => c.state), state.options.map((o) => o.rank ?? 0)]);
}

const figOf = (sheet, id, objects, anims) => ({
  format: FORMAT, id, size: { ...sheet.size }, trackers: {}, data: { tables: {} }, objects, derives: [], beats: [{ id: 'move', anims, hold: anims.length ? 0.1 : 0 }],
});

function objectsFor(state, { compact = false, thumb = false } = {}) {
  const sheet = sheetOf(state, { compact, thumb });
  return { sheet, objects: objectsOf(dataFor(state, { compact, thumb }).data, sheet.box, { size: sheet.text }) };
}

/** Every option and row named: the size the grid will reach by the lesson's end. */
const wholeOf = (state) => ({ ...state, options: state.options.map((o) => ({ ...o, shown: true })), rows: state.rows.map((r) => ({ ...r, shown: true })) });

/**
 * The phone's sheet is the whole grid's size at every node, with the grid's outer frame drawn quietly (no cells, no
 * "?"): the room draws each node at one scale, and an early node with one row still stands in its table's frame.
 */
function phoneFrame(state) {
  const whole = sheetOf(wholeOf(state), { compact: true });
  const b = whole.box;
  return { whole, frame: { id: 'grid.frame', kind: 'path', d: `M ${b.x} ${b.y} H ${b.x + b.w} V ${b.y + b.h} H ${b.x} Z`, ink: 'rule-soft', width: 1 } };
}

function phonePicture(state, id) {
  const { whole, frame } = phoneFrame(state);
  const { objects } = objectsFor(state, { compact: true });
  return figOf(whole, id, settle([frame, ...objects], trailsOf(state)), []);
}

export function pictureOf(state, { compact = false, thumb = false } = {}) {
  const id = thumb ? 'b4-thumb' : compact ? 'b4-compact' : 'b4';
  if (compact && !thumb) return { fig: phonePicture(state, id), trackers: {}, formulas: [] };
  const { sheet, objects } = objectsFor(state, { thumb });
  const fig = figOf(sheet, id, settle(objects, trailsOf(state)), []);
  // The wide sheet follows what is named so far (rows and columns appear as named); text keeps its role's size.
  return { fig: thumb ? fig : cropToDrawn(fig, { margin: 8, aspect: CROP_ASPECT }), trackers: {}, formulas: [] };
}

/** A move ends on the cropped view of the picture it leads to. */
const framedB4 = (fig, state, compact) => {
  const end = pictureOf(state, { compact }).fig;
  return { ...fig, size: end.size, view: end.view };
};

function changes(a, b) {
  const props = {};
  for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) if (!STATIC.has(k) && a[k] !== b[k] && b[k] !== undefined) props[k] = b[k];
  return props;
}

/** One beat: what stays changes in place (become), what is new fades in, what has gone fades out. */
export function transition(prev, state, { compact = false } = {}) {
  const own = objectsFor(state, { compact });
  const phone = compact ? phoneFrame(state) : null;
  const sheet = phone ? phone.whole : own.sheet;
  const B = phone ? [phone.frame, ...own.objects] : own.objects;
  const id = compact ? 'b4-compact' : 'b4';
  if (!prev) {
    const lit0 = trailsOf(state);
    const enter = B.filter((o) => o.shown !== false || lit0.has(o.id)).map((o) => (lit0.has(o.id) ? draw(o.id, { dur: T.move, at: T.in }) : fade(o.id, { dur: T.in, at: 0 })));
    return { fig: framedB4(figOf(sheet, id, B.map((o) => ({ ...o })), enter), state, compact), trackers: {}, formulas: [] };
  }
  const a = new Map([...(phone ? [phoneFrame(prev).frame] : []), ...objectsFor(prev, { compact }).objects].map((o) => [o.id, o]));
  const b = new Set(B.map((o) => o.id));
  const objects = []; const anims = [];
  const lit = trailsOf(state);
  for (const o of B) {
    const was = a.get(o.id);
    if (lit.has(o.id)) { objects.push({ ...o, shown: false }); anims.push(draw(o.id, { dur: T.move, at: T.out + T.in })); continue; }
    if (o.shown === false) { objects.push({ ...o }); continue; }
    if (!was || was.kind !== o.kind) { objects.push({ ...o }); anims.push(fade(o.id, { dur: T.in, at: T.out })); continue; }
    objects.push({ ...was, shown: true });
    const props = changes(was, o);
    if (Object.keys(props).length) anims.push(become(o.id, props, { dur: T.move }));
  }
  for (const [key, o] of a) if (!b.has(key)) { objects.push({ ...o, id: key, shown: true }); anims.push(fade(key, { to: 0, dur: T.out })); }
  return { fig: framedB4(figOf(sheet, id, objects, anims), state, compact), trackers: {}, formulas: [] };
}

export function marksOf(state, key) {
  const drawn = objectsFor(state, {}).objects.map((o) => o.id);
  return drawn.filter((id) => id === key || id.startsWith(`${key}.`) || id.startsWith(`${key}|`) || id.includes(`|${key}.`));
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

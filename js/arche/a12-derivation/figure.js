/**
 * Pattern A12, drawing: pictures and the moves between them, as mu-fig/1 descriptions (js/core/fig), drawn by the
 * chain form of the derivation-tree figure type (js/figure/derivation-tree/chain.js). Pure. The same contract as
 * A11's figure.js:
 *
 *   figureKey(state, { compact })                         -> string
 *   pictureOf(state, { compact, thumb, formulas })        -> { fig, trackers, formulas }   formulas: the ids it wants
 *   transition(prev | null, state, { compact, formulas }) -> { fig, trackers, formulas }
 *   trackersOf() -> {}   freeOf() -> null   marksOf(state, lineId) -> the marks that stand for a line
 *   figureFaults(lesson, { formulas }) -> can every node be drawn, on every sheet, in both languages
 *
 * The room hands in the compiled formulas it has fetched (assets/formulas/<id>.json); until they arrive a line is
 * written out in words, and the picture names the formulas it wants. A step's sides arrive from the sides of the
 * line it transforms (fromCopy, term by term). A stamp is the wide picture without its words.
 */
import { validateFig, fade, draw, become, fromCopy } from '../../core/fig/index.js';
import { FIG_INKS } from '../../figure/_core/inks.js';
import { objectsOf, sizeOf } from '../../figure/derivation-tree/chain.js';
import { compile, stateFor } from './state.js';

const FORMAT = 'mu-fig/1';
// The room may enlarge this short, wide sheet about 1.82 times at 1440: 12 units keeps its words under 22 px there.
const TEXT = Object.freeze({ wide: 12, compact: 12 });
const MARGIN = 12;
const WIDE_MIN_EM = 52;
const PHONE_W = 376;
const STATIC = new Set(['id', 'kind', 'shown']);
const T = Object.freeze({ out: 0.3, move: 0.6, in: 0.45 });
const list = (v) => (Array.isArray(v) ? v : []);

export const trackersOf = () => ({});
export const freeOf = () => null;

const wanted = (state) => [...new Set(state.rows.filter((r) => r.formula && !r.plain).map((r) => r.formula))];

function dataOf(state, { compact = false, formulas = {} } = {}) {
  return { rows: state.rows, example: state.example, exampleTitle: state.exampleTitle, faultMark: state.faultMark, formulas: formulas ?? {}, compact };
}

/** The sheet: the drawing plus a margin; the phone's never wider than PHONE_W. */
function sheetOf(state, { compact = false, formulas } = {}) {
  const size = compact ? TEXT.compact : TEXT.wide;
  const width = PHONE_W - 2 * MARGIN;
  const need = sizeOf(dataOf(state, { compact, formulas }), { size, width });
  // A wide sheet at least WIDE_MIN_EM of its words wide, the drawing centred: the room fits a short derivation by
  // its width, and a narrower sheet would draw its words over 22 px on a large screen.
  // The phone's sheet is PHONE_W at every node: a narrower one for a short derivation was scaled up to the stage
  // width and drew the same label at another size than the next node's (X17).
  const w = compact ? PHONE_W : Math.max(need.w + 2 * MARGIN, WIDE_MIN_EM * size);
  if (compact && need.w > width + 0.5) throw new RangeError(`A12: the phone's derivation needs ${need.w} units; the phone has ${width}`);
  // The box is the whole sheet inside its margin: a wide sheet sets each line's rule flush right against it.
  return { size: { w: Math.round(w), h: Math.round(need.h + 2 * MARGIN) }, box: { x: MARGIN, y: MARGIN, w: Math.round(w) - 2 * MARGIN, h: need.h }, text: size, width };
}

export function figureKey(state, { compact = false } = {}) {
  return JSON.stringify([compact, state.node, state.lang, state.rows.map((r) => [r.id, r.pencil, r.focus, r.fault, r.tag, r.plain]), state.example.map((e) => [e.id, e.pencil, e.focus])]);
}

const figOf = (sheet, id, objects, anims) => ({
  format: FORMAT, id, size: { ...sheet.size }, trackers: {}, data: { tables: {} }, objects, derives: [], beats: [{ id: 'move', anims, hold: anims.length ? 0.1 : 0 }],
});

function objectsFor(state, { compact = false, thumb = false, formulas } = {}) {
  const sheet = sheetOf(state, { compact, formulas });
  const objects = objectsOf(dataOf(state, { compact, formulas }), sheet.box, { size: sheet.text, width: sheet.width });
  return { sheet, objects: thumb ? objects.filter((o) => o.kind !== 'text') : objects };
}

/**
 * On the phone the room shows a tall sheet in a window that scrolls (PATTERN-CONTRACT.md): the node's own rows
 * (in focus, at fault, or its example items) are what the window is brought to, from their row marks.
 */
function lookOf(state, objects, size) {
  const own = new Set([...state.rows.filter((r) => r.focus || r.fault).map((r) => `row-${r.id}.num`), ...state.example.filter((e) => e.focus).map((e) => `ex-${e.id}`)]);
  const ys = objects.filter((o) => own.has(o.id)).map((o) => o.y);
  return ys.length ? { y0: Math.max(0, Math.min(...ys) - size * 3), y1: Math.max(...ys) + size * 2 } : null;
}

export function pictureOf(state, { compact = false, thumb = false, formulas } = {}) {
  const { sheet, objects } = objectsFor(state, { compact: compact && !thumb, thumb, formulas });
  const id = thumb ? 'a12-thumb' : compact ? 'a12-compact' : 'a12';
  const look = compact && !thumb ? lookOf(state, objects, sheet.text) : null;
  return { fig: figOf(sheet, id, objects.map((o) => ({ ...o, shown: true })), []), trackers: {}, formulas: wanted(state), ...(look ? { look } : {}) };
}

function changes(a, b) {
  const props = {};
  for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) if (!STATIC.has(k) && a[k] !== b[k] && b[k] !== undefined) props[k] = b[k];
  return props;
}

const entry = (o, at) => (o.kind === 'path' && o.fill === undefined ? draw(o.id, { dur: T.in, at }) : fade(o.id, { dur: T.in, at }));

/** For a term of a new line: the same term of the line it transforms, when that line is drawn already. */
function sourceOf(o, state, drawn) {
  const dot = o.id.indexOf('.');
  if (o.kind !== 'term' || dot < 0) return null;
  const formula = o.id.slice(0, dot); const term = o.id.slice(dot + 1);
  const row = state.rows.find((r) => r.formula === formula);
  for (const cited of list(row?.cites)) {
    const from = `${state.rows.find((r) => r.id === cited)?.formula}.${term}`;
    if (drawn.has(from)) return from;
  }
  return null;
}

/** One beat: what stays moves (become), a new line's sides arrive from the line it transforms, the rest fades in. */
export function transition(prev, state, { compact = false, formulas } = {}) {
  const { sheet, objects: B } = objectsFor(state, { compact, formulas });
  const id = compact ? 'a12-compact' : 'a12';
  if (!prev) return { fig: figOf(sheet, id, B.map((o) => ({ ...o })), B.map((o) => entry(o, 0))), trackers: {}, formulas: wanted(state) };
  const a = new Map(objectsFor(prev, { compact, formulas }).objects.map((o) => [o.id, o]));
  const b = new Set(B.map((o) => o.id));
  const objects = []; const anims = [];
  for (const o of B) {
    const was = a.get(o.id);
    if (was && was.kind === o.kind) {
      objects.push({ ...was, shown: true });
      const props = changes(was, o);
      if (Object.keys(props).length) anims.push(become(o.id, props, { dur: T.move }));
      continue;
    }
    objects.push({ ...o });
    const from = sourceOf(o, state, a);
    anims.push(from ? fromCopy(from, o.id, { dur: T.move, at: T.out }) : entry(o, T.out));
  }
  for (const [key, o] of a) if (!b.has(key)) { objects.push({ ...o, id: key, shown: true }); anims.push(fade(key, { to: 0, dur: T.out })); }
  return { fig: figOf(sheet, id, objects, anims), trackers: {}, formulas: wanted(state) };
}

export function marksOf(state, key, { formulas } = {}) {
  const row = state.rows.find((r) => r.id === key);
  return objectsFor(state, { formulas }).objects.map((o) => o.id).filter((id) => id.startsWith(`row-${key}.`) || id === `row-${key}` || (row?.formula && id.startsWith(`${row.formula}.`)));
}

/** Every node's picture, solved and not, on each sheet and in each language: valid and inside its sheet. */
export function figureFaults(lesson, { formulas } = {}) {
  const out = [];
  let compiled;
  try { compiled = compile(lesson); } catch (e) { return [{ code: 'lesson-figure', id: '', message: String(e.message) }]; }
  for (const node of list(lesson.reason?.nodes)) {
    for (const lang of lesson.languages ?? ['en']) {
      for (const solved of node.act ? [false, true] : [false]) {
        const state = stateFor(lesson, compiled, node.id, { lang, solved });
        for (const [compact, thumb] of [[false, false], [true, false], [false, true]]) {
          const where = `${lang} ${thumb ? 'thumbnail' : compact ? 'compact' : 'wide'}`;
          try {
            const { fig } = pictureOf(state, { compact, thumb, formulas });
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

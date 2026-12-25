/**
 * Pattern A9, drawing: pictures and the moves between them, as mu-fig/1 descriptions (js/core/fig), drawn by
 * the frequency-tree figure type (js/figure/frequency-tree). Pure. The same contract as A3's figure.js:
 *
 *   figureKey(state, { compact })               -> string
 *   pictureOf(state, { compact, thumb })        -> { fig, trackers, formulas, look? }
 *   transition(prev | null, state, { compact }) -> { fig, trackers, formulas }
 *   trackersOf() -> {}   freeOf() -> null   marksOf(state, id) -> the marks that stand for a group
 *   figureFaults(lesson) -> can every node be drawn, on every sheet, in both languages
 *
 * A stamp is the wide picture without its words. On the phone the outline is taller than the stage: `look`
 * tells the room's window which rows a node is about.
 */
import { validateFig, fade, draw, become } from '../../core/fig/index.js';
import { FIG_INKS } from '../../figure/_core/inks.js';
import { objectsOf, sheetOf } from '../../figure/frequency-tree/model.js';
import { pictureGaps } from '../../figure/_core/node.js';
import { pictureOf as groupPicture, rootOf } from '../../figure/frequency-tree/wide.js';
import { compile, stateFor } from './state.js';
import { cropToDrawn, textOutside, withPlate } from '../_shared/crop.js';

const FORMAT = 'mu-fig/1';
const TEXT = Object.freeze({ wide: 13, compact: 12 });
const STATIC = new Set(['id', 'kind', 'shown']);
const T = Object.freeze({ out: 0.3, move: 0.6, in: 0.45 });

export const trackersOf = () => ({});
export const freeOf = () => null;

const dataOf = (state, compact) => ({ compact, title: state.title, columns: state.columns, boxes: state.boxes, lines: state.lines, focal: state.focal ?? null, withhold: state.withhold === true });

/**
 * The wide sheet is the lesson's one frame (state.frame: the largest node's sheet), the tree centred in it inside a
 * quiet plate: every node is drawn at one scale, so a word keeps one size on screen from node to node.
 */
const framed = (fig, state) => (state.frame ? withPlate(cropToDrawn(fig, { margin: 6, minW: state.frame.w, minH: state.frame.h })) : fig);

export function figureKey(state, { compact = false } = {}) {
  return JSON.stringify([compact, state.node, state.lang, state.tree, state.focus, state.boxes.map((b) => [b.shown, b.value, b.focus, b.changed]), state.lines.map((l) => l.text)]);
}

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

/** The rows a node is about on the phone: its focus groups, else the newest rows shown, else the whole. */
function lookOf(state, sheet, objects) {
  const ids = new Set(state.focus.length ? state.focus : state.boxes.filter((b) => b.shown).map((b) => b.id));
  const ys = objects.filter((o) => o.kind === 'path' && ids.has(o.id)).flatMap((o) => [...o.d.matchAll(/[ML][\d.]+ ([\d.]+)/g)].map((m) => Number(m[1])));
  const lines = objects.filter((o) => o.id.startsWith('line.')).map((o) => o.y);
  const all = [...ys, ...lines];
  if (!all.length) return { y0: 0, y1: sheet.size.h };
  return { y0: Math.max(0, Math.min(...all) - 24), y1: Math.min(sheet.size.h, Math.max(...all) + 12) };
}

export function pictureOf(state, { compact = false, thumb = false } = {}) {
  const { sheet, objects } = objectsFor(state, { compact: compact && !thumb, thumb });
  const id = thumb ? 'a9-thumb' : compact ? 'a9-compact' : 'a9';
  const fig = figOf(sheet, id, objects.map((o) => ({ ...o, shown: true })), []);
  return { fig: compact || thumb ? fig : framed(fig, state), trackers: {}, formulas: [], ...(compact && !thumb ? { look: lookOf(state, sheet, objects) } : {}) };
}

function changes(a, b) {
  const props = {};
  for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) if (!STATIC.has(k) && a[k] !== b[k] && b[k] !== undefined) props[k] = b[k];
  return props;
}

const entry = (o, at) => (o.kind === 'path' && o.fill === undefined ? draw(o.id, { dur: T.in, at }) : fade(o.id, { dur: T.in, at }));

/** One beat: what stays moves or changes (become), what is new arrives, what has gone fades out. */
export function transition(prev, state, { compact = false } = {}) {
  const { sheet, objects: B } = objectsFor(state, { compact });
  const id = compact ? 'a9-compact' : 'a9';
  const end = pictureOf(state, { compact }).fig;
  const keep = (fig) => (compact ? fig : { ...fig, size: end.size, view: end.view, objects: [...end.objects.filter((o) => o.id === 'plate.frame'), ...fig.objects] });
  if (!prev) return { fig: keep(figOf(sheet, id, B.map((o) => ({ ...o })), B.map((o) => entry(o, 0)))), trackers: {}, formulas: [] };
  const a = new Map(objectsFor(prev, { compact }).objects.map((o) => [o.id, o]));
  const b = new Set(B.map((o) => o.id));
  const objects = []; const anims = [];
  for (const o of B) {
    const was = a.get(o.id);
    if (!was || was.kind !== o.kind) { objects.push({ ...o }); anims.push(entry(o, T.out)); continue; }
    objects.push({ ...was, shown: true });
    const props = changes(was, o);
    if (Object.keys(props).length) anims.push(become(o.id, props, { dur: T.move }));
  }
  for (const [key, o] of a) if (!b.has(key)) { objects.push({ ...o, id: key, shown: true }); anims.push(fade(key, { to: 0, dur: T.out })); }
  return { fig: keep(figOf(sheet, id, objects, anims)), trackers: {}, formulas: [] };
}

/**
 * Groups drawn without a picture, reported, never decorated (docs/research/39): a group in pencil, or one whose
 * count an act asks for (its share would give the answer away).
 */
export function gapsOf(state, lang = state.lang) {
  const whole = rootOf({ boxes: state.boxes })?.count ?? 0;
  return pictureGaps(state.boxes.map((b) => ({ id: b.id, family: 'quantity', picture: groupPicture(b, whole) })), lang);
}

export function marksOf(state, key) {
  const drawn = new Set(objectsFor(state, {}).objects.map((o) => o.id));
  return [key, `${key}.edge`, `${key}.label`, `${key}.count`].filter((x) => drawn.has(x));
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

/**
 * Pattern B8, drawing: pictures and the moves between them as mu-fig/1 descriptions (js/core/fig). Pure.
 *
 *   figureKey(state, { compact })               -> string
 *   pictureOf(state, { compact, thumb })        -> { fig, trackers, formulas }
 *   transition(prev | null, state, { compact }) -> one beat: a step down the ladder zooms the same marks (become)
 *   trackersOf(state) freeOf(state) marksOf(state, id)
 *   figureFaults(lesson) -> can every node be drawn on every sheet, in both languages, inside its sheet
 *
 * A stamp is the wide picture without its words.
 */
import { validateFig, fade, draw, become } from '../../core/fig/index.js';
import { FIG_INKS } from '../../figure/_core/inks.js';
import { objectsOf } from './sheet.js';
import { compile, stateFor } from './state.js';

const FORMAT = 'mu-fig/1';
const TEXT = Object.freeze({ wide: 13, compact: 12 });
const STATIC = new Set(['id', 'kind', 'shown']);
const T = Object.freeze({ out: 0.3, move: 0.7, in: 0.45 });

export const trackersOf = () => ({});
export const freeOf = () => null;

export function figureKey(state, { compact = false } = {}) {
  return JSON.stringify([compact, state.node, state.lang, state.view, state.solved, state.parts.map((p) => p.id), state.sites.map((s) => [s.id, s.label, s.lit]), state.span, state.brackets, state.face, state.size, state.rungs.map((r) => [r.label, r.here, r.lit])]);
}

const figOf = (size, id, objects, anims) => ({ format: FORMAT, id, size: { ...size }, trackers: {}, data: { tables: {} }, objects, derives: [], beats: [{ id: 'move', anims, hold: anims.length ? 0.1 : 0 }] });

function objectsFor(state, { compact = false, thumb = false } = {}) {
  const { size, objects } = objectsOf(state, { compact, size: compact ? TEXT.compact : TEXT.wide });
  return { size, objects: thumb ? objects.filter((o) => o.kind !== 'text') : objects };
}

export function pictureOf(state, { compact = false, thumb = false } = {}) {
  const { size, objects } = objectsFor(state, { compact: compact && !thumb, thumb });
  return { fig: figOf(size, thumb ? 'b8-thumb' : compact ? 'b8-compact' : 'b8', objects.map((o) => ({ ...o, shown: true })), []), trackers: {}, formulas: [] };
}

function changes(a, b) {
  const props = {};
  for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) if (!STATIC.has(k) && a[k] !== b[k] && b[k] !== undefined) props[k] = b[k];
  return props;
}
const entry = (o, at) => (o.kind === 'path' && o.fill === undefined ? draw(o.id, { dur: T.in, at }) : fade(o.id, { dur: T.in, at }));

export function transition(prev, state, { compact = false } = {}) {
  const { size, objects: B } = objectsFor(state, { compact });
  const id = compact ? 'b8-compact' : 'b8';
  if (!prev) return { fig: figOf(size, id, B.map((o) => ({ ...o })), B.map((o) => entry(o, 0))), trackers: {}, formulas: [] };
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
  for (const [key, o] of a) {
    if (b.has(key)) continue;
    objects.push({ ...o, id: key, shown: true });
    anims.push(fade(key, { to: 0, dur: T.out }));
  }
  return { fig: figOf(size, id, objects, anims), trackers: {}, formulas: [] };
}

export function marksOf(state, key) {
  const drawn = new Set(objectsFor(state, {}).objects.map((o) => o.id));
  return [key, `part.${key}`, `site.${key}`, `site.${key}.word`, `rung.${key}`, `rung.dot.${key}`, `key.${key}`].filter((x) => drawn.has(x));
}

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
          const { fig } = pictureOf(state, { compact, thumb });
          const errors = validateFig(fig, { inks: FIG_INKS });
          const outside = fig.objects.filter((o) => o.kind === 'text' && (o.y - o.size < 0 || o.y > fig.size.h || o.x < 0 || o.x > fig.size.w));
          if (errors.length || outside.length) out.push({ code: 'lesson-figure', id: node.id, message: `${where}: ${errors[0]?.message ?? `"${outside[0].id}" is off the sheet`}` });
        }
      }
    }
  }
  return out;
}

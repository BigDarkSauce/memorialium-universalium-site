/**
 * Pattern B7, drawing: pictures and the moves between them, as mu-fig/1 descriptions (js/core/fig), drawn by the
 * circuit-loop figure type (js/figure/circuit-loop). Pure. The same contract as A4's figure.js:
 *
 *   figureKey(state, { compact })               -> string
 *   pictureOf(state, { compact, thumb })        -> { fig, trackers, formulas, look? }
 *   transition(prev | null, state, { compact }) -> { fig, trackers, formulas }
 *   trackersOf() -> {}   freeOf() -> null   marksOf(state, id) -> the marks that stand for a part or a reading
 *   figureFaults(lesson) -> can every node be drawn, on every sheet, in both languages
 *
 * A stamp is the wide picture without its words. Joining a part moves it from its exploded place into the loop.
 */
import { validateFig, fade, draw, become } from '../../core/fig/index.js';
import { FIG_INKS } from '../../figure/_core/inks.js';
import { objectsOf, sheetOf } from '../../figure/circuit-loop/model.js';
import { compile, stateFor } from './state.js';

const FORMAT = 'mu-fig/1';
const TEXT = Object.freeze({ wide: 14, compact: 12 });
const STATIC = new Set(['id', 'kind', 'shown']);
const T = Object.freeze({ out: 0.3, move: 0.7, in: 0.45 });

export const trackersOf = () => ({});
export const freeOf = () => null;

const dataOf = (state, compact) => ({ compact, parts: state.parts, wires: state.wires, readouts: state.readouts, ledger: state.ledger, caption: state.caption });

export function figureKey(state, { compact = false } = {}) {
  return JSON.stringify([compact, state.node, state.lang, state.case, state.focus, state.parts.map((p) => [p.id, p.placed, p.fault ?? null]), state.wires.map((w) => w.joined), state.readouts.map((r) => [r.id, r.hidden, r.value]), state.ledger?.lines ?? null]);
}

const figOf = (sheet, id, objects, anims) => ({
  format: FORMAT, id, size: { ...sheet.size }, trackers: {}, data: { tables: {} }, objects, derives: [], beats: [{ id: 'move', anims, hold: anims.length ? 0.1 : 0 }],
});

function objectsFor(state, { compact = false, thumb = false } = {}) {
  const size = compact ? TEXT.compact : TEXT.wide;
  const data = dataOf(state, compact);
  const sheet = sheetOf(data, { size });
  const objects = objectsOf(data, sheet, { size });
  return { sheet, objects: thumb ? objects.flatMap((o) => stampMark(o, size)) : objects };
}

/** A stamp has no words: a reading stands as a bar as long as its line (an asked one in the accent), so two
 *  nodes that differ only in what they read still draw differently. */
function stampMark(o, size) {
  if (o.kind !== 'text') return [o];
  if (!/^(read|ledger)\./.test(o.id)) return [];
  const w = Math.max(12, o.text.length * size * 0.5);
  return [{ id: o.id, kind: 'line', x: o.x, y: o.y - size * 0.35, x2: o.x + w, y2: o.y - size * 0.35, ink: o.ink === 'accent-ink' ? 'accent' : 'ink-2', width: 4 }];
}

/** The part of the phone's sheet a node is about: the loop, and the readings when one is asked. */
function lookOf(state, sheet) {
  const asked = state.readouts.some((r) => r.hidden || r.focus);
  return asked ? { y0: Math.max(0, sheet.geo.box.y0 - 70), y1: sheet.size.h } : { y0: 0, y1: Math.min(sheet.size.h, sheet.geo.box.y1 + 90) };
}

export function pictureOf(state, { compact = false, thumb = false } = {}) {
  const { sheet, objects } = objectsFor(state, { compact: compact && !thumb, thumb });
  const id = thumb ? 'b7-thumb' : compact ? 'b7-compact' : 'b7';
  return { fig: figOf(sheet, id, objects.map((o) => ({ ...o, shown: true })), []), trackers: {}, formulas: [], ...(compact && !thumb ? { look: lookOf(state, sheet) } : {}) };
}

function changes(a, b) {
  const props = {};
  for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) if (!STATIC.has(k) && a[k] !== b[k] && b[k] !== undefined) props[k] = b[k];
  return props;
}

const entry = (o, at) => (o.kind === 'path' && o.fill === undefined ? draw(o.id, { dur: T.in, at }) : fade(o.id, { dur: T.in, at }));

/** One beat: what stays moves (a part flies into its place, a wire inks in), what is new arrives, what has gone fades. */
export function transition(prev, state, { compact = false } = {}) {
  const { sheet, objects: B } = objectsFor(state, { compact });
  const id = compact ? 'b7-compact' : 'b7';
  if (!prev) return { fig: figOf(sheet, id, B.map((o) => ({ ...o })), B.map((o) => entry(o, 0))), trackers: {}, formulas: [] };
  const a = new Map(objectsFor(prev, { compact }).objects.map((o) => [o.id, o]));
  const b = new Set(B.map((o) => o.id));
  const objects = []; const anims = [];
  for (const o of B) {
    const was = a.get(o.id);
    if (!was || was.kind !== o.kind || (was.fill === undefined) !== (o.fill === undefined)) { objects.push({ ...o }); anims.push(entry(o, T.out)); continue; }
    objects.push({ ...was, shown: true });
    const props = changes(was, o);
    if (Object.keys(props).length) anims.push(become(o.id, props, { dur: T.move }));
  }
  for (const [key, o] of a) if (!b.has(key)) { objects.push({ ...o, id: key, shown: true }); anims.push(fade(key, { to: 0, dur: T.out })); }
  return { fig: figOf(sheet, id, objects, anims), trackers: {}, formulas: [] };
}

export function marksOf(state, key) {
  const drawn = objectsFor(state, {}).objects.map((o) => o.id);
  return drawn.filter((x) => x === `read.${key}` || x.startsWith(`${key}.`));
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

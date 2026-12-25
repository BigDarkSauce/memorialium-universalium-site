/**
 * Pattern C1, drawing: pictures and the moves between them, as mu-fig/1 descriptions (js/core/fig). Pure. The same
 * contract as B5's figure.js:
 *
 *   figureKey(state, { compact })               -> string
 *   pictureOf(state, { compact, thumb })        -> { fig, trackers, formulas }
 *   transition(prev | null, state, { compact }) -> { fig, trackers, formulas }
 *   trackersOf() -> {}   freeOf() -> null   marksOf(state, key) -> []
 *   figureFaults(lesson) -> can every node be drawn, on every sheet, in both languages
 *
 * A plate's marks carry the plate's id, so a step on the same plate moves what stays and a new plate fades in.
 * The plate's label stands at the top. A stamp is the wide picture without its words, with the node's place in the
 * lesson marked by a pip under it, so no two stamps are alike.
 */
import { validateFig, fade, draw, become, parsePath, boxOfPath } from '../../core/fig/index.js';
import { FIG_INKS } from '../../figure/_core/inks.js';
import { compile, stateFor } from './state.js';
import { kindOf } from './model.js';
import { sheet, widthOf } from './draw.js';

const FORMAT = 'mu-fig/1';
const STATIC = new Set(['id', 'kind', 'shown']);
const T = Object.freeze({ out: 0.3, move: 0.6, in: 0.45 });
const LABEL_H = 30;

export const trackersOf = () => ({});
export const freeOf = () => null;
export const marksOf = () => [];


function laidOut(state, { compact = false, thumb = false } = {}) {
  const plate = state.plateData;
  const kind = kindOf(plate);
  if (!kind) throw new RangeError(`no plate "${state.plate}" to draw`);
  const s = sheet(compact && !thumb);
  const drawn = kind.draw(plate, { step: state.step, lang: state.lang, compact: compact && !thumb, hide: state.hide, show: state.show });
  const objects = [];
  objects.push({ id: `${plate.id}.label`, kind: 'text', x: s.pad, y: s.pad + 14, text: state.label.toUpperCase(), size: s.note, anchor: 'start', ink: 'ink-3', weight: 700, role: 'note' });
  objects.push({ id: `${plate.id}.rule`, kind: 'line', x: s.pad, y: s.pad + 22, x2: s.w - s.pad, y2: s.pad + 22, ink: 'rule', width: 0.75 });
  for (const o of drawn.objects) objects.push(shift({ ...o, id: `${plate.id}.${o.id}` }, LABEL_H));
  // A kind may reserve room for later steps; the picture is no taller than what it draws (the stage fits a sheet whole,
  // so empty rows would only shrink the plate: rule X7).
  let h = Math.min(drawn.h + LABEL_H, Math.ceil(bottomOf(objects) + s.pad));
  if (thumb) {
    const n = state.count ?? 1;
    for (let i = 0; i < n; i += 1) objects.push({ id: `pip${i}`, kind: 'dot', x: s.pad + 8 + i * 14, y: h + 4, r: i === state.index ? 5 : 2.5, ink: i === state.index ? 'accent' : 'rule' });
    h += 16;
  }
  return { size: { w: s.w, h: Math.ceil(h) }, objects: thumb ? objects.filter((o) => o.kind !== 'text') : objects };
}

/** How far down the marks reach. */
function bottomOf(objects) {
  let y = 0;
  for (const o of objects) {
    if (o.kind === 'text') y = Math.max(y, o.y + o.size * 0.35);
    else if (o.kind === 'dot') y = Math.max(y, o.y + o.r);
    else if (o.kind === 'line') y = Math.max(y, o.y, o.y2);
    else if (o.kind === 'path') { const b = boxOfPath(parsePath(o.d)); y = Math.max(y, b.y + b.h); }
  }
  return y;
}

function shift(o, dy) {
  if (o.kind === 'text' || o.kind === 'dot') return { ...o, y: o.y + dy };
  if (o.kind === 'line') return { ...o, y: o.y + dy, y2: o.y2 + dy };
  if (o.kind === 'path') return { ...o, d: shiftPath(o.d, dy) };
  return o;
}

/** Moves every y of an absolute path (M L H V C Q A Z) down by dy. */
function shiftPath(d, dy) {
  const toks = d.match(/[MLHVCQAZ]|-?\d*\.?\d+(?:e-?\d+)?/gi) ?? [];
  const out = []; let cmd = ''; let k = 0;
  const yAt = { M: [1], L: [1], C: [1, 3, 5], Q: [1, 3], A: [6], V: [0], H: [] };
  const arity = { M: 2, L: 2, C: 6, Q: 4, A: 7, V: 1, H: 1, Z: 0 };
  for (const t of toks) {
    if (/^[A-Z]$/i.test(t)) { cmd = t.toUpperCase(); k = 0; out.push(cmd); continue; }
    const n = Number(t); const pos = k % (arity[cmd] || 1);
    out.push(String(Math.round(((yAt[cmd] ?? []).includes(pos) ? n + dy : n) * 100) / 100));
    k += 1;
  }
  return out.join(' ').replace(/ ([MLHVCQAZ]) /g, ' $1').replace(/^([MLHVCQAZ]) /, '$1');
}

export function figureKey(state, { compact = false } = {}) {
  return JSON.stringify([compact, state.node, state.lang, state.solved, state.plate, state.step]);
}

const figOf = (size, id, objects, anims) => ({
  format: FORMAT, id, size: { ...size }, trackers: {}, data: { tables: {} }, objects, derives: [], beats: [{ id: 'move', anims, hold: anims.length ? 0.1 : 0 }],
});

export function pictureOf(state, { compact = false, thumb = false } = {}) {
  const { size, objects } = laidOut(state, { compact, thumb });
  return { fig: figOf(size, thumb ? 'c1-thumb' : compact ? 'c1-compact' : 'c1', objects.map((o) => ({ ...o, shown: true })), []), trackers: {}, formulas: [] };
}

function changes(a, b) {
  const props = {};
  for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) if (!STATIC.has(k) && a[k] !== b[k] && b[k] !== undefined) props[k] = b[k];
  return props;
}
const entry = (o, at) => (o.kind === 'path' && o.fill === undefined ? draw(o.id, { dur: T.in, at }) : fade(o.id, { dur: T.in, at }));

/** One beat: what stays moves (become), what is new arrives, what has gone fades out. It ends on pictureOf(state). */
export function transition(prev, state, { compact = false } = {}) {
  const end = laidOut(state, { compact });
  const id = compact ? 'c1-compact' : 'c1';
  if (!prev) return { fig: figOf(end.size, id, end.objects.map((o) => ({ ...o })), end.objects.map((o) => entry(o, 0))), trackers: {}, formulas: [] };
  const a = new Map(laidOut(prev, { compact }).objects.map((o) => [o.id, o]));
  const b = new Set(end.objects.map((o) => o.id));
  const objects = []; const anims = [];
  for (const o of end.objects) {
    const was = a.get(o.id);
    if (!was || was.kind !== o.kind) { objects.push({ ...o }); anims.push(entry(o, T.out)); continue; }
    objects.push({ ...was, shown: true });
    const props = changes(was, o);
    if (Object.keys(props).length) anims.push(become(o.id, props, { dur: T.move }));
  }
  for (const [key, o] of a) if (!b.has(key)) { objects.push({ ...o, id: key, shown: true }); anims.push(fade(key, { to: 0, dur: T.out })); }
  return { fig: figOf(end.size, id, objects, anims), trackers: {}, formulas: [] };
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
          const where = `${lang} ${thumb ? 'stamp' : compact ? 'phone' : 'wide'}`;
          try {
            const { fig } = pictureOf(state, { compact, thumb });
            const errors = validateFig(fig, { inks: FIG_INKS });
            const outside = fig.objects.filter((o) => o.kind === 'text' && (o.y - o.size < 0 || o.y > fig.size.h + 1 || o.x - (o.anchor === 'end' ? widthOf(o.text, o.size) : o.anchor === 'middle' ? widthOf(o.text, o.size) / 2 : 0) < -1
              || o.x + (o.anchor === 'start' ? widthOf(o.text, o.size) : o.anchor === 'middle' ? widthOf(o.text, o.size) / 2 : 0) > fig.size.w + 1));
            if (errors.length || outside.length) out.push({ code: 'lesson-figure', id: node.id, message: `${where}: ${errors[0] ? `${errors[0].path} ${errors[0].message}` : `"${outside[0].id}" (${outside[0].text}) is off the sheet`}` });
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

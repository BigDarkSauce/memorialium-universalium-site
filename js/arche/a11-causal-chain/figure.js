/**
 * Pattern A11, drawing: pictures and the moves between them, as mu-fig/1 descriptions (js/core/fig), drawn by
 * the causal-chain figure type (js/figure/causal-chain). Pure. The same contract as B6's and A7's figure.js:
 *
 *   figureKey(state, { compact })               -> string
 *   pictureOf(state, { compact, thumb })        -> { fig, trackers, formulas }
 *   transition(prev | null, state, { compact }) -> { fig, trackers, formulas }
 *   trackersOf() -> {}   freeOf() -> null   marksOf(state, varId) -> the marks that stand for a variable
 *   figureFaults(lesson) -> can every node be drawn, on every sheet, in both languages
 *
 * The wide sheet runs across: the whole chain from the first node, with what is not yet shown in pencil, so its
 * size and every box's place are the same at every node. The phone's sheet runs down and holds only what is
 * shown. A stamp is the wide picture without its words.
 */
import { validateFig, fade, draw, become } from '../../core/fig/index.js';
import { FIG_INKS } from '../../figure/_core/inks.js';
import { objectsOf, sizeOf, linkPoints } from '../../figure/causal-chain/model.js';
import { runAnims } from '../../figure/_core/connect-motion.js';
import { compile, stateFor } from './state.js';
import { hasPictures, pictureFor } from './figure-pictures.js';
import { cropToDrawn, textOutside, withPlate, WIDE_ASPECT } from '../_shared/crop.js';

/** The wide sheet follows what is drawn (unnamed variables leave no slot), never below 70% of the full chain. */
const fitted = (fig, compact) => (compact ? withPlate(cropToDrawn(fig, { margin: 8, only: 'y', width: PHONE_W }))
  : cropToDrawn(fig, { margin: 8, aspect: WIDE_ASPECT }));
/** The phone's view keeps one width over the lesson (the widest chain fits it), so every node is drawn at one scale. */
const PHONE_W = 310;

const FORMAT = 'mu-fig/1';
const TEXT = Object.freeze({ wide: 13, compact: 12 });
const MARGIN = 12;
const PHONE_MAX_W = 376;
const PHONE_MIN_W = 210;     // 374 / 210 × 12 is about 21 px: a narrower sheet would blow 12-unit words past 22 px
const STATIC = new Set(['id', 'kind', 'shown']);
const T = Object.freeze({ out: 0.3, move: 0.6, in: 0.45 });

export const trackersOf = () => ({});
export const freeOf = () => null;

function dataOf(state, { compact = false, fold = false } = {}) {
  // Each shown variable carries its instrument (figure-pictures.js), bound to the direction the model computes.
  const picSlot = hasPictures(state.lesson);
  const vars = picSlot ? state.vars.map((v) => ({ ...v, picture: pictureFor(state.lesson, v) })) : state.vars;
  // The wide sheet writes its signs a fifth larger than its words; the phone's sheet, which the room may
  // enlarge up to 22 px, writes them at word size.
  return compact
    ? { orient: 'down', perRow: 2, minBoxW: Math.round(0.9 * (PHONE_MIN_W - 2 * MARGIN)), picSlot, vars, links: state.links }
    // An unnamed variable keeps its place but is not drawn; the one the open act asks about stands as its "?".
    : { orient: 'across', signScale: 1.2, picSlot, vars: [...vars, ...(state.pencil ?? []).map((v) => ((state.hidden ?? []).includes(v.id) ? { ...v, asked: true } : v))], links: state.links, layoutLinks: state.layoutLinks, fold: Boolean(fold), ...(fold?.aspect ? { aspect: fold.aspect } : {}) };
}

/** The sheet: the drawing plus a margin; the phone's never narrower than PHONE_MIN_W, the drawing centred on it. */
function sheetOf(state, { compact = false, fold = false } = {}) {
  const text = compact ? TEXT.compact : TEXT.wide;
  const need = sizeOf(dataOf(state, { compact, fold }), { size: text });
  const w = compact ? Math.max(PHONE_MIN_W, need.w + 2 * MARGIN) : need.w + 2 * MARGIN;
  if (compact && w > PHONE_MAX_W) throw new RangeError(`A11: the phone's chain needs ${need.w} units; the phone has ${PHONE_MAX_W - 2 * MARGIN}`);
  return { size: { w, h: need.h + 2 * MARGIN }, box: { x: (w - need.w) / 2, y: MARGIN, w: need.w, h: need.h }, text };
}

/**
 * Fold the wide chain into two bands when the room's stage (`room`, its safe box in px) would draw the one band so
 * small that its words drop under their size, and the folded one reads larger. Never on a phone's sheet.
 */
// Under this scale the flat chain draws its words below their ceiling (15 px for 13-unit labels), while a step that
// shows a few boxes is drawn at it: the sizes would differ across the run (X17). Folded, they meet the ceiling again.
const FOLD_BELOW = 15 / 13;
export function foldFor(state, { compact = false, room } = {}) {
  if (compact || !(room?.w > 0 && room?.h > 0)) return false;
  const at = (sheet) => Math.min(room.w / sheet.size.w, room.h / sheet.size.h);
  const flat = at(sheetOf(state));
  if (flat >= FOLD_BELOW) return false;
  const fold = { aspect: Math.round((room.w / room.h) * 100) / 100 };
  return at(sheetOf(state, { fold })) > flat + 0.05 ? fold : false;
}

export function figureKey(state, { compact = false, room } = {}) {
  return JSON.stringify([compact, foldFor(state, { compact, room }) || false, state.node, state.lang, state.hidden, state.run ?? null, state.links.map((l) => [l.id, l.onPath === true])]);
}

const figOf = (sheet, id, objects, anims) => ({
  format: FORMAT, id, size: { ...sheet.size }, trackers: {}, data: { tables: {} }, objects, derives: [], beats: [{ id: 'move', anims, hold: anims.length ? 0.1 : 0 }],
});

function objectsFor(state, { compact = false, thumb = false, fold = false } = {}) {
  const sheet = sheetOf(state, { compact, fold });
  const objects = objectsOf({ ...dataOf(state, { compact, fold }), dirShapes: thumb }, sheet.box, { size: sheet.text });
  return { sheet, objects: thumb ? objects.filter((o) => o.kind !== 'text') : objects };
}

export function pictureOf(state, { compact = false, thumb = false, room } = {}) {
  const fold = !thumb && foldFor(state, { compact, room });
  const { sheet, objects } = objectsFor(state, { compact: compact && !thumb, thumb, fold });
  const id = thumb ? 'a11-thumb' : compact ? 'a11-compact' : 'a11';
  // A connector's moving parts (token, pulse) and an untravelled trail stay hidden at rest.
  const fig = figOf(sheet, id, (thumb ? ownOf(state, objects) : objects).map((o) => ({ ...o, shown: o.shown !== false })), []);
  return { fig: thumb ? cropToDrawn(fig, { margin: 6 }) : fitted(fig, compact), trackers: {}, formulas: [] };
}

/**
 * A step's stamp in the reasoning graph shows that step's own boxes and the links that touch them, cropped to them:
 * the whole chain at stamp size is the same unreadable strip at every step, so no stamp told its step apart.
 */
function ownOf(state, objects) {
  const many = (v) => (Array.isArray(v) ? v : []);
  const focus = new Set(many(state.focus));
  if (!focus.size) return objects;
  const links = many(state.links).filter((l) => focus.has(l.from) || focus.has(l.to));
  const keep = [...new Set([...focus, ...links.flatMap((l) => [l.from, l.to])]), ...links.map((l) => l.id)];
  return objects.filter((o) => keep.some((k) => o.id === k || o.id.startsWith(`${k}.`)));
}

function changes(a, b) {
  const props = {};
  for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) if (!STATIC.has(k) && a[k] !== b[k] && b[k] !== undefined) props[k] = b[k];
  return props;
}

const entry = (o, at) => (o.kind === 'path' && o.fill === undefined ? draw(o.id, { dur: T.in, at }) : fade(o.id, { dur: T.in, at }));
const shownAt = (o) => o.shown !== false;
const RIDE = 0.6;      // one link's token ride; a run's links ride layer by layer, cause before effect

/**
 * The run's motion: the ↑/↓ token rides each link the run newly passes along, layer after layer, and leaves its
 * trail (js/figure/_core/connect-motion.js). Under reduced motion the stage jumps to the end: trails without travel.
 */
function rides(prev, state, compact, fold = false) {
  const was = new Set((prev?.links ?? []).filter((l) => l.ran).map((l) => l.id));
  const fresh = state.links.filter((l) => l.ran && !was.has(l.id));
  if (!fresh.length) return { anims: [], ids: new Set() };
  const { sheet } = objectsFor(state, { compact, fold });
  const pts = linkPoints(dataOf(state, { compact, fold }), sheet.box, { size: sheet.text });
  const layer = new Map([...state.vars, ...(state.pencil ?? [])].map((v) => [v.id, v.layer ?? 0]));
  const first = Math.min(...fresh.map((l) => layer.get(l.from) ?? 0));
  const anims = fresh.filter((l) => pts[l.id]).map((l) => runAnims({ id: l.id, type: 'causes', sign: l.sign, points: pts[l.id] }, { dur: RIDE, at: T.out + T.move + (layer.get(l.from) - first) * RIDE }));
  return { anims, ids: new Set(fresh.map((l) => `${l.id}.trail`)) };
}

/** One beat: what stays moves (become), what is new arrives, what has gone fades out, and a new run rides its links. */
export function transition(prev, state, { compact = false, room } = {}) {
  const fold = foldFor(state, { compact, room });
  const { sheet, objects: B } = objectsFor(state, { compact, fold });
  const id = compact ? 'a11-compact' : 'a11';
  const end = pictureOf(state, { compact, room }).fig;
  const framed = (fig) => (compact ? withPlate({ ...fig, size: end.size, view: end.view }) : { ...fig, size: end.size, view: end.view });
  const ride = rides(prev, state, compact, fold);
  const arrive = (o, at) => (shownAt(o) && !ride.ids.has(o.id) ? [entry(o, at)] : []);
  if (!prev) return { fig: framed(figOf(sheet, id, B.map((o) => ({ ...o })), [...B.flatMap((o) => arrive(o, 0)), ...ride.anims])), trackers: {}, formulas: [] };
  const a = new Map(objectsFor(prev, { compact, fold }).objects.map((o) => [o.id, o]));
  const b = new Set(B.map((o) => o.id));
  const objects = []; const anims = [];
  for (const o of B) {
    const was = a.get(o.id);
    if (!was || was.kind !== o.kind) { objects.push({ ...o, shown: false }); anims.push(...arrive(o, T.out)); continue; }
    objects.push({ ...was, shown: shownAt(was) });
    const props = changes(was, o);
    if (Object.keys(props).length) anims.push(become(o.id, props, { dur: T.move }));
    if (!shownAt(was) && shownAt(o) && !ride.ids.has(o.id)) anims.push(fade(o.id, { dur: T.in, at: T.out }));
    if (shownAt(was) && !shownAt(o)) anims.push(fade(o.id, { to: 0, dur: T.out }));
  }
  for (const [key, o] of a) if (!b.has(key) && shownAt(o)) { objects.push({ ...o, id: key, shown: true }); anims.push(fade(key, { to: 0, dur: T.out })); }
  return { fig: framed(figOf(sheet, id, objects, [...anims, ...ride.anims])), trackers: {}, formulas: [] };
}

export function marksOf(state, key) {
  const drawn = new Set(objectsFor(state, {}).objects.map((o) => o.id));
  return [key, `${key}.label`].filter((id) => drawn.has(id));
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

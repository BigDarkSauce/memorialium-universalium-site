/**
 * Pattern A8, drawing: pictures and the moves between them, as mu-fig/1 descriptions (js/core/fig), drawn by
 * the gradient-wall figure type (js/figure/gradient-wall). Pure. The same contract as A3's figure.js:
 *
 *   figureKey(state, { compact })               -> string
 *   pictureOf(state, { compact, thumb })        -> { fig, trackers, formulas, look? }
 *   transition(prev | null, state, { compact }) -> { fig, trackers, formulas }
 *   trackersOf(state)   freeOf(state)   marksOf(state, id) -> the marks that stand for a layer or a side
 *   figureFaults(lesson) -> can every node be drawn, on every sheet, in both languages
 *
 * A stamp is the wide picture without its words. At a node that lets the learner drag a layer's thickness, a
 * number line under the drawing carries the slider (docs/rebuild/PATTERN-CONTRACT.md, free values).
 */
import { validateFig, fade, draw, become } from '../../core/fig/index.js';
import { FIG_INKS } from '../../figure/_core/inks.js';
import { objectsOf, sheetOf } from '../../figure/gradient-wall/model.js';
import { objectsOf as lineObjects, derivesOf as lineDerives } from '../../figure/number-line/model.js';
import { ridesOf } from '../../figure/_core/instruments/rides.js';
import { compile, stateFor } from './state.js';
import { layerPicture } from './figure-pictures.js';

const FORMAT = 'mu-fig/1';
/**
 * The wide sheet's text is sized for a laptop: at 1024 its smallest text, fitted to the stage, stays at the 12 px
 * floor, so the room keeps the wide sheet there; at 13 it fell under it and the room took the phone's column,
 * leaving empty bands of 13 to 22% beside it (X7) and drawing labels at two sizes over the run (X17).
 */
const TEXT = Object.freeze({ wide: 15, compact: 12 });
const STATIC = new Set(['id', 'kind', 'shown', 'free']);
const T = Object.freeze({ out: 0.3, move: 0.6, in: 0.45 });
/** The marker is a finger's size on the phone's sheet (drawn near 1:1 there): 44 across; 24 on the wide one. */
const SLIDER = Object.freeze({ id: 'thick', tracker: 'thick', side: 90, r: { wide: 12, compact: 22 } });

export const trackersOf = (state) => (state?.free ? { [SLIDER.tracker]: state.free.value } : {});
export function freeOf(state) {
  const f = state?.free;
  return f ? { markId: `${SLIDER.id}.marker`, param: f.param, min: f.min, max: f.max, step: f.step } : null;
}

const dataOf = (state, compact) => ({
  compact, sides: state.sides, drive: state.drive, reach: state.reach, profile: state.profile, way: state.way, flux: state.flux, rate: state.rate,
  layers: state.layers.map((l) => ({ ...l, picture: l.shown ? layerPicture(l, state.lang) : null })),
  fluxRate: state.fluxRate, fluxMax: state.fluxMax, fluxRan: state.fluxRan, focal: state.focal,
});

export function figureKey(state, { compact = false } = {}) {
  return JSON.stringify([compact, state.node, state.lang, state.focus, state.focal, state.fluxRan, state.layers.map((l) => [l.shown, l.thickness, l.words.length, l.share]), state.profile, state.way, state.flux, state.rate,
    state.free ? [state.free.value, state.free.tried] : null]);
}

const figOf = (sheet, id, objects, anims, extra = {}) => ({
  format: FORMAT, id, size: { ...sheet.size }, trackers: extra.trackers ?? {}, data: { tables: {} }, objects, derives: extra.derives ?? [], beats: [{ id: 'move', anims, hold: anims.length ? 0.1 : 0 }],
});

function sliderOf(state, sheet, size, compact) {
  const f = state.free;
  const r = compact ? SLIDER.r.compact : SLIDER.r.wide;
  const box = { x: SLIDER.side, y: sheet.size.h + 4, w: sheet.size.w - 2 * SLIDER.side, h: r + size + 10 };
  const band = 4 + box.h + r + size + 8;
  const data = { min: f.min, max: f.max, ticks: [...new Set([f.min, f.base, f.max])], value: f.value, r };
  const objects = lineObjects(data, box, { id: SLIDER.id, ink: 'accent', label: `${f.label} ${f.value}`, labelInk: 'ink', size, free: { tracker: SLIDER.tracker, step: f.step, label: f.label } });
  const derives = lineDerives(data, box, { id: SLIDER.id, tracker: SLIDER.tracker, template: `${f.label} {v}` });
  // The flux the dragged thickness gives, under the slider: on a phone the room's window shows the slider's band,
  // not the drawing's head, so the readout must stand where the learner's finger is.
  if (!f.tried || !state.flux) return { objects, derives, size: { w: sheet.size.w, h: sheet.size.h + band } };
  const y = box.y + box.h + r + size * 2.4;
  objects.push({ id: `${SLIDER.id}.flux`, kind: 'text', x: sheet.size.w / 2, y, text: state.flux, size, anchor: 'middle', weight: 700, ink: 'accent-ink' });
  return { objects, derives, size: { w: sheet.size.w, h: sheet.size.h + band + size * 1.6 } };
}

function objectsFor(state, { compact = false, thumb = false } = {}) {
  const size = compact ? TEXT.compact : TEXT.wide;
  const data = dataOf(state, compact);
  const sheet = sheetOf(data, { size });
  const objects = objectsOf(data, sheet, { size });
  if (state.free && !thumb) {
    const s = sliderOf(state, sheet, size, compact);
    return { sheet: { ...sheet, size: s.size }, objects: [...objects, ...s.objects], derives: s.derives };
  }
  return { sheet, objects: thumb ? objects.filter((o) => o.kind !== 'text') : objects, derives: [] };
}

export function pictureOf(state, { compact = false, thumb = false } = {}) {
  const { sheet, objects, derives } = objectsFor(state, { compact: compact && !thumb, thumb });
  const id = thumb ? 'a8-thumb' : compact ? 'a8-compact' : 'a8';
  const trackers = thumb ? {} : trackersOf(state);
  // The pipe's beads and an untravelled trail stay hidden at rest.
  return { fig: figOf(sheet, id, objects.map((o) => ({ ...o, shown: o.shown !== false })), [], { trackers, derives }), trackers, formulas: [] };
}

/** The flux: it runs (beads, then its trail) at the node where the model computes it for the learner. */
const edgesOf = (state) => (state?.way ? [{ id: 'arrow', type: 'flows-into', ran: Boolean(state.fluxRan), rate: state.fluxRate, maxRate: state.fluxMax, provenance: 'computed' }] : []);
const shownAt = (o) => o.shown !== false;

function changes(a, b) {
  const props = {};
  for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) if (!STATIC.has(k) && a[k] !== b[k] && b[k] !== undefined) props[k] = b[k];
  return props;
}

const entry = (o, at) => (o.kind === 'path' && o.fill === undefined ? draw(o.id, { dur: T.in, at }) : fade(o.id, { dur: T.in, at }));

/** One beat: what stays moves (become), what is new arrives, what has gone fades out. */
export function transition(prev, state, { compact = false } = {}) {
  const { sheet, objects: B, derives } = objectsFor(state, { compact });
  const id = compact ? 'a8-compact' : 'a8';
  const trackers = trackersOf(state);
  const ride = ridesOf(edgesOf(prev), edgesOf(state), B, { at: T.out + T.move });
  const arrive = (o, at) => (shownAt(o) && !o.in && !ride.ids.has(o.id) ? [entry(o, at)] : []);
  if (!prev) return { fig: figOf(sheet, id, B.map((o) => ({ ...o })), [...B.flatMap((o) => arrive(o, 0)), ...ride.anims], { trackers, derives }), trackers, formulas: [] };
  const a = new Map(objectsFor(prev, { compact }).objects.map((o) => [o.id, o]));
  const b = new Set(B.map((o) => o.id));
  const objects = []; const anims = [];
  // A member of a group (the slider's line, ticks and words) moves with its group: only the group is animated.
  for (const o of B) {
    const was = a.get(o.id);
    if (!was || was.kind !== o.kind) { objects.push({ ...o, shown: o.in ? shownAt(o) : false }); anims.push(...arrive(o, T.out)); continue; }
    objects.push({ ...was, ...(o.free ? { free: o.free } : {}), shown: shownAt(was) });
    const props = changes(was, o);
    if (Object.keys(props).length && !o.in) anims.push(become(o.id, props, { dur: T.move }));
    if (!shownAt(was) && shownAt(o) && !ride.ids.has(o.id)) anims.push(fade(o.id, { dur: T.in, at: T.out }));
    if (shownAt(was) && !shownAt(o)) anims.push(fade(o.id, { to: 0, dur: T.out }));
  }
  anims.push(...ride.anims);
  for (const [key, o] of a) {
    if (b.has(key) || !shownAt(o)) continue;
    const { free: _gone, ...rest } = o;
    objects.push({ ...rest, id: key, shown: true });
    if (!o.in) anims.push(fade(key, { to: 0, dur: T.out }));
  }
  return { fig: figOf(sheet, id, objects, anims, { trackers, derives }), trackers, formulas: [] };
}

export function marksOf(state, key) {
  const drawn = new Set(objectsFor(state, {}).objects.map((o) => o.id));
  return [key, `${key}.word`, `${key}.lead`, `side.${key}`, `side.${key}.label`].filter((x) => drawn.has(x));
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

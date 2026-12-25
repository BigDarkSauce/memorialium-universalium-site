/**
 * Pattern A5, drawing: pictures and the moves between them, as mu-fig/1 descriptions (js/core/fig), drawn by
 * the state-cycle figure type (js/figure/state-cycle). Pure. The same contract as A4's figure.js:
 *
 *   figureKey(state, { compact })               -> string
 *   pictureOf(state, { compact, thumb })        -> { fig, trackers, formulas, look? }
 *   transition(prev | null, state, { compact }) -> { fig, trackers, formulas }
 *   trackersOf() -> {}   freeOf() -> null   marksOf(state, id) -> the marks that stand for a leg, corner or readout
 *   figureFaults(lesson) -> can every node be drawn, on every sheet, in both languages
 *
 * Temperature runs from absolute zero, so the area under a leg is its heat. A stamp is the wide picture without
 * its words.
 */
import { validateFig, fade, draw, become } from '../../core/fig/index.js';
import { FIG_INKS } from '../../figure/_core/inks.js';
import { objectsOf, sheetOf } from '../../figure/state-cycle/model.js';
import { LEG_TYPE } from '../../figure/state-cycle/model.js';
import { ridesOf } from '../../figure/_core/instruments/rides.js';
import { compile, stateFor } from './state.js';
import { cornerPicture } from './figure-pictures.js';

const FORMAT = 'mu-fig/1';
/**
 * The wide sheet's text is sized for a laptop: at 1024 its smallest text, fitted to the stage, stays at the 12 px
 * floor (15 × 664 / 800), so the room keeps the wide sheet there instead of the phone's tall column, which left
 * empty bands of 22% at both sides (X7).
 */
const TEXT = Object.freeze({ wide: 15, compact: 12 });
const STATIC = new Set(['id', 'kind', 'shown']);
const T = Object.freeze({ out: 0.3, move: 0.6, in: 0.45 });
const SUB = '₀₁₂₃₄₅₆₇₈₉';
const list = (v) => (Array.isArray(v) ? v : []);

export const trackersOf = () => ({});
export const freeOf = () => null;

function dataOf(state, compact) {
  const ys = state.corners.map((c) => c.y);
  const xs = [...new Set(state.corners.map((c) => c.x))].sort((a, b) => a - b);
  const top = Math.max(...ys); const low = Math.min(...ys);
  const yMax = Math.ceil((top * 1.15) / 100) * 100;
  const hiddenY = new Set(state.corners.filter((c) => c.hidden).map((c) => c.y));
  const tickLabel = (v, sym) => (state.values && !hiddenY.has(v) ? String(Math.round(v)) : sym);
  const at = new Map(state.corners.map((c) => [c.id, c]));
  const areas = state.areas.map((a) => {
    if (a.loop) return { ...a, poly: list(state.loop).map((id) => state.legs.find((l) => l.id === id)).map((l) => [at.get(l.from).x, at.get(l.from).y]) };
    const leg = state.legs.find((l) => l.id === a.under);
    const p = at.get(leg.from); const q = at.get(leg.to);
    return { ...a, poly: [[p.x, 0], [p.x, p.y], [q.x, q.y], [q.x, 0]] };
  });
  return {
    compact,
    xLabel: state.axes.x.label?.[state.lang] ?? state.axes.x.label?.en,
    yLabel: state.axes.y.label?.[state.lang] ?? state.axes.y.label?.en,
    yMax,
    yTicks: [{ v: 0, label: '0' }, { v: low, label: tickLabel(low, 'TC') }, { v: top, label: tickLabel(top, 'TH') }],
    xMarks: xs.map((v, i) => ({ v, label: `s${SUB[i + 1] ?? i + 1}` })),
    corners: compact ? state.corners : state.corners.map((c) => ({ ...c, picture: c.shown ? cornerPicture(state, c) : null })),
    legs: state.legs, areas, readouts: state.readouts, key: compact ? [] : list(state.key), focal: state.focal,
  };
}

export function figureKey(state, { compact = false } = {}) {
  return JSON.stringify([compact, state.node, state.lang, state.case, state.moved, state.focus, state.corners.map((c) => [c.id, c.shown, c.value, c.x]), state.legs.map((l) => [l.id, l.shown, l.ran]), state.areas.map((a) => [a.id, a.shown]), state.readouts.map((r) => r.text)]);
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

/** The part of the phone's sheet a node is about: the readouts when it asks one, else the loop and its axes. */
function lookOf(state, sheet) {
  const asksReadout = state.readouts.some((r) => r.focus || r.text.endsWith('?'));
  const { geo } = sheet;
  if (asksReadout && state.readouts.length) return { y0: Math.max(0, geo.py0 + geo.ph * 0.35), y1: sheet.size.h };
  return { y0: 0, y1: Math.min(sheet.size.h, geo.py1 + 60) };
}

export function pictureOf(state, { compact = false, thumb = false } = {}) {
  const { sheet, objects } = objectsFor(state, { compact: compact && !thumb, thumb });
  const id = thumb ? 'a5-thumb' : compact ? 'a5-compact' : 'a5';
  // A leg's pulse and an untravelled trail stay hidden at rest.
  return { fig: figOf(sheet, id, objects.map((o) => ({ ...o, shown: o.shown !== false })), []), trackers: {}, formulas: [], ...(compact && !thumb ? { look: lookOf(state, sheet) } : {}) };
}

const edgesOf = (state) => (state?.legs ?? []).map((l) => ({ id: l.id, type: LEG_TYPE[l.law] ?? 'transitions-to', ran: Boolean(l.ran) }));
const shownAt = (o) => o.shown !== false;

function changes(a, b) {
  const props = {};
  for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) if (!STATIC.has(k) && a[k] !== b[k] && b[k] !== undefined) props[k] = b[k];
  return props;
}

const entry = (o, at) => ((o.kind === 'path' && o.fill === undefined) || o.kind === 'line' ? draw(o.id, { dur: T.in, at }) : fade(o.id, { dur: T.in, at }));

/** One beat: what stays moves (become), what is new arrives, what has gone fades out. */
export function transition(prev, state, { compact = false } = {}) {
  const { sheet, objects: B } = objectsFor(state, { compact });
  const id = compact ? 'a5-compact' : 'a5';
  // The legs the learner's act brought ride once round the loop, in its order, and leave their trails.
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
  return [`${key}.line`, `${key}.head`, `${key}.label`, `c${key}.dot`, `c${key}.label`, `c${key}.value`, `${key}.read`, `${key}.area`].filter((x) => drawn.has(x));
}

/** Every node's picture, solved and not, on each sheet and in each language: valid and inside its sheet. */
export function figureFaults(lesson) {
  const out = [];
  let compiled;
  try { compiled = compile(lesson); } catch (e) { return [{ code: 'lesson-figure', id: '', message: String(e.message) }]; }
  for (const node of lesson.reason?.nodes ?? []) {
    for (const lang of lesson.languages ?? ['en']) {
      for (const solved of node.act ? [false, true] : [false]) {
        let state;
        try { state = stateFor(lesson, compiled, node.id, { lang, solved }); } catch (e) {
          if (!(e instanceof RangeError)) throw e;
          out.push({ code: 'lesson-figure', id: node.id, message: e.message });
          continue;
        }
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

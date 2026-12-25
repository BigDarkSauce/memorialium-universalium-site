/**
 * Pattern B6, drawing: pictures and the moves between them, as mu-fig/1 descriptions (js/core/fig), drawn by
 * the decision-tree figure type (js/figure/decision-tree). Pure. The same contract as B1's and A7's figure.js:
 *
 *   figureKey(state, { compact })               -> string
 *   pictureOf(state, { compact, thumb })        -> { fig, trackers, formulas }
 *   transition(prev | null, state, { compact }) -> { fig, trackers, formulas }
 *   trackersOf() -> {}   freeOf() -> null   marksOf(state, stepId) -> the marks that stand for a step
 *   figureFaults(lesson) -> can every node be drawn, on every sheet, in both languages
 *
 * A step's mark id is the step's id in every picture, and its row is fixed for the lesson, so a step never jumps.
 * The compact sheet and the thumbnail show a window of rows around what the node adds.
 */
import { validateFig, fade, draw, become } from '../../core/fig/index.js';
import { FIG_INKS } from '../../figure/_core/inks.js';
import { objectsOf, sizeOf } from '../../figure/decision-tree/model.js';
import { compile, stateFor } from './state.js';

const FORMAT = 'mu-fig/1';
const SHEETS = Object.freeze({
  wide: { size: { w: 960, h: 660 }, box: { x: 24, y: 12, w: 912, h: 636 }, text: 13, rows: Infinity },
  // The phone's stage is the same as B1's: a 376 by 230 sheet keeps 12 px words at 390 px wide.
  compact: { size: { w: 376, h: 230 }, box: { x: 10, y: 4, w: 356, h: 222 }, text: 12, rows: 6 },
  thumb: { size: { w: 160, h: 120 }, box: { x: 6, y: 6, w: 148, h: 108 }, text: 4, rows: 4 },
});
const STATIC = new Set(['id', 'kind', 'shown']);
const T = Object.freeze({ out: 0.3, move: 0.6, in: 0.45 });
const ISSUE = (words, kind) => words?.issue?.[kind] ?? kind;

export const trackersOf = () => ({});
export const freeOf = () => null;
const MARGIN = 14;
const MARGIN_Y = 6;
// A wide sheet at least this much wider than tall fills the landscape stage beside the card (about 1.8 at
// 1440 by 900; a sheet of 1.46 left bands of 13% at either side).
const WIDE_MIN = 2;
const WIDE_MAX_W = 1060;     // wider than this, 13-unit words fall under 12 px on a 1000 px stage
// The room's stage beside the card at 1440 by 900 (tools/shots-room.mjs), and the band its words must stay in.
const STAGE = Object.freeze({ w: 1016, h: 740 });
const PX = Object.freeze({ min: 12, max: 22 });
const pxAt = (w, h) => SHEETS.wide.text * Math.min(STAGE.w / w, STAGE.h / h);

/**
 * The rows a sheet lays out. The wide sheet takes the whole procedure (the steps not yet shown are pencil boxes),
 * so its size and every step's place are the same at every node. The phone's sheet and the stamp take only the
 * rows of what they draw, one after another: a step not yet shown leaves no empty row there.
 */
function packed(state, { thumb = false, compact = false } = {}) {
  const wide = !thumb && !compact;
  const away = thumb ? state.away ?? [] : [];
  const pencil = wide ? state.pencil ?? [] : [];
  const rows = [...new Set([...state.steps, ...away, ...pencil].map((s) => s.row))].sort((a, b) => a - b);
  const at = new Map(rows.map((r, i) => [r, i]));
  const move = (s) => ({ ...s, row: at.get(s.row) });
  return { ...state, rows: Math.max(1, rows.length), steps: state.steps.map(move), away: away.map(move), pencil: pencil.map(move) };
}

/**
 * The wide sheet is sized to what is drawn: the flow runs down as many columns as make it wider than tall, so it
 * fills a landscape stage, and never so many that its words would shrink under 12 px.
 */
function wideOf(state) {
  const base = { rows: { from: 0, to: state.rows }, steps: [...state.steps, ...(state.pencil ?? [])], marks: (state.marks ?? []).map((m) => ({ ...m, text: ISSUE(state.words, m.kind) })) };
  const options = [];
  for (let cols = 1; cols <= state.rows; cols += 1) {
    const s = sizeOf({ ...base, cols }, { size: SHEETS.wide.text });
    // A thin margin above and below: a row already holds the room under its box, so a flow of one row does not
    // stand in a band of empty sheet.
    const w = s.w + 2 * MARGIN; const h = s.h + 2 * MARGIN_Y;
    if (w > WIDE_MAX_W && options.length) break;
    options.push({ cols, size: { w, h }, box: { x: MARGIN, y: MARGIN_Y, w: s.w, h: s.h }, text: SHEETS.wide.text, rows: Infinity, px: pxAt(w, h) });
  }
  // The fewest columns whose words land between 12 and 22 px on the stage and that are wide enough for it;
  // else the fewest whose words land in that band; else the one nearest the band.
  const inBand = options.filter((o) => o.px >= PX.min && o.px <= PX.max);
  const off = (o) => (o.px > PX.max ? o.px - PX.max : o.px < PX.min ? PX.min - o.px : 0);
  return inBand.find((o) => o.size.w / o.size.h >= WIDE_MIN) ?? inBand[0] ?? [...options].sort((a, b) => off(a) - off(b))[0];
}

const PHONE_MAX_W = 376;     // the phone's stage is about 374 px wide: a wider sheet would shrink 12-unit words

/**
 * The phone's sheet is one width at every node (the phone's), so the room draws every node at one scale and a
 * label keeps one size over the run (X17); a flow narrower than the sheet draws its boxes wider until it spans
 * most of it (X7). Its height is the window of rows it shows.
 */
function compactOf(state) {
  const fixed = SHEETS.compact;
  const rows = windowOf(state, fixed);
  const m = 8;
  const base = { rows, steps: state.steps, marks: (state.marks ?? []).map((x) => ({ ...x, text: ISSUE(state.words, x.kind) })), cols: 1 };
  const room = PHONE_MAX_W - 2 * m;
  const natural = sizeOf(base, { size: fixed.text });
  if (natural.w > room) return fixed;
  // The widest boxes that still fit: a lone column takes most of the sheet, a flow with a side lane less.
  let minBoxW = 0; let s = natural;
  for (let k = SPAN; natural.w < room * SPAN && k > 0.3; k -= 0.05) {
    const t = sizeOf({ ...base, minBoxW: Math.round(k * room) }, { size: fixed.text });
    if (t.w <= room) { minBoxW = Math.round(k * room); s = t; break; }
  }
  // Rows of 36 keep six of them inside the phone's stage height at full size.
  const h = (rows.to - rows.from) * 36;
  const x = shapeCentred(state, base, minBoxW, { y: m, w: s.w, h }, fixed.text, PHONE_MAX_W, m);
  return { cols: 1, size: { w: PHONE_MAX_W, h: h + 2 * m }, box: { x, y: m, w: s.w, h }, text: fixed.text, rows: fixed.rows, ...(minBoxW ? { minBoxW } : {}) };
}

/** How far left and right a set of objects reaches: its shapes alone, and with its words (estimated as drawn here). */
function extentOf(objects) {
  const shapes = []; const all = [];
  for (const o of objects) {
    if (o.kind === 'path') {
      const xs = (o.d.match(/[ML]\s?-?[\d.]+/g) ?? []).map((t) => Number(t.replace(/[ML]\s?/, '')));
      shapes.push(...xs); all.push(...xs);
    } else if (o.kind === 'text') {
      const w = String(o.text).length * o.size * 0.56;
      const x0 = o.anchor === 'end' ? o.x - w : o.anchor === 'middle' ? o.x - w / 2 : o.x;
      all.push(x0, x0 + w);
    }
  }
  return { s0: Math.min(...shapes), s1: Math.max(...shapes), a0: Math.min(...all), a1: Math.max(...all) };
}

/**
 * Where the compact sheet's flow starts. A laptop draws this sheet enlarged, and a question's words are then held
 * to their role's size and drawn narrower than laid out: centred on its words, the flow would leave an empty band
 * where a question's words were reserved (X7 at 1024). So the shapes are centred, as far as the words at full size
 * (as a phone draws them) still stay on the sheet.
 */
function shapeCentred(state, base, minBoxW, box, size, W, m) {
  const words = state.words ?? {};
  const data = { ...base, ...(minBoxW ? { minBoxW } : {}), edges: state.edges, words: { yes: words.yes ?? 'yes', no: words.no ?? 'no' } };
  const fallback = Math.round((W - box.w) / 2);
  let e;
  try { e = extentOf(objectsOf(data, { x: 0, ...box }, { size })); } catch { return fallback; }
  if (![e.s0, e.s1, e.a0, e.a1].every(Number.isFinite)) return fallback;
  const want = (W - (e.s0 + e.s1)) / 2;
  const lo = m - e.a0; const hi = W - m - e.a1;
  return lo > hi ? fallback : Math.round(Math.min(hi, Math.max(lo, want)));
}
const SPAN = 0.85;           // of the phone's sheet a flow's boxes span at least, where they can

function sheetOf(compact, thumb, state) {
  if (thumb) return SHEETS.thumb;
  if (compact) return compactOf(state);
  return wideOf(state);
}

/** The rows a sheet shows: all of them, or a window that starts just above what the node adds. */
function windowOf(state, sheet) {
  if (state.rows <= sheet.rows) return { from: 0, to: Math.max(1, state.rows) };
  const focus = state.steps.filter((s) => s.focus).map((s) => s.row);
  const anchor = focus.length ? Math.min(...focus) : Math.min(...state.steps.map((s) => s.row), 0);
  const from = Math.max(0, Math.min(anchor - 1, state.rows - sheet.rows));
  return { from, to: from + sheet.rows };
}

function dataOf(state, { compact = false, thumb = false } = {}) {
  const sheet = sheetOf(compact, thumb, state);
  const words = state.words ?? {};
  return {
    ...(sheet.cols ? { cols: sheet.cols } : {}),
    ...(sheet.minBoxW ? { minBoxW: sheet.minBoxW } : {}),
    rows: windowOf(state, sheet),
    // A stamp keeps each label for its box's width (its words are not drawn), and shows the steps an act puts
    // away as faint boxes in their places, so it shows what the node asks without giving it away.
    steps: [
      ...state.steps,
      ...(thumb ? (state.away ?? []).map((s) => ({ ...s, dim: true })) : []),
      ...(!thumb && !compact ? (state.pencil ?? []).map((s) => ({ ...s, pencil: true })) : []),
    ],
    edges: state.edges.map((e) => ({ ...e, branch: thumb ? null : e.branch })),
    marks: thumb ? [] : state.marks.map((m) => ({ id: m.id, step: m.step, text: ISSUE(words, m.kind) })),
    words: { yes: words.yes ?? 'yes', no: words.no ?? 'no' },
  };
}

export function figureKey(state, { compact = false } = {}) {
  return JSON.stringify([compact, state.node, state.lang, state.hidden, state.run ?? null]);
}

const figOf = (sheet, id, objects, anims) => ({
  format: FORMAT, id, size: { ...sheet.size }, trackers: {}, data: { tables: {} }, objects, derives: [], beats: [{ id: 'move', anims, hold: anims.length ? 0.1 : 0 }],
});

function objectsFor(raw, opts) {
  const state = packed(raw, opts);
  const sheet = sheetOf(opts.compact, opts.thumb, state);
  return objectsOf(dataOf(state, opts), sheet.box, { size: sheet.text }).filter((o) => o.kind !== 'text' || (o.text !== '' && !opts.thumb));
}

/** How far right an object reaches (a text's width estimated as the figure engine lays it). */
const rightOf = (o) => (o.kind === 'path' ? Math.max(...(o.d.match(/[ML]([\d.]+) /g) ?? ['M0 ']).map((m) => Number(m.slice(1))))
  : o.kind === 'text' ? o.x + (o.anchor === 'start' ? 1 : o.anchor === 'middle' ? 0.5 : 0) * String(o.text).length * o.size * 0.56 : o.x + (o.r ?? 0));

/** A wide sheet ends where its drawing ends, plus its margin: no empty strip at the right (the room's band check). */
function trimmed(sheet, objects, wide) {
  if (!wide || !objects.length) return sheet;
  // Never so narrow that the room would draw its words over 22 px.
  const floor = Math.ceil((sheet.text * STAGE.w) / PX.max);
  const w = Math.min(sheet.size.w, Math.max(floor, Math.ceil(Math.max(...objects.map(rightOf)) + MARGIN)));
  return w < sheet.size.w ? { ...sheet, size: { ...sheet.size, w } } : sheet;
}

export function pictureOf(raw, { compact = false, thumb = false } = {}) {
  const state = packed(raw, { thumb, compact });
  const objects = objectsFor(state, { compact, thumb }).map((o) => ({ ...o, shown: true }));
  const sheet = trimmed(sheetOf(compact, thumb, state), objects, !compact && !thumb);
  return { fig: figOf(sheet, thumb ? 'b6-thumb' : compact ? 'b6-compact' : 'b6', objects, []), trackers: {}, formulas: [] };
}

function changes(a, b) {
  const props = {};
  for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) if (!STATIC.has(k) && a[k] !== b[k] && b[k] !== undefined) props[k] = b[k];
  return props;
}

const entry = (o, at) => (o.kind === 'path' && o.fill === undefined ? draw(o.id, { dur: T.in, at }) : fade(o.id, { dur: T.in, at }));

/** One beat: what stays moves (become), what is new arrives, what has gone fades out. */
export function transition(prev, state, { compact = false } = {}) {
  const B = objectsFor(state, { compact });
  // The end picture's sheet: a transition ends exactly on pictureOf(state).
  const sheet = trimmed(sheetOf(compact, false, packed(state, { compact })), B, !compact);
  const id = compact ? 'b6-compact' : 'b6';
  if (!prev) return { fig: figOf(sheet, id, B.map((o) => ({ ...o })), B.map((o) => entry(o, 0))), trackers: {}, formulas: [] };
  const a = new Map(objectsFor(prev, { compact }).map((o) => [o.id, o]));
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
  return { fig: figOf(sheet, id, objects, anims), trackers: {}, formulas: [] };
}

export function marksOf(state, key) {
  const drawn = new Set(objectsFor(state, {}).map((o) => o.id));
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
          try {
            const { fig } = pictureOf(state, { compact, thumb });
            const errors = validateFig(fig, { inks: FIG_INKS });
            const outside = fig.objects.filter((o) => o.kind === 'text' && (o.y - o.size < 0 || o.y > fig.size.h || o.x < 0 || o.x > fig.size.w));
            if (errors.length || outside.length) out.push({ code: 'lesson-figure', id: node.id, message: `${lang} ${thumb ? 'thumbnail' : compact ? 'compact' : 'wide'}: ${errors[0]?.message ?? `"${outside[0].id}" is off the sheet`}` });
          } catch (e) {
            if (!(e instanceof RangeError)) throw e;
            out.push({ code: 'lesson-figure', id: node.id, message: `${lang} ${thumb ? 'thumbnail' : compact ? 'compact' : 'wide'}: ${e.message}` });
          }
        }
      }
    }
  }
  return out;
}

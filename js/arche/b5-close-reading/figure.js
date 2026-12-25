/**
 * Pattern B5, drawing: pictures and the moves between them, as mu-fig/1 descriptions (js/core/fig), drawn by the
 * annotated-passage figure type (js/figure/annotated-passage). Pure. The same contract as B6's figure.js:
 *
 *   figureKey(state, { compact })               -> string
 *   pictureOf(state, { compact, thumb })        -> { fig, trackers, formulas }
 *   transition(prev | null, state, { compact }) -> { fig, trackers, formulas }
 *   trackersOf() -> {}   freeOf() -> null   marksOf(state, annotationId) -> the marks that stand for a span
 *   figureFaults(lesson) -> can every node be drawn, on every sheet, in both languages
 *
 * The wide sheet sets the whole passage with its glosses in the margin, as an edition does; a line's mark id is
 * the same in every picture, so nothing jumps. The phone's sheet shows the node's stanza with its glosses listed
 * under it (without their lemma: the wash shows the line); the stamp shows the stanza as wordless bars.
 */
import { validateFig, fade, draw, become } from '../../core/fig/index.js';
import { FIG_INKS } from '../../figure/_core/inks.js';
import { objectsOf, widthOf } from '../../figure/annotated-passage/model.js';
import { compile, stateFor } from './state.js';

const FORMAT = 'mu-fig/1';
// The phone's sheet is sized to its stanza, so the stage enlarges a short stanza instead of leaving it in a corner;
// it is never wider than the phone's stage (376), where 12-unit words would fall under 12 px.
const SHEETS = Object.freeze({ wide: { text: 13, margin: 14 }, compact: { text: 12, margin: 8, maxW: 376, advance: 0.42, glossAdvance: 0.47 }, thumb: { text: 4, margin: 6, w: 160, h: 120 } });
const PHONE_GLOSSES = 4;
// The room's stage beside the card at 1440 by 900 is about 1016 by 740 (1.37): a sheet a little narrower than that
// fits its height and leaves the narrow bands the room accepts.
const WIDE_ASPECT = 1.3;
const STATIC = new Set(['id', 'kind', 'shown']);
const T = Object.freeze({ out: 0.3, move: 0.6, in: 0.45 });

export const trackersOf = () => ({});
export const freeOf = () => null;

/** The lines a sheet shows: the whole passage (wide), or the node's stanza (the first for the whole poem). */
function windowOf(state) {
  const stanza = state.stanza ?? 1;
  return state.lines.filter((l) => l.stanza === stanza);
}

function dataOf(state, opts = {}) {
  const data = sheetData(state, opts);
  // The passage and its lemmas are drawn in the passage's language; a page in another language does not translate them.
  return state.passageLang && state.passageLang !== state.lang ? { ...data, lang: state.passageLang } : data;
}

function sheetData(state, { compact = false, thumb = false } = {}) {
  if (!compact && !thumb) return { lines: state.lines, marks: state.marks, glosses: [...state.glosses, ...(state.pencil ?? [])], letters: state.letters, place: 'margin', marginChars: state.marginChars ?? 0 };
  const lines = windowOf(state).map(({ dim, ...l }) => l);
  const on = new Set(lines.map((l) => l.n));
  const inside = (x) => on.has(x.line);
  let glosses = state.glosses.filter(inside);
  if (compact) glosses = [...glosses.filter((g) => g.focus), ...glosses.filter((g) => !g.focus)].slice(0, PHONE_GLOSSES).sort((a, b) => a.line - b.line).map(({ lemma, ...g }) => g);
  return { lines, marks: state.marks.filter(inside), glosses, letters: state.letters.filter(inside), place: thumb ? 'bars' : 'below' };
}

const OPEN = { x: 0, y: 0, w: 10000, h: 10000 };
const bottomOf = (objects) => Math.max(...objects.map((o) => (o.kind === 'text' ? o.y + o.size * 0.35 : o.kind === 'line' ? Math.max(o.y, o.y2) + (o.width ?? 0) / 2 : 0)));

/** The sheet and its objects: a wide or phone sheet sized to what it draws; a stamp of fixed size. */
function laidOut(state, { compact = false, thumb = false } = {}) {
  const data = dataOf(state, { compact, thumb });
  const sheet = thumb ? SHEETS.thumb : compact ? SHEETS.compact : SHEETS.wide;
  const m = sheet.margin;
  let objects = objectsOf(data, { x: m, y: m, w: OPEN.w, h: OPEN.h }, { id: 'p', size: sheet.text, ...(sheet.advance ? { advance: sheet.advance } : {}) });
  const h = sheet.h ?? Math.ceil(bottomOf(objects) + m);
  let w = sheet.w ?? Math.min(sheet.maxW ?? Infinity, Math.ceil(widthOf(data, { size: sheet.text, advance: sheet.advance, glossAdvance: sheet.glossAdvance }) + 2 * m));
  // The wide sheet is at least as wide as the stage beside the card is in proportion, with the margin column at its
  // right: the passage and its glosses fill the stage instead of standing in a band of empty sheet.
  // (Only the wide sheet: widened on the phone too, the passage stood in a band of empty sheet, X7.)
  if (sheet === SHEETS.wide && w < Math.ceil(h * WIDE_ASPECT)) { w = Math.ceil(h * WIDE_ASPECT); objects = objectsOf(data, { x: m, y: m, w: w - 2 * m, h: OPEN.h }, { id: 'p', size: sheet.text }); }
  // The phone draws the passage at its role's size, narrower than the stage: its line numbers stand at the sheet's
  // right edge, so the passage spans the sheet rather than leaving a band beside it (X7).
  // The number column (two figures) is added to the sheet's width, so a number never stands on a line or its rhyme letter.
  if (sheet === SHEETS.compact) w = Math.min(sheet.maxW, w + Math.ceil(sheet.text * 1.6));
  if (sheet === SHEETS.compact) objects = objectsOf(data, { x: m, y: m, w: w - 2 * m, h: OPEN.h }, { id: 'p', size: sheet.text, advance: sheet.advance, numbersRight: true });
  if (thumb && bottomOf(objects) > sheet.h) throw new RangeError(`the stamp of "${state.node}" does not fit its sheet`);
  return { size: { w, h }, objects: objects.filter((o) => !(thumb && o.kind === 'text')) };
}

export function figureKey(state, { compact = false } = {}) {
  return JSON.stringify([compact, state.node, state.lang, state.solved, state.glosses.length, state.letters.length]);
}

const figOf = (size, id, objects, anims) => ({
  format: FORMAT, id, size: { ...size }, trackers: {}, data: { tables: {} }, objects, derives: [], beats: [{ id: 'move', anims, hold: anims.length ? 0.1 : 0 }],
});

export function pictureOf(state, { compact = false, thumb = false } = {}) {
  const { size, objects } = laidOut(state, { compact, thumb });
  return { fig: figOf(size, thumb ? 'b5-thumb' : compact ? 'b5-compact' : 'b5', objects.map((o) => ({ ...o, shown: true })), []), trackers: {}, formulas: [] };
}

function changes(a, b) {
  const props = {};
  for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) if (!STATIC.has(k) && a[k] !== b[k] && b[k] !== undefined) props[k] = b[k];
  return props;
}

// A leader is an association, which never moves (docs/research/38, 43 R4b): it fades in with its gloss, never drawn along.
const entry = (o, at) => (o.kind === 'path' && o.fill === undefined && !o.id.includes('.lead.') ? draw(o.id, { dur: T.in, at }) : fade(o.id, { dur: T.in, at }));

/** One beat: what stays moves (become), what is new arrives, what has gone fades out. It ends on pictureOf(state). */
export function transition(prev, state, { compact = false } = {}) {
  const end = laidOut(state, { compact });
  const id = compact ? 'b5-compact' : 'b5';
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

export function marksOf(state, key) {
  const drawn = new Set(laidOut(state, {}).objects.map((o) => o.id));
  return [`p.g.${key}`, `p.w.${key}`].filter((id) => drawn.has(id));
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
            // Measured with the advance the sheet was sized with (the phone's tighter one).
            const adv = (o) => (!compact ? 0.56 : o.id.includes('.g.') ? SHEETS.compact.glossAdvance : SHEETS.compact.advance);
            const outside = fig.objects.filter((o) => o.kind === 'text' && (o.y - o.size < 0 || o.y > fig.size.h || o.x < 0 || o.x + (o.anchor === 'start' ? o.text.length * o.size * adv(o) : 0) > fig.size.w + 1));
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

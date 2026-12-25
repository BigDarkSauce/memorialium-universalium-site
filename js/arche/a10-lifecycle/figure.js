/**
 * Pattern A10, drawing: the lifecycle as the S4 textbook plate (js/figure/chart), from the layouts stored in
 * the lesson (written once at authoring time by tools/lesson-layouts.mjs with elk; never computed here). Pure.
 *
 *   figureKey(state, { compact })               -> string
 *   pictureOf(state, { compact, thumb })        -> { fig, trackers, formulas }
 *   transition(prev | null, state, { compact }) -> { fig, trackers, formulas }   S4's figOf: what changed eases over
 *   trackersOf() -> {}   freeOf() -> null   marksOf(state, id) -> the marks that stand for a stage or a move
 *   figureFaults(lesson) -> can every node be drawn, on every sheet, in both languages
 *
 * A single-region chart's region head repeats the machine's title under it: it is not drawn. A stamp is the
 * plate without its words.
 */
import { validateFig } from '../../core/fig/index.js';
import { FIG_INKS } from '../../figure/_core/inks.js';
import { pictureOf as plate, figOf, markOf } from '../../figure/chart/model.js';
import { chartHash } from '../../figure/chart/layout.js';
import { compile, stateFor } from './state.js';
import { glyphObjects } from './glyphs.js';

export const trackersOf = () => ({});
export const freeOf = () => null;

const sheetOf = (state, compact) => state.layouts?.[compact ? 'compact' : 'wide'] ?? null;

const dataOf = (state, compact) => ({
  chart: state.chart, layout: sheetOf(state, compact), lang: state.lang, active: state.active, visited: state.visited,
  taken: state.taken, diff: [], summary: state.summary,
});

export function figureKey(state, { compact = false } = {}) {
  return JSON.stringify([compact, state.node, state.lang, [...state.active], [...state.visited].sort(), state.taken]);
}

/** The region head that only repeats the machine's title (one region: the root itself). */
const repeatsTitle = (state) => {
  const root = state.chart.machine;
  return root.type === 'parallel' ? null : `region-${String(root.id).replaceAll('.', '-')}.t0`;
};

/**
 * Marks of the stages and moves no node has shown yet. The plate (js/figure/chart) draws them in pencil, which in a
 * lifecycle gives the whole cycle away before it is asked; A10 leaves them out instead: the cycle grows as it is told.
 */
function unseenMarks(state, compact) {
  const layout = sheetOf(state, compact);
  const ids = Object.keys(layout?.states ?? {}).filter((id) => !state.visited.has(id)).map(markOf.state);
  const keys = Object.keys(layout?.edges ?? {}).filter((k) => !state.visited.has(k)).map(markOf.edge);
  return [...ids, ...keys];
}

function shaped(state, fig, thumb, compact = false) {
  const drop = repeatsTitle(state);
  const unseen = unseenMarks(state, compact && !thumb);
  const hidden = (id) => unseen.some((m) => id === m || id.startsWith(`${m}.`));
  const objects = fig.objects.filter((o) => o.id !== drop && !(thumb && o.kind === 'text') && !hidden(o.id));
  return { ...fig, id: thumb ? 'a10-thumb' : fig.id, objects: [...objects, ...organisms(state, compact && !thumb, unseen)] };
}

/** On the wide plate each shown stage carries a small drawing of the organism at that stage, over its box. */
function organisms(state, compact, unseen) {
  const glyphs = state.glyphs ?? {};
  if (compact) return [];
  const layout = sheetOf(state, false);
  return Object.entries(layout?.states ?? {}).filter(([id]) => Object.hasOwn(glyphs, id) && !unseen.includes(markOf.state(id))).flatMap(([id, b]) => (
    glyphObjects(glyphs[id], b.x + b.w / 2, b.y - 5, { id: `glyph-${safe(id)}`, ink: state.active.has(id) ? 'accent' : 'ink-2' })));
}

function safe(s) { return String(s).replaceAll('.', '-'); }

/**
 * The part of the phone's column a node is about: the stage it lights, with room around it (the contract's
 * `look`, in sheet units), so the room's window opens on it and not on the top. The moves a node marks may run
 * the whole column (a recap marks the whole cycle), so they do not widen the window.
 */
export function lookOf(state, fig) {
  const own = [...state.active].map((id) => `state-${safe(id)}`);
  const ys = fig.objects.filter((o) => o.kind === 'text' && own.some((p) => o.id.startsWith(`${p}.`))).flatMap((o) => [o.y - o.size, o.y]);
  if (!ys.length) return { y0: 0, y1: fig.size.h };
  return { y0: Math.max(0, Math.min(...ys) - 70), y1: Math.min(fig.size.h, Math.max(...ys) + 50) };
}

export function pictureOf(state, { compact = false, thumb = false } = {}) {
  const data = dataOf(state, compact && !thumb);
  if (!data.layout) throw new RangeError(`no stored ${compact ? 'compact' : 'wide'} layout for ${state.lang}`);
  const fig = shaped(state, plate(data).fig, thumb, compact);
  return { fig, trackers: {}, formulas: [], ...(compact && !thumb ? { look: lookOf(state, fig) } : {}) };
}

export function transition(prev, state, { compact = false } = {}) {
  const next = dataOf(state, compact);
  if (!next.layout) throw new RangeError(`no stored layout for ${state.lang}`);
  const fig = shaped(state, figOf(prev && prev.lang === state.lang ? dataOf(prev, compact) : null, next), false, compact);
  return { fig, trackers: {}, formulas: [], ...(compact ? { look: lookOf(state, fig) } : {}) };
}

export function marksOf(state, key) {
  const drawn = new Set(pictureOf(state, {}).fig.objects.map((o) => o.id));
  return [markOf.state(key), markOf.edge(key), `${markOf.edge(key)}.head`].filter((x) => drawn.has(x));
}

/** Every stored layout is the one its language's chart was laid out from (the plate's own hash). */
export function layoutFaults(lesson, chartFor) {
  const out = [];
  for (const lang of ['en', 'ru']) {
    for (const sheet of ['wide', 'compact']) {
      const L = lesson.model?.layouts?.[lang]?.[sheet];
      if (!L || L.format !== 'mu-chart-layout/1') { out.push({ code: 'a10-layout', id: `${lang}.${sheet}`, message: `no stored ${sheet} layout for ${lang}: run tools/lesson-layouts.mjs` }); continue; }
      if (L.hash !== chartHash(chartFor(lang))) out.push({ code: 'a10-layout', id: `${lang}.${sheet}`, message: `the stored ${lang} ${sheet} layout was made for another chart or wording: run tools/lesson-layouts.mjs again` });
      if (L.engine !== (sheet === 'wide' ? 'ring' : 'column')) out.push({ code: 'a10-layout', id: `${lang}.${sheet}`, message: `the stored ${lang} ${sheet} layout is not the lifecycle's ${sheet === 'wide' ? 'ring' : 'column'} (tools/lesson-layouts.mjs)` });
    }
  }
  return out;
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

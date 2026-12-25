/**
 * Pattern B2 in the lesson room (docs/rebuild/PATTERN-CONTRACT.md). Pure. The lesson is the hosted one
 * (host.js): one node per step. The figure's state is { model, shown, selected, lang }.
 *
 *   frame(lesson, compiled, s, { lang })                    -> { view: 'figure', figure, act, focus, ... }
 *   begin / tick                                            -> a still: a matrix has no run
 *   checkAct(lesson, compiled, nodeId, answer, { reveal })  -> { correct, key?, misplaced?, value?, correctId?, choices? }
 *   thumbnailState(lesson, compiled, nodeId, { lang })      -> the graph pane's stamp
 *   figureKey, pictureOf, transition, trackersOf, freeOf, marksOf    what the figure host reads
 */
import { pictureOf as matrixPicture } from '../../figure/matrix/model.js';
import { indexReason } from '../../core/reason/index.js';
import { DECIDE_CHOICES } from './host.js';
import { mistakeOptions } from './items.js';
import { words } from './words.js';
import { classOf } from './classify.js';

const list = (v) => (Array.isArray(v) ? v : []);
const say = (t, lang) => (t && typeof t === 'object' ? (t[lang] ?? t.en ?? '') : String(t ?? ''));
const STILL = Object.freeze({ still: true });
export const begin = () => STILL;
export const tick = (lesson, compiled, run) => run ?? STILL;
const nodeOf = (lesson, id) => list(lesson.reason?.nodes).find((n) => n.id === id);
const stepOf = (lesson, nodeId) => list(lesson.steps).find((s) => `n.${s.id}` === nodeId);
const byId = (xs, id) => list(xs).find((x) => x.id === id);

/** What a node puts on the matrix: what its own step and every step it rests on show. */
function shownAt(lesson, nodeId) {
  if (!nodeOf(lesson, nodeId)) return [];
  const ix = indexReason(lesson.reason);
  return [...ix.ancestors(nodeId), nodeId].flatMap((id) => list(stepOf(lesson, id)?.show));
}
/**
 * The cell a step is about: a class it shows, or the class that holds the rock, the boundary case or the
 * mistake it shows (a mistake's cell is the one it was wrongly put in). Its stamp picks that cell out.
 */
function cellOf(model, id) {
  if (list(model.classes).some((c) => c.id === id)) return id;
  const item = byId(model.items, id) ?? byId(model.items, byId(model.boundaries, id)?.item);
  if (item) return classOf(model, item.values)?.id ?? null;
  return byId(model.mistakes, id)?.wrong ?? null;
}
const selectedAt = (lesson, nodeId) => list(stepOf(lesson, nodeId)?.show).map((id) => cellOf(lesson.model, id)).find(Boolean) ?? null;
const stateOf = (lesson, nodeId, lang) => ({ model: lesson.model, shown: shownAt(lesson, nodeId), selected: selectedAt(lesson, nodeId), own: list(stepOf(lesson, nodeId)?.show), lang });

/** Turned once: never the right order. */
const startOrder = (key) => [...key.slice(1), key[0]];

export function roomAct(lesson, nodeId, given, lang = 'en') {
  const act = nodeOf(lesson, nodeId)?.act;
  if (!act) return null;
  const m = lesson.model; const w = words(lang);
  const done = { node: nodeId, picked: given?.picked ?? null, committed: given?.committed === true, attempts: given?.attempts ?? 0, shown: given?.shown === true };
  if (act.type === 'rebuild') {
    const label = (id) => { const b = byId(m.cols.bands, id); return { id, label: `${say(b?.name, lang)}` }; };
    const order = Array.isArray(done.picked) ? done.picked : startOrder(act.bands);
    return { kind: 'rebuild', ...done, items: order.map(label), order: Array.isArray(done.picked) ? done.picked : null };
  }
  if (act.type === 'derive') {
    const b = byId(m.cols.bands, act.band);
    const cls = list(m.classes).filter((c) => c.col === b?.id).map((c) => say(c.name, lang)).join(', ');
    const text = lang === 'ru' ? `${cls}: до скольких ${m.cols.unit} ${say(m.cols.name, lang).toLowerCase()} включительно?` : `${cls}: up to how many ${m.cols.unit} ${say(m.cols.name, lang).toLowerCase()}, inclusive?`;
    return { kind: 'derive', ...done, steps: [{ id: 'edge', text, ask: { type: 'number' }, unit: m.cols.unit ?? '' }] };
  }
  if (act.form === 'decides') {
    const b = byId(m.boundaries, act.boundary); const it = byId(m.items, b?.item);
    const text = { cols: say(m.cols.name, lang), rows: say(m.rows.name, lang), clue: w.clue, none: w.none };
    return { kind: 'transfer', ...done, prompt: w.askBoundary(say(it?.name, lang)), choices: DECIDE_CHOICES.map((id) => ({ id, label: text[id] })) };
  }
  const k = byId(m.mistakes, act.mistake);
  return { kind: 'transfer', ...done, prompt: w.askMistake, choices: mistakeOptions(m, k, lang).map((o) => ({ id: o.id, label: o.text })) };
}

export function frame(lesson, compiled, s, { lang = 'en' } = {}) {
  const nodeId = s?.card?.node ?? null;
  const first = list(lesson.reason?.nodes)[0]?.id;
  const figure = nodeId ? stateOf(lesson, nodeId, lang) : { ...stateOf(lesson, first, lang), shown: [], selected: null };
  return {
    view: 'figure', ids: [], sets: {}, tokens: {}, pose: 'diagram', lift: null, lifts: [], focus: figure.selected ? [figure.selected] : [],
    readouts: [], running: false, start: null, notes: [], outlines: [],
    act: nodeId ? roomAct(lesson, nodeId, s.card.act, lang) : null, figure,
  };
}

/** Every key comes from the matrix: the band order, a band's edge, what decides a case, the mistake's rock. */
function keyOf(lesson, act) {
  const m = lesson.model;
  if (act.type === 'rebuild') return [...list(m.cols.bands)].sort((a, b) => a.min - b.min).map((b) => b.id);
  if (act.type === 'derive') return byId(m.cols.bands, act.band)?.max ?? null;
  if (act.form === 'decides') { const b = byId(m.boundaries, act.boundary); return b?.resolved === true && b.decides ? b.decides : 'none'; }
  return byId(m.mistakes, act.mistake)?.item ?? null;
}

/** The core keeps a given order as its ids joined by commas (js/core/reason answer). */
const asOrder = (v) => (Array.isArray(v) ? v.map(String) : typeof v === 'string' && v ? v.split(',').map((x) => x.trim()) : v);

export function checkAct(lesson, compiled, nodeId, given, { reveal = false } = {}) {
  const act = nodeOf(lesson, nodeId)?.act;
  if (!act) return { correct: false };
  const answer = act.type === 'rebuild' ? asOrder(given) : given;
  const key = keyOf(lesson, act);
  let correct;
  if (act.type === 'rebuild') correct = Array.isArray(answer) && answer.length === key.length && answer.every((id, i) => id === key[i]);
  else if (act.type === 'derive') correct = answer !== null && answer !== '' && Math.abs(Number(String(answer).replace(',', '.')) - key) < 0.005;
  else correct = answer === key;
  const out = { correct, ...(act.type === 'transfer' ? { choices: [...act.choices] } : {}) };
  const misplaced = Array.isArray(answer) ? answer.filter((id, i) => id !== key[i]) : [];
  if (!correct && !reveal) return act.type === 'rebuild' ? { ...out, misplaced } : out;
  if (act.type === 'rebuild') return { ...out, key, misplaced, orders: 1 };
  if (act.type === 'derive') return { ...out, value: key };
  return { ...out, correctId: key };
}

export const thumbnailState = (lesson, compiled, nodeId, { lang = 'en' } = {}) => ({ node: nodeId, view: 'figure', figure: stateOf(lesson, nodeId, lang) });

// ---- the drawing, read by the room's figure host (js/room/figure-view.js) ------------------------------
export const figureKey = (state, { compact = false } = {}) => JSON.stringify([compact, state.lang, state.selected, state.shown]);
export function pictureOf(state, { compact = false, thumb = false } = {}) {
  const { fig } = matrixPicture({ model: state.model, shown: new Set(state.shown), selected: state.selected, lang: state.lang, narrow: compact || thumb, own: thumb ? new Set(state.own ?? []) : null });
  // A stamp keeps the node's own cell picked out: two steps that reveal the same cells still differ by what each is about.
  return { fig, trackers: {}, formulas: [] };
}
/** A matrix's cells do not move when another is revealed (positions come from the whole model): a step is a cut. */
export const transition = (prev, state, opts = {}) => pictureOf(state, opts);
export const trackersOf = () => ({});
export const freeOf = () => null;
export function marksOf(state, key) {
  const { fig } = matrixPicture({ model: state.model, shown: new Set(state.shown), selected: state.selected, lang: state.lang });
  return fig.objects.map((o) => o.id).filter((id) => id === key || id === `cell-${key}` || id === `item-${key}` || id.startsWith(`cell-${key}.`) || id.startsWith(`item-${key}.`));
}

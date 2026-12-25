/**
 * Pattern B3 in the lesson room (docs/rebuild/PATTERN-CONTRACT.md). Pure. The lesson is the hosted one
 * (host.js): one node per claim of the map. The figure's state is { model, shown, selected, lang }.
 *
 *   frame(lesson, compiled, s, { lang })               -> { view: 'figure', figure, act, focus, ... }
 *   begin / tick                                       -> a still: a map has no run
 *   checkAct(lesson, compiled, nodeId, answer, { reveal }) -> { correct, key?, misplaced?, correctId?, value?, choices? }
 *   thumbnailState(lesson, compiled, nodeId, { lang }) -> the graph pane's stamp
 *   figureKey, pictureOf, transition, trackersOf, freeOf, marksOf    the drawing exports the figure host reads
 */
import { pictureOf as mapPicture } from '../../figure/evidence-map/model.js';
import { indexReason } from '../../core/reason/index.js';
import { statedNumber, EFFECTS } from './host.js';
import { words } from './words.js';

const list = (v) => (Array.isArray(v) ? v : []);
const say = (t, lang) => (t && typeof t === 'object' ? (t[lang] ?? t.en ?? '') : String(t ?? ''));
const STILL = Object.freeze({ still: true });
export const begin = () => STILL;
export const tick = (lesson, compiled, run) => run ?? STILL;
const nodeOf = (lesson, id) => list(lesson.reason?.nodes).find((n) => n.id === id);
const byId = (xs, id) => list(xs).find((x) => x.id === id);

/** The claims a node puts on the map: its own and those of every node it rests on. */
function shownAt(lesson, nodeId) {
  if (!nodeOf(lesson, nodeId)) return [];
  const ix = indexReason(lesson.reason);
  return [...ix.ancestors(nodeId), nodeId].map((id) => nodeOf(lesson, id).claim);
}

const stateOf = (lesson, nodeId, lang) => ({ model: lesson.model, shown: shownAt(lesson, nodeId), selected: nodeOf(lesson, nodeId)?.claim ?? null, lang });

/** The four parts of a chain act, as the learner sees them (no part says which role it plays). */
function chainItems(lesson, act, lang) {
  const m = lesson.model;
  return [
    { id: 'claim', label: say(byId(m.claims, act.claim)?.short ?? byId(m.claims, act.claim)?.text, lang) },
    { id: 'method', label: say(byId(m.methods, act.method)?.text, lang) },
    { id: 'result', label: say(byId(m.results, act.result)?.text, lang) },
    { id: 'limit', label: say(byId(m.limits, act.limit)?.text, lang) },
  ];
}
const CHAIN = Object.freeze(['claim', 'method', 'result', 'limit']);
/** Turned twice: never the right order. */
const startOrder = () => [...CHAIN.slice(2), ...CHAIN.slice(0, 2)];

export function roomAct(lesson, nodeId, given, lang = 'en') {
  const act = nodeOf(lesson, nodeId)?.act;
  if (!act) return null;
  const done = { node: nodeId, picked: given?.picked ?? null, committed: given?.committed === true, attempts: given?.attempts ?? 0, shown: given?.shown === true };
  if (act.type === 'rebuild') {
    const items = chainItems(lesson, act, lang);
    // The items stand in the start order; the learner's own order (kept as ids joined by commas) is the act's.
    return { kind: 'rebuild', ...done, items: startOrder().map((id) => items.find((i) => i.id === id)), order: done.picked };
  }
  if (act.type === 'derive') {
    const n = statedNumber(byId(lesson.model.results, act.result));
    return { kind: 'derive', ...done, steps: [{ id: 'number', text: n?.text[lang] ?? n?.text.en ?? '', ask: { type: 'number' }, unit: '' }] };
  }
  const w = words(lang);
  const limit = byId(lesson.model.limits, act.limit);
  return { kind: 'transfer', ...done, prompt: say(limit?.text, lang), choices: EFFECTS.map((e) => ({ id: e, label: w.effect[e] })) };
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

function keyOf(lesson, act) {
  if (act.type === 'rebuild') return [...CHAIN];
  if (act.type === 'derive') return statedNumber(byId(lesson.model.results, act.result))?.value ?? null;
  return byId(lesson.model.limits, act.limit)?.effect ?? null;
}

/** The core keeps a given order as its ids joined by commas (js/core/reason answer). */
const asOrder = (v) => (Array.isArray(v) ? v.map(String) : typeof v === 'string' && v ? v.split(',').map((s) => s.trim()) : v);

export function checkAct(lesson, compiled, nodeId, given, { reveal = false } = {}) {
  const act = nodeOf(lesson, nodeId)?.act;
  if (!act) return { correct: false };
  const answer = act.type === 'rebuild' ? asOrder(given) : given;
  const key = keyOf(lesson, act);
  let correct = false;
  if (act.type === 'rebuild') correct = Array.isArray(answer) && answer.length === key.length && answer.every((id, i) => id === key[i]);
  else if (act.type === 'derive') correct = answer !== null && answer !== '' && Math.abs(Number(String(answer).replace(',', '.')) - key) < 0.005;
  else correct = answer === key;
  const out = { correct, ...(act.type === 'transfer' ? { choices: [...EFFECTS] } : {}) };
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
  // The wide sheet is the map across (layers as columns, short boxes: the card says each claim in full).
  const { fig } = mapPicture({ model: state.model, shown: new Set(state.shown), selected: thumb ? null : state.selected, lang: state.lang, narrow: compact, across: !compact });
  // Before the first claim the map is all pencil: it says, in words, how much there is to uncover.
  if (!state.shown.length && !thumb) {
    const n = list(state.model.claims).length;
    // Said under the map, on a strip of its own, so it stands on no pencil outline.
    fig.size = { ...fig.size, h: fig.size.h + 24 };
    fig.objects.push({ id: 'map.ahead', kind: 'text', x: Math.round(fig.size.w / 2), y: fig.size.h - 8, text: words(state.lang).ahead(n), size: 12, anchor: 'middle', ink: 'ink-2', weight: 600, shown: true });
  }
  return { fig, trackers: {}, formulas: [] };
}
/** A map's claims do not move when another is revealed (positions come from the whole map), so a step is a cut. */
export const transition = (prev, state, opts = {}) => pictureOf(state, opts);
export const trackersOf = () => ({});
export const freeOf = () => null;
export function marksOf(state, key) {
  const { fig } = mapPicture({ model: state.model, shown: new Set(state.shown), selected: state.selected, lang: state.lang, across: true });
  return fig.objects.map((o) => o.id).filter((id) => id === key || id.startsWith(`${key}.`));
}

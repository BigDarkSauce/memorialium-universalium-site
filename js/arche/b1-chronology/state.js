/**
 * Pattern B1: what one node puts on the timeline. Pure. A node shows what it and every node it rests on
 * show (nothing revealed is ever taken away); its own additions are in focus. An order act puts the
 * events it asks about away, so the learner orders them from memory; a place act keeps its event off the line
 * until it is answered. `solved` says the node's own work is done, and then everything it shows is drawn.
 *
 *   compile(lesson)                                       -> compiled   { id, view: 'figure', span, ticks, ancestors }
 *   stateFor(lesson, compiled, nodeId, { lang, solved })  -> state      the input of figure.js
 */
import { indexReason } from '../../core/reason/index.js';
import { intervalOf } from './model.js';
import { formOf } from './acts.js';
import { SHEETS, dataOf, extentOf } from './sheet.js';
import { bindOf } from './figure-pictures.js';
import { objectsOf } from '../../figure/timeline/model.js';

export const ID = 'B1';
export const TITLE = 'chronology with sources';
export class PatternError extends Error {
  constructor(code, message) { super(message); this.name = 'PatternError'; this.code = code; }
}

const list = (v) => (Array.isArray(v) ? v : []);
const TICK_STEP = 10;

/** "1904", "1914–16", "1870s", "1917": the years a label carries, from its date as stated. */
export function yearsOf(when) {
  if (/^\d{4}s$/.test(String(when?.from))) return when.from;
  const a = String(when?.from ?? '').slice(0, 4); const b = String(when?.to ?? when?.from ?? '').slice(0, 4);
  return a === b ? a : `${a}–${b.slice(2)}`;
}

export function compile(lesson) {
  if (lesson?.pattern?.id !== ID) throw new PatternError('pattern-mismatch', `this lesson's pattern is "${String(lesson?.pattern?.id)}", not "${ID}"`);
  const span = lesson.model?.span;
  if (!span) throw new PatternError('pattern-model', 'the lesson has no mu-chron/1 model with a span');
  const ix = indexReason(lesson.reason);
  const view = viewSpanOf(lesson);
  const ticks = [];
  const step = tickStepOf(view);
  for (let y = Math.ceil(view.from / step) * step; y <= view.to; y += step) ticks.push(y);
  const ancestors = Object.fromEntries(list(lesson.reason.nodes).map((n) => [n.id, [...ix.ancestors(n.id)]]));
  const base = { id: ID, title: TITLE, view: 'figure', span: view, ticks, ancestors, stageSpec: null, lifts: [] };
  return Object.freeze({ ...base, crop: cropOf(lesson, base, false), cropCompact: cropOf(lesson, base, true) });
}

const tickStepOf = (v) => (v.to - v.from > 40 ? TICK_STEP : v.to - v.from > 15 ? 5 : 2);

/**
 * The years the axis shows: the lesson's events, sources and the question's years, with a margin, inside the
 * model's span. A model's span may run over whole lifetimes (a compiled one does); the axis does not, so a
 * lesson of a few events uses the width of the sheet. Lives are cut at the axis's ends.
 * @returns {{ from: number, to: number }} whole years
 */
export function viewSpanOf(lesson) {
  const sp = lesson.model.span;
  const years = [];
  for (const e of list(lesson.model.events)) { const iv = intervalOf(e.when); if (iv) years.push(iv.from, iv.to - 1); }
  for (const s of list(lesson.model.sources)) { const iv = intervalOf(s.made); if (iv) years.push(iv.from); }
  for (const q of list(lesson.reason?.questions)) for (const y of String(lesson.strings?.en?.[`${q.id}.label`] ?? '').match(/\b\d{4}\b/g) ?? []) years.push(Number(y));
  const inside = years.filter((y) => Number.isFinite(y) && y >= sp.from && y <= sp.to);
  if (!inside.length) return { from: sp.from, to: sp.to };
  const lo = Math.min(...inside); const hi = Math.max(...inside);
  // The margin may run past the model's span: it is room for labels, and holds no event.
  const pad = Math.max(2, Math.round((hi - lo) * 0.08));
  return { from: Math.floor((lo - pad) / 5) * 5, to: Math.ceil((hi + pad) / 5) * 5 };
}

const CROP_PAD = 14;
/**
 * The band of the wide sheet that some picture of the lesson draws in, over every node and both languages:
 * the rest is cut away. One crop for the whole lesson, so nothing moves between nodes.
 * @returns {{ top: number, h: number }} in the wide sheet's units
 */
function cropOf(lesson, compiled, compact) {
  const { box, size, text } = compact ? SHEETS.compact : SHEETS.wide;
  let top = Infinity; let bottom = -Infinity;
  for (const n of list(lesson.reason.nodes)) for (const lang of list(lesson.languages).length ? lesson.languages : ['en']) {
    for (const solved of [false, true]) {
      const e = extentOf(objectsOf(dataOf(stateFor(lesson, compiled, n.id, { lang, solved }), { compact }), box, { id: 'tl', size: text }));
      top = Math.min(top, e.top); bottom = Math.max(bottom, e.bottom);
    }
  }
  if (!Number.isFinite(top)) return { top: 0, h: size.h };
  const from = Math.max(0, Math.floor(top - CROP_PAD));
  return { top: from, h: Math.min(size.h - from, Math.ceil(bottom + CROP_PAD) - from) };
}

const pick = (items, ids) => items.filter((x) => ids.has(x.id));
// The names of the plate's rows below the axis (the figure draws them in pencil from the first node on).
const ROW_NAMES = Object.freeze({ en: { sources: 'sources', lives: 'lives' }, ru: { sources: 'источники', lives: 'годы жизни' } });

/**
 * @returns {{ node, nodeType, lang, span, ticks, events, relations, sources, focus: string[], hidden: string[], act: string|null }}
 *   events carry { id, from, to, label, focus }, already in one language
 */
export function stateFor(lesson, compiled, nodeId, { lang = 'en', solved = false } = {}) {
  const nodes = list(lesson.reason.nodes);
  const node = nodes.find((n) => n.id === nodeId);
  if (!node) throw new PatternError('pattern-node', `no node "${nodeId}"`);
  const upto = [...compiled.ancestors[nodeId], nodeId].map((id) => nodes.find((n) => n.id === id));
  const shown = (what) => new Set(upto.flatMap((n) => list(n.shows?.[what])));
  const own = new Set([...list(node.shows?.events), ...list(node.shows?.relations), ...list(node.shows?.sources), ...(node.act?.source ? [node.act.source] : [])]);
  // What the node's act asks about (the events to order or place, the source to judge, the events of the
  // statements): its stamp marks them, so it differs from its neighbours' (sheet.js, thumbnails only).
  const judged = list(lesson.model.sources).find((s) => s.id === node.act?.source);
  const about = [...list(node.act?.events), ...(node.act?.event ? [node.act.event] : []), ...list(node.act?.statements).map((t) => t.event), ...list(judged?.about)];
  // The events an act asks about stay off the line until it is answered: the line would give the answer.
  const form = formOf(node.act);
  const hidden = form === 'order' && !solved ? [...node.act.events] : form === 'place' && !solved ? [node.act.event] : [];
  const evIds = shown('events'); for (const h of hidden) evIds.delete(h);
  const label = (x) => x.label?.[lang] ?? x.label?.en ?? x.id;
  // A source the node asks about is drawn without its kind: the card's colour would give the answer away.
  const sources = pick(list(lesson.model.sources), shown('sources')).map((s) => ({ id: s.id, label: label(s), kind: node.act?.source === s.id ? 'unknown' : s.kind, at: intervalOf(s.made).from, focus: own.has(s.id) }));
  // What the model states about an event that its picture may show (figure-pictures.js): lives stay away while an
  // anachronism act waits, as the lives row does.
  const livesHidden = form === 'anachronism' && !solved;
  const events = pick(list(lesson.model.events), evIds).map((e) => {
    const iv = intervalOf(e.when);
    return { id: e.id, from: iv.from, to: iv.to, label: `${yearsOf(e.when)} ${label(e)}`, focus: own.has(e.id), basis: e.when.basis, bind: bindOf(lesson, e, { livesHidden, sources, span: compiled.span }) };
  });
  const relations = pick(list(lesson.model.relations), shown('relations')).filter((r) => evIds.has(r.from) && evIds.has(r.to))
    .map((r) => ({ id: r.id, from: r.from, to: r.to, kind: r.type, focus: own.has(r.id) }));
  return {
    node: nodeId, nodeType: node.type, lang, span: compiled.span, ticks: compiled.ticks, crop: compiled.crop ?? null, cropCompact: compiled.cropCompact ?? null,
    events, relations, sources, focus: [...own], about, hidden, act: form,
    // An anachronism act is answered from the lives: they stay put away until it is answered.
    columns: columnsOf(lesson, nodeId), lives: livesHidden ? [] : livesOf(lesson, upto, lang),
    sourceRows: list(lesson.model.sources).length, rowNames: ROW_NAMES[lang] ?? ROW_NAMES.en,
  };
}

/**
 * The years the node's question asks about (its label, "Why 1917, not 1905?"): pencil columns that stand
 * from the first node on, so the learner sees where the line is going. Only years on the axis count.
 */
function columnsOf(lesson, nodeId) {
  const span = lesson.model.span;
  // A node belongs to the question whose answer it leads to; a lesson of one question has one set of years.
  const qs = list(lesson.reason.questions);
  const q = qs.find((x) => x.answerNode === nodeId) ?? qs[0];
  const words = lesson.strings?.en?.[`${q?.id}.label`] ?? '';
  const years = [...new Set((String(words).match(/\b\d{4}\b/g) ?? []).map(Number))].filter((y) => y >= span.from && y <= span.to).sort((a, b) => a - b);
  return years.map((y) => ({ id: `q.${y}`, at: y, label: `${y}?` }));
}

/**
 * The lives of the actors a shown card names (by the actor's English name in the card's English body), with
 * the years the model states. An actor with no stated birth and death has no life to draw.
 */
function livesOf(lesson, upto, lang) {
  const said = upto.map((n) => String(lesson.strings?.en?.[`${n.id}.body`] ?? '')).join(' ');
  // A compiled model may state the years as strings ("1870"): a whole year either way.
  const year = (v) => (/^\d{4}$/u.test(String(v)) ? Number(v) : NaN);
  return list(lesson.model.actors)
    .filter((a) => Number.isFinite(year(a.born)) && Number.isFinite(year(a.died)) && said.includes(a.name?.en ?? '\u0000'))
    .map((a) => ({ id: a.id, from: year(a.born), to: year(a.died), label: `${a.name?.[lang] ?? a.name?.en} ${year(a.born)}–${year(a.died)}` }));
}

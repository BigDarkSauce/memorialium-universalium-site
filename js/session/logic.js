// The session loop without a page (plan 3.11): what is offered now, an item as the learner may see it,
// an answer turned into one ledger event, the hint ladder, and what the end of the session can truthfully
// say. Pure: the ledger, the catalogue and the clock are arguments. The page (view.js) draws what this returns.
import {
  HINT_STEPS, calibration, cardsOf, cellKey, dueAt, eventKey, makeItem, planSession, scoreItem, shownOf, stateOf, targetOf, ItemError,
} from '../core/learn/index.js';

export const SESSION_LIMIT = 12;
/** The item types this page can draw: as choices, a typed answer, an order, or a relation between two claims. */
export const SHOWN_TYPES = Object.freeze(['predict', 'order', 'edge', 'transfer', 'cloze', 'recognise']);
const NEXT_SHOWN = 5;
const list = (v) => (Array.isArray(v) ? v : []);

/**
 * The plan of this sitting, each entry with the catalogue entry it is made from.
 * @returns {{ target: object, facet: string, itemType: string, template: string, seed: number, reason: 'due'|'new', lesson: string, entry: object }[]}
 */
export function offered(events, catalog, now, session, limit = SESSION_LIMIT) {
  // The learning core keys a target by its lesson and id, so one plan is made over the whole ledger and the
  // whole catalogue: due reviews, weakest memory first, then what is new.
  // A catalogue may list item types this page cannot draw yet (a figure to label, a chain to diagnose): the plan
  // is made over what it can, so nothing is planned and then dropped.
  const shown = catalog.map((e) => ({ ...e, itemTypes: e.itemTypes.filter((type) => SHOWN_TYPES.includes(type) && e.specs[type]) })).filter((e) => e.itemTypes.length > 0);
  const byCell = new Map(shown.map((e) => [cellKey(withLesson(e.target, e.lesson), e.facet), e]));
  return planSession(events, shown, now, { limit, session })
    .map((p) => ({ ...p, entry: byCell.get(cellKey(p.target, p.facet)) }))
    .filter((p) => p.entry && p.entry.specs[p.itemType]);
}

const withLesson = (target, lesson) => ({ kind: target.kind, id: target.id, lesson });

/** The events of one lesson. The core no longer needs them apart; kept for the page's own counts. */
export const eventsOf = (events, lesson) => events.filter((e) => e.lesson === lesson);

/** The item of one planned entry, key and all: kept by the page's logic, never drawn. */
export const itemFor = (o) => makeItem(o.itemType, o.entry.specs[o.itemType], o.seed);

/**
 * The item as the learner may see it, in a language: no key in it.
 * @returns {{ kind: 'choice'|'number'|'order'|'edge', prompt: string, rebuild: boolean }}
 */
export function viewOf(o, item, lang) {
  const text = wordsOf(o.entry, item.type, lang);
  const seen = shownOf(item);
  const base = { prompt: text.prompt, rebuild: o.entry.mode === 'rebuild' };
  // A cloze is the card with one number blanked out, typed back; a recognition is the card's words and three titles.
  if (seen.type === 'cloze') return { ...base, kind: 'number', unit: '', givens: [] };
  if (seen.type === 'recognise') return { ...base, kind: 'choice', options: seen.options.map((id) => ({ id, label: text.options[id] ?? id })) };
  if (seen.type === 'predict') return { ...base, kind: 'choice', options: seen.options.map((id) => ({ id, label: text.options[id] ?? id })) };
  if (seen.type === 'order') return { ...base, kind: 'order', steps: seen.steps.map((id) => ({ id, label: text.steps[id] ?? id })) };
  if (seen.type === 'edge') return { ...base, kind: 'edge', from: text.from, to: text.to, relations: [...seen.relations] };
  if (seen.type === 'transfer') {
    const shown = o.entry.cases[seen.case].text;
    const words = shown[lang] ?? shown.en;
    return { ...base, kind: 'number', prompt: words.ask, unit: words.unit, givens: words.givens.map((g) => ({ ...g })) };
  }
  throw new ItemError(`the session cannot show an item of type "${seen.type}"`);
}

/** The words an entry asks one of its item types in: that type's own, else the entry's first. */
const wordsOf = (entry, type, lang) => { const own = entry.texts?.[type] ?? entry.text; return own[lang] ?? own.en; };

/** A typed number, with a point or a comma; null when it is not one. */
function numberOf(text) {
  const tidy = String(text ?? '').trim().replace(',', '.');
  if (!/^-?\d+(\.\d+)?$/u.test(tidy)) return null;
  const v = Number(tidy);
  return Number.isFinite(v) ? v : null;
}

/**
 * Judge an answer and make its ledger event (without seq, at and session). An answer that cannot be read
 * (nothing typed, text where a number is asked) is not judged: outcome null, no event.
 * @param {{ confidence?: number, hints?: number, ms?: number }} meta
 * @returns {{ outcome: 'right'|'wrong'|'partial'|null, event: object|null }}
 */
export function judge(o, item, answer, meta = {}) {
  const given = item.type === 'transfer' && item.numeric ? numberOf(answer) : answer;
  if (given === null || given === undefined || given === '') return { outcome: null, event: null };
  let result;
  try { result = scoreItem(item, given); } catch (e) { if (e instanceof ItemError) return { outcome: null, event: null }; throw e; }
  const hints = Math.min(HINT_STEPS.length, Math.max(0, Math.trunc(meta.hints ?? 0)));
  return {
    outcome: result.outcome,
    event: {
      lesson: o.lesson, target: o.target, facet: o.facet, type: 'attempt', item: { type: item.type, template: item.template }, outcome: result.outcome,
      ...([1, 2, 3].includes(meta.confidence) ? { confidence: meta.confidence } : {}), hints,
      ...(Number.isFinite(meta.ms) && meta.ms >= 0 ? { ms: Math.round(meta.ms) } : {}),
    },
  };
}

/** One step of the ladder taken: the event that says so. */
export const hintEventOf = (o) => ({ lesson: o.lesson, target: o.target, facet: o.facet, type: 'hint' });

/**
 * The hint ladder of an entry: the steps the lesson has words for, then the full answer.
 * @returns {{ step: string, used: number, parts: string[] }[]} `used` is the count written on the attempt once this step is taken
 */
export function hintLadder(o, lang) {
  const h = o.entry.hints[lang] ?? o.entry.hints.en;
  const parts = { attend: h.attend, cue: h.cue, relation: h.relation ? [h.relation] : [], worked: h.worked ? [h.worked] : [], full: [] };
  return HINT_STEPS.map((step, i) => ({ step, used: i + 1, parts: list(parts[step]) })).filter((s) => s.step === 'full' || s.parts.length > 0);
}

/** The right answer in words, for the feedback and for the full step of the ladder. A relation is its type's id. */
export function rightAnswerOf(o, item, lang) {
  const text = wordsOf(o.entry, item.type, lang);
  // A blanked number is written as the page's language writes it (the key holds both notations).
  if (item.type === 'cloze') return item.key.find((k) => k.includes(',') === (lang === 'ru')) ?? item.key[0];
  if (item.type === 'predict' || item.type === 'recognise') return text.options[item.key] ?? item.key;
  if (item.type === 'order') return item.key.map((id) => text.steps[id] ?? id).join(' → ');
  if (item.type === 'edge') return item.key.relation;
  const words = o.entry.cases[item.case].text[lang] ?? o.entry.cases[item.case].text.en;
  const value = String(item.key).replace('.', lang === 'ru' ? ',' : '.');
  return words.unit ? `${value} ${words.unit}` : value;
}

/**
 * What the end of a sitting can say: how many were asked and how they went, which targets changed state,
 * confidence beside outcome for this sitting, and the reviews that come due soonest.
 */
export function summaryOf(before, after, catalog, now, session) {
  const mine = after.filter((e) => e.session === session && e.type === 'attempt');
  const count = (outcome) => mine.filter((e) => e.outcome === outcome).length;
  const targets = new Map(mine.map((e) => [eventKey(e), targetOf(e)]));
  const moved = [];
  for (const target of targets.values()) {
    const was = stateOf(before, target, now);
    const is = stateOf(after, target, now);
    // A change of state, or a target that began to slip in this sitting.
    if (was.state !== is.state || (is.lapsed && !was.lapsed)) moved.push({ lesson: target.lesson, target, from: was.state, to: is.state, lapsed: is.lapsed, wasLapsed: was.lapsed });
  }
  const cards = cardsOf(after);
  const next = catalog
    .map((entry) => ({ entry, card: cards.get(cellKey(withLesson(entry.target, entry.lesson), entry.facet)) }))
    .filter((x) => x.card)
    .map((x) => ({ target: x.entry.target, facet: x.entry.facet, entry: x.entry, dueAt: dueAt(x.card) }))
    .sort((a, b) => a.dueAt - b.dueAt)
    .slice(0, NEXT_SHOWN);
  return { asked: mine.length, right: count('right'), wrong: count('wrong'), partial: count('partial'), moved, calibration: calibration(mine).byConfidence, next };
}

/**
 * Pattern B1: the questions it can ask later, for the S3 memory core (js/core/learn). Pure.
 *
 *   catalogOf(lesson) -> [{ id, lesson, target, facet, itemTypes, specs, opens, text, labels }]
 *
 * Every key comes from the model: a year from an event's date as the deck states it, an order from the
 * dates, a source's kind and an impossible statement from acts.js. Targets carry the lesson's id.
 */
import { cellKey } from '../../core/learn/index.js';
import { intervalOf } from './model.js';
import { answerOf, actData, formOf } from './acts.js';

const list = (v) => (Array.isArray(v) ? v : []);
const LANGS = ['en', 'ru'];
const say = (lesson, lang, key) => lesson.strings?.[lang]?.[key] ?? lesson.strings?.en?.[key] ?? key;
const both = (f) => Object.fromEntries(LANGS.map((lang) => [lang, f(lang)]));

const opensOf = (lesson, eventId) => {
  const n = list(lesson.reason.nodes).find((x) => list(x.shows?.events).includes(eventId) || x.act?.event === eventId);
  return n ? { question: n.question, node: n.id } : null;
};

function yearEntries(lesson) {
  const out = [];
  for (const e of list(lesson.model.events)) {
    const iv = intervalOf(e.when);
    if (e.when.basis !== 'stated' || iv?.precision !== 'year' || e.when.to !== undefined) continue;
    const opens = opensOf(lesson, e.id);
    if (!opens) continue;
    const target = { kind: 'claim', id: e.claim, lesson: lesson.id };
    out.push({
      id: cellKey(target, 'recall'), lesson: lesson.id, target, facet: 'recall', itemTypes: ['cloze'],
      specs: { cloze: { accepted: [String(Math.floor(iv.from))] } }, opens,
      text: both((lang) => `${lang === 'ru' ? 'В каком году' : 'In what year'}: ${e.label[lang] ?? e.label.en}?`),
    });
  }
  return out;
}

function actEntry(lesson, node) {
  const act = node.act; const key = answerOf(lesson, node.id);
  if (key === null) return null;
  const opens = { question: node.question, node: node.id };
  const claimTarget = { kind: 'claim', id: node.claim, lesson: lesson.id };
  const text = both((lang) => say(lesson, lang, `${node.id}.body`));
  const labels = both((lang) => Object.fromEntries(list(actData(lesson, node.id, lang)?.options ?? actData(lesson, node.id, lang)?.items).map((o) => [o.id, o.label])));
  const form = formOf(act);
  if (form === 'place') return { target: claimTarget, facet: 'recall', type: 'cloze', spec: { accepted: [String(key)] }, opens, text };
  if (form === 'order') return { target: { kind: 'node', id: node.id, lesson: lesson.id }, facet: 'procedure', type: 'order', spec: { steps: key }, opens, text, labels };
  const candidates = list(act.options ?? act.statements).map((o) => o.id);
  return { target: claimTarget, facet: 'appraise', type: 'recognise', spec: { answer: key, candidates }, opens, text, labels };
}

/** The relation types an edge item offers: those of mu-chron/1. */
const RELATION_TYPES = Object.freeze(['causes', 'leads-to', 'before']);

/** Build the link: two events are shown, the learner names how one bears on the other (an edge item, production). */
function edgeEntries(lesson) {
  const out = [];
  for (const r of list(lesson.model.relations)) {
    if (!RELATION_TYPES.includes(r.type)) continue;
    const opens = opensOf(lesson, r.to) ?? opensOf(lesson, r.from);
    if (!opens) continue;
    const target = { kind: 'relation', id: r.id, lesson: lesson.id };
    const name = (lang, id) => list(lesson.model.events).find((e) => e.id === id)?.label?.[lang] ?? id;
    out.push({
      id: cellKey(target, 'explain'), lesson: lesson.id, target, facet: 'explain', itemTypes: ['edge'],
      specs: { edge: { from: r.from, to: r.to, relation: r.type, relations: [...RELATION_TYPES] } }, opens,
      text: both((lang) => `${name(lang, r.from)} → ${name(lang, r.to)}`),
    });
  }
  return out;
}

export function catalogOf(lesson) {
  const out = new Map();
  for (const e of [...yearEntries(lesson), ...edgeEntries(lesson)]) out.set(e.id, e);
  for (const node of list(lesson.reason.nodes).filter((n) => n.act)) {
    const a = actEntry(lesson, node);
    if (!a) continue;
    const id = cellKey(a.target, a.facet);
    if (out.has(id)) continue;
    out.set(id, { id, lesson: lesson.id, target: a.target, facet: a.facet, itemTypes: [a.type], specs: { [a.type]: a.spec }, opens: a.opens, text: a.text, ...(a.labels ? { labels: a.labels } : {}) });
  }
  return [...out.values()];
}

/**
 * Pattern B4: the questions it can ask later, for the S3 memory core (js/core/learn). Pure.
 *
 *   catalogOf(lesson) -> [{ id, lesson, target, facet, itemTypes, specs, opens, text, labels? }]
 *
 * Every key is computed by the evaluator (model.js, acts.js). Production: order options under a stated weighting
 * (order), type how many options the document puts at a level (cloze). The cell, bearer and dominance picks are
 * recognition and earn no credit toward "secure" under the S3 rules. Targets carry the lesson's id.
 */
import { cellKey } from '../../core/learn/index.js';
import { answerOf, actData, formOf, choiceIds } from './acts.js';

const list = (v) => (Array.isArray(v) ? v : []);
const LANGS = ['en', 'ru'];
const say = (lesson, lang, key) => lesson.strings?.[lang]?.[key] ?? lesson.strings?.en?.[key] ?? key;
const both = (f) => Object.fromEntries(LANGS.map((lang) => [lang, f(lang)]));

function actEntry(lesson, node) {
  const key = answerOf(lesson, node.id);
  if (key === null) return null;
  const opens = { question: node.question, node: node.id };
  const text = both((lang) => say(lesson, lang, `${node.id}.body`));
  const form = formOf(node.act);
  const target = { kind: 'node', id: node.id, lesson: lesson.id };
  if (form === 'rank') {
    const labels = both((lang) => Object.fromEntries(list(actData(lesson, node.id, lang).items).map((o) => [o.id, o.label])));
    return { target, facet: 'construct', type: 'order', spec: { steps: key }, opens, text, labels };
  }
  if (form === 'count') return { target, facet: 'quantitative', type: 'cloze', spec: { accepted: [String(key)] }, opens, text };
  const labels = both((lang) => Object.fromEntries(list(actData(lesson, node.id, lang).options).map((o) => [o.id, o.label])));
  return { target: { kind: 'claim', id: node.claim, lesson: lesson.id }, facet: 'recall', type: 'recognise', spec: { answer: key, candidates: choiceIds(node.act) }, opens, text, labels };
}

export function catalogOf(lesson) {
  const out = new Map();
  for (const node of list(lesson.reason.nodes).filter((n) => n.act)) {
    const e = actEntry(lesson, node);
    if (!e) continue;
    const id = cellKey(e.target, e.facet);
    if (out.has(id)) continue;
    out.set(id, { id, lesson: lesson.id, target: e.target, facet: e.facet, itemTypes: [e.type], specs: { [e.type]: e.spec }, opens: e.opens, text: e.text, ...(e.labels ? { labels: e.labels } : {}) });
  }
  return [...out.values()];
}

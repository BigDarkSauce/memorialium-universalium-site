/**
 * Pattern B8: the questions it can ask later, for the S3 memory core (js/core/learn). Pure.
 *
 *   catalogOf(lesson) -> [{ id, lesson, target, facet, itemTypes, specs, opens, text, labels? }]
 *
 * Production: the ladder in order (order), a measured ratio or distance typed (cloze). The picks (where a site
 * stands, which place is lit) are recognition and earn no credit under the S3 rules. Targets carry the lesson's id.
 */
import { cellKey } from '../../core/learn/index.js';
import { answerOf, actData, formOf, choiceIds } from './acts.js';

const list = (v) => (Array.isArray(v) ? v : []);
const LANGS = ['en', 'ru'];
const say = (lesson, lang, key) => lesson.strings?.[lang]?.[key] ?? lesson.strings?.en?.[key] ?? key;
const both = (f) => Object.fromEntries(LANGS.map((lang) => [lang, f(lang)]));

function accepted(value, digits) {
  const s = (Math.round(value * 10 ** digits + 1e-9) / 10 ** digits).toFixed(digits);
  return [...new Set([s, s.replace('.', ',')])];
}

function entryOf(lesson, node) {
  const key = answerOf(lesson, node.id);
  if (key === null) return null;
  const opens = { question: node.question, node: node.id };
  const form = formOf(node.act);
  if (form === 'order') {
    const labels = both((lang) => Object.fromEntries(list(actData(lesson, node.id, lang).items).map((o) => [o.id, o.label])));
    return { target: { kind: 'node', id: node.id, lesson: lesson.id }, facet: 'construct', type: 'order', spec: { steps: key }, opens, text: both((lang) => say(lesson, lang, `${node.id}.body`)), labels };
  }
  if (form === 'side' || form === 'part') {
    const labels = both((lang) => Object.fromEntries(list(actData(lesson, node.id, lang).options).map((o) => [o.id, o.label])));
    return { target: { kind: 'claim', id: node.claim, lesson: lesson.id }, facet: form === 'side' ? 'predict' : 'recall', type: 'recognise', spec: { answer: key, candidates: choiceIds(node.act) }, opens, text: both((lang) => say(lesson, lang, `${node.id}.body`)), labels };
  }
  const text = both((lang) => `${say(lesson, lang, `${node.id}.body`)} ${say(lesson, lang, `${node.id}.ask`)}`);
  return { target: { kind: 'node', id: node.id, lesson: lesson.id }, facet: 'quantitative', type: 'cloze', spec: { accepted: accepted(key, node.act.digits ?? 1) }, opens, text };
}

export function catalogOf(lesson) {
  const out = new Map();
  for (const node of list(lesson.reason.nodes).filter((n) => n.act)) {
    const e = entryOf(lesson, node);
    if (!e) continue;
    const id = cellKey(e.target, e.facet);
    if (out.has(id)) continue;
    out.set(id, { id, lesson: lesson.id, target: e.target, facet: e.facet, itemTypes: [e.type], specs: { [e.type]: e.spec }, opens: e.opens, text: e.text, ...(e.labels ? { labels: e.labels } : {}) });
  }
  return [...out.values()];
}

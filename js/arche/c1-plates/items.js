/**
 * Pattern C1: the questions it can ask later, for the S3 memory core (js/core/learn). Pure. Every key is computed by
 * the plate's kind (acts.js). Typed values are production (cloze), orders are an order item, picks are recognition.
 *
 *   catalogOf(lesson) -> [{ id, lesson, target, facet, itemTypes, specs, opens, text }]
 */
import { cellKey } from '../../core/learn/index.js';
import { answerOf, formOf } from './acts.js';

const list = (v) => (Array.isArray(v) ? v : []);
const LANGS = ['en', 'ru'];
const say = (lesson, lang, key) => lesson.strings?.[lang]?.[key] ?? lesson.strings?.en?.[key] ?? key;
const both = (f) => Object.fromEntries(LANGS.map((lang) => [lang, f(lang)]));

function actEntry(lesson, node) {
  const key = answerOf(lesson, node.id);
  if (key === null) return null;
  const opens = { question: node.question, node: node.id };
  const form = formOf(node.act);
  const text = both((lang) => (node.act.type === 'derive' ? say(lesson, lang, `${node.id}.ask`) : say(lesson, lang, `${node.id}.body`)));
  if (form === 'value') return { target: { kind: 'node', id: node.id, lesson: lesson.id }, facet: 'recall', type: 'cloze', spec: { accepted: [String(key)] }, opens, text };
  if (form === 'order') return { target: { kind: 'node', id: node.id, lesson: lesson.id }, facet: 'explain', type: 'order', spec: { steps: key }, opens, text };
  return { target: { kind: 'claim', id: node.claim, lesson: lesson.id }, facet: 'appraise', type: 'recognise', spec: { answer: key, candidates: list(node.act.choices) }, opens, text };
}

export function catalogOf(lesson) {
  const out = new Map();
  for (const e of list(lesson.reason?.nodes).filter((n) => n.act).map((n) => actEntry(lesson, n)).filter(Boolean)) {
    const id = cellKey(e.target, e.facet);
    if (out.has(id)) continue;
    out.set(id, { id, lesson: lesson.id, target: e.target, facet: e.facet, itemTypes: [e.type], specs: { [e.type]: e.spec }, opens: e.opens, text: e.text });
  }
  return [...out.values()];
}

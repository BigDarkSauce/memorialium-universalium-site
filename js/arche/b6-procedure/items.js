/**
 * Pattern B6: the questions it can ask later, for the S3 memory core (js/core/learn). Pure.
 *
 *   catalogOf(lesson) -> [{ id, lesson, target, facet, itemTypes, specs, opens, text, labels }]
 *
 * Every key is a run of the simulator (acts.js). The order of the pieces is production (the learner builds
 * it); a next step, a slip's consequence and a diagnosis are choices, so they are recognition and earn no
 * credit toward "secure" under the S3 rules. Targets carry the lesson's id.
 */
import { cellKey } from '../../core/learn/index.js';
import { answerOf, actData, formOf, choiceIds } from './acts.js';

const list = (v) => (Array.isArray(v) ? v : []);
const LANGS = ['en', 'ru'];
const say = (lesson, lang, key) => lesson.strings?.[lang]?.[key] ?? lesson.strings?.en?.[key] ?? key;
const both = (f) => Object.fromEntries(LANGS.map((lang) => [lang, f(lang)]));

function entryOf(lesson, node) {
  const key = answerOf(lesson, node.id);
  if (key === null) return null;
  const opens = { question: node.question, node: node.id };
  const text = both((lang) => say(lesson, lang, `${node.id}.body`));
  const labels = both((lang) => { const d = actData(lesson, node.id, lang); return Object.fromEntries(list(d.items ?? d.options).map((o) => [o.id, o.label])); });
  const form = formOf(node.act);
  if (form === 'order') return { target: { kind: 'node', id: node.id, lesson: lesson.id }, facet: 'procedure', type: 'order', spec: { steps: key }, opens, text, labels };
  return { target: { kind: 'claim', id: node.claim, lesson: lesson.id }, facet: form === 'diagnose' ? 'appraise' : 'procedure', type: 'recognise', spec: { answer: key, candidates: choiceIds(node.act) }, opens, text, labels };
}

export function catalogOf(lesson) {
  const out = new Map();
  for (const node of list(lesson.reason.nodes).filter((n) => n.act)) {
    const e = entryOf(lesson, node);
    if (!e) continue;
    const id = cellKey(e.target, e.facet);
    if (out.has(id)) continue;
    out.set(id, { id, lesson: lesson.id, target: e.target, facet: e.facet, itemTypes: [e.type], specs: { [e.type]: e.spec }, opens: e.opens, text: e.text, labels: e.labels });
  }
  return [...out.values()];
}

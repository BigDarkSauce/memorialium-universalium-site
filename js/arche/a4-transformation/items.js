/**
 * Pattern A4: the questions it can ask later, for the S3 memory core (js/core/learn). Pure.
 *
 *   catalogOf(lesson) -> [{ id, lesson, target, facet, itemTypes, specs, opens, text, labels? }]
 *
 * Every key is computed by the model (acts.js, model.js). Production: link a step to the stream it makes (edge),
 * put the steps in order (order), type an amount (cloze). The wrong-step pick is recognition and earns no
 * credit toward "secure" under the S3 rules. Targets carry the lesson's id.
 */
import { cellKey } from '../../core/learn/index.js';
import { answerOf, actData, formOf, choiceIds } from './acts.js';

const list = (v) => (Array.isArray(v) ? v : []);
const LANGS = ['en', 'ru'];
const say = (lesson, lang, key) => lesson.strings?.[lang]?.[key] ?? lesson.strings?.en?.[key] ?? key;
const both = (f) => Object.fromEntries(LANGS.map((lang) => [lang, f(lang)]));
/** The relations an edge item offers: a step makes a stream, or leaves part of it behind. */
export const RELATIONS = Object.freeze(['makes', 'leaves']);

function edgeEntries(lesson) {
  const label = (x, lang) => x?.label?.[lang] ?? x?.label?.en ?? x?.id;
  const opens = (id) => {
    const n = list(lesson.reason.nodes).find((x) => list(x.act?.steps).includes(id) || list(x.act?.options).includes(id));
    return n ? { question: n.question, node: n.id } : null;
  };
  return list(lesson.model.steps).filter((s) => s.kind !== 'source').flatMap((s) => {
    const o = opens(s.id);
    if (!o) return [];
    const target = { kind: 'relation', id: s.id, lesson: lesson.id };
    const to = list(lesson.model.streams).find((x) => x.id === s.to);
    return [{ id: cellKey(target, 'explain'), lesson: lesson.id, target, facet: 'explain', itemTypes: ['edge'], specs: { edge: { from: s.id, to: s.to, relation: 'makes', relations: [...RELATIONS] } }, opens: o, text: both((lang) => `${label(s, lang)} → ${label(to, lang)}`) }];
  });
}

function accepted(value, digits) {
  const s = (Math.round(value * 10 ** digits) / 10 ** digits).toFixed(digits);
  return [...new Set([s, s.replace('.', ',')])];
}

function actEntry(lesson, node) {
  const key = answerOf(lesson, node.id);
  if (key === null) return null;
  const opens = { question: node.question, node: node.id };
  const form = formOf(node.act);
  if (form === 'order') {
    const labels = both((lang) => Object.fromEntries(list(actData(lesson, node.id, lang).items).map((o) => [o.id, o.label])));
    return { target: { kind: 'node', id: node.id, lesson: lesson.id }, facet: 'construct', type: 'order', spec: { steps: key }, opens, text: both((lang) => say(lesson, lang, `${node.id}.body`)), labels };
  }
  if (form === 'fault') {
    const labels = both((lang) => Object.fromEntries(list(actData(lesson, node.id, lang).options).map((o) => [o.id, o.label])));
    return { target: { kind: 'claim', id: node.claim, lesson: lesson.id }, facet: 'appraise', type: 'recognise', spec: { answer: key, candidates: choiceIds(node.act) }, opens, text: both((lang) => `${say(lesson, lang, `${node.id}.body`)} ${say(lesson, lang, `${node.id}.ask`)}`), labels };
  }
  const text = both((lang) => `${say(lesson, lang, `${node.id}.body`)} ${say(lesson, lang, `${node.id}.ask`)}`);
  return { target: { kind: 'node', id: node.id, lesson: lesson.id }, facet: 'quantitative', type: 'cloze', spec: { accepted: accepted(key, node.act.digits ?? 0) }, opens, text };
}

export function catalogOf(lesson) {
  const out = new Map();
  for (const e of edgeEntries(lesson)) out.set(e.id, e);
  for (const node of list(lesson.reason.nodes).filter((n) => n.act)) {
    const e = actEntry(lesson, node);
    if (!e) continue;
    const id = cellKey(e.target, e.facet);
    if (out.has(id)) continue;
    out.set(id, { id, lesson: lesson.id, target: e.target, facet: e.facet, itemTypes: [e.type], specs: { [e.type]: e.spec }, opens: e.opens, text: e.text, ...(e.labels ? { labels: e.labels } : {}) });
  }
  return [...out.values()];
}

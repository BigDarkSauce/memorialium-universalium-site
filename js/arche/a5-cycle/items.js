/**
 * Pattern A5: the questions it can ask later, for the S3 memory core (js/core/learn). Pure.
 *
 *   catalogOf(lesson) -> [{ id, lesson, target, facet, itemTypes, specs, opens, text, labels? }]
 *
 * Every key is computed by the model (acts.js, model.js). Production: link a leg to the law it keeps (edge),
 * put the legs in order (order), type a corner, an efficiency or the work (cloze). The picks (is a claim
 * possible, which leg is broken) are recognition and earn no credit toward "secure" under the S3 rules.
 * Targets carry the lesson's id.
 */
import { cellKey } from '../../core/learn/index.js';
import { answerOf, actData, formOf, choiceIds } from './acts.js';
import { LAWS } from './model.js';

const list = (v) => (Array.isArray(v) ? v : []);
const LANGS = ['en', 'ru'];
const say = (lesson, lang, key) => lesson.strings?.[lang]?.[key] ?? lesson.strings?.en?.[key] ?? key;
const both = (f) => Object.fromEntries(LANGS.map((lang) => [lang, f(lang)]));

function edgeEntries(lesson) {
  const label = (x, lang) => x?.label?.[lang] ?? x?.label?.en ?? x?.id;
  const order = list(lesson.reason.nodes).find((n) => formOf(n.act) === 'order');
  if (!order) return [];
  const opens = { question: order.question, node: order.id };
  return list(lesson.model.legs).map((l) => {
    const target = { kind: 'relation', id: l.id, lesson: lesson.id };
    return { id: cellKey(target, 'explain'), lesson: lesson.id, target, facet: 'explain', itemTypes: ['edge'], specs: { edge: { from: l.from, to: l.to, relation: l.law, relations: [...LAWS] } }, opens, text: both((lang) => `${l.from} → ${l.to}: ${label(l, lang)}`) };
  });
}

function accepted(value, digits) {
  const s = (Math.round(value * 10 ** digits + 1e-9) / 10 ** digits).toFixed(digits);
  return [...new Set([s, s.replace('.', ',')])];
}

function actEntry(lesson, node) {
  const key = answerOf(lesson, node.id);
  if (key === null) return null;
  const opens = { question: node.question, node: node.id };
  const form = formOf(node.act);
  const text = both((lang) => `${say(lesson, lang, `${node.id}.body`)} ${say(lesson, lang, `${node.id}.ask`)}`);
  if (form === 'order') {
    const labels = both((lang) => Object.fromEntries(list(actData(lesson, node.id, lang).items).map((o) => [o.id, o.label])));
    return { target: { kind: 'node', id: node.id, lesson: lesson.id }, facet: 'construct', type: 'order', spec: { steps: key }, opens, text: both((lang) => say(lesson, lang, `${node.id}.body`)), labels };
  }
  if (form === 'verdict' || form === 'broken') {
    const labels = both((lang) => Object.fromEntries(list(actData(lesson, node.id, lang).options).map((o) => [o.id, o.label])));
    const candidates = form === 'verdict' ? ['valid', 'invalid'] : choiceIds(node.act);
    return { target: { kind: 'claim', id: node.claim, lesson: lesson.id }, facet: 'appraise', type: 'recognise', spec: { answer: key, candidates }, opens, text, labels };
  }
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

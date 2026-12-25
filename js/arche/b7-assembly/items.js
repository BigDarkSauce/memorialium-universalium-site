/**
 * Pattern B7: the questions it can ask later, for the S3 memory core (js/core/learn). Pure.
 *
 *   catalogOf(lesson) -> [{ id, lesson, target, facet, itemTypes, specs, opens, text, labels? }]
 *
 * Every key is computed by the model (acts.js, model.js). Production: link a part to the part it is wired to
 * (edge), put the assembly in order (order: the S3 order item takes one key, the canonical valid order), type a
 * reading (cloze). The two picks (what the meter does under a fault, which part is open) are recognition and earn
 * no credit toward "secure" under the S3 rules. Targets carry the lesson's id.
 */
import { cellKey } from '../../core/learn/index.js';
import { answerOf, actData, formOf, choiceIds } from './acts.js';

const list = (v) => (Array.isArray(v) ? v : []);
const LANGS = ['en', 'ru'];
const say = (lesson, lang, key) => lesson.strings?.[lang]?.[key] ?? lesson.strings?.en?.[key] ?? key;
const both = (f) => Object.fromEntries(LANGS.map((lang) => [lang, f(lang)]));
const labelOf = (x, lang) => x?.label?.[lang] ?? x?.label?.en ?? x?.id;
/** The relations an edge item offers: a part is wired to the next one in the loop, or the step comes before. */
export const RELATIONS = Object.freeze(['wired-to', 'before']);

/** One edge item per wire of the assembled loop: which part comes next along the one path. */
function edgeEntries(lesson) {
  const a = lesson.model.assembly;
  const c = list(lesson.model.circuits).find((x) => x.id === a?.circuit);
  const order = list(lesson.reason.nodes).find((n) => formOf(n.act) === 'order');
  if (!c || !order) return [];
  const parts = list(c.parts);
  return parts.map((p, i) => {
    const next = parts[(i + 1) % parts.length];
    const target = { kind: 'relation', id: `${p.id}>${next.id}`, lesson: lesson.id };
    return { id: cellKey(target, 'explain'), lesson: lesson.id, target, facet: 'explain', itemTypes: ['edge'], specs: { edge: { from: p.id, to: next.id, relation: 'wired-to', relations: [...RELATIONS] } }, opens: { question: order.question, node: order.id }, text: both((lang) => `${labelOf(p, lang)} → ${labelOf(next, lang)}`) };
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
  const text = both((lang) => `${say(lesson, lang, `${node.id}.body`)} ${say(lesson, lang, `${node.id}.ask`)}`.trim());
  if (form === 'order') {
    const labels = both((lang) => Object.fromEntries(list(actData(lesson, node.id, lang).items).map((o) => [o.id, o.label])));
    return { target: { kind: 'node', id: node.id, lesson: lesson.id }, facet: 'construct', type: 'order', spec: { steps: key }, opens, text: both((lang) => say(lesson, lang, `${node.id}.body`)), labels };
  }
  if (form === 'misassemble' || form === 'diagnose') {
    const labels = both((lang) => Object.fromEntries(list(actData(lesson, node.id, lang).options).map((o) => [o.id, o.label])));
    return { target: { kind: 'claim', id: node.claim, lesson: lesson.id }, facet: form === 'diagnose' ? 'appraise' : 'predict', type: 'recognise', spec: { answer: key, candidates: choiceIds(node.act) }, opens, text, labels };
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

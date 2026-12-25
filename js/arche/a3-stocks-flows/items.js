/**
 * Pattern A3: the questions it can ask later, for the S3 memory core (js/core/learn). Pure.
 *
 *   catalogOf(lesson) -> [{ id, lesson, target, facet, itemTypes, specs, opens, text, labels? }]
 *
 * Every key is computed by the model (acts.js, model.js). Production: link a flow to the stock it fills or
 * drains (edge), put flows in order of size (order), type a level, a time, a load or a worked number (cloze).
 * The path pick is recognition and earns no credit toward "secure" under the S3 rules. Targets carry the
 * lesson's id.
 */
import { cellKey } from '../../core/learn/index.js';
import { answerOf, actData, formOf, choiceIds } from './acts.js';

const list = (v) => (Array.isArray(v) ? v : []);
const LANGS = ['en', 'ru'];
const say = (lesson, lang, key) => lesson.strings?.[lang]?.[key] ?? lesson.strings?.en?.[key] ?? key;
const both = (f) => Object.fromEntries(LANGS.map((lang) => [lang, f(lang)]));
/** The relations an edge item offers: a flow fills or drains its stock. */
export const RELATIONS = Object.freeze(['fills', 'drains']);

const opensOf = (lesson, flowId) => {
  const n = list(lesson.reason.nodes).find((x) => list(x.shows?.flows).includes(flowId) || list(x.act?.flows).includes(flowId));
  return n ? { question: n.question, node: n.id } : null;
};

function edgeEntries(lesson) {
  const stock = list(lesson.model.stocks)[0];
  const label = (x, lang) => x?.label?.[lang] ?? x?.label?.en ?? x?.id;
  return list(lesson.model.flows).flatMap((f) => {
    const opens = opensOf(lesson, f.id);
    if (!opens) return [];
    const target = { kind: 'relation', id: f.id, lesson: lesson.id };
    return [{
      id: cellKey(target, 'explain'), lesson: lesson.id, target, facet: 'explain', itemTypes: ['edge'],
      specs: { edge: { from: f.id, to: stock.id, relation: f.to !== undefined ? 'fills' : 'drains', relations: [...RELATIONS] } }, opens,
      text: both((lang) => `${label(f, lang)} → ${label(stock, lang)}`),
    }];
  });
}

/** Every way the typed answer is right to its digits, with a point or a comma. */
function accepted(value, digits) {
  const s = (Math.round(value * 10 ** digits) / 10 ** digits).toFixed(digits);
  return [...new Set([s, s.replace('.', ',')])];
}

function actEntry(lesson, node) {
  const key = answerOf(lesson, node.id);
  if (key === null) return null;
  const opens = { question: node.question, node: node.id };
  const text = both((lang) => `${say(lesson, lang, `${node.id}.body`)} ${say(lesson, lang, `${node.id}.ask`)}`.replace(/\s+\S+\.ask$/, ''));
  const form = formOf(node.act);
  if (form === 'order') {
    const labels = both((lang) => Object.fromEntries(list(actData(lesson, node.id, lang).items).map((o) => [o.id, o.label])));
    return { target: { kind: 'node', id: node.id, lesson: lesson.id }, facet: 'construct', type: 'order', spec: { steps: key }, opens, text: both((lang) => say(lesson, lang, `${node.id}.body`)), labels };
  }
  if (form === 'shape') {
    const labels = both((lang) => Object.fromEntries(list(actData(lesson, node.id, lang).options).map((o) => [o.id, o.label])));
    return { target: { kind: 'claim', id: node.claim, lesson: lesson.id }, facet: 'predict', type: 'recognise', spec: { answer: key, candidates: choiceIds(node.act) }, opens, text: both((lang) => say(lesson, lang, `${node.id}.body`)), labels };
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

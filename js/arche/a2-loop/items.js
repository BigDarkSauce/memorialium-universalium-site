/**
 * Pattern A2: the questions it can ask later, for the S3 memory core (js/core/learn). Pure.
 *
 *   catalogOf(lesson) -> [{ id, lesson, target, facet, itemTypes, specs, opens, text, labels? }]
 *
 * Every key is computed by the model (acts.js, model.js). Production: build a link with its sign (edge), put a
 * loop back in order (order), type a count or a window (cloze). The fate pick is recognition and earns no credit
 * toward "secure" under the S3 rules. Targets carry the lesson's id.
 */
import { cellKey } from '../../core/learn/index.js';
import { answerOf, actData, formOf, choiceIds } from './acts.js';

const list = (v) => (Array.isArray(v) ? v : []);
const LANGS = ['en', 'ru'];
const say = (lesson, lang, key) => lesson.strings?.[lang]?.[key] ?? lesson.strings?.en?.[key] ?? key;
const both = (f) => Object.fromEntries(LANGS.map((lang) => [lang, f(lang)]));
/** The relations an edge item offers: a link raises or lowers what it points at. */
export const RELATIONS = Object.freeze(['raises', 'lowers']);

const opensOf = (lesson, linkId) => {
  const n = list(lesson.reason.nodes).find((x) => list(x.shows?.links).includes(linkId));
  return n ? { question: n.question, node: n.id } : null;
};

function edgeEntries(lesson) {
  const label = (lang, id) => { const v = list(lesson.model.vars).find((x) => x.id === id); return v?.label?.[lang] ?? v?.label?.en ?? id; };
  return list(lesson.model.links).flatMap((l) => {
    const opens = opensOf(lesson, l.id);
    if (!opens) return [];
    const target = { kind: 'relation', id: l.id, lesson: lesson.id };
    return [{
      id: cellKey(target, 'explain'), lesson: lesson.id, target, facet: 'explain', itemTypes: ['edge'],
      specs: { edge: { from: l.from, to: l.to, relation: l.sign === -1 ? 'lowers' : 'raises', relations: [...RELATIONS] } }, opens,
      text: both((lang) => `${label(lang, l.from)} → ${label(lang, l.to)}`),
    }];
  });
}

function actEntry(lesson, node) {
  const key = answerOf(lesson, node.id);
  if (key === null) return null;
  const opens = { question: node.question, node: node.id };
  const text = both((lang) => say(lesson, lang, `${node.id}.body`));
  const form = formOf(node.act);
  const target = { kind: 'node', id: node.id, lesson: lesson.id };
  if (form === 'order') {
    const labels = both((lang) => Object.fromEntries(list(actData(lesson, node.id, lang).items).map((o) => [o.id, o.label])));
    return { target, facet: 'construct', type: 'order', spec: { steps: key }, opens, text, labels };
  }
  if (form === 'count' || form === 'window') return { target, facet: 'quantitative', type: 'cloze', spec: { accepted: [String(key)] }, opens, text: both((lang) => say(lesson, lang, `${node.id}.ask`)) };
  const labels = both((lang) => Object.fromEntries(list(actData(lesson, node.id, lang).options).map((o) => [o.id, o.label])));
  return { target: { kind: 'claim', id: node.claim, lesson: lesson.id }, facet: 'predict', type: 'recognise', spec: { answer: key, candidates: choiceIds(node.act) }, opens, text, labels };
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

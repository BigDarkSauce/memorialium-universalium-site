/**
 * Pattern A6: the questions it can ask later, for the S3 memory core (js/core/learn). Pure.
 *
 *   catalogOf(lesson) -> [{ id, lesson, target, facet, itemTypes, specs, opens, text, labels? }]
 *
 * Production: link a step to the station it makes (edge), put the steps round the ring (order), type a count
 * (cloze). Picks (the carrier, the step that loses carbon) are recognition and earn no credit under the S3 rules.
 */
import { cellKey } from '../../core/learn/index.js';
import { answerOf, actData, formOf, choiceIds } from './acts.js';
import { ringOf } from './state.js';

const list = (v) => (Array.isArray(v) ? v : []);
const LANGS = ['en', 'ru'];
const say = (lesson, lang, key) => lesson.strings?.[lang]?.[key] ?? lesson.strings?.en?.[key] ?? key;
const both = (f) => Object.fromEntries(LANGS.map((lang) => [lang, f(lang)]));
const labelOf = (x, lang) => x?.label?.[lang] ?? x?.label?.en ?? x?.id;
export const RELATIONS = Object.freeze(['makes', 'takes in']);

function edgeEntries(lesson) {
  const m = lesson.model;
  const opens = (id) => {
    const n = list(lesson.reason.nodes).find((x) => list(x.shows?.steps).includes(id));
    return n ? { question: n.question, node: n.id } : null;
  };
  return ringOf(m).arcs.flatMap((a) => {
    const o = opens(a.step);
    if (!o) return [];
    const target = { kind: 'relation', id: a.step, lesson: lesson.id };
    const step = list(m.steps).find((s) => s.id === a.step); const to = list(m.species).find((s) => s.id === a.to);
    return [{ id: cellKey(target, 'explain'), lesson: lesson.id, target, facet: 'explain', itemTypes: ['edge'], specs: { edge: { from: a.step, to: a.to, relation: 'makes', relations: [...RELATIONS] } }, opens: o, text: both((lang) => `${labelOf(step, lang)} → ${labelOf(to, lang)}`) }];
  });
}

function actEntry(lesson, node) {
  const key = answerOf(lesson, node.id);
  if (key === null) return null;
  const opens = { question: node.question, node: node.id };
  const form = formOf(node.act);
  const text = both((lang) => `${say(lesson, lang, `${node.id}.body`)} ${form === 'order' ? '' : say(lesson, lang, `${node.id}.ask`)}`.trim());
  if (form === 'order') {
    const labels = both((lang) => Object.fromEntries(list(actData(lesson, node.id, lang).items).map((o) => [o.id, o.label])));
    return { target: { kind: 'node', id: node.id, lesson: lesson.id }, facet: 'construct', type: 'order', spec: { steps: key }, opens, text, labels };
  }
  if (form === 'carrier' || form === 'fault') {
    const labels = both((lang) => Object.fromEntries(list(actData(lesson, node.id, lang).options).map((o) => [o.id, o.label])));
    return { target: { kind: 'claim', id: node.claim, lesson: lesson.id }, facet: 'appraise', type: 'recognise', spec: { answer: key, candidates: choiceIds(node.act) }, opens, text, labels };
  }
  const s = String(key);
  return { target: { kind: 'node', id: node.id, lesson: lesson.id }, facet: 'quantitative', type: 'cloze', spec: { accepted: [s] }, opens, text };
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

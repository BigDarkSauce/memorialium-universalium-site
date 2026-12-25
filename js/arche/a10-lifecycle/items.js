/**
 * Pattern A10: the questions it can ask later, for the S3 memory core (js/core/learn). Pure.
 *
 *   catalogOf(lesson) -> [{ id, lesson, target, facet, itemTypes, specs, opens, text, labels? }]
 *
 * Every key is computed by the S4 engine (acts.js). Production: link a stage to the stage an event turns it
 * into (edge), put stages or events in order (order). The picks (the stage after an event, the change that
 * breaks a property) are recognition and earn no credit toward "secure" under the S3 rules. Targets carry the
 * lesson's id.
 */
import { cellKey } from '../../core/learn/index.js';
import { modelOf } from '../../core/chart/index.js';
import { answerOf, actData, formOf, choiceIds } from './acts.js';
import { chartIn } from './model.js';

const list = (v) => (Array.isArray(v) ? v : []);
const LANGS = ['en', 'ru'];
const say = (lesson, lang, key) => lesson.strings?.[lang]?.[key] ?? lesson.strings?.en?.[key] ?? key;
const both = (f) => Object.fromEntries(LANGS.map((lang) => [lang, f(lang)]));

/** One edge item per move of the chart: which stage it leads to, from which, on which event. */
function edgeEntries(lesson) {
  const chart = lesson.model.chart;
  const events = Object.keys(chart.events ?? {});
  return modelOf(chart).transitions.filter((t) => t.target && t.ev).flatMap((t) => {
    const n = list(lesson.reason.nodes).find((x) => list(x.shows?.edges).includes(t.key));
    if (!n) return [];
    const target = { kind: 'relation', id: t.key, lesson: lesson.id };
    const label = (lang, id) => chartIn(lesson.model, lang).machine.states[id]?.meta?.label ?? id;
    return [{
      id: cellKey(target, 'explain'), lesson: lesson.id, target, facet: 'explain', itemTypes: ['edge'],
      specs: { edge: { from: t.src, to: t.target, relation: t.ev, relations: events } }, opens: { question: n.question, node: n.id },
      text: both((lang) => `${label(lang, t.src)} → ${label(lang, t.target)}`),
    }];
  });
}

function actEntry(lesson, node) {
  const key = answerOf(lesson, node.id);
  if (key === null) return null;
  const opens = { question: node.question, node: node.id };
  const text = both((lang) => say(lesson, lang, `${node.id}.body`));
  const form = formOf(node.act);
  if (form === 'order' || form === 'fire') {
    const labels = both((lang) => Object.fromEntries(list(actData(lesson, node.id, lang).items).map((o) => [o.id, o.label])));
    return { target: { kind: 'node', id: node.id, lesson: lesson.id }, facet: 'construct', type: 'order', spec: { steps: key }, opens, text, labels };
  }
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
    out.set(id, { id, lesson: lesson.id, target: e.target, facet: e.facet, itemTypes: [e.type], specs: { [e.type]: e.spec }, opens: e.opens, text: e.text, labels: e.labels });
  }
  return [...out.values()];
}

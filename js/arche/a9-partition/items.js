/**
 * Pattern A9: the questions it can ask later, for the S3 memory core (js/core/learn). Pure.
 *
 *   catalogOf(lesson) -> [{ id, lesson, target, facet, itemTypes, specs, opens, text, labels? }]
 *
 * Every key is computed from the tree (acts.js, model.js). Production: type a missing part, a share, a total,
 * or a stated rate worked from its counts (cloze). The picks (route, compare, broken) are recognition and earn
 * no credit toward "secure" under the S3 rules. Targets carry the lesson's id.
 */
import { cellKey } from '../../core/learn/index.js';
import { answerOf, actData, formOf, choiceIds, NUMBER_FORMS } from './acts.js';
import { percentOf, sumOf } from './model.js';

const list = (v) => (Array.isArray(v) ? v : []);
const LANGS = ['en', 'ru'];
const say = (lesson, lang, key) => lesson.strings?.[lang]?.[key] ?? lesson.strings?.en?.[key] ?? key;
const both = (f) => Object.fromEntries(LANGS.map((lang) => [lang, f(lang)]));

/** Every way the typed answer is right to its digits, with a point or a comma. */
function accepted(value, digits) {
  const s = (Math.round(value * 10 ** digits) / 10 ** digits).toFixed(digits);
  return [...new Set([s, s.replace('.', ',')])];
}

/** A stated rate asked back from its counts: "sensitivity: 44 of 51 = ?%". */
function rateEntries(lesson) {
  return list(lesson.model.rates).flatMap((r) => {
    const n = list(lesson.reason.nodes).find((x) => list(x.shows?.rates).includes(r.id));
    if (!n) return [];
    const num = sumOf(lesson.model, r.tree, r.num); const den = sumOf(lesson.model, r.tree, r.den);
    const target = { kind: 'node', id: n.id, lesson: lesson.id };
    const text = both((lang) => `${r.label?.[lang] ?? r.label?.en ?? r.id}: ${say(lesson, lang, 'line.of').replace('{n}', num).replace('{d}', den)} = ?%`);
    return [{ target, facet: 'quantitative', type: 'cloze', spec: { accepted: accepted(percentOf(num, den, r.digits ?? 1), r.digits ?? 1) }, opens: { question: n.question, node: n.id }, text }];
  });
}

function actEntry(lesson, node) {
  const key = answerOf(lesson, node.id);
  if (key === null) return null;
  const opens = { question: node.question, node: node.id };
  if (NUMBER_FORMS.includes(formOf(node.act))) {
    const digits = formOf(node.act) === 'share' ? (node.act.digits ?? 1) : 0;
    const text = both((lang) => `${say(lesson, lang, `${node.id}.body`)} ${say(lesson, lang, `${node.id}.ask`)}`);
    return { target: { kind: 'node', id: node.id, lesson: lesson.id }, facet: 'quantitative', type: 'cloze', spec: { accepted: accepted(key, digits) }, opens, text };
  }
  const labels = both((lang) => Object.fromEntries(list(actData(lesson, node.id, lang).options).map((o) => [o.id, o.label])));
  return { target: { kind: 'claim', id: node.claim, lesson: lesson.id }, facet: 'predict', type: 'recognise', spec: { answer: key, candidates: choiceIds(node.act) }, opens, text: both((lang) => say(lesson, lang, `${node.id}.body`)), labels };
}

export function catalogOf(lesson) {
  const out = new Map();
  const entries = [...list(lesson.reason.nodes).filter((n) => n.act).map((n) => actEntry(lesson, n)), ...rateEntries(lesson)];
  for (const e of entries) {
    if (!e) continue;
    const id = cellKey(e.target, e.facet);
    if (out.has(id)) continue;
    out.set(id, { id, lesson: lesson.id, target: e.target, facet: e.facet, itemTypes: [e.type], specs: { [e.type]: e.spec }, opens: e.opens, text: e.text, ...(e.labels ? { labels: e.labels } : {}) });
  }
  return [...out.values()];
}

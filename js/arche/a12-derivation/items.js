/**
 * Pattern A12: the questions it can ask later, for the S3 memory core (js/core/learn). Pure.
 *
 *   catalogOf(lesson) -> [{ id, lesson, target, facet, itemTypes, specs, opens, text, labels? }]
 *
 * Production: name the rule of each checked step (cloze, accepted in English or Russian), type the value an
 * evaluate act asks for (cloze), put the derivation in order (order). The rule and fault picks are recognition and
 * earn no credit toward "secure" under the S3 rules. Every key is computed (acts.js, model.js). Targets carry the
 * lesson's id.
 */
import { cellKey } from '../../core/learn/index.js';
import { answerOf, actData, formOf, choiceIds } from './acts.js';
import { lineFault } from './model.js';

const list = (v) => (Array.isArray(v) ? v : []);
const LANGS = ['en', 'ru'];
const say = (lesson, lang, key) => lesson.strings?.[lang]?.[key] ?? lesson.strings?.en?.[key] ?? key;
const both = (f) => Object.fromEntries(LANGS.map((lang) => [lang, f(lang)]));
const RULE_ASK = Object.freeze({ en: 'Which rule makes this line from the line above it?', ru: 'Какое правило даёт эту строку из строки над ней?' });

const opensOf = (lesson, lineId) => {
  const n = list(lesson.reason.nodes).find((x) => list(x.shows?.lines).includes(lineId));
  return n ? { question: n.question, node: n.id } : null;
};

function ruleEntries(lesson) {
  return list(lesson.model.lines).filter((l) => l.kind === 'step' && lineFault(lesson.model, l.id) === null).flatMap((l) => {
    const opens = opensOf(lesson, l.id);
    if (!opens) return [];
    const target = { kind: 'claim', id: l.claim, lesson: lesson.id };
    return [{
      id: cellKey(target, 'explain'), lesson: lesson.id, target, facet: 'explain', itemTypes: ['cloze'],
      specs: { cloze: { accepted: [...new Set(LANGS.map((lang) => say(lesson, lang, `rule.${l.rule}`)))] } }, opens,
      text: both((lang) => `${l.say?.[lang] ?? l.say?.en} — ${RULE_ASK[lang]}`),
    }];
  });
}

function actEntry(lesson, node) {
  const key = answerOf(lesson, node.id);
  if (key === null) return null;
  const opens = { question: node.question, node: node.id };
  const text = both((lang) => say(lesson, lang, `${node.id}.body`));
  const form = formOf(node.act);
  if (form === 'order') {
    const labels = both((lang) => Object.fromEntries(list(actData(lesson, node.id, lang).items).map((o) => [o.id, o.label])));
    return { target: { kind: 'node', id: node.id, lesson: lesson.id }, facet: 'construct', type: 'order', spec: { steps: key }, opens, text, labels };
  }
  if (form === 'evaluate') return { target: { kind: 'node', id: node.id, lesson: lesson.id }, facet: 'quantitative', type: 'cloze', spec: { accepted: [String(key), String(key).replace('.', ',')] }, opens, text };
  const labels = both((lang) => Object.fromEntries(list(actData(lesson, node.id, lang).options).map((o) => [o.id, o.label])));
  return { target: { kind: 'node', id: node.id, lesson: lesson.id }, facet: 'predict', type: 'recognise', spec: { answer: key, candidates: choiceIds(node.act) }, opens, text, labels };
}

export function catalogOf(lesson) {
  const out = new Map();
  for (const e of ruleEntries(lesson)) if (!out.has(e.id)) out.set(e.id, e);
  for (const node of list(lesson.reason.nodes).filter((n) => n.act)) {
    const e = actEntry(lesson, node);
    if (!e) continue;
    const id = cellKey(e.target, e.facet);
    if (out.has(id)) continue;
    out.set(id, { id, lesson: lesson.id, target: e.target, facet: e.facet, itemTypes: [e.type], specs: { [e.type]: e.spec }, opens: e.opens, text: e.text, ...(e.labels ? { labels: e.labels } : {}) });
  }
  return [...out.values()];
}

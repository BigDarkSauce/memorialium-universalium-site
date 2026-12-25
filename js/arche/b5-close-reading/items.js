/**
 * Pattern B5: the questions it can ask later, for the S3 memory core (js/core/learn). Pure.
 *
 *   catalogOf(lesson) -> [{ id, lesson, target, facet, itemTypes, specs, opens, text, labels? }]
 *
 * Every key is computed from the model (acts.js, model.js). Typed answers are production: the device a marked
 * span shows (from the closed list, in either language), the line a span stands on, a stanza's count of end
 * sounds; the document's order of devices is an order item. The picks of the room (device, frame) are
 * recognition and earn no credit toward "secure" under the S3 rules. Targets carry the lesson's id.
 */
import { cellKey } from '../../core/learn/index.js';
import { answerOf, formOf } from './acts.js';

const list = (v) => (Array.isArray(v) ? v : []);
const LANGS = ['en', 'ru'];
const say = (lesson, lang, key) => lesson.strings?.[lang]?.[key] ?? lesson.strings?.en?.[key] ?? key;
const both = (f) => Object.fromEntries(LANGS.map((lang) => [lang, f(lang)]));

/** A marked span asks for its device by name: "line 9, ‘never-ending line’: which device?" */
function deviceEntries(lesson) {
  const devices = new Map(list(lesson.model.devices).map((d) => [d.id, d]));
  return list(lesson.model.annotations).filter((a) => a.device !== null && a.device !== 'rhyme' && devices.has(a.device)).map((a) => ({
    target: { kind: 'claim', id: a.claim, lesson: lesson.id }, facet: 'recall', type: 'cloze',
    spec: { accepted: LANGS.map((l) => devices.get(a.device).label[l]).filter(Boolean) },
    opens: { question: list(lesson.reason.questions)[0]?.id }, text: both(() => `${a.line}: ‘${a.text}’`),
  }));
}

function actEntry(lesson, node) {
  const key = answerOf(lesson, node.id);
  if (key === null) return null;
  const opens = { question: node.question, node: node.id };
  const form = formOf(node.act);
  const text = both((lang) => (node.act.type === 'derive' ? say(lesson, lang, `${node.id}.ask`) : say(lesson, lang, `${node.id}.body`)));
  if (form === 'line' || form === 'count') return { target: { kind: 'node', id: node.id, lesson: lesson.id }, facet: 'recall', type: 'cloze', spec: { accepted: [String(key)] }, opens, text };
  if (form === 'argument') return { target: { kind: 'node', id: node.id, lesson: lesson.id }, facet: 'explain', type: 'order', spec: { steps: key }, opens, text };
  return { target: { kind: 'claim', id: node.claim, lesson: lesson.id }, facet: 'appraise', type: 'recognise', spec: { answer: key, candidates: list(node.act.choices) }, opens, text };
}

export function catalogOf(lesson) {
  const out = new Map();
  const entries = [...list(lesson.reason.nodes).filter((n) => n.act).map((n) => actEntry(lesson, n)), ...deviceEntries(lesson)].filter(Boolean);
  for (const e of entries) {
    const id = cellKey(e.target, e.facet);
    if (out.has(id)) continue;
    out.set(id, { id, lesson: lesson.id, target: e.target, facet: e.facet, itemTypes: [e.type], specs: { [e.type]: e.spec }, opens: e.opens, text: e.text });
  }
  return [...out.values()];
}

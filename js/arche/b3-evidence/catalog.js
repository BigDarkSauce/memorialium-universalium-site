/**
 * Pattern B3: what a later session may ask (plan 3.11), for the S3 memory core. Pure. Production items
 * only where the map holds the key: the number a result states (cloze), a claim's evidence chain in order
 * (order), and each quoted relation between two claims (edge). Targets carry the lesson's id.
 *
 *   catalogOf(lesson) -> [{ id, lesson, target, facet, itemTypes, specs, opens, text }]
 */
import { cellKey } from '../../core/learn/index.js';
import { hostLesson, statedNumber } from './host.js';

const list = (v) => (Array.isArray(v) ? v : []);
const LANGS = ['en', 'ru'];
const say = (t, lang) => (t && typeof t === 'object' ? (t[lang] ?? t.en ?? '') : String(t ?? ''));
const both = (f) => Object.fromEntries(LANGS.map((lang) => [lang, f(lang)]));
export const RELATION_TYPES = Object.freeze(['supports', 'undermines', 'qualifies', 'depends-on']);

export function catalogOf(stored) {
  const lesson = hostLesson(stored);
  const m = lesson.model;
  const nodeOf = (claim) => list(lesson.reason.nodes).find((n) => n.claim === claim);
  const opens = (claim) => { const n = nodeOf(claim); return n ? { question: n.question, node: n.id } : null; };
  const out = new Map();
  const add = (e) => { if (e.opens && !out.has(e.id)) out.set(e.id, e); };
  for (const r of list(m.results)) {
    const n = statedNumber(r);
    if (!n) continue;
    const target = { kind: 'claim', id: r.claim, lesson: lesson.id };
    add({ id: cellKey(target, 'recall'), lesson: lesson.id, target, facet: 'recall', itemTypes: ['cloze'], specs: { cloze: { accepted: [String(n.value), String(n.value).replace('.', ',')] } }, opens: opens(r.claim), text: n.text });
  }
  for (const node of list(lesson.reason.nodes).filter((x) => x.act?.type === 'rebuild')) {
    const target = { kind: 'node', id: node.id, lesson: lesson.id };
    add({ id: cellKey(target, 'procedure'), lesson: lesson.id, target, facet: 'procedure', itemTypes: ['order'], specs: { order: { steps: ['claim', 'method', 'result', 'limit'] } }, opens: { question: node.question, node: node.id }, text: both((lang) => say(lesson.strings[lang][`${node.id}.body`], lang)) });
  }
  for (const e of list(m.relations)) {
    if (e.inference || !RELATION_TYPES.includes(e.type)) continue;
    const target = { kind: 'relation', id: e.id, lesson: lesson.id };
    const short = (id, lang) => say(list(m.claims).find((c) => c.id === id)?.short, lang);
    add({ id: cellKey(target, 'explain'), lesson: lesson.id, target, facet: 'explain', itemTypes: ['edge'], specs: { edge: { from: e.from, to: e.to, relation: e.type, relations: [...RELATION_TYPES] } }, opens: opens(e.to), text: both((lang) => `${short(e.from, lang)} → ${short(e.to, lang)}`) });
  }
  return [...out.values()];
}

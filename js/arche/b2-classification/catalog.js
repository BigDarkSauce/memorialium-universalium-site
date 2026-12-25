/**
 * Pattern B2: what a later session may ask (plan 3.11), for the S3 memory core. Pure. Production items only,
 * where the matrix holds the key: the bands in order along the measured attribute (order), and each band's
 * edges as numbers to type (cloze). Targets carry the lesson's id; each entry opens the step that taught it.
 *
 *   catalogOf(lesson) -> [{ id, lesson, target, facet, itemTypes, specs, opens, text }]
 */
import { cellKey } from '../../core/learn/index.js';
import { hostLesson } from './host.js';

const list = (v) => (Array.isArray(v) ? v : []);
const LANGS = ['en', 'ru'];
const say = (t, lang) => (t && typeof t === 'object' ? (t[lang] ?? t.en ?? '') : String(t ?? ''));
const both = (f) => Object.fromEntries(LANGS.map((lang) => [lang, f(lang)]));
const numberText = (n) => [String(n), String(n).replace('.', ',')];

export function catalogOf(stored) {
  const lesson = hostLesson(stored);
  const m = lesson.model; const unit = m.cols?.unit ?? '';
  const nodeShowing = (id) => list(lesson.reason.nodes).find((n) => list(list(lesson.steps).find((s) => `n.${s.id}` === n.id)?.show).includes(id));
  const out = new Map();
  const add = (e) => { if (e.opens && !out.has(e.id)) out.set(e.id, e); };
  const rebuild = list(lesson.reason.nodes).find((n) => n.act?.type === 'rebuild');
  if (rebuild) {
    const target = { kind: 'node', id: rebuild.id, lesson: lesson.id };
    const steps = [...list(m.cols.bands)].sort((a, b) => a.min - b.min).map((b) => b.id);
    add({ id: cellKey(target, 'procedure'), lesson: lesson.id, target, facet: 'procedure', itemTypes: ['order'], specs: { order: { steps } }, opens: { question: rebuild.question, node: rebuild.id }, text: both((lang) => say(m.cols.name, lang)) });
  }
  for (const b of list(m.cols?.bands)) {
    const n = nodeShowing(b.id);
    if (!n) continue;
    const target = { kind: 'claim', id: b.id, lesson: lesson.id };
    add({ id: cellKey(target, 'recall'), lesson: lesson.id, target, facet: 'recall', itemTypes: ['cloze'], specs: { cloze: { accepted: numberText(b.max) } }, opens: { question: n.question, node: n.id }, text: both((lang) => `${say(b.name, lang)}: ${b.minExcl ? '>' : ''}${b.min}–…${unit}`) });
  }
  return [...out.values()];
}

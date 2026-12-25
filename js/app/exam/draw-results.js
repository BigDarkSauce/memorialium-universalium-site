// The handed-in paper: today's count, the readiness report (an interval with its coverage, or why not),
// confidence beside outcome, and each question with the learner's answer, the right one and the way back to
// the step that teaches it. Right answers appear only here, after the paper is judged. No points or praise.
import { el } from './dom.js';
import { titleOf } from './lessons.js';
import { MIN_DELAYED } from '../../core/exam/index.js';

const pct = (x) => Math.round(x * 100);

function readinessLines(doc, t, r, lessons, lang) {
  if (!r.ready) return [el(doc, 'p', { class: 'exam__body', 'data-readiness': r.reason, text: t(`end.refuse.${r.reason}`, { n: r.n ?? 0, min: MIN_DELAYED }) })];
  const names = r.relativeTo.map((id) => titleOf(lessons.find((l) => l.id === id) ?? { id, lesson: {} }, lang)).join('; ');
  return [
    el(doc, 'p', { class: 'exam__body', 'data-readiness': 'interval', 'data-low': r.low.toFixed(4), 'data-high': r.high.toFixed(4), 'data-n': r.n, 'data-coverage': r.coverage.toFixed(4), text: t('end.ready', { low: pct(r.low), high: pct(r.high), level: pct(r.level), k: r.k, n: r.n }) }),
    el(doc, 'p', { class: 'exam__note', text: t('end.coverage', { c: pct(r.coverage), list: names }) }),
  ];
}

function calibrationList(doc, t, r) {
  const rows = [1, 2, 3].filter((k) => r.calibration.byConfidence[k].n > 0)
    .map((k) => el(doc, 'li', { text: t('end.cal.row', { label: t(`sure.${k}`), right: r.calibration.byConfidence[k].right, n: r.calibration.byConfidence[k].n }) }));
  return rows.length ? [el(doc, 'h3', { class: 'exam__h', text: t('end.calibration') }), el(doc, 'ul', { class: 'exam__list' }, rows)] : [];
}

/**
 * @param {{ doc: Document, t: Function, lang: string, lessons: object[], rows: object[], readiness: object, words: { prompt: string, yours: string, right: string }[], today: { k: number, n: number }, keepLang: Function }} x
 */
export function drawResults({ doc, t, lang, lessons, rows, readiness, words, today, keepLang }) {
  const items = rows.map((row, i) => el(doc, 'li', { class: 'exam__result', 'data-outcome': row.outcome }, [
    el(doc, 'p', { class: 'exam__result-head' }, [el(doc, 'strong', { text: t(`outcome.${row.outcome}`) }), ` · ${titleOf(lessons.find((l) => l.id === row.lesson), lang)}`]),
    el(doc, 'p', { class: 'exam__result-stem', text: words[i].prompt }),
    el(doc, 'p', { class: 'exam__result-line' }, [`${t('end.yours')}: `, words[i].yours || t('end.none')]),
    row.outcome === 'right' ? null : el(doc, 'p', { class: 'exam__result-line' }, [`${t('end.right')}: `, words[i].right]),
    row.outcome === 'right' ? null : el(doc, 'a', { class: 'tool', href: keepLang(row.review), 'data-review': row.lesson, text: t('end.review') }),
  ]));
  return [
    el(doc, 'p', { class: 'sitting__eyebrow', text: t('end.eyebrow') }),
    el(doc, 'h2', { class: 'sitting__title', id: 'exam-title', text: t('end.title') }),
    el(doc, 'p', { class: 'exam__body', 'data-today': `${today.k}/${today.n}`, text: t('end.count', { k: today.k, n: today.n }) }),
    ...readinessLines(doc, t, readiness, lessons, lang),
    ...calibrationList(doc, t, readiness),
    el(doc, 'h3', { class: 'exam__h', text: t('end.rows') }),
    el(doc, 'ol', { class: 'exam__results' }, items),
    el(doc, 'a', { class: 'tool', href: keepLang('./session.html'), text: t('end.practise') }),
  ];
}

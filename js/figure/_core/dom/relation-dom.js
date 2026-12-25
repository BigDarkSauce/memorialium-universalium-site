/**
 * The relation question drawn for a page (session and exam): the two ends as nodes, the line between them in
 * the family of the relation the learner chose (pencil and "?" before a choice), and the sentence that line
 * says, under it. The swatch is the same line, small, beside each choice, so the choice and the drawing agree.
 *
 *   relationFigure(doc, { from, to, type, sign, lang, w }) -> <figure class="mu-relation">
 *   relationSwatchEl(doc, type)                           -> <svg aria-hidden> for a choice
 *
 * The page keeps its one live region: the figure's name is the sentence, and the checked choice says itself.
 * The sentence is the learner's relation, never the key: the key is not in the page until the answer is judged.
 */
import { relationObjects, relationSwatch } from './relation-figure.js';
import { marksOf, appendMarks } from './marks.js';

const NS = 'http://www.w3.org/2000/svg';
const WAIT = Object.freeze({ en: (a, b) => `${a} … ${b}: the link is not chosen yet.`, ru: (a, b) => `${a} … ${b}: связь ещё не выбрана.` });

function svgOf(doc, view, cls) {
  const s = doc.createElementNS(NS, 'svg');
  s.setAttribute('viewBox', `${view.x} ${view.y} ${view.w} ${view.h}`);
  s.setAttribute('class', cls);
  return s;
}

/** @param {Document} doc @param {{ from: string, to: string, type?: string|null, sign?: number, lang?: string, w?: number }} o */
export function relationFigure(doc, { from, to, type = null, sign, lang = 'en', w = 440 }) {
  const r = relationObjects({ from, to, type, sign, lang, w });
  const fig = doc.createElement('figure');
  fig.className = 'mu-relation';
  fig.dataset.drawn = type ?? '';   // not data-relation: the page's choices carry that name
  const pic = svgOf(doc, r.view, 'mu-fig mu-relation__fig');
  const said = r.sentence || (WAIT[lang] ?? WAIT.en)(from, to);
  pic.setAttribute('role', 'img');
  pic.setAttribute('aria-label', said);
  appendMarks(doc, pic, marksOf(r.objects));
  const cap = doc.createElement('figcaption');
  cap.className = 'mu-relation__says';
  cap.textContent = r.sentence;
  if (!r.sentence) cap.hidden = true;
  fig.append(pic, cap);
  return fig;
}

/** @param {Document} doc @param {string} type @param {{ sign?: number }} [o] */
export function relationSwatchEl(doc, type, { sign, lang } = {}) {
  const sw = relationSwatch(type, { sign, lang: lang ?? (doc.documentElement.lang?.startsWith('ru') ? 'ru' : 'en') });
  const s = svgOf(doc, sw.view, 'mu-fig mu-relation__swatch');
  s.setAttribute('aria-hidden', 'true');
  s.setAttribute('focusable', 'false');
  appendMarks(doc, s, marksOf(sw.objects));
  return s;
}

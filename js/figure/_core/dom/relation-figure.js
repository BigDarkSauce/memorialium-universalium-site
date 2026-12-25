/**
 * One relation drawn between two named ends, for a question that asks which relation holds (session and exam)
 * and for the swatches that teach the grammar beside each choice. Pure: figure objects only.
 *
 *   relationObjects({ from, to, type, sign, lang, w }) -> { objects, view, sentence }
 *   relationSwatch(type, { sign })                     -> { objects, view }
 *
 * Before the learner chooses (type null) the line is pencil with a question mark: nothing is claimed, so
 * nothing has a head, a family or a sentence. After a choice the line takes the family of the CHOSEN relation,
 * which may be wrong; the sentence says the learner's relation, not the key (the key is never in the page).
 * The ends carry no picture here: the question names them and the item's own figure (if any) stands beside it,
 * so a picture here would only repeat or invent. Their outline is the neutral `entity` family: an end may be a thing,
 * a quantity or a whole statement, and a narrower family (a definition's ≡, a claim's ribbon) would say more than the item.
 */
import { connector } from '../connect.js';
import { node } from '../node.js';
import { sentenceOf, styleOf } from '../../../core/know/relations.js';

/** An association has no head that says it: its linking word stands on the line (the connector requires one). */
export function linkWord(type, lang = 'en') {
  const s = styleOf(type);
  return s.family === 'association' ? s.phrase[lang === 'ru' ? 'ru' : 'en'] : undefined;
}

// Words the exam offers that the grammar has no type for (js/core/exam/words.js): drawn as the grammar's own type,
// and said with the exam's word so the drawing and the choice agree. Request to R3 in docs/research/43.
const ALIAS = Object.freeze({
  raises: { type: 'causes', sign: 1 },
  lowers: { type: 'causes', sign: -1 },
  'leads-to': { type: 'causes', phrase: { en: 'leads to', ru: 'приводит к' } },
});
/** @returns {{ type: string, sign?: number, phrase?: string }} the grammar's type for a relation id */
export function drawnAs(type, sign, lang = 'en') {
  const a = Object.hasOwn(ALIAS, type) ? ALIAS[type] : null;
  if (!a) return { type, sign };
  return { type: a.type, sign: a.sign ?? sign, ...(a.phrase ? { phrase: a.phrase[lang === 'ru' ? 'ru' : 'en'] } : {}) };
}

// Two pairs the grammar draws alike (docs/research/43, request 1 to R3): until connect.js tells them apart, a word
// on the line does. A counterfactual is a cause that did not happen; a derivation from mathematics is marked "=".
const STOPGAP = Object.freeze({ counterfactual: { en: 'if', ru: 'если' }, 'math-depends': { en: '=', ru: '=' } });
export const stopgapWord = (type, lang = 'en') => STOPGAP[type]?.[lang === 'ru' ? 'ru' : 'en'];
/** Where a whole linking word will not fit (a swatch, the strip): an association as a sign, "≠" for a contrast. */
export const shortWord = (type) => (linkWord(type) ? (type === 'contrast' ? '≠' : '~') : stopgapWord(type));

const MIN_H = 78; const PAD = 6; const LINE = 18; const SIZE = 14;

const linesIn = (objects, id) => objects.filter((o) => o.id.startsWith(`${id}.l`) && /\.l\d+$/.test(o.id)).length;

/** Both ends as nodes of one height, tall enough for the longer label (node() wraps the words itself). */
function ends(from, to, w) {
  const nodeW = Math.min(150, Math.max(110, (w - 140) / 2));
  const draw = (h) => {
    const a = { x: PAD, y: PAD, w: nodeW, h }; const b = { x: w - PAD - nodeW, y: PAD, w: nodeW, h };
    return { a, b, objects: [...node({ id: 'rel.from', family: 'entity', box: a, label: from, size: SIZE }), ...node({ id: 'rel.to', family: 'entity', box: b, label: to, size: SIZE })] };
  };
  const first = draw(MIN_H);
  const lines = Math.max(linesIn(first.objects, 'rel.from'), linesIn(first.objects, 'rel.to'));
  const h = Math.max(MIN_H, lines * LINE + 34);
  return h === MIN_H ? { ...first, h } : { ...draw(h), h };
}

export function relationObjects({ from, to, type = null, sign, lang = 'en', w = 420 }) {
  const { a, b, objects, h: H } = ends(from, to, w);
  const midY = PAD + H / 2;
  const points = [[a.x + a.w + 4, midY], [b.x - 4, midY]];
  if (!type) {
    const mx = (points[0][0] + points[1][0]) / 2;
    objects.push({ id: 'rel.line', kind: 'path', d: `M ${points[0][0]} ${midY} L ${points[1][0]} ${midY}`, ink: 'ink-3', width: 1.4, dash: '4 4' },
      { id: 'rel.ask', kind: 'text', x: mx, y: midY - 8, text: '?', size: 18, anchor: 'middle', ink: 'ink-2', role: 'label', weight: 600 });
    return { objects, view: { x: 0, y: 0, w, h: H + 2 * PAD }, sentence: '' };
  }
  const d = drawnAs(type, sign, lang);
  objects.push(...connector({ id: 'rel.c', type: d.type, points, sign: d.sign, label: linkWord(d.type, lang) ?? stopgapWord(type, lang), size: 14 }));
  return { objects, view: { x: 0, y: 0, w, h: H + 2 * PAD }, sentence: sentenceOf(d.type, from, to, { lang, sign: d.sign, phrase: d.phrase }) };
}

/** Smallest text the pages draw (the checks' floor): a symbol on a line is never smaller. */
export const MIN_TEXT = 12;

/**
 * A short connector of one type: what the line of that relation looks like, beside the choice that names it.
 * Drawn at the size it is shown (56 by 32 px, view = pixels), so its symbol keeps the 12 px floor; the line runs
 * low enough that a word the connector writes above it (the stopgap "if", "=") stays inside the box.
 */
export const SWATCH = Object.freeze({ w: 56, h: 32, y: 22 });
export function relationSwatch(type, { sign, lang = 'en' } = {}) {
  const d = drawnAs(type, sign, lang);
  const sym = linkWord(d.type) ? shortWord(d.type) : stopgapWord(d.type, lang);
  const objects = connector({ id: `sw.${type}`, type: d.type, points: [[3, SWATCH.y], [SWATCH.w - 3, SWATCH.y]], sign: d.sign, label: sym, size: MIN_TEXT, quietMid: true });
  return { objects: objects.filter((o) => !o.id.endsWith('.word.bg')), view: { x: 0, y: 0, w: SWATCH.w, h: SWATCH.h } };
}

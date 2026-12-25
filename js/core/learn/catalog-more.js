// More of what a session may ask, each made from the lesson's own data and never typed in as an answer:
//   cloze      one number of a card, which the model computes or a claim states, blanked out of that card;
//   recognise  a card's words, and its title among the titles of its neighbours in the question;
//   classify   the misconceptions the graph contradicts, to be told from the claims that contradict them;
//   diagnose   a question's chain with one step replaced by the misconception its claim contradicts;
//   label      the pattern's parts (its layers or bodies), to be named on the picture.
// Pure. The words are the lesson's (cards, titles, claim sentences, names of parts); a host that draws a
// classify, diagnose or label item adds its own words for the task. The last two and `label` need a page
// that can draw them: a catalogue lists them whether or not one exists yet.

import { CATALOG_LANGS, entry, claimTarget, reader, sayKnown, spineOf } from './catalog.js';

const list = (v) => (Array.isArray(v) ? v : []);
const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const both = (make) => Object.fromEntries(CATALOG_LANGS.map((lang) => [lang, make(lang)]));
export const BLANK = '___';
const MIN_SIBLINGS = 2;
const MIN_PINS = 3;

/** A card's number as the card writes it: its declared decimals, rounded half up; a comma in Russian. */
function writtenAs(number, lang) {
  const digits = Number.isInteger(number.digits) ? number.digits : 0;
  const scale = 10 ** digits;
  const text = digits > 0 ? (Math.round(number.value * scale) / scale).toFixed(digits) : String(number.value);
  return lang === 'ru' ? text.replace('.', ',') : text;
}

/** Where `written` stands in `body` as a whole number (not inside a longer one); null unless it stands there exactly once. */
function placeOf(body, written) {
  const found = [];
  for (let at = body.indexOf(written); at !== -1; at = body.indexOf(written, at + 1)) {
    const before = body[at - 1] ?? ' '; const after = body.slice(at + written.length, at + written.length + 2);
    if (/[\d.,]/u.test(before) || /^\d/u.test(after) || /^[.,]\d/u.test(after)) continue;
    found.push(at);
  }
  return found.length === 1 ? found[0] : null;
}

function clozeEntries(lesson) {
  const out = [];
  for (const node of list(lesson.reason?.nodes)) {
    if (isObj(node.act) || !list(node.numbers).length) continue;
    // The last number of the card that can be blanked in both languages: a card usually ends on its result.
    for (const number of [...list(node.numbers)].reverse()) {
      if (typeof number.value !== 'number' || !Number.isFinite(number.value)) continue;
      const placed = both((lang) => { const body = reader(lesson, lang)(`${node.id}.body`); const written = writtenAs(number, lang); const at = placeOf(body, written); return at === null ? null : { body, written, at }; });
      if (CATALOG_LANGS.some((lang) => placed[lang] === null)) continue;
      const target = claimTarget(lesson, node);
      const accepted = [...new Set(CATALOG_LANGS.map((lang) => placed[lang].written))];
      const text = both((lang) => { const p = placed[lang]; return { prompt: `${p.body.slice(0, p.at)}${BLANK}${p.body.slice(p.at + p.written.length)}` }; });
      out.push(entry(lesson, node, target, 'recall', 'cloze', { target, facet: 'recall', accepted }, text));
      break;
    }
  }
  return out;
}

function recogniseEntries(lesson) {
  const out = [];
  const plain = list(lesson.reason?.nodes).filter((n) => !isObj(n.act) && n.option === undefined);
  const worded = (n) => CATALOG_LANGS.every((lang) => { const t = reader(lesson, lang); return t(`${n.id}.title`) && t(`${n.id}.body`); });
  for (const node of plain.filter(worded)) {
    const siblings = plain.filter((n) => n.question === node.question && n.id !== node.id && worded(n));
    if (siblings.length < MIN_SIBLINGS) continue;
    const target = claimTarget(lesson, node);
    const ids = [node.id, ...siblings.map((n) => n.id)];
    const text = both((lang) => { const t = reader(lesson, lang); return { prompt: t(`${node.id}.body`), options: Object.fromEntries(ids.map((id) => [id, t(`${id}.title`)])) }; });
    out.push(entry(lesson, node, target, 'recall', 'recognise', { target, facet: 'recall', answer: node.id, candidates: ids }, text));
  }
  return out;
}

/** The pairs the graph itself gives: a claim that contradicts a misconception, with the node that carries the claim. */
function contradicted(lesson) {
  const nodes = list(lesson.reason?.nodes);
  const known = new Map(list(lesson.know?.nodes).map((k) => [k.id, k]));
  return list(lesson.know?.relations)
    .filter((r) => r.type === 'contradicts' && known.get(r.to)?.type === 'misconception' && known.has(r.from))
    .map((r) => ({ relation: r, node: nodes.find((n) => n.claim === r.from && !isObj(n.act)) ?? nodes.find((n) => n.claim === r.from) ?? null }))
    .filter((p) => p.node && CATALOG_LANGS.every((lang) => sayKnown(lesson, p.relation.from, lang) && sayKnown(lesson, p.relation.to, lang)));
}

function classifyEntries(lesson, pairs) {
  if (pairs.length < 1) return [];
  const first = pairs[0];
  const ids = [...new Set(pairs.flatMap((p) => [p.relation.to, p.relation.from]))];
  const category = (id) => (pairs.some((p) => p.relation.to === id) ? 'misconception' : 'holds');
  const target = { kind: 'relation', id: first.relation.id, lesson: lesson.id };
  const spec = { target, facet: 'appraise', categories: ['holds', 'misconception'], instances: ids.map((id) => ({ id, category: category(id) })) };
  const text = both((lang) => ({ prompt: reader(lesson, lang)('title', lesson.id), instances: Object.fromEntries(ids.map((id) => [id, sayKnown(lesson, id, lang)])) }));
  return [entry(lesson, first.node, target, 'appraise', 'classify', spec, text)];
}

function diagnoseEntries(lesson, pairs) {
  const out = [];
  for (const q of list(lesson.reason?.questions)) {
    const own = pairs.filter((p) => p.node.question === q.id);
    const answer = list(lesson.reason?.nodes).find((n) => n.id === q.answerNode);
    if (own.length < 1 || !answer) continue;
    const elements = [...new Set([...spineOf(lesson, q.id), ...own.map((p) => p.node.id)])];
    const repairs = [...new Set(pairs.map((p) => p.relation.from))];
    const target = { kind: 'node', id: answer.id, lesson: lesson.id };
    // `shows` tells a host which misconception stands in for each faulty step; the item itself never reads it.
    const spec = { target, facet: 'explain', elements, repairs, faults: own.map((p) => ({ element: p.node.id, repair: p.relation.from })), shows: Object.fromEntries(own.map((p) => [p.node.id, p.relation.to])) };
    const text = both((lang) => {
      const t = reader(lesson, lang);
      return {
        prompt: t(`${q.id}.label`, t(`${q.id}.hook`, q.id)), elements: Object.fromEntries(elements.map((id) => [id, t(`${id}.title`, id)])),
        repairs: Object.fromEntries(repairs.map((id) => [id, sayKnown(lesson, id, lang)])), faults: Object.fromEntries(own.map((p) => [p.node.id, sayKnown(lesson, p.relation.to, lang)])),
      };
    });
    out.push(entry(lesson, answer, target, 'explain', 'diagnose', spec, text));
  }
  return out;
}

function labelEntries(lesson, keys) {
  const parts = list(keys.labelParts?.(lesson));
  const first = list(lesson.reason?.nodes)[0];
  const named = parts.filter((p) => CATALOG_LANGS.every((lang) => typeof p.names?.[lang] === 'string' && p.names[lang].length > 0));
  if (named.length < MIN_PINS || !first) return [];
  const target = { kind: 'node', id: first.id, lesson: lesson.id };
  const spec = { target, facet: 'recall', pins: named.map((p) => ({ id: `pin.${p.id}`, name: p.id })) };
  const text = both((lang) => ({ prompt: reader(lesson, lang)('title', lesson.id), names: Object.fromEntries(named.map((p) => [p.id, p.names[lang]])) }));
  return [entry(lesson, first, target, 'recall', 'label', spec, text)];
}

/**
 * @param {object} lesson @param {{ labelParts?: (lesson: object) => { id: string, names: Record<string, string> }[] }} keys
 * @returns {object[]} entries of js/core/learn/catalog.js
 */
export function moreEntries(lesson, keys = {}) {
  const pairs = contradicted(lesson);
  return [...clozeEntries(lesson), ...recogniseEntries(lesson), ...classifyEntries(lesson, pairs), ...diagnoseEntries(lesson, pairs), ...labelEntries(lesson, keys)];
}

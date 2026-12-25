// Titles: normalising slide titles for continuity, and deterministic contrastive titles for units
// that carry no label of their own. An inferred title is always a phrase that occurs in the unit.
import { tokenize, stem, isContent, fold } from '../util/text.js';

const CONTINUED = /\(?(?<![\p{L}\p{N}])(?:cont(?:inued|['’]d|\.)?|продолжение|прод\.?)\)?\s*$/iu;
const COUNTER = /\(?(?<![\p{L}\p{N}])(\d{1,2})\s*(?:\/|of|из)\s*\d{1,2}\)?\s*$/iu;
const PART = /[\s,:–—-]*\(?(?<![\p{L}\p{N}])(?:part|часть|pt\.?|ч\.)\s*(\d{1,2}|[ivx]{1,4})\)?\s*$/iu;
const TRAILING_NUMBER = /\s+\(?(\d{1,2}|[IVX]{1,4})\)?\s*$/u;
// "2.1 ", "3) ", "§ 4.2 " and the appendix form "A.1 " (a capital, a dot, digits).
const NUMBERING = /^\s*(?:\d+(?:\.\d+){0,3}[.)]?|\p{Lu}\.\d+(?:\.\d+){0,2}\.?|§\s*\d+(?:\.\d+)*\.?)\s+(?=\p{L})/u;
const IDF_FLOOR = 0.1;

/**
 * Normalise a slide title so that "Joins (cont.)", "Joins 2/2" and "Joins, part 2" equal "Joins".
 * @param {string} title
 * @returns {{ key: string, text: string, continued: boolean }} `key` compares titles, `text` is the
 *   title without its markers in its original case, `continued` is true when the title carried a
 *   continuation marker or a counter above 1 (the slide continues the one before it)
 */
export function normTitle(title) {
  let text = fold(title);
  let continued = false;
  for (let pass = 0; pass < 3; pass++) {
    const before = text;
    if (CONTINUED.test(text)) { text = text.replace(CONTINUED, ''); continued = true; }
    const counter = COUNTER.exec(text);
    if (counter) { text = text.replace(COUNTER, ''); if (Number(counter[1]) > 1) continued = true; }
    const part = PART.exec(text);
    if (part) { text = text.replace(PART, ''); if (!/^(1|i)$/i.test(part[1])) continued = true; }
    text = text.replace(/[\s:–—\-,(]+$/u, '');
    if (text === before) break;
  }
  const bare = text.replace(TRAILING_NUMBER, '');
  return { key: tokenize(bare || text).join(' '), text: text || fold(title), continued };
}

/**
 * Remove leading numbering from a heading: "2.1 The Carnot Cycle" -> "The Carnot Cycle".
 * @param {string} text
 * @returns {string}
 */
export function stripNumbering(text) {
  const folded = fold(text);
  const stripped = folded.replace(NUMBERING, '');
  return stripped || folded;
}

function unitStats(text) {
  const surface = tokenize(text);
  const tf = new Map();
  for (const t of surface) if (isContent(t)) tf.set(stem(t), (tf.get(stem(t)) ?? 0) + 1);
  return { surface, tf };
}

function phrases(surface, weight) {
  const grams = new Map();
  for (let n = 1; n <= 3; n++) {
    for (let i = 0; i + n <= surface.length; i++) {
      if (!isContent(surface[i]) || !isContent(surface[i + n - 1])) continue;
      const words = surface.slice(i, i + n);
      const stems = words.filter(isContent).map((w) => stem(w));
      const key = stems.join(' ');
      const entry = grams.get(key) ?? { n, count: 0, stems, forms: new Map(), first: i };
      entry.count++;
      const form = words.join(' ');
      entry.forms.set(form, (entry.forms.get(form) ?? 0) + 1);
      grams.set(key, entry);
    }
  }
  const scored = [];
  for (const entry of grams.values()) {
    if (entry.n > 1 && entry.count < 2) continue;
    let total = 0;
    for (const s of new Set(entry.stems)) total += weight(s);
    const form = [...entry.forms].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))[0][0];
    scored.push({ form, stems: entry.stems, score: total * Math.log(1 + entry.count), first: entry.first });
  }
  return scored.sort((a, b) => b.score - a.score || a.first - b.first || a.form.localeCompare(b.form));
}

const capitalise = (s) => (s ? s[0].toUpperCase() + s.slice(1) : s);

/**
 * Contrastive key phrases for sibling units. A stem is weighted by its frequency in the unit times
 * the log of how few siblings contain it, so a phrase scores high when it tells this unit apart.
 * Multi-word phrases must occur at least twice. Every phrase is returned in a surface form that
 * occurs in the unit, so it is quotable and correctly inflected.
 * @param {string[]} texts one text per sibling unit
 * @param {{ top?: number }} [opts]
 * @returns {Array<{ title: string, keyphrases: string[] }>} title is "" for a unit without content words
 */
export function contrastiveTitles(texts, { top = 5 } = {}) {
  const stats = texts.map(unitStats);
  const uf = new Map();
  for (const s of stats) for (const t of s.tf.keys()) uf.set(t, (uf.get(t) ?? 0) + 1);
  const U = texts.length;
  return stats.map(({ surface, tf }) => {
    const weight = (s) => (tf.get(s) ?? 0) * (Math.log((U + 1) / (1 + (uf.get(s) ?? 0))) + IDF_FLOOR);
    const chosen = [];
    for (const p of phrases(surface, weight)) {
      const covered = chosen.some((c) => p.stems.every((s) => c.stems.includes(s)) || c.stems.every((s) => p.stems.includes(s)));
      if (!covered) chosen.push(p);
      if (chosen.length >= top) break;
    }
    return { title: capitalise(chosen[0]?.form ?? ''), keyphrases: chosen.map((c) => c.form) };
  });
}

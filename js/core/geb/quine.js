/**
 * Self-reference, computed. Pure: no DOM, no clock, no randomness.
 *  - Quine's operation: precede an expression by its own quotation. A sentence '"X" Y' whose predicate Y speaks of
 *    "being preceded by its quotation" talks about the expression '"X" X'; it describes itself exactly when Y is X.
 *  - Truth values: sentences each saying "sentence `of` is `value`". An assignment of true and false is consistent when
 *    every sentence is true exactly when what it says holds. The liar ("A is false") has no consistent assignment.
 *
 *   quote(expr, lang)  precede(expr, lang)  construction(said, lang) -> the four stages  split(sentence, lang)
 *   describesItself(sentence, lang) -> boolean    rows(sentences) -> every assignment    consistent(sentences)
 */

/** How each language quotes, and the phrase that turns a predicate onto its own quotation. */
export const LANGS = Object.freeze({
  en: Object.freeze({ marks: ['"', '"'], trigger: 'when preceded by its quotation', join: ' ' }),
  ru: Object.freeze({ marks: ['«', '»'], trigger: 'если перед ним поставить его же в кавычках', join: ', ' }),
});
const langOf = (lang) => LANGS[lang] ?? LANGS.en;
const norm = (s) => String(s).replace(/\s+/gu, ' ').replace(/[.!]$/u, '').trim().toLowerCase();

export const quote = (expr, lang = 'en') => `${langOf(lang).marks[0]}${expr}${langOf(lang).marks[1]}`;
export const precede = (expr, lang = 'en') => `${quote(expr, lang)} ${expr}`;

/** The stages: what is said; the predicate turned onto its quotation; that predicate quoted; the quotation preceding it. */
export function construction(said, lang = 'en') {
  const x = `${said}${langOf(lang).join}${langOf(lang).trigger}`;
  return [said, x, quote(x, lang), precede(x, lang)];
}

/** '"X" Y' -> { quoted: X, rest: Y }; null when the sentence does not open with a quotation. */
export function split(sentence, lang = 'en') {
  const [open, close] = langOf(lang).marks; const s = String(sentence).trim();
  if (!s.startsWith(open)) return null;
  const end = s.indexOf(close, open.length);
  if (end < 0) return null;
  return { quoted: s.slice(open.length, end), rest: s.slice(end + close.length).trim() };
}

export function describesItself(sentence, lang = 'en') {
  const parts = split(sentence, lang);
  if (!parts || !norm(parts.rest).includes(langOf(lang).trigger)) return false;
  return norm(precede(parts.quoted, lang)) === norm(sentence);
}

/** Every assignment of true and false to the sentences, each marked consistent or not. */
export function rows(sentences) {
  const ids = sentences.map((s) => s.id);
  for (const s of sentences) if (!ids.includes(s.of)) throw new RangeError(`sentence ${s.id} speaks of an unknown sentence ${s.of}`);
  const out = [];
  for (let mask = 0; mask < 2 ** ids.length; mask += 1) {
    const values = Object.fromEntries(ids.map((id, i) => [id, ((mask >> (ids.length - 1 - i)) & 1) === 0]));
    const claims = Object.fromEntries(sentences.map((s) => [s.id, values[s.of] === s.value]));
    out.push({ values, claims, consistent: ids.every((id) => values[id] === claims[id]) });
  }
  return out;
}

export const consistent = (sentences) => rows(sentences).filter((r) => r.consistent);

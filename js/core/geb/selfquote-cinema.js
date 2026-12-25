/**
 * Self-quoting sentences, computed, for the Air on G's String deep dive (js/cinema/episodes/ep13-d4.js; the Phase 4
 * audit's gap 10: the dialogue's jokes and quined sentences were caption level). Every phrase here is our own. Pure.
 *
 *   numberWord(n) / wordNumber(w)  English number words 0-99 and back
 *   wordsOf(s) / lettersOf(s)      what a quined sentence is measured by (words split at spaces; letters a-z only)
 *   verdict(pred, quoted)          our small predicate language read and applied to the quoted phrase:
 *                                  has N words · has N letters · when quined has N words|letters
 *   fixedPoints(unit, from, to)    the N for which "when quined has N <unit>", quined, is true
 *   QUINE_WORD                     the five-letter joke: the word's letters and the surname's, compared
 */
import { precede } from './quine.js';

const ONES = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
const TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
export function numberWord(n) {
  if (!Number.isInteger(n) || n < 0 || n > 99) throw new RangeError(`no number word for ${n}`);
  if (n < 20) return ONES[n];
  return TENS[Math.floor(n / 10)] + (n % 10 ? `-${ONES[n % 10]}` : '');
}
/** Read a number word back, by its own spelling rules (not by looking it up in numberWord's output). */
export function wordNumber(w) {
  const [t, o] = w.split('-');
  if (o === undefined) { const i = ONES.indexOf(t); if (i >= 0) return i; const j = TENS.indexOf(t); return j >= 2 ? j * 10 : null; }
  const j = TENS.indexOf(t); const i = ONES.indexOf(o);
  return j >= 2 && i >= 1 && i <= 9 ? j * 10 + i : null;
}
export const wordsOf = (s) => s.trim().split(/\s+/).length;
export const lettersOf = (s) => (s.toLowerCase().match(/[a-z]/g) ?? []).length;

/** Our predicate language; null when a phrase is not one of its forms. */
export function verdict(pred, quoted) {
  let m = /^has ([a-z-]+) (words|letters)$/.exec(pred);
  if (m) { const n = wordNumber(m[1]); return n === null ? null : (m[2] === 'words' ? wordsOf(quoted) : lettersOf(quoted)) === n; }
  m = /^when quined has ([a-z-]+) (words|letters)$/.exec(pred);
  if (m) { const n = wordNumber(m[1]); if (n === null) return null; const q = precede(quoted); return (m[2] === 'words' ? wordsOf(q) : lettersOf(q)) === n; }
  return null;
}
/** The sentence a predicate makes when quined, and whether it is true (it speaks of its quoted part, judged by verdict). */
export const quined = (pred) => ({ sentence: precede(pred), true: verdict(pred, pred) });

export const template = (n, unit) => `when quined has ${numberWord(n)} ${unit}`;
/** All N in [from, to] for which the quined template is true: the sentence then counts exactly itself. */
export function fixedPoints(unit, from = 1, to = 99) {
  const out = [];
  for (let n = from; n <= to; n += 1) if (verdict(template(n, unit), template(n, unit))) out.push(n);
  return out;
}

/** The joke on "what sort of word": asked about use, answered about mention. */
export const QUINE_WORD = Object.freeze({ word: 'quine', surname: 'Quine', letters: 5 });
export const sameLetters = (a, b) => a.length === b.length && [...a.toLowerCase()].every((c, i) => c === b.toLowerCase()[i]);

// What a piece of text is by its shape alone: prose, a displayed equation, or a stray fragment of
// one. Used to keep mathematics out of the headings and inside the paragraph that introduces it.
import { tokenize } from '../util/text.js';

const OPERATORS = /[=+<>−±×÷∀-⋿←-⇿⟨⟩〈〉〈〉√|^_{}\\]/gu;
const CJK = /^[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}]$/u;
const WORD = /^(?=(?:[^\p{L}]*\p{L}){3})\p{L}+(?:[-'’]\p{L}+)*$/u; // three letters or more in all: "p-values" is a word
const EQUATION_NUMBER = /\(\d+(?:\.\d+)*[a-z]?\)\s*$/u;
const MIXED_SCRIPT = /^(?=.*\p{Script=Greek})(?=.*\p{Script=Latin})/u;

/**
 * @typedef {object} TextShape
 * @property {number} tokens word tokens of any kind
 * @property {number} words tokens that read as words: three letters or more, or a CJK character
 * @property {number} operators mathematical operators and relation signs
 * @property {number} letters letters
 * @property {number} visible characters that are not white space
 */

/**
 * Measure a text.
 * @param {string} text
 * @returns {TextShape}
 */
export function shapeOf(text) {
  const s = String(text ?? '');
  const tokens = tokenize(s);
  let words = 0;
  // A token that mixes Greek and Latin letters ("βiφ") is a symbol, not a word of either language.
  for (const t of tokens) if ((WORD.test(t) && !MIXED_SCRIPT.test(t)) || CJK.test(t)) words++;
  return {
    tokens: tokens.length,
    words,
    operators: (s.match(OPERATORS) ?? []).length,
    letters: (s.match(/\p{L}/gu) ?? []).length,
    visible: s.replace(/\s/g, '').length,
  };
}

/**
 * A stray piece with no word in it: a lone symbol, a number, an index, a bracket.
 * @param {string} text
 * @returns {boolean}
 */
export function isFragment(text) {
  return shapeOf(text).words === 0;
}

/**
 * A line of mathematics: it has an operator or an equation number, and fewer than half of its
 * tokens are words.
 * @param {string} text
 * @returns {boolean}
 */
export function isEquation(text) {
  const s = shapeOf(text);
  if (s.words === 0) return true;
  return (s.operators > 0 || EQUATION_NUMBER.test(text)) && s.words / Math.max(1, s.tokens) < 0.5;
}

/**
 * Does the text read as words (a possible heading, sentence or label) and not as symbols?
 * @param {string} text
 * @returns {boolean}
 */
export function isWordy(text) {
  const s = shapeOf(text);
  // Numbering ("3.2.1") is not counted against the words it numbers.
  const numbers = tokenize(String(text ?? '')).filter((t) => /^\p{N}+$/u.test(t)).length;
  return s.words > 0 && s.letters / Math.max(1, s.visible) >= 0.5 && s.words / Math.max(1, s.tokens - numbers) >= 0.5;
}

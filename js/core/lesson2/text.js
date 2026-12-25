/**
 * Words on a lesson: budgets, the names of bodies, numerals. Pure.
 * The numbers are the shell's (note 29, rule R9); a test holds the two tables equal.
 */

export const BUDGET = Object.freeze({
  en: Object.freeze({ titleWords: 5, titleChars: 34, bodyWords: 28, bodyChars: 180, captionWords: 15, calloutWords: 3 }),
  ru: Object.freeze({ titleWords: 5, titleChars: 38, bodyWords: 28, bodyChars: 200, captionWords: 15, calloutWords: 3 }),
});

export const countWords = (text) => { const t = String(text ?? '').trim(); return t ? t.split(/\s+/u).length : 0; };
export const countChars = (text) => [...String(text ?? '').trim()].length;

const tokens = (text) => String(text ?? '').toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [];

/**
 * Bodies a text names that are not on the stage. A name is a word stem: it matches any word that starts
 * with it ("membran" matches "membranes" and "мембраны").
 * @param {string} text
 * @param {{ id: string, names?: Record<string, string[]> }[]} bodies
 * @param {Set<string>} present ids on the stage
 * @param {string} lang
 * @returns {string[]} ids named early
 */
export function namesEarly(text, bodies, present, lang) {
  const words = tokens(text);
  const out = [];
  for (const body of bodies) {
    if (present.has(body.id)) continue;
    const stems = (body.names?.[lang] ?? []).map((s) => String(s).toLowerCase()).filter(Boolean);
    if (stems.some((stem) => words.some((w) => w.startsWith(stem)))) out.push(body.id);
  }
  return out;
}

/** True when the text holds a word starting with one of the stems. */
export const mentions = (text, stems) => {
  const words = tokens(text);
  return (stems ?? []).some((stem) => words.some((w) => w.startsWith(String(stem).toLowerCase())));
};

/** Numerals written in a text, as numbers. Roman numerals and spelled numbers are not numerals. */
export const numeralsIn = (text) => (String(text ?? '').match(/\d+(?:[.,]\d+)?/gu) ?? []).map((s) => Number(s.replace(',', '.')));

/** What a title-and-body card is over budget by; empty when it fits. */
export function overBudget(card, lang) {
  const b = BUDGET[lang];
  if (!b) return [`no budget for language "${lang}"`];
  const out = [];
  const over = (what, n, limit, unit) => { if (n > limit) out.push(`${what} has ${n} ${unit}, limit ${limit}`); };
  over('title', countWords(card.title), b.titleWords, 'words');
  over('title', countChars(card.title), b.titleChars, 'characters');
  over('body', countWords(card.body), b.bodyWords, 'words');
  over('body', countChars(card.body), b.bodyChars, 'characters');
  if (card.caption !== undefined) over('caption', countWords(card.caption), b.captionWords, 'words');
  for (const callout of card.callouts ?? []) over('callout', countWords(callout), b.calloutWords, 'words');
  return out;
}

// A unit word beside a number, in the form the number asks for. Pure.
// A lesson gives a unit's words as `unit.<id>` (the plain plural: "marks", "баллов") and, where the language
// has them, `unit.<id>.one` ("mark", "балл") and `unit.<id>.few` ("балла"). A unit with one word keeps it.

/**
 * The form a number takes in a language.
 * English: 1 is "one", everything else the plural. Russian: 1, 21, 61 take "one"; 2 to 4, 22 to 24 and every
 * fraction take "few" (1,5 балла); the rest, 11 to 14 among them, take "many".
 * @param {string} lang @param {number} value
 * @returns {'one'|'few'|'many'}
 */
export function formOf(lang, value) {
  if (typeof value !== 'number' || !Number.isFinite(value)) return 'many';
  const v = Math.abs(value);
  if (lang !== 'ru') return v === 1 ? 'one' : 'many';
  if (!Number.isInteger(v)) return 'few';
  const tens = v % 100; const ones = v % 10;
  if (ones === 1 && tens !== 11) return 'one';
  if (ones >= 2 && ones <= 4 && !(tens >= 12 && tens <= 14)) return 'few';
  return 'many';
}

/**
 * @param {(key: string) => string|undefined} word the lesson's (or the room's) string for a key, if it has one
 * @param {string} lang @param {string} unit the unit's id @param {number|null} [value] the number it stands beside
 * @returns {string} the unit's word; the id itself when there is no word for it; '' for no unit
 */
export function unitWord(word, lang, unit, value = null) {
  if (!unit) return '';
  const plain = word(`unit.${unit}`);
  const form = typeof value === 'number' && Number.isFinite(value) ? formOf(lang, value) : 'many';
  const own = form === 'many' ? undefined : word(`unit.${unit}.${form}`);
  return own ?? plain ?? String(unit);
}

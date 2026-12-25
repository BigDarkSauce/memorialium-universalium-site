/**
 * How wide a string is set on the course map, in chart units, without a DOM. The advances were
 * measured in the browser from the two faces the chart uses (css/app.css): a station label is
 * 15.5 px sans, a chapter name 21 px serif in small capitals with 0.09em tracking. Pure, so the
 * chart's geometry (js/app/model/chart.js) can decide where a name fits before anything is drawn.
 * Estimates err a little wide (SAFETY), never narrow: a label that is said to fit, fits.
 */

const AZ = 'abcdefghijklmnopqrstuvwxyz';
const table = (widths) => Object.freeze(Object.fromEntries([...AZ].map((ch, i) => [ch, widths[i]])));

// station label: lower case, upper case, digits
const LABEL_LOWER = table([7.2, 8, 6, 8, 7.1, 4.7, 7.6, 8.1, 3.8, 4.1, 7.1, 3.8, 12.3, 7.9, 7.6, 7.9, 7.9, 5, 5.7, 4.9, 7.9, 6.6, 10.4, 6.7, 6.6, 6.4]);
const LABEL_UPPER = table([9, 8.3, 8, 10, 7.5, 6.7, 9.3, 10.6, 4.2, 4.8, 8.5, 6.5, 12.2, 10.6, 9.8, 8.1, 9.9, 8.6, 7.3, 7.6, 9.7, 8.7, 13.8, 9.2, 8.2, 8.2]);
// chapter name: both cases are set as small capitals, tracking included
const CHAPTER_CAPS = table([11.9, 10.4, 12.2, 12.8, 10.1, 9.3, 12.5, 13.6, 6.8, 6.8, 11.8, 10.4, 15, 13.4, 13, 9.9, 13, 12.2, 8.6, 11.6, 12.6, 11.6, 15.2, 12.1, 10.3, 10.6]);

const NARROW = new Set([...'.,:;\'’!|']);
const MIDDLE = new Set([...'-()“”"/?[]']);

const FACES = Object.freeze({
  station: { lower: LABEL_LOWER, upper: LABEL_UPPER, digit: 7.3, space: 3.2, narrow: 3.6, middle: 4.8, dash: 7.4, wide: 10.8, ellipsis: 9, other: 8.4, otherUpper: 10.6, cjk: 15.5 },
  chapter: { lower: CHAPTER_CAPS, upper: CHAPTER_CAPS, digit: 9, space: 5.2, narrow: 5.5, middle: 7.4, dash: 9.9, wide: 13, ellipsis: 11.9, other: 12.6, otherUpper: 12.6, cjk: 16.4 },
});
const SAFETY = 1.02;
const NUMERAL = Object.freeze({ I: 5.6, V: 8.6, X: 8.6, L: 8.4, C: 10, D: 11, M: 13 });

function advance(face, ch) {
  const low = ch.toLowerCase();
  if (Object.hasOwn(face.lower, low)) return ch === low ? face.lower[low] : face.upper[low];
  if (ch === ' ' || ch === ' ') return face.space;
  if (ch >= '0' && ch <= '9') return face.digit;
  if (NARROW.has(ch)) return face.narrow;
  if (MIDDLE.has(ch)) return face.middle;
  if (ch === '–' || ch === '—') return ch === '—' ? face.dash * 1.7 : face.dash;
  if (ch === '&') return face.wide;
  if (ch === '…') return face.ellipsis;
  const code = ch.codePointAt(0);
  if (code >= 0x2e80) return face.cjk;   // CJK, kana, hangul, full-width forms: one em
  return ch !== low ? face.otherUpper : face.other;   // Cyrillic, Greek, accented Latin
}

/**
 * The width of a string in one of the chart's faces.
 * @param {string} text
 * @param {'station'|'chapter'} [face]
 * @returns {number} chart units
 */
export function textWidth(text, face = 'station') {
  const f = FACES[face] ?? FACES.station;
  let sum = 0;
  for (const ch of String(text ?? '')) sum += advance(f, ch);
  return sum * SAFETY;
}

/** The width of a chapter's numeral with its full stop and the space after it ("IV. "). @param {string} numeral @returns {number} */
export function numeralWidth(numeral) {
  let sum = 3.2 + FACES.chapter.space;
  for (const ch of String(numeral ?? '')) sum += NUMERAL[ch] ?? 10;
  return sum * SAFETY;
}

/**
 * Cut a string to a width, ending in an ellipsis; whole when it fits.
 * @param {string} text @param {number} width chart units @param {'station'|'chapter'} [face]
 * @returns {string} '' when not even one character and the ellipsis fit
 */
export function cutToWidth(text, width, face = 'station') {
  const clean = String(text ?? '').replace(/\s+/g, ' ').trim();
  if (textWidth(clean, face) <= width) return clean;
  const chars = [...clean];
  for (let n = chars.length - 1; n >= 1; n -= 1) {
    const head = chars.slice(0, n).join('').replace(/[\s,;:.–-]+$/, '');
    if (head && textWidth(`${head}…`, face) <= width) return `${head}…`;
  }
  return '';
}

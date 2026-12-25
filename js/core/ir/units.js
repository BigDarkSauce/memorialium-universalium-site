// Which units of an outline carry something to teach. Front matter (title page, licence, table of
// contents) and back matter (references, notes, acknowledgements, index) are part of the document
// but not of the course: no lesson is authored for them and the capstone need not cover them.
// The segmenter may mark a unit with role "front" or "back"; where it has not, the unit's title
// decides, and only titles that are nothing but the name of such a section count.

const APPARATUS_TITLE = new RegExp(
  // \W would take Cyrillic letters for punctuation, so "not a letter or digit" is spelled out
  String.raw`^[^\p{L}\p{N}]*(?:\d+[.)]?\s*)?(?:references?|bibliography|works cited|literature cited|further reading|suggested reading|external links|see also|notes(?: and references)?|footnotes|endnotes|` +
  String.raw`acknowledge?ments?|index|table of contents|contents|copyright|licen[cs]e|about the authors?|` +
  String.raw`литература|список литературы|библиография|примечания|сноски|ссылки|источники|благодарности|содержание|оглавление|указатель|см\. также)[^\p{L}\p{N}]*$`, 'iu');

/**
 * Is this unit front or back matter rather than something to teach?
 * @param {{ role?: string, title?: string } | null | undefined} unit
 * @returns {boolean}
 */
export function isApparatus(unit) {
  if (!unit || typeof unit !== 'object') return false;
  if (unit.role === 'front' || unit.role === 'back') return true;
  if (typeof unit.role === 'string' && unit.role !== '') return false; // the segmenter has decided
  return typeof unit.title === 'string' && APPARATUS_TITLE.test(unit.title.replace(/\s+/g, ' '));
}

/**
 * The units of an outline a course teaches, in order. When every unit looks like apparatus the
 * document is all there is, so all of them are returned.
 * @param {{ chapters?: { units?: object[] }[] } | null | undefined} outline
 * @returns {object[]}
 */
export function teachableUnits(outline) {
  const all = (outline?.chapters ?? []).flatMap((c) => (Array.isArray(c?.units) ? c.units : [])).filter((u) => u && typeof u.id === 'string');
  const kept = all.filter((u) => !isApparatus(u));
  return kept.length > 0 ? kept : all;
}

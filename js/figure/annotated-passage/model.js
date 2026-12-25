/**
 * Figure type annotated-passage: a passage set out in its lines as a critical edition sets it. Each line is a row
 * of its own; a stanza break leaves a half-row gap; line numbers stand at every fifth line and on every marked
 * line; a marked line has a wash behind it; rhyme letters stand in one column after the longest line; glosses
 * ("6 Fluttering] rhythm altered") stand in the margin at their line, stacked when two share a line. Pure.
 *
 *   data = { lines: [{ n, stanza, text, dim? }], marks: [{ id, line, focus? }],
 *            glosses: [{ id, line, lemma?, note, focus?, pencil? }], letters: [{ line, letter, focus? }],
 *            place?: 'margin' (default) | 'below' (glosses listed under the lines: a phone) | 'bars' (no words: a stamp) }
 *   box  = { x, y, w, h }
 *
 *   scaleOf(data, box, { size })            -> { rowH, toY(n), textX, letterX, marginX, numberX }
 *   objectsOf(data, box, { id, size })      -> objects of a mu-fig/1 description; throws RangeError when they do not fit
 *   widthOf(data, { size })                 -> the width the drawing needs (for sizing a sheet)
 */
import { relationParts } from '../_core/instruments/ends.js';
import { pictureGaps } from '../_core/node.js';

export const ID = 'annotated-passage';
const CHAR = 0.56;          // the figure engine's estimate of a character's width, in em
const GUTTER = 2.6;         // em: the line numbers' column
const LETTER = 1.6;         // em: the rhyme letters' column
const MARGIN_GAP = 1.6;     // em: between the letters and the margin
const STANZA_GAP = 0.6;     // rows
const LEMMA_ADVANCE = 0.53; // em: a lemma's likely width, for placing its note just after it (0.48 overlapped at 1024: X3)

const round = (n) => Math.round(n * 100) / 100 + 0;
const list = (v) => (Array.isArray(v) ? v : []);
export const textWidth = (text, size) => round(String(text).length * size * CHAR);
const glossText = (g) => `${g.line} ${g.lemma ? `${g.lemma}] ` : ''}${g.note}`;

/** The row each line stands on, counting the stanza gaps. */
function rowsOf(data) {
  const row = new Map(); let r = 0; let stanza = null;
  for (const l of list(data.lines)) {
    if (stanza !== null && l.stanza !== stanza) r += STANZA_GAP;
    row.set(l.n, r); r += 1; stanza = l.stanza;
  }
  return { row, count: r };
}

/** The margin column's width: its longest gloss, or `data.marginChars` when the sheet keeps room for glosses to come. */
const marginWidth = (data, size) => Math.max(textWidth('', size), ...list(data.glosses).map((g) => textWidth(glossText(g), size)), textWidth('x'.repeat(data.marginChars ?? 0), size));

export function scaleOf(data, box, { size = 13, advance = CHAR } = {}) {
  if (!list(data?.lines).length) throw new RangeError(`${ID}: a passage has at least one line`);
  const rowH = round(size * (data.place === 'bars' ? 1.9 : 1.55));
  const { row } = rowsOf(data);
  const longest = round(Math.max(...data.lines.map((l) => textWidth(l.text, size))) * (advance / CHAR));
  const numberX = round(box.x + GUTTER * size - size * 0.5);
  const textX = round(box.x + GUTTER * size);
  const letterX = round(textX + longest + size * 0.8);
  // The margin starts after the letters; in a box wider than the drawing needs, its column ends at the box's right.
  const least = round(letterX + LETTER * size + MARGIN_GAP * size * 0.25);
  const marginX = Number.isFinite(box.w) && box.w < 5000 ? round(Math.max(least, box.x + box.w - marginWidth(data, size))) : least;
  const toY = (n) => round(box.y + (row.get(n) + 0.75) * rowH);
  return { rowH, toY, textX, letterX, marginX, numberX, longest, k: advance / CHAR };
}

/** Where each line's words start: { lines: { [n]: { x, y } } }. */
export function placesOf(data, box, opts = {}) {
  const s = scaleOf(data, box, opts);
  return { lines: Object.fromEntries(data.lines.map((l) => [l.n, { x: s.textX, y: s.toY(l.n) }])) };
}

/**
 * `advance` (em) sizes a sheet more tightly than the engine's 0.56 estimate: running text in the UI face averages
 * nearer 0.45 em, and a sheet sized at 0.56 leaves a band of empty sheet beside a short passage.
 */
export function widthOf(data, { size = 13, advance = CHAR, glossAdvance = advance } = {}) {
  const s = scaleOf(data, { x: 0, y: 0, w: 0, h: 0 }, { size, advance });
  // `glossAdvance`: glosses are in the page's language (Cyrillic sets wider than the passage's Latin).
  const words = (text) => textWidth(text, size) * (glossAdvance / CHAR);
  // The letters' column is wanted only where there are letters.
  const lines = list(data.letters).length ? s.letterX + LETTER * size : s.textX + s.longest;
  if (data.place === 'below' || data.place === 'bars') return round(Math.max(lines, ...list(data.glosses).filter((g) => !g.pencil).map((g) => s.textX + words(glossText(g)))));
  return round(Math.max(lines, ...list(data.glosses).map((g) => s.marginX + textWidth(glossText(g), size))));
}

const glossInk = (g) => (g.focus ? 'accent-ink' : g.pencil ? 'ink-3' : 'ink-2');

/**
 * A gloss in words: its lemma ("6 Fluttering]"), quoted from the passage and so in the passage's language, then its
 * note in the page's language. Without a lemma the line number leads the note.
 */
function glossWords(g, x, y, id, size, lang) {
  const look = { anchor: 'start', size, weight: g.focus ? 700 : 400, ink: glossInk(g) };
  if (!g.lemma) return [{ id: `${id}.g.${g.id}`, kind: 'text', x, y, text: `${g.line} ${g.note}`, ...look }];
  const lemma = `${g.line} ${g.lemma}]`;
  return [
    { id: `${id}.g.${g.id}`, kind: 'text', x, y, text: lemma, ...look, ...(lang ? { lang } : {}) },
    // The note follows the lemma at the lemma's likely width (running text is nearer 0.48 em than the engine's 0.56),
    // so a lemma and its note read as one gloss rather than two columns.
    { id: `${id}.g.${g.id}.note`, kind: 'text', x: round(x + textWidth(lemma, size) * (LEMMA_ADVANCE / CHAR) + size * 0.4), y, text: g.note, ...look },
  ];
}

/**
 * An annotation's picture is its own span in the passage (the wash on the quoted line); a gloss whose line carries
 * no mark has none and is reported (docs/research/39, 43 R4b).
 */
export function gapsOf(data, lang = 'en') {
  const marked = new Set(list(data.marks).map((m) => m.line));
  return pictureGaps(list(data.glosses).filter((g) => !g.pencil).map((g) => ({ id: g.id, family: 'evidence', picture: marked.has(g.line) ? { source: 'model', provenance: 'the quoted span, washed in the passage', says: { en: `line ${g.line}`, ru: `строка ${g.line}` } } : null })), lang);
}

/**
 * The leader from a marked span to its gloss: an association (docs/research/38 §4.8), a solid hairline without a
 * head, the gloss itself its linking phrase. It runs along the foot of the span's wash (under the rhyme letter,
 * never through words), then across the empty gutter to the gloss. Association never moves: it arrives with its gloss.
 */
function leaderOf(data, s, id, size, g, y) {
  const l = data.lines.find((x) => x.n === g.line);
  if (!l || !list(data.marks).some((m) => m.line === g.line)) return [];
  const foot = round(s.toY(l.n) + size * 0.35);
  const x0 = round(s.textX + textWidth(l.text, size) * s.k + size * 0.3);
  const x1 = round(Math.max(x0 + size * 0.5, s.letterX + LETTER * size * 0.8));
  const end = [round(s.marginX - size * 0.3), round(y - size * 0.35)];
  if (end[0] - x1 < size * 0.4) return [];
  return relationParts({ id: `${id}.lead.${g.id}`, type: 'applies-to', label: g.note, points: [[x0, foot], [x1, foot], end], size: 10, ink: g.focus ? 'accent-ink' : 'ink-3', keep: ['body'] })
    .map((o) => ({ ...o, width: 1 }));
}

/** Glosses in the margin: at their line, pushed down below the one before so none stands on another. */
function marginGlosses(data, s, id, size) {
  const out = []; let floor = -Infinity;
  const sorted = [...list(data.glosses)].sort((a, b) => a.line - b.line);
  for (const g of sorted) {
    const y = round(Math.max(s.toY(g.line), floor + size * 1.25));
    floor = y;
    // A gloss still to come is a wordless pencil rule as long as its words: the margin is the edition's from the first node.
    if (g.pencil) out.push({ id: `${id}.g.${g.id}`, kind: 'line', x: s.marginX, y: round(y - size * 0.35), x2: round(s.marginX + textWidth(glossText(g), size)), y2: round(y - size * 0.35), ink: 'rule-soft', width: 1.2, dash: '3 4' });
    else out.push(...leaderOf(data, s, id, size, g, y), ...glossWords(g, s.marginX, y, id, size, data.lang));
  }
  return out;
}

function belowGlosses(data, s, id, size) {
  const last = Math.max(...data.lines.map((l) => s.toY(l.n)));
  return list(data.glosses).filter((g) => !g.pencil).flatMap((g, i) => glossWords(g, s.textX, round(last + (i + 1.4) * size * 1.4), id, size, data.lang));
}

function lineObjects(data, s, id, size, bars) {
  const marked = new Set(list(data.marks).map((m) => m.line));
  const out = [];
  for (const l of data.lines) {
    const y = s.toY(l.n);
    const opacity = l.dim ? 0.42 : 1;
    if (bars) { out.push({ id: `${id}.l${l.n}`, kind: 'line', x: s.textX, y: round(y - size * 0.3), x2: round(s.textX + textWidth(l.text, size)), y2: round(y - size * 0.3), ink: 'ink-3', width: round(size * 0.9), opacity }); continue; }
    if (l.n % 5 === 0 || marked.has(l.n)) out.push({ id: `${id}.n${l.n}`, kind: 'text', x: s.numberX, y, text: String(l.n), anchor: 'end', size, ink: 'ink-3' });
    // The passage is quoted in its own language (data.lang), which a page in another language must not translate.
    out.push({ id: `${id}.l${l.n}`, kind: 'text', x: s.textX, y, text: l.text, anchor: 'start', size, ink: 'ink', opacity, ...(data.lang ? { lang: data.lang } : {}) });
  }
  return out;
}

function washes(data, s, id, size, full) {
  return list(data.marks).map((m) => {
    const l = data.lines.find((x) => x.n === m.line);
    if (!l) return null;
    // `full`: the wash runs to the rhyme letters' column, so a line drawn wider than its estimate stays inside it.
    const x0 = round(s.textX - size * 0.3); const x1 = round(full ? s.letterX - size * 0.4 : s.textX + textWidth(l.text, size) * s.k + size * 0.3);
    const y0 = round(s.toY(l.n) - size * 1.05); const y1 = round(s.toY(l.n) + size * 0.35);
    const fill = m.focus ? 'accent-wash' : 'a-wash';
    return { id: `${id}.w.${m.id}`, kind: 'path', d: `M${x0} ${y0}L${x1} ${y0}L${x1} ${y1}L${x0} ${y1}Z`, ink: fill, fill, width: 0.5 };
  }).filter(Boolean);
}

export function objectsOf(data, box, { id = ID, size = 13, advance = CHAR, numbersRight = false } = {}) {
  const at = scaleOf(data, box, { size, advance });
  // `numbersRight`: line numbers at the box's right edge, as an edition sets them in its outer margin (a phone's
  // sheet, where the passage drawn at its role's size is narrower than the stage), and washes as long as the column.
  const s = numbersRight ? { ...at, numberX: round(box.x + box.w) } : at;
  const bars = data.place === 'bars';
  const out = [...washes(data, s, id, size, numbersRight), ...lineObjects(data, s, id, size, bars)];
  if (!bars) {
    for (const r of list(data.letters)) out.push({ id: `${id}.r${r.line}`, kind: 'text', x: s.letterX, y: s.toY(r.line), text: r.letter, anchor: 'start', size, weight: 700, ink: r.focus ? 'accent-ink' : 'c-ink', lang: 'zxx' });
    out.push(...(data.place === 'below' ? belowGlosses(data, s, id, size) : marginGlosses(data, s, id, size)));
  } else {
    // A stamp shows each gloss as a short bar at its line: what the node adds, without its words.
    for (const g of list(data.glosses)) out.push({ id: `${id}.g.${g.id}`, kind: 'line', x: s.letterX, y: round(s.toY(g.line) - size * 0.3), x2: round(s.letterX + size * 6), y2: round(s.toY(g.line) - size * 0.3), ink: g.focus ? 'accent' : 'ink-4', width: round(size * 0.9) });
  }
  const bottom = Math.max(...out.map((o) => (o.kind === 'text' ? o.y + o.size * 0.3 : o.kind === 'line' ? Math.max(o.y, o.y2) : s.toY(data.lines.at(-1).n))));
  if (bottom > box.y + box.h + 0.5) throw new RangeError(`${ID}: ${data.lines.length} lines and their glosses need ${round(bottom - box.y)} units of height; the box has ${box.h}`);
  return out;
}

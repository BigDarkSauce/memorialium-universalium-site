// Label placement for plates: text measured without a DOM, candidate positions around each anchor,
// collision avoidance against other labels and against the ink, straight leaders that stop short
// of the text. Placement is solved once for the whole instrument, so a label never moves between
// steps; a view then chooses which eight are on stage (SPEC section 8) and the rest wait for focus.
// Pure and deterministic: runs under node --test.

import { overlap, exitPoint } from './geom.js';

/** @typedef {{ x: number, y: number, w: number, h: number }} Box centre-based */

/** The most labels a view puts on stage at once. */
export const MAX_LABELS = 8;
/**
 * The smallest type a plate sets for a reader, in plate units: 11 CSS px on a sheet 900 px wide
 * (the sheet is 1000 units wide). Titles are larger; nothing a reader must read is smaller.
 */
export const TYPE = 12.5;
/** Line height of running text on a plate, in ems. */
export const LINE = 1.22;

const FACE_BY_CLASS = Object.freeze([['group', 'strong'], ['mark-tag', 'strong'], ['value', 'mono'], ['tick', 'mono'], ['tag', 'serif'], ['italic', 'serif'], ['note', 'serif'], ['axis', 'serif']]);

/**
 * The box a scene text item covers (centre-based), from its measured lines.
 * @param {{ x: number, y: number, lines: string[], size: number, anchor?: string, cls?: string, lh?: number }} t
 * @returns {Box}
 */
export function textBox(t) {
  const cls = ` ${t.cls ?? ''} `;
  const face = FACE_BY_CLASS.find(([name]) => cls.includes(` ${name} `))?.[1] ?? 'sans';
  const w = Math.max(1, ...t.lines.map((line) => measure(line, t.size, face)));
  const [top, bottom] = [t.y - t.size * 0.82, t.y + (t.lines.length - 1) * (t.lh ?? t.size * LINE) + t.size * 0.28];
  const x = t.anchor === 'middle' ? t.x : t.anchor === 'end' ? t.x - w / 2 : t.x + w / 2;
  return { x, y: (top + bottom) / 2, w, h: bottom - top };
}

const NARROW = new Set([...'iljtfrI.,:;\'!|()[]{}·-–']);
const WIDE = new Set([...'mwMWЖШЩЮжшщюмы@%—']);
const FACE = Object.freeze({
  sans: { lower: 0.47, upper: 0.6, digit: 0.49, narrow: 0.27, wide: 0.76, space: 0.23 },
  serif: { lower: 0.45, upper: 0.64, digit: 0.47, narrow: 0.27, wide: 0.76, space: 0.23 },
  // The bold sans of tags, event names and titles. These were once tracked small capitals, which
  // put every glyph at the height of a lower-case x: about half of what the type size promises.
  // They are now set in upper and lower case, so their capitals are as tall as any other text's.
  strong: { lower: 0.51, upper: 0.63, digit: 0.52, narrow: 0.3, wide: 0.8, space: 0.23 },
  mono: { lower: 0.6, upper: 0.6, digit: 0.6, narrow: 0.6, wide: 0.6, space: 0.6 },
});

// Scripts written without spaces between words, whose glyphs fill the whole em square: Han, kana,
// bopomofo, Hangul, their punctuation and the full-width forms. No house face has them, so they
// come from the reader's own font, one em wide in every face.
const SQUARE = /[⺀-〾ぁ-㏿㐀-䶿一-鿿가-힯豈-﫿︰-﹏！-｠￠-￦\u{20000}-\u{3FFFF}]/u;
const SQUARE_EM = 1;
/** Whether a character belongs to a script set without spaces, one em to the glyph. */
export const isSquare = (ch) => SQUARE.test(ch);
// A line never starts with one of these (closing marks stay with the word they close) and never
// ends with one of those (an opening mark stays with what it opens).
const NO_START = new Set([...'、。，．：；？！）」』】〉》〕］｝〗〙”’…‥ー・々,.:;?!)]}%％']);
const NO_END = new Set([...'（「『【〈《〔［｛〖〘“‘([{']);

/**
 * Estimated width of a run of text. Good to a few per cent for the three house faces, which is
 * what collision avoidance needs; nothing is ever clipped to this number.
 * @param {string} text
 * @param {number} [size] font size in plate units
 * @param {'sans'|'serif'|'strong'|'mono'} [face]
 * @returns {number}
 */
export function measure(text, size = 11, face = 'sans') {
  const f = FACE[face];
  if (!f) throw new RangeError(`labels.measure: unknown face ${JSON.stringify(face)}`);
  let em = 0;
  for (const ch of String(text)) {
    if (ch === ' ') em += f.space;
    else if (ch > '⹿' && SQUARE.test(ch)) em += SQUARE_EM;
    else if (NARROW.has(ch)) em += f.narrow;
    else if (WIDE.has(ch)) em += f.wide;
    else if (ch >= '0' && ch <= '9') em += f.digit;
    else if (ch !== ch.toLowerCase()) em += f.upper;
    else em += f.lower;
  }
  return em * size;
}

/**
 * The pieces a line may be broken between. Text with spaces breaks at its spaces; a script set
 * without spaces (Han, kana, Hangul) breaks between any two of its characters, except before a
 * closing mark and after an opening one. `glue` says the piece follows a space in the text.
 * @param {string} text
 * @returns {{ text: string, glue: boolean }[]}
 */
export function pieces(text) {
  const out = [];
  for (const word of String(text).trim().split(/\s+/).filter(Boolean)) {
    let piece = '';
    let prev = '';
    let glue = true;
    for (const ch of word) {
      if (piece !== '' && (isSquare(ch) || isSquare(prev)) && !NO_START.has(ch) && !NO_END.has(prev)) { out.push({ text: piece, glue }); piece = ''; glue = false; }
      piece += ch;
      prev = ch;
    }
    out.push({ text: piece, glue });
  }
  return out;
}

const joined = (line, piece) => (line === '' ? piece.text : `${line}${piece.glue ? ' ' : ''}${piece.text}`);
const LETTER = /\p{L}/u;
const CHOP_MIN = 3; // a word is never cut into parts shorter than this

/**
 * A piece wider than the whole line (a long compound, a chemical name, an address) cut into parts
 * that fit: at the hyphens it already has ("three-carbon" is "three-" and "carbon"), and only
 * then inside a word, where a part cut between two letters ends in a hyphen. A piece that fits
 * is returned whole.
 */
function chop(piece, width, size, face) {
  // a line too narrow for even the shortest part of a word breaks nothing: the word stays whole
  if (measure(piece.text, size, face) <= width || width < measure('nnn-', size, face)) return [piece];
  const parts = piece.text.split(/(?<=\p{L}[-‐‑–])(?=\p{L})/u);
  if (parts.length > 1) return parts.flatMap((text, i) => chop({ text, glue: i === 0 && piece.glue }, width, size, face));
  const out = [];
  let rest = [...piece.text];
  while (rest.length > CHOP_MIN * 2 && measure(rest.join(''), size, face) > width) {
    let n = rest.length - CHOP_MIN;
    const mark = (k) => (LETTER.test(rest[k - 1]) && LETTER.test(rest[k]) ? '-' : '');
    while (n > CHOP_MIN && measure(rest.slice(0, n).join('') + mark(n), size, face) > width) n -= 1;
    out.push({ text: rest.slice(0, n).join('') + mark(n), glue: out.length === 0 && piece.glue });
    rest = rest.slice(n);
  }
  out.push({ text: rest.join(''), glue: out.length === 0 && piece.glue });
  return out;
}

/**
 * Break text into at most `maxLines` lines no wider than `width`; what does not fit ends in an ellipsis.
 * @returns {string[]}
 */
export function wrap(text, width, size = 11, face = 'sans', maxLines = 2) {
  const words = pieces(text);
  const lines = [];
  let line = '';
  let used = 0;
  for (const word of words) {
    const next = joined(line, word);
    if (measure(next, size, face) <= width || line === '') { line = next; used += 1; continue; }
    if (lines.length === maxLines - 1) break;
    lines.push(line);
    line = word.text;
    used += 1;
  }
  if (line) lines.push(line);
  if (used < words.length || measure(lines[lines.length - 1] ?? '', size, face) > width) {
    let last = lines.pop() ?? '';
    if (used < words.length) last = joined(last, words[used]);
    let chars = [...last];
    while (chars.length > 1 && measure(`${chars.join('')}…`, size, face) > width) chars = chars.slice(0, -1);
    lines.push(`${chars.join('').trimEnd()}…`);
  }
  return lines;
}

/**
 * Break text into as many lines as it needs, none wider than `width`: at spaces, between any two
 * characters of a script set without spaces, and inside a single word only when the word alone is
 * wider than the line. Nothing is dropped: the caller gives the text the room it takes.
 * @returns {string[]}
 */
export function wrapAll(text, width, size = 11, face = 'sans') {
  const lines = [];
  let line = '';
  for (const piece of pieces(text).flatMap((p) => chop(p, width, size, face))) {
    const next = joined(line, piece);
    if (line === '' || measure(next, size, face) <= width) { line = next; continue; }
    lines.push(line);
    line = piece.text;
  }
  if (line) lines.push(line);
  return lines;
}

/** Width of the widest unbreakable piece: the narrowest a column can be without breaking a word. */
export function widestWord(text, size = 11, face = 'sans') {
  return Math.max(0, ...pieces(text).map((p) => measure(p.text, size, face)));
}

/**
 * As much of a list as fits on one line, whole items only: "a; b; c" loses "c" before it loses a
 * letter. The first item is always kept.
 * @param {string} text
 * @param {string} sep what separates the items, e.g. "; "
 * @returns {string}
 */
export function fitItems(text, sep, width, size = 11, face = 'sans') {
  const items = String(text).split(sep);
  while (items.length > 1 && measure(items.join(sep), size, face) > width) items.pop();
  return items.join(sep);
}

const DIRS = Object.freeze([[0, -1], [1, 0], [0, 1], [-1, 0], [0.7, -0.7], [0.7, 0.7], [-0.7, 0.7], [-0.7, -0.7]]);
const REACH = Object.freeze([9, 24, 42, 64]);
const ON_LABEL = 500; // two labels on each other cannot be read: any other spot is better
const LEADER_FROM = 15; // a label this far from its anchor gets a leader
const LEADER_STOP = 3; // the leader stops this short of the text

const OFF_FIRST = 7; // what it costs to hang a label from another point of its line than the first

function candidates(label) {
  const out = [];
  // the first anchor is where the label belongs; the others are further points of the same line
  [label.anchor, ...(label.anchors ?? [])].forEach(([ax, ay], nth) => {
    for (const reach of [...REACH, 100, 140]) { // a label goes as far as it must to find room; every step further costs
      for (const [dx, dy] of DIRS) {
        const box = { x: ax + dx * reach + Math.sign(dx) * (label.w / 2) * (dx === 0 ? 0 : 1), y: ay + dy * reach + Math.sign(dy) * (label.h / 2) * (dy === 0 ? 0 : 1), w: label.w, h: label.h };
        const lean = label.prefer ? 1 - (dx * label.prefer[0] + dy * label.prefer[1]) / (Math.hypot(dx, dy) * (Math.hypot(label.prefer[0], label.prefer[1]) || 1)) : 0;
        out.push({ box, reach, lean, anchor: [ax, ay], extra: nth === 0 ? 0 : OFF_FIRST });
      }
    }
  });
  return out;
}

const SOLID = 200; // an obstacle with at least this `block` is a name or a node: a leader never runs through it
const THROUGH = 2400; // what a leader through a node or a name costs: far more than a longer leader round it

/** Whether the segment from a to b passes through a centre-based box (Liang-Barsky clipping). */
export function crossesBox(a, b, box) {
  const [dx, dy] = [b[0] - a[0], b[1] - a[1]];
  let [t0, t1] = [0, 1];
  for (const [p, q] of [[-dx, a[0] - (box.x - box.w / 2)], [dx, box.x + box.w / 2 - a[0]], [-dy, a[1] - (box.y - box.h / 2)], [dy, box.y + box.h / 2 - a[1]]]) {
    if (p === 0) { if (q < 0) return false; continue; }
    const t = q / p;
    if (p < 0) t0 = Math.max(t0, t); else t1 = Math.min(t1, t);
    if (t0 > t1) return false;
  }
  return true;
}

function costOf(c, placed, self, obstacles, bounds) {
  let cost = c.reach * 0.9 + c.lean * 5 + c.extra;
  const b = c.box;
  // a label set away from its line is joined to it by a leader, and the leader is ink too:
  // it may cross a line, but not a node or its name
  if (c.lead === undefined) c.lead = leaderOf(c.anchor, b);
  if (c.lead) for (const o of obstacles) if ((o.block ?? 0) >= SOLID && crossesBox(c.lead[0], c.lead[1], o)) cost += THROUGH;
  if (bounds) {
    const out = Math.max(0, 2 - (b.x - b.w / 2)) + Math.max(0, 2 - (b.y - b.h / 2)) + Math.max(0, b.x + b.w / 2 - (bounds.w - 2)) + Math.max(0, b.y + b.h / 2 - (bounds.h - 2));
    cost += out * 600; // leaving the figure is never worth it
  }
  for (let i = 0; i < placed.length; i += 1) {
    if (i === self || !placed[i]) continue;
    const shared = overlap(b, placed[i].box, 3);
    if (shared > 0) cost += ON_LABEL + shared * 1.2;
  }
  for (const o of obstacles) {
    if (o.owner !== undefined && o.owner === c.owner) continue;
    const shared = overlap(b, o, 1);
    if (shared > 0) cost += shared * (o.weight ?? 1) + (o.block ?? 0);
  }
  return cost;
}

function leaderOf(anchor, box) {
  const edge = exitPoint(box, anchor);
  const gap = Math.hypot(edge[0] - anchor[0], edge[1] - anchor[1]);
  if (gap < LEADER_FROM) return null;
  const k = (gap - LEADER_STOP) / gap;
  return [[anchor[0], anchor[1]], [anchor[0] + (edge[0] - anchor[0]) * k, anchor[1] + (edge[1] - anchor[1]) * k]];
}

/**
 * Place labels around their anchors.
 * @param {{ id: string, anchor: [number, number], anchors?: [number, number][], w: number, h: number, prefer?: [number, number] }[]} labels
 *   in priority order: earlier labels get the better spots. `anchors` are further points the
 *   label may hang from (other points of its line) when there is no room at the first
 * @param {{ obstacles?: (Box & { owner?: string, weight?: number, block?: number })[], bounds?: { w: number, h: number } }} [opts]
 *   an obstacle with `owner` equal to a label's id does not repel that label (its own ink);
 *   `weight` is the cost per unit of overlapped area (default 1); `block` is a cost for touching
 *   the obstacle at all (other text: a label on words is unreadable however little it covers)
 * @returns {{ id: string, x: number, y: number, w: number, h: number, leader: [[number, number], [number, number]] | null, cost: number }[]}
 *   same order as the input; (x, y) is the centre of the label box
 */
export function placeLabels(labels, opts = {}) {
  const obstacles = opts.obstacles ?? [];
  const sets = labels.map((l) => {
    if (!Array.isArray(l.anchor) || !(l.w > 0) || !(l.h > 0)) throw new RangeError(`labels.placeLabels: label "${l.id}" needs an anchor and a positive size`);
    return candidates(l).map((c) => ({ ...c, owner: l.id }));
  });
  const placed = new Array(labels.length).fill(null);
  const best = (i) => {
    let pick = null;
    for (const c of sets[i]) {
      const cost = costOf(c, placed, i, obstacles, opts.bounds);
      if (pick === null || cost < pick.cost - 1e-9) pick = { box: c.box, cost, anchor: c.anchor };
    }
    return pick;
  };
  for (let i = 0; i < labels.length; i += 1) placed[i] = best(i);
  for (let pass = 0; pass < 2; pass += 1) for (let i = 0; i < labels.length; i += 1) placed[i] = best(i);
  return labels.map((l, i) => ({ id: l.id, x: placed[i].box.x, y: placed[i].box.y, w: l.w, h: l.h, leader: leaderOf(placed[i].anchor, placed[i].box), cost: placed[i].cost }));
}

/**
 * Which labels are on stage: those the view points at first, then the rest in their own order,
 * at most `max`. When the placed boxes are given, a label that would lie on one already chosen
 * stays off stage (it comes out when its element is pointed at or selected).
 * @param {string[]} all label ids in their natural order
 * @param {string[]} [first] ids the view emphasises (focus, marks, the path being played)
 * @param {number} [max]
 * @param {Map<string, Box>} [boxes] where each label was placed
 * @returns {Set<string>}
 */
export function pickVisible(all, first = [], max = MAX_LABELS, boxes = null) {
  const known = new Set(all);
  const out = new Set();
  const clear = (id) => !boxes?.has(id) || [...out].every((other) => !boxes.has(other) || overlap(boxes.get(id), boxes.get(other), 2) === 0);
  for (const id of [...first, ...all]) {
    if (out.size >= max) break;
    if (known.has(id) && !out.has(id) && clear(id)) out.add(id);
  }
  return out;
}

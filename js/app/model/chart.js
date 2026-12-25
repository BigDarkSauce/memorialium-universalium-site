/**
 * Geometry of the course map: a chart on which chapters are regions and units are stations along
 * one route, the canonical chain, with the capstone as the last station. Pure: the same outline
 * always gives the same chart (wobble comes from seeded streams), and nothing is stored.
 */
import { stream } from '../../core/util/rng.js';
import { isApparatus } from '../../core/ir/units.js';
import { textWidth, numeralWidth, cutToWidth } from './type-width.js';

export const CHART_WIDTH = 1200;
const MARGIN_X = 144;   // a one-unit region reaches 44 + 77 to either side of its station, which may itself stand 18 off its column
const TOP = 168;
// rows stand far enough apart to leave a lane of open sea between two rows of regions, where the
// chapters of the lower row are named (laneLabels), on two lines when one does not hold the name:
// 2 x (shoal 77 + bulge 13) + two lines of a name (23 + 29) + the rows' wobble + clearances
const ROW = 262;
const ROW_WOBBLE = 10;
const BOTTOM = 172;   // room under the last row for a region's shoal and, where the route turns down onto a region, its name on two lines
const MAX_COLS = 6;
const LABEL_CHARS = 22;
const TONES = Object.freeze(['b', 'c', 'a', 'd', 'e']);
const NUMERALS = Object.freeze([[1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']]);

const r1 = (n) => Math.round(n * 10) / 10;

/** @param {number} n a whole number from 1 @returns {string} */
export function roman(n) {
  let left = Math.max(1, Math.floor(n));
  let out = '';
  for (const [value, mark] of NUMERALS) while (left >= value) { out += mark; left -= value; }
  return out;
}

/**
 * Break a title into at most `lines` lines of about `chars` characters, ending with an ellipsis
 * when it does not fit.
 * @param {string} text
 * @param {number} [chars]
 * @param {number} [lines]
 * @returns {string[]}
 */
export function wrapLabel(text, chars = LABEL_CHARS, lines = 2) {
  const words = String(text ?? '').replace(/\s+/g, ' ').trim().split(' ').filter(Boolean);
  const out = [];
  let line = '';
  for (let i = 0; i < words.length; i += 1) {
    const next = line ? `${line} ${words[i]}` : words[i];
    if (next.length <= chars || !line) { line = next; continue; }
    out.push(line);
    line = words[i];
    if (out.length === lines) break;
  }
  if (out.length < lines && line) out.push(line);
  else if (line && out.length === lines) out[lines - 1] = `${out[lines - 1].replace(/[\s,;:.]+$/, '')}…`;
  return out.map((l) => (l.length > chars + 4 ? `${l.slice(0, chars + 3)}…` : l));
}

function columnsFor(total) {
  if (total <= 4) return Math.max(1, total);
  if (total <= 12) return Math.min(MAX_COLS, Math.ceil(total / 2));
  return MAX_COLS;
}

/** A smooth curve through points (Catmull-Rom, written as cubic Beziers). */
export function splinePath(points) {
  if (points.length === 0) return '';
  if (points.length === 1) return `M${r1(points[0][0])} ${r1(points[0][1])}l0.01 0`;
  const at = (i) => points[Math.max(0, Math.min(points.length - 1, i))];
  let d = `M${r1(points[0][0])} ${r1(points[0][1])}`;
  for (let i = 0; i < points.length - 1; i += 1) {
    const [p0, p1, p2, p3] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    d += `C${r1(p1[0] + (p2[0] - p0[0]) / 6)} ${r1(p1[1] + (p2[1] - p0[1]) / 6)} ${r1(p2[0] - (p3[0] - p1[0]) / 6)} ${r1(p2[1] - (p3[1] - p1[1]) / 6)} ${r1(p2[0])} ${r1(p2[1])}`;
  }
  return d;
}

function place(index, cols, seedId) {
  const row = Math.floor(index / cols);
  const inRow = index % cols;
  const col = row % 2 === 0 ? inRow : cols - 1 - inRow;
  const span = CHART_WIDTH - 2 * MARGIN_X;
  const rng = stream(`chart/${seedId}`);
  const x = cols === 1 ? CHART_WIDTH / 2 : MARGIN_X + (span * col) / (cols - 1);
  return { x: r1(x + rng.range(-18, 18)), y: r1(TOP + row * ROW + rng.range(-ROW_WOBBLE, ROW_WOBBLE)), row, col };
}

/**
 * @typedef {{ id: string, kind: 'unit'|'capstone', n: number, x: number, y: number, title: string, lines: string[],
 *   labelSide: 'above'|'below', chapter: string|null, tone: string, locs: number[]|null, words: number|null }} Station
 * @typedef {{ id: string, title: string, numeral: string, tone: string, d: string, label: { x: number, y: number, anchor: 'start'|'end' }, units: number }} Region
 */

/**
 * Compute the chart of a course.
 * @param {{ chapters: Array<{ id: string, title: string, units: Array<{ id: string, title: string, locs?: number[], words?: number }> }> }} outline
 * @param {{ capstoneTitle?: string|null, courseId?: string }} [o] pass a capstone title to add the final station
 * @returns {{ width: number, height: number, cols: number, stations: Station[], regions: Region[],
 *   legs: Array<{ from: string, to: string, d: string }>, route: string, compass: { x: number, y: number }|null }}
 */
export function chart(outline, o = {}) {
  const chapters = Array.isArray(outline?.chapters) ? outline.chapters : [];
  const flat = chapters.flatMap((ch, c) => (ch.units ?? []).map((unit) => ({ unit, chapter: ch, c })));
  const withCapstone = o.capstoneTitle !== undefined && o.capstoneTitle !== null;
  const total = flat.length + (withCapstone ? 1 : 0);
  const cols = columnsFor(total);
  const seed = o.courseId ?? 'course';

  const rowOf = (i) => Math.floor(i / cols);
  const stations = flat.map(({ unit, chapter, c }, i) => {
    const at = place(i, cols, `${seed}/${unit.id}`);
    // names alternate below and above along a region, so two neighbours on one land never share a line;
    // but where the route turns down to the next row it leaves the last station of a row downward and comes
    // onto the first station of the next from above, and a name is never set where the route runs
    const turnsDown = i + 1 < total && rowOf(i + 1) > at.row;
    const cameDown = i > 0 && rowOf(i - 1) < at.row;
    const alternate = chapter.units.indexOf(unit) % 2 === 0 ? 'below' : 'above';
    return {
      id: unit.id, kind: 'unit', n: i + 1, x: at.x, y: at.y, row: at.row, title: unit.title, lines: wrapLabel(unit.title),
      labelSide: turnsDown && !cameDown ? 'above' : cameDown && !turnsDown ? 'below' : alternate, chapter: chapter.id, tone: TONES[c % TONES.length],
      locs: Array.isArray(unit.locs) ? unit.locs : null, words: Number.isFinite(unit.words) ? unit.words : null,
    };
  });
  if (withCapstone) {
    const at = place(flat.length, cols, `${seed}/capstone`);
    stations.push({ id: 'capstone', kind: 'capstone', n: flat.length + 1, x: at.x, y: at.y, row: at.row, title: o.capstoneTitle || 'Capstone', lines: wrapLabel(o.capstoneTitle || 'Capstone'), labelSide: 'below', chapter: null, tone: 'accent', locs: null, words: null });
  }

  const byId = new Map(stations.map((s) => [s.id, s]));
  const rows = Math.max(1, Math.ceil(total / cols));
  const height = TOP + (rows - 1) * ROW + BOTTOM;
  const lands = chapters.filter((ch) => (ch.units ?? []).length > 0);
  const spines = new Map(lands.map((ch) => [ch.id, coast(ch.units.map((u) => byId.get(u.id)), `${seed}/${ch.id}`)]));
  // a station's name is seated on the clear land of its own region, never across the rim (seatLabel)
  // where the route drops to the next row it runs under the last station of the upper row and over the first of the
  // lower one: a neighbour's name set on that side stops short of the drop (seatLabel's walls)
  const drops = stations.flatMap((s, i) => (stations[i + 1] && stations[i + 1].row > s.row ? [{ row: s.row, side: 'below', x: s.x, at: s }, { row: stations[i + 1].row, side: 'above', x: stations[i + 1].x, at: stations[i + 1] }] : []));
  for (const st of stations) {
    const walls = drops.filter((d) => d.at !== st && d.row === st.row && d.side === st.labelSide).map((d) => d.x);
    Object.assign(st, seatLabel(st, spines.get(st.chapter) ?? null, stations.filter((m) => m !== st && m.row === st.row && m.labelSide === st.labelSide), walls));
  }
  const labels = laneLabels(lands.map((ch, c) => ({ own: ch.units.map((u) => byId.get(u.id)), numeral: roman(c + 1), title: ch.title })), stations, CHART_WIDTH);
  const regions = lands.map((ch, c) => {
    const own = ch.units.map((u) => byId.get(u.id));
    const numeral = roman(c + 1);
    const label = labels[c];
    return {
      id: ch.id, title: ch.title, numeral, tone: TONES[c % TONES.length], d: splinePath(spines.get(ch.id)), spine: spines.get(ch.id),
      label: { x: label.x, y: label.y, anchor: label.anchor, text: label.text, rows: label.rows, box: label.box }, units: own.length,
    };
  });

  const points = stations.map((s) => [s.x, s.y]);
  const turns = stations.map((s) => s.row);
  const legs = stations.slice(0, -1).map((s, i) => ({ from: s.id, to: stations[i + 1].id, d: legPath(points, i, turns) }));
  // the casing under the route is the same curve as its legs, one after another
  const route = points.length < 2 ? splinePath(points) : `M${r1(points[0][0])} ${r1(points[0][1])}${legs.map((leg) => leg.d.slice(leg.d.indexOf('C'))).join('')}`;
  return { width: CHART_WIDTH, height, cols, stations, regions, legs, route, compass: compassSpot(stations, regions, CHART_WIDTH, height) };
}

/** Half the width of a region's band around its stations; the map's stroke widths are drawn from it. */
export const REGION_HALF = 68;

/*
 * Label boxes, in chart units. Widths come from the measured advances of the drawn type
 * (model/type-width.js): a chapter name is 21 px small capitals with tracking, a station label
 * 15.5 px sans.
 */
const CHAPTER_ASCENT = 21;
const CHAPTER_DESCENT = 8;
/** Between the baselines of a chapter name set on two lines. */
export const CHAPTER_PITCH = 23;
const STATION_LINE = 17;    // the capstone's label, which stands on open sea
const STATION_PITCH = 15;   // between the baselines of a station label's two lines
const STATION_UP = 12;      // a line's ink above its baseline
const STATION_DOWN = 4;     // and below it
const LABEL_EDGE = 18;
const WALL_CLEAR = 8;       // a name stops this far from the route where it drops to the next row
/**
 * How far from a region's spine its land is clear paper: half the stroke that covers the hachures
 * (css/app.css .mu-chart__cover, 123 px) less a hair. A station's name keeps inside it.
 */
export const LAND_CLEAR = 60;

/** Distance from a point to a polyline. @param {number} x @param {number} y @param {number[][]} pts @returns {number} */
export function distanceToSpine(x, y, pts) {
  let best = Infinity;
  for (let i = 0; i < pts.length; i += 1) {
    const [ax, ay] = pts[i];
    const [bx, by] = pts[Math.min(i + 1, pts.length - 1)];
    const [dx, dy] = [bx - ax, by - ay];
    const len2 = dx * dx + dy * dy;
    const t = len2 === 0 ? 0 : Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / len2));
    best = Math.min(best, Math.hypot(x - ax - t * dx, y - ay - t * dy));
  }
  return best;
}

/**
 * Seat a station's name on its own region. Each line may run as far as the land is clear at its
 * height (a region narrows to a round end), is moved sideways off the rim rather than set across
 * it, and stops halfway to a neighbour named on the same side. The name is whole on one line
 * where that fits, else on two, and only then cut (the contents under the chart have it in full).
 * @param {{ x: number, y: number, title: string, kind: string, labelSide: 'above'|'below' }} st
 * @param {number[][]|null} spine the region's spine (coast()); null for a station on open sea
 * @param {Array<{ x: number }>} mates stations of the same row named on the same side
 * @param {number[]} [walls] where the route drops through this side of the row (x): the name stops short of each
 * @returns {{ lines: string[], lineX: number[], lineY: number[] }} one centre and one baseline per line
 */
export function seatLabel(st, spine, mates = [], walls = []) {
  const title = String(st.title ?? '').replace(/\s+/g, ' ').trim();
  if (!spine) {
    const lines = wrapLabel(title);
    const first = st.labelSide === 'above' ? st.y - 31 - (lines.length - 1) * STATION_LINE : st.y + (st.kind === 'capstone' ? 48 : 40);
    return { lines, lineX: lines.map(() => st.x), lineY: lines.map((_, i) => first + i * STATION_LINE) };
  }
  let [lo, hi] = [LABEL_EDGE, CHART_WIDTH - LABEL_EDGE];
  for (const m of mates) {
    if (m.x < st.x) lo = Math.max(lo, (m.x + st.x) / 2 + 4); else hi = Math.min(hi, (m.x + st.x) / 2 - 4);
  }
  // the route drops through this side of the row at these places: the name keeps clear of it
  for (const x of walls) {
    if (x < st.x) lo = Math.max(lo, x + WALL_CLEAR); else hi = Math.min(hi, x - WALL_CLEAR);
  }
  // a name that would be cut on its own side (the round end of a region turned upright) is tried whole on the other side first
  const own = seatOn(st, st.labelSide, title, spine, lo, hi);
  if (own.whole) return own.seated;
  const other = seatOn(st, st.labelSide === 'above' ? 'below' : 'above', title, spine, lo, hi);
  return other.whole ? other.seated : own.seated;
}

/** Seat a name on one side of its station: `whole` says whether it stands uncut. */
function seatOn(st, side, title, spine, lo, hi) {
  const bases = (n) => Array.from({ length: n }, (_, i) => (side === 'above' ? st.y - 28 - (n - 1 - i) * STATION_PITCH : st.y + 36 + i * STATION_PITCH));
  const clear = (x, base) => distanceToSpine(x, base - STATION_UP, spine) <= LAND_CLEAR && distanceToSpine(x, base + STATION_DOWN, spine) <= LAND_CLEAR;
  const span = (base) => {
    let [a, b] = [st.x, st.x];
    while (a - 2 >= lo && clear(a - 2, base)) a -= 2;
    while (b + 2 <= hi && clear(b + 2, base)) b += 2;
    return { lo: a, hi: b, width: b - a };
  };
  const seat = (text, sp) => { const half = textWidth(text) / 2; return r1(Math.max(sp.lo + half, Math.min(sp.hi - half, st.x))); };
  const made = (texts, spans, ys) => ({ lines: texts, lineX: texts.map((t, i) => seat(t, spans[i])), lineY: ys });

  const one = bases(1);
  const single = span(one[0]);
  if (textWidth(title) <= single.width) return { whole: true, seated: made([title], [single], one) };
  const two = bases(2);
  const spans = two.map(span);
  const words = title.split(' ');
  let best = null;
  for (let k = 1; k < words.length; k += 1) {
    const [a, b] = [words.slice(0, k).join(' '), words.slice(k).join(' ')];
    const [wa, wb] = [textWidth(a), textWidth(b)];
    if (wa > spans[0].width || wb > spans[1].width) continue;
    if (!best || Math.abs(wa - wb) < best.diff) best = { a, b, diff: Math.abs(wa - wb) };
  }
  if (best) return { whole: true, seated: made([best.a, best.b], spans, two) };
  // it does not fit whole: as many words as the first line holds, the rest cut on the second
  let k = 0;
  while (k < words.length && textWidth(words.slice(0, k + 1).join(' ')) <= spans[0].width) k += 1;
  const rest = k > 0 ? cutToWidth(words.slice(k).join(' '), spans[1].width) : '';
  if (rest) return { whole: !rest.endsWith('…'), seated: made([words.slice(0, k).join(' '), rest], spans, two) };
  const cut = cutToWidth(title, single.width) || cutToWidth(title, Infinity);
  return { whole: !cut.endsWith('…'), seated: made([cut], [single], one) };
}
/** A chapter's name is cut to what its place holds; when fewer characters than this fit, the numeral stands alone. */
export const CHAPTER_MIN_CHARS = 6;
/** Half of the widest stroke a region is drawn with (css/app.css .mu-chart__shoal, 154 px). */
export const SHOAL_HALF = 77;
/** How far a coast may stray from the straight line between two stations (coast(), and the spline's own swing). */
const COAST_BULGE = 13;
const NAME_GAP = 16;

/** @typedef {{ x0: number, x1: number, y0: number, y1: number }} Box */

/** The box a station's label takes, as js/app/map.js stationNode draws it. @returns {Box} */
export function stationLabelBox(st) {
  const lines = st.lines.length ? st.lines : [''];
  const xs = lines.map((l, i) => [st.lineX[i] - textWidth(l) / 2, st.lineX[i] + textWidth(l) / 2]);
  return { x0: Math.min(...xs.map((x) => x[0])), x1: Math.max(...xs.map((x) => x[1])), y0: st.lineY[0] - STATION_UP, y1: st.lineY[lines.length - 1] + STATION_DOWN };
}

/**
 * A chapter's name set in a width: whole on one line beside its numeral where that fits, else on
 * two lines (the numeral leads the first), and only then cut; under CHAPTER_MIN_CHARS the numeral
 * stands alone.
 * @param {string} numeral @param {string} title @param {number} room chart units
 * @returns {{ rows: string[], width: number }} rows: the title's lines without the numeral
 */
export function fitName(numeral, title, room) {
  const clean = String(title ?? '').replace(/\s+/g, ' ').trim();
  const lead = numeralWidth(numeral);
  const wide = (t) => textWidth(t, 'chapter');
  if (lead + wide(clean) <= room) return { rows: [clean], width: lead + wide(clean) };
  const words = clean.split(' ');
  let k = 0;
  while (k < words.length - 1 && lead + wide(words.slice(0, k + 1).join(' ')) <= room) k += 1;
  if (k > 0) {
    const first = words.slice(0, k).join(' ');
    const rest = cutToWidth(words.slice(k).join(' '), room, 'chapter');
    if (rest) return { rows: [first, rest], width: Math.max(lead + wide(first), wide(rest)) };
  }
  const cut = cutToWidth(clean, room - lead, 'chapter');
  const kept = [...cut.replace(/…$/, '')].length >= CHAPTER_MIN_CHARS ? cut : '';
  return { rows: [kept], width: kept ? lead + wide(kept) : lead };
}

/**
 * Where the chapters' names go. Every name stands in the lane of open sea directly above the top
 * row of its own region, beginning over that region's left end: never on a region (its own or
 * another), never on a station's label (those lie inside the regions), and beside the route where
 * it turns down through the lane. Names in one lane follow one another left to right; one that
 * does not fit before the next takes a second line, and only then is cut (the contents table under
 * the chart has it in full), down to the numeral alone (fitName).
 * @param {Array<{ own: Station[], numeral: string, title: string }>} chapters each with its stations, in order
 * @param {Station[]} stations every station on the chart (each carries its row)
 * @param {number} width chart width
 * @returns {Array<{ x: number, y: number, anchor: 'start', text: string, rows: Array<{ text: string, y: number }>, box: Box }>}
 *   one per chapter, in order; rows are the name's lines from the top, text is all of them joined
 */
export function laneLabels(chapters, stations, width) {
  const rows = new Map();
  for (const s of stations) rows.set(s.row, [...(rows.get(s.row) ?? []), s]);
  const wide = (numeral, text) => numeralWidth(numeral) + textWidth(text, 'chapter');
  // a name's lines, top to bottom; `grow` says which way a second line goes (up into the lane, or down under the last row)
  const set = (it, x, y, room, grow) => {
    const fit = fitName(it.numeral, it.title, room);
    const n = fit.rows.length;
    const rowsOut = fit.rows.map((text, i) => ({ text, y: r1(grow === 'up' ? y - (n - 1 - i) * CHAPTER_PITCH : y + i * CHAPTER_PITCH) }));
    return { x, y, anchor: 'start', text: fit.rows.join(' ').trim(), rows: rowsOut, box: { x0: x, x1: x + fit.width, y0: rowsOut[0].y - CHAPTER_ASCENT, y1: rowsOut[n - 1].y + CHAPTER_DESCENT } };
  };
  const cutShort = (label, it) => label.text !== it.title;
  const lanes = new Map();
  chapters.forEach((ch, c) => {
    const row = Math.min(...ch.own.map((s) => s.row));
    const xs = ch.own.filter((s) => s.row === row).map((s) => s.x);
    lanes.set(row, [...(lanes.get(row) ?? []), { c, numeral: ch.numeral, title: String(ch.title ?? '').replace(/\s+/g, ' ').trim(), minX: Math.min(...xs), maxX: Math.max(...xs) }]);
  });
  const out = new Array(chapters.length);
  const lastRow = Math.max(0, ...stations.map((s) => s.row));
  for (const [row, items] of lanes) {
    const inRow = rows.get(row);
    const y = r1(Math.min(...inRow.map((s) => s.y)) - SHOAL_HALF - COAST_BULGE - CHAPTER_DESCENT - 3);
    // the route comes down through this lane from the row above, once: as a region when one chapter
    // holds both ends of the turn, as a dotted leg otherwise. Names keep to one side of it.
    const above = rows.get(row - 1);
    let segments = [{ x0: LABEL_EDGE, x1: width - LABEL_EDGE }];
    if (above) {
      const a = above.reduce((p, s) => (s.n > p.n ? s : p));
      const b = inRow.reduce((p, s) => (s.n < p.n ? s : p));
      const half = a.chapter !== null && a.chapter === b.chapter ? SHOAL_HALF + COAST_BULGE : 10;
      const east = (a.x + b.x) / 2 > width / 2;   // the turn swings outward, toward the nearer edge
      const block = { x0: Math.min(a.x, b.x) - half - (east ? 8 : 40), x1: Math.max(a.x, b.x) + half + (east ? 40 : 8) };
      segments = [{ x0: LABEL_EDGE, x1: block.x0 }, { x0: block.x1, x1: width - LABEL_EDGE }].filter((g) => g.x1 - g.x0 > 0);
    }
    // first where each name would like to begin: over the left end of its own region, or, when the turn
    // comes down there, beside the turn on the side where more of the name fits over its own region
    const usual = (it) => wide(it.numeral, it.title.slice(0, 2 * CHAPTER_MIN_CHARS));
    for (const it of items.sort((p, q) => p.minX - q.minX)) {
      const want = Math.max(LABEL_EDGE, it.minX - 50);
      const home = segments.find((g) => want >= g.x0 && want + usual(it) <= g.x1);
      if (home) { it.seg = home; it.start = want; continue; }
      const full = wide(it.numeral, it.title);
      if (row === lastRow) {
        // the turn comes down on this region's head and nothing lies under the last row: the name goes under its region, whole
        const x = r1(Math.max(LABEL_EDGE, Math.min(want, width - LABEL_EDGE - full)));
        const under = r1(Math.max(...inRow.map((s) => s.y)) + SHOAL_HALF + COAST_BULGE + CHAPTER_ASCENT + 3);
        out[it.c] = set(it, x, under, width - LABEL_EDGE - x, 'down');
        continue;
      }
      const near = segments.map((g) => {
        const start = g.x1 <= want ? Math.max(g.x0, g.x1 - full) : Math.max(g.x0, want);
        const end = Math.min(g.x1, start + full);
        const over = Math.min(end, it.maxX + SHOAL_HALF) - Math.max(start, it.minX - SHOAL_HALF);   // how much of it stands over its own region
        return { g, start, room: end - start, over };
      }).sort((p, q) => (q.over > 0) - (p.over > 0) || q.room - p.room)[0];
      it.seg = near?.g ?? { x0: LABEL_EDGE, x1: width - LABEL_EDGE };
      it.start = near?.start ?? want;
    }
    // then left to right in each stretch of open lane: a name ends before the next begins, cut to fit
    for (const seg of segments) {
      const here = items.filter((it) => it.seg === seg).sort((p, q) => p.start - q.start);
      let end = seg.x0 - NAME_GAP;
      here.forEach((it, i) => {
        const x = r1(Math.max(it.start, end + NAME_GAP));
        const limit = Math.min(seg.x1, i + 1 < here.length ? here[i + 1].start - NAME_GAP : Infinity);
        let made = set(it, x, y, limit - x, 'up');
        // still cut on two lines: the name backs into the free lane on its left, as far as the name before it allows
        const floor = Math.max(seg.x0, end + NAME_GAP);
        for (let back = x - 10; cutShort(made, it) && back >= floor - 9; back -= 10) made = set(it, r1(Math.max(floor, back)), y, limit - Math.max(floor, back), 'up');
        out[it.c] = made;
        end = made.box.x1;
      });
    }
  }
  return out;
}

/**
 * The part of an outline a learner studies. A segmenter may mark a unit (or a whole chapter) with
 * `role: "front"` (title page, contents, preface) or `role: "back"` (references, index); those are
 * kept in the outline but are not stations, and a chapter left with no unit is not a region.
 * An outline without the field comes back as it is.
 * @template {{ chapters?: Array<{ role?: string, units?: Array<{ role?: string }> }> }} T
 * @param {T} outline
 * @returns {T}
 */
export function bodyOutline(outline) {
  const chapters = Array.isArray(outline?.chapters) ? outline.chapters : [];
  const marked = (x) => x?.role === 'front' || x?.role === 'back';
  // the same judgement the lesson author makes (js/core/ir/units.js), so a unit it would refuse is never a station
  const aside = (ch, u) => marked(ch) || isApparatus(u);
  if (!chapters.some((ch) => (ch.units ?? []).some((u) => aside(ch, u)))) return outline;
  const kept = chapters.map((ch) => ({ ...ch, units: (ch.units ?? []).filter((u) => !aside(ch, u)) })).filter((ch) => ch.units.length > 0);
  return kept.length > 0 ? { ...outline, chapters: kept } : outline;   // a document that is all apparatus is all there is
}

/**
 * The spine of a region: its stations, with a wandering point between each pair so that the
 * coast is not a ruled line. The offsets are seeded by the chapter.
 */
function coast(own, seedId) {
  const rng = stream(`chart/coast/${seedId}`);
  // a chapter of one unit is an island wide enough to hold its station's label
  if (own.length === 1) return [[r1(own[0].x - 44), r1(own[0].y + rng.range(2, 9))], [r1(own[0].x + 44), r1(own[0].y + rng.range(2, 9))]];
  const out = [];
  own.forEach((s, i) => {
    out.push([s.x, s.y]);
    const next = own[i + 1];
    if (!next) return;
    const [dx, dy] = [next.x - s.x, next.y - s.y];
    const len = Math.hypot(dx, dy) || 1;
    const off = rng.range(-13, 13);
    out.push([r1((s.x + next.x) / 2 - (dy / len) * off), r1((s.y + next.y) / 2 + (dx / len) * off)]);
  });
  return out;
}

const COMPASS_CLEAR = 138;   // the least open sea a compass needs around its centre: a region's shoal reaches 77 from a station, the rose and its N about 45

/**
 * Where the compass goes: the spot along the top or bottom edge with the most open sea around
 * it, clear of stations, their labels and the chapter titles. Null when the chart is too full.
 */
function compassSpot(stations, regions, width, height) {
  const taken = [];
  for (const s of stations) taken.push([s.x, s.y], [s.x, s.y + (s.labelSide === 'above' ? -44 : 50)]);
  for (const r of regions) for (const k of [0, 0.5, 1]) for (const row of r.label.rows) taken.push([r.label.box.x0 + (r.label.box.x1 - r.label.box.x0) * k, row.y]);
  let best = null;
  for (const y of [70, height - 70]) {
    for (let x = 80; x <= width - 80; x += 40) {
      const gap = Math.min(Infinity, ...taken.map(([tx, ty]) => Math.hypot(tx - x, ty - y)));
      if (!best || gap > best.gap + 1) best = { x, y, gap };
    }
  }
  return best && best.gap >= COMPASS_CLEAR ? { x: best.x, y: best.y } : null;
}

/**
 * One leg of the route, from point i to point i + 1. Along a row it is the spline segment through
 * its neighbours. Where the route turns down to the next row the leg runs straight down, and the
 * legs on either side of the turn come onto its two stations level: a smooth spline through the
 * corner swung out under the upper station and over the lower one, through their names. The bend
 * itself lies under each station's disc.
 * @param {number[][]} points the stations, in order
 * @param {number} i
 * @param {number[]} [rows] the row of each station; without it every leg is a spline segment
 * @returns {string} an SVG path, "M… C…"
 */
export function legPath(points, i, rows = null) {
  const at = (k) => points[Math.max(0, Math.min(points.length - 1, k))];
  const [p0, p1, p2, p3] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
  const turn = (k) => rows !== null && k >= 0 && k + 1 < points.length && rows[k] !== rows[k + 1];
  const third = [(p2[0] - p1[0]) / 3, (p2[1] - p1[1]) / 3];
  // leaving a station the route has just come down onto, or arriving at one it is about to leave downward: straight along the leg
  const out = turn(i) ? [0, third[1]] : turn(i - 1) ? third : [(p2[0] - p0[0]) / 6, (p2[1] - p0[1]) / 6];
  const into = turn(i) ? [0, third[1]] : turn(i + 1) ? third : [(p3[0] - p1[0]) / 6, (p3[1] - p1[1]) / 6];
  return `M${r1(p1[0])} ${r1(p1[1])}C${r1(p1[0] + out[0])} ${r1(p1[1] + out[1])} ${r1(p2[0] - into[0])} ${r1(p2[1] - into[1])} ${r1(p2[0])} ${r1(p2[1])}`;
}

/**
 * How far along the route the learner has come: the index of the last station that is not
 * untouched, or -1.
 * @param {Station[]} stations
 * @param {Record<string, string>} states unit id -> map state
 * @returns {number}
 */
export function travelled(stations, states) {
  let last = -1;
  stations.forEach((s, i) => { if ((states[s.id] ?? 'untouched') !== 'untouched') last = i; });
  return last;
}

/** Words for a map state. @param {string} state @returns {string} */
export function stateLabel(state) {
  return { untouched: 'untouched', predicted: 'predicted', revealed: 'revealed', 'boundary-seen': 'boundary seen', 'transfer-passed': 'transfer passed' }[state] ?? 'untouched';
}

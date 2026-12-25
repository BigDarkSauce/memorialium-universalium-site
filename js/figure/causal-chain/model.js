/**
 * Figure type causal-chain: variables as boxes in layers (a cause's layer before its effects'), signed arrows
 * between them, a direction glyph beside a variable a run has moved. Pure.
 *
 *   data = { orient: 'across'|'down', perRow?, dirShapes?, signScale?, picSlot?, vars, links }
 *     dirShapes: a direction as a triangle, for a wordless stamp; signScale: a sign's size against the words (1);
 *     minBoxW (down only): a lone box at least this wide, two side by side at least half of it each;
 *     picSlot: every box keeps room for a picture above its words (a var's `picture` is an instrument's output)
 *     var  = { id, label, layer, slot, focus?, pencil?, dim?, dir?: 'up'|'down'|'mixed'|'none', picture? }
 *     link = { id, from, to, sign: 1|-1, phrase?, dashed?, cut?, onPath?, ran? }     drawn only when both ends are drawn
 *     layoutLinks: every link of the lesson { id, from, to, phrase }, shown or not: gaps and the fold are measured on them
 *       phrase: what the link does ("dissolves into"), written after its sign; across, the gap opens to fit it
 *   linkPoints(data, box, { size })  -> { linkId: [[x, y], ...] } the points each connector runs along
 *   across: one column per layer, its variables stacked; down: one band per layer, `perRow` boxes to a row.
 *   A link that skips a layer runs on a lane of its own beside the chain (lanes.js), never through the layers between.
 *
 *   linesOf(label, maxChars)        -> the label wrapped on spaces (a word is never split)
 *   sizeOf(data, { size })          -> { w, h } the drawing needs
 *   placesOf(data, box, { size })   -> { nodes: { id: { x, y, w, h, cx, cy } } }   throws RangeError when it cannot fit
 *   objectsOf(data, box, { size })  -> objects of a mu-fig/1 description
 *
 * A direction is a glyph (↑ ↓ ±), never colour alone; a sign is written on its arrow (+ or −).
 */
import { connectorAs, phraseWidth, phraseLines } from '../_core/connect.js';
import { placePicture } from '../_core/node.js';
import { splitOf, foldRoute, runsOf } from './fold.js';
import { assignLanes, edgeOrder } from './lanes.js';

export const ID = 'causal-chain';
// Spacing grows with the type size, so a stamp drawn at a small size keeps the same proportions.
const padOf = (size) => round(size * 0.62);
const HEAD_ROOM = 1.1;                          // a head's length and a hair, in sign sizes (connect.js draws it 0.85)
const WRAP = 10;                               // a phrase wraps to lines of at most 10 characters (flat)
const wrapOf = (data) => (data?.fold === true ? Infinity : WRAP);   // folded, the gaps have room: one line reads best
/**
 * The gap after each column: room for an arrow and its sign, and as wide as the pills of the links that cross it
 * (a fork's trunk, by a column of several boxes, takes 12 more). Measured over every link the lesson has
 * (layoutLinks, shown or not), so no column moves from node to node.
 */
function gapsOf(cols, data, size) {
  const colOf = new Map(cols.flatMap((c, i) => c.boxes.map((b) => [b.v.id, i])));
  const links = data.layoutLinks ?? data.links ?? [];
  return cols.slice(0, -1).map((c, i) => {
    const fork = c.boxes.length > 1 || cols[i + 1].boxes.length > 1 ? 12 : 0;
    const pills = links.filter((l) => colOf.get(l.from) === i && colOf.get(l.to) === i + 1).map((l) => phraseWidth(l.phrase, size, wrapOf(data)));
    const widest = Math.max(0, ...pills);
    // The head's room: a pill stands on the shaft before the head (linkObjects), never over it.
    return round(Math.max(size * 4, widest ? widest + size * 0.6 + fork + size * (data.signScale ?? 1) * HEAD_ROOM : 0));
  });
}
const sum = (xs) => xs.reduce((a, b) => a + b, 0);
const gapY = (size) => round(size * 1.7);      // between two boxes of one column, and two bands: room for a direction glyph
// Narrow columns across: the drawing is then narrower, and the room draws its words larger.
const MAX_CHARS = Object.freeze({ across: 11, down: 16 });
const GLYPH = Object.freeze({ up: '↑', down: '↓', mixed: '±' });
const round = (n) => Math.round(n * 100) / 100 + 0;
const isNum = (v) => typeof v === 'number' && Number.isFinite(v);
const textW = (s, size) => String(s).length * size * 0.56;

export function linesOf(label, maxChars = 14) {
  const out = [];
  for (const word of String(label).split(/\s+/u).filter(Boolean)) {
    const last = out.at(-1);
    if (last !== undefined && `${last} ${word}`.length <= maxChars) out[out.length - 1] = `${last} ${word}`;
    else out.push(word);
  }
  return out.length ? out : [''];
}

const lineH = (size) => round(size * 1.25);
// A picture slot (data.picSlot) stands above the words in every box, drawn or not, so a picture never moves a box.
const picW = (size) => round(size * 4.4);
const picH = (size) => round(size * 2.6);
const picRoom = (size) => round(picH(size) + 0.4 * padOf(size));
/** `minW` (data.minBoxW): a sheet a short chain must fill draws its boxes at least this wide. */
function boxOf(v, size, orient, minW = 0, slot = false) {
  const lines = linesOf(v.label, MAX_CHARS[orient] ?? 14);
  // A picture never widens a box (the chain's width is what the stage fits): it is scaled into the words' width.
  const w = round(Math.max(...lines.map((l) => textW(l, size))) + 2 * padOf(size));
  return { w: Math.max(w, Number.isFinite(minW) ? minW : 0), h: round(lines.length * lineH(size) + 1.5 * padOf(size) + (slot ? picRoom(size) : 0)), lines };
}

function layersOf(data) {
  const out = new Map();
  for (const v of data.vars ?? []) { if (!out.has(v.layer)) out.set(v.layer, []); out.get(v.layer).push(v); }
  return [...out.keys()].sort((a, b) => a - b).map((k) => out.get(k).sort((a, b) => a.slot - b.slot));
}

/** Rows of one band in the down orientation: its variables, perRow to a row. */
const rowsOf = (vars, per) => Array.from({ length: Math.ceil(vars.length / per) }, (_, i) => vars.slice(i * per, (i + 1) * per));

function across(data, size) {
  const cols = layersOf(data).map((vars) => {
    const boxes = vars.map((v) => ({ v, ...boxOf(v, size, 'across', 0, data.picSlot === true) }));
    return { boxes, w: Math.max(...boxes.map((b) => b.w)), h: boxes.reduce((a, b) => a + b.h, 0) + (boxes.length - 1) * gapY(size) };
  });
  const gaps = gapsOf(cols, data, size);
  const flatLanes = acrossLanes(cols, data, size, null);
  const flat = { cols, gaps, lanes: flatLanes, w: round(cols.reduce((a, c) => a + c.w, 0) + sum(gaps)), h: round(gapY(size) + flatLanes.above + Math.max(...cols.map((c) => c.h)) + flatLanes.below) };
  if (data.fold !== true) return flat;
  // A narrow stage: two bands, each read left to right (fold.js); the run between them carries the crossing phrases.
  const colOf = new Map(cols.flatMap((c, i) => c.boxes.map((b) => [b.v.id, i])));
  // layoutLinks: every link the lesson has (shown or not), so the split, and every box, stays put from node to node.
  const split = splitOf(cols, data.layoutLinks ?? data.links ?? [], colOf, gaps);
  if (!split) return flat;
  const H1 = Math.max(...cols.slice(0, split.k).map((c) => c.h)); const H2 = Math.max(...cols.slice(split.k).map((c) => c.h));
  // Each link that crosses between the bands runs at its own height there, a pill's height apart (fold.js).
  const crossing = crossingOf(data, colOf, split);
  const runPitch = crossing.length ? round(Math.max(...crossing.map((l) => pillH(l.phrase, data, size))) + size * 0.6) : 0;
  const bandGap = round(Math.max(size * 4, 54, crossing.length * runPitch + 2 * runEdge(size)));
  // Folded, the first band's lanes run above it and the second's below it: the gap between them is the crossing run's.
  const lanes = acrossLanes(cols, data, size, split);
  const h = round(gapY(size) + lanes.above + H1 + bandGap + H2 + lanes.below);
  // aspect (the stage's w/h): the folded bands spread their gaps to the stage's shape, so no empty band stands
  // beside them; spreading never shrinks the drawing (its height still sets the scale).
  const extra = Number.isFinite(data.aspect) && data.aspect * h > split.w ? data.aspect * h - split.w : 0;
  const per = extra / Math.max(1, split.k - 1, cols.length - split.k - 1);
  const wide = extra ? gaps.map((g) => round(g + per)) : gaps;
  const bandOf = (from, to) => sum(cols.slice(from, to).map((c) => c.w)) + sum(wide.slice(from, to - 1));
  const w = extra ? round(Math.max(bandOf(0, split.k) + split.tail, bandOf(split.k, cols.length))) : split.w;
  return { cols, gaps: wide, split, H1, H2, bandGap, lanes, runPitch, w, h };
}

/** The links of the lesson that cross from the first band to the second (every one: shown or not). */
const crossingOf = (data, colOf, split) => (data.layoutLinks ?? data.links ?? []).filter((l) => colOf.has(l.from) && colOf.has(l.to) && colOf.get(l.from) < split.k && colOf.get(l.to) >= split.k);
const runEdge = (size) => round(size * 0.6);   // between a band's boxes and the nearest run

/** A sign's pill as connect.js draws it: as tall as its symbol, or as its phrase's lines. */
function pillH(phrase, data, size) {
  const ss = round(size * (Number.isFinite(data.signScale) ? data.signScale : 1));
  const sym = Math.max(14, ss * 1.1); const ps = Math.max(13, ss * 0.92);
  const lines = phrase ? phraseLines(phrase, wrapOf(data)).length : 0;
  return Math.max(sym * 1.25, lines * ps * 1.2 + ps * 0.35);
}

/**
 * Across, a link that skips a column runs on a lane above the chain (from and to the top box of its columns) or
 * below it (the bottom box), never straight through the columns between (lanes.js). Each lane is as tall as the
 * tallest pill it may carry, with room around it, so a pill on one lane stands clear of the next. Measured over
 * every link of the lesson (layoutLinks), so no box moves from node to node. Folded, only within a band.
 */
function acrossLanes(cols, data, size, split) {
  const colOf = new Map(cols.flatMap((c, i) => c.boxes.map((b) => [b.v.id, i])));
  const first = new Set(cols.map((c) => c.boxes[0].v.id)); const last = new Set(cols.map((c) => c.boxes.at(-1).v.id));
  const bandOf = (i) => (split && i >= split.k ? 1 : 0);
  const links = data.layoutLinks ?? data.links ?? [];
  const spans = [];
  for (const l of links) {
    if (!colOf.has(l.from) || !colOf.has(l.to)) continue;
    const s = colOf.get(l.from); const e = colOf.get(l.to);
    if (e <= s + 1 || bandOf(s) !== bandOf(e)) continue;
    const sides = [];
    if (first.has(l.from) && first.has(l.to) && bandOf(s) === 0) sides.push('above');
    if (last.has(l.from) && last.has(l.to) && (!split || bandOf(s) === 1)) sides.push('below');
    spans.push({ id: l.id, s, e, sides, from: l.from, to: l.to, phrase: l.phrase });
  }
  const assign = assignLanes(spans, ['above', 'below']);
  const laned = spans.filter((sp) => assign.has(sp.id)).map((sp) => ({ id: sp.id, from: sp.from, to: sp.to, ...assign.get(sp.id) }));
  const count = (side) => Math.max(0, ...laned.filter((l) => l.side === side).map((l) => l.lane + 1));
  const pitch = laned.length ? round(Math.max(...spans.filter((sp) => assign.has(sp.id)).map((sp) => pillH(sp.phrase, data, size))) + size * 0.6) : 0;
  return { links: laned, pitch, above: round(count('above') * pitch), below: count('below') ? round(count('below') * pitch + size * 0.4) : 0 };
}

/** Where each laned link leaves and enters its boxes along their top or bottom edge, and the height of its lane. */
function acrossLaneRoutes(nodes, lanes, size, top, bottom) {
  const out = {};
  for (const l of lanes.links) out[l.id] = { side: l.side, y: round(l.side === 'above' ? top - gapY(size) - lanes.pitch * (l.lane + 0.5) : bottom + size * 0.4 + lanes.pitch * (l.lane + 0.5)) };
  for (const [id, n] of Object.entries(nodes)) for (const side of ['above', 'below']) {
    const entries = lanes.links.filter((l) => l.to === id && l.side === side); const exits = lanes.links.filter((l) => l.from === id && l.side === side);
    const ids = edgeOrder(entries, exits);
    // Above, the box's right corner keeps room for its direction glyph.
    const left = n.x + HALF + 3; const right = n.x + n.w - HALF - 3 - (side === 'above' ? size * 1.2 : 0);
    ids.forEach((lid, i) => { out[lid][entries.some((q) => q.id === lid) ? 'pb' : 'pa'] = round(left + ((right - left) * (i + 1)) / (ids.length + 1)); });
  }
  return out;
}

const ROW_GAP = 22;          // down: between two boxes of one row, room for a direction glyph

function down(data, size) {
  const per = Math.max(1, data.perRow ?? 2);
  const bands = layersOf(data).map((vars) => rowsOf(vars.map((v) => ({ v, ...boxOf(v, size, 'down', vars.length === 1 ? data.minBoxW : (data.minBoxW ?? 0) / 2 - ROW_GAP / 2, data.picSlot === true) })), per).map((boxes) => ({
    boxes, w: boxes.reduce((a, b) => a + b.w, 0) + (boxes.length - 1) * ROW_GAP, h: Math.max(...boxes.map((b) => b.h)),
  })));
  const rows = bands.flat();
  const rowOf = new Map(rows.flatMap((r, i) => r.boxes.map((b) => [b.v.id, i])));
  // An arrow that skips a row runs on a lane in the gutter beside the rows (lanes.js): from the leftmost box of
  // its rows on the left, the rightmost on the right. A lone box may take either; right first (its glyph is left).
  const leftmost = new Set(rows.map((r) => r.boxes[0].v.id)); const rightmost = new Set(rows.map((r) => r.boxes.at(-1).v.id));
  const spans = (data.links ?? []).filter((l) => rowOf.has(l.from) && rowOf.has(l.to) && rowOf.get(l.to) > rowOf.get(l.from) + 1)
    .map((l) => ({ id: l.id, from: l.from, to: l.to, s: rowOf.get(l.from), e: rowOf.get(l.to), sides: [...(rightmost.has(l.from) && rightmost.has(l.to) ? ['right'] : []), ...(leftmost.has(l.from) && leftmost.has(l.to) ? ['left'] : [])] }));
  const assign = assignLanes(spans, ['right', 'left']);
  const glyphs = (data.vars ?? []).some((v) => Object.hasOwn(GLYPH, v.dir) && !v.pencil);
  const D = downLane(size, data);
  const rowsW = Math.max(...rows.map((r) => r.w));
  // A lane runs just clear of the rows it passes: on the left, clear of a glyph beside the leftmost box of a row
  // between its ends (a narrower row leaves that room inside the sheet). Each next lane out is a sign's width on.
  const inset = (i) => (rowsW - rows[i].w) / 2;
  const need = (sp) => Math.max(D.edge, ...(sp.side === 'left' ? rows.map((_, i) => i).filter((i) => i > sp.s && i < sp.e).map((i) => D.glyph - inset(i)) : []));
  const placed = spans.filter((sp) => assign.has(sp.id)).map((sp) => ({ ...sp, ...assign.get(sp.id) }));
  const off = {};
  for (const side of ['left', 'right']) {
    let prev = -Infinity;
    for (let k = 0; placed.some((l) => l.side === side && l.lane >= k); k += 1) {
      const at = Math.max(prev + D.pitch, ...placed.filter((l) => l.side === side && l.lane === k).map(need));
      for (const l of placed.filter((q) => q.side === side && q.lane === k)) off[l.id] = round(at);
      prev = at;
    }
  }
  const laned = placed.map((l) => ({ ...l, off: off[l.id] }));
  const outmost = (side) => Math.max(-Infinity, ...laned.filter((l) => l.side === side).map((l) => l.off));
  // A side's room: its lanes, or a glyph's room (left of a box). Without lanes the sheet stays even on both sides.
  const room = (side) => (Number.isFinite(outmost(side)) ? round(Math.max(outmost(side) + D.half + 2, glyphs && side === 'left' ? glyphRoom(size) : 0)) : glyphs && (side === 'left' || !laned.length) ? glyphRoom(size) : 0);
  const sides = { left: room('left'), right: room('right') };
  // Each gap is tall enough for the runs out of the row above and into the row below, one level each.
  const atEdge = (ids, key) => Math.max(0, ...ids.flatMap((id) => ['left', 'right'].map((s) => laned.filter((l) => l[key] === id && l.side === s).length)));
  // A link from one row to the next writes its sign in the gap between them: where runs leave the row above or come
  // into the row below, the gap also keeps a sign's whole height clear of them (signInGap places it there).
  const adjacent = (i) => (data.links ?? []).some((l) => rowOf.get(l.from) === i && rowOf.get(l.to) === i + 1);
  const S = signBox(size, data);
  const gaps = rows.slice(0, -1).map((r, i) => {
    const out = atEdge(r.boxes.map((b) => b.v.id), 'from'); const into = atEdge(rows[i + 1].boxes.map((b) => b.v.id), 'to');
    const runs = D.g0 + D.g1 + D.step * (Math.max(0, out - 1) + Math.max(0, into - 1) + (out && into ? 1 : 0));
    const sign = adjacent(i) && (out || into) ? (out ? D.g0 + D.step * (out - 1) + HALF + 1 : 2) + S.up + S.down + (into ? D.g1 + D.step * (into - 1) + HALF + 1 : S.head) : 0;
    return round(Math.max(downGap(size), runs, sign));
  });
  return { bands, lanes: laned, gaps, rowsW, sides, w: round(rowsW + sides.left + sides.right), h: round(downGap(size) + rows.reduce((a, r) => a + r.h, 0) + sum(gaps)) };
}
/**
 * A sign's height around the point it stands on, as the browser measures its text (the font's whole line box, from
 * about one size above the baseline to 0.3 below it; connect.js puts the baseline 0.34 of the size under the point),
 * plus a hair: { up, down, half: half its width with the pill around it, head: the arrow's head and a hair }.
 */
function signBox(size, data) {
  const sym = Math.max(14, size * (Number.isFinite(data.signScale) ? data.signScale : 1) * 1.1);
  const ss = size * (Number.isFinite(data.signScale) ? data.signScale : 1);
  return { up: round(sym * 0.66 + 1), down: round(sym * 0.64 + 1), half: round(sym * 0.7 + 2), head: round(ss * HEAD_ROOM + 1) };
}
// Down, a direction glyph stands left of its box: the sheet keeps room for it even with no gutter.
const glyphRoom = (size) => round(size * 1.3);
const downGap = (size) => round(size * 2.8);    // between two rows down: a sign between them clears both boxes
/**
 * Down, the gutter's lanes: the first clears the box's edge (and, on the left, a direction glyph beside it); each
 * next one a sign's width further out. A lane's sign stands where the lane passes a gap, not a row (signAtLane).
 * A run leaves its box's bottom edge g0 below it and comes in g1 above its effect (room for the head), `step` between two runs at one edge; d0 and dp place the edge's ports off the box's centre, where
 * the arrows between neighbouring rows run.
 */
function downLane(size, data) {
  const sym = Math.max(14, size * (Number.isFinite(data.signScale) ? data.signScale : 1) * 1.1);
  return { edge: round(size * 0.6), glyph: round(size * 1.35), pitch: round(Math.max(size * 1.9, sym * 1.35 + 4)), half: round(sym * 0.7), g0: round(size * 0.55), g1: round(size * 0.95), step: round(size * 0.75), d0: round(size * 1.3), dp: round(size * 1.1) };
}

/** Down, each laned link's ports, run heights and lane: inner lanes nearer the box's centre and farther from it. */
function downLaneRoutes(nodes, lanes, size, data, left, rowsW) {
  const D = downLane(size, data); const out = {};
  for (const l of lanes) {
    const dir = l.side === 'right' ? 1 : -1;
    out[l.id] = { side: l.side, gx: round(dir > 0 ? left + rowsW + l.off : left - l.off) };
  }
  for (const [id, n] of Object.entries(nodes)) for (const side of ['left', 'right']) {
    const dir = side === 'right' ? 1 : -1;
    const clamp = (x) => Math.min(n.x + n.w - HALF - 3, Math.max(n.x + HALF + 3, x));
    for (const [key, port, level] of [['from', 'pa', 'yA'], ['to', 'pb', 'yB']]) {
      const at = lanes.filter((l) => l[key] === id && l.side === side).sort((a, b) => a.lane - b.lane || (a.id < b.id ? -1 : 1));
      at.forEach((l, i) => {
        const rank = at.length - 1 - i;     // the outermost lane runs nearest the box
        out[l.id][port] = round(clamp(n.cx + dir * (D.d0 + i * D.dp)));
        out[l.id][level] = round(key === 'from' ? n.y + n.h + D.g0 + rank * D.step : n.y - D.g1 - rank * D.step);
      });
    }
  }
  return out;
}

export function sizeOf(data, { size = 13 } = {}) {
  const s = data.orient === 'down' ? down(data, size) : across(data, size);
  return { w: s.w, h: s.h };
}

const fits = (n, box) => n.x >= box.x - 0.01 && n.y >= box.y - 0.01 && n.x + n.w <= box.x + box.w + 0.01 && n.y + n.h <= box.y + box.h + 0.01;

export function placesOf(data, box, { size = 13 } = {}) {
  if (!(isNum(box?.x) && isNum(box?.y) && box.w > 0 && box.h > 0)) throw new RangeError(`${ID}: the box is { x, y, w, h } above zero`);
  const need = sizeOf(data, { size });
  if (need.w > box.w + 0.01 || need.h > box.h + 0.01) throw new RangeError(`${ID}: the chain needs ${need.w} by ${need.h}; the box is ${box.w} by ${box.h}`);
  const nodes = {};
  const put = (b, x, y, row = 0, more = {}) => { nodes[b.v.id] = { id: b.v.id, x: round(x), y: round(y), w: b.w, h: b.h, cx: round(x + b.w / 2), cy: round(y + b.h / 2), lines: b.lines, row, ...more }; };
  if (data.orient === 'down') {
    const { bands, lanes, gaps, rowsW, sides } = down(data, size);
    const left = box.x + (box.w - need.w) / 2 + sides.left;     // the rows' left edge
    let y = box.y + downGap(size) + (box.h - need.h) / 2;
    let r = 0;
    for (const band of bands) for (const row of band) {
      let x = left + (rowsW - row.w) / 2;
      for (const b of row.boxes) { put(b, x, y + (row.h - b.h) / 2, r); x += b.w + ROW_GAP; }
      y += row.h + (gaps[r] ?? 0); r += 1;
    }
    return checked({ nodes, lanes: downLaneRoutes(nodes, lanes, size, data, left, rowsW), orient: 'down' }, box);
  } else {
    const { cols, gaps, split, H1, H2, bandGap, lanes, runPitch } = across(data, size);
    if (split) {
      const left = box.x + (box.w - need.w) / 2; const top = box.y + gapY(size) + lanes.above + (box.h - need.h) / 2;
      const tops = [top, top + H1 + bandGap]; const tallOf = (band) => (band ? H2 : H1);
      let x = left;
      cols.forEach((c, i) => {
        const band = i < split.k ? 0 : 1;
        if (i === split.k) x = left;
        let y = tops[band] + (tallOf(band) - c.h) / 2;
        c.boxes.forEach((b, j) => { put({ ...b, w: c.w }, x, y, 0, { band, col: i, colRight: round(x + c.w), gapRight: gaps[i] ?? 0, gapLeft: gaps[i - 1] ?? 0, first: j === 0, last: j === c.boxes.length - 1 }); y += b.h + gapY(size); });
        x += c.w + (gaps[i] ?? 0);
      });
      const colOf = new Map(cols.flatMap((c, i) => c.boxes.map((b) => [b.v.id, i])));
      const runs = runsOf(nodes, crossingOf(data, colOf, split), round(top + H1 + runEdge(size)), runPitch);
      return checked({ nodes, fold: { yRun: round(top + H1 + bandGap / 2), runs }, lanes: acrossLaneRoutes(nodes, lanes, size, tops[0], tops[1] + H2) }, box);
    }
    let x = box.x + (box.w - need.w) / 2;
    const top = box.y + gapY(size) + lanes.above + (box.h - need.h) / 2; const tall = Math.max(...cols.map((c) => c.h));
    cols.forEach((c, i) => {
      let y = top + (tall - c.h) / 2;
      for (const b of c.boxes) { put({ ...b, w: c.w }, x, y, 0, { band: 0, col: i }); y += b.h + gapY(size); }
      x += c.w + (gaps[i] ?? 0);
    });
    return checked({ nodes, lanes: acrossLaneRoutes(nodes, lanes, size, top, top + tall) }, box);
  }
}

function checked(p, box) {
  for (const n of Object.values(p.nodes)) if (!fits(n, box)) throw new RangeError(`${ID}: a box falls outside the sheet`);
  return p;
}

/** Where each variable stands in a box: the same answer as placesOf, under the name every figure type exports. */
export const scaleOf = (data, box, opts) => placesOf(data, box, opts);

const rect = (n) => `M${n.x} ${n.y}L${round(n.x + n.w)} ${n.y}L${round(n.x + n.w)} ${round(n.y + n.h)}L${n.x} ${round(n.y + n.h)}Z`;
const LOOK = Object.freeze({ plain: { ink: 'ink-2', fill: 'paper-lit' }, focus: { ink: 'accent', fill: 'accent-wash' }, pencil: { ink: 'ink-3', fill: 'paper' } });
const DIR_INK = Object.freeze({ up: 'c-ink', down: 'b-ink', mixed: 'ink-2' });

function varObjects(v, n, size, shapes = false, orient = 'across', slot = false) {
  // A variable not yet named keeps its place in the layout (so nothing moves) but draws nothing: no "?" slot.
  if (v.pencil && !v.asked) return [];
  const look = v.pencil ? LOOK.pencil : v.focus ? LOOK.focus : LOOK.plain;
  const opacity = v.pencil ? 0.6 : v.dim ? 0.4 : 1;
  const out = [{ id: v.id, kind: 'path', d: rect(n), ink: look.ink, fill: look.fill, width: v.focus && !v.pencil ? 2.4 : 1.3, opacity }];
  // The picture: an instrument bound to a model value, made by the pattern (never chosen here); its slot is kept even when empty.
  if (slot && v.picture && !v.pencil) {
    const pw = Math.min(picW(size), n.w - padOf(size));
    out.push(...placePicture(v.id, v.picture, { x: round(n.cx - pw / 2), y: round(n.y + 0.6 * padOf(size)), w: round(pw), h: picH(size) }).map((o) => (opacity < 1 ? { ...o, opacity } : o)));
  }
  const lines = v.pencil ? ['?'] : n.lines;
  const ink = v.pencil ? 'ink-3' : v.focus ? 'accent-ink' : 'ink';
  const textCy = slot ? n.cy + picRoom(size) / 2 : n.cy;
  const first = textCy - ((lines.length - 1) * lineH(size)) / 2 + size * 0.35;
  lines.forEach((text, i) => out.push({ id: i ? `${v.id}.label${i + 1}` : `${v.id}.label`, kind: 'text', x: n.cx, y: round(first + i * lineH(size)), text, anchor: 'middle', size, weight: v.focus && !v.pencil ? 700 : 400, ink, opacity, role: 'label' }));
  if (!v.pencil && Object.hasOwn(GLYPH, v.dir)) {
    // Across, the glyph stands over the box's right corner; down, where arrows come in from above, left of the box.
    const at = orient === 'down' ? { x: round(n.x - 3), y: round(n.cy + size * 0.42), anchor: 'end', sx: round(n.x - size * 0.75), sy: n.cy } : { x: round(n.x + n.w), y: round(n.y - 5), anchor: 'end', sx: round(n.x + n.w - size * 0.6), sy: round(n.y - size * 0.7) };
    out.push(shapes
      ? { id: `${v.id}.dir`, kind: 'path', d: arrowShape(v.dir, at.sx, at.sy, size * 0.55), ink: DIR_INK[v.dir], fill: DIR_INK[v.dir], width: 1 }
      : { id: `${v.id}.dir`, kind: 'text', x: at.x, y: at.y, text: GLYPH[v.dir], anchor: at.anchor, size: round(size * 1.15), weight: 700, ink: DIR_INK[v.dir], role: 'label' });
  }
  return out;
}

/** A direction as a shape (for a picture drawn without words): a triangle up or down, a diamond for both ways. */
function arrowShape(dir, cx, cy, r) {
  const p = (x, y) => `${round(x)} ${round(y)}`;
  if (dir === 'up') return `M${p(cx - r, cy + r)}L${p(cx + r, cy + r)}L${p(cx, cy - r)}Z`;
  if (dir === 'down') return `M${p(cx - r, cy - r)}L${p(cx + r, cy - r)}L${p(cx, cy + r)}Z`;
  return `M${p(cx, cy - r)}L${p(cx + r, cy)}L${p(cx, cy + r)}L${p(cx - r, cy)}Z`;
}

/** Where an arrow leaves and enters: right side to left side across, bottom to top down. */
function ends(a, b, orient) {
  if (orient === 'down') return [a.cx, round(a.y + a.h), b.cx, b.y];
  return [round(a.x + a.w), a.cy, b.x, b.cy];
}

/** `signSize`: how large a sign is written (data.signScale × size; a sheet the room enlarges keeps it at size). */
/**
 * A laned link (lanes.js). Across: out of its cause's top (or bottom) edge, along its lane above (below) the
 * chain, down (up) into its effect; its pill stands on the lane. Down: out of its cause's bottom edge, a short run
 * to its lane in the gutter, along it, and in above its effect; its sign stands in the gutter. { points, mid: the
 * segment its sign stands on }
 */
function laneRoute(a, b, r, orient) {
  if (orient === 'down') return { points: [[r.pa, round(a.y + a.h + 1)], [r.pa, r.yA], [r.gx, r.yA], [r.gx, r.yB], [r.pb, r.yB], [r.pb, b.y]], mid: 2 };
  const up = r.side === 'above';
  return { points: [[r.pa, round(up ? a.y - 1 : a.y + a.h + 1)], [r.pa, r.y], [r.pb, r.y], [r.pb, up ? b.y : round(b.y + b.h)]], mid: 1 };
}
const laneOf = (l, a, b, p) => {
  const r = p.lanes?.[l.id];
  return r && Number.isFinite(r.pa) && Number.isFinite(r.pb) && (r.y !== undefined || r.gx !== undefined) && (a.band === undefined || a.band === b.band) ? r : null;
};

/**
 * A link is an Influence connector (js/figure/_core/connect.js): a taper from cause to effect, its sign as the head
 * (open +, bar −) and the mid symbol. Evidence without a stated mechanism is a hollow taper; a cut link is hollow,
 * dashed and marked ×; a link the shown run passed along keeps its trail (`ran`). The body keeps the link's id.
 */
/** The taper is 8 wide at its source: its first point steps off the cause's edge so the outline never enters the box. */
const HALF = 4;
/**
 * Across, a link to the next column at another height is a fork: out of its cause, along a short trunk, and level
 * into its effect, so a fan's phrases stand on level branches that never cross (the trunk stands by the cause; by
 * the effect instead when several causes meet there and this cause has one effect). { points, pill: segment index }
 */
const TRUNK = 8;
function forkOf(a, b, fan) {
  const meet = (fan.in?.[b.id] ?? 0) > 1 && (fan.out?.[a.id] ?? 0) <= 1;
  const tx = meet ? round(b.x - TRUNK) : round(a.x + a.w + TRUNK);
  return { points: [[round(a.x + a.w + 1), a.cy], [tx, a.cy], [tx, b.cy], [b.x, b.cy]], pill: meet ? 0 : 2 };
}
const isFork = (a, b, p, orient) => orient === 'across' && a.band === b.band && Number.isFinite(a.col) && b.col === a.col + 1 && Math.abs(a.cy - b.cy) > 1;
/** The fraction of a polyline's length at the middle of segment i. */
function atSegment(points, i) {
  const seg = points.slice(1).map((q, j) => Math.hypot(q[0] - points[j][0], q[1] - points[j][1]));
  const total = seg.reduce((t, x) => t + x, 0) || 1;
  return round((seg.slice(0, i).reduce((t, x) => t + x, 0) + seg[i] / 2) / total);
}

/**
 * Down, where a lane's sign stands: on the lane (the third segment), in the longest stretch that passes no row of
 * boxes, so the sign never stands beside a box's glyph; the middle of the lane when no stretch is tall enough.
 */
function signAtLane(points, p, signSize) {
  const y0 = points[2][1]; const y1 = points[3][1];
  const tall = Math.max(14, signSize * 1.1) * 1.25 + 4;
  const x = points[2][0];
  // Blocked: every row of boxes, and every other lane's run that passes this lane.
  const runs = Object.values(p.lanes ?? {}).flatMap((r) => [[r.pa, r.gx, r.yA], [r.gx, r.pb, r.yB]]).filter(([u, w, y]) => Math.min(u, w) - HALF < x && Math.max(u, w) + HALF > x && Math.abs(y - y0) > 0.5 && Math.abs(y - y1) > 0.5);
  const rows = [...Object.values(p.nodes).map((n) => [n.y - 2, n.y + n.h + 2]), ...runs.map(([, , y]) => [y - HALF - 1, y + HALF + 1])].filter(([t, u]) => u > y0 && t < y1).sort((a, b) => a[0] - b[0]);
  const free = []; let from = y0 + 3;
  for (const [t, u] of rows) { if (t > from) free.push([from, t]); from = Math.max(from, u); }
  if (y1 - 3 > from) free.push([from, y1 - 3]);
  const best = free.sort((a, b) => (b[1] - b[0]) - (a[1] - a[0]) || a[0] - b[0])[0];
  const y = best && best[1] - best[0] >= tall ? (best[0] + best[1]) / 2 : (y0 + y1) / 2;
  const seg = points.slice(1).map((q, j) => Math.hypot(q[0] - points[j][0], q[1] - points[j][1]));
  const total = seg.reduce((t, s) => t + s, 0) || 1;
  return round((seg[0] + seg[1] + Math.abs(y - y0)) / total);
}

/**
 * Down, where the sign of a link from one row to the next stands: at its middle, unless a lane's run (out of the row
 * above or into the row below) passes there; then at the nearest height where the sign's whole box clears every run
 * that passes its side of the gap, the box above and the head of its own arrow. The middle when no height is free. Returns the fraction along.
 */
function signInGap(points, a, b, p, size, data) {
  const [[x0, y0], [x1, y1]] = [points[0], points.at(-1)];
  if (!(y1 - y0 > 1)) return 0.5;
  const S = signBox(size, data);
  const xAt = (y) => x0 + ((x1 - x0) * (y - y0)) / (y1 - y0);
  const lo = Math.min(x0, x1) - S.half; const hi = Math.max(x0, x1) + S.half;
  const runs = Object.values(p.lanes ?? {}).flatMap((r) => [[r.pa, r.gx, r.yA], [r.gx, r.pb, r.yB]])
    .filter(([u, w, y]) => Number.isFinite(y) && y > a.y + a.h && y < b.y && Math.min(u, w) < hi && Math.max(u, w) > lo);
  const foot = b.y - (S.head * (y1 - y0)) / Math.hypot(x1 - x0, y1 - y0);
  const clear = (y) => y - S.up >= a.y + a.h + 1 && y + S.down <= foot && runs.every(([u, w, ry]) => {
    const x = xAt(y);
    return Math.min(u, w) > x + S.half || Math.max(u, w) < x - S.half || ry + HALF + 1 <= y - S.up || ry - HALF - 1 >= y + S.down;
  });
  const mid = (y0 + y1) / 2;
  if (clear(mid)) return 0.5;
  // The nearest clear height, searched a unit at a time out from the middle.
  for (let d = 1; d <= y1 - y0; d += 1) for (const y of [mid - d, mid + d]) if (y > y0 && y < y1 && clear(y)) return round((y - y0) / (y1 - y0));
  return 0.5;
}

function routeOf(l, a, b, p, orient, fan = {}) {
  if (p.fold && a.band === 0 && b.band === 1) return foldRoute(a, b, p, l.id).points;
  const lane = laneOf(l, a, b, p);
  if (lane) return laneRoute(a, b, lane, orient).points;
  if (isFork(a, b, p, orient)) return forkOf(a, b, fan).points;
  const [x0, y0, x1, y1] = ends(a, b, orient); const len = Math.hypot(x1 - x0, y1 - y0) || 1;
  // Out through the bottom (down) or the right side (across): the step clears the half-width the slant tilts back.
  const out = orient === 'down' ? (y1 - y0) / len : (x1 - x0) / len; const side = orient === 'down' ? (x1 - x0) / len : (y1 - y0) / len;
  const k = Math.min(len / 3, (HALF * Math.abs(side)) / Math.max(out, 0.2) + 1);
  return [[round(x0 + ((x1 - x0) * k) / len), round(y0 + ((y1 - y0) * k) / len)], [x1, y1]];
}

function linkObjects(l, p, orient, signSize, fan = {}) {
  const a = p.nodes[l.from]; const b = p.nodes[l.to];
  if (!a || !b) return [];
  const lane = laneOf(l, a, b, p);
  const points = routeOf(l, a, b, p, orient, fan);
  // A laned link's sign stands on its lane. Across, a fan's links converge at their shared end: the pill stands
  // where they have spread apart again. A pill on the segment that ends in the head stands on the shaft before
  // the head, so it never hides the head.
  const total = points.slice(1).reduce((t, q, j) => t + Math.hypot(q[0] - points[j][0], q[1] - points[j][1]), 0) || 1;
  const offHead = (signSize * HEAD_ROOM) / 2 / total;
  const fork = isFork(a, b, p, orient) ? forkOf(a, b, fan).pill : null;
  const across = fork !== null ? atSegment(points, fork) - (fork === points.length - 2 ? offHead : 0) : 0.5 - (orient === 'across' ? offHead : 0);
  const crossing = Boolean(p.fold) && a.band === 0 && b.band === 1;
  const midAt = crossing ? atSegment(points, foldRoute(a, b, p, l.id).run) : lane ? (orient === 'down' ? signAtLane(points, p, signSize) : atSegment(points, laneRoute(a, b, lane, orient).mid)) : orient === 'down' ? signInGap(points, a, b, p, signSize, { signScale: 1 }) : across;
  const objs = connectorAs({ id: l.id, type: 'causes', sign: l.sign, phrase: l.cut || orient !== 'across' ? undefined : l.phrase, phraseWrap: fan.wrap ?? WRAP, points, size: signSize, ink: l.cut ? 'ink-4' : l.onPath ? 'accent' : undefined, midAt });
  return objs.map((o) => {
    if (o.id === l.id) return l.cut ? { ...o, fill: 'paper', dash: '3 4', width: 1.2 } : l.dashed ? { ...o, fill: 'paper-lit', dash: '5 3', width: 1.3 } : l.onPath ? { ...o, fill: 'accent', width: 2.2 } : o;
    // Declared roles: a sign is a title, so the room draws every sign at one size whatever the frame holds (X17).
    if (o.id === `${l.id}.mid`) return { ...o, text: l.cut ? '×' : o.text, weight: 700, role: 'title', ink: l.cut ? 'ink-3' : l.sign === -1 ? 'b-ink' : 'c-ink' };
    if (o.id === `${l.id}.trail`) return { ...o, shown: l.ran === true && !l.cut };
    return o;
  });
}

/** How many drawn links leave and enter each variable (a fork's trunk stands by its single end). */
function fanOf(links) {
  const fan = { out: {}, in: {} };
  for (const l of links) { fan.out[l.from] = (fan.out[l.from] ?? 0) + 1; fan.in[l.to] = (fan.in[l.to] ?? 0) + 1; }
  return fan;
}

export function objectsOf(data, box, { size = 13 } = {}) {
  const p = placesOf(data, box, { size });
  const orient = data.orient === 'down' ? 'down' : 'across';
  const drawn = new Set(Object.keys(p.nodes));
  const links = (data.links ?? []).filter((l) => drawn.has(l.from) && drawn.has(l.to));
  // Arrows first, so the boxes and their words stand on top of any line that passes near them.
  const signSize = round(size * (Number.isFinite(data.signScale) ? data.signScale : 1));
  const fan = { ...fanOf(links), wrap: wrapOf(data) };
  return [...links.flatMap((l) => linkObjects(l, p, orient, signSize, fan)), ...(data.vars ?? []).flatMap((v) => varObjects(v, p.nodes[v.id], size, data.dirShapes === true, orient, data.picSlot === true))];
}

/** Where each link runs (for its motion): the same points its connector was drawn on. */
export function linkPoints(data, box, { size = 13 } = {}) {
  const p = placesOf(data, box, { size });
  const orient = data.orient === 'down' ? 'down' : 'across';
  const out = {};
  const drawn = new Set(Object.keys(p.nodes));
  const fan = fanOf((data.links ?? []).filter((l) => drawn.has(l.from) && drawn.has(l.to)));
  for (const l of data.links ?? []) {
    const a = p.nodes[l.from]; const b = p.nodes[l.to];
    if (a && b) out[l.id] = routeOf(l, a, b, p, orient, fan);
  }
  return out;
}

/**
 * Figure type feedback-loop: the causal-loop diagram of a textbook. Variables as boxes on a 3 by 3 diagram, signed
 * elbow arrows between them that never cross a box, a loop's mark (the product of its signs and what that means)
 * in the space the loop encloses; and, when there is one, the run a loop holds as a graph under the diagram. Pure.
 *
 *   data = { vars, links, loops, graph?, picSlot? }   picSlot: every box keeps room for a picture above its words
 *     var   = { id, label, col, row, focus?, pencil?, picture? } col, row in 0..2; picture: an instrument's output
 *     link  = { id, from, to, sign: 1|-1, phrase?, onPath?, ran? }   drawn only when both ends are drawn (not pencil);
 *             phrase: what the link does, written after its sign in one pill
 *     loop  = { id, sign: 1|-1, word, vars: [varId], focus? }  its mark stands between its columns, on its middle row
 *     graph = { series: [number], rounds, capacity, threshold, top, words: { x, y, cap, thr, example } }
 *
 *   linesOf(label, maxChars)       -> the label wrapped on spaces (a word is never split)
 *   sizeOf(data, { size })         -> { w, h } the drawing needs
 *   placesOf(data, box, { size })  -> { nodes: { id: { x, y, w, h, cx, cy } }, graph: { x, y, w, h } | null }   RangeError when it cannot fit
 *   routeOf(a, b)                  -> the arrow's points from box a to box b (a link whose reverse is drawn runs in a lane beside it;
 *                                     a link between two boxes side by side too close for its pill goes round its row)
 *   linkPoints(data, box, { size }) -> { linkId: points } as drawn (lanes included), for the run's motion
 *   objectsOf(data, box, { size }) -> objects of a mu-fig/1 description
 *
 * A sign is written on its arrow (+ or −) and a loop's mark carries its own sign: never colour alone.
 */
import { connectorAs } from '../_core/connect.js';
import { placePicture } from '../_core/node.js';

export const ID = 'feedback-loop';
const MAX_CHARS = 11;
const round = (n) => Math.round(n * 100) / 100 + 0;
const isNum = (v) => typeof v === 'number' && Number.isFinite(v);
const textW = (s, size) => String(s).length * size * 0.56;
const padOf = (size) => round(size * 0.62);
// Lines a little apart and words with room either side: a sheet the stage draws below 1:1 (the slider's node on a
// 1024 laptop) still sets its words at the 12 px floor, which must not run two lines together or past the box.
const lineH = (size) => round(size * 1.45);
const gapX = (size) => round(size * 2.6);
const gapY = (size) => round(size * 2.4);
const GRAPH_H = (size) => round(size * 10);
/** The graph needs its plot and the column of level words beside it: the words' widest line, a gap, a plot of 19.5 sizes. */
const GRAPH_MIN_W = (size, graph) => (graph ? round(Math.max(...levelWords(graph).map((s) => textW(s, size))) + size * 20.5) : 0);

export function linesOf(label, maxChars = MAX_CHARS) {
  const out = [];
  for (const word of String(label).split(/\s+/u).filter(Boolean)) {
    const last = out.at(-1);
    if (last !== undefined && `${last} ${word}`.length <= maxChars) out[out.length - 1] = `${last} ${word}`;
    else out.push(word);
  }
  return out.length ? out : [''];
}

// A picture slot (data.picSlot) above the words of every box, drawn or not, so a picture never moves a box.
const picW = (size) => round(size * 4.4);
const picH = (size) => round(size * 2.6);
const picRoom = (size) => round(picH(size) + 0.4 * padOf(size));

/** 'side' (wide: the sheet is short, a graph and a slider go under it) or 'top' (phone: the sheet is narrow). */
const slotOf = (data) => (data.picSlot === 'side' || data.picSlot === 'top' ? data.picSlot : data.picSlot === true ? 'top' : null);
const sideW = (size) => round(picRoom(size) * 1.6);

function boxOf(v, size, slot = null) {
  const lines = linesOf(v.label);
  const textH = lines.length * lineH(size) + 1.5 * padOf(size); const wordsW = Math.max(...lines.map((l) => textW(l, size))) * (slot === 'side' ? 1.15 : 1) + 2 * padOf(size);
  if (slot === 'side') return { w: round(wordsW + sideW(size)), h: round(Math.max(textH, picRoom(size))), lines };
  if (slot === 'top') return { w: round(Math.max(wordsW, picW(size) + 2 * padOf(size))), h: round(textH + picRoom(size)), lines };
  return { w: round(wordsW), h: round(textH), lines };
}

/** Column widths and row heights: each the largest of its boxes (an empty one keeps a small size). */
function gridOf(data, size) {
  const cols = [0, 0, 0]; const rows = [0, 0, 0]; const boxes = {};
  for (const v of data.vars ?? []) {
    const b = boxOf(v, size, slotOf(data));
    boxes[v.id] = b;
    cols[v.col] = Math.max(cols[v.col], b.w); rows[v.row] = Math.max(rows[v.row], b.h);
  }
  const min = round(size * 3);
  return { cols: cols.map((w) => w || min), rows: rows.map((h) => h || min), boxes };
}

/** The graph's height: a title line above, the plot, a tick and axis line below. */
const graphH = (size) => round(size * 2 + GRAPH_H(size) + size * 2.8);

/**
 * The gaps between columns and rows: at least the natural gap, and wide enough that the diagram reaches the
 * minimum size the sheet asks (data.min), so the room never has to blow small words up to fill its stage.
 */
function gapsOf(data, g, size) {
  const cols = g.cols.reduce((a, b) => a + b, 0); const rows = g.rows.reduce((a, b) => a + b, 0);
  const minW = Math.max(data.min?.w ?? 0, GRAPH_MIN_W(size, data.graph));
  return { x: round(Math.max(gapX(size), (minW - cols) / 2)), y: round(Math.max(gapY(size), ((data.min?.h ?? 0) - rows) / 2)) };
}

/** A link's pill as it can be drawn: its phrase on one line, then stacked a word to a line ({ w, h } each). */
function pillsOf(l, size) {
  const wraps = [Infinity, ...(l.phrase ? [Math.max(...String(l.phrase).split(/\s+/u).map((w) => w.length))] : [])];
  const bounds = wraps.map((phraseWrap) => {
    const bg = connectorAs({ id: 'probe', type: 'causes', sign: l.sign, phrase: l.phrase, points: [[0, 0], [1000, 0]], size, midAt: 0.5, phraseWrap }).find((o) => o.id === 'probe.mid.bg');
    return bg ? boundsOf(bg.d) : { x0: 0, x1: 0, y0: 0, y1: 0 };
  });
  return bounds.map((b) => ({ w: b.x1 - b.x0, h: b.y1 - b.y0 }));
}

/** The clear room a pill has between a and b, two boxes side by side in one row: null when another box stands between. */
function roomBetween(a, b, data, g, gap) {
  const left = [0, g.cols[0] + gap.x, g.cols[0] + g.cols[1] + 2 * gap.x];
  const edges = (v) => { const w = g.boxes[v.id].w; const x = left[v.col] + (g.cols[v.col] - w) / 2; return [x, x + w]; };
  const [lo, hi] = a.col < b.col ? [a, b] : [b, a];
  if ((data.vars ?? []).some((v) => v.row === a.row && v.col > lo.col && v.col < hi.col)) return null;
  return edges(hi)[0] - edges(lo)[1];
}

/**
 * The links that go round their row: two boxes side by side in one row whose pill (even stacked) is wider than the room
 * between them. Such a link leaves its cause's top and enters its effect's top through a band over the row (the bottom
 * row's through a band under it), where its pill stands clear of both boxes. Every link of the lesson counts, drawn or
 * not, so a band never comes and goes and nothing moves from node to node.
 */
function aroundOf(data, g, gap, size) {
  const vars = new Map((data.vars ?? []).map((v) => [v.id, v]));
  const ways = {}; const band = { top: 0, mid: 0, bottom: 0 };
  const width = g.cols.reduce((x, y) => x + y, 0) + 2 * gap.x;
  for (const l of data.links ?? []) {
    const a = vars.get(l.from); const b = vars.get(l.to);
    if (!a || !b || a.row !== b.row || a.col === b.col) continue;
    const room = roomBetween(a, b, data, g, gap);
    const pills = pillsOf(l, size);
    if (room === null || Math.min(...pills.map((q) => q.w)) + 2 <= room) continue;
    // In the band the pill is drawn on one line where the drawing is wide enough for it, else stacked.
    const pill = pills.find((q) => q.w + 2 <= width) ?? pills.at(-1);
    const side = a.row === 2 ? 'bottom' : 'top'; const key = a.row === 1 ? 'mid' : side;
    ways[l.id] = side;
    band[key] = Math.max(band[key], round(pill.h + 2 * clearOf(size)));
  }
  return { ways, band };
}
/** How far a pill in a band keeps off the boxes either side of it. */
const clearOf = (size) => round(size * 0.5);

const diagramOf = (data, size) => {
  const g = gridOf(data, size); const gap0 = gapsOf(data, g, size);
  const around = aroundOf(data, g, gap0, size);
  // A middle row's link goes round through the gap over its row: that gap opens to its band.
  const gap = { ...gap0, y: round(Math.max(gap0.y, around.band.mid)) };
  return { g, gap, around, w: round(g.cols.reduce((a, b) => a + b, 0) + 2 * gap.x), h: round(g.rows.reduce((a, b) => a + b, 0) + 2 * gap.y + around.band.top + around.band.bottom) };
};

export function sizeOf(data, { size = 13 } = {}) {
  const { w, h } = diagramOf(data, size);
  if (!data.graph) return { w, h };
  return { w: Math.max(w, GRAPH_MIN_W(size, data.graph)), h: round(h + size * 1.6 + graphH(size)) };
}

export function placesOf(data, box, { size = 13 } = {}) {
  if (!(isNum(box?.x) && isNum(box?.y) && box.w > 0 && box.h > 0)) throw new RangeError(`${ID}: the box is { x, y, w, h } above zero`);
  const need = sizeOf(data, { size });
  if (need.w > box.w + 0.01 || need.h > box.h + 0.01) throw new RangeError(`${ID}: the loop needs ${need.w} by ${need.h}; the box is ${box.w} by ${box.h}`);
  const { g, gap, around, w: dw, h: dh } = diagramOf(data, size);
  const x0 = box.x + (box.w - dw) / 2; const y0 = box.y + around.band.top;
  const colX = [x0, x0 + g.cols[0] + gap.x, x0 + g.cols[0] + g.cols[1] + 2 * gap.x];
  const rowY = [y0, y0 + g.rows[0] + gap.y, y0 + g.rows[0] + g.rows[1] + 2 * gap.y];
  const nodes = {};
  for (const v of data.vars ?? []) {
    const b = g.boxes[v.id];
    const x = colX[v.col] + (g.cols[v.col] - b.w) / 2; const y = rowY[v.row] + (g.rows[v.row] - b.h) / 2;
    nodes[v.id] = { x: round(x), y: round(y), w: b.w, h: b.h, cx: round(x + b.w / 2), cy: round(y + b.h / 2), lines: b.lines, col: v.col, row: v.row };
  }
  const centres = { col: colX.map((x, i) => round(x + g.cols[i] / 2)), row: rowY.map((y, i) => round(y + g.rows[i] / 2)) };
  const graph = data.graph ? { x: box.x, y: round(box.y + dh + size * 1.6), w: box.w, h: graphH(size) } : null;
  // Where a link that goes round its row runs: the middle of its band (over the row, or under the bottom row).
  const lanes = {};
  for (const [id, side] of Object.entries(around.ways)) {
    const l = data.links.find((x) => x.id === id); const row = nodes[l.from].row;
    lanes[id] = round(side === 'bottom' ? rowY[2] + g.rows[2] + around.band.bottom / 2 : row === 0 ? box.y + around.band.top / 2 : rowY[1] - gap.y / 2);
  }
  // The middle of each gap between rows, where a link steps round a box in its elbow's corner.
  const gaps = [round(rowY[1] - gap.y / 2), round(rowY[2] - gap.y / 2)];
  return { nodes, centres, graph, lanes, gaps };
}

export const scaleOf = (data, box, opts) => placesOf(data, box, opts);

/**
 * From box a to box b: straight along a row or a column; between diagonal cells an elbow. A box in the middle
 * column leaves from its side and turns into the other's top or bottom; a box at the side leaves from its top or
 * bottom and turns into the other's side. Where that elbow would run through another box (others), the other elbow.
 */
export function routeOf(a, b, { boxes = [], gaps = [] } = {}) {
  if (a.col === b.col) return a.row < b.row ? [[a.cx, a.y + a.h], [b.cx, b.y]] : [[a.cx, a.y], [b.cx, b.y + b.h]];
  if (a.row === b.row) return a.col < b.col ? [[a.x + a.w, a.cy], [b.x, b.cy]] : [[a.x, a.cy], [b.x + b.w, b.cy]];
  const right = b.cx > a.cx; const down = b.cy > a.cy;
  const sideFirst = [[right ? a.x + a.w : a.x, a.cy], [b.cx, a.cy], [b.cx, down ? b.y : b.y + b.h]];
  const endFirst = [[a.cx, down ? a.y + a.h : a.y], [a.cx, b.cy], [right ? b.x : b.x + b.w, b.cy]];
  // A step through the gap between a's row and the next row towards b: out of a's end, across, into b's end.
  const gy = gaps[down ? a.row : a.row - 1];
  const step = isNum(gy) ? [[a.cx, down ? a.y + a.h : a.y], [a.cx, gy], [b.cx, gy], [b.cx, down ? b.y : b.y + b.h]] : null;
  const ways = [...(a.col === 1 ? [sideFirst] : [endFirst]), ...(step ? [step] : []), a.col === 1 ? endFirst : sideFirst];
  // Where a third box stands in the elbow's corner (a cell of the diagram is not empty), the step through the gap
  // between rows goes round it; failing that, the other elbow.
  const clear = (pts) => !boxes.some((n) => n !== a && n !== b && pts.slice(1).some((q, i) => crosses(pts[i], q, n)));
  return ways.find(clear) ?? ways[0];
}

/** Does the straight leg p to q run through the inside of box n? (Legs are level or upright.) */
function crosses(p, q, n) {
  const x0 = Math.min(p[0], q[0]); const x1 = Math.max(p[0], q[0]); const y0 = Math.min(p[1], q[1]); const y1 = Math.max(p[1], q[1]);
  return x0 < n.x + n.w && x1 > n.x && y0 < n.y + n.h && y1 > n.y;
}

/** Round its row, through the lane at y: up (or down) out of a, along the lane, and down (or up) into b. */
function roundOf(a, b, y) {
  const over = y < a.y;
  return [[a.cx, over ? a.y : a.y + a.h], [a.cx, y], [b.cx, y], [b.cx, over ? b.y : b.y + b.h]];
}

const rect = (n) => `M${n.x} ${n.y}L${round(n.x + n.w)} ${n.y}L${round(n.x + n.w)} ${round(n.y + n.h)}L${n.x} ${round(n.y + n.h)}Z`;
const LOOK = Object.freeze({ plain: { ink: 'ink-2', fill: 'paper-lit' }, focus: { ink: 'accent', fill: 'accent-wash' }, pencil: { ink: 'ink-3', fill: 'paper' }, context: { ink: 'ink-3', fill: 'paper' } });

function varObjects(v, n, size, slot = null) {
  // A box not yet named keeps its cell (so nothing moves) but draws nothing: no orphan "?" box.
  if (v.pencil) return [];
  const textCy = slot === 'top' ? n.cy + picRoom(size) / 2 : n.cy;
  const textCx = slot === 'side' ? round(n.cx + sideW(size) / 2) : n.cx;
  const picBox = slot === 'side'
    ? { x: round(n.x + 0.5 * padOf(size)), y: round(n.cy - picH(size) / 2), w: round(sideW(size) - 0.5 * padOf(size)), h: picH(size) }
    : { x: round(n.cx - picW(size) / 2), y: round(n.y + 0.6 * padOf(size)), w: picW(size), h: picH(size) };
  // A box of the open question not yet reached stands quietly by name: the question's frame, not a slot to fill.
  if (v.context) {
    const first = textCy - ((n.lines.length - 1) * lineH(size)) / 2 + size * 0.35;
    return [{ id: v.id, kind: 'path', d: rect(n), ink: LOOK.context.ink, fill: LOOK.context.fill, width: 1, opacity: 0.7, context: true },
      ...n.lines.map((text, i) => ({ id: i ? `${v.id}.label${i + 1}` : `${v.id}.label`, kind: 'text', x: textCx, y: round(first + i * lineH(size)), text, anchor: 'middle', size, weight: 400, ink: 'ink-2', opacity: 1, context: true }))];
  }
  const look = v.pencil ? LOOK.pencil : v.focus ? LOOK.focus : LOOK.plain;
  const opacity = v.pencil ? 0.6 : 1;
  const out = [{ id: v.id, kind: 'path', d: rect(n), ink: look.ink, fill: look.fill, width: v.focus && !v.pencil ? 2.4 : 1.3, opacity, ...(v.pencil ? { dash: '4 4' } : {}) }];
  // The picture: an instrument bound to a model value, made by the pattern (never chosen here).
  if (slot && v.picture) out.push(...placePicture(v.id, v.picture, picBox));
  const lines = v.pencil ? ['?'] : n.lines;
  const first = textCy - ((lines.length - 1) * lineH(size)) / 2 + size * 0.35;
  lines.forEach((text, i) => out.push({ id: i ? `${v.id}.label${i + 1}` : `${v.id}.label`, kind: 'text', x: textCx, y: round(first + i * lineH(size)), text, anchor: 'middle', size, weight: v.focus && !v.pencil ? 700 : 400, ink: v.pencil ? 'ink-3' : v.focus ? 'accent-ink' : 'ink', opacity }));
  return out;
}

/** Where along the route the sign stands: the middle of its longer leg, as a fraction of the whole length. */
function signAt(pts) {
  let best = 1; let run = 0; let bestStart = 0; let total = 0;
  const len = (i) => Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
  for (let i = 1; i < pts.length; i += 1) { if (len(i) > len(best)) { best = i; bestStart = run; } run += len(i); }
  total = run || 1;
  return (best === 1 ? len(1) / 2 : bestStart + len(best) / 2) / total;
}

/** The taper is 8 wide at its source: the first point steps off the cause's edge so the outline never enters it. */
function cleared(pts) {
  const [[x0, y0], [x1, y1]] = pts; const len = Math.hypot(x1 - x0, y1 - y0) || 1; const k = Math.min(5, len / 3);
  return [[round(x0 + ((x1 - x0) * k) / len), round(y0 + ((y1 - y0) * k) / len)], ...pts.slice(1)];
}

/** How far either side of their shared route a link and its reverse run: a little over half a pill's height. */
const laneOf = (size) => round(Math.max(14, size * 1.1) * 0.8);

/** The route moved k to the left of its direction: each leg along its own normal, a corner along both. */
function shifted(pts, k) {
  const normals = pts.slice(1).map((q, i) => { const dx = q[0] - pts[i][0]; const dy = q[1] - pts[i][1]; const l = Math.hypot(dx, dy) || 1; return [-dy / l, dx / l]; });
  return pts.map(([x, y], i) => {
    const n = [normals[i - 1], normals[i]].filter(Boolean).reduce((s, m) => [s[0] + m[0], s[1] + m[1]], [0, 0]);
    return [x + n[0] * k, y + n[1] * k];
  });
}

/** The lane may not leave the edge a route starts or ends on: at most the box's half side, less a little. */
function laneFor(pts, a, b, size) {
  const edge = (n, p, q) => (Math.abs(p[0] - q[0]) > Math.abs(p[1] - q[1]) ? n.h / 2 : n.w / 2) - 3;
  return Math.max(0, Math.min(laneOf(size), edge(a, pts[0], pts[1]), edge(b, pts.at(-1), pts.at(-2))));
}

/**
 * Every link's points. A link whose reverse is also drawn (a to b and b to a) runs in its own lane beside the shared
 * route, the two on opposite sides, so the two arrows and their pills never lie on each other.
 */
function routesOf(links, nodes, drawn = new Set(links.map((l) => l.id)), lanes = {}, gaps = []) {
  const both = new Map(links.filter((l) => drawn.has(l.id)).map((l) => [`${l.from}>${l.to}`, l]));
  const boxes = Object.values(nodes);
  const way = (l, a, b) => (isNum(lanes[l.id]) ? roundOf(a, b, lanes[l.id]) : routeOf(a, b, { boxes, gaps }));
  return (size) => Object.fromEntries(links.map((l) => {
    const a = nodes[l.from]; const b = nodes[l.to];
    const back = drawn.has(l.id) && l.from !== l.to ? both.get(`${l.to}>${l.from}`) : undefined;
    let pts = way(l, a, b);
    if (back) {
      const first = l.id < back.id;
      const base = first ? pts : way(back, b, a);
      const k = first ? laneFor(base, a, b, size) : laneFor(base, b, a, size);
      pts = first ? shifted(base, k) : shifted(base, -k).reverse();
    }
    return [l.id, cleared(pts.map(([x, y]) => [round(x), round(y)]))];
  }));
}

/** Where each link runs (for its motion): the points its connector is drawn on. */
export function linkPoints(data, box, { size = 13 } = {}) {
  const p = placesOf(data, box, { size });
  const links = (data.links ?? []).filter((l) => p.nodes[l.from] && p.nodes[l.to]);
  const drawn = new Set((data.vars ?? []).filter((v) => !v.pencil).map((v) => v.id));
  return routesOf(links, p.nodes, new Set(links.filter((l) => drawn.has(l.from) && drawn.has(l.to)).map((l) => l.id)), p.lanes, p.gaps)(size);
}

/** The point at a fraction of the polyline's length (as the connector reads midAt). */
function pointAt(pts, f) {
  const lens = pts.slice(1).map((q, i) => Math.hypot(q[0] - pts[i][0], q[1] - pts[i][1]));
  let left = lens.reduce((s, x) => s + x, 0) * f;
  for (let i = 0; i < lens.length; i += 1) {
    if (left <= lens[i] || i === lens.length - 1) { const t = lens[i] ? Math.min(left, lens[i]) / lens[i] : 0; return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * t, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * t]; }
    left -= lens[i];
  }
  return pts[0];
}

/** The bounding box of a path's absolute coordinates. */
function boundsOf(d) {
  const n = (String(d).match(/-?\d*\.?\d+(?:e[-+]?\d+)?/gi) ?? []).map(Number);
  const xs = n.filter((_, i) => i % 2 === 0); const ys = n.filter((_, i) => i % 2 === 1);
  return { x0: Math.min(...xs), y0: Math.min(...ys), x1: Math.max(...xs), y1: Math.max(...ys) };
}
const meets = (a, b, pad = 0.5) => a.x0 < b.x1 + pad && b.x0 < a.x1 + pad && a.y0 < b.y1 + pad && b.y0 < a.y1 + pad;
const STEPS = 40;

/**
 * Where along its route a link's pill stands: the middle of its longer leg when the pill is clear there; else the
 * nearest place along the route where it lies on no box (its own two ends included), no pill already placed, no
 * other link's line and no loop's ring, inside the drawing; null where no place is clear.
 */
function pillAt(id, pts, pill, obstacles, within) {
  const t0 = signAt(pts);
  if (!pill) return t0;
  const ts = [t0, ...Array.from({ length: STEPS - 1 }, (_, i) => (i + 1) / STEPS).sort((x, y) => Math.abs(x - t0) - Math.abs(y - t0) || x - y)];
  for (const t of ts) {
    const [x, y] = pointAt(pts, t);
    const r = { x0: x - pill.w / 2, y0: y - pill.h / 2, x1: x + pill.w / 2, y1: y + pill.h / 2 };
    const inside = !within || (r.x0 >= within.x && r.x1 <= within.x + within.w && r.y0 >= within.y && r.y1 <= within.y + within.h);
    if (inside && !obstacles.some((o) => o.owner !== id && meets(r, o))) return t;
  }
  return null;
}

/** The rectangles a pill must keep off: drawn boxes, every link's legs (each owned by its link), loop rings. */
function obstaclesOf(nodes, drawnVars, routes, loopObjs) {
  const out = drawnVars.map((id) => { const n = nodes[id]; return { x0: n.x, y0: n.y, x1: n.x + n.w, y1: n.y + n.h }; });
  for (const [owner, pts] of Object.entries(routes)) {
    for (let i = 1; i < pts.length; i += 1) out.push({ owner, x0: Math.min(pts[i - 1][0], pts[i][0]), y0: Math.min(pts[i - 1][1], pts[i][1]), x1: Math.max(pts[i - 1][0], pts[i][0]), y1: Math.max(pts[i - 1][1], pts[i][1]) });
  }
  for (const o of loopObjs) if (o.id.endsWith('.ring')) out.push(boundsOf(o.d));
  return out;
}

/**
 * A link is an Influence connector (js/figure/_core/connect.js): a taper along its elbow route, its sign as head (open
 * +, bar −) and mid symbol; a link the shown run passed along keeps its trail (`ran`). The body keeps the link's id.
 */
function linkObjects(l, pts, size, obstacles, within) {
  const draw = (midAt, phraseWrap = Infinity) => connectorAs({ id: l.id, type: 'causes', sign: l.sign, phrase: l.phrase, points: pts, size, ink: l.onPath ? 'accent' : undefined, midAt, phraseWrap });
  // The phrase on one line first; where that pill finds no clear place, the phrase stacked a word to a line.
  const wraps = [Infinity, ...(l.phrase ? [Math.max(...String(l.phrase).split(/\s+/u).map((w) => w.length))] : [])];
  let objs = null;
  for (const wrap of wraps) {
    const trial = draw(signAt(pts), wrap);
    const bg = trial.find((o) => o.id === `${l.id}.mid.bg`);
    const b = bg ? boundsOf(bg.d) : null;
    const t = pillAt(l.id, pts, b && { w: b.x1 - b.x0, h: b.y1 - b.y0 }, obstacles, within);
    if (t !== null) { objs = t === signAt(pts) ? trial : draw(t, wrap); break; }
  }
  objs ??= draw(signAt(pts));
  // The pill placed is an obstacle for every pill after it.
  const placed = objs.find((o) => o.id === `${l.id}.mid.bg`);
  if (placed) obstacles.push({ pill: true, ...boundsOf(placed.d) });
  return objs.map((o) => {
    if (o.id === l.id && l.onPath) return { ...o, fill: 'accent', width: 2.2 };
    // The sign at the words' size and role: one size per role in every frame (X17), whatever the count of links.
    if (o.id === `${l.id}.mid`) return { ...o, size, y: round(o.y - (o.size - size) * 0.34), weight: 700, role: 'label', ink: l.sign === -1 ? 'b-ink' : 'c-ink' };
    if (o.id === `${l.id}.trail`) return { ...o, shown: l.ran === true };
    return o;
  });
}

/** Three quarters of a circle and a bit (from 3 o'clock round to 12), as short straight steps: the engine reads no arcs. */
function ringPath(cx, cy, r) {
  const steps = 24; const from = 0; const to = 1.5 * Math.PI;
  return Array.from({ length: steps + 1 }, (_, i) => {
    const t = from + ((to - from) * i) / steps;
    return `${i ? 'L' : 'M'}${round(cx + r * Math.cos(t))} ${round(cy + r * Math.sin(t))}`;
  }).join('');
}

/** A loop's mark: a ring with its sign, and the word for what that sign does, in the space between its columns. */
function loopObjects(loop, p, size, avoid = [], within = null) {
  const cols = [...new Set(loop.vars.map((id) => p.nodes[id]?.col).filter(isNum))];
  const rows = [...new Set(loop.vars.map((id) => p.nodes[id]?.row).filter(isNum))];
  if (!cols.length) return [];
  const cx = round(cols.reduce((a, c) => a + p.centres.col[c], 0) / cols.length);
  const cy = round(rows.reduce((a, r) => a + p.centres.row[r], 0) / rows.length - size * 0.5);
  const r = round(size * 1.05);
  const ink = loop.focus ? 'accent' : loop.sign === -1 ? 'b-ink' : 'c-ink';
  const [wx, wy] = wordAt(loop.word, cx, cy, r, size, p.nodes, avoid, within);
  return [
    { id: `${loop.id}.ring`, kind: 'path', d: ringPath(cx, cy, r), ink, width: 1.6 },
    { id: `${loop.id}.tip`, kind: 'dot', x: cx, y: round(cy - r), r: 2.4, ink },
    // The sign and word are written in ink (the ring carries the colour): coloured words fail contrast on paper.
    { id: `${loop.id}.sign`, kind: 'text', x: cx, y: round(cy + size * 0.42), text: loop.sign === -1 ? '−' : '+', anchor: 'middle', size, weight: 700, ink: 'ink' },
    // The word stands on its own slip of paper, so a link that passes the middle of the loop runs behind it.
    wordBack(`${loop.id}.word.back`, wx, wy, loop.word, size),
    { id: `${loop.id}.word`, kind: 'text', x: wx, y: wy, text: loop.word, anchor: 'middle', size, weight: 400, ink: 'ink' },
  ];
}

/**
 * Where the loop's word stands: under its ring; where a pill or a box is there, over the ring, then right or left of
 * it, inside the drawing; where none is clear, under it (under and over, the word slides sideways off boxes).
 */
function wordAt(word, cx, cy, r, size, nodes, avoid, within) {
  const half = (String(word).length * size * 0.56 + 6) / 2;
  const below = round(cy + r + size * 1.2); const above = round(cy - r - 3 - size * 0.35); const beside = round(cy + size * 0.35);
  const places = [[wordX(cx, below, word, size, nodes), below], [wordX(cx, above, word, size, nodes), above],
    [round(cx + r + 4 + half), beside], [round(cx - r - 4 - half), beside]];
  const clear = ([x, y]) => {
    const w = { x0: x - half, y0: y - size, x1: x + half, y1: y + size * 0.35 };
    const inside = !within || (w.x0 >= within.x && w.x1 <= within.x + within.w && w.y0 >= within.y && w.y1 <= within.y + within.h);
    return inside && !avoid.some((o) => meets(w, o)) && !Object.values(nodes).some((n) => meets(w, { x0: n.x, y0: n.y, x1: n.x + n.w, y1: n.y + n.h }));
  };
  return places.find(clear) ?? places[0];
}

/** The loop's word slides sideways, off any box beside it on its line (on a narrow sheet the loop's middle is tight). */
function wordX(cx, y, text, size, nodes) {
  const half = (String(text).length * size * 0.56 + 6) / 2;
  let lo = -Infinity; let hi = Infinity;
  for (const n of Object.values(nodes)) {
    if (n.y > y + size * 0.35 || n.y + n.h < y - size) continue;
    if (n.cx < cx) lo = Math.max(lo, n.x + n.w + 4 + half); else hi = Math.min(hi, n.x - 4 - half);
  }
  return round(Math.min(Math.max(cx, lo), hi));
}

function wordBack(id, cx, y, text, size) {
  const w = String(text).length * size * 0.56 + 6; const x0 = round(cx - w / 2); const y0 = round(y - size); const x1 = round(cx + w / 2); const y1 = round(y + size * 0.35);
  return { id, kind: 'path', d: `M${x0} ${y0}L${x1} ${y0}L${x1} ${y1}L${x0} ${y1}Z`, ink: 'paper-lit', fill: 'paper-lit', width: 1 };
}

/** The labels of the two levels stand in a column right of the plot, where the run never goes. */
const levelWords = (gr) => [`${gr.words.cap} ${gr.capacity}`, `(${gr.words.example})`, `${gr.words.thr} ${gr.threshold}`];

function graphObjects(gr, at, size) {
  const labelW = Math.max(...levelWords(gr).map((s) => textW(s, size))) + size;
  const left = at.x + size * 0.5; const right = at.x + at.w - labelW;
  const top = at.y + size * 2; const bottom = top + GRAPH_H(size);
  const toX = (r) => round(left + (r / gr.rounds) * (right - left));
  const toY = (v) => round(bottom - (v / gr.top) * (bottom - top));
  const out = [
    { id: 'axis.y', kind: 'line', x: round(left), y: round(top), x2: round(left), y2: round(bottom), ink: 'ink-3', width: 1 },
    { id: 'axis.x', kind: 'line', x: round(left), y: round(bottom), x2: round(right), y2: round(bottom), ink: 'ink-3', width: 1 },
    { id: 'axis.y.label', kind: 'text', x: round(left), y: round(at.y + size), text: gr.words.y, anchor: 'start', size, weight: 400, ink: 'ink-2' },
    { id: 'tick.0', kind: 'text', x: round(left), y: round(bottom + size * 1.25), text: '0', anchor: 'start', size, weight: 400, ink: 'ink-3' },
    { id: 'tick.end', kind: 'text', x: round(right), y: round(bottom + size * 1.25), text: String(gr.rounds), anchor: 'end', size, weight: 400, ink: 'ink-3' },
    { id: 'axis.x.label', kind: 'text', x: round((left + right) / 2), y: round(bottom + size * 2.5), text: gr.words.x, anchor: 'middle', size, weight: 400, ink: 'ink-2' },
    { id: 'run.thr', kind: 'line', x: round(left), y: toY(gr.threshold), x2: round(right), y2: toY(gr.threshold), ink: 'ink-4', width: 1, dash: '2 4' },
    { id: 'run.thr.label', kind: 'text', x: round(right + size * 0.6), y: round(toY(gr.threshold) + size * 0.4), text: levelWords(gr)[2], anchor: 'start', size, weight: 400, ink: 'ink-2' },
    { id: 'run.cap', kind: 'line', x: round(left), y: toY(gr.capacity), x2: round(right), y2: toY(gr.capacity), ink: 'ink-3', width: 1.2, dash: '6 4' },
    { id: 'run.cap.label', kind: 'text', x: round(right + size * 0.6), y: round(toY(gr.capacity) + size * 0.4), text: levelWords(gr)[0], anchor: 'start', size, weight: 400, ink: 'ink-2' },
    { id: 'run.cap.note', kind: 'text', x: round(right + size * 0.6), y: round(toY(gr.capacity) + size * 1.65), text: levelWords(gr)[1], anchor: 'start', size, weight: 400, ink: 'ink-2' },
  ];
  if (gr.series.length > 1) out.push({ id: 'run.line', kind: 'path', d: gr.series.map((v, i) => `${i ? 'L' : 'M'}${toX(i)} ${toY(v)}`).join(''), ink: 'accent', width: 2 });
  if (gr.series.length) { const i = gr.series.length - 1; out.push({ id: 'run.now', kind: 'dot', x: toX(i), y: toY(gr.series[i]), r: 3.4, ink: 'accent' }); }
  return out;
}

export function objectsOf(data, box, { size = 13 } = {}) {
  const p = placesOf(data, box, { size });
  const drawn = new Set((data.vars ?? []).filter((v) => !v.pencil).map((v) => v.id));
  const links = (data.links ?? []).filter((l) => drawn.has(l.from) && drawn.has(l.to));
  const routes = routesOf(links, p.nodes, undefined, p.lanes, p.gaps)(size);
  const rings = (data.loops ?? []).flatMap((loop) => loopObjects(loop, p, size));
  const obstacles = obstaclesOf(p.nodes, [...drawn], routes, rings);
  const linkObjs = links.flatMap((l) => linkObjects(l, routes[l.id], size, obstacles, box));
  // A loop's word keeps off the pills (a line may pass behind its slip of paper).
  const loops = (data.loops ?? []).flatMap((loop) => loopObjects(loop, p, size, obstacles.filter((o) => o.pill), box));
  // Arrows first, so boxes and their words stand on top of any line that passes near them.
  return [
    ...linkObjs,
    ...loops,
    ...(data.vars ?? []).flatMap((v) => varObjects(v, p.nodes[v.id], size, slotOf(data))),
    ...(p.graph ? graphObjects(data.graph, p.graph, size) : []),
  ];
}

/**
 * Figure type decision-tree: a procedure drawn as a flow. Each step has its own row (no two steps share a row,
 * so no two labels can meet); the main line runs down the left lane, branches (hand hygiene, the respirator
 * route) down the right lane. Decisions are diamonds with their question to the left and their yes and no on
 * the branches. A run's path is inked; an issue the run produced is written beside its step. Pure.
 *
 *   data = { rows: { from, to }, steps, edges, marks, words: { yes, no } }
 *     step = { id, kind: 'do'|'decide'|'clean'|'end', label, row, lane: 0|1, focus?, dim? }
 *     edge = { id, from, to, branch: 'yes'|'no'|null, onPath? }      drawn only when both ends are in the rows
 *     mark = { id, step, text }
 *   box  = { x, y, w, h }
 *
 *   placesOf(data, box, { size })  -> { rowH, nodes: { id: { x, y, w, h, cx, cy } } }   throws when a label cannot fit
 *   objectsOf(data, box, { id, size }) -> objects of a mu-fig/1 description
 */
import { connector } from '../_core/connect.js';

export const ID = 'decision-tree';

/** The order family's chevron at the end of a route (`M … L …` corners), from the one relation table. */
function orderHead(id, d, ink, size) {
  const pts = d.replace(/^M\s*/, '').split('L').map((s) => s.trim().split(/\s+/).map(Number)).filter((p) => p.length === 2);
  if (pts.length < 2) return [];
  return connector({ id, type: 'before', points: pts, size, ink, quietMid: true }).filter((o) => o.id === `${id}.head`);
}
const LANE = Object.freeze([0.36, 0.74]);
const ROW_MAX = 40;
const ROW_GAP = 14;          // room under a diamond for its "no"
const DIAMOND = Object.freeze({ w: 22, h: 20 });
const PAD = 8;

const round = (n) => Math.round(n * 100) / 100 + 0;
const isNum = (v) => typeof v === 'number' && Number.isFinite(v);
export const labelWidth = (text, size) => round(String(text).length * size * 0.56 + 4);

const inRows = (data, s) => s.row >= data.rows.from && s.row < data.rows.to;

/** Where a row and a lane sit in the box: { rowH, toY(row), laneX(lane) }. */
export function scaleOf(data, box) {
  const { from, to } = data?.rows ?? {};
  if (!(Number.isInteger(from) && Number.isInteger(to) && to > from)) throw new RangeError(`${ID}: rows run from a whole number to a larger one`);
  const rowH = Math.min(ROW_MAX, box.h / (to - from));
  return { rowH, toY: (row) => round(box.y + (row - from + 0.5) * rowH), laneX: (lane) => round(box.x + box.w * LANE[lane === 1 ? 1 : 0]) };
}

const COL_GAP = 44;          // between two columns: an edge from one to the next runs down its middle
const BRANCH_GAP = 30;       // between the main lane's widest box and the side lane's
// `min` (data.minBoxW): a sheet that must be filled by a short flow draws its boxes at least this wide.
const boxW = (s, size, min = 0) => Math.max(round(labelWidth(s.label, size) + 2 * PAD), Number.isFinite(min) ? min : 0);
const widest = (xs) => (xs.length ? Math.max(...xs) : 0);

/**
 * With `data.cols`, where the lanes stand inside one column, from what the column has to hold: the widest
 * question left of a diamond, the widest main box, the widest side box and an issue's words.
 */
function columnOf(data, size) {
  const steps = data.steps ?? [];
  const at = (lane) => steps.filter((s) => (s.lane === 1 ? 1 : 0) === lane);
  const q = (lane) => widest(at(lane).filter((s) => s.kind === 'decide').map((s) => labelWidth(s.label, size) + 6 + DIAMOND.w / 2));
  const box = (lane) => widest(at(lane).map((s) => (s.kind === 'decide' ? DIAMOND.w : boxW(s, size, data.minBoxW))));
  const l0 = Math.max(q(0), box(0) / 2, DIAMOND.w);
  const side = at(1).length ? Math.max(box(1), 2 * q(1)) : 0;
  // An issue's words stand in its row's other lane (each row holds one step): the column needs room for them
  // only where that lane is narrower than the words.
  const issue = widest((data.marks ?? []).map((m) => labelWidth(m.text, size) + 14));
  const l1 = side ? round(l0 + Math.max(box(0) / 2 + BRANCH_GAP + side / 2, box(0) / 2 + issue - side / 2)) : null;
  const w = round(side ? l1 + side / 2 : l0 + box(0) / 2 + issue);
  return { l0: round(l0), l1, w };
}

/** The size of the box a figure in columns needs: the columns side by side, a row of ROW_MAX each. */
/** Each column's lanes, from the steps (and issue words) that column holds: a column is as wide as it needs. */
function columnsOf(data, size) {
  const cols = Math.max(1, data.cols ?? 1);
  const per = Math.ceil((data.rows.to - data.rows.from) / cols);
  const colOf = (s) => Math.floor((s.row - data.rows.from) / per);
  const out = [];
  for (let c = 0; c < cols; c += 1) {
    const steps = (data.steps ?? []).filter((s) => inRows(data, s) && colOf(s) === c);
    const ids = new Set(steps.map((s) => s.id));
    out.push(columnOf({ steps, marks: (data.marks ?? []).filter((m) => ids.has(m.step)), minBoxW: data.minBoxW }, size));
  }
  return { per, cols: out };
}

/** The size of the box a figure in columns needs: the columns side by side, a row of ROW_MAX each. */
export function sizeOf(data, { size = 13 } = {}) {
  const { per, cols } = columnsOf(data, size);
  return { w: round(cols.reduce((a, c) => a + c.w, 0) + (cols.length - 1) * COL_GAP), h: per * ROW_MAX, per };
}

function placeInColumns(data, box, size) {
  const { from } = data.rows;
  const { per, cols } = columnsOf(data, size);
  const lefts = cols.map((_, c) => box.x + cols.slice(0, c).reduce((a, k) => a + k.w + COL_GAP, 0));
  const rowH = Math.min(ROW_MAX, box.h / per);
  const boxH = round(rowH - ROW_GAP);
  if (boxH < size + 6) throw new RangeError(`${ID}: ${per} rows do not fit ${box.h} high at ${size} px`);
  const nodes = {}; const seen = new Set();
  for (const s of data.steps ?? []) {
    if (!inRows(data, s)) continue;
    if (seen.has(s.row)) throw new RangeError(`${ID}: two steps share row ${s.row}`);
    seen.add(s.row);
    const c = Math.floor((s.row - from) / per); const col = cols[c]; const left = lefts[c];
    const cx = round(left + (s.lane === 1 && col.l1 !== null ? col.l1 : col.l0));
    const cy = round(box.y + (((s.row - from) % per) + 0.5) * rowH);
    const w = s.kind === 'decide' ? DIAMOND.w : boxW(s, size, data.minBoxW); const h = s.kind === 'decide' ? DIAMOND.h : boxH;
    nodes[s.id] = { x: round(cx - w / 2), y: round(cy - h / 2), w, h, cx, cy, col: c, gap: round(left + col.w + COL_GAP / 2), left: round(left), right: round(left + col.w) };
  }
  return { rowH, nodes };
}

export function placesOf(data, box, { size = 13 } = {}) {
  if (!(isNum(box?.x) && isNum(box?.y) && box.w > 0 && box.h > 0)) throw new RangeError(`${ID}: the box is { x, y, w, h } above zero`);
  const { from, to } = data.rows ?? {};
  if (!(Number.isInteger(from) && Number.isInteger(to) && to > from)) throw new RangeError(`${ID}: rows run from a whole number to a larger one`);
  if (data.cols) return placeInColumns(data, box, size);
  const rowH = Math.min(ROW_MAX, box.h / (to - from));
  const boxH = round(rowH - ROW_GAP);
  if (boxH < size + 6) throw new RangeError(`${ID}: ${to - from} rows do not fit ${box.h} high at ${size} px`);
  const nodes = {};
  const seen = new Set();
  for (const s of data.steps ?? []) {
    if (!inRows(data, s)) continue;
    if (seen.has(s.row)) throw new RangeError(`${ID}: two steps share row ${s.row}`);
    seen.add(s.row);
    const cx = round(box.x + box.w * LANE[s.lane === 1 ? 1 : 0]);
    const cy = round(box.y + (s.row - from + 0.5) * rowH);
    if (s.kind === 'decide') {
      // The question stands left of the diamond, right-aligned against it.
      const room = cx - DIAMOND.w / 2 - 6 - box.x;
      if (labelWidth(s.label, size) > room) throw new RangeError(`${ID}: the question "${s.label}" is too wide for the room left of its diamond`);
      nodes[s.id] = { x: round(cx - DIAMOND.w / 2), y: round(cy - DIAMOND.h / 2), w: DIAMOND.w, h: DIAMOND.h, cx, cy };
      continue;
    }
    const w = round(labelWidth(s.label, size) + 2 * PAD);
    const left = s.lane === 1 ? box.x + box.w * LANE[0] + 14 : box.x;
    const right = s.lane === 1 ? box.x + box.w : box.x + box.w * LANE[1] - 10;
    if (cx - w / 2 < left - 0.01 || cx + w / 2 > right + 0.01) throw new RangeError(`${ID}: the label "${s.label}" is too wide for its lane`);
    nodes[s.id] = { x: round(cx - w / 2), y: round(cy - boxH / 2), w, h: boxH, cx, cy };
  }
  return { rowH, nodes };
}

const rect = (n) => `M${n.x} ${n.y}L${round(n.x + n.w)} ${n.y}L${round(n.x + n.w)} ${round(n.y + n.h)}L${n.x} ${round(n.y + n.h)}Z`;
const diamond = (n) => `M${n.cx} ${n.y}L${round(n.x + n.w)} ${n.cy}L${n.cx} ${round(n.y + n.h)}L${n.x} ${n.cy}Z`;
const LOOK = Object.freeze({
  do: { ink: 'ink-2', fill: 'paper-lit' }, clean: { ink: 'c', fill: 'c-wash' }, decide: { ink: 'b', fill: 'b-wash' }, end: { ink: 'ink', fill: 'paper-2' },
});

// A step not yet shown (`pencil`): its box in its place, in pencil, with a question mark for its words. Its
// label still sizes the box, so the box does not change size when the step is shown.
const PENCIL = Object.freeze({ ink: 'ink-3', fill: 'paper', opacity: 0.6 });

function stepObjects(s, n, size) {
  const look = s.pencil ? PENCIL : s.focus ? { ink: 'accent', fill: 'accent-wash' } : LOOK[s.kind] ?? LOOK.do;
  const opacity = s.pencil ? PENCIL.opacity : s.dim ? 0.35 : 1;
  const text = s.pencil ? '?' : s.label;
  const shape = { id: s.id, kind: 'path', d: s.kind === 'decide' ? diamond(n) : rect(n), ink: look.ink, fill: look.fill, width: s.focus && !s.pencil ? 2.4 : s.kind === 'end' ? 2 : 1.3, opacity };
  // A step not yet shown is its quiet outline only: no "?" (a slot asking to be filled), no words of its own.
  if (s.pencil) return [{ ...shape, ink: 'ink-4', width: 1, opacity: 0.5 }];
  const ink = s.focus ? 'accent-ink' : s.kind === 'decide' ? 'b-ink' : 'ink';
  const label = s.kind === 'decide' && !s.pencil
    ? { id: `${s.id}.label`, kind: 'text', x: round(n.x - 6), y: round(n.cy + size * 0.35), text, anchor: 'end', size, weight: s.focus ? 700 : 600, ink, opacity }
    : { id: `${s.id}.label`, kind: 'text', x: n.cx, y: round(n.cy + size * 0.35), text, anchor: 'middle', size, weight: s.focus && !s.pencil ? 700 : 400, ink, opacity };
  return [shape, label];
}

/**
 * The line of an edge and where its yes or no is written. `how` (from splitOf) is given only to one of a decision's
 * two branches that both go on to the next column: it says which point of the diamond the line leaves from and
 * where in the gap between the columns it runs, so the two branches keep their own lines and their own words.
 */
function routeOf(e, a, b, kindOf, how = null) {
  // From one column on to the next: out of the step's side, down the gap between the columns, into the next step from above.
  if (isNum(a.col) && a.col !== b.col) {
    const top = round(b.y - 8);
    const gx = how ? how.gx : a.gap;
    // The other branch takes the bottom point: this one leaves from the side point, as any step's way on does.
    if (how?.start === 'side') {
      return { d: `M${round(a.x + a.w)} ${a.cy}L${gx} ${a.cy}L${gx} ${top}L${b.cx} ${top}L${b.cx} ${b.y}`, word: { x: round(a.x + a.w + 4), y: round(a.cy - 4), anchor: 'start' } };
    }
    // A decision's side point carries its yes: its way on to the next column leaves from its bottom point instead.
    if (kindOf(e.from) === 'decide') {
      const low = round(a.y + a.h + 12);
      // Its word stands right of the stem, just above the line that turns right (the question is on the left).
      return { d: `M${a.cx} ${round(a.y + a.h)}L${a.cx} ${low}L${gx} ${low}L${gx} ${top}L${b.cx} ${top}L${b.cx} ${b.y}`, word: { x: round(a.cx + 8), y: round(a.y + a.h + 9), anchor: 'start' } };
    }
    return { d: `M${round(a.x + a.w)} ${a.cy}L${a.gap} ${a.cy}L${a.gap} ${top}L${b.cx} ${top}L${b.cx} ${b.y}`, word: { x: round(a.x + a.w + 4), y: round(a.cy - 4), anchor: 'start' } };
  }
  const fromDecide = kindOf(e.from) === 'decide';
  if (Math.abs(a.cx - b.cx) < 1) return { d: `M${a.cx} ${round(a.y + a.h)}L${b.cx} ${b.y}`, word: { x: round(a.cx + 6), y: round(a.y + a.h + 11), anchor: 'start' } };
  if (fromDecide && b.cx > a.cx) {
    return { d: `M${round(a.x + a.w)} ${a.cy}L${b.cx} ${a.cy}L${b.cx} ${b.y}`, word: { x: round(b.cx - 6), y: round(a.cy - 4), anchor: 'end' } };
  }
  const side = b.cx < a.cx ? round(b.x + b.w) : b.x;
  return { d: `M${a.cx} ${round(a.y + a.h)}L${a.cx} ${b.cy}L${side} ${b.cy}`, word: { x: round(a.cx + 6), y: round(a.y + a.h + 11), anchor: 'start' } };
}

const SPLIT = 6;             // a decision's two branches into the next column run this far either side of the gap's middle

const pointsOf = (d) => d.replace(/^M/, '').split('L').map((q) => q.trim().split(/\s+/).map(Number));
const segmentsOf = (d) => { const p = pointsOf(d); return p.slice(1).map((q, i) => [p[i], q]); };
// Two axis-aligned segments meet: they cross, touch or run along one another.
function meet([[a1, b1], [a2, b2]], [[c1, d1], [c2, d2]]) {
  return Math.min(a1, a2) <= Math.max(c1, c2) && Math.min(c1, c2) <= Math.max(a1, a2)
    && Math.min(b1, b2) <= Math.max(d1, d2) && Math.min(d1, d2) <= Math.max(b1, b2);
}

/**
 * A decision whose two branches both go on to the next column: one leaves from the diamond's side point and one
 * from its bottom point (so their words stand apart), and in the gap they run either side of its middle. Of the
 * four ways to do that the first whose two lines neither cross nor share a stretch is taken, the yes on the side
 * point first (a decision's side point carries its yes). -> Map edge id -> { start, gx }
 */
function splitOf(edges, p, kindOf) {
  const plan = new Map();
  const cross = new Map();
  for (const e of edges) {
    const a = p.nodes[e.from]; const b = p.nodes[e.to];
    if (!a || !b || !isNum(a.col) || a.col === b.col || kindOf(e.from) !== 'decide') continue;
    cross.set(e.from, [...(cross.get(e.from) ?? []), e]);
  }
  for (const [from, list] of cross) {
    if (list.length < 2) continue;
    const pair = list.slice(0, 2);
    const a = p.nodes[from];
    const sideFirst = pair.findIndex((e) => e.branch === 'yes');
    const order = sideFirst === 1 ? [1, 0] : [0, 1];
    const tries = [];
    for (const s of order) for (const k of [1, -1]) tries.push([s, k]);
    const routes = ([s, k]) => pair.map((e, i) => {
      const how = { start: i === s ? 'side' : 'bottom', gx: round(a.gap + (i === s ? k : -k) * SPLIT) };
      return { e, how, d: routeOf(e, a, p.nodes[e.to], kindOf, how).d };
    });
    const clear = (r) => segmentsOf(r[0].d).every((x) => segmentsOf(r[1].d).every((y) => !meet(x, y)));
    const best = tries.map(routes).find(clear) ?? routes(tries[0]);
    for (const r of best) plan.set(r.e.id, r.how);
  }
  return plan;
}

function edgeObjects(e, p, kindOf, words, size, plan) {
  const a = p.nodes[e.from]; const b = p.nodes[e.to];
  if (!a || !b) return [];
  const r = routeOf(e, a, b, kindOf, plan.get(e.id));
  const ink = e.onPath ? 'accent' : 'ink-3';
  const end = r.d.split('L').at(-1).split(' ').map(Number);
  const out = [
    { id: e.id, kind: 'path', d: r.d, ink, width: e.onPath ? 2.4 : 1.3 },
    ...orderHead(e.id, r.d, ink, e.onPath ? 14 : 12),
  ];
  if (e.branch === 'yes' || e.branch === 'no') {
    out.push({ id: `${e.id}.word`, kind: 'text', x: r.word.x, y: r.word.y, text: words?.[e.branch] ?? e.branch, anchor: r.word.anchor, size, ink: e.onPath ? 'accent-ink' : 'ink-3' });
  }
  return out;
}

const LINE_H = 1.2;           // an issue broken over lines: one line under the next, this many sizes apart
const MAX_LINES = 4;

/** Words broken on their spaces into the fewest lines no wider than `chars`; null when a word alone is wider. */
function wrap(text, chars) {
  const lines = []; let cur = '';
  for (const wd of String(text).split(/\s+/).filter(Boolean)) {
    if (wd.length > chars) return null;
    if (!cur) cur = wd; else if (cur.length + 1 + wd.length <= chars) cur += ` ${wd}`; else { lines.push(cur); cur = wd; }
  }
  if (cur) lines.push(cur);
  return lines;
}

/** What a slip must keep clear of: every box, line and word already drawn, as boxes and segments. */
function obstaclesOf(objects) {
  const boxes = []; const segs = [];
  for (const o of objects) {
    if (o.kind === 'text') {
      const w = String(o.text).length * o.size * 0.56;
      boxes.push({ x: o.anchor === 'middle' ? o.x - w / 2 : o.anchor === 'end' ? o.x - w : o.x, y: o.y - o.size * 0.75, w, h: o.size * 0.95 });
    } else if (o.kind === 'path') {
      const pts = pointsOf(o.d.replace(/\s*Z\s*$/, ''));
      if (/Z\s*$/.test(o.d)) {
        const xs = pts.map((q) => q[0]); const ys = pts.map((q) => q[1]);
        boxes.push({ x: Math.min(...xs), y: Math.min(...ys), w: Math.max(...xs) - Math.min(...xs), h: Math.max(...ys) - Math.min(...ys) });
      } else for (let i = 1; i < pts.length; i += 1) segs.push([pts[i - 1], pts[i]]);
    }
  }
  return { boxes, segs };
}

// A segment (of any direction) through a box's inside: clipped to the box (Liang-Barsky).
function segmentHits([[x1, y1], [x2, y2]], b) {
  let t0 = 0; let t1 = 1; const dx = x2 - x1; const dy = y2 - y1;
  for (const [pp, q] of [[-dx, x1 - b.x], [dx, b.x + b.w - x1], [-dy, y1 - b.y], [dy, b.y + b.h - y1]]) {
    if (Math.abs(pp) < 1e-9) { if (q <= 0) return false; continue; }
    const r = q / pp;
    if (pp < 0) t0 = Math.max(t0, r); else t1 = Math.min(t1, r);
    if (t0 >= t1) return false;
  }
  return true;
}
const boxesMeet = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

/**
 * Words that fit on neither side of their step on one line: broken over lines beside the step, right first, then
 * left; the first slip inside [lo, hi] and the sheet's height that meets nothing already drawn is taken, else the
 * first inside them. Deterministic. -> { right, lines, ys: baselines, back } | null
 */
function brokenPlace(m, n, { lo, hi, top, bottom }, size, lift, clear) {
  const lh = round(size * LINE_H);
  const tries = [];
  for (const right of [true, false]) {
    // A slip reaches 20 past its words' width (right: 12 from the step to the slip, 2 + 4 + 2 around the words).
    const room = right ? hi - (n.x + n.w + 12) - 6 - 4 : n.x - 12 - 6 - 4 - lo;
    const lines = wrap(m.text, Math.floor(room / (size * 0.56)));
    if (!lines || lines.length < 2 || lines.length > MAX_LINES) continue;
    const tw = Math.max(...lines.map((l) => l.length)) * size * 0.56;
    // Centred on the step's middle; above it when a line leaves or enters its right side there.
    const last = right && lift ? round(n.cy - 5) : round(n.cy + size * 0.35 + ((lines.length - 1) / 2) * lh);
    const ys = lines.map((_, i) => round(last - (lines.length - 1 - i) * lh));
    const x0 = right ? n.x + n.w + 12 : n.x - 20 - tw;
    const back = { x: round(x0), y: round(ys[0] - size), w: round(tw + 8), h: round(ys.at(-1) + size * 0.35 - (ys[0] - size)) };
    if (back.x < lo - 0.01 || back.x + back.w > hi + 0.01 || back.y < top - 0.01 || back.y + back.h > bottom + 0.01) continue;
    tries.push({ right, lines, ys, back });
  }
  return tries.find((t) => clear(t.back)) ?? tries[0] ?? null;
}

/** An issue's words go beside its step: on the right, unless a branch comes in from the right and the left has room. */
function markObjects(m, p, box, size, fromRight, outRight = new Set(), drawn = []) {
  const n = p.nodes[m.step];
  if (!n) return [];
  const w = labelWidth(m.text, size);
  // In columns, the words stay inside the step's own column.
  const [lo, hi] = isNum(n.left) ? [n.left, n.right] : [box.x, box.x + box.w];
  const fitsRight = n.x + n.w + 10 + w <= hi;
  const fitsLeft = n.x - 10 - w >= lo;
  const right = (fitsRight || outRight.has(m.step)) && !(fromRight.has(m.step) && fitsLeft);
  // On the side taken the words do not fit on one line: they are broken over lines where they fit.
  if (!(right ? fitsRight : fitsLeft)) {
    const { boxes, segs } = obstaclesOf(drawn);
    const clear = (b) => boxes.every((o) => !boxesMeet(o, b)) && segs.every((s) => !segmentHits(s, b));
    const lift = outRight.has(m.step) || fromRight.has(m.step);
    const at = brokenPlace(m, n, { lo, hi, top: box.y, bottom: box.y + box.h }, size, lift, clear);
    if (at) {
      const { back: b } = at;
      return [
        { id: `${m.id}.back`, kind: 'path', d: `M${b.x} ${b.y}L${round(b.x + b.w)} ${b.y}L${round(b.x + b.w)} ${round(b.y + b.h)}L${b.x} ${round(b.y + b.h)}Z`, ink: 'paper-lit', fill: 'paper-lit', width: 1 },
        { id: m.id, kind: 'dot', x: at.right ? round(n.x + n.w + 4) : round(n.x - 4), y: n.cy, r: 4, ink: 'accent' },
        ...at.lines.map((t, i) => ({
          id: i ? `${m.id}.label.${i + 1}` : `${m.id}.label`, kind: 'text', x: at.right ? round(b.x + 2) : round(b.x + b.w - 2), y: at.ys[i], text: t, anchor: at.right ? 'start' : 'end', size, weight: 700, ink: 'accent-ink',
        })),
      ];
    }
  }
  const x = right ? round(n.x + n.w + 10) : round(n.x - 10);
  // A line leaving or entering the step's right side runs at its middle: the words then stand just above it.
  const lifted = right && (outRight.has(m.step) || fromRight.has(m.step));
  // The words stand on a slip of paper: a line passing near the step runs behind them, never through them.
  const ty = lifted ? round(n.cy - 5) : round(n.cy + size * 0.35); const bx = right ? x + 2 : x - 4 - w - 2;
  return [
    { id: `${m.id}.back`, kind: 'path', d: `M${round(bx)} ${round(ty - size)}L${round(bx + w + 4)} ${round(ty - size)}L${round(bx + w + 4)} ${round(ty + size * 0.35)}L${round(bx)} ${round(ty + size * 0.35)}Z`, ink: 'paper-lit', fill: 'paper-lit', width: 1 },
    { id: m.id, kind: 'dot', x: right ? round(n.x + n.w + 4) : round(n.x - 4), y: n.cy, r: 4, ink: 'accent' },
    { id: `${m.id}.label`, kind: 'text', x: right ? round(x + 4) : round(x - 4), y: lifted ? round(n.cy - 5) : round(n.cy + size * 0.35), text: m.text, anchor: right ? 'start' : 'end', size, weight: 700, ink: 'accent-ink' },
  ];
}

/** Edges under the steps, then the steps, then the issue marks. */
export function objectsOf(data, box, { size = 13 } = {}) {
  const p = placesOf(data, box, { size });
  const kinds = new Map((data.steps ?? []).map((s) => [s.id, s.kind]));
  const objects = [];
  const plan = splitOf(data.edges ?? [], p, (id) => kinds.get(id));
  for (const e of data.edges ?? []) objects.push(...edgeObjects(e, p, (id) => kinds.get(id), data.words, size, plan));
  for (const s of data.steps ?? []) if (p.nodes[s.id]) objects.push(...stepObjects(s, p.nodes[s.id], size));
  const fromRight = new Set((data.edges ?? []).filter((e) => p.nodes[e.from] && p.nodes[e.to] && p.nodes[e.from].cx > p.nodes[e.to].cx + 1).map((e) => e.to));
  // Steps a line leaves from the right side, at their middle (routeOf): an issue's words must not sit on it.
  const outRight = new Set((data.edges ?? []).filter((e) => {
    const a = p.nodes[e.from]; const b = p.nodes[e.to];
    return a && b && routeOf(e, a, b, (id) => kinds.get(id), plan.get(e.id)).d.startsWith(`M${round(a.x + a.w)} ${a.cy}`);
  }).map((e) => e.from));
  for (const m of data.marks ?? []) objects.push(...markObjects(m, p, box, size, fromRight, outRight, objects));
  return objects;
}

/**
 * Figure type stock-flow: the textbook drawing of a stock and its flows, above a graph of the stock against
 * time. Pure. A stock is a box with its level drawn in it; a flow is a pipe with a valve (the bow tie of system
 * dynamics drawings), from a source or to a sink (a dot: what lies outside the model), as thick as its flow.
 *
 *   data = { compact, stock, inflows, outflows, graph, note? }    note: the words on pipe widths (relative, not to scale)
 *     stock  { id, label, value, share: 0..1, focus? }          value: the level as written ("9.0 µM")
 *     flow   { id, label, value, rate, shown, focus?, cut? }    value: the size as written; rate: its number
 *     graph  null | { xMax, yMax, xTicks, yTicks, xTitle, yTitle, paths: [{ id, points: [[x, y]], ink, dash? }],
 *                     levels: [{ id, y, label }], marks: [{ id, x, label }] }
 *   Wide: inflows enter from the left, outflows leave to the right. Phone: inflows from above, outflows below.
 *   Every flow keeps its place whether shown or not (a flow not yet shown is a pencil pipe with no words).
 *
 *   sheetOf(data, { size })              -> { size: { w, h }, geo }
 *   objectsOf(data, sheet, { size })     -> objects of a mu-fig/1 description
 */
import { connector } from '../_core/connect.js';

export const ID = 'stock-flow';
const round = (n) => Math.round(n * 100) / 100 + 0;
const list = (v) => (Array.isArray(v) ? v : []);
const CHAR = 0.56;
const lineH = (s) => round(s * 1.25);
const M = 12;

export function wrap(text, maxChars) {
  const out = [];
  for (const word of String(text).split(/\s+/u).filter(Boolean)) {
    const last = out.at(-1);
    if (last !== undefined && `${last} ${word}`.length <= maxChars) out[out.length - 1] = `${last} ${word}`;
    else out.push(word);
  }
  return out.length ? out : [''];
}

/** The largest computed rate among the flows drawn: every pipe's width is its rate against this (connect.js pipeWidth). */
const maxOf = (flows) => Math.max(1e-9, ...list(flows).map((f) => Math.abs(f.rate) || 0));

/**
 * The note under the pipes (data.note): a pipe's width says which flow is larger, not by how much (pipeWidth maps
 * rates onto 8 to 16 units), so the drawing says so in words. On the wide sheet its lines are broken for the size a
 * laptop's stage may raise them to (about a fifth over the sheet's own), so a line never runs past the pipes it
 * speaks of; the phone draws its sheet near 1:1.
 */
const NOTE_RAISE = 1.2;
const noteLines = (data, width, s, raise = NOTE_RAISE) => (data.note ? wrap(data.note, Math.floor(width / (s * CHAR * raise))) : []);
const noteH = (lines, s) => (lines.length ? lines.length * lineH(s) + 8 : 0);

function wideGeo(data, s) {
  const W = 800;
  const nIn = Math.max(1, data.inflows.length); const nOut = Math.max(1, data.outflows.length);
  const box = { x: 330, y: 40, w: 150, h: Math.max(130, nIn * 32, nOut * 44) };
  const inX = [214, box.x]; const outX = [box.x + box.w, box.x + box.w + 122];
  const note = noteLines(data, outX[1] - inX[0], s);
  const noteY = box.y + box.h + 12 + s;
  const graphTop = box.y + box.h + 34 + noteH(note, s);
  const plot = data.graph ? { x0: 72, x1: W - 34, y0: graphTop + 22, y1: graphTop + 22 + 170 } : null;
  const H = plot ? plot.y1 + 2.6 * s + M : box.y + box.h + 30 + noteH(note, s);
  return { W, H, box, plot, inX, outX, outLabelX: box.x + box.w + 132, note, noteX: (inX[0] + outX[1]) / 2, noteY };
}

function compactGeo(data, s) {
  const W = 360;
  const colIn = (W - 2 * M) / Math.max(1, data.inflows.length);
  const colOut = (W - 2 * M) / Math.max(1, data.outflows.length);
  const inLines = Math.max(...data.inflows.map((f) => wrap(f.label, Math.floor(colIn / (s * CHAR))).length), 1) + 1;
  const outLines = Math.max(...data.outflows.map((f) => wrap(f.label, Math.floor(colOut / (s * CHAR))).length), 1) + 1;
  const inTop = M + s;
  const pipeTop = inTop + inLines * lineH(s);
  // Short pipes and a low box: the phone's window is about 280 px, so the drawing must end above its fade.
  // Pipes of 20: with the note on pipe widths under the last words, the drawing still ends inside that window.
  const box = { x: 70, y: pipeTop + 20, w: W - 140, h: 54 };
  const outY = box.y + box.h + 20;
  const note = noteLines(data, W - 2 * M, s, 1);
  const noteY = outY + 8 + s + outLines * lineH(s);
  const graphTop = outY + 8 + outLines * lineH(s) + 18 + noteH(note, s);
  const plot = data.graph ? { x0: 50, x1: W - 18, y0: graphTop + 22, y1: graphTop + 22 + 150 } : null;
  const H = plot ? plot.y1 + 2.6 * s + M : outY + outLines * lineH(s) + M + 10 + noteH(note, s);
  return { W, H, box, plot, colIn, colOut, inTop, pipeTop, outY, note, noteX: W / 2, noteY };
}

export function sheetOf(data, { size = 13 } = {}) {
  const geo = data.compact ? compactGeo(data, size) : wideGeo(data, size);
  return { size: { w: geo.W, h: round(geo.H) }, geo };
}

const rect = (x, y, w, h) => `M${round(x)} ${round(y)}L${round(x + w)} ${round(y)}L${round(x + w)} ${round(y + h)}L${round(x)} ${round(y + h)}Z`;
const valve = (x, y, r, vertical) => (vertical
  ? `M${round(x - r)} ${round(y - r)}L${round(x + r)} ${round(y - r)}L${round(x - r)} ${round(y + r)}L${round(x + r)} ${round(y + r)}Z`
  : `M${round(x - r)} ${round(y - r)}L${round(x + r)} ${round(y + r)}L${round(x + r)} ${round(y - r)}L${round(x - r)} ${round(y + r)}Z`);
const head = (x, y, dx, dy, r) => `M${round(x)} ${round(y)}L${round(x - dx * r - dy * r * 0.7)} ${round(y - dy * r + dx * r * 0.7)}L${round(x - dx * r + dy * r * 0.7)} ${round(y - dy * r - dx * r * 0.7)}Z`;

/**
 * A shown flow is the Flow family's pipe (js/figure/_core/connect.js): its width is its computed rate against the
 * largest (8 to 16), a valve at its middle, a chevron head, beads hidden until the rates change. Its body keeps the id
 * `${id}.pipe`; head, valve, core, trail and beads are `${id}.<part>`. A flow not yet shown stays a pencil line.
 */
function pipeObjects(f, x0, y0, x1, y1, maxRate) {
  const objs = connector({ id: f.id, type: 'flows-into', points: [[x0, y0], [x1, y1]], rate: Math.abs(f.rate), maxRate, provenance: 'computed', ink: f.focus ? 'accent' : undefined });
  return objs.map((o) => {
    if (o.id === `${f.id}.body`) return { ...o, id: `${f.id}.pipe`, ...(f.cut ? { dash: '4 4' } : {}) };
    return o;
  });
}

/** One flow: source or sink, pipe, valve, head, cut mark, words. (x0, y0) is where it starts, (x1, y1) where it ends. */
function flowObjects(f, ends, words, s, maxRate) {
  const [x0, y0, x1, y1] = ends;
  const vertical = x0 === x1;
  const opacity = f.shown ? 1 : 0.5;
  const len = Math.hypot(x1 - x0, y1 - y0); const dx = (x1 - x0) / len; const dy = (y1 - y0) / len;
  const mx = (x0 + x1) / 2; const my = (y0 + y1) / 2;
  const end = { id: `${f.id}.end`, kind: 'dot', x: round(f.inflow ? x0 : x1), y: round(f.inflow ? y0 : y1), r: 5, ink: f.shown ? 'rule' : 'ink-4', opacity };
  const out = f.shown ? [end, ...pipeObjects(f, x0, y0, x1, y1, maxRate)] : [
    end,
    { id: `${f.id}.pipe`, kind: 'line', x: round(x0), y: round(y0), x2: round(x1 - dx * 6), y2: round(y1 - dy * 6), ink: 'ink-4', width: 1.2, opacity },
    { id: `${f.id}.head`, kind: 'path', d: head(x1, y1, dx, dy, 8), ink: 'ink-4', width: 1.4, opacity },
    { id: `${f.id}.valve`, kind: 'path', d: valve(mx, my, 6, vertical), ink: 'ink-4', fill: 'paper-lit', width: 1.3, opacity },
  ];
  if (f.cut) out.push({ id: `${f.id}.cut`, kind: 'path', d: `M${round(mx - 9)} ${round(my - 9)}L${round(mx + 9)} ${round(my + 9)}M${round(mx + 9)} ${round(my - 9)}L${round(mx - 9)} ${round(my + 9)}`, ink: 'b-ink', width: 2.6 });
  if (f.shown) out.push(...words.map((t, i) => ({ id: i ? `${f.id}.label${i + 1}` : `${f.id}.label`, kind: 'text', size: s, ink: i === words.length - 1 && t.num ? 'ink' : 'ink-2', weight: t.num || f.focus ? 700 : 400, ...t.at, text: t.text })));
  // Not yet shown: named quietly in its place (what the pipe is), never its size, which a node may ask.
  else out.push(...words.filter((t) => !t.num).map((t, i) => ({ id: i ? `${f.id}.label${i + 1}` : `${f.id}.label`, kind: 'text', size: s, ink: 'ink-3', weight: 400, ...t.at, text: t.name ?? t.text })));
  return out;
}

function stockObjects(st, box, s, compact) {
  const pad = 6;
  const fillH = Math.max(0, Math.min(1, st.share ?? 0)) * (box.h - 2 * pad);
  const lines = wrap(st.label, Math.floor((box.w - 2 * pad) / (s * CHAR)));
  const out = [
    { id: st.id, kind: 'path', d: rect(box.x, box.y, box.w, box.h), ink: st.focus ? 'accent' : 'ink-2', fill: 'paper-lit', width: st.focus ? 2.4 : 1.6 },
    { id: `${st.id}.fill`, kind: 'path', d: rect(box.x + pad, box.y + box.h - pad - fillH, box.w - 2 * pad, fillH), ink: 'a-wash', fill: 'a-wash', width: 0.5 },
  ];
  const top = box.y + pad + s;
  lines.forEach((text, i) => out.push({ id: i ? `${st.id}.label${i + 1}` : `${st.id}.label`, kind: 'text', x: round(box.x + box.w / 2), y: round(top + i * lineH(s)), text, anchor: 'middle', size: s, weight: 700, ink: 'ink' }));
  if (st.value) out.push({ id: `${st.id}.value`, kind: 'text', x: round(box.x + box.w / 2), y: round(top + lines.length * lineH(s) + (compact ? 2 : 6)), text: st.value, anchor: 'middle', size: s, weight: 400, ink: 'ink-2' });
  return out;
}

// Widths compare the shown flows only: a flow not yet shown never sets the scale (it may be what a node asks).
const shownMax = (data) => maxOf([...data.inflows, ...data.outflows].filter((f) => f.shown));

function wideFlows(data, geo, s) {
  const width = shownMax(data);
  const { box } = geo;
  const out = [];
  data.inflows.forEach((f, i) => {
    const y = round(box.y + ((i + 0.5) * box.h) / data.inflows.length);
    const words = [{ text: `${f.label} ${f.value}`, name: f.label, at: { x: geo.inX[0] - 12, y: round(y + s * 0.35), anchor: 'end' } }];
    out.push(...flowObjects({ ...f, inflow: true }, [geo.inX[0], y, geo.inX[1], y], words, s, width));
  });
  const maxChars = Math.floor((geo.W - geo.outLabelX - M) / (s * CHAR));
  data.outflows.forEach((f, i) => {
    const y = round(box.y + ((i + 0.5) * box.h) / data.outflows.length);
    const lines = wrap(f.label, maxChars);
    const first = y - ((lines.length) * lineH(s)) / 2 + s * 0.8;
    const words = [...lines, f.value].map((text, j) => ({ text, num: j === lines.length, at: { x: geo.outLabelX, y: round(first + j * lineH(s)), anchor: 'start' } }));
    out.push(...flowObjects(f, [geo.outX[0], y, geo.outX[1], y], words, s, width));
  });
  return out;
}

function compactFlows(data, geo, s) {
  const width = shownMax(data);
  const { box } = geo;
  const out = [];
  data.inflows.forEach((f, i) => {
    const x = round(M + (i + 0.5) * geo.colIn);
    const lines = wrap(f.label, Math.floor(geo.colIn / (s * CHAR)));
    const words = [...lines, f.value].map((text, j) => ({ text, num: j === lines.length, at: { x, y: round(geo.inTop + j * lineH(s)), anchor: 'middle' } }));
    out.push(...flowObjects({ ...f, inflow: true }, [x, geo.pipeTop + 6, x, box.y], words, s, width));
  });
  data.outflows.forEach((f, i) => {
    const x = round(M + (i + 0.5) * geo.colOut);
    const lines = wrap(f.label, Math.floor(geo.colOut / (s * CHAR)));
    const words = [...lines, f.value].map((text, j) => ({ text, num: j === lines.length, at: { x, y: round(geo.outY + 8 + s + j * lineH(s)), anchor: 'middle' } }));
    out.push(...flowObjects(f, [x, box.y + box.h, x, geo.outY], words, s, width));
  });
  return out;
}

/** A paper slip under a line of text whose baseline is `y` (its box from y - size to y + size / 3). */
const slip = (id, x, y, w, size) => {
  const t = round(y - size); const b = round(y + size / 3); const l = round(x); const r = round(x + w);
  return { id, kind: 'path', d: `M${l} ${t}L${r} ${t}L${r} ${b}L${l} ${b}Z`, ink: 'paper-lit', fill: 'paper-lit', width: 1 };
};

function graphObjects(g, p, s) {
  const X = (x) => round(p.x0 + (x / g.xMax) * (p.x1 - p.x0));
  const Y = (y) => round(p.y1 - (y / g.yMax) * (p.y1 - p.y0));
  const out = [
    { id: 'axis.x', kind: 'line', x: p.x0, y: p.y1, x2: p.x1, y2: p.y1, ink: 'ink-2', width: 1.2 },
    { id: 'axis.y', kind: 'line', x: p.x0, y: p.y0, x2: p.x0, y2: p.y1, ink: 'ink-2', width: 1.2 },
    { id: 'axis.ytitle', kind: 'text', x: p.x0, y: round(p.y0 - s * 0.9), text: g.yTitle, anchor: 'start', size: s, ink: 'ink-2' },
    { id: 'axis.xtitle', kind: 'text', x: p.x1, y: round(p.y1 + 2.5 * s), text: g.xTitle, anchor: 'end', size: s, ink: 'ink-2' },
  ];
  for (const t of list(g.xTicks)) out.push({ id: `tick.x${t}`, kind: 'text', x: X(t), y: round(p.y1 + 1.25 * s), text: String(t), anchor: 'middle', size: s, ink: 'ink-3' });
  for (const t of list(g.yTicks)) out.push({ id: `tick.y${t}`, kind: 'text', x: round(p.x0 - 6), y: round(Y(t) + s * 0.35), text: String(t), anchor: 'end', size: s, ink: 'ink-3' });
  for (const l of list(g.levels)) out.push({ id: l.id, kind: 'line', x: p.x0, y: Y(l.y), x2: p.x1, y2: Y(l.y), ink: l.ink ?? 'ink-3', width: 1.2, dash: '5 4' });
  for (const m of list(g.marks)) out.push({ id: m.id, kind: 'line', x: X(m.x), y: p.y0, x2: X(m.x), y2: p.y1, ink: 'ink-3', width: 1.2, dash: '3 4' });
  for (const path of list(g.paths)) {
    const d = path.points.map(([x, y], i) => `${i ? 'L' : 'M'}${X(x)} ${Y(y)}`).join('');
    out.push({ id: path.id, kind: 'path', d, ink: path.ink ?? 'accent', width: 2.4, ...(path.dash ? { dash: path.dash } : {}) });
  }
  // The words of the levels and marks stand on a slip of paper over the runs: a run settling on a level passes
  // under its words, never through them (the phone's X13).
  for (const l of list(g.levels)) {
    const x = round(p.x1 - 4); const y = round(Y(l.y) + (l.below ? 1.2 * s : -0.45 * s));
    out.push(slip(`${l.id}.back`, x - String(l.label).length * s * CHAR - 2, y, String(l.label).length * s * CHAR + 4, s));
    out.push({ id: `${l.id}.label`, kind: 'text', x, y, text: l.label, anchor: 'end', size: s, ink: l.ink === 'accent' ? 'accent-ink' : 'ink-2', weight: 700 });
  }
  for (const m of list(g.marks)) out.push({ id: `${m.id}.label`, kind: 'text', x: round(X(m.x) + 5), y: round(p.y1 - 0.6 * s), text: m.label, anchor: 'start', size: s, ink: 'ink-2', weight: 700 });
  return out;
}

/** The note on pipe widths, once a pipe with a width is drawn (a pencil pipe has none). */
function noteObjects(data, geo, s) {
  if (!list(geo.note).length || ![...data.inflows, ...data.outflows].some((f) => f.shown)) return [];
  return geo.note.map((text, i) => ({ id: i ? `note.widths${i + 1}` : 'note.widths', kind: 'text', x: round(geo.noteX), y: round(geo.noteY + i * lineH(s)), text, anchor: 'middle', size: s, ink: 'ink-2', weight: 400 }));
}

/** Where everything sits (the registry's common shape: every figure type exports placesOf and scaleOf). */
export const placesOf = (data, box, { size = 13 } = {}) => sheetOf(data, { size }).geo;
export const scaleOf = placesOf;

export function objectsOf(data, sheet, { size = 13 } = {}) {
  const { geo } = sheet;
  // Pipes first, then the stock over their ends, then the graph.
  return [
    ...(data.compact ? compactFlows(data, geo, size) : wideFlows(data, geo, size)),
    ...stockObjects(data.stock, geo.box, size, data.compact),
    ...noteObjects(data, geo, size),
    ...(data.graph && geo.plot ? graphObjects(data.graph, geo.plot, size) : []),
  ];
}

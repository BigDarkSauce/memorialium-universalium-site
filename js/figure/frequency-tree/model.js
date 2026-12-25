/**
 * Figure type frequency-tree: a whole split into parts, drawn as a natural-frequency tree (note 27, A9).
 * Pure. Each box is a group with its count; each branch is as thick as the group it carries.
 *
 *   data = { compact, title, columns: [{ depth, title }],
 *            boxes: [{ id, parent?, depth, label, value, count, basis?, shown, focus?, hidden?, changed? }],
 *            lines: [{ id, text, focus? }], focal?: boxId, withhold?: boolean }
 *     focal     the question's own group (corner marks); withhold: every branch one thin line (a broken copy)
 *     value   the count as written ("44", or "?" while an act asks it)
 *     shown   false: the box keeps its place in pencil, with a question mark and no words
 *   Wide (wide.js): one column per depth, leaves stacked, a parent level with its children; branches are
 *   Composition bands as thick as their counts, each box carries its share of the whole.
 *   Phone: an indented outline, one row per box in tree order, each child set in under its parent.
 *   Lines (rates, worked shares) sit under the tree.
 *
 *   sheetOf(data, { size })            -> { size: { w, h }, geo }
 *   objectsOf(data, sheet, { size })   -> objects of a mu-fig/1 description
 */
import { wideGeo, wideObjects } from './wide.js';

export const ID = 'frequency-tree';
export const CHAR = 0.56;
const M = 12;
const round = (n) => Math.round(n * 100) / 100 + 0;
const list = (v) => (Array.isArray(v) ? v : []);
const lineH = (s) => round(s * 1.25);

export function wrap(text, maxChars) {
  const out = [];
  for (const word of String(text).split(/\s+/u).filter(Boolean)) {
    const last = out.at(-1);
    if (last !== undefined && `${last} ${word}`.length <= maxChars) out[out.length - 1] = `${last} ${word}`;
    else out.push(word);
  }
  return out.length ? out : [''];
}

const kidsOf = (data) => { const m = new Map(); for (const b of data.boxes) if (b.parent !== undefined) m.set(b.parent, [...(m.get(b.parent) ?? []), b]); return m; };
const rootOf = (data) => data.boxes.find((b) => b.parent === undefined);

/** Tree order: a box, then its children's subtrees, in the order they are listed. */
function inOrder(data) {
  const kids = kidsOf(data); const out = [];
  const walk = (b) => { out.push(b); (kids.get(b.id) ?? []).forEach(walk); };
  const root = rootOf(data);
  if (root) walk(root);
  return out;
}

function compactGeo(data, s) {
  const W = 360; const indent = 16;
  const rows = inOrder(data);
  const chars = (d) => Math.floor((W - 2 * M - d * indent - 12 - 5 * s * CHAR) / (s * CHAR));
  const heights = rows.map((b) => 10 + wrap(b.label, chars(b.depth)).length * lineH(s));
  const at = new Map();
  let y = M + 1.6 * s;
  rows.forEach((b, i) => { at.set(b.id, y); y += heights[i] + 8; });
  const linesTop = y + 0.8 * s;
  const lineRows = list(data.lines).reduce((n, l) => n + wrap(l.text, Math.floor((W - 2 * M) / (s * CHAR))).length, 0);
  const H = linesTop + lineRows * round(s * 1.45) + M;
  const h = new Map(rows.map((b, i) => [b.id, heights[i]]));
  return { W, H, indent, chars, x: (d) => M + d * indent, y: (id) => at.get(id), h: (id) => h.get(id), w: (d) => W - 2 * M - d * indent, linesTop };
}

export function sheetOf(data, { size = 13 } = {}) {
  const geo = data.compact ? compactGeo(data, size) : wideGeo(data, size);
  return { size: { w: geo.W, h: round(geo.H) }, geo };
}

const rect = (x, y, w, h) => `M${round(x)} ${round(y)}L${round(x + w)} ${round(y)}L${round(x + w)} ${round(y + h)}L${round(x)} ${round(y + h)}Z`;

/** One box: its outline, its name (wrapped), its count; in pencil with a question mark when not yet shown. */
function boxObjects(b, x, y, w, h, s, chars, compact) {
  const ink = !b.shown ? 'ink-4' : b.focus ? 'accent' : 'ink-2';
  const out = [{ id: b.id, kind: 'path', d: rect(x, y, w, h), ink, ...(b.shown ? { fill: b.focus ? 'accent-wash' : 'paper-lit' } : { dash: '4 4' }), width: b.focus ? 2.4 : b.shown ? 1.4 : 1 }];
  if (!b.shown) return [...out, { id: `${b.id}.q`, kind: 'text', x: round(x + w / 2), y: round(y + h / 2 + s * 0.35), text: '?', anchor: 'middle', size: s, ink: 'ink-3' }];
  const lines = wrap(b.label, chars);
  if (compact) {
    lines.forEach((t, i) => out.push({ id: i ? `${b.id}.label${i + 1}` : `${b.id}.label`, kind: 'text', x: round(x + 6), y: round(y + 5 + s + i * lineH(s)), text: t, anchor: 'start', size: s, ink: 'ink-2' }));
    out.push({ id: `${b.id}.count`, kind: 'text', x: round(x + w - 6), y: round(y + 5 + s), text: b.value, anchor: 'end', size: s, weight: 700, ink: b.changed ? 'b-ink' : b.focus ? 'accent-ink' : 'ink' });
    return out;
  }
  lines.forEach((t, i) => out.push({ id: i ? `${b.id}.label${i + 1}` : `${b.id}.label`, kind: 'text', x: round(x + w / 2), y: round(y + 4 + s + i * lineH(s)), text: t, anchor: 'middle', size: s, ink: 'ink-2' }));
  out.push({ id: `${b.id}.count`, kind: 'text', x: round(x + w / 2), y: round(y + h - 6), text: b.value, anchor: 'middle', size: round(s * 1.15), weight: 700, ink: b.changed ? 'b-ink' : b.focus ? 'accent-ink' : 'ink' });
  return out;
}

/** A phone branch's width: as thick as its share of the whole, held under 4 (an outline's stem). */
const widthOf = (data) => { const whole = Math.max(1, rootOf(data)?.count ?? 1); return (b) => (b.shown && b.value !== '?' && !data.withhold ? round(1.4 + 9 * Math.sqrt(Math.max(0, b.count) / whole)) : 1); };

function compactObjects(data, geo, s) {
  const out = [];
  const width = widthOf(data);
  const byId = new Map(data.boxes.map((b) => [b.id, b]));
  out.push({ id: 'col.0', kind: 'text', x: M, y: round(M + s * 0.6), text: wrap(data.title, Math.floor((geo.W - 2 * M) / (s * CHAR)))[0], anchor: 'start', size: s, ink: 'ink-3', weight: 700 });
  for (const b of data.boxes) {
    if (b.parent === undefined || !byId.has(b.parent)) continue;
    const p = byId.get(b.parent);
    const x0 = geo.x(p.depth) + geo.indent / 2; const y0 = geo.y(p.id) + geo.h(p.id);
    const y1 = geo.y(b.id) + Math.min(geo.h(b.id) / 2, 14); const x1 = geo.x(b.depth);
    out.push({ id: `${b.id}.edge`, kind: 'path', d: `M${round(x0)} ${round(y0)}L${round(x0)} ${round(y1)}L${round(x1)} ${round(y1)}`, ink: !b.shown ? 'ink-4' : b.focus ? 'accent' : 'rule', width: Math.min(width(b), 4), ...(b.shown ? {} : { dash: '4 4' }) });
  }
  for (const b of data.boxes) out.push(...boxObjects(b, geo.x(b.depth), geo.y(b.id), geo.w(b.depth), geo.h(b.id), s, geo.chars(b.depth), true));
  return out;
}

function lineObjects(data, geo, s) {
  // Every line is written whole, wrapped to the sheet: a line cut at the edge said less than it should (X14).
  const maxChars = Math.floor((geo.W - 2 * M) / (s * CHAR));
  const step = data.compact ? round(s * 1.45) : lineH(s);
  const out = []; let row = 0;
  for (const l of list(data.lines)) {
    wrap(l.text, maxChars).forEach((t, i) => {
      out.push({ id: i ? `line.${l.id}.${i + 1}` : `line.${l.id}`, kind: 'text', x: M, y: round(geo.linesTop + s + row * step), text: t, anchor: 'start', size: s, weight: l.focus ? 700 : 400, ink: l.focus ? 'accent-ink' : 'ink-2' });
      row += 1;
    });
  }
  return out;
}

/** Where everything sits (the registry's common shape: every figure type exports placesOf and scaleOf). */
export const placesOf = (data, box, { size = 13 } = {}) => sheetOf(data, { size }).geo;
export const scaleOf = placesOf;

export function objectsOf(data, sheet, { size = 13 } = {}) {
  const { geo } = sheet;
  return [...(data.compact ? compactObjects(data, geo, size) : wideObjects(data, geo, size)), ...lineObjects(data, geo, size)];
}

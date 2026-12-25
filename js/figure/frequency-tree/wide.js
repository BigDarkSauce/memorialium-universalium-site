/**
 * Figure type frequency-tree, the wide sheet (pattern A9) in the connector grammar (docs/research/38, 43 "A9-A12").
 * Pure. One column per split; each group a one-line box (its name left, its count right) with its share of the
 * whole drawn along its foot (instruments/share.js); each branch a Composition relation ("is part of"): a band as
 * thick as its count, the bands of one split stacked where they leave their whole, so they add up to it, and one
 * diamond where the whole is divided.
 *
 *   wideGeo(data, s)            -> geometry (W, H, bw, bh, x(depth), y(id), linesTop, rows)
 *   wideObjects(data, geo, s)   -> mu-fig/1 objects
 *
 * A count not yet shown or asked is a pencil hairline: a width never gives an answer away. While a copy of the
 * tree is being checked for a broken split (`withhold`), every band is one thin line: their widths would show
 * which split does not add up.
 */
import { headFor } from '../_core/connect.js';
import { placePicture } from '../_core/node.js';
import { shareBar, bandWidth } from '../_core/instruments/share.js';

export const CHAR = 0.56;
const M = 12;
const GAP = 40;          // between columns: the diamond, the band's turn
const ROW_GAP = 9;
const LABEL_MAX = 18;    // characters a box's name runs to before it wraps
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

export const kidsOf = (data) => { const m = new Map(); for (const b of data.boxes) if (b.parent !== undefined) m.set(b.parent, [...(m.get(b.parent) ?? []), b]); return m; };
export const rootOf = (data) => data.boxes.find((b) => b.parent === undefined);
const countW = (b, s) => String(b.value).length * s * 1.1 * CHAR;

export function wideGeo(data, s) {
  const depth = Math.max(0, ...data.boxes.map((b) => b.depth));
  const cw = Math.max(...data.boxes.map((b) => countW(b, s)));
  const longest = Math.max(4, ...data.boxes.map((b) => Math.min(LABEL_MAX, String(b.label).length)));
  const bw = Math.ceil(Math.min(200, Math.max(116, longest * s * CHAR + cw + 26)));
  const chars = Math.max(6, Math.floor((bw - 26 - cw) / (s * CHAR) + 1e-6));
  const nLines = Math.max(1, ...data.boxes.map((b) => wrap(b.label, chars).length));
  const bh = round(5 + nLines * lineH(s) + 9);
  const W = round(2 * M + (depth + 1) * bw + depth * GAP);
  const colChars = Math.floor((bw + GAP - 8) / (s * CHAR));
  const colLines = Math.max(1, ...list(data.columns).map((c) => wrap(c.title, colChars).length));
  const top = M + colLines * lineH(s) + 8;
  const kids = kidsOf(data);
  const at = new Map(); let row = 0;
  const place = (b) => {
    const c = kids.get(b.id) ?? [];
    if (!c.length) { at.set(b.id, top + row * (bh + ROW_GAP)); row += 1; return at.get(b.id); }
    const ys = c.map(place);
    at.set(b.id, (Math.min(...ys) + Math.max(...ys)) / 2);
    return at.get(b.id);
  };
  const root = rootOf(data);
  if (root) place(root);
  const treeBottom = top + Math.max(1, row) * (bh + ROW_GAP) - ROW_GAP;
  const linesTop = treeBottom + 1.4 * s;
  const lineChars = Math.floor((W - 2 * M) / (s * CHAR));
  const rows = list(data.lines).map((l) => wrap(l.text, lineChars));
  const H = round(linesTop + rows.reduce((n, r) => n + r.length, 0) * lineH(s) + M);
  return { W, H, bw, bh, chars, colChars, lineChars, rows, x: (d) => M + d * (bw + GAP), y: (id) => at.get(id), linesTop };
}

const rect = (x, y, w, h) => `M${round(x)} ${round(y)}L${round(x + w)} ${round(y)}L${round(x + w)} ${round(y + h)}L${round(x)} ${round(y + h)}Z`;
const known = (b) => b.shown && b.value !== '?';

/** One group: its outline, name, count and share of the whole; in pencil with a question mark when not yet shown. */
function boxObjects(b, x, y, geo, s, whole) {
  const { bw, bh } = geo;
  const ink = !b.shown ? 'ink-4' : b.focus ? 'accent' : 'ink-2';
  const out = [{ id: b.id, kind: 'path', d: rect(x, y, bw, bh), ink, ...(b.shown ? { fill: b.focus ? 'accent-wash' : 'paper-lit' } : { dash: '4 4' }), width: b.focus ? 2.4 : b.shown ? 1.4 : 1 }];
  if (!b.shown) return [...out, { id: `${b.id}.q`, kind: 'text', x: round(x + bw / 2), y: round(y + bh / 2 + s * 0.35), text: '?', anchor: 'middle', size: s, ink: 'ink-3' }];
  wrap(b.label, geo.chars).forEach((t, i) => out.push({ id: i ? `${b.id}.label${i + 1}` : `${b.id}.label`, kind: 'text', x: round(x + 7), y: round(y + 5 + s + i * lineH(s)), text: t, anchor: 'start', size: s, ink: 'ink-2' }));
  out.push({ id: `${b.id}.count`, kind: 'text', x: round(x + bw - 7), y: round(y + 5 + s), text: b.value, anchor: 'end', size: round(s * 1.1), weight: 700, ink: b.changed ? 'b-ink' : b.focus ? 'accent-ink' : 'ink' });
  const pic = pictureOf(b, whole, bw - 14);
  if (pic) out.push(...placePicture(b.id, pic, { x: x + 7, y: y + bh - 7, w: bw - 14, h: 3 }));
  if (b.focal) {
    // The question's own group: four corner marks outside the box (never its fill: that is the node's focus).
    const o = 3.5; const k = 9; const [x0, y0, x1, y1] = [x - o, y - o, x + bw + o, y + bh + o];
    const d = `M${round(x0)} ${round(y0 + k)}L${round(x0)} ${round(y0)}L${round(x0 + k)} ${round(y0)}M${round(x1 - k)} ${round(y0)}L${round(x1)} ${round(y0)}L${round(x1)} ${round(y0 + k)}M${round(x1)} ${round(y1 - k)}L${round(x1)} ${round(y1)}L${round(x1 - k)} ${round(y1)}M${round(x0 + k)} ${round(y1)}L${round(x0)} ${round(y1)}L${round(x0)} ${round(y1 - k)}`;
    out.push({ id: `${b.id}.focal`, kind: 'path', d, ink: 'ink', width: 2 });
  }
  return out;
}

/** The group's picture: its count against the whole (to scale), or null while its count is not shown. */
export function pictureOf(b, whole, w = 60) {
  if (!known(b) || !(whole > 0) || !Number.isInteger(b.count) || b.count < 0 || b.count > whole) return null;
  return shareBar({ part: b.count, whole, w, h: 3, name: b.id, quoted: b.basis === 'stated' });
}

/** The bands of one split: where each leaves its whole, how thick, where it turns. */
function bandsOf(parent, kids, geo, s, data, whole) {
  const K = Math.min(22, geo.bh - 6);
  const x0 = geo.x(parent.depth) + geo.bw; const y0 = geo.y(parent.id) + geo.bh / 2;
  const w = kids.map((b) => (!known(b) ? 1 : data.withhold ? 1.6 : bandWidth(b.count, whole, { max: K })));
  const T = w.reduce((a, v) => a + v, 0) + 1.2 * (kids.length - 1);
  let at = y0 - T / 2;
  const ys = w.map((v) => { const c = at + v / 2; at += v + 1.2; return round(c); });
  const target = kids.map((b) => round(geo.y(b.id) + geo.bh / 2));
  // A band turns towards its child; bands that turn the same way turn in order, so none crosses another.
  const up = kids.map((b, i) => i).filter((i) => target[i] < ys[i]);
  const down = kids.map((b, i) => i).filter((i) => target[i] >= ys[i]).reverse();
  const turn = new Map([...up.map((i, k) => [i, k]), ...down.map((i, k) => [i, k])]);
  return kids.map((b, i) => ({ b, width: round(w[i]), points: [[round(x0 + 2), ys[i]], [round(x0 + 16 + turn.get(i) * 5), ys[i]], [round(x0 + 16 + turn.get(i) * 5), target[i]], [round(geo.x(b.depth)), target[i]]] }));
}

export function wideObjects(data, geo, s) {
  const out = [];
  const whole = rootOf(data)?.count ?? 0;
  for (const c of list(data.columns)) {
    wrap(c.title, geo.colChars).forEach((t, i) => out.push({ id: i ? `col.${c.depth}.${i + 1}` : `col.${c.depth}`, kind: 'text', x: round(geo.x(c.depth) + geo.bw / 2), y: round(M + s + i * lineH(s)), text: t, anchor: 'middle', size: s, ink: 'ink-3', weight: 700 }));
  }
  const byId = new Map(data.boxes.map((b) => [b.id, b]));
  for (const [pid, kids] of kidsOf(data)) {
    const p = byId.get(pid);
    if (!p) continue;
    for (const { b, width, points } of bandsOf(p, kids, geo, s, data, whole)) {
      const ink = !b.shown ? 'ink-4' : b.focus ? 'accent' : b.changed ? 'b-ink' : 'rule';
      out.push({ id: `${b.id}.edge`, kind: 'path', d: `M${points.map(([x, y]) => `${x} ${y}`).join('L')}`, ink, width, ...(b.shown ? {} : { dash: '4 4' }) });
    }
    if (p.shown && kids.some((b) => b.shown)) {
      // One diamond where the whole is divided: every band of the split "is part of" it (shared-target style).
      const x0 = geo.x(p.depth) + geo.bw; const y0 = round(geo.y(p.id) + geo.bh / 2);
      out.push({ id: `${p.id}.whole`, ...headFor('part-of', [[x0 + 12, y0], [x0, y0]], { size: 13 }) });
    }
  }
  for (const b of data.boxes) out.push(...boxObjects({ ...b, focal: b.id === data.focal }, geo.x(b.depth), geo.y(b.id), geo, s, whole));
  return out;
}

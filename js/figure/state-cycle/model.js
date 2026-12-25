/**
 * Figure type state-cycle: a working cycle on two state axes, as a thermodynamics text draws it on T–s axes.
 * Temperature runs up from absolute zero, so the area under a leg is the heat it carries and the area inside the
 * loop is the net work. Corners are numbered dots; legs are arrows round the loop with their words outside it;
 * a leg not yet shown is a faint pencil line with no words, so nothing moves when it arrives. Pure.
 *
 *   data = { compact, xLabel, yLabel, yMax, yTicks: [{ v, label }], xMarks: [{ v, label }], key?: [{ id, text }],
 *            corners: [{ id, label, x, y, shown, focus?, value?, hidden? }],
 *            legs: [{ id, from, to, label, shown, focus? }],
 *            areas: [{ id, shown, ink: 'a'..'e'|'accent', poly: [[x, y]...], label }],
 *            readouts: [{ id, text, focus? }] }
 *   x and y are in the model's units (s, T); poly corners too. The loop spans the plot between margins as wide as
 *   the words of its two side legs; the wide sheet's right column holds the key, then the readouts.
 *
 *   sheetOf(data, { size }) -> { size: { w, h }, geo }     objectsOf(data, sheet, { size }) -> mu-fig/1 objects
 */
import { connector } from '../_core/connect.js';
import { placePicture } from '../_core/node.js';

export const ID = 'state-cycle';
const round = (n) => Math.round(n * 100) / 100 + 0;
const list = (v) => (Array.isArray(v) ? v : []);
const CHAR = 0.56;
const M = 14;
const lineH = (s) => round(s * 1.3);
/** The key column holds 208 units: at the laptop's text size (15) that is 24 characters, Russian included. */
const KEY_CHARS = 24;

export function wrap(text, maxChars) {
  const out = [];
  for (const word of String(text).split(/\s+/u).filter(Boolean)) {
    const last = out.at(-1);
    if (last !== undefined && `${last} ${word}`.length <= maxChars) out[out.length - 1] = `${last} ${word}`;
    else out.push(word);
  }
  return out.length ? out : [''];
}

function geoOf(data, s) {
  const tickW = Math.max(3, ...list(data.yTicks).map((t) => String(t.label).length)) * s * CHAR + 8;
  if (data.compact) {
    const W = 360;
    const px0 = round(M + s + 6 + tickW);
    const readH = list(data.readouts).length * lineH(s) + (list(data.readouts).length ? 10 : 0);
    // Room above the loop for its top words and beside it for the side words, inside the plot.
    return { W, px0, px1: W - M, py0: M + 2 * lineH(s) + 6, ph: 236, readX: M, readH, labelChars: 13, compact: true };
  }
  const W = 800;
  const px0 = round(M + s + 10 + tickW);
  const readH = 0;
  return { W, px0, px1: 548, py0: M + 2 * lineH(s) + 8, ph: 340, readX: 578, readH, labelChars: 18, compact: false };
}

export function sheetOf(data, { size = 13 } = {}) {
  const geo = geoOf(data, size);
  const py1 = geo.py0 + geo.ph;
  const below = py1 + 10 + size + 6 + lineH(size) + 6;
  const keyH = list(data.key).length * (2 * lineH(size) + 6) + 10 + size;
  const readBottom = geo.compact ? below + geo.readH : Math.max(below, geo.py0 + keyH + list(data.readouts).length * (2 * lineH(size) + 8));
  return { size: { w: geo.W, h: round(readBottom + M) }, geo: { ...geo, py1 } };
}

/**
 * A leg by its law (docs/research/43 "A4-A8"): a leg that exchanges heat (an isotherm) is a Transformation, filled
 * head; a reversible adiabat, which carries no heat (no area under it), is an Order chevron: the state passes on.
 * The leg's own words name the law. Body `${leg}.line`, head `${leg}.head`; trail and pulse hidden until a run.
 */
export const LEG_TYPE = Object.freeze({ isothermal: 'transitions-to', adiabatic: 'before' });
function legConnector(leg, points, s) {
  const type = LEG_TYPE[leg.law] ?? 'transitions-to';
  const objs = connector({ id: leg.id, type, points, size: Math.max(11, s * 0.85), ink: leg.focus ? 'accent' : undefined, quietMid: true });
  return objs
    .filter((o) => !o.id.endsWith('.stamp'))
    .map((o) => (o.id === `${leg.id}.body` ? { ...o, id: `${leg.id}.line`, width: leg.focus ? 2.6 : o.width } : o.id === `${leg.id}.trail` ? { ...o, shown: Boolean(leg.ran) } : o));
}
const polyPath = (pts) => `M${pts.map(([x, y]) => `${round(x)} ${round(y)}`).join('L')}Z`;

function axisObjects(data, geo, s, X, Y) {
  const out = [
    { id: 'axis.y', kind: 'line', x: geo.px0, y: geo.py0 - 6, x2: geo.px0, y2: geo.py1, ink: 'ink-2', width: 1.2 },
    { id: 'axis.x', kind: 'line', x: geo.px0, y: geo.py1, x2: geo.px1, y2: geo.py1, ink: 'ink-2', width: 1.2 },
    { id: 'axis.ylabel', kind: 'text', x: geo.px0 - 4, y: round(geo.py0 - 12), text: data.yLabel, anchor: 'start', size: s, ink: 'ink-2' },
    { id: 'axis.xlabel', kind: 'text', x: geo.px1, y: round(geo.py1 + 10 + s + 6 + lineH(s)), text: data.xLabel, anchor: 'end', size: s, ink: 'ink-2' },
  ];
  list(data.yTicks).forEach((t, i) => {
    out.push({ id: `ytick${i}`, kind: 'line', x: geo.px0 - 5, y: Y(t.v), x2: geo.px0, y2: Y(t.v), ink: 'ink-2', width: 1 });
    out.push({ id: `ytick${i}.label`, kind: 'text', x: geo.px0 - 8, y: round(Y(t.v) + s * 0.35), text: String(t.label), anchor: 'end', size: s, ink: 'ink-2' });
  });
  list(data.xMarks).forEach((t, i) => {
    out.push({ id: `xmark${i}`, kind: 'line', x: X(t.v), y: geo.py1, x2: X(t.v), y2: geo.py1 + 5, ink: 'ink-2', width: 1 });
    out.push({ id: `xmark${i}.label`, kind: 'text', x: X(t.v), y: round(geo.py1 + 8 + s), text: String(t.label), anchor: 'middle', size: s, ink: 'ink-2' });
  });
  return out;
}

function areaObjects(data, geo, s, X, Y) {
  const out = [];
  for (const a of list(data.areas).filter((x) => x.shown)) {
    const pts = list(a.poly).map(([x, y]) => [X(x), Y(y)]);
    const fill = a.ink === 'accent' ? 'accent-wash' : `${a.ink}-wash`;
    const ink = a.ink === 'accent' ? 'accent' : `${a.ink}-ink`;
    out.push({ id: `${a.id}.area`, kind: 'path', d: polyPath(pts), ink, fill, width: a.focus ? 2.4 : 0.8, opacity: 0.9 });
    if (a.label) {
      const cx = pts.reduce((m, p) => m + p[0], 0) / pts.length;
      const ys = pts.map((p) => p[1]);
      const cy = (Math.min(...ys) + Math.max(...ys)) / 2;
      const lines = wrap(a.label, geo.compact ? 14 : 22);
      lines.forEach((t, i) => out.push({ id: i ? `${a.id}.label${i + 1}` : `${a.id}.label`, kind: 'text', x: round(cx), y: round(cy + s * 0.35 + (i - (lines.length - 1) / 2) * lineH(s)), text: t, anchor: 'middle', size: s, weight: 700, ink: a.ink === 'accent' ? 'accent-ink' : `${a.ink}-ink` }));
    }
  }
  return out;
}

function legObjects(data, geo, s, X, Y, centre) {
  const out = [];
  const at = new Map(list(data.corners).map((c) => [c.id, c]));
  for (const leg of list(data.legs)) {
    const a = at.get(leg.from); const b = at.get(leg.to);
    if (!a || !b) continue;
    const x1 = X(a.x); const y1 = Y(a.y); const x2 = X(b.x); const y2 = Y(b.y);
    if (!leg.shown) { out.push({ id: `${leg.id}.line`, kind: 'line', x: x1, y: y1, x2, y2, ink: 'ink-4', width: 1, dash: '4 4', opacity: 0.7 }); continue; }
    const len = Math.hypot(x2 - x1, y2 - y1) || 1;
    const dx = (x2 - x1) / len; const dy = (y2 - y1) / len;
    const mx = (x1 + x2) / 2; const my = (y1 + y2) / 2;
    out.push(...legConnector(leg, [[x1 + dx * 7, y1 + dy * 7], [x2 - dx * 7, y2 - dy * 7]], s));
    // Words outside the loop: along the leg's normal that points away from the loop's centre, so a slanted leg
    // (a moved corner) is not written over.
    let nx = -dy; let ny = dx;
    if (nx * (mx - centre.x) + ny * (my - centre.y) < 0) { nx = -nx; ny = -ny; }
    const side = Math.abs(nx) > 0.3;
    const lines = wrap(leg.label, geo.labelChars);
    // Words above or below a leg whose nearest line is longer than the leg would cover the corners' numbers at its
    // ends: they stand past the numbers' row instead (the lines beyond the nearest are past that row already).
    const near = (ny < 0 ? lines.at(-1) : lines[0]) ?? '';
    const clear = !side && near.length * s * CHAR + 4 > len - 24 ? (ny < 0 ? s * 1.4 + 10 : s + 10) : 0;
    const reach = clear || (side && Math.abs(ny) > 0.3 ? 22 : 12);
    const lk = leg.focus ? 'accent-ink' : 'ink';
    lines.forEach((t, i) => {
      const n = lines.length;
      const bx = mx + nx * reach; const by = my + ny * reach;
      const y = side ? by + s * 0.35 + (i - (n - 1) / 2) * lineH(s) : ny < 0 ? by - (n - 1 - i) * lineH(s) : by + s + i * lineH(s) - 2;
      const anchor = side ? (nx < 0 ? 'end' : 'start') : 'middle';
      const x = round(side ? bx : mx); const w = t.length * s * CHAR + 4;
      const left = anchor === 'end' ? x - w + 2 : anchor === 'middle' ? x - w / 2 : x - 2;
      // A slip of paper under the words: an area's edge passes under them, never through (X13).
      out.push({ id: i ? `${leg.id}.back${i + 1}` : `${leg.id}.back`, kind: 'path', d: `M${round(left)} ${round(y - s)}L${round(left + w)} ${round(y - s)}L${round(left + w)} ${round(y + s / 3)}L${round(left)} ${round(y + s / 3)}Z`, ink: 'paper-lit', fill: 'paper-lit', width: 1 });
      out.push({ id: i ? `${leg.id}.label${i + 1}` : `${leg.id}.label`, kind: 'text', x, y: round(y), text: t, anchor, size: s, weight: leg.focus ? 700 : 400, ink: lk });
    });
  }
  return out;
}

function cornerObjects(data, s, X, Y, centre, geo) {
  const out = [];
  for (const c of list(data.corners)) {
    const x = X(c.x); const y = Y(c.y);
    if (!c.shown) { out.push({ id: `c${c.id}.dot`, kind: 'dot', x, y, r: 3, ink: 'ink-4', opacity: 0.6 }); continue; }
    const ink = c.focus ? 'accent' : 'ink';
    out.push({ id: `c${c.id}.dot`, kind: 'dot', x, y, r: c.focus ? 5.5 : 4.5, ink });
    // The corner's number stands diagonally outside the loop.
    const ux = Math.sign(x - centre.x) || 1; const uy = Math.sign(y - centre.y) || 1;
    out.push({ id: `c${c.id}.label`, kind: 'text', x: round(x + ux * 9), y: round(y + (uy > 0 ? s + 4 : -7)), text: String(c.label), anchor: ux > 0 ? 'start' : 'end', size: s, weight: 700, ink: c.focus ? 'accent-ink' : 'ink' });
    if (c.value !== undefined) out.push({ id: `c${c.id}.value`, kind: 'text', x: round(x + ux * (9 + s * CHAR * 2)), y: round(y + (uy > 0 ? s + 4 : -7)), text: String(c.value), anchor: ux > 0 ? 'start' : 'end', size: s, weight: c.hidden ? 700 : 400, ink: c.hidden ? 'accent-ink' : 'ink-2' });
    // The focal corner (the one the question asks or moves) is ringed; its accent focus stays the node's own.
    if (data.focal === c.id) out.push({ id: `c${c.id}.focal`, kind: 'path', d: ring(x, y, 9.5), ink: 'ink', width: 2.6 });
    // The corner's picture on the row of its number, past its words: its temperature column and its place in s.
    if (c.picture && !geo.compact) {
      const reach = 9 + s * CHAR * 2 + (c.value !== undefined ? String(c.value).length * s * CHAR + 4 : 0) + 6;
      const row = uy > 0 ? y + s + 4 : y - 7;
      const slot = { x: round(ux > 0 ? x + reach : x - reach - PIC), y: round(row - PIC + 4), w: PIC, h: PIC };
      out.push(...placePicture(`c${c.id}`, c.picture, slot));
    }
  }
  return out;
}
const PIC = 26;
const ring = (x, y, r) => `M${round(x + r)} ${round(y)}C${round(x + r)} ${round(y + r * 0.55)} ${round(x + r * 0.55)} ${round(y + r)} ${round(x)} ${round(y + r)}C${round(x - r * 0.55)} ${round(y + r)} ${round(x - r)} ${round(y + r * 0.55)} ${round(x - r)} ${round(y)}C${round(x - r)} ${round(y - r * 0.55)} ${round(x - r * 0.55)} ${round(y - r)} ${round(x)} ${round(y - r)}C${round(x + r * 0.55)} ${round(y - r)} ${round(x + r)} ${round(y - r * 0.55)} ${round(x + r)} ${round(y)}Z`;

function readoutObjects(data, geo, s) {
  const out = [];
  const rows = list(data.readouts);
  if (geo.compact) {
    let y = geo.py1 + 10 + s + 6 + lineH(s) + 10 + s;
    for (const r of rows) {
      out.push({ id: `${r.id}.read`, kind: 'text', x: geo.readX, y: round(y), text: r.text, anchor: 'start', size: s, weight: r.focus ? 700 : 400, ink: r.focus ? 'accent-ink' : 'ink' });
      y += lineH(s);
    }
    return out;
  }
  let y = geo.py0 + s;
  // The wide sheet's column opens with a key of the laws, so it is never an empty band.
  for (const k of list(data.key)) {
    wrap(k.text, KEY_CHARS).forEach((t, i) => {
      out.push({ id: i ? `${k.id}.key${i + 1}` : `${k.id}.key`, kind: 'text', x: geo.readX, y: round(y), text: t, anchor: 'start', size: s, ink: 'ink-2' });
      y += lineH(s);
    });
    y += 6;
  }
  if (list(data.key).length) {
    out.push({ id: 'key.rule', kind: 'line', x: geo.readX, y: round(y), x2: geo.W - M, y2: round(y), ink: 'rule', width: 1 });
    y += 10 + s;
  }
  for (const r of rows) {
    wrap(r.text, KEY_CHARS - 2).forEach((t, i) => {
      out.push({ id: i ? `${r.id}.read${i + 1}` : `${r.id}.read`, kind: 'text', x: geo.readX, y: round(y), text: t, anchor: 'start', size: s, weight: r.focus ? 700 : 400, ink: r.focus ? 'accent-ink' : 'ink' });
      y += lineH(s);
    });
    y += 8;
  }
  return out;
}

export function objectsOf(data, sheet, { size = 13 } = {}) {
  const { geo } = sheet;
  const cs = list(data.corners);
  // The loop sits between margins as wide as the words of its side legs, so no word reaches the axis or the edge.
  const xs = cs.map((c) => c.x);
  const lo = Math.min(...xs); const hi = Math.max(...xs);
  const need = (x) => Math.max(0, ...list(data.legs).filter((l) => l.shown).flatMap((l) => {
    const a = cs.find((c) => c.id === l.from); const b = cs.find((c) => c.id === l.to);
    // A side leg at that edge, or a slanted one that ends there (a corner moved off the loop writes its words
    // beside the slant, toward the edge: the phone cut them at the sheet's side, X14).
    const steep = a && b && Math.abs(a.y - b.y) / (data.yMax || 1) > (Math.abs(a.x - b.x) / ((hi - lo) || 1)) * 0.6;
    const edge = a && b && (a.x === b.x ? a.x === x : (a.x === x || b.x === x) && steep);
    return edge ? wrap(l.label, geo.labelChars).map((t) => t.length * size * CHAR + (a.x === b.x ? 12 : 22) + 8) : [];
  }));
  const L = Math.max(36, need(lo)); const R = Math.max(36, need(hi));
  const X = (v) => round(geo.px0 + L + ((v - lo) / ((hi - lo) || 1)) * (geo.px1 - geo.px0 - L - R));
  const Y = (v) => round(geo.py1 - (v / (data.yMax || 1)) * geo.ph);
  const centre = { x: cs.reduce((m, c) => m + X(c.x), 0) / (cs.length || 1), y: cs.reduce((m, c) => m + Y(c.y), 0) / (cs.length || 1) };
  return [
    ...areaObjects(data, geo, size, X, Y),
    ...axisObjects(data, geo, size, X, Y),
    ...legObjects(data, geo, size, X, Y, centre),
    ...cornerObjects(data, size, X, Y, centre, geo),
    ...readoutObjects(data, geo, size),
  ];
}

/** Where everything sits (the registry's common shape: every figure type exports placesOf and scaleOf). */
export const placesOf = (data, box, { size = 13 } = {}) => sheetOf(data, { size }).geo;
export const scaleOf = placesOf;

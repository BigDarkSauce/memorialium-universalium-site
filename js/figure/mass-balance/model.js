/**
 * Figure type mass-balance: a mass followed through a transformation, drawn as rows of bars on one scale. A bar
 * is as long as its mass; a product's bar is made of the parts it came from, each part starting where the bar it
 * came from would put it, so the carbon in the gas lines up under the carbon in the fuel and the oxygen under the
 * oxygen taken from the air. Below, the reaction and its weights. Pure.
 *
 *   data = { compact, max, rows, equation }
 *     row       { id, label, value, shown, focus?, hidden?, note?, parts: [{ id, at, mass, ink }] }
 *               at and mass in the model's mass unit; ink a letter ink ('a'..'e'): stroke <ink>-ink, fill <ink>-wash
 *               shown false: a pencil outline with no words; hidden: the row is asked, so no bar and a "?"
 *     equation  null | { shown, focus?, top, weights }
 *   Every row keeps its place whether shown or not.
 *
 *   sheetOf(data, { size }) -> { size: { w, h }, geo }     objectsOf(data, sheet, { size }) -> mu-fig/1 objects
 */
import { connector } from '../_core/connect.js';

export const ID = 'mass-balance';
const LINK_COL = 140;
const round = (n) => Math.round(n * 100) / 100 + 0;
const list = (v) => (Array.isArray(v) ? v : []);
const CHAR = 0.56;
const M = 14;
const lineH = (s) => round(s * 1.3);
const BAR = 18;
const BAR_C = 14;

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
  if (data.compact) {
    const W = 360;
    const x0 = M; const x1 = W - M;
    const labelChars = Math.floor((W - 2 * M - 10 * s * CHAR) / (s * CHAR));
    const rows = list(data.rows).map((r) => wrap(r.label, labelChars).length);
    // Short rows: the phone's stage is about 280 px, so the whole ledger should nearly fit in it.
    const rowH = list(data.rows).map((r, i) => rows[i] * lineH(s) + 4 + BAR_C + 10 + (r.note ? s + 4 : 0));
    return { W, x0, x1, labelChars, rowH, top: M, compact: true };
  }
  const W = 800;
  const labelChars = Math.floor(232 / (s * CHAR));
  const rows = list(data.rows).map((r) => wrap(r.label, labelChars).length);
  const rowH = rows.map((n) => Math.max(BAR + 20 + s + 4, (n + 1) * lineH(s) + 14));
  // The label column is as wide as its longest line, so no empty band stands left of the words.
  const longest = Math.max(6, ...list(data.rows).flatMap((r) => [...wrap(r.label, labelChars), String(r.value ?? '')].map((t) => t.length)));
  const x0 = round(M + longest * s * CHAR + 18);
  // A right column holds the steps' lanes (three) and their rules, so no line crosses a bar.
  return { W, x0, x1: W - M - 6 - LINK_COL, labelChars, rowH, top: M + 6, compact: false };
}

export function sheetOf(data, { size = 13 } = {}) {
  const geo = geoOf(data, size);
  const rowsH = geo.rowH.reduce((a, b) => a + b, 0);
  const eqH = data.equation ? 2 * lineH(size) + (geo.compact ? 18 : 30) : 0;
  return { size: { w: geo.W, h: round(geo.top + rowsH + eqH + M) }, geo };
}

const rect = (x, y, w, h) => `M${round(x)} ${round(y)}L${round(x + w)} ${round(y)}L${round(x + w)} ${round(y + h)}L${round(x)} ${round(y + h)}Z`;

function partObject(p, row, X, y, h = BAR) {
  const w = Math.max(3, X(p.mass) - X(0));
  const base = { id: p.id, kind: 'path', d: rect(X(p.at), y, w, h) };
  if (!row.shown) return { ...base, ink: 'ink-4', width: 1, dash: '4 3', opacity: 0.6 };
  if (row.hidden) return { ...base, ink: 'accent', width: 1.4, dash: '5 4' };
  return { ...base, ink: `${p.ink}-ink`, fill: `${p.ink}-wash`, width: row.focus ? 2.2 : 1.2 };
}

function rowObjects(row, geo, s, y, X) {
  const out = [];
  const lines = wrap(row.label, geo.labelChars);
  const ink = row.focus ? 'accent-ink' : 'ink';
  if (geo.compact) {
    const barY = y + lines.length * lineH(s) + 4;
    if (row.shown) {
      lines.forEach((t, i) => out.push({ id: i ? `${row.id}.label${i + 1}` : `${row.id}.label`, kind: 'text', x: geo.x0, y: round(y + s + i * lineH(s)), text: t, anchor: 'start', size: s, weight: row.focus ? 700 : 400, ink }));
      out.push({ id: `${row.id}.value`, kind: 'text', x: geo.x1, y: round(y + s), text: row.value, anchor: 'end', size: s, weight: 700, ink: row.hidden ? 'accent-ink' : 'ink' });
    }
    for (const p of list(row.parts)) out.push(partObject(p, row, X, barY, BAR_C));
    if (row.shown && row.note) out.push({ id: `${row.id}.note`, kind: 'text', x: geo.x0, y: round(barY + BAR_C + s + 2), text: row.note, anchor: 'start', size: s, ink: 'ink-2' });
    return out;
  }
  const barY = y + 6;
  if (row.shown) {
    lines.forEach((t, i) => out.push({ id: i ? `${row.id}.label${i + 1}` : `${row.id}.label`, kind: 'text', x: geo.x0 - 16, y: round(barY + s * 0.95 + i * lineH(s)), text: t, anchor: 'end', size: s, weight: row.focus ? 700 : 400, ink }));
    out.push({ id: `${row.id}.value`, kind: 'text', x: geo.x0 - 16, y: round(barY + s * 0.95 + lines.length * lineH(s)), text: row.value, anchor: 'end', size: s, weight: 700, ink: row.hidden ? 'accent-ink' : 'ink' });
    if (row.note) out.push({ id: `${row.id}.note`, kind: 'text', x: geo.x0, y: round(barY + BAR + s + 4), text: row.note, anchor: 'start', size: s, ink: 'ink-2' });
  }
  for (const p of list(row.parts)) out.push(partObject(p, row, X, barY));
  return out;
}

function equationObjects(eq, geo, s, y) {
  if (!eq?.shown) return [];
  const cx = round((geo.compact ? geo.W : geo.x0 + geo.x1) / 2);
  const ink = eq.focus ? 'accent-ink' : 'ink';
  return [
    { id: 'eq.rule', kind: 'line', x: geo.compact ? geo.x0 : geo.x0, y: round(y), x2: geo.x1, y2: round(y), ink: 'rule', width: 1 },
    { id: 'eq.top', kind: 'text', x: cx, y: round(y + 10 + s * 1.1), text: eq.top, anchor: 'middle', size: round(s * 1.15), weight: 700, ink },
    { id: 'eq.weights', kind: 'text', x: cx, y: round(y + 10 + s * 1.1 + lineH(s) + 4), text: eq.weights, anchor: 'middle', size: s, ink: 'ink-2' },
  ];
}

export function objectsOf(data, sheet, { size = 13 } = {}) {
  const { geo } = sheet;
  const max = Math.max(1, data.max ?? 1);
  const X = (m) => round(geo.x0 + (m / max) * (geo.x1 - geo.x0));
  const out = [];
  const at = new Map();
  let y = geo.top;
  list(data.rows).forEach((row, i) => {
    out.push(...rowObjects(row, geo, size, y, X));
    const barY = geo.compact ? y + wrap(row.label, geo.labelChars).length * lineH(size) + 4 : y + 6;
    const h = geo.compact ? BAR_C : BAR;
    const end = X(Math.max(0, ...list(row.parts).map((p) => p.at + p.mass)));
    at.set(row.id, { y: barY + h / 2, end, barY, h });
    if (row.shown && data.focal === row.id) out.push({ id: `${row.id}.focal`, kind: 'path', d: rect(X(0) - 4, barY - 4, end - X(0) + 8, h + 8), ink: 'ink', width: 2.6 });
    y += geo.rowH[i];
  });
  if (!geo.compact) out.push(...linkObjects(data, geo, size, at));
  out.push(...equationObjects(data.equation, geo, size, y + (geo.compact ? 2 : 8)));
  return out;
}

/**
 * The steps between rows as Transformations (docs/research/43 "A4-A8"), routed in lanes right of the bars: out of
 * the row it starts from, down its lane, into the row it makes; the rule (a stated fraction, the weights) is written
 * beside the lanes. Body `${link}`, head `${link}.head`; trail and pulse hidden until the step runs.
 */
function linkObjects(data, geo, s, at) {
  const links = list(data.links).filter((l) => l.shown && at.has(l.from) && at.has(l.to));
  const order = new Map(list(data.rows).map((r, i) => [r.id, i]));
  const lanes = [];
  const out = [];
  for (const l of links) {
    const lo = Math.min(order.get(l.from), order.get(l.to)); const hi = Math.max(order.get(l.from), order.get(l.to));
    let k = lanes.findIndex((used) => used.every(([a, b]) => hi < a || lo > b));
    if (k < 0) { lanes.push([]); k = lanes.length - 1; }
    lanes[k].push([lo, hi]);
    const a = at.get(l.from); const b = at.get(l.to); const x = geo.x1 + LANE0 + k * LANE;
    const pts = [[a.end + 4, a.y], [x, a.y], [x, b.y], [b.end + 4, b.y]];
    out.push(...connector({ id: l.id, type: 'transforms-into', points: pts, size: 12, quietMid: true })
      .filter((o) => !o.id.endsWith('.stamp'))
      .map((o) => (o.id === `${l.id}.body` ? { ...o, id: l.id } : o.id === `${l.id}.trail` ? { ...o, shown: Boolean(l.ran) } : o)));
    out.push({ id: `${l.id}.word`, kind: 'text', x: round(geo.x1 + LANE0 + 3 * LANE + 2), y: round((a.y + b.y) / 2 + s * 0.35), text: l.rule, anchor: 'start', size: s, weight: 600, ink: 'ink', role: 'note' });
  }
  return out;
}
const LANE0 = 18;
const LANE = 16;

/** Where everything sits (the registry's common shape: every figure type exports placesOf and scaleOf). */
export const placesOf = (data, box, { size = 13 } = {}) => sheetOf(data, { size }).geo;
export const scaleOf = placesOf;

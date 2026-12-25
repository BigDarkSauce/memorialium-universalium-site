/**
 * Figure type gradient-wall: the textbook drawing of a difference driving a flux through a barrier. Pure. A
 * warm side and a cool side (tinted panels), the barrier between them as a stack of layers (each as wide as its
 * thickness, a thin one still wide enough to see), the profile of the driving quantity falling through the
 * layers (each layer's share of the fall is its share of the resistance), and the flux as an arrow from the warm
 * side. Each layer's words stand in a column below the wall, joined to it by a leader, so thin layers never
 * crowd their names.
 *
 *   data = { compact, sides: [{ id, label, value, hot }], drive, layers: [{ id, words, thickness, shown, focus }],
 *            profile: null | [shares, one per face, sides[0] to sides[1]], way, flux: null | text, rate: null | text }
 *   sheetOf(data, { size })            -> { size: { w, h }, geo }
 *   objectsOf(data, sheet, { size })   -> objects of a mu-fig/1 description
 */
import { connector } from '../_core/connect.js';
import { placePicture } from '../_core/node.js';

export const ID = 'gradient-wall';
const round = (n) => Math.round(n * 100) / 100 + 0;
const list = (v) => (Array.isArray(v) ? v : []);
const lineH = (s) => round(s * 1.3);
const M = 12;
const MIN_LAYER = 34;
const PIC = Object.freeze({ w: 48, h: 12 });
/** The most words a layer of the case is written with (its picture row stands under them). */
const words = (data) => Math.max(1, ...list(data.layers).map((l) => list(l.words).length));

/** Each layer's width: its share of the thickness, a thin one raised to the minimum and the rest shared out. */
function widthsOf(layers, span) {
  const total = layers.reduce((a, l) => a + Math.max(0, l.thickness), 0) || 1;
  let thin = layers.map((l) => (l.thickness / total) * span < MIN_LAYER);
  for (let pass = 0; pass < layers.length; pass += 1) {
    const rest = span - MIN_LAYER * thin.filter(Boolean).length;
    const restT = layers.reduce((a, l, i) => a + (thin[i] ? 0 : l.thickness), 0) || 1;
    const next = layers.map((l, i) => thin[i] || (l.thickness / restT) * rest < MIN_LAYER);
    if (next.every((v, i) => v === thin[i])) break;
    thin = next;
  }
  const rest = span - MIN_LAYER * thin.filter(Boolean).length;
  const restT = layers.reduce((a, l, i) => a + (thin[i] ? 0 : l.thickness), 0) || 1;
  return layers.map((l, i) => (thin[i] ? MIN_LAYER : (l.thickness / restT) * rest));
}

function geoOf(data, s) {
  const compact = data.compact;
  const W = compact ? 360 : 800;
  const textTop = M + s;
  // Wide: the flux and rate keep two rows from the first node, so nothing moves. Phone: a row only once it has
  // words (the drive always), so an early node fills its sheet in the room's window.
  const order = compact ? [...(data.flux ? ['flux'] : []), ...(data.rate ? ['rate'] : []), 'drive'] : ['flux', 'rate'];
  const rows = Object.fromEntries(order.map((k, i) => [k, textTop + i * lineH(s)]));
  const lines = order.length;
  const arrowY = textTop + lines * lineH(s) + 6;
  const sideY = arrowY + 22;
  const top = sideY + lineH(s) + 12;
  const h = compact ? 120 : 190;
  // The wall takes its share of the reach: drawn on the thickest it ever is, a thinner wall stays narrower.
  const full = compact ? [70, 290] : [250, 550];
  const total = list(data.layers).reduce((a, l) => a + Math.max(0, l.thickness), 0);
  const share = data.reach > total && total > 0 ? total / data.reach : 1;
  const wall = [full[0], full[0] + (full[1] - full[0]) * share];
  const panel = compact ? [[10, 60], [wall[1] + 10, 350]] : [[30, 240], [wall[1] + 10, 770]];
  const legend = compact ? [10, 350] : [150, 650];
  // Under the words, a row kept from the first node for each layer's picture, so nothing moves when it arrives.
  const H = top + h + 24 + words(data) * lineH(s) + PIC.h + 8 + M;
  return { W, H, textTop, rows, arrowY, sideY, top, h, bottom: top + h, panel, wall, legend };
}

export function sheetOf(data, { size = 13 } = {}) {
  const geo = geoOf(data, size);
  return { size: { w: geo.W, h: round(geo.H) }, geo };
}

const rect = (x, y, w, h) => `M${round(x)} ${round(y)}L${round(x + w)} ${round(y)}L${round(x + w)} ${round(y + h)}L${round(x)} ${round(y + h)}Z`;
const text = (id, x, y, t, s, extra = {}) => ({ id, kind: 'text', x: round(x), y: round(y), text: t, size: s, anchor: 'middle', ink: 'ink-2', ...extra });

function sideObjects(data, g, s) {
  const out = [];
  data.sides.forEach((side, i) => {
    const [x0, x1] = g.panel[i];
    out.push({ id: `side.${side.id}`, kind: 'path', d: rect(x0, g.top, x1 - x0, g.h), ink: 'rule', fill: side.hot ? 'a-wash' : 'b-wash', width: 1 });
    const words = [side.label, side.value].filter(Boolean).join(' ');
    if (data.compact) out.push(text(`side.${side.id}.label`, i ? g.W - M : M, g.sideY, words, s, { anchor: i ? 'end' : 'start', weight: 700, ink: 'ink' }));
    else {
      out.push(text(`side.${side.id}.label`, (x0 + x1) / 2, g.sideY, side.label, s, { weight: 700, ink: 'ink' }));
      if (side.value) out.push(text(`side.${side.id}.value`, (x0 + x1) / 2, g.sideY + lineH(s), side.value, s));
    }
  });
  const driveAt = data.compact ? [g.W / 2, g.rows.drive] : [g.W / 2, g.sideY];
  if (data.drive) out.push(text('drive', driveAt[0], driveAt[1], data.drive, s, { ink: 'ink-2' }));
  return out;
}

function layerObjects(data, g, s) {
  const out = [];
  const widths = widthsOf(list(data.layers), g.wall[1] - g.wall[0]);
  const n = Math.max(1, data.layers.length);
  const colW = (g.legend[1] - g.legend[0]) / n;
  let x = g.wall[0];
  data.layers.forEach((l, i) => {
    const w = widths[i];
    const ink = !l.shown ? 'ink-4' : l.focus ? 'accent' : 'ink-2';
    out.push({ id: l.id, kind: 'path', d: rect(x, g.top, w, g.h), ink, width: l.focus ? 2.4 : 1.4, ...(l.shown ? { fill: 'paper-2' } : { dash: '4 4', opacity: 0.5 }) });
    if (l.shown) {
      const cx = g.legend[0] + (i + 0.5) * colW;
      out.push({ id: `${l.id}.lead`, kind: 'line', x: round(x + w / 2), y: round(g.bottom), x2: round(cx), y2: round(g.bottom + 10), ink: 'rule', width: 1 });
      list(l.words).forEach((t, j) => out.push(text(j ? `${l.id}.word${j + 1}` : `${l.id}.word`, cx, g.bottom + 24 + j * lineH(s), t, s, { weight: j === 0 ? 700 : 400, ink: j === 0 ? (l.focus ? 'accent-ink' : 'ink') : 'ink-2' })));
      // The layer's picture (its share of the wall's resistance) stands under its words, in the row kept for it.
      if (l.picture) out.push(...placePicture(l.id, l.picture, { x: round(cx - PIC.w / 2), y: round(g.bottom + 24 + (words(data) - 1) * lineH(s) + 8), w: PIC.w, h: PIC.h }));
    }
    // The focal layer (the one its question ends on) is framed heavier, just outside its box.
    if (l.shown && data.focal === l.id) out.push({ id: `${l.id}.focal`, kind: 'path', d: rect(x - 3, g.top - 3, w + 6, g.h + 6), ink: 'ink', width: 2.6 });
    x += w;
  });
  return { out, faces: [g.wall[0], ...widths.map((w, i) => g.wall[0] + widths.slice(0, i + 1).reduce((a, b) => a + b, 0))] };
}

function profileObjects(data, g, faces, s) {
  const p = list(data.profile);
  if (p.length !== faces.length) return [];
  const Y = (f) => round(g.top + 16 + (1 - f) * (g.h - 32));
  const pts = [[g.panel[0][0], Y(p[0])], ...faces.map((x, i) => [x, Y(p[i])]), [g.panel[1][1], Y(p.at(-1))]];
  const out = [{ id: 'profile', kind: 'path', d: pts.map(([x, y], i) => `${i ? 'L' : 'M'}${round(x)} ${y}`).join(''), ink: 'accent', width: 2.6 }];
  // The line's two ends carry the sides' own values (the document's), just above it in their panels: the profile
  // reads as the quantity it is. Nothing between: a face's value may be what a node asks.
  const [a, b] = data.sides;
  // The warm end runs near the panel's top edge: its value stands under the line, inside the panel.
  if (a?.value) out.push(text('profile.hi', (g.panel[0][0] + g.panel[0][1]) / 2, pts[0][1] + s + 6, a.value, s, { ink: 'accent-ink', weight: 700 }));
  if (b?.value) out.push(text('profile.lo', (g.panel[1][0] + g.panel[1][1]) / 2, pts.at(-1)[1] - 6, b.value, s, { ink: 'accent-ink', weight: 700 }));
  return out;
}

function fluxObjects(data, g, s) {
  if (!data.way) return [];
  const dir = data.sides[0]?.hot === false ? -1 : 1;
  const [a, b] = [g.wall[0] - 10, g.wall[1] + 10];
  const [from, to] = dir > 0 ? [a, b] : [b, a];
  // The flux is the Flow family's pipe (docs/research/43 "A4-A8"): 8 to 16 wide by its computed rate against the
  // largest this case can give; before the flux is known it is the pipe's hatched unknown width. Body `arrow.line`,
  // head `arrow.head`; valve, beads and trail are `arrow.<part>`, the beads riding only when the flux is computed.
  const known = Number.isFinite(data.fluxRate) && Number.isFinite(data.fluxMax) && data.fluxMax > 0;
  const out = connector({ id: 'arrow', type: 'flows-into', points: [[from, g.arrowY], [to, g.arrowY]], size: 14, ink: 'accent', beadInk: 'accent-ink', ...(known ? { rate: data.fluxRate, maxRate: data.fluxMax, provenance: 'computed' } : {}) })
    .map((o) => (o.id === 'arrow.body' ? { ...o, id: 'arrow.line' } : o.id === 'arrow.trail' ? { ...o, shown: Boolean(data.fluxRan) } : o));
  if (data.flux) out.push(text('flux', g.W / 2, g.rows.flux, data.flux, s, { weight: 700, ink: 'accent-ink' }));
  if (data.rate) {
    // The whole area the rate counts: a band along the wall's top, so the rate shows even in a wordless stamp.
    out.push({ id: 'rate.area', kind: 'path', d: rect(g.wall[0], g.top - 6, g.wall[1] - g.wall[0], 4), ink: 'accent', fill: 'accent-wash', width: 1 });
    out.push(text('rate', g.W / 2, g.rows.rate, data.rate, s, { ink: 'ink-2' }));
  }
  return out;
}

/** Where everything sits (the registry's common shape: every figure type exports placesOf and scaleOf). */
export const placesOf = (data, box, { size = 13 } = {}) => sheetOf(data, { size }).geo;
export const scaleOf = placesOf;

export function objectsOf(data, sheet, { size = 13 } = {}) {
  const { geo } = sheet;
  const layers = layerObjects(data, geo, size);
  // Panels first, then the layers over their edges, then the profile across both, then the words and the arrow.
  return [...sideObjects(data, geo, size), ...layers.out, ...profileObjects(data, geo, layers.faces, size), ...fluxObjects(data, geo, size)];
}

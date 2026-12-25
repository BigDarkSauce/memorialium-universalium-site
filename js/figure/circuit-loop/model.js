/**
 * Figure type circuit-loop: a series loop drawn as a schematic. The source stands on the left edge, the other
 * parts around the loop in its order (top edge, then right, then bottom), each with its standard symbol: plates
 * for the source, a zigzag for a resistor, a box with a wire through it for a fuse, a circle with A for an
 * ammeter. A part not yet placed is drawn exploded: out from its place, in pencil, with its name; a wire not yet
 * joined is a pencil dash. A fault is drawn where it is: an open part with a gap in its wire, a short as a
 * bypass wire around the part. The readings stand in a column beside the loop; one asked for shows "?". Pure.
 *
 *   data = { compact, parts, wires, readouts, ledger?, caption? }
 *     part     { id, kind: 'source'|'resistor'|'fuse'|'meter', label, placed, focus?, fault?: 'open'|'short' }
 *     wire     { id: 'a|b', joined }                     the wire from part a to the next part b, in loop order
 *     readout  { id, label, value, hidden?, focus? }      value already written (with its unit)
 *     ledger   null | { title, lines: [string] }
 *
 *   sheetOf(data, { size }) -> { size: { w, h }, geo }    objectsOf(data, sheet, { size }) -> mu-fig/1 objects
 */
export const ID = 'circuit-loop';
const round = (n) => Math.round(n * 100) / 100 + 0;
const list = (v) => (Array.isArray(v) ? v : []);
const CHAR = 0.56;
const M = 16;
const HALF = 24;           // half the length a part takes on its edge
const OUT = 58;            // how far an unplaced part stands out from its place
const OUT_C = 36;          // the same on the phone's sheet
const lineH = (s) => round(s * 1.35);

export function wrap(text, maxChars) {
  const out = [];
  for (const word of String(text).split(/\s+/u).filter(Boolean)) {
    const last = out.at(-1);
    if (last !== undefined && `${last} ${word}`.length <= maxChars) out[out.length - 1] = `${last} ${word}`;
    else out.push(word);
  }
  return out.length ? out : [''];
}

/** The panel's lines: the readings, then the ledger. */
function panelLines(data) {
  const reads = list(data.readouts).map((r) => ({ id: `read.${r.id}`, text: `${r.label}: ${r.hidden ? '?' : r.value}`, hidden: r.hidden, focus: r.focus, weight: 700 }));
  const ledger = data.ledger ? [{ id: 'ledger.title', text: data.ledger.title, weight: 700 }, ...list(data.ledger.lines).map((t, i) => ({ id: `ledger.${i}`, text: t, weight: 400 }))] : [];
  return [...reads, ...ledger];
}

function geoOf(data, s) {
  const lines = panelLines(data);
  if (data.compact) {
    const W = 360;
    // A side part drawn out of its place still fits: its symbol reaches 15 units either side of its centre.
    const box = { x0: M + OUT_C + 16, x1: W - M - OUT_C - 16, y0: 2 * M + s + OUT_C + 24 + s, y1: 2 * M + s + OUT_C + 24 + s + 170 };
    const chars = Math.floor((W - 2 * M) / (s * CHAR));
    const rows = lines.reduce((n, l) => n + wrap(l.text, chars).length, 0);
    const panel = { x: M, y: box.y1 + OUT_C + 30 + s, chars, h: rows * lineH(s) };
    return { W, H: round(panel.y + panel.h + M), box, panel, out: OUT_C, compact: true };
  }
  // The sheet is as wide as what it holds: the source's name (and its exploded place) on the left, the loop, a
  // side part's name (and its exploded place) on the right, then the readings.
  const width = (t) => String(t).length * s * CHAR;
  const parts = list(data.parts);
  const nameW = (p) => (p ? Math.max(...wrap(p.label, 16).map(width)) : 0);
  const others = parts.filter((p) => p.kind !== 'source');
  const leftW = nameW(parts.find((p) => p.kind === 'source'));
  // The part on the right edge (slotsOf: the second of two others, the third of three or four).
  const rightW = nameW(others.length <= 2 ? others[1] : others[2]);
  const x0 = round(M + OUT + 30 + leftW);
  const box = { x0, x1: x0 + 330, y0: 2 * M + s + OUT + 30 + 2 * s, y1: 2 * M + s + OUT + 30 + 2 * s + 190 };
  const chars = 26;
  // With no readings yet the sheet ends at the right part's name: no empty column is kept for them.
  const panelW = lines.length ? Math.max(...lines.flatMap((l) => wrap(l.text, chars).map(width))) : 0;
  const rows = lines.reduce((n, l) => n + wrap(l.text, chars).length, 0);
  // The right part's name stands beyond its exploded place when it is not yet placed.
  const rightOut = others.some((p) => p.placed === false) ? OUT + 40 : 40;
  const panel = { x: round(box.x1 + rightOut + rightW + (lines.length ? 24 : 0)), y: box.y0 - s, chars, h: rows * lineH(s) };
  const W = round(panel.x + panelW + M);
  return { W, H: round(Math.max(box.y1 + OUT + 30 + 2 * s + M, panel.y + panel.h + M)), box, panel, out: OUT, compact: false };
}

export function sheetOf(data, { size = 13 } = {}) {
  const geo = geoOf(data, size);
  return { size: { w: geo.W, h: geo.H }, geo };
}

/** The loop's perimeter, clockwise from the middle of the left edge: a point at length t, and the corners. */
function perimeter(box) {
  const { x0, x1, y0, y1 } = box;
  const mid = (y0 + y1) / 2;
  const legs = [
    [[x0, mid], [x0, y0]], [[x0, y0], [x1, y0]], [[x1, y0], [x1, y1]], [[x1, y1], [x0, y1]], [[x0, y1], [x0, mid]],
  ];
  const lens = legs.map(([a, b]) => Math.hypot(b[0] - a[0], b[1] - a[1]));
  const total = lens.reduce((a, b) => a + b, 0);
  const at = (t) => {
    let u = ((t % total) + total) % total;
    for (let i = 0; i < legs.length; i += 1) {
      if (u <= lens[i] || i === legs.length - 1) {
        const [a, b] = legs[i]; const f = lens[i] ? u / lens[i] : 0;
        return { x: a[0] + (b[0] - a[0]) * f, y: a[1] + (b[1] - a[1]) * f, leg: i };
      }
      u -= lens[i];
    }
    return { x: x0, y: mid, leg: 0 };
  };
  const corners = [];
  let acc = 0;
  for (let i = 0; i < legs.length - 1; i += 1) { acc += lens[i]; corners.push({ t: acc, x: legs[i][1][0], y: legs[i][1][1] }); }
  return { at, corners, total };
}

/** Where each part sits on the perimeter: the source at 0, the rest spread over the top, right and bottom. */
function slotsOf(parts, box) {
  const P = perimeter(box);
  const w = box.x1 - box.x0; const h = box.y1 - box.y0; const half = h / 2;
  const others = parts.filter((p) => p.kind !== 'source');
  // Places along the perimeter (lengths from the source): the top edge's thirds, the right edge's middle, the bottom's middle.
  const spots = others.length <= 2
    ? [half + w / 2, half + w + h / 2]
    : [half + w / 3, half + (2 * w) / 3, half + w + h / 2, half + 2 * w + h - w / 2].slice(0, others.length);
  const t = new Map([[parts.find((p) => p.kind === 'source')?.id, 0], ...others.map((p, i) => [p.id, spots[i] ?? spots.at(-1)])]);
  return { P, t };
}

const pts = (xs) => xs.map(([x, y], i) => `${i ? 'L' : 'M'}${round(x)} ${round(y)}`).join('');

/** A wire from just past part a to just before part b, around the corners between them. */
function wirePath(P, ta, tb) {
  const start = ta + HALF; const end = (tb <= ta ? tb + P.total : tb) - HALF;
  const inner = P.corners.flatMap((c) => [c.t, c.t + P.total]).filter((t) => t > start && t < end).sort((a, b) => a - b);
  return pts([start, ...inner, end].map((t) => { const p = P.at(t); return [p.x, p.y]; }));
}

/** The unit vector along a leg and the one pointing out of the loop. */
function axes(leg) {
  if (leg === 1) return { ax: [1, 0], out: [0, -1] };
  if (leg === 2) return { ax: [0, 1], out: [1, 0] };
  if (leg === 3) return { ax: [-1, 0], out: [0, 1] };
  return { ax: [0, -1], out: [-1, 0] };
}

function symbolOf(p, c, a, ink, width, dash) {
  const at = (u, v) => [c.x + a.ax[0] * u + a.out[0] * v, c.y + a.ax[1] * u + a.out[1] * v];
  const style = { ink, width, ...(dash ? { dash } : {}) };
  const leads = (gap) => [{ id: `${p.id}.lead1`, kind: 'path', d: pts([at(-HALF, 0), at(-gap, 0)]), ...style }, { id: `${p.id}.lead2`, kind: 'path', d: pts([at(gap, 0), at(HALF, 0)]), ...style }];
  if (p.kind === 'source') {
    return [...leads(4), { id: `${p.id}.plate1`, kind: 'path', d: pts([at(-4, -14), at(-4, 14)]), ...style }, { id: `${p.id}.plate2`, kind: 'path', d: pts([at(4, -7), at(4, 7)]), ...style, width: width + 1.4 }];
  }
  if (p.kind === 'resistor') {
    const zig = [at(-HALF, 0), at(-16, 0)];
    for (let i = 0; i < 6; i += 1) zig.push(at(-16 + (i + 0.5) * (32 / 6), i % 2 ? 7 : -7));
    zig.push(at(16, 0), at(HALF, 0));
    return [{ id: `${p.id}.body`, kind: 'path', d: pts(zig), ...style }];
  }
  if (p.kind === 'fuse') {
    const box = { id: `${p.id}.body`, kind: 'path', d: `${pts([at(-14, -6), at(14, -6), at(14, 6), at(-14, 6)])}Z`, ...style, fill: 'paper-lit' };
    const wire = p.fault === 'open'
      ? [{ id: `${p.id}.wire`, kind: 'path', d: pts([at(-HALF, 0), at(-5, 0)]), ...style }, { id: `${p.id}.wire2`, kind: 'path', d: pts([at(5, 0), at(HALF, 0)]), ...style }]
      : [{ id: `${p.id}.wire`, kind: 'path', d: pts([at(-HALF, 0), at(HALF, 0)]), ...style }];
    return [box, ...wire];
  }
  // A meter is an open circle with its letter inside (a dot would fill with ink and hide the letter): four
  // cubic arcs, since a figure's path takes no SVG arc command.
  const r = 15; const k = r * 0.5523;
  const ring = `M${round(c.x - r)} ${round(c.y)}C${round(c.x - r)} ${round(c.y - k)} ${round(c.x - k)} ${round(c.y - r)} ${round(c.x)} ${round(c.y - r)}`
    + `C${round(c.x + k)} ${round(c.y - r)} ${round(c.x + r)} ${round(c.y - k)} ${round(c.x + r)} ${round(c.y)}`
    + `C${round(c.x + r)} ${round(c.y + k)} ${round(c.x + k)} ${round(c.y + r)} ${round(c.x)} ${round(c.y + r)}`
    + `C${round(c.x - k)} ${round(c.y + r)} ${round(c.x - r)} ${round(c.y + k)} ${round(c.x - r)} ${round(c.y)}Z`;
  return [...leads(16), { id: `${p.id}.body`, kind: 'path', d: ring, ...style, fill: 'paper-lit' }];
}

function partObjects(p, P, t, s, compact, outBy) {
  const base = P.at(t);
  const a = axes(base.leg);
  const placed = p.placed !== false;
  const c = placed ? base : { x: base.x + a.out[0] * outBy, y: base.y + a.out[1] * outBy, leg: base.leg };
  const ink = !placed ? 'ink-4' : p.focus ? 'accent-ink' : 'ink';
  const width = p.focus && placed ? 2.6 : 1.8;
  const out = symbolOf(p, c, a, ink, width, placed ? null : '4 3');
  if (p.kind === 'meter') out.push({ id: `${p.id}.mark`, kind: 'text', x: round(c.x), y: round(c.y + s * 0.36), text: 'A', anchor: 'middle', size: s, weight: 700, ink: placed ? ink : 'ink-2' });
  if (p.fault === 'short' && placed) {
    const at = (u, v) => [c.x + a.ax[0] * u + a.out[0] * v, c.y + a.ax[1] * u + a.out[1] * v];
    out.push({ id: `${p.id}.short`, kind: 'path', d: pts([at(-HALF - 6, 0), at(-HALF - 6, -26), at(HALF + 6, -26), at(HALF + 6, 0)]), ink: 'accent', width: 2.6 });
  }
  if (p.fault === 'open' && placed && p.kind !== 'fuse') {
    out.push({ id: `${p.id}.break`, kind: 'path', d: pts([[c.x - 6, c.y - 6], [c.x + 6, c.y + 6]]), ink: 'accent', width: 2.6 }, { id: `${p.id}.break2`, kind: 'path', d: pts([[c.x + 6, c.y - 6], [c.x - 6, c.y + 6]]), ink: 'accent', width: 2.6 });
  }
  // The name stands beyond the symbol along the outward axis; on the phone's narrow sheet a part on a side edge
  // has its name inside the loop, where there is room.
  const off = (p.kind === 'source' ? 26 : 30) + (p.fault === 'short' ? 22 : 0);
  const inward = compact && a.out[0] !== 0;
  const dir = inward ? -1 : 1;
  const lx = c.x + a.out[0] * off * dir; const ly = c.y + a.out[1] * off;
  const side = a.out[0] * dir;
  const anchor = side < 0 ? 'end' : side > 0 ? 'start' : 'middle';
  const lines = wrap(p.label, compact ? 11 : 16);
  const y0 = a.out[1] < 0 ? ly - (lines.length - 1) * lineH(s) : a.out[1] > 0 ? ly + s : ly + s * 0.35 - ((lines.length - 1) * lineH(s)) / 2;
  lines.forEach((text, i) => out.push({ id: i ? `${p.id}.label${i + 1}` : `${p.id}.label`, kind: 'text', x: round(lx), y: round(y0 + i * lineH(s)), text, anchor, size: s, weight: p.focus ? 700 : 400, ink: placed ? (p.focus ? 'accent-ink' : 'ink') : 'ink-2' }));
  return out;
}

function panelObjects(data, geo, s) {
  const out = [];
  let y = geo.panel.y + s;
  for (const l of panelLines(data)) {
    for (const [i, text] of wrap(l.text, geo.panel.chars).entries()) {
      out.push({ id: i ? `${l.id}.${i + 1}` : l.id, kind: 'text', x: geo.panel.x, y: round(y), text, anchor: 'start', size: s, weight: l.weight, ink: l.hidden || l.focus ? 'accent-ink' : 'ink' });
      y += lineH(s);
    }
  }
  return out;
}

export function objectsOf(data, sheet, { size = 13 } = {}) {
  const { geo } = sheet;
  const s = size;
  const parts = list(data.parts);
  const { P, t } = slotsOf(parts, geo.box);
  const out = [];
  if (data.caption) out.push({ id: 'caption', kind: 'text', x: M, y: round(M + s), text: data.caption, anchor: 'start', size: s, weight: 700, ink: 'ink-2' });
  list(data.wires).forEach((w) => {
    const [a, b] = w.id.split('|');
    if (!t.has(a) || !t.has(b)) return;
    out.push({ id: `wire.${w.id.replace('|', '-')}`, kind: 'path', d: wirePath(P, t.get(a), t.get(b)), ink: w.joined ? 'ink' : 'ink-4', width: w.joined ? 1.8 : 1.2, ...(w.joined ? {} : { dash: '4 4' }) });
  });
  for (const p of parts) out.push(...partObjects(p, P, t.get(p.id), s, geo.compact, geo.out));
  out.push(...panelObjects(data, geo, s));
  return out;
}

/** Where everything sits (the registry's common shape: every figure type exports placesOf and scaleOf). */
export const placesOf = (data, box, { size = 13 } = {}) => sheetOf(data, { size }).geo;
export const scaleOf = placesOf;

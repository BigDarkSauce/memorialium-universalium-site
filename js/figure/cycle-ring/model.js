/**
 * Figure type cycle-ring: a cyclic pathway as a textbook draws it. Wide: the intermediates stand round a ring,
 * each step an arrow along the ring with its name, what it spends and what it takes in from outside; the product
 * leaves from its station; the account for a number of turns stands beside. Compact (a phone): the stations in a
 * column, each step an arrow down with its words to the right, and the closing step running back up the left.
 * Pure. Every station and step keeps its place whether shown or not: not shown, it is a pencil outline.
 *
 *   data = { compact, title, stations, arcs, leave, ledger }     title: the figure's caption, top left
 *     station { id, label, count, shown, focus? }          count: "×6 · 3 C each"
 *     arc     { id, label, uses, feed, shown, focus?, hidden? }   arc i runs from station i to station i+1 (mod n)
 *     leave   null | { at, text, shown, focus? }             at: the station the product leaves from
 *     ledger  { shown, focus?, title, lines: [] }
 *
 *   sheetOf(data, { size }) -> { size: { w, h }, geo }     objectsOf(data, sheet, { size }) -> mu-fig/1 objects
 */
import { connector } from '../_core/connect.js';

export const ID = 'cycle-ring';
const round = (n) => Math.round(n * 100) / 100 + 0;
const list = (v) => (Array.isArray(v) ? v : []);
const CHAR = 0.56;
const M = 14;
const lineH = (s) => round(s * 1.3);
/** The station box's foot row, where its carbons stand as beads. */
const BEAD_ROW = 10;

export function wrap(text, maxChars) {
  const out = [];
  for (const word of String(text ?? '').split(/\s+/u).filter(Boolean)) {
    const last = out.at(-1);
    if (last !== undefined && `${last} ${word}`.length <= maxChars) out[out.length - 1] = `${last} ${word}`;
    else out.push(word);
  }
  return out.length ? out : [''];
}

const rect = (x, y, w, h) => `M${round(x)} ${round(y)}L${round(x + w)} ${round(y)}L${round(x + w)} ${round(y + h)}L${round(x)} ${round(y + h)}Z`;
function head(x, y, dx, dy, s = 8) {
  const L = Math.hypot(dx, dy) || 1; const ux = dx / L; const uy = dy / L;
  const bx = x - ux * s; const by = y - uy * s;
  return `M${round(x)} ${round(y)}L${round(bx - uy * s * 0.5)} ${round(by + ux * s * 0.5)}L${round(bx + uy * s * 0.5)} ${round(by - ux * s * 0.5)}Z`;
}
const poly = (pts) => pts.map(([x, y], i) => `${i ? 'L' : 'M'}${round(x)} ${round(y)}`).join('');

function wideGeo(data, s) {
  const n = list(data.stations).length;
  const boxW = 190; const boxH = 2 * lineH(s) + 14 + BEAD_ROW;
  // The account stands in the ring's middle, so the sheet is as wide as the ring and its words, no wider.
  const R = 165; const cx = 350; const cy = 270;
  const at = (i) => { const a = (-90 + (360 * i) / n) * Math.PI / 180; return { a, x: cx + R * Math.cos(a), y: cy + R * Math.sin(a) }; };
  // Measured: the words reach 662 across (the Russian labels are the longer) and 500 down; the sheet ends just after.
  // A step's name wraps at 13 characters: at 18 the Russian "фиксация углерода" ran 17 characters out to the
  // right and the room, drawing it at the label's screen size, cut it at the sheet's edge at 1024 (X4, X14).
  return { W: 680, H: 516, n, boxW, boxH, R, cx, cy, at, labelChars: 13, compact: false };
}

function compactGeo(data, s) {
  const n = list(data.stations).length;
  // Stations nearly as wide as the sheet, so even an early node with one step fills it across.
  const boxW = 270; const boxH = 2 * lineH(s) + 12 + BEAD_ROW; const gap = 4 * lineH(s) + 18;
  const x0 = 46; const top = M + 2 * lineH(s) + 6;
  const ys = list(data.stations).map((_, i) => top + i * (boxH + gap));
  // Under the last station: the product's words, then the closing step's (up to three lines), then the account.
  const ledgerY = ys.at(-1) + boxH + 5 * lineH(s) + 24;
  const ledgerLines = data.ledger?.lines?.length ?? 0;
  return { W: 360, H: round(ledgerY + (ledgerLines + 1) * lineH(s) + M), n, boxW, boxH, gap, x0, ys, ledgerY, labelChars: 24, compact: true };
}

export function sheetOf(data, { size = 13 } = {}) {
  const geo = data.compact ? compactGeo(data, size) : wideGeo(data, size);
  return { size: { w: geo.W, h: geo.H }, geo };
}

function stationObjects(st, x, y, w, h, s) {
  const pencil = !st.shown;
  const box = { id: st.id, kind: 'path', d: rect(x, y, w, h), ink: pencil ? 'ink-3' : st.focus ? 'accent' : 'ink-2', width: st.focus ? 2.2 : pencil ? 1 : 1.3, ...(pencil ? { fill: 'paper', opacity: 0.7 } : { fill: st.focus ? 'accent-wash' : 'paper-lit' }) };
  // A station not yet reached stands quietly by name (the ring's frame), never as an empty dashed slot; its count
  // waits until it is shown, since a count may be what a node asks.
  if (pencil) return [box, { id: `${st.id}.label`, kind: 'text', x: round(x + w / 2), y: round(y + h / 2 + s * 0.35), text: st.label, anchor: 'middle', size: s, weight: 400, ink: 'ink-2' }];
  // The focal station (where the question ends) is framed heavier, outside its box; its accent focus stays the node's.
  const ring = st.focal ? [{ id: `${st.id}.focal`, kind: 'path', d: rect(x - 4, y - 4, w + 8, h + 8), ink: 'ink', width: 2.6 }] : [];
  return [box, ...ring,
    { id: `${st.id}.label`, kind: 'text', x: round(x + w / 2), y: round(y + 6 + s), text: st.label, anchor: 'middle', size: s, weight: 700, ink: st.focus ? 'accent-ink' : 'ink' },
    { id: `${st.id}.count`, kind: 'text', x: round(x + w / 2), y: round(y + 6 + s + lineH(s)), text: st.count, anchor: 'middle', size: s, ink: 'ink-2' },
    ...beadObjects(st, x, y, w, h),
  ];
}

/** Beads in the station's foot row: one group per molecule, one bead per atom of the followed element. */
const BEAD = Object.freeze({ r: 2.3, step: 6, gap: 6, row: BEAD_ROW });
function beadObjects(st, x, y, w, h) {
  const n = st.beads?.n; const c = st.beads?.c;
  if (!(Number.isInteger(n) && Number.isInteger(c) && n > 0 && c > 0)) return [];
  const groupW = (c - 1) * BEAD.step + 2 * BEAD.r;
  const total = n * groupW + (n - 1) * BEAD.gap;
  const x0 = x + (w - total) / 2 + BEAD.r; const cy = y + h - BEAD.row / 2 - 2;
  const out = [];
  for (let g = 0; g < n; g += 1) for (let k = 0; k < c; k += 1) {
    out.push({ id: `${st.id}.bead.g${g}.${k}`, kind: 'dot', x: round(x0 + g * (groupW + BEAD.gap) + k * BEAD.step), y: round(cy), r: BEAD.r, ink: 'ink-2' });
  }
  return out;
}

function arcWords(arc, x, y, anchor, s, chars) {
  if (!arc.shown) return [];
  const ink = arc.focus ? 'accent-ink' : 'ink';
  const lines = arc.hidden ? [['label', '?', ink, 700]] : [
    ...wrap(arc.label, chars).map((t, i) => [i ? `label${i + 1}` : 'label', t, ink, 700]),
    ...(arc.uses ? [['uses', arc.uses, 'ink-2', 400]] : []),
    ...(arc.feed ? [['feed', arc.feed, 'b-ink', 700]] : []),
  ];
  return lines.map(([k, t, ink2, weight], i) => ({ id: `${arc.id}.${k}`, kind: 'text', x: round(x), y: round(y + i * lineH(s)), text: t, anchor, size: s, weight, ink: ink2 }));
}

/** A step not yet shown is the ring's thin frame line (no dashes, no words); shown, it is a full arrow. */
const arcInk = (arc) => (!arc.shown ? { ink: 'ink-4', opacity: 0.5 } : { ink: arc.focus ? 'accent' : 'ink-2' });

/**
 * A shown step is a Transformation (docs/research/43 "A4-A8"): one intermediate becomes the next, a filled head,
 * the step's name (its rule) written beside it. Body `${id}.line`, head `${id}.head`; trail and pulse hidden until
 * the learner's act brings the step. A step not yet shown stays the ring's pencil line.
 */
function stepObjects(arc, pts, width) {
  if (!arc.shown) {
    const [xe, ye] = pts.at(-1); const [xp, yp] = pts.at(-2);
    return [{ id: `${arc.id}.line`, kind: 'path', d: poly(pts), width, ...arcInk(arc) },
      { id: `${arc.id}.head`, kind: 'path', d: head(xe, ye, xe - xp, ye - yp, 10), width: 1.2, ...arcInk(arc) }];
  }
  return connector({ id: arc.id, type: 'transforms-into', points: pts, size: 12, ink: arc.focus ? 'accent' : undefined, quietMid: true })
    .filter((o) => !o.id.endsWith('.stamp'))
    .map((o) => (o.id === `${arc.id}.body` ? { ...o, id: `${arc.id}.line`, width: arc.focus ? 2.6 : o.width } : o.id === `${arc.id}.trail` ? { ...o, shown: Boolean(arc.ran) } : o));
}

function wideArc(arc, i, geo, s) {
  const { n, R, cx, cy } = geo;
  const a0 = (-90 + (360 * i) / n) * Math.PI / 180; const a1 = (-90 + (360 * (i + 1)) / n) * Math.PI / 180;
  const d = Math.asin(Math.min(0.95, (geo.boxW / 2 + 14) / R));
  const steps = 16;
  const pts = Array.from({ length: steps + 1 }, (_, k) => { const a = a0 + d + ((a1 - d) - (a0 + d)) * (k / steps); return [cx + R * Math.cos(a), cy + R * Math.sin(a)]; });
  const out = stepObjects(arc, pts, arc.focus ? 2.4 : 1.6);
  const am = (a0 + a1) / 2; const c = Math.cos(am);
  const rl = R + 30;
  const anchor = c > 0.3 ? 'start' : c < -0.3 ? 'end' : 'middle';
  const lines = arc.hidden ? 1 : wrap(arc.label, geo.labelChars).length + (arc.uses ? 1 : 0) + (arc.feed ? 1 : 0);
  const below = Math.sin(am) > 0.3;
  const y0 = below ? cy + rl * Math.sin(am) + s : cy + rl * Math.sin(am) - (lines - 1) * lineH(s) / 2 + s * 0.35;
  return [...out, ...arcWords(arc, cx + rl * c, y0, anchor, s, geo.labelChars)];
}

function compactArc(arc, i, geo, s) {
  const width = arc.focus ? 2.4 : 1.6;
  const last = i === geo.n - 1;
  if (!last) {
    const x = geo.x0 + geo.boxW / 2; const y1 = geo.ys[i] + geo.boxH; const y2 = geo.ys[i + 1];
    return [...stepObjects(arc, [[x, y1 + 3], [x, y2 - 3]], width),
      ...arcWords(arc, x + 12, y1 + 10 + s, 'start', s, geo.labelChars - 4)];
  }
  // The closing step runs from the last station back up the left to the first.
  const xl = geo.x0 - 26; const yb = geo.ys[i] + geo.boxH / 2; const yt = geo.ys[0] + geo.boxH / 2;
  return [...stepObjects(arc, [[geo.x0 - 3, yb], [xl, yb], [xl, yt], [geo.x0 - 3, yt]], width),
    ...arcWords(arc, geo.x0, geo.ys[i] + geo.boxH + 14 + s + lineH(s), 'start', s, geo.labelChars)];
}

function leaveObjects(leave, data, geo, s) {
  // The product leaves only once it is shown: no dashed arrow to nothing before.
  if (!leave || !leave.shown) return [];
  const i = list(data.stations).findIndex((st) => st.id === leave.at);
  if (i < 0) return [];
  const style = leave.shown ? { ink: leave.focus ? 'accent' : 'c-ink' } : { ink: 'ink-4', dash: '4 3', opacity: 0.6 };
  // The words wrap at 16 characters beside an arrow out of the ring, where they reach towards the sheet's edge; under
  // a dropped arrow they stand centred below their station with the ring's width to hand, so a phrase of up to 22
  // ("product ×1 leaves") stays whole on one line.
  let x1; let y1; let x2; let y2; let tx; let ty; let anchor; let chars = geo.compact ? 12 : 16;
  if (geo.compact) {
    // On a phone there is no room beside the column: the product drops out under its station's right corner.
    x1 = geo.x0 + geo.boxW - 12; y1 = geo.ys[i] + geo.boxH + 3; x2 = x1; y2 = y1 + 18; tx = x1 - 10; ty = y1 + s + 2; anchor = 'end';
  } else {
    const { a, x, y } = geo.at(i); const c = Math.cos(a); const sn = Math.sin(a);
    if (sn > -0.2) {
      // A station low on the ring, or level with its middle: the product drops straight out of it, its words under
      // the arrow. Level with the middle, an arrow out sideways left no room for its words before the sheet's edge
      // (a station at either side stands within 70 of it), so it drops too.
      x1 = x; y1 = y + geo.boxH / 2 + 3; x2 = x; y2 = y1 + 40; tx = x; ty = y2 + s + 4; anchor = 'middle'; chars = 22;
    } else {
      x1 = x + c * (geo.boxW / 2 + 4); y1 = y + sn * (geo.boxH / 2 + 4); x2 = x1 + c * 46; y2 = y1 + sn * 46;
      tx = x2 + c * 8; ty = y2 + s * 0.35; anchor = c < -0.3 ? 'end' : c > 0.3 ? 'start' : 'middle';
    }
  }
  // The product leaving is a Transformation out of the ring (it becomes the cell's sugar), drawn as the steps are.
  const out = stepObjects({ id: 'leave', shown: true, focus: leave.focus, ran: leave.ran }, [[x1, y1], [x2, y2]], 2)
    .map((o) => (o.id === 'leave.line' || o.id === 'leave.head' ? { ...o, ink: style.ink } : o));
  if (leave.shown) wrap(leave.text, chars).forEach((t, k) => out.push({ id: k ? `leave.text${k + 1}` : 'leave.text', kind: 'text', x: round(tx), y: round(ty + k * lineH(s)), text: t, anchor, size: s, weight: 700, ink: leave.focus ? 'accent-ink' : 'c-ink' }));
  return out;
}

function ledgerObjects(ledger, geo, s) {
  if (!ledger?.shown) return [];
  const lines = list(ledger.lines);
  const x = geo.compact ? geo.x0 - 26 : geo.cx; const anchor = geo.compact ? 'start' : 'middle';
  const y = geo.compact ? geo.ledgerY : geo.cy - (lines.length * lineH(s)) / 2 + s * 0.35;
  const ink = ledger.focus ? 'accent-ink' : 'ink';
  return [{ id: 'ledger.title', kind: 'text', x, y: round(y), text: ledger.title, anchor, size: s, weight: 700, ink },
    ...lines.map((t, k) => ({ id: `ledger.l${k + 1}`, kind: 'text', x, y: round(y + (k + 1) * lineH(s)), text: t, anchor, size: s, ink }))];
}

/** The figure's caption: what is drawn, in words, from the first node on. */
const titleObjects = (title, geo, s) => (title ? [{ id: 'title', kind: 'text', x: geo.compact ? geo.x0 - 26 : M, y: round(M + s), text: title, anchor: 'start', size: s, weight: 700, ink: 'ink' }] : []);

export function objectsOf(data, sheet, { size = 13 } = {}) {
  const { geo } = sheet; const s = size;
  const out = [...titleObjects(data.title, geo, s)];
  const stations = list(data.stations); const arcs = list(data.arcs);
  stations.map((st) => (st.id === data.focal ? { ...st, focal: true } : st)).forEach((st, i) => {
    if (geo.compact) out.push(...stationObjects(st, geo.x0, geo.ys[i], geo.boxW, geo.boxH, s));
    else { const p = geo.at(i); out.push(...stationObjects(st, p.x - geo.boxW / 2, p.y - geo.boxH / 2, geo.boxW, geo.boxH, s)); }
  });
  arcs.forEach((arc, i) => out.push(...(geo.compact ? compactArc(arc, i, geo, s) : wideArc(arc, i, geo, s))));
  out.push(...leaveObjects(data.leave, data, geo, s), ...ledgerObjects(data.ledger, geo, s));
  return out;
}

export const placesOf = (data, box, { size = 13 } = {}) => sheetOf(data, { size }).geo;
export const scaleOf = placesOf;

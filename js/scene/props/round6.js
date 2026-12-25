// Round 6 props (critic r5, change 6): a count of things is drawn as things one can count. A document a scene counts
// ("80 significant results", "18 positive slips") is a tray of report cards standing in rows of ten; a vessel a scene
// fills with a count ("100 drugs that truly work, of a thousand") is a rack of a hundred vial holes with as many vials
// standing in it as the count fills. Rows of ten with a gap after the fifth, rows going back, so the number reads off
// like a ten-frame; the readout tag beside it carries the exact number.
//
//   cardRack(p)   p.tally { slots }   count: cards standing (0..slots)
//   vialRack(p)   p.tally { slots }   level: share of the holes holding a vial (0..1)
//
// Frame as everywhere: z up, the rack stands on z = 0, its front faces -y. Members are bare (no strokes of their own):
// a hundred little boxes would spend the stroke budget, and at this size their outline is the hull's.

import { part, box, cylinder, sphere, decal, glow, heat, clamp01 } from './_h.js';

/** At most this many members in one rack: a hundred is a hundred-square. */
export const RACK_SLOTS = 100;
const bare = (s) => { s.strokes = []; return s; };

/** Columns and rows for a rack of n slots, and where slot i stands (x right, y back), centred on the origin. Pure. */
export function rackGrid(n, pitch, rowPitch) {
  const slots = Math.max(1, Math.min(RACK_SLOTS, Math.round(n)));
  const cols = Math.min(10, slots);
  const rows = Math.ceil(slots / cols);
  const gap = cols >= 10 ? pitch * 0.45 : 0;
  const rowGap = rows >= 10 ? rowPitch * 0.45 : 0;
  const at = (i) => {
    const [c, r] = [i % cols, Math.floor(i / cols)];
    const x = (c - (cols - 1) / 2) * pitch + (gap ? (c >= cols / 2 ? gap / 2 : -gap / 2) : 0);
    const y = ((rows - 1) / 2 - r) * rowPitch + (rowGap ? (r >= rows / 2 ? -rowGap / 2 : rowGap / 2) : 0);
    return [x, y];
  };
  return { slots, cols, rows, at, w: cols * pitch + gap, d: rows * rowPitch + rowGap };
}

function tray(w, d, h) {
  const base = box(w, d, h, { over: 0 });
  const lipF = box(w, 0.025, h * 1.8, { over: 0 }).at(0, -d / 2 + 0.0125, 0);
  const lipB = box(w, 0.025, h * 1.8, { over: 0 }).at(0, d / 2 - 0.0125, 0);
  return [base, lipF, lipB];
}

/** Report cards standing in a tray, leaning back a little, one per counted result. */
export function cardRack(p) {
  const g = rackGrid(p.tally?.slots ?? RACK_SLOTS, 0.095, 0.1);
  const H = 0.03;
  const lean = -0.42;
  const cards = [];
  for (let i = 0; i < g.slots; i += 1) {
    const [x, y] = g.at(i);
    const card = bare(box(0.075, 0.012, 0.1, { over: 0 })).rot(lean, 0, 0).at(x, y, H);
    const band = bare(box(0.077, 0.014, 0.024, { over: 0 })).at(0, 0, 0.074).rot(lean, 0, 0).at(x, y, H);
    cards.push(part(`card${i}`, 'paper', null, card), part(`cardband${i}`, 'cloth', p.tone ?? 'a', band));
  }
  const W = g.w + 0.08;
  const D = g.d + 0.08;
  const label = decal((pen) => { pen.rect(0, 0, W * 0.4, 0.05, true); }).upright().at(0, -D / 2 - 0.003, 0.002);
  return {
    parts: [part('tray', 'wood', null, ...tray(W, D, H)), part('plate', 'paper', null, label), ...cards],
    anchors: { top: [0, 0, 0.2], front: [0, -D / 2, 0.06], centre: [0, 0, 0.08] },
    sockets: { on: { at: [0, 0, H], dir: [0, 0, 1] } },
    channels: {
      // count: the first n cards stand (a card's band goes with it)
      count: (m, v) => { const n = Math.round(v); for (let i = 0; i < g.slots; i += 1) { m.show(`card${i}`, i < n); m.show(`cardband${i}`, i < n); } },
      glow: glow('cardband*', 'ember', null, 0.4),
    },
    ranges: { count: [0, g.slots, g.slots], glow: [0, 1, 0] },
    footprint: { w: W, d: D }, eye: [0, -D / 2, 0.15],
  };
}

/** A rack of vial holes, a vial standing in as many of them as the level fills. */
export function vialRack(p) {
  const g = rackGrid(p.tally?.slots ?? RACK_SLOTS, 0.1, 0.1);
  const H = 0.06;
  const r = 0.03;
  const W = g.w + 0.1;
  const D = g.d + 0.1;
  const holes = decal((pen) => { for (let i = 0; i < g.slots; i += 1) { const [x, y] = g.at(i); pen.dot(x, y, r * 1.15, 6); } }, { lift: 0.002 }).at(0, 0, H);
  const vials = [];
  for (let i = 0; i < g.slots; i += 1) {
    const [x, y] = g.at(i);
    const tube = bare(cylinder(r, 0.2, { seg: 6 })).at(x, y, H * 0.5);
    const cap = bare(cylinder(r * 1.15, 0.035, { seg: 5 })).at(x, y, H * 0.5 + 0.2);
    vials.push(part(`vial${i}`, 'water', p.tone ?? 'a', tube), part(`vialcap${i}`, 'stone', null, cap));
  }
  const legs = [-1, 1].map((s) => box(0.04, D, H * 0.5, { over: 0 }).at(s * (W / 2 - 0.02), 0, 0));
  const top = box(W, D, H * 0.5, { over: 0 }).at(0, 0, H * 0.5);
  return {
    parts: [part('rack', 'wood', null, top, ...legs), part('holes', 'ink', null, holes), ...vials],
    anchors: { top: [0, 0, H + 0.3], front: [0, -D / 2, H], surface: [0, 0, H + 0.2], rim: [0, 0, H + 0.24], base: [0, 0, 0] },
    sockets: { in: { at: [0, 0, H + 0.25], dir: [0, 0, 1] }, under: { at: [0, 0, 0], dir: [0, 0, -1] } },
    channels: {
      // level: the share of the holes that hold a vial, filled front-left first in reading order
      level: (m, v) => { const n = Math.round(clamp01(v) * g.slots); for (let i = 0; i < g.slots; i += 1) { m.show(`vial${i}`, i < n); m.show(`vialcap${i}`, i < n); } },
      heat: heat('vial*'),
    },
    ranges: { level: [0, 1, 1], heat: [0, 1, 0] },
    footprint: { w: W, d: D }, eye: [0, -D / 2, 0.2],
  };
}

/** Is a vessel or a document counted by a scene, and into how many slots? Pure. (world.js passes p.tally from this.) */
export function tallyOf(spec, quantities) {
  if (!['document', 'beaker'].includes(spec?.prop) || Number(spec?.p?.count) >= 2) return null;
  for (const q of quantities ?? []) {
    if (q?.show?.on !== spec.id || !Array.isArray(q.show.span)) continue;
    const [lo, hi] = q.show.span.map(Number);
    if (lo !== 0 || !Number.isFinite(hi) || hi < 20) continue;
    const slots = Math.min(RACK_SLOTS, Math.round(hi));
    if (spec.prop === 'document' && q.show.as === 'count') return { as: 'count', slots, per: hi / slots };
    if (spec.prop === 'beaker' && q.show.as === 'level' && (q.unit ?? '') === '' && Number.isInteger(hi)) return { as: 'level', slots, per: hi / slots };
  }
  return null;
}

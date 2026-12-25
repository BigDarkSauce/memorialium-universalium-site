// The fallback when no prop fits (research note 18, B.4): a specimen on a stand, never a block.
// The actor's own Glyph (SPEC section 6: shapes in a 100 x 100 box, y down) becomes a layered
// bas-relief: every closed shape is extruded to its own height with a bevel, open paths become
// tubes, dots become beads. It is mounted on a medallion so separate shapes hold together, and
// stands on a turned plinth with the actor's name engraved on a brass plate and the symbol
// repeated small beside it. It has parts, strokes, anchors and an eye like any prop.
//
//   reliefFaults(glyph) -> string[]     "relief-thin" when the glyph has fewer than 5 shapes
//   relief.build({ glyph, label, tone }, rng) -> the prop contract

import { part, box, sphere, lathe, extrude, tube, decal, roundRect, oval, TAU, glow, heat, turn } from './_h.js';

const S = 0.0074; // glyph units to scene units: the 100-unit box is 0.74 wide
const MIN_SHAPES = 5;
const num = (v, d) => (typeof v === 'number' && Number.isFinite(v) ? v : d);
const pair = (v, d) => (Array.isArray(v) && v.length >= 2 ? [num(v[0], d[0]), num(v[1], d[1])] : d);
const pts = (shape) => (Array.isArray(shape.pts) ? shape.pts : []).filter((q) => Array.isArray(q) && q.length >= 2 && q.every(Number.isFinite));
const closedPath = (shape) => shape.t === 'path' && shape.fill !== undefined && shape.fill !== 'none' && pts(shape).length >= 3;

/** @param {{ shapes?: object[] }} glyph @returns {string[]} fault codes (note 18, B.8) */
export function reliefFaults(glyph) {
  const shapes = Array.isArray(glyph?.shapes) ? glyph.shapes : [];
  if (shapes.length === 0) return ['actor-undepicted'];
  return shapes.length < MIN_SHAPES ? ['relief-thin'] : [];
}

const MATERIAL = { solid: 'cloth', wash: 'paper', hatch: 'wood', none: 'ink' };

function outlineOf(shape, rng) {
  const [w, d] = pair(shape.size, [30, 30]);
  const rot = (-num(shape.rot, 0) * Math.PI) / 180;
  const [cx, cy] = pair(shape.at, [50, 50]);
  const place = (list) => list.map(([x, y]) => [(cx - 50 + x * Math.cos(rot) - y * Math.sin(rot)) * S, (50 - cy + x * Math.sin(rot) + y * Math.cos(rot)) * S]);
  switch (shape.t) {
    case 'circle': return place(oval(w / 2, w / 2, 20));
    case 'ellipse': case 'ring': return place(oval(w / 2, d / 2, 20));
    case 'rect': return place(roundRect(w, d, Math.min(w, d) * 0.08, 2));
    case 'blob': {
      const lobes = [0, 1, 2].map(() => [rng.range(0.06, 0.13), rng.int(2, 4), rng.range(0, TAU)]);
      return place(Array.from({ length: 22 }, (_, i) => { const a = (TAU * i) / 22; const k = 1 + lobes.reduce((s, [amp, f, ph]) => s + amp * Math.sin(f * a + ph), 0); return [(w / 2) * k * Math.cos(a), (d / 2) * k * Math.sin(a)]; }));
    }
    default: return pts(shape).map(([x, y]) => [(x - 50) * S, (50 - y) * S]);
  }
}

const inset = (outline, k) => { const c = outline.reduce((s, q) => [s[0] + q[0] / outline.length, s[1] + q[1] / outline.length], [0, 0]); return outline.map(([x, y]) => [c[0] + (x - c[0]) * k, c[1] + (y - c[1]) * k]); };

function shapeSolid(shape, height, rng) {
  const hollow = shape.fill === 'none';
  if (shape.t === 'dots') {
    const r = Math.max(1.5, pair(shape.size, [6, 6])[0] / 2) * S;
    return pts(shape).map(([x, y], i) => sphere(r, { seg: 8, rows: 5, bare: i > 2 }).scale(1, 1, 1).at((x - 50) * S, (50 - y) * S, height * 0.5 + r * 0.4));
  }
  if (shape.t === 'line' || (shape.t === 'path' && !closedPath(shape))) {
    const line = pts(shape);
    if (line.length < 2) return [];
    const r = Math.max(0.011, (num(shape.h, 6) / 2) * S * 0.7);
    return [tube(line.map(([x, y]) => [(x - 50) * S, (50 - y) * S, r * 0.8]), r, { radial: 5, seg: Math.min(40, line.length * 4), sharp: line.length < 4 })];
  }
  const outline = outlineOf(shape, rng);
  if (outline.length < 3) return [];
  const holes = hollow || shape.t === 'ring' ? [inset(outline, shape.t === 'ring' ? 0.62 : 0.8)] : [];
  return [extrude(outline, height, S, { holes })];
}

export const relief = {
  family: 'relief',
  build(p, rng) {
    const shapes = (Array.isArray(p.glyph?.shapes) ? p.glyph.shapes : []).filter((s) => s && typeof s.t === 'string');
    if (shapes.length === 0) throw new RangeError('relief: the actor has no glyph to stand in for a prop (actor-undepicted)');
    const name = String(p.label ?? '').slice(0, 14);
    const TOP = 0.27; // top of the plinth
    const medal = 0.03;
    // bounds of the drawing decide the medallion
    let [x0, y0, x1, y1] = [Infinity, Infinity, -Infinity, -Infinity];
    const built = shapes.map((shape, i) => {
      const height = num(shape.h, 4 + (14 * i) / Math.max(1, shapes.length - 1)) * S;
      const solids = shapeSolid(shape, height, rng.fork(`s${i}`));
      for (const s of solids) { s.geometry.computeBoundingBox(); const b = s.geometry.boundingBox; x0 = Math.min(x0, b.min.x); x1 = Math.max(x1, b.max.x); y0 = Math.min(y0, b.min.y); y1 = Math.max(y1, b.max.y); }
      return { shape, solids, height };
    });
    if (!Number.isFinite(x0)) throw new RangeError('relief: no shape of the glyph could be built (actor-undepicted)');
    const [cx, cy] = [(x0 + x1) / 2, (y0 + y1) / 2];
    const [rx, ry] = [(x1 - x0) / 2 + 0.07, (y1 - y0) / 2 + 0.07];
    const up = TOP + 0.035 + ry;
    // drawing plane (x, y up, z out) -> standing, facing the viewer, centred over the plinth
    const stand = (s, out = 0) => s.at(-cx, -cy, out).upright().at(0, 0.03, up);
    const plate = stand(extrude(oval(rx, ry, 28), medal, 0.008, { corner: 9 }).at(cx, cy, 0), 0);
    const rim = stand(decal((pen) => pen.line([...oval(rx - 0.03, ry - 0.03, 28), oval(rx - 0.03, ry - 0.03, 28)[0]]), { lift: 0.002 }).at(cx, cy, 0), medal);
    const parts = [part('plate', 'paper', null, plate), part('rim', 'ink', null, rim)];
    built.forEach(({ shape, solids }, i) => {
      if (solids.length === 0) return;
      const fill = shape.fill ?? 'solid';
      const lineLike = shape.t === 'line' || (shape.t === 'path' && !closedPath(shape));
      parts.push(part(`shape${i}`, lineLike ? 'ink' : MATERIAL[fill] ?? 'cloth', shape.tone ?? (lineLike ? null : 'a'), ...solids.map((s) => stand(s, medal))));
    });
    const plinth = lathe([[0, 0], [0.3, 0], [0.32, 0.02], [0.32, 0.05], [0.27, 0.07], [0.25, 0.1], [0.25, 0.2], [0.28, 0.225], [0.3, 0.235], [0.3, TOP], [0, TOP]]);
    const foot = extrude(roundRect(Math.min(0.3, rx * 1.2), 0.07, 0.01, 2), 0.05, 0.006).upright().at(0, 0.04, TOP + 0.03);
    const plaque = box(0.36, 0.012, 0.085).at(0, -0.262, 0.108);
    const u = Math.min(0.045, 0.23 / Math.max(1, name.length * 6 - 2) * 6);
    const engraving = decal((pen) => {
      if (name) pen.text(name, 0.035, 0.15, u);
      // the symbol again, small: each closed shape's outline in a 0.05 box
      const k = 0.05 / Math.max(rx, ry);
      for (const { shape } of built) {
        if (shape.t === 'dots' || shape.t === 'line' || (shape.t === 'path' && !closedPath(shape))) continue;
        const o = outlineOf(shape, rng.fork('mini')).map(([x, y]) => [-0.145 + (x - cx) * k, 0.15 + (y - cy) * k]);
        if (o.length > 2) pen.line([...o, o[0]]);
      }
    }).upright().at(0, -0.269, 0);
    parts.push(part('plinth', 'wood', null, plinth), part('foot', 'brass', null, foot), part('plaque', 'brass', null, plaque), part('engraving', 'ink', null, engraving));
    const ids = parts.map((q) => q.id).filter((id) => id.startsWith('shape'));
    return {
      parts,
      anchors: { top: [0, 0, up + ry + 0.02], face: [0, -0.05, up], plaque: [0, -0.27, 0.15], base: [0, 0, 0] },
      sockets: { top: { at: [0, 0, up + ry + 0.02], dir: [0, 0, 1] } },
      channels: { glow: glow(ids, 'ember', 'c', 0.4), heat: heat(ids), angle: turn(['plate', 'rim', 'foot', ...ids], [0, 0, 0], [0, 0, 1]) },
      ranges: { glow: [0, 1, 0], angle: [-0.8, 0.8, 0] },
      footprint: { w: Math.max(0.66, rx * 2), d: 0.66 }, eye: [0, -0.1, up],
    };
  },
};

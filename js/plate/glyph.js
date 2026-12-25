// Inks a Glyph (SPEC section 6): a small drawing in a 100 by 100 box, made of circles, ellipses,
// rectangles, blobs, paths, lines, rings and dots. The plate draws it flat with the burin; the
// stage extrudes the same shapes. Pure: returns scene parts (wash, hatch, fill, ink), never DOM.
// To stay inside the plate's node budget, a glyph becomes one ink path and one path per fill tone.

import * as rough from './rough.js';
import { ellipsePoly } from './geom.js';
import { stream } from '../core/util/rng.js';

const TONES = new Set(['ink', 'paper', 'a', 'b', 'c', 'd', 'e', 'accent']);
const clean = (poly, closed) => `M${poly.map((p) => `${rough.r1(p[0])} ${rough.r1(p[1])}`).join('L')}${closed ? 'Z' : ''}`;
const pair = (v, fallback) => (Array.isArray(v) && v.length === 2 && v.every((n) => typeof n === 'number' && Number.isFinite(n)) ? v : fallback);

/** Outline of one shape in glyph units, and whether it is a closed figure. */
function outline(shape, id) {
  const [cx, cy] = pair(shape.at, [50, 50]);
  const [w, h] = pair(shape.size, [30, 30]);
  const pts = Array.isArray(shape.pts) ? shape.pts.filter((p) => pair(p, null)) : [];
  switch (shape.t) {
    case 'circle': return { rings: [ellipsePoly(cx, cy, w / 2, w / 2, 10)], closed: true };
    case 'ellipse': return { rings: [ellipsePoly(cx, cy, w / 2, h / 2, 10)], closed: true };
    case 'ring': return { rings: [ellipsePoly(cx, cy, w / 2, h / 2, 10), ellipsePoly(cx, cy, w * 0.3, h * 0.3, 8)], closed: true, hollow: true };
    case 'rect': return { rings: [[[cx - w / 2, cy - h / 2], [cx + w / 2, cy - h / 2], [cx + w / 2, cy + h / 2], [cx - w / 2, cy + h / 2]]], closed: true, square: true };
    case 'blob': {
      const rnd = stream(`${id}#blob`).next;
      return { rings: [ellipsePoly(cx, cy, w / 2, h / 2, 9).map(([x, y]) => { const k = 0.82 + rnd() * 0.3; return [cx + (x - cx) * k, cy + (y - cy) * k]; })], closed: true };
    }
    case 'path': return pts.length >= 2 ? { rings: [pts], closed: shape.fill !== undefined && shape.fill !== 'none' && pts.length >= 3 } : null;
    case 'line': return { rings: [pts.length >= 2 ? pts.slice(0, 2) : [[cx - w / 2, cy - h / 2], [cx + w / 2, cy + h / 2]]], closed: false };
    case 'dots': {
      const rnd = stream(`${id}#dots`).next;
      const at = pts.length > 0 ? pts : Array.from({ length: 5 }, () => { const a = rnd() * Math.PI * 2; const r = Math.sqrt(rnd()); return [cx + Math.cos(a) * r * w / 2, cy + Math.sin(a) * r * h / 2]; });
      return { dots: at };
    }
    default: return null;
  }
}

/**
 * @param {string} id seed identity of the glyph
 * @param {{ shapes: object[] }} glyph
 * @param {{ x: number, y: number, w: number, h: number }} box centre-based square the glyph is drawn in
 * @param {Record<string, number>} angles hatch angle per tone, degrees
 * @returns {{ wash: object[], hatch: object[], fill: object[], ink: object[] }}
 */
export function inkGlyph(id, glyph, box, angles) {
  const k = Math.min(box.w, box.h) / 100;
  const shapes = (Array.isArray(glyph?.shapes) ? glyph.shapes : []).map((s, i) => ({ s, i })).filter(({ s }) => s !== null && typeof s === 'object').sort((a, b) => (a.s.z ?? 0) - (b.s.z ?? 0) || a.i - b.i);
  const fills = { wash: new Map(), hatch: new Map(), solid: new Map() };
  let ink = '';
  for (const { s, i } of shapes) {
    const sid = `${id}/${i}`;
    const o = outline(s, sid);
    if (!o) continue;
    const [cx, cy] = pair(s.at, [50, 50]);
    const rot = ((typeof s.rot === 'number' ? s.rot : 0) * Math.PI) / 180;
    const place = ([x, y]) => {
      const [dx, dy] = [x - cx, y - cy];
      return [box.x + (cx + dx * Math.cos(rot) - dy * Math.sin(rot) - 50) * k, box.y + (cy + dx * Math.sin(rot) + dy * Math.cos(rot) - 50) * k];
    };
    const tone = TONES.has(s.tone) ? s.tone : 'ink';
    if (o.dots) { for (const p of o.dots) { const [x, y] = place(p); (fills.solid.get(tone) ?? fills.solid.set(tone, []).get(tone)).push(rough.disc(x, y, Math.max(0.9, 2.2 * k))); } continue; }
    const rings = o.rings.map((r) => r.map(place));
    const mode = o.closed ? s.fill ?? 'none' : 'none';
    const bucket = (map) => map.get(tone) ?? map.set(tone, []).get(tone);
    if (mode === 'wash') bucket(fills.wash).push(rough.wash(`${sid}/w`, rings[0], { spread: 1.1, shift: 0.8 })[0]);
    if (mode === 'hatch') bucket(fills.hatch).push(rough.hachure(`${sid}/h`, rings[0], { angle: angles[tone] ?? 45, gap: 3, rough: 0.3 }));
    if (mode === 'solid') bucket(fills.solid).push(rings.map((r) => clean(r, true)).join(''));
    if (tone === 'paper' && mode === 'none') continue; // a paper shape with no fill would be invisible ink
    const opts = { passes: 1, rough: 0.55, over: 0.8 };
    for (const [n, ring] of rings.entries()) {
      if (!o.closed) ink += ring.length === 2 ? rough.line(`${sid}/l${n}`, ring[0], ring[1], opts)[0] : rough.curve(`${sid}/c${n}`, ring, opts)[0];
      else ink += o.square ? rough.polyline(`${sid}/r${n}`, ring, { ...opts, closed: true })[0] : rough.loop(`${sid}/o${n}`, ring, opts)[0];
    }
  }
  const flat = (map, extra) => [...map].map(([tone, ds]) => ({ d: ds.join(''), tone, ...extra }));
  return {
    wash: flat(fills.wash, { layer: 0 }),
    hatch: flat(fills.hatch, {}),
    fill: flat(fills.solid, { rule: 'evenodd' }),
    ink: ink ? [{ d: ink, cls: 'hair', dash: null }] : [],
  };
}

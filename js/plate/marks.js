// Marks: what a step lays over an element to say something about it (View.mark, SPEC section 5).
//   misconception   struck through, tagged                corrected   ringed, ticked
//   break           snapped (an edge) or cracked (a node)  parallel    a companion stroke
//   counterexample  inked in the accent and numbered in the order the engine found it
//   anything else   ringed and tagged with the author's own short word
// Pure: a mark is described as scene parts, to be drawn on by the timeline like any other ink.
// Also the ring that shows where a token rests and the ring of a selection.

import * as rough from './rough.js';
import { along, lengthOf, offset, thin, roundRectPoly, unionBox, overlap } from './geom.js';
import { measure, textBox, TYPE } from './labels.js';

const KNOWN = new Set(['misconception', 'corrected', 'break', 'parallel', 'counterexample']);

/** A tag's anchor moved so that the whole word stays inside the figure. */
function keepIn(tag, as, area) {
  if (!area) return tag;
  const w = measure(as, TYPE, 'strong');
  const edge = 8;
  const [lo, hi] = tag.anchor === 'end' ? [w + edge, area.w - edge] : tag.anchor === 'middle' ? [w / 2 + edge, area.w - w / 2 - edge] : [edge, area.w - w - edge];
  return { ...tag, x: Math.max(lo, Math.min(hi, tag.x)), y: Math.max(TYPE + 2, Math.min(area.h - 4, tag.y)) };
}

/** The outline of an element pushed outwards by `by`, as a ring of points. */
export function haloOf(el, by = 5) {
  if (el.outline) {
    const { x, y, w, h } = el.box;
    return el.outline.map(([px, py]) => [x + (px - x) * ((w + 2 * by) / w), y + (py - y) * ((h + 2 * by) / h)]);
  }
  return roundRectPoly({ x: el.box.x, y: el.box.y, w: el.box.w + 2 * by, h: el.box.h + 2 * by }, 8, 2);
}

function edgeMark(id, as, el, order) {
  // an edge is marked at its middle; a plotted curve early on, where it is still doing something,
  // with its tag above the line and clear of the axis
  const curve = el.type === 'fn';
  const at = curve ? 0.22 : 0.5;
  const mid = along(el.path, at);
  const len = lengthOf(el.path);
  const up = curve && Math.cos(mid.angle) > 0 ? -1 : 1;
  const [nx, ny] = [-Math.sin(mid.angle) * up, Math.cos(mid.angle) * up];
  const slash = (shift, key) => {
    const p = along(el.path, at + shift);
    const a = p.angle + 1.1;
    return rough.line(`${id}/${key}`, [p.x - Math.cos(a) * 7, p.y - Math.sin(a) * 7], [p.x + Math.cos(a) * 7, p.y + Math.sin(a) * 7], { passes: 1, over: 0.8 })[0];
  };
  const restroke = () => rough.curve(`${id}/re`, thin(el.path, Math.max(4, Math.ceil(len / 26))), { passes: 1, rough: 0.7 })[0];
  // beside the middle of the line: the near side first, then the far side, then further out
  // (a word is wide: beside an upright line it stands off by half its width as well, so the line
  // does not run through its letters)
  const half = measure(as, TYPE, 'strong') / 2;
  const beside = (p, n, d) => ({ x: p.x + n[0] * (d + Math.sign(d) * Math.abs(n[0]) * half), y: p.y + n[1] * d + 4, anchor: 'middle' });
  // then beside other points of the same line, where the middle is hemmed in on both sides
  const besideAt = (us, ds) => us.flatMap((u) => { const p = along(el.path, u); return ds.map((d) => beside(p, [-Math.sin(p.angle), Math.cos(p.angle)], d)); });
  // and last a step off the flanks of the line: where arcs lie one inside another, the bow of
  // the marked arc is full of the others, and the clear paper is outside it, past its shoulder
  const elsewhere = curve ? [] : [...besideAt([0.3, 0.7, 0.15, 0.85], [17, -17]), ...besideAt([0.3, 0.7, 0.25, 0.75], [32, -32, 40, -40])];
  // (and close in against the line, where a word only just fits inside the bow of an arc)
  const tagAt = [...[17, -17, 32, -32, 50, -50, 10, -10].map((d) => beside(mid, [nx, ny], d)), ...elsewhere];
  switch (as) {
    case 'misconception': return { ink: [{ d: slash(-4 / len, 'a') + slash(4 / len, 'b'), cls: 'mark mis' }], tag: tagAt };
    case 'corrected': return { ink: [{ d: restroke() + rough.sign(`${id}/t`, 'tick', mid.x + nx * 12, mid.y + ny * 12, 5), cls: 'mark bold' }], tag: null };
    case 'break': return { ink: [{ d: slash(-5 / len, 'a') + slash(5 / len, 'b') + rough.sign(`${id}/x`, 'cross', mid.x + nx * 13, mid.y + ny * 13, 3.6), cls: 'mark' }], tag: null };
    case 'parallel': return { ink: [{ d: rough.curve(`${id}/par`, thin(offset(el.path, 4.5), 4), { passes: 1, rough: 0.6 })[0], cls: 'mark' }], tag: null };
    case 'counterexample': {
      const p = along(el.path, Math.min(0.8, 0.3 + 0.17 * ((order.nth ?? 0) % 4)));
      return { ink: [{ d: restroke(), cls: 'mark bold' }], number: { x: p.x, y: p.y, n: order.index + 1 }, tag: null };
    }
    default: return { ink: [{ d: restroke(), cls: 'mark' }], tag: tagAt };
  }
}

/**
 * What a ring round an element must hold: its box and the tag the plate sets on its rim (a proof
 * line's "5 · given" stands on the top edge of its box). A ring drawn round the box alone struck
 * through that tag. An element with no tag outside its box is ringed along its own outline.
 * @param {object} el a scene element
 * @returns {{ box: { x: number, y: number, w: number, h: number }, grown: boolean }}
 */
export function ringBoxOf(el) {
  const out = (b) => b.x - b.w / 2 < el.box.x - el.box.w / 2 - 0.5 || b.x + b.w / 2 > el.box.x + el.box.w / 2 + 0.5 || b.y - b.h / 2 < el.box.y - el.box.h / 2 - 0.5 || b.y + b.h / 2 > el.box.y + el.box.h / 2 + 0.5;
  const tags = (el.text ?? []).filter((t) => ` ${t.cls ?? ''} `.includes(' tag ') && Array.isArray(t.lines) && t.lines.some((line) => line !== '')).map(textBox).filter(out);
  return tags.length === 0 ? { box: el.box, grown: false } : { box: unionBox([el.box, ...tags]), grown: true };
}

const TAG_PAD = 2; // a ring passes this close outside a rim tag: what stands beyond the tag (a group's title) is near

/**
 * The line a ring is drawn along round an element: its outline pushed out by `by`, or, when a tag
 * stands on its rim, a rounded box round the element and the tag (`by` off the element's own
 * sides, a hair off the tag's). Used for a mark's ring and for the ring where a token rests, so
 * the two lie on each other.
 * @param {object} el a scene element
 * @param {number} [by]
 * @returns {number[][]} a closed ring of points
 */
export function ringOf(el, by = 5) {
  const held = ringBoxOf(el);
  if (!held.grown) return haloOf(el, by);
  const side = (grownEdge, ownEdge) => (Math.abs(grownEdge - ownEdge) < 0.5 ? by : TAG_PAD);
  const [b, u] = [el.box, held.box];
  const x0 = u.x - u.w / 2 - side(u.x - u.w / 2, b.x - b.w / 2);
  const x1 = u.x + u.w / 2 + side(u.x + u.w / 2, b.x + b.w / 2);
  const y0 = u.y - u.h / 2 - side(u.y - u.h / 2, b.y - b.h / 2);
  const y1 = u.y + u.h / 2 + side(u.y + u.h / 2, b.y + b.h / 2);
  return roundRectPoly({ x: (x0 + x1) / 2, y: (y0 + y1) / 2, w: x1 - x0, h: y1 - y0 }, 8, 2);
}

function boxMark(id, as, el) {
  const held = ringBoxOf(el);
  const { x, y, w, h } = el.box; // strokes laid on the element itself keep to its own box
  const r = held.box; // a ring, and the word beside it, go round the box and its rim tag
  const ring = () => rough.loop(`${id}/ring`, ringOf(el, 6), { rough: held.grown ? 0.8 : 1.3 }).join('');
  // The tag stands over the right end of the box; under it when a medallion or a handle is over
  // it, or when the box is a point on a curve whose note is already up there; then beside it.
  const [over, under] = [{ x: r.x + r.w / 2 + 2, y: r.y - r.h / 2 - 10, anchor: 'end' }, { x: r.x, y: r.y + r.h / 2 + TYPE + 8, anchor: 'middle' }];
  const beside = [{ x: r.x + r.w / 2 + 10, y: r.y + 4, anchor: 'start' }, { x: r.x - r.w / 2 - 10, y: r.y + 4, anchor: 'end' }];
  const tagAt = el.medal || el.handle || el.type === 'mark' ? [under, over, ...beside] : [over, under, ...beside];
  switch (as) {
    case 'misconception': return { ink: [{ d: rough.line(`${id}/s1`, [x - w / 2 - 4, y + h / 2 + 2], [x + w / 2 + 4, y - h / 2 - 2], { passes: 1 })[0] + rough.line(`${id}/s2`, [x - w / 2 - 1, y + h / 2 + 5], [x + w / 2 + 7, y - h / 2 + 1], { passes: 1 })[0], cls: 'mark mis' }], tag: tagAt };
    case 'corrected': return { ink: [{ d: ring() + rough.sign(`${id}/t`, 'tick', x + w / 2 + 3, y - h / 2 - 2, 6), cls: 'mark' }], tag: null };
    case 'break': {
      const zig = [[x - 6, y - h / 2 - 5], [x + 3, y - h / 6], [x - 4, y + h / 8], [x + 5, y + h / 2 + 5]];
      return { ink: [{ d: rough.polyline(`${id}/z`, zig, { passes: 1, over: 0.4 })[0], cls: 'mark bold' }], tag: null };
    }
    case 'parallel': return { ink: [{ d: rough.line(`${id}/u1`, [x - w / 2 + 6, y + h / 2 + 5], [x + w / 2 - 6, y + h / 2 + 5], { passes: 1 })[0] + rough.line(`${id}/u2`, [x - w / 2 + 12, y + h / 2 + 8.5], [x + w / 2 - 12, y + h / 2 + 8.5], { passes: 1 })[0], cls: 'mark' }], tag: null };
    default: return { ink: [{ d: ring(), cls: 'mark' }], tag: KNOWN.has(as) ? null : tagAt };
  }
}

/**
 * Describe one mark.
 * @param {string} id seed identity (plate seed + element id + tag)
 * @param {string} as the tag
 * @param {object} el the scene element it sits on
 * @param {{ index?: number, nth?: number, quiet?: boolean, area?: { w: number, h: number }, avoid?: object[] }} [order]
 *   for counterexample marks: position in the trace, and how many times this edge has already
 *   been numbered. quiet: inked but not tagged (one of several elements under a single tag).
 *   area: the figure, so that the tag is kept inside it. avoid: boxes the tag keeps off (names,
 *   medallions, titles)
 * @returns {{ ink: { d: string, cls: string }[], text: { x: number, y: number, lines: string[], cls: string, size: number, anchor: string }[], number: { x: number, y: number, n: number } | null }}
 */
export function markParts(id, as, el, order = {}) {
  const m = el.path ? edgeMark(id, as, el, { index: order.index ?? 0, nth: order.nth ?? 0 }) : boxMark(id, as, el);
  const text = [];
  if (m.tag && !order.quiet) text.push(seatTag(m.tag, as, order));
  return { ink: m.ink, text, number: m.number ?? null };
}

/** The first of a tag's possible places that lies on nothing the caller asked it to avoid. */
function seatTag(spots, as, order) {
  const cls = `mark-tag${as === 'misconception' ? ' mis' : ''}`;
  let best = null;
  spots.forEach((spot, rank) => {
    const tag = keepIn(spot, as, order.area);
    const item = { x: tag.x, y: tag.y, lines: [as], cls, size: TYPE, anchor: tag.anchor };
    const box = textBox(item);
    const cost = rank + (order.avoid ?? []).reduce((sum, other) => sum + overlap(box, other, 2), 0);
    if (best === null || cost < best.cost - 1e-9) best = { cost, item };
  });
  return best.item;
}

/**
 * The box a mark covers on its element: its ring or strokes and its tag. A camera that frames
 * the element keeps this whole.
 * @param {string} as the tag
 * @param {object} el the scene element
 * @param {{ quiet?: boolean, area?: { w: number, h: number } }} [order]
 * @returns {{ x: number, y: number, w: number, h: number }}
 */
export function markExtent(as, el, order = {}) {
  const made = markParts('extent', as, el, order);
  const ringed = el.path ? el.box : ringBoxOf(el).box;
  const base = el.path ? el.box : { ...ringed, w: ringed.w + 16, h: ringed.h + 16 }; // the ring (ringOf) and the wander of its stroke
  return unionBox([base, ...made.text.map(textBox), ...(made.number ? [{ x: made.number.x, y: made.number.y, w: 20, h: 20 }] : [])]);
}

/**
 * Expand a view's marks into the elements they land on. A `counterexample` mark on a prop is the
 * trace the checker recorded for that prop: every edge of it, numbered in order.
 * @param {{ id: string, as: string }[]} marks
 * @param {Map<string, object>} elements scene elements by id
 * @param {Map<string, { trace: string[] }>} facts checker facts by id
 * @returns {{ key: string, id: string, as: string, target: string, order: { index: number, nth: number, quiet: boolean } }[]}
 *   quiet: the element is inked but the tag is written once, on the last element of the trace
 */
export function expandMarks(marks, elements, facts) {
  const out = [];
  const seen = new Map();
  let index = 0;
  const push = (m, target, quiet = false) => {
    const nth = seen.get(target) ?? 0;
    seen.set(target, nth + 1);
    out.push({ key: `${m.id}\u0000${m.as}\u0000${out.length}`, id: m.id, as: m.as, target, order: { index: m.as === 'counterexample' && elements.get(target)?.path ? index++ : 0, nth, quiet } });
  };
  for (const m of marks) {
    if (elements.has(m.id)) { push(m, m.id); continue; }
    // a finding of the checker is marked along its trace: every edge of it once, under one tag
    const trace = (facts.get(m.id)?.trace ?? []).filter((edge) => elements.has(edge));
    const edges = m.as === 'counterexample' ? trace : [...new Set(trace)];
    edges.forEach((edge, i) => push({ id: m.id, as: m.as }, edge, i < edges.length - 1));
  }
  return out;
}

// The flat sheet (research note 18, C.2): where every actor's sketch lies on the page before it
// lifts. Pure: no DOM, no three.js.
//
// A sketch is the cabinet-oblique elevation of its prop (lift/phases.js popLocal at u = 0), so on
// the page it covers a rectangle that is as wide as the prop plus its depth drawn aslant, and as
// tall as the prop is high. Homes are chosen for the standing models; two props that stand side by
// side, or one on top of another, have drawings that run into each other. packSheet() moves the
// drawings apart on the page, as little as it can, and the runtime slides each one home while its
// strokes peel (sheetPose).
//
//   flatRect(box)                 the rectangle of a box's drawing, relative to the actor's position
//   rectOfLines(lines, foot)      the same from real stroke points (crowds, whose drawing is several units)
//   packSheet(items, bounds, o)   -> { id: { dx, dy, k } }   offset of the drawing from home, and its scale
//     item  { id, x, y, rect, fixed? }     x, y: home; rect: { x0, x1, y0, y1 } relative to it
//   sheetPose(pos, scale, slot, lift, gather)   -> { pos, scale }  where the actor is at this lift
//   gatherAt(topLift)             0 while the sheet is flat .. 1 once anything has started to stand:
//                                 the waiting drawings slide to where their props will stand
//   overlaps(items, slots, gap)   pairs of ids whose drawings still touch (for checks and tests)

import { CABINET, PHASES } from '../lift/phases.js';

const smooth = (a, b, x) => { const u = Math.min(1, Math.max(0, (x - a) / (b - a))); return u * u * (3 - 2 * u); };

/** The lift at which a drawing has reached its home: it travels while the first strokes peel. */
export const HOME_AT = 0.42;
const MIN_SCALE = 0.5;
const ROUNDS = 240;

/** @param {{ min: number[], max: number[] }} box @returns {{ x0: number, x1: number, y0: number, y1: number }} */
export function flatRect(box) {
  const depth = Math.max(0, box.max[1] - box.min[1]);
  return { x0: box.min[0], x1: box.max[0] + depth * CABINET[0], y0: box.min[1] + Math.min(0, box.min[2]), y1: box.min[1] + box.max[2] + depth * CABINET[1] };
}

/** @param {number[][][]} lines polylines in the actor's frame @param {number} foot the y of the hinge line */
export function rectOfLines(lines, foot) {
  const r = { x0: Infinity, x1: -Infinity, y0: Infinity, y1: -Infinity };
  for (const line of lines) {
    for (const p of line) {
      const d = p[1] - foot;
      const X = p[0] + d * CABINET[0];
      const Y = foot + p[2] + d * CABINET[1];
      if (X < r.x0) r.x0 = X;
      if (X > r.x1) r.x1 = X;
      if (Y < r.y0) r.y0 = Y;
      if (Y > r.y1) r.y1 = Y;
    }
  }
  return Number.isFinite(r.x0) ? r : { x0: 0, x1: 0, y0: 0, y1: 0 };
}

const placed = (item, slot) => {
  const k = slot.k;
  return { x0: item.x + slot.dx + item.rect.x0 * k, x1: item.x + slot.dx + item.rect.x1 * k, y0: item.y + slot.dy + item.rect.y0 * k, y1: item.y + slot.dy + item.rect.y1 * k };
};

/** @returns {string[][]} pairs of ids whose drawings are nearer than `gap` */
export function overlaps(items, slots, gap = 0) {
  const out = [];
  const rects = items.map((it) => placed(it, slots[it.id] ?? { dx: 0, dy: 0, k: 1 }));
  for (let i = 0; i < items.length; i += 1) {
    for (let j = i + 1; j < items.length; j += 1) {
      const a = rects[i]; const b = rects[j];
      if (a.x0 < b.x1 + gap - 1e-9 && b.x0 < a.x1 + gap - 1e-9 && a.y0 < b.y1 + gap - 1e-9 && b.y0 < a.y1 + gap - 1e-9) out.push([items[i].id, items[j].id]);
    }
  }
  return out;
}

function relax(items, bounds, gap, k) {
  const at = items.map((it) => ({ dx: 0, dy: 0 }));
  const rect = (i) => {
    const it = items[i];
    return { x0: it.x + at[i].dx + it.rect.x0 * k, x1: it.x + at[i].dx + it.rect.x1 * k, y0: it.y + at[i].dy + it.rect.y0 * k, y1: it.y + at[i].dy + it.rect.y1 * k };
  };
  const clampIn = (i) => {
    if (!bounds || items[i].fixed) return;
    const r = rect(i);
    if (r.x1 - r.x0 <= bounds.x1 - bounds.x0) at[i].dx += r.x0 < bounds.x0 ? bounds.x0 - r.x0 : r.x1 > bounds.x1 ? bounds.x1 - r.x1 : 0;
    else at[i].dx += (bounds.x0 + bounds.x1) / 2 - (r.x0 + r.x1) / 2;
    if (r.y1 - r.y0 <= bounds.y1 - bounds.y0) at[i].dy += r.y0 < bounds.y0 ? bounds.y0 - r.y0 : r.y1 > bounds.y1 ? bounds.y1 - r.y1 : 0;
    else at[i].dy += (bounds.y0 + bounds.y1) / 2 - (r.y0 + r.y1) / 2;
  };
  for (let i = 0; i < items.length; i += 1) clampIn(i);
  let clean = false;
  for (let round = 0; round < ROUNDS && !clean; round += 1) {
    clean = true;
    for (let i = 0; i < items.length; i += 1) {
      for (let j = i + 1; j < items.length; j += 1) {
        const a = rect(i); const b = rect(j);
        const px = Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0) + gap;
        const py = Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0) + gap;
        if (px <= 1e-9 || py <= 1e-9) continue;
        clean = false;
        const fi = items[i].fixed ? 0 : items[j].fixed ? 1 : 0.5;
        const fj = items[j].fixed ? 0 : 1 - fi;
        // apart along the axis that needs the shorter move; i goes the way it already leans
        // later rounds push a little further, so a ring of drawings does not chase its own tail
        const over = 1.02 + round * 0.004;
        if (px < py) {
          const dir = (a.x0 + a.x1) - (b.x0 + b.x1) > 0 || ((a.x0 + a.x1) === (b.x0 + b.x1) && i > j) ? 1 : -1;
          at[i].dx += dir * px * fi * over; at[j].dx -= dir * px * fj * over;
        } else {
          const dir = (a.y0 + a.y1) - (b.y0 + b.y1) > 0 || ((a.y0 + a.y1) === (b.y0 + b.y1) && i > j) ? 1 : -1;
          at[i].dy += dir * py * fi * over; at[j].dy -= dir * py * fj * over;
        }
        clampIn(i); clampIn(j);
      }
    }
  }
  const slots = {};
  items.forEach((it, i) => { slots[it.id] = { dx: at[i].dx, dy: at[i].dy, k }; });
  return slots;
}

/**
 * @param {{ id: string, x: number, y: number, rect: { x0: number, x1: number, y0: number, y1: number }, fixed?: boolean }[]} items
 * @param {{ x0: number, x1: number, y0: number, y1: number } | null} bounds the part of the page the drawings may use
 * @param {{ gap?: number }} [o] gap: the air between two drawings
 * @returns {Record<string, { dx: number, dy: number, k: number }>}
 */
export function packSheet(items, bounds = null, o = {}) {
  const gap = o.gap ?? 0;
  let best = null;
  let bestCount = Infinity;
  // drawings that cannot be parted at full size are all drawn a little smaller, as on a crowded plate
  for (let k = 1; k >= MIN_SCALE - 1e-9; k *= 0.88) {
    const slots = relax(items, bounds, gap * k, k);
    const left = overlaps(items, slots, 0).length;
    if (left < bestCount) { best = slots; bestCount = left; }
    if (left === 0) break;
  }
  return best ?? {};
}

/** How far the sheet has gathered, from the lift of whatever has lifted most. */
export const gatherAt = (topLift) => smooth(PHASES.register, HOME_AT, topLift);

/**
 * Where an actor is at a lift: on its slot of the sheet while everything is flat, home (and at
 * its own height and size) once its first strokes have peeled. When another actor starts to
 * stand the sheet gathers: a drawing that waits slides to where its prop will stand (still flat,
 * still on the page), so the wires and neighbours that rise meet it there.
 * @param {number[]} pos the pose the steps give it @param {number} scale
 * @param {{ dx: number, dy: number, k: number } | undefined} slot @param {number} lift 0..1
 * @param {number} [gather] 0..1, gatherAt(the highest lift in the scene)
 * @returns {{ pos: number[], scale: number }}
 */
export function sheetPose(pos, scale, slot, lift, gather = 0) {
  if (!slot || lift >= HOME_AT) return { pos, scale };
  const up = smooth(PHASES.register, HOME_AT, lift);
  const e = Math.max(up, Math.min(1, Math.max(0, gather)));
  return {
    // flat, a drawing lies on the page whatever height its model will stand at
    pos: [pos[0] + slot.dx * (1 - e), pos[1] + slot.dy * (1 - e), pos[2] * up],
    scale: scale * (slot.k + (1 - slot.k) * e),
  };
}

/**
 * Where the units of a crowd's drawing stand, in the crowd's own frame: a few of them, set out as
 * a small table (columns across, rows up), so a count reads as a count before anything has lifted.
 * @param {number} n how many the crowd holds
 * @param {{ w: number, h: number }} unit one member at the size it is drawn (already scaled)
 * @param {{ x: number, z: number, r: number, z0: number, z1: number } | null} [bore] the inside of the vessel that holds it
 * @returns {number[][]} [x, z] of the middle of the foot of each unit
 */
export function crowdUnits(n, unit, bore = null) {
  const count = Math.max(1, Math.round(n));
  const out = [];
  if (bore) {
    const m = Math.min(count, 9);
    const cols = Math.min(3, m);
    const rows = Math.ceil(m / cols);
    for (let i = 0; i < m; i += 1) {
      const col = i % cols; const row = Math.floor(i / cols);
      const x = cols === 1 ? 0 : (col / (cols - 1) - 0.5) * bore.r * 1.2 + (row % 2 === 1 ? bore.r * 0.14 : -bore.r * 0.07);
      const z = bore.z0 + (bore.z1 - bore.z0) * (0.14 + 0.4 * (rows === 1 ? 0.5 : row / (rows - 1)));
      out.push([bore.x + x, bore.z + z]);
    }
    return out;
  }
  const m = Math.min(count, 6);
  const cols = Math.min(3, m);
  for (let i = 0; i < m; i += 1) {
    const col = i % cols; const row = Math.floor(i / cols);
    const inRow = Math.min(cols, m - row * cols);
    out.push([(col - (inRow - 1) / 2) * unit.w * 1.18, row * unit.h * 1.3]);
  }
  return out;
}

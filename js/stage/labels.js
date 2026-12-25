// Where screen-space name tags go so that none covers another. Pure: no DOM, no three.js.
//
// A tag hangs off an anchor (a riser top, a part on the bench) on a short leader. Tags are placed
// in the order given, each on the nearest free rung along its own direction. A leader keeps clear
// of other tags when it can; when it cannot it passes behind them. A tag with no free rung is left
// out rather than laid over its neighbour: the thing it names is still on the plate.

const DIRS = Object.freeze({ above: [0, -1], below: [0, 1], left: [-1, 0], right: [1, 0] });

/** @typedef {{ x0: number, y0: number, x1: number, y1: number }} Box */

const hit = (a, b, pad) => a.x0 < b.x1 + pad && b.x0 < a.x1 + pad && a.y0 < b.y1 + pad && b.y0 < a.y1 + pad;

/** The box of a tag `reach` pixels from its anchor. @returns {Box} */
function tagBox(item, dir, reach) {
  const cx = item.x + dir[0] * (reach + item.w / 2);
  const cy = item.y + dir[1] * (reach + item.h / 2);
  return { x0: cx - item.w / 2, y0: cy - item.h / 2, x1: cx + item.w / 2, y1: cy + item.h / 2 };
}

/** The hairline between an anchor and its tag, as a thin box. @returns {Box} */
function leaderBox(item, dir, reach) {
  const [ex, ey] = [item.x + dir[0] * reach, item.y + dir[1] * reach];
  return { x0: Math.min(item.x, ex) - 0.5, y0: Math.min(item.y, ey) - 0.5, x1: Math.max(item.x, ex) + 0.5, y1: Math.max(item.y, ey) + 0.5 };
}

/**
 * Place tags so that no two overlap.
 * @param {{ id: string, x: number, y: number, w: number, h: number, place?: 'above'|'below'|'left'|'right' }[]} items
 *   anchors in screen pixels with the measured size of each tag, most important first
 * @param {{ reach?: number, step?: number, rungs?: number, pad?: number, obstacles?: Box[], bounds?: Box }} [opts]
 *   reach: leader length on the first rung; step: extra clearance per rung (added to the tag's own
 *   size along its direction); rungs: how many to try; pad: clear space kept between tags;
 *   obstacles: boxes no tag may cover; bounds: a tag must lie wholly inside
 * @returns {Record<string, { reach: number, rung: number, box: Box } | null>} null: no free rung, leave the tag out
 */
export function declutter(items, opts = {}) {
  const { reach = 12, step = 4, rungs = 5, pad = 2, obstacles = [], bounds = null } = opts;
  const fixed = obstacles.map((b) => ({ ...b }));
  const taken = fixed.slice();
  const leaders = [];
  const out = {};
  for (const item of Array.isArray(items) ? items : []) {
    if (![item.x, item.y, item.w, item.h].every(Number.isFinite)) { out[item.id] = null; continue; }
    const dir = DIRS[item.place] ?? DIRS.above;
    const along = Math.abs(dir[0]) * item.w + Math.abs(dir[1]) * item.h;
    let found = null;
    // first a rung whose leader is clear too; failing that, one whose leader passes behind a nearer
    // name (the caller draws higher rungs underneath). The name itself is never laid over anything.
    for (const strict of [true, false]) {
      for (let rung = 0; rung < rungs && !found; rung += 1) {
        const r = reach + rung * (along + step);
        const box = tagBox(item, dir, r);
        const lead = leaderBox(item, dir, r);
        if (bounds && (box.x0 < bounds.x0 || box.y0 < bounds.y0 || box.x1 > bounds.x1 || box.y1 > bounds.y1)) continue;
        if (taken.some((t) => hit(box, t, pad)) || leaders.some((l) => hit(box, l, 0))) continue;
        if (strict && taken.some((t) => hit(lead, t, 0))) continue;
        if (!strict && fixed.some((t) => hit(lead, t, 0))) continue;
        found = { reach: r, rung, box, lead };
      }
    }
    if (found) { taken.push(found.box); leaders.push(found.lead); out[item.id] = { reach: found.reach, rung: found.rung, box: found.box }; } else out[item.id] = null;
  }
  return out;
}

/** Whether a box comes within `pad` pixels of any of the others. @param {Box} box @param {Box[]} others @param {number} [pad] @returns {boolean} */
export function overlaps(box, others, pad = 0) {
  return others.some((o) => hit(box, o, pad));
}

/** Whether any two of the boxes overlap. @param {Box[]} boxes @returns {boolean} */
export function anyOverlap(boxes) {
  for (let i = 0; i < boxes.length; i += 1) for (let j = i + 1; j < boxes.length; j += 1) if (hit(boxes[i], boxes[j], 0)) return true;
  return false;
}

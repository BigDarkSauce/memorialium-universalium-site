/**
 * A focused view shows whole bodies or none. Pure: plain arrays, no three.js, no DOM.
 *
 * The camera is fitted to the bodies a node is about, with some surroundings. A neighbour that the canvas
 * would then show only in part (cut by the canvas's own edge) is taken into the frame whole, and the fit
 * is tried again, until no body is cut. A long strip the bodies sit in is not such a body: it runs off
 * both edges by design.
 */

/** A body counts as cut when more than this share of it, and less than all but this share, is on the canvas. */
export const EDGE_SHARE = 0.04;

const AXES = [0, 1, 2];
const union = (a, b) => ({ min: AXES.map((k) => Math.min(a.min[k], b.min[k])), max: AXES.map((k) => Math.max(a.max[k], b.max[k])) });

function boxOfPoints(points) {
  const min = [Infinity, Infinity, Infinity];
  const max = [-Infinity, -Infinity, -Infinity];
  for (const p of points) for (const k of AXES) { if (p[k] < min[k]) min[k] = p[k]; if (p[k] > max[k]) max[k] = p[k]; }
  return { min, max };
}

/**
 * @param {{ min: number[], max: number[] }} start the box the camera would be fitted to
 * @param {{ id: string, points: number[][] }[]} others drawn bodies that are not in focus (no strips)
 * @param {(box: object, points: number[][]) => number} shareSeen the share (0..1) of these points that is on
 *   the canvas when the camera is fitted to `box`
 * @returns {{ box: { min: number[], max: number[] }, taken: string[] }} the box to fit, and the neighbours taken in whole
 */
export function extendToWhole(start, others, shareSeen) {
  let box = start;
  const taken = [];
  const left = others.filter((o) => o.points.length > 0);
  // Each round takes in at least one body, so the rounds are bounded by the number of bodies.
  for (let round = 0; round <= others.length; round += 1) {
    const cut = left.filter((o) => !taken.includes(o.id)).filter((o) => {
      const share = shareSeen(box, o.points);
      return share > EDGE_SHARE && share < 1 - EDGE_SHARE;
    });
    if (!cut.length) break;
    for (const o of cut) { box = union(box, boxOfPoints(o.points)); taken.push(o.id); }
  }
  return { box, taken };
}

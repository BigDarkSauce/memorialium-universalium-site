/**
 * What holds episode 14's deep dive 8 up (ep14-d8.js): thin iron rods, posts and short brackets down to the floor of the
 * scene check (y = -1.9) or onto a plate or box already in the scene, on the pattern of ep09-stand-e.js and ep11-stand-h.js,
 * so nothing hangs in the air (tools/scene-check.mjs) and the approved look is kept. A support carries no grains of its own
 * (grains: false), takes the channel of what it holds and becomes solid with it (its from/to/alpha/delay). Pure; every
 * result is a dive-kit piece with an id of its own, scene-thing-part.
 *   bounds, rod, under, pin, stood, holdUp, floated, phonedPlay, FLOOR   from ep09-stand-e.js
 *   strut                                                               from ep11-stand-h.js
 *   gapX(x, xOf, n)                the middle between two beads of a row (xOf, n beads) nearest x, so a rod passes between them
 *   foot(id, p, o?)                one rod under the lowest point of p's own shape (a coil, a turned crystal, a ring of beads)
 *   bracket(id, p, x, fromY, z, o?)  a rod standing at (x, z) from fromY up to p's foot, and a short arm forward into p's back face
 *   endPost(id, bar, o?)           a rod from the lower end of an upright bar down to the floor, at the back of its rim (a thick
 *                                  bar's end is its rim, not its axis)
 */
import { sample } from '../dive-kit.js';
import { rod } from './ep09-stand-e.js';
import { strut } from './ep11-stand-h.js';

export { bounds, rod, under, pin, stood, holdUp, floated, phonedPlay, FLOOR } from './ep09-stand-e.js';
export { strut } from './ep11-stand-h.js';

export function gapX(x, xOf, n) {
  let best = (xOf(0) + xOf(1)) / 2;
  for (let i = 0; i + 1 < n; i += 1) { const m = (xOf(i) + xOf(i + 1)) / 2; if (Math.abs(m - x) < Math.abs(best - x)) best = m; }
  return best;
}

export function foot(id, p, { up = 0.004, ...o } = {}) {
  let low = null;
  for (let j = 0; j < 160; j += 1) { const q = sample(p, j, 160, 0); if (q && Number.isFinite(q[1]) && (!low || q[1] < low[1])) low = q; }
  return rod(`${id}-foot`, [low[0], low[1] + up, low[2]], p, o);
}

export function bracket(id, p, x, fromY, z, { thick = 0.022 } = {}) {
  const lo = p.pos[1] - p.size[1] / 2; const back = p.pos[2] - p.size[2] / 2; const y = lo + 0.03;
  return [
    rod(`${id}-post`, [x, y, z], p, { floorY: fromY, thick }),
    strut(`${id}-arm`, [x, y, z], [x, y, back], p, { thick }),
  ];
}

export function endPost(id, bar, { thick = 0.022, ...o } = {}) {
  const end = bar.a[1] <= bar.b[1] ? bar.a : bar.b; const r = (bar.thick ?? 0.05) * 0.9;
  return rod(id, [end[0], end[1], end[2] - r], bar, { thick, ...o });
}

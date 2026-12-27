/**
 * What holds episode 14's deep dives 5, 6 and 7 up (ep14-d5.js, ep14-d6.js, ep14-d7.js): thin iron rods and legs down to the
 * floor of the scene check (y = -1.9) or onto a frame already in the scene, on the pattern of ep09-stand-e.js and
 * ep11-stand-h.js, so nothing hangs in the air (tools/scene-check.mjs) and the approved look is kept. A support carries no
 * grains of its own (grains: false), takes the channel of what it holds and becomes solid with it (its from/to/alpha/delay).
 * Pure; every result is a dive-kit piece with an id of its own, scene-thing-part.
 *   bounds, rod, under, pin, stood, strut, floated, phonedPlay, FLOOR   from ep11-stand-h.js
 *   lowRod(id, p, o?)        one rod from the lowest of 120 points of a piece (a coil, a knot, a ball) straight down
 *   backRods(id, p, o?)      two rods behind a plate's slab, from a little up its back down to floorY (none if it is below)
 *   standBy(pieces, rules)   the pieces followed by the supports of the first rule [test, fn] whose test matches each id;
 *                            fn(p) returns supports, or a string: the piece floats on purpose, saying why
 */
import { sample } from '../dive-kit.js';
import { rod, under, FLOOR } from './ep11-stand-h.js';

export { bounds, rod, under, pin, stood, strut, floated, phonedPlay, FLOOR } from './ep11-stand-h.js';

export function lowRod(id, p, o = {}) {
  let low = null;
  for (let j = 0; j < 120; j += 1) { const q = sample(p, j, 120, 0); if (q && Number.isFinite(q[1]) && (!low || q[1] < low[1])) low = q; }
  return low && low[1] > (o.floorY ?? FLOOR) + 0.05 ? [rod(id, [low[0], low[1] + 0.004, low[2]], p, o)] : [];
}

export function backRods(id, p, { floorY = FLOOR, ...o } = {}) {
  const lo = p.pos[1] - p.size[1] / 2;
  return lo > floorY + 0.05 ? under(id, p, { back: true, floorY, ...o }) : [];
}

export function standBy(pieces, rules) {
  const out = []; const extra = [];
  for (const p of pieces) {
    const r = p && p.id ? rules.find(([test]) => (typeof test === 'string' ? test === p.id : test.test(p.id))) : null;
    if (!r) { out.push(p); continue; }
    const s = r[1](p);
    if (typeof s === 'string') out.push({ ...p, float: s }); else { out.push(p); extra.push(...s); }
  }
  return [...out, ...extra];
}

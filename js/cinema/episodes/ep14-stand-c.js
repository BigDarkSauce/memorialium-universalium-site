/**
 * What holds episode 14's deep dive 4 up (ep14-d4.js): thin iron rods, rails and axle pins down to the floor of the scene
 * check (y = -1.9), on the pattern of ep09-stand-e.js and ep11-stand-h.js, so nothing hangs in the air (tools/scene-check.mjs)
 * and the approved look is kept. A support carries no grains of its own (grains: false), takes the channel of what it holds
 * and becomes solid with it (its from/to/alpha/delay). Pure; every result is a dive-kit piece with an id of its own,
 * scene-thing-part.
 *   bounds, rod, under, pin, stood, floated, phonedPlay, strut, FLOOR   from ep11-stand-h.js
 *   backRods(id, p, xs, o?)    an upright rod behind p's back face at each x, from up its back (o.up) down to the floor
 *   railUnder(id, ps, posts, o?) one thin rail under the bottoms of a row of plates ps, on posts at the given xs (o.z: their depth)
 *   holdBy(pieces, rules)      the pieces, then supports from the first rule [regex, (p) => [support] | 'why'] matching each id
 *                              (a string marks the piece as hanging on purpose, with that reason)
 */
import { bounds, rod, strut, FLOOR } from './ep11-stand-h.js';

export { bounds, rod, under, pin, stood, floated, phonedPlay, strut, FLOOR } from './ep11-stand-h.js';

export function backRods(id, p, xs, { up = 0.3, thick = 0.022, floorY = FLOOR, ...o } = {}) {
  const { lo, hi } = bounds(p); const z = lo[2] - thick - 0.004; const top = lo[1] + Math.min(up, (hi[1] - lo[1]) * 0.4);
  return xs.map((x, k) => rod(`${id}${xs.length > 1 ? k : ''}`, [x, top, z], p, { floorY, thick, ...o }));
}

export function railUnder(id, ps, posts, { thick = 0.022, over = 0.12, z = null, floorY = FLOOR, ...o } = {}) {
  const bs = ps.map(bounds); const y = Math.min(...bs.map((b) => b.lo[1])) - thick - 0.002;
  const x0 = Math.min(...bs.map((b) => b.lo[0])) - over; const x1 = Math.max(...bs.map((b) => b.hi[0])) + over;
  const zz = z ?? bs[0].c[2]; const p = ps[0];
  return [strut(`${id}-rail`, [x0, y, zz], [x1, y, zz], p, { thick, ...o }), ...posts.map((x, k) => rod(`${id}-post${k}`, [x, y, zz], p, { floorY, thick, ...o }))];
}

export function holdBy(pieces, rules) {
  const out = []; const extra = [];
  for (const p of pieces) {
    const r = p && p.id ? rules.find(([re]) => re.test(p.id)) : null;
    if (!r) { out.push(p); continue; }
    const s = r[1](p);
    if (typeof s === 'string') out.push({ ...p, float: s }); else { out.push(p); extra.push(...s); }
  }
  return [...out, ...extra];
}

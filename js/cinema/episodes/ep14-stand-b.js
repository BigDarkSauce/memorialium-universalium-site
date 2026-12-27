/**
 * What holds episode 14's third deep dive up (ep14-d3.js): thin iron posts, rails and stems down to the floor of the scene
 * check (y = -1.9), on the pattern of ep09-stand-e.js and ep13-stand-i.js, so nothing hangs in the air (tools/scene-check.mjs)
 * and the approved look is kept. A support carries no grains of its own (grains: false), takes the channel of what it holds
 * and becomes solid with it (its from/to/alpha/delay). Pure; every result is a dive-kit piece with an id of its own. The
 * helpers read the pieces ep14-parts.js made (snapshot, parted, plate), so they follow them wherever they stand.
 *   snapRig(pieces, prefix, o?)   for one snapshot step: a post past each end of the brass wire, a thin rail behind the partner
 *                                 row when there is one, and a stem from the clip to the row it is bound to
 *   rowRails(pieces, prefix, o?)  for parted strands: a thin rail behind each row and one post at their left end
 *   backPin(id, p, o?)            one rod behind a plate (dx shifts it), down to the floor
 *   rod, strut, under, bounds, phonedPlay, FLOOR   from ep11-stand-h.js
 */
import { rod, strut, under, bounds, phonedPlay, FLOOR } from './ep11-stand-h.js';

export { rod, strut, under, bounds, phonedPlay, FLOOR };
const T = 0.022; // a support's radius
const byId = (pieces) => new Map(pieces.filter((p) => p && p.id).map((p) => [p.id, p]));

export function snapRig(pieces, prefix, { yLow = -0.35, yUp = 0.55 } = {}) {
  const m = byId(pieces); const wire = m.get(`${prefix}wire`); const clip = m.get(`${prefix}clip`); if (!wire) return [];
  const [[x0, , z], [x1]] = wire.paths[0]; const reach = (wire.thick ?? 0.025) + T + 0.004;
  const upper = pieces.some((p) => p && p.id && p.id.startsWith(`${prefix}up-`));
  const top = upper ? yUp : yLow;
  const out = [rod(`${prefix}wire-postL`, [x0 - reach, top, z], wire), rod(`${prefix}wire-postR`, [x1 + reach, top, z], wire)];
  if (upper) out.push(strut(`${prefix}wire-rail`, [x0, yUp, z], [x1, yUp, z], wire, { thick: T }));
  if (clip) {
    const [gx, gy, gz] = clip.pos; const row = gy > (yLow + yUp) / 2 ? yUp : yLow; const s = row > gy ? 1 : -1;
    const r = (clip.radius ?? 0.24) + 0.01;
    out.push(strut(`${prefix}clip-stem`, [gx, gy + s * r, gz], [gx, row, z + (wire.thick ?? 0.025) + T + 0.003], clip, { thick: T }));
  }
  return out;
}

export function rowRails(pieces, prefix, { postX = null, post = true, past = 0.2 } = {}) {
  const rows = new Map();
  for (const p of pieces) {
    const k = p && p.id && new RegExp(`^${prefix}p(\\d+)-`).exec(p.id); if (!k || p.kind !== 'spheres') continue;
    const r = rows.get(k[1]) ?? { lo: Infinity, hi: -Infinity, y: p.points[0][1], z: p.points[0][2], p };
    for (const q of p.points) { r.lo = Math.min(r.lo, q[0]); r.hi = Math.max(r.hi, q[0]); }
    rows.set(k[1], r);
  }
  if (!rows.size) return [];
  const list = [...rows.values()]; const left = postX ?? Math.min(...list.map((r) => r.lo)) - 0.35; const z = list[0].z - 0.05;
  const out = list.map((r, q) => strut(`${prefix}rail${q}`, [left + T + 0.004, r.y, z], [r.hi + past, r.y, z], r.p, { thick: T }));
  if (post) out.push(rod(`${prefix}rail-post`, [left, Math.max(...list.map((r) => r.y)), z], list[0].p));
  return out;
}

export function backPin(id, p, { dx = 0, up = 0.3, floorY = FLOOR } = {}) {
  const { lo, hi, c } = bounds(p);
  return rod(id, [c[0] + dx, lo[1] + Math.min(up, (hi[1] - lo[1]) * 0.4), lo[2] - T - 0.004], p, { floorY });
}

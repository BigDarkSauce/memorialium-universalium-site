/**
 * Pieces station c21's films (book cmrb) draw again and again, for the shared dive kit (js/cinema/dive-kit.js): a sand floor seen
 * from above at an angle, picket fences (stripe families) of wooden rails laid across it, wax honeycomb cells and nodes, a walker
 * with footprints, a glass ring track with its bead, iron cog wheels on a road, wooden stakes, brass lanterns (c17's), and stone
 * slates of text. Pure: every position is a closed form of its arguments. Floor coordinates: a pattern's own (x, y) in cm maps to
 * the world floor by `onFloor` (x to the right, y away from the viewer).
 */
import { slate, txt, tube, win, lab, set, clamp01, ease, cloud, trail, flame, floor, FLOOR_Y, strike, sh, cam, ids, FLAT, lantern, board, boardUp, rod, FT, ownSet, easel, phonePlan, phoned, phonedPlay } from './c17-kit.js';

export { slate, txt, tube, win, lab, set, clamp01, ease, cloud, trail, flame, floor, FLOOR_Y, strike, sh, cam, ids, FLAT, lantern, board };
/** Standing pieces from the repaired stations (c17, c12): a board on an easel, an iron rod from the floor, phone plans. */
export { boardUp, rod, FT, ownSet, easel, phonePlan, phoned, phonedPlay };

const RAD = Math.PI / 180;
export const TOP = FLOOR_Y + 0.04;

/** A deep floor for patterns seen from above (12 wide, 8 deep), sand-coloured stone. */
export const ground = (id, o = {}) => ({ id, kind: 'slab', material: 'stone', channel: 1, tint: '#7a6b52', pos: [0, FLOOR_Y, -0.6], size: [12, 0.06, 8], g: 220, k: 0.55, ...o });
/** Where a board stands behind a floor pattern so a camera looking down at it still sees the whole slate. */
export const BACK = Object.freeze({ y: -0.35, z: -3.7 });

/** Map a pattern point (x, y in cm) of a box laid at world centre c (x, z) with scale w (world units per cm) onto the floor. */
export const onFloor = (pt, { c = [0, 0], w = 0.05, L = 100, lift = 0 } = {}) => [c[0] + (pt[0] - L / 2) * w, TOP + lift, c[1] - (pt[1] - L / 2) * w];

/** Clip the line {p : p·u = d} (u a unit vector) to the square [x0, x1] x [y0, y1]; returns two end points or null. */
export function clipLine(u, d, [x0, x1, y0, y1]) {
  const t = [-u[1], u[0]]; const p0 = [u[0] * d, u[1] * d];
  let lo = -Infinity; let hi = Infinity;
  for (const [pi, ti, a, b] of [[p0[0], t[0], x0, x1], [p0[1], t[1], y0, y1]]) {
    if (Math.abs(ti) < 1e-12) { if (pi < a || pi > b) return null; continue; }
    let s0 = (a - pi) / ti; let s1 = (b - pi) / ti; if (s0 > s1) [s0, s1] = [s1, s0];
    lo = Math.max(lo, s0); hi = Math.min(hi, s1);
  }
  if (!(hi > lo + 1e-9)) return null;
  return [[p0[0] + t[0] * lo, p0[1] + t[1] * lo], [p0[0] + t[0] * hi, p0[1] + t[1] * hi]];
}

/**
 * A picket fence = one stripe family: wooden rails on the floor along the lines p·u = (k + phase)·s (u at thetaDeg), clipped to
 * the box [0, L]², with a short post at each end. `glow` 0..1 adds gold sparks along every rail (a family firing).
 */
export function fence(p, { thetaDeg, s, L = 100, phase = 0, box = {}, thick = 0.05, posts = true, mat = 'wood', tint = mat === 'root' ? '#c08a4a' : undefined, from, to, alpha, rise = 0, inset = 0, postH = 0.25 } = {}) {
  const u = [Math.cos(thetaDeg * RAD), Math.sin(thetaDeg * RAD)]; const S = sh(from, to, alpha); const out = [];
  const reach = Math.ceil((L * 1.5) / s) + 1;
  for (let k = -reach; k <= reach; k += 1) {
    const seg = clipLine(u, (k + phase) * s, [0, L, 0, L]); if (!seg) continue;
    let a = onFloor(seg[0], { ...box, L, lift: 0.07 + rise }); let b = onFloor(seg[1], { ...box, L, lift: 0.07 + rise });
    if (Math.hypot(a[0] - b[0], a[2] - b[2]) < 0.15) continue;
    if (inset < 0) { // a negative inset runs the rail out past the box by -inset at each end, onto posts standing outside it
      const n = Math.hypot(b[0] - a[0], b[2] - a[2]); const ux = (b[0] - a[0]) / n; const uz = (b[2] - a[2]) / n;
      a = [a[0] + ux * inset, a[1], a[2] + uz * inset]; b = [b[0] - ux * inset, b[1], b[2] - uz * inset];
    }
    out.push({ id: `${p}-r${k + reach}`, kind: 'bar', material: mat, channel: 1, ...(tint ? { tint } : {}), a, b, thick, g: 24, ...S });
    if (posts && (rise > 0 || inset !== 0)) {
      // posts from the floor, moved in along the rail by inset, so they stand clear of another fence's rails and posts
      const len = Math.hypot(b[0] - a[0], b[2] - a[2]); const f = Math.min(0.45, Math.max(0, inset) / len);
      const pa = [a[0] + (b[0] - a[0]) * f, TOP, a[2] + (b[2] - a[2]) * f]; const pb = [b[0] + (a[0] - b[0]) * f, TOP, b[2] + (a[2] - b[2]) * f];
      out.push({ id: `${p}-pa${k + reach}`, kind: 'bar', material: mat, channel: 1, ...(tint ? { tint } : {}), a: [pa[0], TOP - 0.01, pa[2]], b: [pa[0], a[1] + postH, pa[2]], thick: thick * 1.3, g: 8, ...S });
      out.push({ id: `${p}-pb${k + reach}`, kind: 'bar', material: mat, channel: 1, ...(tint ? { tint } : {}), a: [pb[0], TOP - 0.01, pb[2]], b: [pb[0], b[1] + postH, pb[2]], thick: thick * 1.3, g: 8, ...S });
    } else if (posts) {
      out.push({ id: `${p}-pa${k + reach}`, kind: 'bar', material: mat, channel: 1, ...(tint ? { tint } : {}), a, b: [a[0], a[1] + 0.32, a[2]], thick: thick * 1.3, g: 8, ...S });
      out.push({ id: `${p}-pb${k + reach}`, kind: 'bar', material: mat, channel: 1, ...(tint ? { tint } : {}), a: b, b: [b[0], b[1] + 0.32, b[2]], thick: thick * 1.3, g: 8, ...S });
    }
  }
  return out;
}

/**
 * Wax honeycomb: an upright wax wall (a closed band, its width standing up) round each lattice point's hexagonal cell,
 * nearest-neighbour distance a (cm); each edge carries three points so the corners stay sharp.
 */
export function honeycomb(p, pts, a, { box = {}, L = 100, width = 0.16, tint = '#e8c46a', from, to, alpha } = {}) {
  const r = a / Math.sqrt(3); const S = sh(from, to, alpha);
  const ring = (x, y) => { const out = []; for (let j = 0; j < 6; j += 1) { const c0 = [x + r * Math.cos(60 * j * RAD), y + r * Math.sin(60 * j * RAD)]; const c1 = [x + r * Math.cos(60 * (j + 1) * RAD), y + r * Math.sin(60 * (j + 1) * RAD)]; for (const u of [0, 0.08, 0.5, 0.92]) out.push([c0[0] + (c1[0] - c0[0]) * u, c0[1] + (c1[1] - c0[1]) * u]); } return out; };
  return pts.map(([x, y], i) => ({
    id: `${p}-h${i}`, kind: 'band', material: 'wax', channel: 2, tint,
    path: ring(x, y).map((q) => onFloor(q, { ...box, L, lift: 0.04 + width / 2 })),
    width, closed: true, g: 30, ...S,
  }));
}

/** Beads at pattern points (one spheres body), radius in world units: gold where a cell fires, other metals for other phases. */
export function nodes(p, pts, { box = {}, L = 100, radius = 0.12, mat = 'gold', tint, lift = 0.04, from, to, alpha, g = 16 } = {}) {
  if (!pts.length) return [];
  return [{ id: `${p}-n`, kind: 'spheres', material: mat === 'wax' ? 'gold' : mat, channel: 3, ...(tint ? { tint } : {}), radius, points: pts.map((pt) => onFloor(pt, { ...box, L, lift: lift + radius })), g: g * Math.min(pts.length, 12), ...sh(from, to, alpha) }];
}

/** A walker: a stone body with a brass head standing at world (x, z). */
export function walker(p, x, z, { from, to, alpha, y0 = FLOOR_Y + 0.05 } = {}) {
  const S = sh(from, to, alpha); const up = y0 - (FLOOR_Y + 0.05);
  return [
    { id: `${p}-b`, kind: 'bar', material: 'stone', channel: 1, tint: '#b8aa94', a: [x, y0, z], b: [x, FLOOR_Y + 0.62 + up, z], thick: 0.09, g: 30, ...S },
    { id: `${p}-h`, kind: 'spheres', material: 'brass', channel: 1, radius: 0.1, points: [[x, FLOOR_Y + 0.75 + up, z]], g: 16, ...S },
  ];
}

/** A glass ring track (a closed glass band) at centre c, radius R, upright facing the viewer, its bead at phase phi (0..1). */
export function ringTrack(p, c, R, phi, { lamps = 8, lit = -1, from, to, alpha, stand = false } = {}) {
  const S = sh(from, to, alpha); const [x, y, z] = c;
  const at = (f) => [x + R * Math.sin(2 * Math.PI * f), y + R * Math.cos(2 * Math.PI * f), z];
  const out = [
    { id: `${p}-t`, kind: 'band', material: 'glass', channel: 1, path: Array.from({ length: 49 }, (_, j) => at(j / 48)), width: 0.08, closed: true, g: 90, behindGlass: 'a thin clear glass track; words behind its rim read through it', ...S },
    { id: `${p}-bd`, kind: 'spheres', material: 'glass', channel: 2, radius: 0.15, points: [at(phi)], g: 90, ...S },
  ];
  for (let k = 0; k < lamps; k += 1) {
    const q = at(k / lamps); const outward = [q[0] + (q[0] - x) * 0.18, q[1] + (q[1] - y) * 0.18, z];
    out.push({ id: `${p}-l${k}`, kind: 'spheres', material: k === lit ? 'gold' : 'brass', channel: 3, radius: k === lit ? 0.09 : 0.05, points: [outward], g: 10, ...S });
    // stand: each lamp on a short brass stem from the track
    if (stand) out.push({ id: `${p}-l${k}-stem`, kind: 'bar', material: 'brass', channel: 1, a: q, b: outward, thick: 0.02, g: 6, ...S });
  }
  // stand: the ring on an iron rod from the floor to its lowest point
  if (stand) out.push(...rod(`${p}-st`, [x, y - R - 0.03, z], { from, to, alpha }));
  return out;
}

/** An iron cog wheel of n teeth rolling along a road at height y: turned by `angle`, centred at x. */
export const cog = (id, x, y, radius, teeth, angle, { z = 0, from, to, alpha } = {}) => ({ id, kind: 'gear', material: 'iron', channel: 2, pos: [x, y, z], radius, teeth, angle, thick: 0.18, g: 160, ...sh(from, to, alpha) });

/** A wooden surveyor's stake at world (x, z), height h, with a gold cap when matched (cap 0..1) or rust when pulled. */
export function stake(p, x, z, { h = 0.6, cap = 0, pulled = 0, from, to, alpha } = {}) {
  const S = sh(from, to, alpha); const lean = 0.35 * clamp01(pulled);
  const out = [{ id: `${p}-s`, kind: 'bar', material: 'wood', channel: 1, a: [x, FLOOR_Y + 0.02 + 0.3 * lean, z], b: [x + lean, FLOOR_Y + h + 0.3 * lean, z], thick: 0.045, g: 14, ...S }];
  if (cap > 0.02) out.push({ id: `${p}-c`, kind: 'spheres', material: 'gold', channel: 3, radius: 0.07, points: [[x + lean, FLOOR_Y + h + 0.05, z]], g: 8, ...sh(from, to, (alpha ?? 1) * clamp01(cap)) });
  return out;
}

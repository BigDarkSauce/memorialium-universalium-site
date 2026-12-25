/**
 * The ring of wings round the rotunda (pure; docs/rebuild/library/00-DESIGN.md, Wings). Every wing is the same theatre in
 * its own local frame (theatre.js: the stage at the origin, the tiers towards -z); the ring stands n of them evenly round
 * the rotunda's centre O, each facing O, far enough apart that no two ever touch and a colonnade runs between each pair.
 * The visitor stands in the rotunda: facing a wing, the camera is that wing's own overview; turning to another wing the
 * camera swings round O (its yaw a pure function of time) and its local view glides through a hub on the way.
 *
 *   RING · ringRadius(n) · wingYaw(i, n) · frameOf(i, n) -> { yaw, D } · toWorld(f, p) · toLocal(f, p)
 *   poseToWorld(f, pose) · viewToWorld(f, view) · footprint(i, n) -> { centre, reach } · colonnade(n) -> [{ yaw, columns }]
 *   shortest(d) · turnPath(from, to, hub, u) -> { yaw, view } · turnSeconds(from, to, hub) · planView(n, aspect)
 */
import { glide } from './motion.js';
import { span } from '../cinema/timeline.js';
import { smooth } from '../cinema/ease.js';

/**
 * reach: every part of a wing (dome's springing ring, the tiers' backs, the cheeks, the proscenium) lies within reach of
 * the footprint centre at local [0, 0, centreZ]; colonnade: the room a colonnade needs between two footprints; dMin: the
 * least ring radius (the rotunda keeps a floor to stand on); eye: the overview camera's distance in front of a stage.
 */
export const RING = Object.freeze({ reach: 13.4, centreZ: -3.6, colonnade: 2.5, dMin: 16, eye: 12.4, colStep: 3.0, colR: 0.42, colH: 12.6, colFrom: 3.6, aisle: 1.75 });

export function ringRadius(n) {
  if (n <= 2) return RING.dMin;
  return Math.max(RING.dMin, (RING.reach + RING.colonnade) / Math.sin(Math.PI / n) - Math.abs(RING.centreZ));
}

/** Wing i faces O from the yaw -i 2pi/n: the next wing stands to the right of the one faced. */
export const wingYaw = (i, n) => (n <= 1 ? 0 : -(i * 2 * Math.PI) / n);
export const frameOf = (i, n) => ({ yaw: wingYaw(i, n), D: ringRadius(n) });

const rot = (yaw, p) => { const c = Math.cos(yaw); const s = Math.sin(yaw); return [p[0] * c + p[2] * s, p[1], -p[0] * s + p[2] * c]; };
/** A point of a wing's own frame in the rotunda's (the frame is a turn by yaw about O after a step of D away from it). */
export const toWorld = (f, p) => rot(f.yaw, [p[0], p[1], p[2] - f.D]);
export const toLocal = (f, w) => { const q = rot(-f.yaw, w); return [q[0], q[1], q[2] + f.D]; };
export const poseToWorld = (f, pose) => ({ ...pose, pos: toWorld(f, pose.pos), yaw: (pose.yaw ?? 0) + f.yaw });
export const viewToWorld = (f, v) => ({ ...v, pos: toWorld(f, v.pos), look: toWorld(f, v.look) });

export function footprint(i, n) {
  const f = frameOf(i, n);
  return { centre: toWorld(f, [0, 0, RING.centreZ]), reach: RING.reach };
}

/**
 * Between each pair of neighbouring wings a colonnade runs out from the rotunda like a spoke: two rows of tall columns, an
 * aisle between them (RING.aisle either side of the line halfway between the two wings), from a little beyond the visitor's
 * turning circle out past the wings' middles. Turning from one wing to the next the visitor looks for a moment straight
 * down that aisle of columns. By ringRadius both rows stay clear of both footprints. rows: [left, right], each [[x, 0, z]...].
 */
export function colonnade(n) {
  if (n < 2) return [];
  const D = ringRadius(n); const r0 = D - RING.eye + RING.colFrom; const r1 = D + 6;
  const count = Math.max(2, Math.floor((r1 - r0) / RING.colStep) + 1);
  return Array.from({ length: n }, (_, k) => {
    const yaw = wingYaw(k, n) - Math.PI / n;
    const dir = [-Math.sin(yaw), 0, -Math.cos(yaw)];
    const side = [Math.cos(yaw), 0, -Math.sin(yaw)];
    const row = (s) => Array.from({ length: count }, (__, j) => { const r = r0 + j * RING.colStep; return [dir[0] * r + side[0] * s * RING.aisle, 0, dir[2] * r + side[2] * s * RING.aisle]; });
    const rows = [row(-1), row(1)];
    return { yaw, between: [k, (k + 1) % n], rows, columns: [...rows[0], ...rows[1]] };
  });
}

/** An angle brought into -pi..pi. */
export const shortest = (d) => { const t = (((d + Math.PI) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI); return t - Math.PI; };

const near = (a, b) => a.pos.every((x, i) => Math.abs(x - b.pos[i]) < 1e-6) && a.look.every((x, i) => Math.abs(x - b.look[i]) < 1e-6);
const shares = (from, to, hub) => ({ out: near(from.view, hub) ? 0 : 0.34, inn: near(to.view, hub) ? 0 : 0.34 });

/**
 * The camera between two places that may be in different wings: from = { yaw, view (local) }, to likewise (to.yaw already
 * chosen, so the caller decides which way round). With the same yaw it is a plain glide. Otherwise the camera first glides
 * back to the hub (the overview, out in the rotunda), turns there, and glides in to its aim: it never cuts through a wing.
 */
export function turnPath(from, to, hub, u) {
  const d = to.yaw - from.yaw;
  if (Math.abs(d) < 1e-9) return { yaw: to.yaw, view: glide(from.view, to.view, u) };
  const { out, inn } = shares(from, to, hub);
  const yaw = from.yaw + d * smooth(span(u, out * 0.92, 1 - inn * 0.92));
  let view = hub;
  if (u < out) view = glide(from.view, hub, u / out);
  else if (u > 1 - inn) view = glide(hub, to.view, (u - (1 - inn)) / inn);
  return { yaw, view: { ...view, pos: [...view.pos], look: [...view.look] } };
}

/** How long that takes: a glide is 1.5 s; a turn adds time for the angle, and for the way out and in. */
export function turnSeconds(from, to, hub) {
  const d = Math.abs(to.yaw - from.yaw);
  if (d < 1e-9) return 1.5;
  const { out, inn } = shares(from, to, hub);
  return 1.1 + 0.8 * (d / Math.PI) + (out + inn) * 3;
}

/** The plan of the rotunda: from high above and behind O, every wing in sight, the faced one at the top. */
export function planView(n, aspect = 16 / 9) {
  const D = ringRadius(n); const R = D + Math.abs(RING.centreZ) + RING.reach * (n > 1 ? 1 : 0.6);
  const dist = R * (aspect < 1 ? 2.3 / Math.max(0.45, aspect) * 0.62 : 2.05);
  const el = (64 * Math.PI) / 180;
  return { pos: [0, dist * Math.sin(el), D + dist * Math.cos(el)], look: [0, 0, D - R * (n > 1 ? 0.06 : 0.55)], fov: 50, high: true };
}

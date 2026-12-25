/**
 * The hall's room plan and camera (plan 3.14, note 33): a fixed room, one pedestal for the course, one bay
 * per chapter along the back wall, doors on the side walls; key views (the overview and one per bay); an
 * orbit limited to about twenty degrees around the key view in use; a walk that steps between key views.
 * Pure: metres and radians in, metres and radians out. The page (room.js, camera.js) draws and moves by it.
 */

export const ORBIT = Object.freeze({
  azimuth: (22 * Math.PI) / 180,
  polarMin: (58 * Math.PI) / 180,
  polarMax: (84 * Math.PI) / 180,
  distanceMin: 0.75,
  distanceMax: 1.25,
});

const BAY_W = 5.0;   // two framed stills of about two metres each, readable from the overview
const BAY_GAP = 0.6;
const DEPTH = 9;
const HEIGHT = 4.2;

/** roomLayout(n) -> { width, depth, height, pedestal, bays: [{ x, z, w, h }], doors: [{ id, x, z, facing }] } */
export function roomLayout(n) {
  const count = Math.max(1, n);
  const span = count * BAY_W + (count - 1) * BAY_GAP;
  const width = Math.max(12, span + 4.4);
  const backZ = -DEPTH / 2 + 0.5;
  const bays = Array.from({ length: count }, (_, i) => ({ x: -span / 2 + BAY_W / 2 + i * (BAY_W + BAY_GAP), z: backZ, w: BAY_W, h: 2.6 }));
  const side = width / 2 - 0.05;
  const doors = [
    { id: 'atlas', x: -side, z: -1.4, facing: 1 },
    { id: 'session', x: -side, z: 1.6, facing: 1 },
    { id: 'capstone', x: side, z: -1.4, facing: -1 },
    { id: 'run', x: side, z: 1.6, facing: -1 },
  ];
  return { width, depth: DEPTH, height: HEIGHT, pedestal: { x: 0, z: 1.2, r: 0.75, h: 0.95 }, bays, doors };
}

/** The key views: the overview first, then one per bay, each a camera position and the point it looks at. */
export function keyViews(room) {
  // The overview stands inside the front of the room (the near wall would hide a view from beyond it) and
  // looks a little down at the bays, so the ceiling is a narrow lit band, not a slab over the picture.
  const overview = { id: 'overview', position: [0, 2.3, room.depth / 2 + 2.0], target: [0, 1.35, -1.2] };
  const bays = room.bays.map((b, i) => ({ id: `bay:${i}`, position: [b.x, 1.8, b.z + 4.8], target: [b.x, 1.5, b.z] }));
  return [overview, ...bays];
}

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

/** Orbit offsets around a key view: azimuth and polar in radians, distance as a factor of the view's own. */
export function clampOrbit({ azimuth, polar, distance }) {
  return {
    azimuth: clamp(azimuth, -ORBIT.azimuth, ORBIT.azimuth),
    polar: clamp(polar, ORBIT.polarMin, ORBIT.polarMax),
    distance: clamp(distance, ORBIT.distanceMin, ORBIT.distanceMax),
  };
}

/** The key view one step from `id` in direction `dir` (+1 or -1); the ends hold; an unknown id is the overview. */
export function walk(views, id, dir) {
  const at = views.findIndex((v) => v.id === id);
  if (at < 0) return views[0].id;
  return views[clamp(at + Math.sign(dir), 0, views.length - 1)].id;
}

const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const mix = (a, b, t) => a.map((v, k) => v + (b[k] - v) * t);

/** The camera between two key views at time t in 0..1 (eased cubically); exactly a at 0 and b at 1. */
export function viewAt(a, b, t) {
  if (t <= 0) return { position: a.position, target: a.target };
  if (t >= 1) return { position: b.position, target: b.target };
  const e = ease(t);
  return { position: mix(a.position, b.position, e), target: mix(a.target, b.target, e) };
}

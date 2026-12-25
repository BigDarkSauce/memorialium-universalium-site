// The angle a still shot is taken from, chosen so the subject fills the stage on both sides (round 5, critic
// change 3). Pure: no DOM, no three.js, no clock. Used by solve.js solveShot.
//
// A shot fitted at its one fixed angle binds on the subject's tighter side: a long organelle seen end-on, or a
// tall pair on a wide stage, comes out as a strip with a third of the stage left as floor. The director now
// tries a few turns of the azimuth (to bring the long axis broadside) and a few elevations within the shot's
// range (lower for a tall thing, higher to open a long flat one), fits each, and keeps the one that covers most of the
// stage rectangle, by the geometric mean of what it draws (the convex hull of its points on screen) and how far it
// reaches (their screen box); a small cost per degree keeps the shot's own character when nothing gains.
//
//   RANGE                     per shot: azimuth turns tried (degrees), how far below its elevation it may go,
//                             and the rise above it when the shot does not give one (FRAMING.tilt)
//   elevations(el, tilt, down)  degrees -> the elevations tried, in degrees
//   hullArea(pts)             square pixels inside the convex hull of screen points
//   pickAngle(q)              -> { pose, turn, el } the angle chosen (turn: degrees added to the shot's azimuth)

const DEG = Math.PI / 180;
const T12 = [0, -12, 12, -24, 24];
const T15 = [0, -15, 15, -30, 30, -45, 45];
/** Shots not named here keep their one angle (orbit, follow and track move; plate is flat). */
export const RANGE = Object.freeze({
  establish: { turns: T12, down: 6, tilt: 24 },
  handover: { turns: T12, down: 6, tilt: 24 },
  wide: { turns: T12, down: 8, tilt: 24 },
  medium: { turns: T15, down: 6, tilt: 30 },
  push: { turns: T15, down: 6, tilt: 30 },
  close: { turns: [0, -12, 12], down: 4 },
  cutaway: { turns: T15, down: 0, tilt: 18 },
  top: { turns: [0, 30, 60, 90, 120, 150], down: 0 },
  side: { turns: [0], down: 0, tilt: 18 },   // a profile is square to the principal's long side (solve.js): it is never turned off it
  two: { turns: [0, -20, 20, -40, 40, -70, 70, 90], down: 0, tilt: 30 },   // a pair side by side is a strip: from higher and a little along it, a group; one behind the other (the learner looking down their line) is turned broadside (integrator r5)
});
/** Turns (degrees) a drift's side view tries. */
const SIDE_DRIFT_TURNS = Object.freeze([0, -15, 15, -30, 30]);
/** Turns (degrees) also tried on a stage taller than it is wide. */
export const NARROW_TURNS = Object.freeze([-45, 45, -90, 90]);
/** Elevations (degrees) tried for a tall principal, and the shots that take a tall one from low down. */
export const TALL_ELS = Object.freeze([10, 16, 22]);
const LOW_FOR = Object.freeze(['establish', 'wide', 'medium', 'push', 'handover']);
/** Cost of a degree of turn and of a degree of elevation away from the shot's own (a share of the cover). */
export const COST = Object.freeze({ turn: 0.003, el: 0.004 });
const LOWEST = 4;

/**
 * The area of the convex hull of screen points (Andrew's monotone chain). A shot is never chosen by its screen box
 * alone: a thin rail laid across the diagonal has a large box and draws almost nothing in it.
 * @param {Array<{x:number,y:number}>} pts @returns {number} square pixels
 */
export function hullArea(pts) {
  const p = pts.filter((q) => Number.isFinite(q.x) && Number.isFinite(q.y)).sort((a, b) => a.x - b.x || a.y - b.y);
  if (p.length < 3) return 0;
  const cross = (o, a, b) => (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x);
  const chain = (list) => { const h = []; for (const q of list) { while (h.length >= 2 && cross(h[h.length - 2], h[h.length - 1], q) <= 0) h.pop(); h.push(q); } h.pop(); return h; };
  const hull = [...chain(p), ...chain([...p].reverse())];
  let twice = 0;
  for (let i = 0; i < hull.length; i += 1) { const a = hull[i]; const b = hull[(i + 1) % hull.length]; twice += a.x * b.y - b.x * a.y; }
  return Math.abs(twice) / 2;
}

/** @param {number} el degrees @param {number} tilt degrees above @param {number} down degrees below @returns {number[]} degrees */
export function elevations(el, tilt = 0, down = 0) {
  const top = Math.max(88, el);
  const out = [el - down, el, el + tilt / 2, el + tilt].map((e) => Math.max(LOWEST, Math.min(top, e)));
  return [...new Set(out.map((e) => Math.round(e * 1000) / 1000))];
}

/**
 * @param {{ name: string, az: number, el: number, tilt?: number, heldEl?: number, heldTurn?: number,
 *   fitAt: (el: number, az: number) => object, cover: (pose: object) => number }} q
 *   az, heldEl: radians; el, tilt: degrees (FRAMING). heldEl/heldTurn: the angle a first solve chose, kept while the
 *   shot is held. fitAt fits the subject at an angle; cover is the share of the stage its drawing takes.
 * @returns {{ pose: object, turn: number, el: number }} turn in degrees, el in radians
 */
export function pickAngle({ name, az, el, tilt = 0, heldEl, heldTurn, fitAt, cover, top = Infinity, tall = false, narrow = false, drift = false }) {
  // a drift's profile may turn a little off square and rise (round 6: statistics c1.u1's side drift was a strip at 0.38)
  const range = drift && name === 'side' ? { ...RANGE.side, turns: SIDE_DRIFT_TURNS } : RANGE[name] ?? { turns: [0], down: 0 };
  // on a stage taller than wide (a phone) the group is turned until its long side runs away from the lens (round 6: the
  // radiator was cut by the phone stage's right edge)
  const wide = narrow && range.turns.length > 1 ? [...new Set([...range.turns, ...NARROW_TURNS])] : range.turns;
  const turns = Number.isFinite(heldTurn) ? [heldTurn] : wide;
  // a tall single subject is taken side-on from low down (round 6, critic change 7: the engine's cylinder from above with
  // floor on both sides), never from higher than TALL_ELS; a drift never from over `top` (no grey overhead)
  const tried = tall && LOW_FOR.includes(name) ? [...new Set([...TALL_ELS, Math.min(el, TALL_ELS.at(-1))])] : elevations(el, range.tilt ?? tilt, range.down);
  const capped = tried.filter((e) => e <= top);
  const els = Number.isFinite(heldEl) ? [heldEl / DEG] : capped.length > 0 ? capped : [Math.min(el, top)];
  let best = null;
  for (const t of turns) {
    for (const e of els) {
      const pose = fitAt(e * DEG, az + t * DEG);
      const score = cover(pose) * (1 - COST.turn * Math.abs(t)) * (1 - COST.el * Math.abs(e - el));
      if (!best || score > best.score + 1e-9) best = { pose, turn: t, el: e * DEG, score };
    }
  }
  return { pose: best.pose, turn: best.turn, el: best.el };
}

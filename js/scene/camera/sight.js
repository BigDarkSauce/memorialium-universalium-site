// What a point of view may show (research note 19, open item 4). Pure: no DOM, no three.js, no clock.
//
// A view from the eye of an actor is worth showing only if it is a picture of something: the target
// a fair size and not edge-on (solve.js eyeView), no other body covering the frame, the sight lines
// to the target mostly free, the eye not rushing along. Otherwise the director films over the
// shoulder, and that view is chosen, of several sides and heights, so that neither the actor nor
// its target sits behind a third body.
//
//   Body  { id, box, kind?, clear?, parts?, pts? }
//         kind   the prop's kind; 'wire' is thin and neither covers nor blocks
//         clear  true for a body one sees through (glass): it neither covers the frame nor stops a sight line
//         parts  finer boxes of the same body (a stand: its ring and each leg), when the caller has them
//         pts    sampled points of what it draws (its vertices), when the caller has them: the share of the frame it
//                covers is then its silhouette (pointCover), not its inscribed ellipsoid. A hollow body (a cut organelle,
//                a ring) is all wall and no middle: the ellipsoid missed the wall that filled half the view from the sun.
//
// Sight lines are tested against the ellipsoid inscribed in each box (or each part), not the box:
// most props do not reach the corners of their bounds, and a box says "in the way" far too often.

import * as S from './solve.js';

export const SIGHT = Object.freeze({
  body: 0.36,      // share of the frame one other body may take in front of the target
  drawn: 0.25,     // the same, when the body's drawn silhouette is known (pointCover): a true share, not an ellipsoid's
  face: 0.25,      // a target with a face must turn it this far (a cosine) toward the eye: side-on and from behind it is a slab
  near: 0.08,      // a box grown by this share of its size still holds the eye
  blocked: 0.34,   // share of the nine sight lines to the target that may be stopped
  hidden: 0.4,     // share of a shoulder subject's screen box that may sit behind another body
  fast: 2.5,       // own sizes a second: faster than this the view from the eye is a blur
  rises: [24, 38, 54, 72],   // degrees above the floor the shoulder camera may stand
  seatless: ['wire', 'crowd', 'chart'],   // kinds seen over the shoulder, never from inside
  full: 0.45,      // the drawn share of the frame (./measure.js) at which a shoulder view counts as full: under it, it scores less
});

/** The way a prop with a face stands unless it says otherwise: facing the reader's side of the page. */
export const FRONT_NORMAL = Object.freeze([0, -1, 0]);
/** Kinds that have a face and a back (a dial, a rack front, a chart): from behind they are a blank slab. A leaf or a lamp has none. */
export const FACED = Object.freeze(['meter', 'server', 'chart', 'axis-frame', 'thermometer', 'person', 'house', 'factory', 'banner', 'monument']);
/** The way a body faces: what the caller says, else toward the reader when its kind has a face, else nowhere (null). */
export const frontOf = (kind, given) => (given === undefined ? (FACED.includes(kind) ? FRONT_NORMAL : null) : given);

const holds = (box, p, grow = 0) => p.every((v, k) => { const pad = (box.max[k] - box.min[k]) * grow; return v >= box.min[k] - pad && v <= box.max[k] + pad; });
const thin = (b) => b.kind === 'wire';
const partsOf = (b) => (b.parts && b.parts.length > 0 ? b.parts : [b.box]);

/** May this actor be looked out of at all? A wire, a crowd and a chart have no eye; nor has a body that wraps the scene. */
export function hasSeat(kind, box, sceneRadius) {
  if (SIGHT.seatless.includes(kind)) return false;
  return !(box && S.boxRadius(box) > S.POV_RULE.big * sceneRadius);
}

/** Does the segment a..b pass through the ellipsoid inscribed in the box? */
export function segmentHitsRound(a, b, box) {
  const c = S.boxCentre(box);
  const h = S.boxSize(box).map((v) => Math.max(v / 2, 1e-9));
  const p = [0, 1, 2].map((k) => (a[k] - c[k]) / h[k]);
  const d = [0, 1, 2].map((k) => (b[k] - a[k]) / h[k]);
  const dd = S.dot(d, d);
  const t = dd < 1e-18 ? 0 : S.clamp(-S.dot(p, d) / dd, 0, 1);
  return S.length(S.add(p, S.scale(d, t))) <= 1;
}

/**
 * How much of the frame a body takes under a pose, nearer than `reach` along the view: the share
 * of a 5 x 5 fan of rays through the frame that meet the ellipsoid inscribed in its box (so it is
 * right for a body beside, round or partly behind the camera too). depth is the distance of its
 * middle along the view; rect its screen box, when all of it is in front of the camera.
 * @returns {{ share: number, depth: number, rect: {x0:number,y0:number,x1:number,y1:number}|null }}
 */
export function coverShare(pose, viewport, box, reach = Infinity) {
  const eye = S.eyeOf(pose);
  const { f, r, u } = S.basis(pose.az, pose.el);
  const t = Math.tan((pose.fov * S.DEG) / 2);
  const aspect = viewport.width / viewport.height;
  const far = Number.isFinite(reach) ? reach : S.length(S.sub(S.boxCentre(box), eye)) + 2 * S.boxRadius(box);
  let hits = 0;
  for (let i = 0; i < 5; i += 1) for (let j = 0; j < 5; j += 1) {
    const nx = (i + 0.5) / 2.5 - 1 - pose.shift[0];
    const ny = (j + 0.5) / 2.5 - 1 - pose.shift[1];
    const dir = S.add(f, S.add(S.scale(r, nx * t * aspect), S.scale(u, ny * t)));
    if (segmentHitsRound(eye, S.add(eye, S.scale(dir, far)), box)) hits += 1;
  }
  const corners = S.boxCorners(box).map((p) => S.project(pose, viewport, p));
  const rect = corners.every((c) => c.depth > 1e-6) ? corners.reduce((a, c) => ({ x0: Math.min(a.x0, c.x), y0: Math.min(a.y0, c.y), x1: Math.max(a.x1, c.x), y1: Math.max(a.y1, c.y) }), { x0: Infinity, y0: Infinity, x1: -Infinity, y1: -Infinity }) : null;
  return { share: hits / 25, depth: S.project(pose, viewport, S.boxCentre(box)).depth, rect };
}

/** The grid pointCover marks: columns x rows over the frame. */
export const COVER_GRID = Object.freeze({ cols: 16, rows: 10 });
/**
 * The share of the frame a body's drawn points cover, nearer than `reach` along the view: the points are projected,
 * each column of a 16 x 10 grid is filled between the highest and lowest point of the body in it (a solid silhouette,
 * so a wall with vertices only on its rims still counts whole), and the filled cells are counted.
 * @param {object} pose @param {{width:number,height:number}} viewport @param {number[][]} pts @param {number} [reach]
 * @returns {number} 0..1
 */
export function pointCover(pose, viewport, pts, reach = Infinity) {
  const { cols, rows } = COVER_GRID;
  const lo = new Array(cols).fill(Infinity);
  const hi = new Array(cols).fill(-Infinity);
  for (const p of pts) {
    const s = S.project(pose, viewport, p);
    if (s.depth <= 1e-6 || s.depth >= reach) continue;
    const c = Math.floor((s.x / viewport.width) * cols);
    if (c < 0 || c >= cols) continue;
    const r = (s.y / viewport.height) * rows;
    lo[c] = Math.min(lo[c], r); hi[c] = Math.max(hi[c], r);
  }
  let cells = 0;
  for (let c = 0; c < cols; c += 1) if (hi[c] >= lo[c]) cells += Math.max(0, Math.min(rows, Math.ceil(hi[c])) - Math.max(0, Math.floor(lo[c])));
  return cells / (cols * rows);
}

/**
 * How many of nine sight lines from an eye to a target (its middle and eight points round it) are
 * stopped by other bodies. A target tucked inside a body one cannot see through is fully blocked.
 * @returns {{ share: number, centre: boolean, by: string[] }}
 */
export function sightBlocked(eye, target, bodies) {
  const goal = S.boxCentre(target);
  const d = S.sub(goal, eye);
  const far = S.length(d);
  if (far < 1e-9) return { share: 1, centre: true, by: [] };
  const solid = bodies.filter((b) => !thin(b) && !b.clear && !holds(b.box, eye));
  const wrap = solid.filter((b) => holds(b.box, goal));
  if (wrap.length > 0) return { share: 1, centre: true, by: wrap.map((b) => b.id) };
  const { az, el } = S.anglesOf(S.scale(d, -1));
  const { r, u } = S.basis(az, el);
  const half = S.boxSize(target).map((v) => v / 2);
  const reach = (axis) => 0.5 * (Math.abs(axis[0]) * half[0] + Math.abs(axis[1]) * half[1] + Math.abs(axis[2]) * half[2]);
  const by = new Set();
  let stopped = 0;
  let centre = false;
  for (let i = -1; i <= 1; i += 1) for (let j = -1; j <= 1; j += 1) {
    const end = S.add(eye, S.scale(S.add(d, S.add(S.scale(r, i * reach(r)), S.scale(u, j * reach(u)))), 0.94));
    const hit = solid.filter((b) => partsOf(b).some((part) => segmentHitsRound(eye, end, part)));
    if (hit.length === 0) continue;
    stopped += 1;
    if (i === 0 && j === 0) centre = true;
    for (const b of hit) by.add(b.id);
  }
  return { share: stopped / 9, centre, by: [...by] };
}

/**
 * The view from an eye toward a target among other bodies: solve.js eyeView, and then nothing in
 * front of it. why: 'covered' (a body holds the eye, or takes most of the frame before the target),
 * 'blocked' (the sight lines are stopped), or eyeView's own reasons.
 * 'from-behind' (the target has a face and the eye is beside or behind it: the back of a meter
 * and the side of a server are slabs).
 * @param {{ eye: number[], target: object, size: number, viewport: object, rect?: object|null, bodies?: object[], front?: number[]|null }} q
 *   front: the way the target faces (frontOf); null, the default, for a body with no front
 * @returns {{ ok: boolean, why: string|null, by: string|null, pose: object, fov: number, cover: number, quality: number }}
 */
export function judgeEye({ eye, target, size, viewport, rect = null, bodies = [], front = null }) {
  const view = S.eyeView(eye, target, size, viewport, rect);
  if (!view.ok) return { ...view, by: null };
  if (front && S.dot(S.unit(S.sub(S.boxCentre(target), eye)), S.unit(front)) > -SIGHT.face) return { ...view, ok: false, why: 'from-behind', by: null };
  const reach = S.project(view.pose, viewport, S.boxCentre(target)).depth;
  for (const b of bodies) {
    if (thin(b)) continue;
    // an eye that sits inside another body (a burner under its stand, the gas in its cylinder) sees that body, glass or not
    if (holds(b.box, eye, SIGHT.near)) return { ...view, ok: false, why: 'covered', by: b.id };
    if (b.clear) continue;
    const drawn = b.pts?.length > 0;
    const share = drawn ? pointCover(view.pose, viewport, b.pts, reach) : coverShare(view.pose, viewport, b.box, reach).share;
    if (share > (drawn ? SIGHT.drawn : SIGHT.body)) return { ...view, ok: false, why: 'covered', by: b.id };
  }
  const s = sightBlocked(eye, target, bodies);
  if (s.centre || s.share > SIGHT.blocked) return { ...view, ok: false, why: 'blocked', by: s.by[0] ?? null };
  return { ...view, by: null };
}

const rectOf = (pose, viewport, box) => S.screenBox(pose, viewport, S.boxCorners(box));
const area = (r) => Math.max(0, r.x1 - r.x0) * Math.max(0, r.y1 - r.y0);
const shared = (a, b) => Math.max(0, Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0)) * Math.max(0, Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0));

/**
 * How an over-the-shoulder pose does among other bodies: is the camera inside one, or one taking
 * the frame in front of the pair (covered); how much of the actor and of the target sits behind others.
 * A body that holds the middle of the actor or of the target is their container and is not counted.
 * @returns {{ covered: boolean, actor: number, target: number, by: string|null }}
 */
export function judgeShoulder(pose, viewport, actor, target, bodies = []) {
  const cam = S.eyeOf(pose);
  const subjects = [actor, target].filter(Boolean);
  const mids = subjects.map(S.boxCentre);
  const depths = mids.map((m) => S.project(pose, viewport, m).depth);
  const rects = subjects.map((b) => rectOf(pose, viewport, b));
  const hidden = subjects.map(() => 0);
  let covered = false;
  let by = null;
  for (const b of bodies) {
    if (thin(b)) continue;
    if (holds(b.box, cam) && !b.clear) { covered = true; by = b.id; continue; }
    if (mids.some((m) => holds(b.box, m))) continue;
    if (b.clear) continue;
    const c = coverShare(pose, viewport, b.box, Math.min(...depths));
    if (c.share > SIGHT.body) { covered = true; by = b.id; }
    if (!c.rect) continue;
    subjects.forEach((_, k) => { if (c.depth < depths[k]) hidden[k] = Math.min(1, hidden[k] + (Math.PI / 4) * shared(c.rect, rects[k]) / Math.max(1e-9, area(rects[k]))); });
  }
  return { covered, actor: hidden[0], target: target ? hidden[1] : 0, by };
}

/**
 * The over-the-shoulder shot of an actor at its target, among other bodies: of the sides
 * (POV_RULE.turns) and heights (SIGHT.rises) the one that shows the target largest, face-on, and
 * with nothing in front of the pair. `turn` and `rise` keep a choice once made.
 * `drawn(pose)`, when given, is the drawn share of the frame (./measure.js): a side whose picture is a thin strip
 * among empty floor scores less (round 6: every view taken holds at least 0.3 of the frame).
 * @param {{ actor: object, target: object|null, viewport: object, rect: object, here?: number, bodies?: object[], turn?: number|null, rise?: number|null, yaw?: number, pitch?: number, zoom?: number, drawn?: ((pose: object) => number)|null, fill?: number }} q
 * @returns {{ pose: object, turn: number, rise: number, quality: number, keep: number[][], covered: boolean, hidden: number }}
 */
export function shoulderPick({ actor, target, viewport, rect, here = S.FRONT, bodies = [], turn = null, rise = null, yaw = 0, pitch = 0, zoom = 1, drawn = null, fill = S.POV_RULE.shoulderFill }) {
  const base = S.POV_RULE.shoulderEl;
  const at = (t, up) => {
    const v = S.shoulderView({ actor, target, viewport, rect, here, turn: t, yaw, pitch: (up - base) * S.DEG + pitch, zoom, fill });
    const j = judgeShoulder(v.pose, viewport, actor, target, bodies);
    return { ...v, rise: up, covered: j.covered, hidden: Math.max(j.actor, j.target), behind: j };
  };
  if (turn !== null && rise !== null) return at(turn, rise);
  if (!target && bodies.length === 0) return at(turn ?? S.POV_RULE.turns[0], rise ?? base);
  const score = (v) => {
    let share = 1;
    let own = 0;
    if (target) {
      const t = rectOf(v.pose, viewport, target);
      const a = rectOf(v.pose, viewport, actor);
      own = shared(t, a) / Math.max(1e-9, area(t));
      share = Math.max((t.x1 - t.x0) / rect.width, (t.y1 - t.y0) / rect.height);
    }
    const face = v.quality >= S.POV_RULE.quality ? Math.min(1, v.quality / 0.7) : 0.2 * v.quality;
    const full = drawn ? Math.min(1, drawn(v.pose) / SIGHT.full) : 1;
    return share * (1 - 0.8 * own) * face * (1 - v.behind.target) * (1 - 0.6 * v.behind.actor) * (v.covered ? 0.05 : 1)
      * (1 - 0.002 * Math.abs(v.turn)) * (1 - 0.006 * (v.rise - base)) * full;
  };
  let best = null;
  let bestScore = -Infinity;
  for (const up of rise !== null ? [rise] : SIGHT.rises) for (const t of turn !== null ? [turn] : S.POV_RULE.turns) {
    const v = at(t, up);
    const s = score(v);
    if (s > bestScore + 1e-9) { best = v; bestScore = s; }
  }
  return best;
}

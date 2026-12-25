/**
 * The hall as a room one stands in. model/hall.js measures the walls as one strip of metres round
 * the perimeter; this module turns a metre of that strip into a point of the floor plan, says where
 * the eye stands and which way it faces, what a point of the window looks at, where the furniture
 * stands and what a walker bumps into. Pure: no DOM, no clock.
 *
 * The plan: x runs east from the west wall (0..w), y runs south from the north wall (0..d), heights
 * are metres above the floor. A facing is in degrees, clockwise seen from above: 0 looks at the north
 * wall, 90 at the east wall. The perimeter starts in the north-west corner and runs clockwise, so
 * seen from inside every wall is read from left to right.
 */
import { perimeter, walls, wallAt, door, EYE } from './hall.js';

export const ROOM = Object.freeze({
  back: 4.4,          // overview: the eye stands this far from the wall it looks at (less in a small hall)
  walk: 2.8,          // walk: the eye is set down this far in front of a bookcase
  approach: 2.5,      // taking a scroll out: the eye comes this close
  margin: 0.95,       // a walker keeps this far from a wall (the bookcases stand 0.42 m proud of it)
  caseDepth: 0.42,
  near: Object.freeze([0.7, 1.6]), // overview: how far the lens may open out or close in (the eye itself stays on its track)
  fill: 0.7,          // overview: a bookcase flown to fills this share of the window's width, as far as the lens allows
  pad: 0.32,          // a walker's half width, kept from furniture
  turn: 80,           // degrees a second, arrow keys
});

const RAD = Math.PI / 180;
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const round = (v, n = 1000) => Math.round(v * n) / n;

/** A metre of the strip brought into 0..perimeter (the walls close into a ring). */
export function wrapAt(dims, at) {
  const L = perimeter(dims);
  return ((at % L) + L) % L;
}

/** The shortest way round from one metre of the ring to another, signed. */
export function ringDelta(dims, from, to) {
  const L = perimeter(dims);
  let dlt = (((to - from) % L) + L) % L;
  if (dlt > L / 2) dlt -= L;
  return dlt;
}

/**
 * A metre of the strip as a point at the foot of its wall.
 * @returns {{ x: number, y: number, nx: number, ny: number, facing: number, wall: string, along: number }} n = the way into the room
 */
export function wallPoint(dims, at) {
  const a = wrapAt(dims, at);
  const wall = wallAt(dims, a);
  const along = clamp(a - wall.from, 0, wall.length);
  if (wall.name === 'north') return { x: along, y: 0, nx: 0, ny: 1, facing: 0, wall: wall.name, along };
  if (wall.name === 'east') return { x: dims.w, y: along, nx: -1, ny: 0, facing: 90, wall: wall.name, along };
  if (wall.name === 'south') return { x: dims.w - along, y: dims.d, nx: 0, ny: -1, facing: 180, wall: wall.name, along };
  return { x: 0, y: dims.d - along, nx: 1, ny: 0, facing: 270, wall: wall.name, along };
}

/** A facing in 0..360. */
export const turnOf = (deg) => ((deg % 360) + 360) % 360;
/** The facing equal to `to` that is nearest to `from` (so a turn never goes the long way round). */
export function nearTurn(from, to) {
  return from + (((to - from + 540) % 360) + 360) % 360 - 180;
}

/**
 * The track the eye of the overview keeps to: a rectangle this far in from the walls ([along x, along y]).
 * Across the short side it is the middle line (the aisle); along the long side it reaches far enough
 * towards the end walls for a bookcase near a corner to be seen nearly square on. The eye is the
 * point of the track nearest to what it looks at, so it never jumps when the look passes a corner.
 */
export function eyeTrack(dims) {
  const inset = (len, other) => (len <= other ? Math.min(ROOM.back, len / 2) : Math.min(len / 2, clamp(len / 5, 2.8, ROOM.back)));
  return [inset(dims.w, dims.d), inset(dims.d, dims.w)];
}

/**
 * Overview: the eye keeps to the middle of the hall and turns to the wall metre it looks at.
 * @param {{ w: number, d: number }} dims
 * @param {number} at metre of the strip looked at
 * @returns {{ x: number, y: number, yaw: number, dist: number }}
 */
export function overviewPose(dims, at) {
  const W = wallPoint(dims, at);
  const [mx, my] = eyeTrack(dims);
  const x = clamp(W.x, mx, dims.w - mx);
  const y = clamp(W.y, my, dims.d - my);
  return { x: round(x), y: round(y), yaw: turnOf(Math.atan2(W.x - x, -(W.y - y)) / RAD), dist: Math.hypot(W.x - x, W.y - y) };
}

/** Standing squarely before a metre of the strip, `dist` metres from the wall. */
export function standPose(dims, at, dist = ROOM.walk) {
  const W = wallPoint(dims, at);
  const far = Math.min(dist, (W.nx ? dims.w : dims.d) - ROOM.margin);
  return {
    x: round(clamp(W.x + W.nx * far, ROOM.margin, dims.w - ROOM.margin)),
    y: round(clamp(W.y + W.ny * far, ROOM.margin, dims.d - ROOM.margin)),
    yaw: W.facing, dist: far,
  };
}

/** Just inside the door, looking into the hall. */
export function doorPose(dims) {
  const W = wallPoint(dims, door(dims).at);
  return { x: W.x + W.nx * 0.5, y: W.y + W.ny * 0.5, yaw: turnOf(W.facing + 180), dist: 0.5 };
}

const hitAt = (dims, wall, hx, hy) => {
  if (wall === 'north') return hx;
  if (wall === 'east') return dims.w + hy;
  if (wall === 'south') return dims.w + dims.d + (dims.w - hx);
  return 2 * dims.w + dims.d + (dims.d - hy);
};

/** A ray on the plan from (ox, oy) along (dx, dy), against the walls moved `inset` into the room. */
function rayWalls(dims, ox, oy, dx, dy, inset = 0) {
  let best = null;
  const lo = inset;
  const hx = dims.w - inset;
  const hy = dims.d - inset;
  const tryHit = (t, wall) => {
    if (!(t > 1e-6) || (best && t >= best.t)) return;
    const x = ox + dx * t;
    const y = oy + dy * t;
    if (x < lo - 1e-6 || x > hx + 1e-6 || y < lo - 1e-6 || y > hy + 1e-6) return;
    best = { t, wall, x, y };
  };
  if (dy < 0) tryHit((lo - oy) / dy, 'north');
  if (dy > 0) tryHit((hy - oy) / dy, 'south');
  if (dx > 0) tryHit((hx - ox) / dx, 'east');
  if (dx < 0) tryHit((lo - ox) / dx, 'west');
  return best;
}

/**
 * What the eye looks at: the metre of the strip straight ahead, and how far it is.
 * @param {{ x: number, y: number, yaw: number }} pose
 * @returns {{ at: number, dist: number, wall: string }}
 */
export function faced(dims, pose) {
  const x = clamp(pose.x, 0.01, dims.w - 0.01);
  const y = clamp(pose.y, 0.01, dims.d - 0.01);
  const hit = rayWalls(dims, x, y, Math.sin(pose.yaw * RAD), -Math.cos(pose.yaw * RAD));
  if (!hit) return { at: 0, dist: 0, wall: 'north' };
  return { at: wrapAt(dims, hitAt(dims, hit.wall, clamp(hit.x, 0, dims.w), clamp(hit.y, 0, dims.d))), dist: hit.t, wall: hit.wall };
}

/**
 * A point of the window as a point of a wall. `dx`, `dy` are pixels from the vanishing point
 * (right and down), `P` the perspective distance in pixels.
 * @param {number} [inset] metres the wall plane is moved into the room (a bookcase front stands proud)
 * @returns {{ x: number, y: number, wall: string, t: number }|null} x = metre of the strip, y = metres above the floor
 */
export function unproject(dims, pose, P, dx, dy, inset = 0, eye = EYE) {
  const s = Math.sin(pose.yaw * RAD);
  const c = Math.cos(pose.yaw * RAD);
  const hit = rayWalls(dims, pose.x, pose.y, s + c * (dx / P), -c + s * (dx / P), inset);
  if (!hit) return null;
  return { x: hitAt(dims, hit.wall, hit.x, hit.y), y: eye - hit.t * (dy / P), wall: hit.wall, t: hit.t };
}

/**
 * A point of the room as a point of the window.
 * @param {{ x: number, y: number, h: number }} p plan metres and height
 * @returns {{ dx: number, dy: number, depth: number }} pixels from the vanishing point; depth <= 0 is behind the eye
 */
export function project(pose, P, p, eye = EYE) {
  const s = Math.sin(pose.yaw * RAD);
  const c = Math.cos(pose.yaw * RAD);
  const rx = p.x - pose.x;
  const ry = p.y - pose.y;
  const depth = rx * s - ry * c;
  const side = rx * c + ry * s;
  if (depth <= 1e-6) return { dx: 0, dy: 0, depth };
  return { dx: (side / depth) * P, dy: ((eye - p.h) / depth) * P, depth };
}

/** Whether a box on the plan (centre and size), grown by `pad`, lies on the track of the overview's eye. */
export function onTrack(dims, q, pad = 0) {
  const [mx, my] = eyeTrack(dims);
  const x0 = q.x - q.w / 2 - pad;
  const x1 = q.x + q.w / 2 + pad;
  const y0 = q.y - q.d / 2 - pad;
  const y1 = q.y + q.d / 2 + pad;
  const overX = x1 >= mx && x0 <= dims.w - mx;
  const overY = y1 >= my && y0 <= dims.d - my;
  const crosses = (v, lo, hi) => v >= lo && v <= hi;
  return (overX && (crosses(my, y0, y1) || crosses(dims.d - my, y0, y1))) || (overY && (crosses(mx, x0, x1) || crosses(dims.w - mx, x0, x1)));
}

/**
 * The furniture of the hall, placed from its size. The middle of the hall is an aisle with a
 * carpet (the eye of the overview keeps to it); reading tables stand in two rows between the
 * aisle and the walls, a lectern and a globe close the ends of the aisle, chandeliers hang over it.
 * `turn` is the facing of a piece's front in degrees.
 * @returns {{ along: 'x'|'y', carpet: { x: number, y: number, w: number, d: number }, pieces: Array<{ kind: string, x: number, y: number, w: number, d: number, h: number, turn: number, solid: boolean }> }}
 *   x, y = the centre of a piece; w, d = its size along x and y
 */
export function furniture(dims) {
  const alongX = dims.w >= dims.d;
  const long = alongX ? dims.w : dims.d;
  const short = alongX ? dims.d : dims.w;
  // u runs along the long side, v across; the aisle is v = short / 2
  const put = (u, v, lu, lv) => (alongX ? { x: u, y: v, w: lu, d: lv } : { x: v, y: u, w: lv, d: lu });
  const pieces = [];
  const carpetLen = Math.max(3, long - 5.2);
  const carpet = put(long / 2, short / 2, carpetLen, Math.min(2.6, short - 5));
  const off = clamp(short / 2 - 2.4, 1.75, 2.9);
  const rows = short >= 7.4 ? [short / 2 - off, short / 2 + off] : [];
  const count = Math.max(1, Math.min(5, Math.floor((long - 5) / 5.2)));
  const pitch = (long - 5) / count;
  for (const v of rows) {
    const side = v < short / 2 ? -1 : 1;
    for (let i = 0; i < count; i += 1) {
      const u = 2.5 + pitch * (i + 0.5);
      // the door opens onto the middle of its wall: no table stands in the way in
      const t = put(u, v, 2.3, 0.9);
      const way = wallPoint(dims, door(dims).at);
      if (Math.abs(t.x - (way.x + way.nx * 2)) < 1.9 && Math.abs(t.y - (way.y + way.ny * 2)) < 1.9) continue;
      const bench = put(u, v - side * 0.78, 1.9, 0.36);
      // in a hall wide both ways the eye's track is a ring: nothing stands on it
      if (onTrack(dims, t, 0.7) || onTrack(dims, bench, 0.7)) continue;
      pieces.push({ kind: 'table', ...t, h: 0.76, turn: alongX ? 0 : 90, solid: true, papers: i % 2 === 0 });
      pieces.push({ kind: 'bench', ...bench, h: 0.45, turn: alongX ? 0 : 90, solid: true });
    }
  }
  // the lectern and the globe close the ends of the aisle; the one that would stand in the way in from the door steps aside
  const dr = wallPoint(dims, door(dims).at);
  const inDoorway = (q) => Math.abs((q.x - dr.x) * dr.ny - (q.y - dr.y) * dr.nx) < 1.5 && (q.x - dr.x) * dr.nx + (q.y - dr.y) * dr.ny < 3.2;
  const stand = (u, lu) => { const q = put(u, short / 2, lu, lu); return inDoorway(q) ? put(u, short / 2 + 1.8, lu, lu) : q; };
  pieces.push({ kind: 'lectern', ...stand(2.1, 0.6), h: 1.25, turn: alongX ? 90 : 180, solid: true });
  pieces.push({ kind: 'globe', ...stand(long - 2.1, 0.7), h: 1.3, turn: 0, solid: true });
  const hang = Math.max(1, Math.min(4, Math.round(long / 9)));
  for (let i = 0; i < hang; i += 1) pieces.push({ kind: 'chandelier', ...put((long * (i + 0.5)) / hang, short / 2, 1.3, 1.3), h: 1.1, turn: 0, solid: false });
  return { along: alongX ? 'x' : 'y', carpet, pieces };
}

/** What a walker cannot pass through: the solid furniture as boxes on the plan. */
export function obstacles(pieces) {
  return pieces.filter((p) => p.solid).map((p) => ({ x0: p.x - p.w / 2, x1: p.x + p.w / 2, y0: p.y - p.d / 2, y1: p.y + p.d / 2 }));
}

const blocked = (x, y, boxes, pad) => boxes.some((b) => x > b.x0 - pad && x < b.x1 + pad && y > b.y0 - pad && y < b.y1 + pad);

/**
 * Where a walker is set down to look at a metre of the strip: square before it, or, when a table
 * stands there, the nearest free place to one side (still facing the same wall).
 * @returns {{ x: number, y: number, yaw: number, dist: number }}
 */
export function freeStand(dims, at, boxes = [], dist = ROOM.walk) {
  for (let step = 0; step <= 8; step += 1) {
    for (const side of step === 0 ? [0] : [-1, 1]) {
      const W = wallPoint(dims, at);
      const off = side * step * 0.4;
      if (W.along + off < ROOM.margin || W.along + off > (W.nx ? dims.d : dims.w) - ROOM.margin) continue;
      const pose = standPose(dims, at + off, dist);
      if (!blocked(pose.x, pose.y, boxes, ROOM.pad)) return pose;
    }
  }
  return standPose(dims, at, dist);
}

/**
 * Where a walk begins when the eye looks at a metre of the strip: where the overview's eye stands
 * (the aisle, well back from the wall), facing the same point, so the first frame of a walk is the
 * bookcase with its furniture and the room round it, never a close-up of one window or bare wall.
 * A walker cannot stand inside furniture: then the nearest free place as far back.
 * @returns {{ x: number, y: number, yaw: number, dist: number }}
 */
export function walkStart(dims, at, boxes = []) {
  const o = overviewPose(dims, at);
  if (!blocked(o.x, o.y, boxes, ROOM.pad) && o.dist >= ROOM.walk) return o;
  return freeStand(dims, at, boxes, Math.max(ROOM.walk, Math.min(ROOM.back, o.dist)));
}

/** How far past a bookcase's ends the eye may look and still be "on" it: its presses stand there (PRESS.w + gap). */
export const HOME_REACH = 1.7;

/**
 * The bookcase the overview comes home to. Overview is the way back to the shelves from wherever a walk
 * ended (hall-overview-2: after a walk that turned to the east window it kept looking at the window, and
 * the scroll stood at x = -5617): the bookcase the eye looks at, or its presses; else the first of `also`
 * (metres: the scroll in hand, then the hall's own, heroAt) that lies on a bookcase; else any bookcase standing.
 * @param {Array<{ at: number, x0: number, x1: number, homeless?: boolean }>} cases from layoutCases
 * @param {{ w: number, d: number }} dims
 * @param {number} lookAt the metre of the walls straight ahead
 * @param {Array<number|null|undefined>} [also]
 * @returns {object|null} the bookcase
 */
export function homeCase(cases, dims, lookAt, also = []) {
  const standing = cases.filter((c) => !c.homeless);
  const off = (c, at) => Math.max(0, Math.abs(ringDelta(dims, c.at, at)) - (c.x1 - c.x0) / 2);
  const onto = (at, reach) => {
    if (!Number.isFinite(at)) return null;
    let best = null;
    for (const c of standing) { const g = off(c, at); if (g <= reach && (!best || g < best.g)) best = { c, g }; }
    return best ? best.c : null;
  };
  return onto(lookAt, HOME_REACH) ?? also.map((at) => onto(at, 1e-6)).find(Boolean) ?? standing[0] ?? null;
}

/**
 * One step of a walk: forward along the facing, sideways, and a turn. The walker stays inside the
 * walls and slides along furniture instead of passing through it.
 * @param {{ x: number, y: number, yaw: number }} pose
 * @param {{ forward?: number, strafe?: number, turn?: number }} move metres and degrees for this step
 * @param {Array<{ x0: number, x1: number, y0: number, y1: number }>} [boxes]
 * @returns {{ x: number, y: number, yaw: number }}
 */
export function walkStep(dims, pose, move, boxes = []) {
  const yaw = turnOf(pose.yaw + (move.turn ?? 0));
  const s = Math.sin(yaw * RAD);
  const c = Math.cos(yaw * RAD);
  const f = move.forward ?? 0;
  const r = move.strafe ?? 0;
  const tx = clamp(pose.x + s * f + c * r, ROOM.margin, dims.w - ROOM.margin);
  const ty = clamp(pose.y - c * f + s * r, ROOM.margin, dims.d - ROOM.margin);
  let { x, y } = pose;
  if (!blocked(tx, y, boxes, ROOM.pad) || blocked(x, y, boxes, ROOM.pad)) x = tx;
  if (!blocked(x, ty, boxes, ROOM.pad) || blocked(x, y, boxes, ROOM.pad)) y = ty;
  return { x, y, yaw };
}

/** A book press: a tall case of bound books that flanks a scroll case, so a small library's wall reads as a library. */
export const PRESS = Object.freeze({ w: 1.5, gap: 0.14, keep: 1.9, edge: 0.45 });

/**
 * The presses of one wall: one on each side of every scroll case where the wall has room for it and
 * still for a window or a desk beyond it (`keep`). A wall full of bookcases gets none. Pushes the
 * presses onto `out` and returns their stretches.
 * @returns {number[][]}
 */
function presses(wall, own, fixed, out) {
  const made = [];
  for (const c of own) {
    const before = Math.max(wall.from + PRESS.edge, ...fixed.filter(([, b]) => b <= c.x0 + 1e-9).map(([, b]) => b), ...made.filter(([, b]) => b <= c.x0 + 1e-9).map(([, b]) => b));
    const after = Math.min(wall.to - PRESS.edge, ...fixed.filter(([a]) => a >= c.x1 - 1e-9).map(([a]) => a));
    const need = PRESS.w + PRESS.gap + PRESS.keep;
    if (c.x0 - before >= need) made.push([c.x0 - PRESS.gap - PRESS.w, c.x0 - PRESS.gap, c.height]);
    if (after - c.x1 >= need) made.push([c.x1 + PRESS.gap, c.x1 + PRESS.gap + PRESS.w, c.height]);
  }
  for (const [a, b, hgt] of made) out.push({ kind: 'press', wall: wall.name, at: (a + b) / 2, w: b - a, h: hgt });
  return made.map(([a, b]) => [a, b]);
}

/**
 * What stands against the walls where the bookcases and the door leave room: a book press beside a
 * scroll case where there is room for one, windows with a bench
 * under every other one, and between them every third place a writing desk (a lamp, an open
 * scroll, a framed chart above); a stretch too narrow for a window holds a low cabinet with an
 * instrument on it. A bookcase never stands alone against bare wall.
 * @param {Array<{ at: number, x0: number, x1: number, homeless: boolean }>} cases
 * @returns {Array<{ kind: 'press'|'window'|'bench'|'desk'|'cabinet', wall: string, at: number, w: number, h?: number }>} at = metre of the strip of its middle; h = a press's height
 */
export function wallDecor(dims, cases) {
  const out = [];
  const dr = door(dims);
  let k = 0;
  for (const wall of walls(dims)) {
    const own = cases.filter((c) => !c.homeless && c.at >= wall.from && c.at < wall.to);
    const fixed = [...own.map((c) => [c.x0, c.x1]), ...(dr.at >= wall.from && dr.at < wall.to ? [[dr.from - 0.35, dr.to + 0.35]] : [])].sort((a, b) => a[0] - b[0]);
    const taken = [...fixed, ...presses(wall, own, fixed, out)].sort((a, b) => a[0] - b[0]);
    let from = wall.from + 0.45;
    for (const [a, b] of [...taken, [wall.to - 0.45, wall.to]]) {
      const gap = a - from;
      if (gap >= 1.9) {
        const count = Math.max(1, Math.floor(gap / 2.5));
        const pitch = gap / count;
        for (let i = 0; i < count; i += 1) {
          const at = from + pitch * (i + 0.5);
          k += 1;
          if (k % 3 === 2) { out.push({ kind: 'desk', wall: wall.name, at, w: Math.min(1.5, pitch - 0.5) }); continue; }
          out.push({ kind: 'window', wall: wall.name, at, w: Math.min(1.5, pitch - 0.5) });
          if (pitch >= 2.4 && i % 2 === 0) out.push({ kind: 'bench', wall: wall.name, at, w: 1.6 });
        }
      } else if (gap >= 1.15) out.push({ kind: 'cabinet', wall: wall.name, at: from + gap / 2, w: Math.min(1.1, gap - 0.15) });
      from = Math.max(from, b);
    }
  }
  return out;
}

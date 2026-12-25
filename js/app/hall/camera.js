/**
 * The eye in the hall. The hall is a room built of planes in one 3D rendering context (hall/world.js);
 * the eye is a place on the floor plan and a facing, and moving it is one transform on the room:
 * the room is turned and shifted the other way under a fixed perspective. A flight is a CSS
 * transition of that transform (no frame callbacks); a glide or a walk asks for frames only while
 * a key is held. Nothing runs when the hall is still.
 *
 *   overview  the eye keeps to the middle of the hall and turns to a metre of the walls (`at`); leaning
 *             in closes the lens (the picture grows about the vanishing point) and the eye stays where
 *             it is, so the reading tables never come between it and the shelves
 *   walk      the eye is a walker: forward, back, sideways, turning, stopped by walls and furniture
 *
 * `cam.x` is always the metre of the walls straight ahead, `cam.z` how near things are seen (1 = standing back).
 */
import { EYE } from '../model/hall.js';
import { ROOM, overviewPose, walkStart, freeStand, faced, unproject, walkStep, wrapAt, ringDelta, nearTurn, turnOf } from '../model/room.js';

const FLIGHT_MS = 800;
const EASE = 'cubic-bezier(0.65, 0, 0.35, 1)';
const STRIDE = 1.5;         // metres to one bob of the head
const BOB = 0.022;          // metres the eye rises and falls on a stride
const DRAG_TURN = 0.16;     // degrees a pixel, turning the head by a drag
const NEAR_FIT = 1.05;      // the most a fitted overview closes the lens on a small bookcase
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

/**
 * @param {{ wrap: HTMLElement, stage: HTMLElement, metrics: () => { S: number, P: number, cx: number, cy: number, vw: number },
 *   dims: () => { w: number, d: number, h: number }, boxes: () => object[], calm: () => boolean,
 *   onMove: (cam: { x: number, z: number }, settled: boolean) => void }} o
 */
export function createCamera({ wrap, stage, metrics, dims, boxes, calm, onMove }) {
  const cam = { x: 0, z: 1 };
  const st = { mode: 'overview', at: 0, near: 1, pose: { x: 1, y: 1, yaw: 0 }, shown: 0, walked: 0 };
  let flightTimer = 0;
  let frame = 0;
  let last = 0;
  let drive = { along: 0, forward: 0, strafe: 0, turn: 0 };

  /** How much the lens is closed: the picture is this many times larger about the vanishing point. */
  const lens = () => (st.mode === 'overview' ? st.near : 1);
  const driving = () => drive.along !== 0 || drive.forward !== 0 || drive.strafe !== 0 || drive.turn !== 0;
  function read() {
    const f = faced(dims(), st.pose);
    cam.x = Math.round(f.at * 100) / 100;
    cam.z = st.mode === 'overview' ? st.near : Math.round(clamp(ROOM.back / Math.max(0.4, f.dist), 0.5, 6) * 100) / 100;
    return f;
  }
  function apply() {
    const m = metrics();
    if (st.mode === 'overview') st.pose = overviewPose(dims(), st.at);
    st.shown = nearTurn(st.shown, st.pose.yaw);
    const k = lens();
    const eye = EYE + (calm() ? 0 : BOB * Math.sin((st.walked / STRIDE) * 2 * Math.PI));
    wrap.style.perspective = `${m.P}px`;
    wrap.style.perspectiveOrigin = `${m.cx}px ${m.cy}px`;
    stage.style.transform = `translate3d(${m.cx}px, ${m.cy}px, ${m.P}px) scale3d(${k.toFixed(3)}, ${k.toFixed(3)}, 1) rotateY(${st.shown.toFixed(2)}deg) translate3d(${(-st.pose.x * m.S).toFixed(1)}px, ${(eye * m.S).toFixed(1)}px, ${(-st.pose.y * m.S).toFixed(1)}px)`;
    read();
  }
  const endFlight = () => { clearTimeout(flightTimer); flightTimer = 0; stage.style.transition = ''; };
  function fly(want) {
    endFlight();
    const ms = calm() ? 0 : want ?? FLIGHT_MS;
    if (ms > 0) stage.style.transition = `transform ${ms}ms ${EASE}`;
    apply();
    onMove(cam, false);
    return new Promise((resolve) => { flightTimer = setTimeout(() => { endFlight(); onMove(cam, true); resolve(); }, ms); });
  }

  function step(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (!driving()) { frame = 0; onMove(cam, true); return; }
    if (st.mode === 'overview') {
      st.at = wrapAt(dims(), st.at + drive.along * dt);
      if (drive.forward) st.near = clamp(st.near * (1 + drive.forward * dt * 0.35), ROOM.near[0], ROOM.near[1]);
    } else {
      const next = walkStep(dims(), st.pose, { forward: drive.forward * dt, strafe: drive.strafe * dt, turn: drive.turn * dt }, boxes());
      st.walked += Math.hypot(next.x - st.pose.x, next.y - st.pose.y);
      st.pose = next;
    }
    apply();
    onMove(cam, false);
    frame = requestAnimationFrame(step);
  }

  return {
    cam,
    get mode() { return st.mode; },
    get pose() { return { ...st.pose }; },
    get at() { return st.at; },
    apply,
    /**
     * The lens for the overview that shows a bookcase `width` metres wide at `at` filling ROOM.fill of the
     * window: opened out in a small room, closed in on a small case, but never past NEAR_FIT, so the case keeps its room round it.
     */
    nearFor(at, width) {
      const m = metrics();
      const dist = overviewPose(dims(), at).dist - ROOM.caseDepth;   // to the front of the case, not the wall
      return Math.round(clamp((ROOM.fill * m.vw * dist) / (m.P * Math.max(0.5, width)), ROOM.near[0], NEAR_FIT) * 100) / 100;
    },
    /** Metres of wall the window shows across, at the wall straight ahead. */
    span() { const m = metrics(); return (m.vw / (m.P * lens())) * Math.max(1, faced(dims(), st.pose).dist); },
    /** Jump: `{ mode, at, near }` for the overview, `{ mode: 'walk', pose }` for a walker. */
    set(o) {
      endFlight();
      if (o.mode) st.mode = o.mode;
      if (st.mode === 'walk') st.pose = o.pose ? { x: o.pose.x, y: o.pose.y, yaw: turnOf(o.pose.yaw) } : walkStart(dims(), o.at ?? cam.x, boxes());
      else { st.at = wrapAt(dims(), o.at ?? cam.x); st.near = clamp(o.near ?? 1, ROOM.near[0], ROOM.near[1]); }
      apply();
      onMove(cam, true);
    },
    /** Fly to look at a metre of the walls; resolves on arrival. A walker is set down before it. */
    flyTo(at, o = {}) {
      if (st.mode === 'walk') st.pose = freeStand(dims(), at, boxes(), o.dist ?? ROOM.walk);
      else { st.at = wrapAt(dims(), at); if (o.near) st.near = clamp(o.near, ROOM.near[0], ROOM.near[1]); }
      return fly(o.ms);
    },
    /**
     * The overview of a metre of the walls with the lens at `near`, flown to from a walk or from anywhere
     * along the walls: the Overview button and V bring the eye home to the shelves this way (hall/index.js).
     */
    home(at, near, ms) {
      st.mode = 'overview';
      st.at = wrapAt(dims(), at);
      st.near = clamp(near ?? 1, ROOM.near[0], ROOM.near[1]);
      return fly(ms ?? 700);
    },
    /** Change how the eye moves, keeping what it looks at. */
    setMode(mode, ms) {
      if (mode === st.mode) return Promise.resolve();
      const at = cam.x;
      st.mode = mode;
      // a walk begins where the overview's eye stood, looking at the same thing: the bookcase and its room, not one window
      if (mode === 'walk') st.pose = walkStart(dims(), at, boxes()); else { st.at = at; st.near = 1; }
      return fly(ms ?? 700);
    },
    /**
     * Take the eye somewhere for a moment (the approach to a scroll, the way in through the door):
     * the eye flies to a pose as a walker would stand, and `release` flies it back to where it was.
     */
    visit(pose, ms) {
      const kept = { mode: st.mode, at: st.at, near: st.near, pose: { ...st.pose } };
      st.mode = 'walk';
      st.pose = { x: pose.x, y: pose.y, yaw: turnOf(pose.yaw) };
      const arrived = fly(ms);
      return { arrived, release: (back) => { st.mode = kept.mode; st.at = kept.at; st.near = kept.near; st.pose = kept.pose; return fly(back); } };
    },
    /** Speeds while keys are held: metres a second along the wall (overview) or forward and sideways (walk), degrees a second of turn. */
    drive(next) {
      drive = { along: 0, forward: 0, strafe: 0, turn: 0, ...next };
      if (driving() && !frame) { endFlight(); last = performance.now(); frame = requestAnimationFrame(step); }
    },
    /** A drag across the window by pixels: the overview slides along the wall, a walker turns the head. */
    drag(dxPixels) {
      endFlight();
      if (st.mode === 'overview') st.at = wrapAt(dims(), st.at - (dxPixels / (metrics().P * lens())) * st.pose.dist);
      else st.pose = { ...st.pose, yaw: turnOf(st.pose.yaw - dxPixels * DRAG_TURN) };
      apply();
      onMove(cam, false);
    },
    settle() { onMove(cam, true); },
    /** Close or open the lens (overview), or take a step (walk). `dir` is 1 towards the wall. */
    dolly(dir) {
      if (st.mode === 'overview') st.near = clamp(st.near * (dir > 0 ? 1.15 : 1 / 1.15), ROOM.near[0], ROOM.near[1]);
      else st.pose = walkStep(dims(), st.pose, { forward: dir * 0.6 }, boxes());
      return fly(260);
    },
    /** The shortest way round the walls from what the eye looks at to a metre of the strip. */
    awayFrom(at) { return ringDelta(dims(), cam.x, at); },
    /** A point of the window as a metre of the strip and metres above the floor, on the walls moved `inset` into the room. */
    toMetres(clientX, clientY, rect, inset = 0) {
      const m = metrics();
      return unproject(dims(), st.pose, m.P * lens(), clientX - rect.left - m.cx, clientY - rect.top - m.cy, inset);
    },
    destroy() { endFlight(); if (frame) cancelAnimationFrame(frame); frame = 0; drive = { along: 0, forward: 0, strafe: 0, turn: 0 }; },
  };
}

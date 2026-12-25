// The camera director of a scene (research note 18, section D; work package 4, camera part).
//
// One perspective camera, one director. The director owns the camera's position, rotation, lens
// and projection; nobody else writes them. The mathematics is pure and tested in node: ./solve.js
// (rig, fitting, moves), ./compose.js (keep-out rectangles, who a wide shot is of), ./sight.js (what a
// point of view may show). This file is the state machine round them; ./pov.js is its point-of-view
// part. No three.js is imported: `camera` is any object with the PerspectiveCamera surface used in
// apply() below, so the director also runs in node tests.
//
// INTERFACE
//
//   createDirector(camera, getBounds, opts) -> director
//     camera      THREE.PerspectiveCamera (world z up, as js/stage/look.js)
//     getBounds   (actorId) => { min: [x, y, z], max: [x, y, z] } | null   live world bounds of an actor
//     opts        every field optional:
//       viewport()        => { width, height }   CSS pixels of the canvas (default 1280 x 720)
//       actors()          => [actorId]           lifted actors, in the order P and [ ] walk them
//       shown(id)         => boolean             false while an actor has nothing to show (a crowd of none):
//                                                a point of view does not pick it as its target (default true)
//       kind(id)          => string | null       the prop's kind. 'wire' is wiring: a soft body in wide shots, no
//                                                neighbour, never in the way; 'wire', 'crowd' and 'chart' are seen
//                                                over the shoulder, never from inside
//       lift(id)          => 0..1                how far an actor has risen off the page (default 1): an unnamed
//                                                shot is fitted to what stands (0.08 and over), not to flat sketches
//       clear(id)         => boolean             glass: it neither covers a view nor stops a sight line (default false)
//       front(id)         => [x, y, z] | null    the way it faces; null: no front. Left undefined, a kind with a
//                                                face (sight.js FACED: meter, server, chart ...) faces the reader
//       parts(id)         => [Box] | null        finer bounds of one body (its parts; a crowd: one box per member drawn,
//                                                [] when none is): shots are fitted to them, and the sight test uses them
//       points(id)        => [[x, y, z]] | null  sampled world points of what it draws (vertices of its visible parts, a few
//                                                hundred): when given, shots are fitted to these (closest of all) and a point
//                                                of view counts the frame a body covers by its silhouette
//       members(id)       => [{ key, box }]      a crowd's drawn members, key stable while drawn (a point of view rides one)
//       raise(id)                                ask the host to stand an actor up (a point of view of a sketch waits for it)
//       scenery()         => [[[x, y, z]]]       points of each drawn prop of the place (trees, a ridge): counted in the fill
//       onRefuse(id, why)                        a point of view that waited (to rise, for a member) was given up
//       keepOut()         => [{ x, y, w, h }]    canvas rectangles under host panels (a Try-it card, a caption):
//                                                no subject goes under them and every shot is centred in the
//                                                largest clear rectangle beside them (width/height also read)
//       name(id)          => string              what the learner reads (default the id)
//       anchor(id, 'eye') => [x, y, z] | null    the prop's declared eye anchor, world space
//       heading(id)       => [x, y, z] | null    the actor's direction of travel, world space
//       page()            => Box | null          the page on the floor (plate; establish before anything lifts)
//       setBody(id, mode)                        mode 'hidden' | 'ghost' | null: how to draw an actor's
//                                                body while the camera is inside it or it blocks the view
//       onPin(text | null)                       the 'seen from: <name>' pin; the caller draws it
//       onVeil(v)                                0..1 opacity of the dip veil; the caller fades the canvas
//       onCut(id | null, plane | null)           cutaway: plane { point, normal } faces the camera
//       onShot({ name, asked, on, look, transition, mode })   debug chip. name is the shot as filmed, asked
//                                                the shot as named (they differ when a moving shot was stilled)
//       onSelect(id | null)
//       reducedMotion()   => boolean             default: the OS setting
//       inset             pixels kept clear inside the free rectangle (default 24)
//       margins           { top, right, bottom, left } pixels, or () => that: keep-out inside the free
//                         rectangle for overlays that sit on the picture (default: 44 px at the top for
//                         the callout box). The caption is kept out through freeFrame().
//       minHold           seconds a shot is held before a waiting shot may replace it (default 4)
//       now()             => seconds, a wall clock (default performance.now): only so that holdLeft()
//                         stays true while no frame is drawn and update() is not being called
//       hold              seconds an orbit shot takes for its 90 degrees (default 8)
//
//   director.shot(name, { on, look, cut, also, transition, margins, wait, moving })
//         -> { transition: 'cut'|'arc'|'dip'|'wait', seconds, name, varied }
//       name: one of the 15 SHOTS. on: actorId or [actorId] (first is the principal; omitted = all).
//       look: actorId, for pov. cut: actorId to cut away (default the principal when name is 'cutaway').
//       also: [actorId] that change in this step: framed with `on`, never the principal. Without it the
//         director finds them itself: an actor that lifts, moves or grows while a still shot is held is
//         taken into the frame (eased), unless that would shrink the subject to under half its size or the actor is
//         only passing through (it covers more than half its own size between two looks).
//       transition: force 'cut' | 'dip' | 'line' | 'arc'. By default every move is an eased arc.
//       margins: this shot's keep-out, instead of opts.margins.
//       wait: true = do not cut before the present shot has had its minimum hold: the shot is queued
//         and filmed when holdLeft() reaches 0 (a later shot() replaces it). For an automatic player;
//         a learner pressing Next is not made to wait (the default).
//       moving: true = a drift: keep a moving shot (push, follow, track, orbit, pov) even right after another; with no
//         `also`, the cast of the shot before it is held in frame too. Its angle (an orbit: its arc, ./orbit.js) is searched
//         for the fullest frame in which no body hides another, no face shows its back and the edge cuts nobody (./drift.js).
//         Otherwise a second moving shot is filmed still (push/follow/orbit as medium, track as wide, pov over the shoulder).
//       Every still shot is solved against the screen box of `on` plus `also`, at the angle in its range where that
//       covers most of the stage (./broad.js): 82 to 90 % of the stage rectangle on the binding side, no `on` actor
//       cropped. Unnamed, the shot is of what stands; wiring is held whole only as far as the things keep 64 %. A handover
//       with `on` and no `also` takes the two things standing nearest (its own kind first) into the frame.
//       A shot that would repeat the frame before it (same subject, same angle) is turned 28 degrees or, for top/side/two/
//       orbit, pulled back; varied: true. (The very same request again is a replay of the step, filmed as it was.)
//       establish and handover are three-quarter views (+40 and -38 degrees). Throws 'shot-empty' when nothing has bounds.
//   director.holdLeft() -> seconds until the present shot has been held for minHold (0: free to cut)
//   director.update(dt) -> moved     dt in seconds of wall-clock time. Call once per rendered frame, and after nextWake()
//       seconds when nothing is being rendered. Returns true when the camera or the veil changed and a frame must be drawn.
//   director.isMoving() -> boolean   true while the director needs frames at the display's rate (a shot that has come
//       within SETTLE.px of its pose has arrived: a still step draws nothing more)
//   director.nextWake() -> seconds until it wants a frame again (Infinity: never). The idle orbit is not "moving": it
//       asks for a frame every 1/30 s this way, so the weak GPU draws it at 30 fps at most.
//   director.orbitBy(dx, dy)         radians; an additive offset on the shot that decays (in pov: look around)
//   director.zoomBy(k, at?)          k < 1 closer; at { x, y } canvas pixels keeps that point under the cursor
//   director.panBy(dx, dy, ground?)  pixels, as a drag; ground = true slides along the floor (keys)
//   director.pov(actorId, lookAtId?, { transition, mode }) / exitPov({ transition })
//       Any actor, at any moment (./pov.js: a crowd is ridden by one member, an unraised actor is raised first through
//       opts.raise(id), and only an actor with no body at all is refused). From the eye when the target is a fair size,
//       face-on and in clear sight (./sight.js), else over the shoulder, from the side and height where nothing stands
//       before the pair. With no lookAtId the target is the step's subject, else the nearest actor that passes. Both
//       follow a moving actor. mode: 'eye' | 'shoulder' asks for one outright. Result transition 'raise': it waits.
//   director.follow(actorId | null)  keep the present framing on a moving actor
//   director.idle(on) slow idle orbit (1 degree a second, +-20, after 4 s still); lift(u) 0..1 the dolly from the flat plate
//   director.freeFrame(rect | null)  { x, y, width, height } canvas pixels not under panels or the caption
//   director.key(event) -> handled   arrows/WASD pan, Q/E quarter turns, +/- zoom, 0 reset, P cycle pov,
//                                    Esc leave pov, F follow the selection, T top view, [ ] select, V lock
//   director.select(id | null), director.reset(), director.resize() (bounds or canvas changed: solved again, eased to)
//   director.project(point) -> { x, y, depth }   canvas pixels through the pose now applied
//   director.inset(size) -> plan for the SVG overview (solve.js insetPlan), or null
//   director.state() -> plain object; director.restore(state) cuts back to it
//       state().frame = { fill, side, drawn, stage, over, cropped, rect, box, area }: how the picture sits on screen now.
//       fill: the screen box of everything drawn (opts.points projected) as a share of the free rectangle, the number a
//       pixel measure of the frame gives (./measure.js); side: the subject's tighter side in the stage rectangle; stage:
//       share of the canvas; over: pixels past the rectangle; cropped: `on` actors past the canvas edge; area: the clear
//       rectangle it was fitted into. state().cast: whom the picture is of. state().held, .holdLeft, .queued.
//
// Player rules kept here: minimum hold (wait / holdLeft), never two moving shots in a row, eased
// arcs for every move, the idle orbit. Left to the step player: reading-time slow motion, event
// reframing to a close-up, and the point-of-view bracket with its trail.

import * as S from './solve.js';
import * as C from './compose.js';
import { createPov } from './pov.js';
import { createReframe, SCAN } from './reframe.js';
import * as W from './whole.js';
import { frontOf } from './sight.js';
import { hullArea } from './broad.js';
import { drawnShare, pxApart, SETTLE } from './measure.js';
import { clearView } from './occlude.js';
import { driftBadness } from './drift.js';

export { SHOTS, MOVING_SHOTS, LENS, FRONT } from './solve.js';

const DIP = Object.freeze({ out: 0.16, back: 0.22 });
const IDLE = Object.freeze({ wait: 4, rate: 1 * S.DEG, swing: 20 * S.DEG, stop: 30 });
const GRAB = Object.freeze({ pause: 6, decay: 2.2, ease: 0.11 });
const ZOOM = Object.freeze({ min: 0.5, max: 2.5 });
const FOLLOW = Object.freeze({ first: 0.6, slow: 0.25, fast: 0.05 });
const KEY = Object.freeze({ pan: 70, zoom: 0.82, turn: Math.PI / 2 });
// reframing a held shot: how often the actors are looked at, what counts as a change, when to solve again
const EPS = 1e-6;
const SLOW_WAKE = 1 / SETTLE.slowFps - 0.01;   // the host adds 10 ms to a wake: a frame every 1/30 s at most
const UNVARIED = Object.freeze(['orbit', 'push', 'track']);
// drifts whose angle search weighs hidden bodies, backs and cut edges itself (./drift.js); the others are turned by ./occlude.js
const SEARCHED = Object.freeze(['orbit', 'establish', 'handover', 'wide', 'medium', 'push', 'close', 'top', 'two', 'cutaway']);

const list = (v) => (v === undefined || v === null ? [] : Array.isArray(v) ? v : [v]);
const zeroUser = () => ({ yaw: 0, pitch: 0, zoom: 1, pan: [0, 0, 0] });
const userIsZero = (u) => Math.abs(u.yaw) < 1e-4 && Math.abs(u.pitch) < 1e-4 && Math.abs(Math.log(u.zoom)) < 1e-4 && S.length(u.pan) < 1e-4;

/**
 * @param {object} camera THREE.PerspectiveCamera or a stand-in with the same fields
 * @param {(id: string) => ({min:number[],max:number[]}|null)} getBounds
 * @param {object} [opts] see the header
 */
export function createDirector(camera, getBounds, opts = {}) {
  const o = {
    viewport: () => ({ width: 1280, height: 720 }), actors: () => [], shown: () => true, name: (id) => id, anchor: () => null, heading: () => null, page: () => null,
    kind: () => null, clear: () => false, parts: () => null, front: () => undefined, lift: () => 1, keepOut: () => [],
    setBody: () => {}, onPin: () => {}, onVeil: () => {}, onCut: () => {}, onShot: () => {}, onSelect: () => {},
    reducedMotion: () => Boolean(globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches),
    now: () => (globalThis.performance?.now?.() ?? 0) / 1000,
    inset: S.INSET, margins: S.MARGINS, minHold: 4, hold: 8, ...opts,
  };

  let vp = o.viewport();
  let free = null;
  let req = null;            // { name, asked, on: [ids], also: [ids], look, cut, vbias, pull, margins }
  let base = null;           // { bias, pose, motion, keep, rect, fill } the solved shot
  let dirty = false;         // bounds, viewport or free rectangle changed: solve again
  let glide = false;         // the solved shot moved under a held camera: ease to it, do not jump
  let rigAz = S.FRONT + 20 * S.DEG;
  let motion = null;         // { kind, u, seconds, done, ... }
  let fly = null;            // { from, t, seconds, mode }
  let veil = null;           // { phase: 'out'|'back', t, at }
  let veilShown = 0;
  let cur = null;            // the authored pose now (no learner offsets)
  let applied = null;        // the pose last written to the camera
  let user = zeroUser();     // learner offsets as drawn
  let want = zeroUser();     // learner offsets as asked
  let grabT = Infinity;      // seconds since the learner last touched the camera
  let lock = false;
  let idleOn = true;
  let quiet = 0;             // seconds with no input and nothing playing
  let idleT = 0;
  let idleYaw = 0;
  let idleDir = 1;
  let idleFade = false;
  let liftU = 1;
  let follow = null;         // { id, c0, off, t, settled }
  let lastStatic = null;
  let lastMoving = false;    // the shot before this one was a moving shot
  let selected = null;
  let cutId = null;
  let lastMove = 'cut';
  let heldT = 0;             // seconds the present shot has been on screen since its move ended
  let queued = null;         // { name, opts } a shot waiting for the minimum hold
  let fedAt = o.now();       // the clock when update() last ran
  let varyN = 0;
  let scanT = 0;
  const areas = new WeakMap();   // shot request -> { sig, rect } the part of the stage it was fitted into

  const reduced = () => Boolean(o.reducedMotion());
  // what is not drawn is not framed: a crowd with no member left (its box is where its members were laid out)
  // and what stands is framed by what it draws: its parts (opts.parts), not the corners of its one box
  let drawnCache = new Map();
  function drawnOf(id) {
    if (drawnCache.has(id)) return drawnCache.get(id);
    const b = getBounds(id);
    const parts = b && (o.lift(id) ?? 1) >= SCAN.stands ? o.points?.(id) ?? o.parts(id) : null;   // sampled vertices fit closest
    const got = !b ? null : Array.isArray(parts) ? (parts.length === 0 ? null : S.drawnBox(parts) ?? b) : b;
    drawnCache.set(id, got);
    return got;
  }
  const boxesOf = (ids) => ids.filter((id) => o.shown(id) !== false).map(drawnOf).filter(Boolean);
  const allBoxes = () => boxesOf(o.actors());
  // a drift has no callout over it: no room kept for one, and a thinner inset (round 6)
  const marginsOf = (r) => r?.margins ?? (r?.drift ? S.DRIFT_ROOM.margins : typeof o.margins === 'function' ? o.margins() : o.margins);
  const insetOf = (r) => (r?.drift ? Math.min(o.inset, S.DRIFT_ROOM.inset) : o.inset);
  function sceneInfo() {
    const page = o.page();
    const u = S.unionBox([...allBoxes(), ...(page ? [page] : [])]);
    if (!u) return { centre: [0, 0, 0], radius: 1 };
    return { centre: S.boxCentre(u), radius: Math.max(S.boxRadius(u), 1e-6) };
  }
  const whole = () => free ?? { x: 0, y: 0, width: vp.width, height: vp.height };
  // while the whole sheet is rising (the host's lift) every actor is taken as it will stand: who is in a shot does not
  // depend on how far the lift had come when the step changed
  const roster = () => o.actors().filter((id) => o.shown(id) !== false).map((id) => ({ id, box: drawnOf(id), lift: liftU < 1 ? 1 : o.lift(id), kind: o.kind(id) }));
  const castNow = () => C.castOf(roster());
  const alsoBoxes = (r) => [...boxesOf([...(r.also ?? []), ...(r.whole ?? [])]), ...(r === req ? [...rf.extras.values()] : [])];
  /** What solveShot is told about a request, the part of the stage it goes into aside. A shot that names nobody is fitted to what stands. */
  function ctxOf(r, bias = 0, more = []) {
    const cast = r.on.length > 0 ? null : castNow();
    return {
      subject: boxesOf(r.on), also: [...alsoBoxes(r), ...more], all: cast ? cast.hard : allBoxes(), soft: cast ? cast.soft : [], page: o.page(), viewport: vp,
      inset: insetOf(r), margins: marginsOf(r), az: rigAz, bias: bias + (r.vbias ?? 0), pull: r.pull ?? 1, el: r.el, turn: r.turn,
      drift: Boolean(r.drift), badness: (r.drift || whole().height > whole().width) && r.turn === undefined && liftU >= 1 ? driftJudge(r) : null,   // ./drift.js
    };
  }
  const driftJudge = (r) => driftBadness({ vp, held: standingBoxes([...r.on, ...(r.also ?? []), ...(r.whole ?? [])]), front: (id) => frontOf(o.kind(id), o.front(id)), others: standingBoxes(o.actors()) });
  /**
   * The part of the stage a shot is fitted into: the free rectangle, or, with panels standing on it
   * (opts.keepOut), the clear rectangle beside them in which this subject comes out largest. The
   * choice is kept while the shot is held and made again when the panels or the stage change.
   */
  function areaOf(r) {
    const outs = o.keepOut() ?? [];
    const all = whole();
    if (outs.length === 0) return all;
    const sig = C.areaKey(all, outs);
    const had = r ? areas.get(r) : null;
    if (had && had.sig === sig) return had.rect;
    const cands = C.freeAreas(all, outs);
    let rect = cands[0];
    if (r && cands.length > 1) {
      let best = -Infinity;
      for (const c of cands) {
        let size = 0;
        try { const got = S.solveShot(r.name, { ...ctxOf(r), free: c }); size = hullArea(got.keep.map((q) => S.project(got.pose, vp, q))); } catch { size = 0; }
        if (size > best * 1.02) { best = size; rect = c; }
      }
    }
    if (r) areas.set(r, { sig, rect });
    return rect;
  }
  /** The rectangle a subject is promised: the clear part of the free rectangle less the inset and the keep-out margins. */
  function stageRect(r = req) {
    return S.marginRect(S.insetRect(areaOf(r), insetOf(r)), marginsOf(r));
  }

  function solve(r, bias = 0, more = []) {
    return S.solveShot(r.name, { ...ctxOf(r, bias, more), free: areaOf(r) });
  }
  function plateKey() {
    try { return S.solveShot('plate', { subject: [], all: allBoxes(), page: o.page(), viewport: vp, free: areaOf(null), inset: o.inset }).pose; } catch { return null; }
  }
  /** What the shot holds in frame: its `on` actors (all of them when none is named) and what changed. */
  function heldBoxes(r = req) {
    const on = boxesOf(r.on);
    return [...(on.length > 0 ? on : castNow().hard), ...alsoBoxes(r)];
  }

  function biasNow() {
    return idleYaw + (motion?.kind === 'orbit' ? motion.sweep * S.easeInOut(motion.u) : 0);
  }
  function solved() {
    const bias = biasNow();
    if (!base || dirty || Math.abs(bias - base.bias) > 1e-7) {
      const got = solve(req, bias);
      if (req.turn === undefined) { const area = areas.get(req); req = { ...req, turn: got.turn, el: got.pose.el }; if (area) areas.set(req, area); }
      const held = heldBoxes();
      base = { ...got, bias, fill: S.framingOf(got.pose, vp, got.rect, held).fill, n: held.length };
      if (dirty && follow) { const b = getBounds(follow.id); if (b) { follow.c0 = S.boxCentre(b); follow.off = [0, 0, 0]; } }
      dirty = false;
    }
    return base;
  }
  /** The authored pose for this instant: the solved shot, its own motion, follow, and the lift. */
  function authored() {
    let p = solved().pose;
    if (motion?.kind === 'push') p = S.interpPose(motion.from, p, 1 - (1 - motion.u) ** 3, 'arc');
    else if (motion?.kind === 'track') {
      const edge = 0.15;
      const u = motion.u;
      const s = u < edge ? (u * u) / (2 * edge * (1 - edge)) : u > 1 - edge ? 1 - ((1 - u) ** 2) / (2 * edge * (1 - edge)) : (u - edge / 2) / (1 - edge);
      p = { ...p, focus: S.add(p.focus, S.sub(motion.rail.at(s), motion.rail.at(0))) };
    }
    if (follow) p = { ...p, focus: S.add(p.focus, follow.off) };
    if (liftU < 1) { const flat = plateKey(); if (flat) p = S.liftPose(flat, p, liftU, base.keep, vp, base.rect); }
    return p;
  }
  const effective = () => (pov() ? cur : S.withOffsets(cur, user));

  // ---------------------------------------------------------------- writing the camera

  function apply(pose) {
    const same = applied && applied.w === vp.width && applied.h === vp.height
      && S.length(S.sub(applied.focus, pose.focus)) < EPS * (1 + pose.dist) && Math.abs(applied.az - pose.az) < EPS && Math.abs(applied.el - pose.el) < EPS
      && Math.abs(applied.dist - pose.dist) < EPS * (1 + pose.dist) && Math.abs(applied.fov - pose.fov) < EPS
      && Math.abs(applied.shift[0] - pose.shift[0]) < EPS && Math.abs(applied.shift[1] - pose.shift[1]) < EPS;
    if (same) return false;
    applied = { ...pose, w: vp.width, h: vp.height };
    const eye = S.eyeOf(pose);
    const q = S.quatOf(pose);
    const scene = sceneInfo();
    const away = S.length(S.sub(eye, scene.centre));
    const far = away + scene.radius * 6 + pose.dist * 0.5;
    const near = pose.near ?? Math.max(away - scene.radius * 2.5, far * 2e-4, pose.dist * 0.01);
    camera.position.set(eye[0], eye[1], eye[2]);
    camera.quaternion.set(q[0], q[1], q[2], q[3]);
    camera.fov = pose.fov;
    camera.aspect = vp.width / vp.height;
    camera.near = near;
    camera.far = far;
    const dx = pose.shift[0] * vp.width / 2;
    const dy = -pose.shift[1] * vp.height / 2;
    if (Math.abs(dx) < 1e-9 && Math.abs(dy) < 1e-9) camera.clearViewOffset?.();
    else camera.setViewOffset?.(vp.width, vp.height, -dx, -dy, vp.width, vp.height);
    camera.updateProjectionMatrix?.();
    camera.updateMatrixWorld?.(true);
    if (cutId) { const b = getBounds(cutId); if (b) o.onCut(cutId, { point: S.boxCentre(b), normal: S.dirOf(pose.az, pose.el) }); }
    return true;
  }

  // ---------------------------------------------------------------- shots

  function touch() { quiet = 0; idleT = 0; if (idleYaw !== 0) idleFade = true; }
  function grab() { grabT = 0; touch(); }

  function commit(next, result, move, from) {
    pv.leave();
    const area = areas.get(next);
    req = { ...next, el: result.pose.el, turn: result.turn };
    if (area) areas.set(req, area);
    rf.reset();   // every actor's box now; the tilt chosen now is kept while the shot is held
    scanT = 0;
    const held = heldBoxes(req);
    base = { ...result, bias: 0, fill: S.framingOf(result.pose, vp, result.rect, held).fill, n: held.length };
    dirty = false;
    glide = false;
    rigAz = result.pose.az;
    motion = null;
    follow = null;
    if (result.motion && !(reduced() && result.motion.kind !== 'track')) {
      const m = result.motion;
      if (m.kind === 'push') motion = { kind: 'push', from: m.from, u: 0, seconds: m.seconds, done: false };
      else if (m.kind === 'orbit') motion = { kind: 'orbit', sweep: m.sweep * (next.sweep ?? 1), u: 0, seconds: o.hold, done: false };
      else if (m.kind === 'track') { const r = S.rail(m.rail); motion = { kind: 'track', rail: r, u: reduced() ? 1 : 0, seconds: S.clamp(2 + 3 * r.length / Math.max(1e-6, S.frameHeight(result.pose)), 3, 10), done: reduced() }; }
      else if (m.kind === 'follow') startFollow(next.on[0]);
    }
    const moving = S.MOVING_SHOTS.includes(next.name);
    if (!moving) lastStatic = req;
    lastMoving = moving;
    user = zeroUser();
    want = zeroUser();
    idleYaw = 0; idleFade = false; idleDir = 1; quiet = 0; idleT = 0; grabT = Infinity; heldT = 0;
    const wasCut = cutId;
    cutId = result.cut || next.cut ? (next.cut ?? next.on[0] ?? null) : null;
    if (wasCut !== cutId) o.onCut(cutId, null);
    fly = move.kind === 'line' || move.kind === 'arc' ? { from, t: 0, seconds: move.seconds, mode: move.kind } : null;
    cur = fly ? from : authored();
    lastMove = move.kind;
    o.onShot({ name: next.name, asked: next.asked ?? next.name, on: next.on, look: next.look ?? null, transition: move.kind, mode: null });
  }

  function startFollow(id) {
    const b = id ? getBounds(id) : null;
    follow = b ? { id, c0: S.boxCentre(b), off: [0, 0, 0], t: 0, settled: false } : null;
  }

  function dip(at) { veil = { phase: 'out', t: 0, at }; }

  function pickMove(from, to, forced) {
    if (forced && (from || forced === 'cut' || forced === 'dip')) return { kind: forced, seconds: forced === 'dip' ? DIP.out + DIP.back : forced === 'cut' ? 0 : S.chooseMove(from ?? to, to).seconds };
    if (!applied || !from) return { kind: 'cut', seconds: 0 };
    if (reduced()) return { kind: 'dip', seconds: DIP.out + DIP.back };
    return { kind: 'arc', seconds: S.chooseMove(from, to).seconds };
  }

  // time that passed with no frame drawn counts too: the director is only fed dt while something renders
  const unfed = () => (fly || veil ? 0 : Math.max(0, o.now() - fedAt));
  const holdLeft = () => (req && !pov() ? Math.max(0, o.minHold - heldT - unfed()) : 0);

  function shot(name, given = {}) {
    const { on, look, cut, also, transition, margins, wait, moving } = given;
    if (!S.SHOTS.includes(name)) throw new Error(`shot-unknown: ${name}`);
    drawnCache = new Map();
    pv.cancel();   // a view still waiting for its actor to rise is given up: the step has moved on
    if (wait && holdLeft() > 0) {
      queued = { name, opts: { ...given, wait: false } };
      return { transition: 'wait', seconds: holdLeft(), name, varied: false };
    }
    queued = null;
    // never two moving shots in a row: the second is filmed still
    // (the very same request again is the step replayed: it is filmed as it was)
    const replay = Boolean(req) && !pov() && req.asked === name && String(req.on) === String(list(on)) && (req.look ?? null) === (look ?? null);
    const still = replay ? req.name !== name : lastMoving && !moving && S.MOVING_SHOTS.includes(name);
    if (name === 'pov') {
      const got = pv.enter(list(on)[0], look ?? null, { transition, mode: still ? 'shoulder' : undefined });
      lastMoving = !still && got.mode === 'eye';
      return got;
    }
    const filmed = still ? S.STILL_FOR[name] ?? name : name;
    vp = o.viewport();
    // a handover frames the actor handed over with the actors standing next to it
    // a drift (the host insists on a moving shot: a lesson step with no scene step) keeps the cast of the shot before it in frame
    const drift = moving === true && also === undefined && req !== null && !pov();
    const beside = filmed === 'handover' && list(on).length > 0 && also === undefined ? C.neighbours(list(on)[0], roster()).filter((id) => !list(on).includes(id))
      : drift ? castIds().filter((id) => !list(on).includes(id) && o.shown(id) !== false) : list(also);
    let next = { name: filmed, asked: name, on: list(on), also: beside, look: look ?? null, cut: cut ?? null, vbias: 0, pull: 1, margins: margins ?? null, drift, near: filmed === 'handover' && list(on).length > 0 && also === undefined };
    // a new shot ends a point of view: the step has moved on
    const wasEye = pov()?.mode === 'eye';
    const before = pov() ? null : base?.pose ?? null;
    const fromPov = pov() ? cur : null;
    if (pov()) pv.leave();
    // shots that keep the rig's azimuth (two, side, orbit) start from what the learner sees now
    const hereAz = cur && !fromPov ? S.withOffsets(cur, user).az : rigAz;
    const solveAt = (r, bias = 0) => { const keep = rigAz; rigAz = hereAz; try { return solve(r, bias); } finally { rigAz = keep; } };
    const solveHere = () => solveAt(next);
    let result = solveHere();
    // never the frame before it again: turn it, or step back
    let varied = false;
    // (a moving shot leaves the frame it starts on by itself: an orbit pulled back was a drift at two thirds of the size)
    if (before && !replay && !UNVARIED.includes(filmed) && S.sameFrame(result.pose, before)) {
      varyN += 1;
      // (turned from the frame it would repeat: at that frame's own turn, ./broad.js)
      next = result.vary === 'az' ? { ...next, vbias: (varyN % 2 === 1 ? 1 : -1) * S.VARY.az, turn: req?.turn ?? result.turn } : { ...next, pull: S.VARY.pull, turn: result.turn };
      result = solveHere();
      varied = true;
    }
    // a drift is turned until no body it holds hides another (./occlude.js); what is left on screen ends on whole bodies (./whole.js)
    if (drift && liftU >= 1 && !SEARCHED.includes(filmed)) ({ r: next, result } = clearView({ vp, frontOf: (id) => frontOf(o.kind(id), o.front(id)), bodies: () => standingBoxes([...next.on, ...next.also]) }, next, result, solveAt));
    if (W.WHOLE.includes(filmed) && liftU >= 1) ({ r: next, result } = keepWhole(next, result, solveAt));
    const from = fromPov ?? (cur ? effective() : null);
    let start = result.motion?.kind === 'push' && !reduced() ? result.motion.from : result.pose;
    if (liftU < 1) { const flat = plateKey(); if (flat) start = S.liftPose(flat, start, liftU, result.keep, vp, result.rect); }
    const move = wasEye && !transition ? { kind: 'dip', seconds: DIP.out + DIP.back } : pickMove(from, start, transition);
    // a dip already going dark (leaving a point of view, an earlier shot) now ends on this shot, not on its own
    if (veil && veil.phase === 'out') veil.at = () => commit(next, solveHere(), { kind: 'dip', seconds: DIP.out + DIP.back }, null);
    else if (move.kind === 'dip') dip(() => commit(next, solveHere(), { kind: 'dip', seconds: DIP.out + DIP.back }, null));
    else commit(next, result, move, from);
    touch();
    return { transition: move.kind, seconds: move.seconds, name: filmed, varied };
  }

  const standingBoxes = (ids) => ids.filter((id) => (o.lift(id) ?? 1) >= SCAN.stands && o.shown(id) !== false && !C.PATH_KINDS.includes(o.kind(id))).map((id) => ({ id, box: drawnOf(id) })).filter((b) => b.box);
  const keepWhole = (r, result, solveAt) => W.keepWhole({
    o, vp, castIds: () => castNow().ids, boxesOf, drawnOf, standing: (id) => (o.lift(id) ?? 1) >= SCAN.stands, principal: SCAN.principal, frontOf: (id) => frontOf(o.kind(id), o.front(id)),
  }, r, result, solveAt);

  // ---------------------------------------------------------------- reframing a held shot

  /** Which of a shot's own actors (an unnamed shot: of all) stand now: its angle is chosen on what stands (round 6: energy c1.u2's
   * establish kept the turn it was given on the flat sheet, the group at 0.26 of the stage). */
  const standSig = (r) => { const ids = [...(r.on ?? []), ...(r.also ?? [])]; return (ids.length > 0 ? ids : o.actors()).filter((id) => (o.lift(id) ?? 1) >= SCAN.stands).join(); };
  /** Look at the actors (./reframe.js): take what changed into the frame, and solve again when the subject has left its place. */
  function scan() {
    if (!req || pov() || fly || veil || follow || liftU < 1 || S.MOVING_SHOTS.includes(req.name) || req.name === 'plate') return;
    // a handover takes in the neighbours that stand now (integrator r6: entered at its step mid-lift, energy c1.u1 framed the weight alone)
    if (req.near) { const n = C.neighbours(req.on[0], roster()).filter((id) => !req.on.includes(id)); if (n.length > req.also.length) { const area = areas.get(req); req = { ...req, also: n, turn: undefined, el: undefined }; if (area) areas.set(req, area); dirty = true; glide = !reduced(); return; } }
    const who = [...rf.extras.keys()].join();
    // the angle was chosen before the shot's own actors stood (a step that raises its subjects in place): choose it again
    // once they do (integrator r5: energy c1.u1 step 2 kept a turn picked on nothing, burner hidden behind radiator, 0.15)
    const standing = standSig(req);
    if (standing !== req.stood && req.stood !== undefined) {
      const area = areas.get(req); req = { ...req, turn: undefined, el: undefined, stood: standing }; if (area) areas.set(req, area);
      dirty = true; glide = !reduced(); return;
    }
    if (req.stood === undefined) { const area = areas.get(req); req = { ...req, stood: standing }; if (area) areas.set(req, area); }
    if (!rf.scan()) return;
    dirty = true; glide = !reduced();
    // what the shot holds has changed: its angle is chosen again for the new group (./broad.js), then held again
    if ([...rf.extras.keys()].join() !== who) { const area = areas.get(req); req = { ...req, turn: undefined, el: undefined }; if (area) areas.set(req, area); }
  }
  const rf = createReframe({
    o, getBounds, boxesOf, request: () => req, ctxOf, areaOf, stageRect: () => stageRect(), viewport: () => vp, base: () => base, heldBoxes: () => heldBoxes(),
    areaKey: () => C.areaKey(whole(), o.keepOut() ?? []),
  });

  // ---------------------------------------------------------------- point of view (./pov.js)

  const pv = createPov({
    o, getBounds, viewport: () => vp, refreshViewport: () => { vp = o.viewport(); }, sceneInfo, stageRect: () => stageRect(null), freeRect: whole, reduced, rigAz: () => rigAz,
    subject: () => req?.on ?? [], selected: () => selected, request: () => req, lastStatic: () => lastStatic,
    cur: () => cur, setCur: (p) => { cur = p; }, effective, started: () => Boolean(applied && cur), veiled: () => Boolean(veil), dip, touch,
    grabbed: () => grabT,
    clearMoves: () => { fly = null; motion = null; follow = null; glide = false; queued = null; }, setMove: (how) => { lastMove = how; },
    backTo(back, from) {
      let result;
      let to = back;
      try { result = solve(back, 0); } catch { to = { name: 'wide', on: [], also: [], look: null, cut: null }; result = solve(to, 0); }
      commit(to, result, from ? { kind: 'arc', seconds: S.chooseMove(from, result.pose).seconds } : { kind: 'cut', seconds: 0 }, from);
    },
  });
  function pov() { return pv.now(); }
  function cyclePov(dir = 1) {
    const ids = o.actors().filter((id) => getBounds(id));
    if (ids.length === 0) return false;
    const at = ids.indexOf(pov() ? pov().id : selected);
    // the next actor whose point of view may be taken (a sketch, a used-up crowd is passed over)
    for (let k = 1; k <= ids.length; k += 1) {
      const id = ids[(at + dir * k + ids.length * k) % ids.length];
      if (pv.enter(id, null).refused) continue;
      select(id);
      return true;
    }
    return true;
  }

  // ---------------------------------------------------------------- the learner's hand

  function orbitBy(dx, dy) {
    grab();
    if (pov()) { pv.orbit(dx, dy); return; }
    want = { ...want, yaw: want.yaw + dx, pitch: S.clamp(want.pitch + dy, -1.5, 1.5) };
  }
  function zoomBy(k, at) {
    grab();
    if (pov()) { pv.zoom(k); return; }
    if (!cur) return;
    const zoom = S.clamp(want.zoom * k, ZOOM.min, ZOOM.max);
    const kEff = zoom / want.zoom;
    let pan = want.pan;
    if (at) {
      const p = S.withOffsets(cur, want);
      const { r, u } = S.basis(p.az, p.el);
      const t = Math.tan((p.fov * S.DEG) / 2);
      const nx = 2 * at.x / vp.width - 1 - p.shift[0];
      const ny = 1 - 2 * at.y / vp.height - p.shift[1];
      pan = S.add(pan, S.scale(S.add(S.scale(r, nx * (vp.width / vp.height)), S.scale(u, ny)), (1 - kEff) * p.dist * t));
    }
    want = { ...want, zoom, pan };
  }
  function panBy(dx, dy, ground = false) {
    grab();
    if (pov() || !cur) return;
    const p = S.withOffsets(cur, want);
    const { f, r, u } = S.basis(p.az, p.el);
    const perPx = S.frameHeight(p) / vp.height;
    const up = ground ? S.unit([f[0], f[1], 0], [u[0], u[1], 0]) : u;
    let pan = S.add(want.pan, S.add(S.scale(r, -dx * perPx), S.scale(up, dy * perPx)));
    const reach = sceneInfo().radius * 2;
    if (S.length(pan) > reach) pan = S.scale(S.unit(pan), reach);
    want = { ...want, pan };
  }
  function reset() {
    if (pov()) pv.exit();
    want = zeroUser();
    idleFade = true;
    lock = false;
    grabT = 0;
    touch();
  }
  function select(id) {
    if (selected === id) return;
    selected = id ?? null;
    o.onSelect(selected);
  }
  function stepSelection(dir) {
    const ids = o.actors();
    if (ids.length === 0) return;
    select(ids[(ids.indexOf(selected) + dir + ids.length) % ids.length]);
  }

  function key(e) {
    if (e.ctrlKey || e.metaKey || e.altKey) return false;
    const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    switch (k) {
      case 'ArrowLeft': case 'a': panBy(KEY.pan, 0, true); return true;
      case 'ArrowRight': case 'd': panBy(-KEY.pan, 0, true); return true;
      case 'ArrowUp': case 'w': panBy(0, KEY.pan, true); return true;
      case 'ArrowDown': case 's': panBy(0, -KEY.pan, true); return true;
      case 'q': orbitBy(-KEY.turn, 0); return true;
      case 'e': orbitBy(KEY.turn, 0); return true;
      case '+': case '=': zoomBy(KEY.zoom); return true;
      case '-': case '_': zoomBy(1 / KEY.zoom); return true;
      case '0': reset(); return true;
      case 'p': return cyclePov(e.shiftKey ? -1 : 1);
      case 'Escape': return pv.exit();
      case 'f': if (follow) setFollow(null); else if (selected) setFollow(selected); return true;
      case 't': if (selected && getBounds(selected)) shot('top', { on: selected }); return true;
      case '[': stepSelection(-1); return true;
      case ']': stepSelection(1); return true;
      case 'v': lock = !lock; grab(); return true;
      default: return false;
    }
  }

  function setFollow(id) {
    touch();
    if (!id) { follow = null; return; }
    if (pov()) return;
    const offNow = follow ? follow.off : [0, 0, 0];
    startFollow(id);
    // keep what is already on screen: the base pose's focus shifts by the old offset
    if (follow && base) base = { ...base, pose: { ...base.pose, focus: S.add(base.pose.focus, offNow) } };
  }

  // ---------------------------------------------------------------- the clock

  function busy() { return Boolean(fly || veil || glide || (motion && !motion.done) || pov() || follow); }
  function drifting() { return idleOn && !reduced() && !busy() && req !== null && quiet >= IDLE.wait && idleT < IDLE.stop; }
  function decaying() { return !lock && grabT >= GRAB.pause && !userIsZero(want); }
  function unsettled() {
    return Math.abs(user.yaw - want.yaw) > 1e-4 || Math.abs(user.pitch - want.pitch) > 1e-4 || Math.abs(Math.log(user.zoom / want.zoom)) > 1e-4 || S.length(S.sub(user.pan, want.pan)) > 1e-4 * (1 + S.length(want.pan));
  }

  // the idle orbit and its fade are slow and decorative: drawn by nextWake() at SETTLE.slowFps, not at the display's rate
  const slow = () => drifting() || (idleFade && idleYaw !== 0);
  function isMoving() {
    if (pv.raising()) return true;
    if (!req && !pov()) return false;
    return Boolean(fly || veil || glide || (motion && !motion.done) || (pov() && (!pov().settled || pv.waiting())) || (follow && !follow.settled) || unsettled() || decaying());
  }
  function nextWake() {
    if (isMoving()) return 0;
    if (slow()) return SLOW_WAKE;
    let w = Infinity;
    if (idleOn && !reduced() && !busy() && req !== null && idleT < IDLE.stop) w = Math.max(0, IDLE.wait - quiet);
    if (!lock && !userIsZero(want)) w = Math.min(w, Math.max(0, GRAB.pause - grabT));
    if (queued) w = Math.min(w, holdLeft());
    return w;
  }

  function update(rawDt) {
    drawnCache = new Map();   // the actors are looked at afresh each frame
    const raw = Math.max(0, Number.isFinite(rawDt) ? rawDt : 0);
    const dt = Math.min(raw, 0.1);
    let moved = false;
    const size = o.viewport();
    if (size.width !== vp.width || size.height !== vp.height) { vp = size; dirty = true; }
    if (!req && !pov() && !veil) return false;

    if (veil) {
      veil.t += dt;
      if (veil.phase === 'out' && veil.t >= DIP.out) { veil.at(); veil = { phase: 'back', t: 0 }; }
      else if (veil.phase === 'back' && veil.t >= DIP.back) veil = null;
      const v = !veil ? 0 : veil.phase === 'out' ? veil.t / DIP.out : 1 - veil.t / DIP.back;
      if (v !== veilShown) { veilShown = v; o.onVeil(v); moved = true; }
    }

    grabT += raw;
    quiet = busy() ? 0 : quiet + raw;
    if (req && !pov() && !fly && !veil) heldT += raw;
    fedAt = o.now();
    if (queued && holdLeft() <= 0) { const q = queued; queued = null; shot(q.name, q.opts); }

    scanT += raw;
    const look = scanT >= SCAN.every;
    if (look) { pv.clock(scanT); scanT = 0; }
    pv.pending(raw);
    if (pov()) pv.update(dt);
    else if (req) {
      if (look) scan();
      // idle drift: the shot is solved again at each angle, so the subject never leaves the free rectangle
      if (drifting()) {
        idleFade = false;
        idleT += dt;
        idleYaw += idleDir * IDLE.rate * dt;
        if (Math.abs(idleYaw) >= IDLE.swing) { idleYaw = Math.sign(idleYaw) * IDLE.swing; idleDir = -Math.sign(idleYaw); }
      } else if (idleFade && idleYaw !== 0) {
        idleYaw *= Math.exp(-GRAB.decay * dt);
        if (Math.abs(idleYaw) * Math.max(vp.width, vp.height) < SETTLE.px) { idleYaw = 0; idleFade = false; }
      }
      if (!fly && !veil && motion && !motion.done) {
        motion.u = Math.min(1, motion.u + dt / motion.seconds);
        if (motion.u >= 1) motion.done = true;
      }
      if (follow) {
        const b = getBounds(follow.id);
        if (b) {
          follow.t += dt;
          const goal = S.sub(S.boxCentre(b), follow.c0);
          const next = reduced() ? goal : S.mix(follow.off, goal, S.smoothing(dt, follow.t < FOLLOW.first ? FOLLOW.slow : FOLLOW.fast));
          follow.settled = S.length(S.sub(next, follow.off)) < 1e-6 && S.length(S.sub(goal, next)) < 1e-5;
          follow.off = next;
        } else follow = null;
      }
      const target = authored();
      if (fly) {
        fly.t += dt;
        const u = Math.min(1, fly.t / fly.seconds);
        cur = S.interpPose(fly.from, target, S.easeInOut(u), fly.mode);
        if (u >= 1) { fly = null; glide = false; }
      } else if (glide && cur && pxApart(cur, target, vp) > SETTLE.px) cur = S.interpPose(cur, target, S.smoothing(dt, SCAN.glide), 'arc');
      else { cur = target; glide = false; }

      if (decaying()) {
        const k = Math.exp(-GRAB.decay * dt);
        want = { yaw: want.yaw * k, pitch: want.pitch * k, zoom: want.zoom ** k, pan: S.scale(want.pan, k) };
        if (userIsZero(want)) want = zeroUser();
      }
      const a = S.smoothing(dt, GRAB.ease);
      user = unsettled()
        ? { yaw: user.yaw + (want.yaw - user.yaw) * a, pitch: user.pitch + (want.pitch - user.pitch) * a, zoom: user.zoom * (want.zoom / user.zoom) ** a, pan: S.mix(user.pan, want.pan, a) }
        : { ...want };
    }
    if (cur && apply(effective())) moved = true;
    return moved;
  }

  // ---------------------------------------------------------------- the rest of the surface

  function retarget() {
    dirty = true;
    drawnCache = new Map();
    if (cur && req && !pov() && !fly && !reduced()) glide = true;
  }
  function freeFrame(rect) {
    free = rect ? { x: rect.x, y: rect.y, width: rect.width, height: rect.height } : null;
    retarget();
    touch();
  }
  /** How the subject sits on screen now, through the pose last written to the camera. */
  function frameNow() {
    if (!applied || (!req && !pov())) return null;
    const rect = stageRect(pov() ? null : req);
    const ids = pov() ? [pov().id, pov().look].filter(Boolean) : req.on.length > 0 ? req.on : castNow().ids;
    const boxes = pov() ? (pov().mode === 'eye' ? boxesOf([pov().look].filter(Boolean)) : boxesOf(ids)) : heldBoxes();
    const f = S.framingOf(applied, vp, rect, boxes);
    const canvas = { x: 0, y: 0, width: vp.width, height: vp.height };
    const cropped = ids.filter((id) => { const b = drawnOf(id); return b && !(pov()?.mode === 'eye' && id === pov().id) && S.framingOf(applied, vp, canvas, [b]).over > 0.5; });
    // fill: what is drawn, projected, as a share of the free rectangle (the pixel measure's number); side: the subject's tighter side in the stage rectangle
    const sets = o.actors().filter((id) => o.shown(id) !== false && !(pov()?.mode === 'eye' && id === pov().id)).map((id) => { const p = o.points?.(id); return Array.isArray(p) && p.length > 0 ? p : (o.lift(id) ?? 1) >= SCAN.stands && drawnOf(id) ? S.boxCorners(drawnOf(id)) : null; });
    const drawn = drawnShare(applied, vp, whole(), [...sets, ...(o.scenery?.() ?? [])]);
    return { fill: drawn.share, side: f.fill, drawn: drawn.box, stage: Math.max((f.box.x1 - f.box.x0) / vp.width, (f.box.y1 - f.box.y0) / vp.height), over: f.over, cropped, rect, box: f.box, area: areaOf(pov() ? null : req) };
  }
  /** Who the present picture is of: the shot's actors with what it took in, or the eye and its target. */
  function castIds() {
    if (pov()) return [pov().id, pov().look].filter(Boolean);
    if (!req) return [];
    return [...new Set([...(req.on.length > 0 ? req.on : castNow().ids), ...(req.also ?? []), ...(req.whole ?? []), ...rf.extras.keys()])];
  }
  function state() {
    return {
      shot: req ? { ...req, on: [...req.on], also: [...(req.also ?? [])] } : null,
      pov: pov() ? { id: pov().id, look: pov().look, mode: pov().mode, yaw: pov().yaw, pitch: pov().pitch } : null,
      pose: cur ? { ...effective() } : null, user: { ...want, pan: [...want.pan] }, lift: liftU, follow: follow?.id ?? null, selected, lock, idle: idleOn,
      pin: pv.pin(), refused: pv.refused(), veil: veilShown, cut: cutId, transition: lastMove, moving: isMoving(), free: free ? { ...free } : null,
      drift: idleYaw, flying: Boolean(fly), motion: motion ? { kind: motion.kind, u: motion.u, done: motion.done, sweep: motion.sweep ?? null } : null,
      frame: frameNow(), also: [...rf.extras.keys()], cast: castIds(), held: heldT, holdLeft: holdLeft(), queued: queued?.name ?? null,
    };
  }
  function restore(s) {
    if (!s) return;
    veil = null; if (veilShown !== 0) { veilShown = 0; o.onVeil(0); }
    vp = o.viewport();
    queued = null;
    if (s.free !== undefined) free = s.free ? { ...s.free } : null;
    liftU = S.clamp(s.lift ?? 1, 0, 1);
    lock = Boolean(s.lock);
    if (s.idle !== undefined) idleOn = Boolean(s.idle);
    select(s.selected ?? null);
    if (s.shot) { const next = { vbias: 0, pull: 1, margins: null, ...s.shot, on: list(s.shot.on), also: list(s.shot.also) }; commit(next, solve(next, 0), { kind: 'cut', seconds: 0 }, null); }
    if (s.user) { want = { ...zeroUser(), ...s.user, pan: [...(s.user.pan ?? [0, 0, 0])] }; user = { ...want }; grabT = 0; }
    if (s.follow && !s.pov) setFollow(s.follow);
    if (s.pov) { pv.enter(s.pov.id, s.pov.look ?? null, { transition: 'cut', mode: s.pov.mode }); if (pov()) pv.orbit(s.pov.yaw ?? 0, s.pov.pitch ?? 0); }
    update(0);
  }

  return {
    shot, update, isMoving, nextWake, orbitBy, zoomBy, panBy, key, reset, select, freeFrame, state, restore, holdLeft,
    pov: pv.enter, exitPov: pv.exit, cyclePov,
    follow: setFollow,
    idle(on) { idleOn = Boolean(on); touch(); },
    lift(u) { liftU = S.clamp(u, 0, 1); if (liftU < 1) rf.sheet(); touch(); },
    resize() { retarget(); },
    project(point) { return applied ? S.project(applied, vp, point) : null; },
    inset(size = { width: 220, height: 140 }) {
      const boxes = o.actors().map((id) => ({ id, box: getBounds(id) })).filter((a) => a.box);
      if (boxes.length === 0 || !applied) return null;
      const est = S.solveShot('establish', { subject: [], all: boxes.map((b) => b.box), page: o.page(), viewport: size, inset: 8 }).pose;
      const page = o.page();
      const plan = S.insetPlan(est, page ? [{ id: '#page', box: page }, ...boxes] : boxes, applied, size);
      return { footprints: plan.footprints.filter((f) => f.id !== '#page'), page: plan.footprints.find((f) => f.id === '#page') ?? null, eye: plan.eye, wedge: plan.wedge, self: pov()?.id ?? null };
    },
  };
}

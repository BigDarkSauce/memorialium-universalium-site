/**
 * The hall's 3D stage (plan 3.14): one renderer, the rig's light, the room; drawn only when something
 * changes (a move, a drag, a still arriving, a resize), at pixel ratio 1 while moving and once at up to 1.5
 * when settled. The camera goes between key views (views.js) and turns a little around the one in use.
 *
 *   createHallStage(canvas, { room, chapters, theme, reduced, onFrame }) ->
 *     { go(id), view(), turn(dx, dy), project(v3) -> { x, y, front }, settled(), info(), dispose(), stills }
 */
import * as THREE from '../../../vendor/three/three.module.js';
import { createRig } from '../../look/rig.js';
import { createLineState } from '../../look/line.js';
import { createSubstances } from '../../look/substances.js';
import { keyViews, clampOrbit, viewAt } from './views.js';
import { buildRoom } from './room.js';

const MOVE_MS = 700;
// One pixel ratio for every frame (at most 1.5, the weak-GPU rule): the drawing buffer is sized once, not
// resized on each move and settle. Render on demand keeps the idle cost at nothing.
const DPR = 1.5;
const SETTLE_MS = 160;
const FOV = 42;
const FOV_MAX = 80;
const ASPECT_WIDE = 1.25;

const v3 = (a) => new THREE.Vector3(a[0], a[1], a[2]);

/** The orbit of a key view: its target, distance and angles, so a turn can be measured from it. */
function baseOf(view) {
  const off = v3(view.position).sub(v3(view.target));
  const s = new THREE.Spherical().setFromVector3(off);
  return { target: v3(view.target), radius: s.radius, azimuth: s.theta, polar: s.phi };
}

export function createHallStage(canvas, { room, chapters, theme, reduced, plaques, courseName, onFrame = () => {} }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance' });
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(theme === 'night' ? 0x2a2420 : 0xe9dfcc);
  const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 60);
  const rig = createRig(renderer, scene);
  const line = createLineState();
  const substances = createSubstances(line);
  line.apply(1, 0);
  const built = buildRoom({ mat: substances.mat, lamp: rig.lampLight }, room, chapters, { plaques, courseName });
  scene.add(built.group);
  rig.frameShadow(new THREE.Vector3(0, 1.2, -1), Math.max(room.width, room.depth) * 0.6);
  // Night: the same room at evening, the daylight lower and the lamps carrying it; never a dark room.
  if (theme === 'night') { rig.setShade(0.72); renderer.toneMappingExposure = 0.95; }

  const views = keyViews(room);
  let current = views[0];
  let base = baseOf(current);
  let orbit = { azimuth: 0, polar: base.polar, distance: 1 };
  let move = null;
  let frame = 0; let settleTimer = 0; let disposed = false;
  let info = { calls: 0, triangles: 0, frames: 0 };
  let waiters = [];

  function size() {
    const w = Math.max(1, canvas.clientWidth); const h = Math.max(1, canvas.clientHeight);
    return { w, h };
  }

  /** On a tall stage the widened view would show mostly ceiling: look a little lower, at the bays and floor. */
  const tallDrop = () => Math.min(0.8, Math.max(0, (ASPECT_WIDE / camera.aspect - 1) * 0.35));

  function place(now) {
    if (move) {
      const t = reduced ? 1 : Math.min(1, (now - move.start) / MOVE_MS);
      const v = viewAt(move.from, move.to, t);
      camera.position.copy(v3(v.position));
      camera.lookAt(v3(v.target).setY(v.target[1] - tallDrop()));
      if (t >= 1) { move = null; base = baseOf(current); orbit = { azimuth: 0, polar: base.polar, distance: 1 }; }
      return Boolean(move);
    }
    const o = clampOrbit(orbit);
    const p = new THREE.Vector3().setFromSphericalCoords(base.radius * o.distance, o.polar, base.azimuth + o.azimuth).add(base.target);
    camera.position.copy(p);
    camera.lookAt(base.target.clone().setY(base.target.y - tallDrop()));
    return false;
  }

  function draw() {
    const { w, h } = size();
    const ratio = Math.min(DPR, window.devicePixelRatio || 1);
    if (renderer.getPixelRatio() !== ratio || canvas.width !== Math.round(w * ratio) || canvas.height !== Math.round(h * ratio)) {
      renderer.setPixelRatio(ratio);
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      // A tall stage (a phone held upright) widens the view so the bays stay in it, within a sane limit.
      camera.fov = Math.min(FOV_MAX, FOV * Math.max(1, ASPECT_WIDE / camera.aspect));
      camera.updateProjectionMatrix();
    }
    line.resolution.value.set(w * ratio, h * ratio);
    renderer.render(scene, camera);
    info = { calls: renderer.info.render.calls, triangles: renderer.info.render.triangles, frames: info.frames + 1 };
    onFrame(info);
  }

  function settle() {
    settleTimer = 0;
    if (disposed) return;
    const done = waiters; waiters = [];
    for (const r of done) r(true);
  }

  function tick(now) {
    frame = 0;
    if (disposed) return;
    const moving = place(now);
    draw();
    clearTimeout(settleTimer);
    if (moving) frame = requestAnimationFrame(tick);
    else settleTimer = setTimeout(settle, SETTLE_MS);
  }

  function render() { if (!disposed && !frame) frame = requestAnimationFrame(tick); }

  const ro = new ResizeObserver(() => render());
  ro.observe(canvas);
  const stills = built.stills.then((ok) => { render(); return ok; });

  return {
    views,
    view: () => current.id,
    go(id) {
      const to = views.find((v) => v.id === id);
      if (!to) return false;
      const from = { position: camera.position.toArray(), target: base.target.toArray() };
      current = to;
      move = { from, to, start: performance.now() };
      render();
      return true;
    },
    /** Turn a little around the view in use; the limits hold (views.js ORBIT). */
    turn(dx, dy) {
      if (move) return;
      orbit = clampOrbit({ azimuth: orbit.azimuth - dx * 0.005, polar: orbit.polar - dy * 0.004, distance: orbit.distance });
      render();
    },
    zoom(f) { if (!move) { orbit = clampOrbit({ ...orbit, distance: orbit.distance * f }); render(); } },
    project(p) {
      const q = p.clone().project(camera);
      const { w, h } = size();
      return { x: ((q.x + 1) / 2) * w, y: ((1 - q.y) / 2) * h, front: q.z < 1 && q.z > -1 };
    },
    anchors: built.anchors,
    settled: () => new Promise((r) => { if (!frame && !settleTimer && !move) r(true); else waiters.push(r); }),
    busy: () => Boolean(frame || settleTimer || move),
    info: () => info,
    render,
    stills,
    dispose() {
      disposed = true;
      cancelAnimationFrame(frame); clearTimeout(settleTimer); ro.disconnect();
      built.dispose(); substances.dispose(); rig.dispose(); renderer.dispose();
      renderer.forceContextLoss();   // give the GPU context back at once, not when the page is collected
    },
  };
}

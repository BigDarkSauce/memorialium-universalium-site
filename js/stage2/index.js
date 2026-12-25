/**
 * The stage: one WebGL world that draws exactly the bodies it is told exist (plan 3.5).
 *
 *   const stage = await createStage(canvas, { safeRect });
 *   await stage.load(spec)   spec = { parts:[{ id, part, params? }], joins:[{ a:'id.port', b:'id.port' }],
 *                                     tokens?:[{ id, kind, along:[ids] }], root?, view? }
 *   stage.show(ids)          the bodies that exist now; everything else is absent, not hidden
 *   stage.set(id, params)    e.g. set('sw', { closed: true }), set('lamp', { glow: 1 }), set('current', { on: true })
 *   stage.pose(name, u)      'object' | 'diagram'; u in 0..1 is the lift (0 diagram, 1 object)
 *   stage.setSafeRect(rect)  { x, y, w, h } CSS px inside the canvas: the subject is framed inside it
 *   stage.render()           on demand; pixel ratio 1 while moving, one re-render at 1.5 when settled
 *   stage.ids()              ids drawn now      stage.info()  { calls, triangles, programs, textures }
 *   stage.onPick(cb)         cb({ id }) on a click on a body      stage.dispose()
 * Extras beyond the contract: stage.anchor(id) -> { x, y } CSS px of a body's label point or null;
 * stage.sheets() -> source and fidelity of compiled parts.
 * stage.settled(timeoutMs = 2000) -> Promise of { settled: true } once the camera, the lift and every build
 * transition are at rest (a token that keeps running, such as current in a wire, does not count: then the
 * result also carries running: true), or of { settled: false, reason: 'no-world' | 'timeout' | 'disposed' }:
 * it always resolves. stage.framing() -> how the drawn subject fills the safe rectangle, from the pixels.
 * stage.onError(cb): cb(error) when a frame throws; the frame loop stops until the next call that asks for a frame.
 *
 * Slice S1 additions:
 *   spec.lifts    [{ id?, kind: 'close', strip }, { id?, kind: 'slice', body, normal, from?, to?, children? }]
 *   spec.features [{ id, of, site }]  a named site of a body, showable on its own (never before its body)
 *   spec.tokens   also { id, kind: 'proton' | 'electron' | 'photon' | 'atp' | 'plastoquinone', along: ['body.path', ...] }
 *                 and { id, kind, in: 'body.space', max? } for a crowd; set(id, { running, rate }) / set(id, { count })
 *   stage.lift(id, u)        set one declared lift to u in 0..1      stage.lifts() -> [{ id, kind, u, ... }]
 *   stage.tokens()           -> [{ id, kind, count, sides: { lumen?, stroma?, membrane? }, points: [{ x, y, side }] }]
 *   stage.thumbnail(ids, pose, { w, h }) -> a PNG data URL of those ids in that pose (the stage is left as it was)
 *   stage.rotate(yaw, pitch) degrees about the key view, clamped to +-ROTATE_LIMIT_DEG; a drag on the canvas does the same
 *   stage.orientation()      -> { yaw, pitch, limit, lit, up: 'lumen' | ... | null }
 *   stage.setSafeRect(rect, { fit })  fit 'centre' (default) or 'bottom': stand the subject on the foot of the rectangle
 *
 * A pose is a view: it never adds or removes a body (law 14).
 */
import * as THREE from '../../vendor/three/three.module.js';
import { createRig } from '../look/rig.js';
import { createLineState } from '../look/line.js';
import { createSubstances } from '../look/substances.js';
import { buildWorld } from './world.js';
import { fitCamera } from './camera.js';
import { poseAt, liftOf, viewOf, phasesAt } from './poses.js';
import { FITS } from './fit.js';
import { createProbe } from './probe.js';
import { declaredLifts, liftAt } from './lifts/index.js';
import { createGizmo } from './gizmo.js';
import { createTurn, ROTATE_LIMIT_DEG } from './turn.js';
import { boxOf, padBox, boxAt, cornersOf, sameSet, startFocus, stepFocus, lerpBox } from './focus.js';
import { extendToWhole } from './whole.js';

export { ROTATE_LIMIT_DEG };

const DPR_MOVING = 1;
const DPR_SETTLED = 1.5;
const SETTLE_MS = 180;
const MAX_STEP_S = 0.05;
const SETTLED_TIMEOUT_MS = 2000;
/** Frames without a transition before a stage with a running token counts as settled. */
const REST_FRAMES = 3;
/** Room left round a section's cut faces, as a share of the section's size. */
const SECTION_MARGIN = 0.25;
/** The ground is only a shadow catcher: the page behind the canvas shows through. */
const GROUND_SHADOW = 0.22;
const UNCLIPPED = new Set(['lipidHead', 'lipidTail', 'ion', 'marker', 'glass', 'paper', 'filament']);
export const BUDGET = Object.freeze({ calls: 120, triangles: 300000 });
const asArray = (v) => [v.x, v.y, v.z];

function groundFor(box) {
  const size = box.getSize(new THREE.Vector3());
  const centre = box.getCenter(new THREE.Vector3());
  const extent = Math.max(size.x, size.z) * 2.6;
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(extent, extent), new THREE.ShadowMaterial({ opacity: GROUND_SHADOW, transparent: true, depthWrite: false }));
  ground.rotation.x = -Math.PI / 2;
  ground.position.set(centre.x, box.min.y - size.y * 0.002, centre.z);
  ground.receiveShadow = true;
  ground.raycast = () => {};
  return ground;
}

export async function createStage(canvas, { safeRect = null } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, stencil: true, powerPreference: 'high-performance' });
  renderer.setClearColor(0x000000, 0);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 1000);
  const rig = createRig(renderer, scene);
  const line = createLineState();
  const substances = createSubstances(line);
  const ctx = { mat: substances.mat, release: substances.release, line, rig, scene };
  const gizmo = createGizmo();

  let world = null;
  let view = viewOf();
  let ground = null;
  let lift = 1;
  let safe = safeRect;
  let frame = 0;
  let settleTimer = 0;
  let last = null;
  let disposed = false;
  let pickHandler = null;
  let errorHandler = null;
  let settledWaiters = [];
  let loadToken = 0;
  let restFrames = 0;
  /** True while a frame is drawn only to be measured: nothing but the subject may be in it. */
  let quiet = false;
  let lastInfo = { calls: 0, triangles: 0 };
  let lifts = new Map();
  let liftValues = new Map();
  let liftCamera = null;
  const turn = createTurn(canvas, { enabled: () => Boolean(world), onChange: () => { restFrames = 0; render(); } });
  /** What the camera looks at: [] is the whole subject. It eases from the box it held to the new one. */
  let focus = startFocus(null, []);
  let focusFit = null;
  let focusUsed = false;
  const axisUp = new THREE.Vector3();
  const axisRight = new THREE.Vector3();
  const turned = new THREE.Vector3();

  function resolveWaiters(result) {
    const waiters = settledWaiters;
    settledWaiters = [];
    for (const w of waiters) { clearTimeout(w.timer); w.resolve(result); }
  }

  /** A frame failed: say so, and do not ask for the next one. */
  function fail(error) {
    frame = 0;
    clearTimeout(settleTimer);
    settleTimer = 0;
    if (errorHandler) errorHandler(error);
  }

  const cssSize = () => ({ w: Math.max(1, canvas.clientWidth), h: Math.max(1, canvas.clientHeight) });

  /** The key view turned by the learner's drag: only once the object is lit, and never past the limit. */
  function turnedPose(pose) {
    const k = pose.shade;
    if (!(k > 0) || (!turn.yaw && !turn.pitch)) return pose;
    axisUp.set(...pose.up);
    turned.set(...pose.dir);
    axisRight.crossVectors(axisUp, turned).normalize();
    turned.applyAxisAngle(axisUp, THREE.MathUtils.degToRad(turn.yaw * k)).applyAxisAngle(axisRight, THREE.MathUtils.degToRad(-turn.pitch * k));
    axisUp.crossVectors(turned, axisRight).normalize();
    return { ...pose, dir: turned.toArray(), up: axisUp.toArray() };
  }

  /** Evaluate every declared lift on the drawn state and hand the result to the world. Close first: it moves what a slice cuts. */
  function applyLifts() {
    if (!world) return;
    const merged = { bend: null, offsets: {}, clip: [] };
    const strips = world.strips();
    for (const decl of lifts.values()) {
      if (decl.kind !== 'close') continue;
      const result = liftAt({ ...decl, strip: strips[decl.strip] }, world.liftState(), liftValues.get(decl.id) ?? 0);
      merged.bend = result.bend;
      merged.offsets = result.offsets;
    }
    world.applyLift(merged);
    const state = world.liftState();
    liftCamera = null;
    for (const decl of lifts.values()) {
      if (decl.kind !== 'slice') continue;
      const result = liftAt(decl, state, liftValues.get(decl.id) ?? 0);
      merged.clip.push(...result.clip);
      if (result.camera && result.camera.k > (liftCamera?.k ?? 0)) liftCamera = result.camera;
    }
    world.applyLift(merged);
  }

  /** A slice may bring its own key view: turn the pose towards it by the lift's own measure. */
  function liftedPose(pose) {
    if (!liftCamera || liftCamera.k <= 0) return pose;
    const mix = (a, b) => new THREE.Vector3(...a).normalize().lerp(new THREE.Vector3(...b).normalize(), liftCamera.k).normalize().toArray();
    // A key view may ask for a narrow field of view: looking down an axis, parallel things must stay parallel.
    const fov = Number.isFinite(liftCamera.fov) ? pose.fov + (liftCamera.fov - pose.fov) * liftCamera.k : pose.fov;
    return { ...pose, fov, dir: mix(pose.dir, liftCamera.dir), up: mix(pose.up, liftCamera.up) };
  }

  /** The box of the focused bodies with their context, or of the whole subject when nothing is focused. */
  function focusTarget() {
    const points = focus.ids.length ? world.pointsOf(focus.ids) : [];
    const box = points.length ? boxOf(points.map(asArray)) : null;
    if (!box) return boxOf(world.framePoints().map(asArray));
    // A focused view shows whole bodies or none (whole.js): worked out once per situation, not per frame.
    const key = JSON.stringify([focus.ids, world.ids(), safe, focusFit, lift, turn.yaw, turn.pitch, cssSize(), [...liftValues]]);
    if (key !== wholeKey) { wholeKey = key; wholeBox = extendToWhole(padBox(box), neighbours(), shareOnCanvas).box; }
    // A slice read from its own key view is framed on its cut faces, by the measure the view itself is
    // turned (so the frame closes in as the cut does, and never jumps).
    const faces = liftCamera && liftCamera.k > 0 ? world.sectionPointsOf(focus.ids) : [];
    return faces.length ? lerpBox(wholeBox, padBox(boxOf(faces.map(asArray)), SECTION_MARGIN), liftCamera.k) : wholeBox;
  }
  let wholeKey = '';
  let wholeBox = null;
  const scratch = camera.clone();
  const seen = new THREE.Vector3();
  /** Drawn rigid bodies that are not in focus, each with its sample points as they stand now. */
  const neighbours = () => world.solidIds().filter((id) => !focus.ids.includes(id)).map((id) => ({ id, points: world.pointsOf([id]).map(asArray) }));
  /** The share of some points that is on the canvas when the camera is fitted to a box. */
  function shareOnCanvas(box, points) {
    const pose = turnedPose(liftedPose(poseAt(lift, view)));
    const rect = focusFit && safe ? { ...safe, fit: focusFit } : safe;
    fitCamera(scratch, world.box, pose, cssSize(), rect, world.boxes, cornersOf(box).map((p) => new THREE.Vector3(...p)));
    let inside = 0;
    for (const p of points) { seen.set(...p).project(scratch); if (Math.abs(seen.x) <= 1 && Math.abs(seen.y) <= 1) inside += 1; }
    return points.length ? inside / points.length : 0;
  }

  /**
   * Points to fit the camera to while a focus holds or eases; null when the whole subject is framed and no
   * focus has ever been asked for. Once one has, the whole is fitted by the same box the move ends on, so
   * the camera does not jump when it arrives.
   */
  function focusSubject() {
    if (!focus.ids.length && focus.k >= 1 && !focusUsed) return null;
    return cornersOf(boxAt(focus, focusTarget())).map((p) => new THREE.Vector3(...p));
  }

  function applyPose(size = cssSize(), rect = safe, subject = null) {
    if (!world) return null;
    const pose = turnedPose(liftedPose(poseAt(lift, view)));
    const phases = phasesAt(lift);
    world.setLift(phases);
    const focused = subject?.length ? null : focusSubject();
    const frameRect = focused && focusFit && rect ? { ...rect, fit: focusFit } : rect;
    const fitted = fitCamera(camera, world.box, pose, size, frameRect, world.boxes, subject?.length ? subject : focused ?? world.framePoints());
    world.setPixelScale(fitted.pxPerUnit);
    // A world drawn as a schematic has no flat-filled bodies: a body is absent until it rises, and rises lit.
    const shade = world.twoPictures ? 1 : pose.shade;
    const cast = world.twoPictures ? phases.rise : pose.shade;
    rig.setShade(shade);
    line.apply(shade, lift);
    if (ground) { ground.visible = cast > 0.02; ground.material.opacity = GROUND_SHADOW * cast; }
    return pose;
  }

  function draw(dpr) {
    const { w, h } = cssSize();
    if (renderer.getPixelRatio() !== dpr || canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      renderer.setPixelRatio(dpr);
      renderer.setSize(w, h, false);
    }
    line.resolution.value.set(w * dpr, h * dpr);
    const pose = applyPose();
    renderer.render(scene, camera);
    lastInfo = { calls: renderer.info.render.calls, triangles: renderer.info.render.triangles };
    // In every lit pose the learner sees which way the object stands.
    if (pose && pose.shade > 0.5 && !quiet) gizmo.draw(renderer, camera, safe ?? { x: 0, y: 0, w, h }, { w, h });
  }

  function settle() {
    settleTimer = 0;
    if (disposed) return;
    try { draw(DPR_SETTLED); } catch (error) { fail(error); return; }
    resolveWaiters({ settled: true });
  }

  function tick(now) {
    frame = 0;
    if (disposed || !world) return;
    // The first step is zero and no step is ever negative: a clock that runs backwards must not move the world.
    try {
      const dt = last === null ? 0 : Math.min(MAX_STEP_S, Math.max(0, (now - last) / 1000));
      last = now;
      focus = stepFocus(focus, dt);
      const easing = focus.k < 1;
      const moving = world.update(dt) || easing;
      draw(DPR_MOVING);
      clearTimeout(settleTimer);
      settleTimer = 0;
      if (moving) {
        frame = requestAnimationFrame(tick);
        // Something keeps running (current in a wire), but no transition is under way: that is at rest.
        if (world.changing() || easing) restFrames = 0;
        else { restFrames += 1; if (restFrames >= REST_FRAMES) resolveWaiters({ settled: true, running: true }); }
      } else { last = null; restFrames = 0; settleTimer = setTimeout(settle, SETTLE_MS); }
    } catch (error) {
      last = null;
      fail(error);
    }
  }

  function render() {
    if (disposed || frame) return;
    frame = requestAnimationFrame(tick);
  }

  function dropGround() {
    if (!ground) return;
    scene.remove(ground);
    ground.geometry.dispose();
    ground.material.dispose();
    ground = null;
  }

  /**
   * Build the new world first; only then swap it in and dispose the old one, so a failing spec leaves the
   * stage as it was. When two loads overlap, the one started last wins and the other is disposed.
   */
  async function load(spec) {
    if (disposed) throw new Error('the stage is disposed');
    const token = loadToken + 1;
    loadToken = token;
    const nextView = viewOf(spec?.view);
    const nextLifts = declaredLifts(spec?.lifts ?? [], (spec?.parts ?? []).map((part) => part?.id));
    const next = await buildWorld(spec, ctx);
    if (disposed || token !== loadToken) { next.dispose(); return; }
    for (const decl of nextLifts.values()) {
      if (decl.kind === 'close' && !next.strips()[decl.strip]) { next.dispose(); throw new Error(`lift "${decl.id}": body "${decl.strip}" is not a strip that can close`); }
    }
    if (world) { scene.remove(world.root); world.dispose(); }
    dropGround();
    view = nextView;
    world = next;
    scene.add(world.root);
    rig.frameShadow(world.box.getCenter(new THREE.Vector3()), world.box.getSize(new THREE.Vector3()).length() / 2);
    lifts = nextLifts;
    liftValues = new Map();
    turn.set(0, 0);
    focus = startFocus(null, []);
    focusFit = null;
    renderer.localClippingEnabled = Boolean(view.section) || [...lifts.values()].some((decl) => decl.kind === 'slice');
    line.useSection(Boolean(view.section), view.section);
    if (view.section) substances.clipAll(line.section, (m) => UNCLIPPED.has(m.name) || m.userData.unclipped === true);
    if (view.ground) { ground = groundFor(world.box); scene.add(ground); }
    applyLifts();
    render();
  }

  const needWorld = () => { if (!world) throw new Error('load a spec before using the stage'); return world; };

  function onClick(event) {
    if (!pickHandler || !world) return;
    const rect = canvas.getBoundingClientRect();
    const ndc = new THREE.Vector2(((event.clientX - rect.left) / rect.width) * 2 - 1, -((event.clientY - rect.top) / rect.height) * 2 + 1);
    const ray = new THREE.Raycaster();
    ray.setFromCamera(ndc, camera);
    const hit = ray.intersectObject(world.root, true)[0];
    if (!hit) return;
    let o = hit.object;
    while (o && !o.userData.bodyId) o = o.parent;
    if (o) pickHandler({ id: o.userData.bodyId });
  }
  canvas.addEventListener('click', onClick);

  const probe = createProbe({
    renderer, scene, camera, turn, needWorld, applyLifts, applyPose, render, draw, cssSize,
    getLift: () => lift, setLift: (u) => { lift = u; }, setQuiet: (on) => { quiet = on; }, ground: () => ground, safe: () => safe,
  });

  return {
    load,
    show(ids) { needWorld().show(ids); applyLifts(); restFrames = 0; render(); },
    /** Set one declared lift (by its id, which defaults to its kind) to u in 0..1. */
    lift(id, u) {
      needWorld();
      if (!lifts.has(id)) throw new RangeError(`this spec declares no lift "${id}"; declared: ${[...lifts.keys()].join(', ') || 'none'}`);
      if (!Number.isFinite(u)) throw new TypeError('lift u must be a number from 0 to 1');
      liftValues.set(id, Math.max(0, Math.min(1, u)));
      applyLifts();
      restFrames = 0;
      render();
    },
    lifts: () => [...lifts.values()].map((decl) => ({ ...decl, u: liftValues.get(decl.id) ?? 0 })),
    /** Where every drawn token is on screen (CSS px) and which side of the membrane it is on. */
    tokens() {
      const { w, h } = cssSize();
      const p = new THREE.Vector3();
      return needWorld().tokensNow().map((t) => ({
        ...t,
        points: t.points.map((q) => { p.set(...q.world).project(camera); return { x: (p.x * 0.5 + 0.5) * w, y: (-p.y * 0.5 + 0.5) * h, side: q.side }; }),
      }));
    },
    thumbnail: probe.thumbnail,
    rotate(yaw = 0, pitch = 0) {
      if (!Number.isFinite(yaw) || !Number.isFinite(pitch)) throw new TypeError('rotate takes degrees');
      turn.set(yaw, pitch);
      restFrames = 0;
      render();
    },
    /**
     * Frame these bodies with some of their surroundings; [] frames the whole subject again. The camera
     * moves only when the set changes, by a short eased move. `fit` stands the focus 'centre' or 'bottom'.
     */
    focus(ids = [], { fit } = {}) {
      needWorld();
      if (fit !== undefined && !FITS.includes(fit)) throw new RangeError(`unknown fit "${fit}"; use ${FITS.join(' or ')}`);
      const unknown = [...ids].filter((id) => !world.has(id));
      if (unknown.length) throw new Error(`cannot focus unknown ids: ${unknown.join(', ')}`);
      if (sameSet(ids, focus.ids) && (fit ?? null) === focusFit) return;
      focus = startFocus(boxAt(focus, focusTarget()), ids);
      focusFit = fit ?? null;
      if (ids.length) focusUsed = true;
      restFrames = 0;
      render();
    },
    focused: () => [...focus.ids],
    /** True while the camera is easing or a body is building: a frame taken now is a frame of a move. */
    busy: () => Boolean(world) && !disposed && (focus.k < 1 || world.changing()),
    orientation: () => ({ yaw: turn.yaw, pitch: turn.pitch, limit: ROTATE_LIMIT_DEG, lit: poseAt(lift, view).shade > 0.5, up: world?.membrane?.above ?? null, looking: camera.getWorldDirection(new THREE.Vector3()).toArray().map((v) => Math.round(v * 1000) / 1000) }),
    set(id, params) { if (needWorld().set(id, params)) { restFrames = 0; render(); } },
    look(id, r) { if (needWorld().setLook(id, r)) { restFrames = 0; render(); return true; } return false; }, lookMode(id, mode) { if (needWorld().setLookMode(id, mode)) { restFrames = 0; render(); return true; } return false; }, looks: () => (world ? world.looks() : []), // two looks (docs/research/44): r 0 diagram .. 1 real shape, kept by every lift
    pose(name, u) { lift = liftOf(name, u); restFrames = 0; render(); },
    setSafeRect(rect, { fit = rect?.fit ?? 'centre' } = {}) {
      if (!FITS.includes(fit)) throw new RangeError(`unknown fit "${fit}"; use ${FITS.join(' or ')}`);
      safe = rect ? { ...rect, fit } : null;
      restFrames = 0;
      render();
    },
    render,
    ids: () => needWorld().ids(),
    info: () => ({ ...lastInfo, programs: renderer.info.programs?.length ?? 0, textures: renderer.info.memory.textures }),
    onPick(cb) { pickHandler = cb; },
    anchor(id) {
      const p = needWorld().anchorOf(id);
      if (!p) return null;
      const { w, h } = cssSize();
      p.project(camera);
      return { x: (p.x * 0.5 + 0.5) * w, y: (-p.y * 0.5 + 0.5) * h };
    },
    /** The box on screen of what is drawn of some bodies, so a label can stand beside its subject (probe.js). */
    bounds: probe.bounds,
    sheets: () => needWorld().sheets(),
    settled(timeoutMs = SETTLED_TIMEOUT_MS) {
      if (disposed) return Promise.resolve({ settled: false, reason: 'disposed' });
      if (!world) return Promise.resolve({ settled: false, reason: 'no-world' });
      return new Promise((resolve) => {
        const waiter = { resolve, timer: 0 };
        waiter.timer = setTimeout(() => {
          settledWaiters = settledWaiters.filter((w) => w !== waiter);
          resolve({ settled: false, reason: 'timeout' });
        }, timeoutMs);
        settledWaiters.push(waiter);
        render();
      });
    },
    onError(cb) { errorHandler = typeof cb === 'function' ? cb : null; },
    /** How the drawn subject fills the safe rectangle, from the pixels; and the GPU time of one frame (probe.js). */
    framing: probe.framing,
    measure: probe.measure,
    dispose() {
      if (disposed) return;
      disposed = true;
      loadToken += 1;
      cancelAnimationFrame(frame);
      clearTimeout(settleTimer);
      canvas.removeEventListener('click', onClick);
      turn.dispose();
      gizmo.dispose();
      resolveWaiters({ settled: false, reason: 'disposed' });
      if (world) { scene.remove(world.root); world.dispose(); }
      dropGround();
      substances.dispose();
      rig.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
}

/**
 * Looking at the stage from outside: a small still of some bodies, how the subject fills the safe
 * rectangle, and how long a frame takes. None of these changes what the stage shows.
 */
import * as THREE from '../../vendor/three/three.module.js';
import { liftOf } from './poses.js';
import { alphaBox, fillOf } from './fit.js';

const THUMB_MIN = 16;
const THUMB_MAX = 1024;
const MEASURE_STEP_S = 1 / 60;

/** Pixels read bottom-up from a render target, as a PNG data URL. */
function toDataUrl(pixels, w, h) {
  const out = document.createElement('canvas');
  out.width = w;
  out.height = h;
  const image = new ImageData(w, h);
  for (let y = 0; y < h; y += 1) image.data.set(pixels.subarray((h - 1 - y) * w * 4, (h - y) * w * 4), y * w * 4);
  out.getContext('2d').putImageData(image, 0, 0);
  return out.toDataURL('image/png');
}

/**
 * @param {object} io what the stage lends: { renderer, scene, camera, turn, needWorld, getLift, setLift,
 *   applyLifts, applyPose, render, draw, setQuiet, ground, safe, cssSize }
 */
export function createProbe(io) {
  const { renderer, scene, camera, turn } = io;

  /** A small still of some ids in a pose, without disturbing what the stage shows. */
  function thumbnail(ids, poseName = 'object', { w = 240, h = 150 } = {}) {
    const world = io.needWorld();
    if (!(Number.isInteger(w) && Number.isInteger(h) && w >= THUMB_MIN && h >= THUMB_MIN && w <= THUMB_MAX && h <= THUMB_MAX)) throw new RangeError(`thumbnail size must be whole numbers from ${THUMB_MIN} to ${THUMB_MAX}`);
    const kept = { ids: world.ids(), lift: io.getLift(), yaw: turn.yaw, pitch: turn.pitch };
    const target = new THREE.WebGLRenderTarget(w, h, { stencilBuffer: true });
    const pixels = new Uint8Array(w * h * 4);
    try {
      world.show(ids);
      io.applyLifts();
      io.setLift(liftOf(poseName));
      turn.set(0, 0);
      io.applyPose({ w, h }, { x: 0, y: 0, w, h }, world.pointsOf(ids));
      renderer.setRenderTarget(target);
      renderer.clear();
      renderer.render(scene, camera);
      renderer.readRenderTargetPixels(target, 0, 0, w, h, pixels);
    } finally {
      renderer.setRenderTarget(null);
      target.dispose();
      world.show(kept.ids);
      io.setLift(kept.lift);
      turn.set(kept.yaw, kept.pitch);
      io.applyLifts();
      io.render();
    }
    return toDataUrl(pixels, w, h);
  }

  /**
   * How the drawn subject sits in the safe rectangle, measured from the pixels of one frame (the ground
   * shadow is left out): { bbox, safe, fillX, fillY, fill, inside, empty }. For tests and the shot tool.
   */
  function framing() {
    io.needWorld();
    const ground = io.ground();
    const hadGround = ground?.visible ?? false;
    io.setQuiet(true);
    try { io.draw(1); } finally { io.setQuiet(false); }
    if (ground) { ground.visible = false; renderer.render(scene, camera); }
    const gl = renderer.getContext();
    const w = gl.drawingBufferWidth;
    const h = gl.drawingBufferHeight;
    const pixels = new Uint8Array(w * h * 4);
    gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, pixels);
    if (ground) ground.visible = hadGround;
    const size = io.cssSize();
    const rect = io.safe() ?? { x: 0, y: 0, w: size.w, h: size.h };
    const bbox = alphaBox(pixels, w, h, w / size.w);
    io.render();
    return { bbox, safe: rect, ...fillOf(bbox, rect) };
  }

  /** Render one frame now and return how long the GPU took (for measurement only). */
  function measure(dpr = 1) {
    if (!Number.isFinite(dpr) || !(dpr > 0 && dpr <= 3)) throw new RangeError('measure(dpr): the pixel ratio must be above 0 and at most 3');
    const gl = renderer.getContext();
    const t0 = performance.now();
    io.needWorld().update(MEASURE_STEP_S);
    io.draw(dpr);
    gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
    return performance.now() - t0;
  }

  /**
   * The box on screen (CSS px) of what is drawn of these bodies, or of every drawn body when none are
   * named; null when nothing of them is drawn. Read from the bodies' sample points, not from pixels.
   * @param {Iterable<string>} [ids]
   * @returns {{ x: number, y: number, w: number, h: number }|null}
   */
  function bounds(ids) {
    const world = io.needWorld();
    const points = (ids ? [...ids] : world.ids()).flatMap((id) => world.pointsOf([id]));
    if (!points.length) return null;
    const size = io.cssSize();
    const v = new THREE.Vector3();
    const box = { x0: Infinity, y0: Infinity, x1: -Infinity, y1: -Infinity };
    for (const p of points) {
      v.copy(p).project(camera);
      const x = (v.x * 0.5 + 0.5) * size.w;
      const y = (-v.y * 0.5 + 0.5) * size.h;
      box.x0 = Math.min(box.x0, x); box.x1 = Math.max(box.x1, x); box.y0 = Math.min(box.y0, y); box.y1 = Math.max(box.y1, y);
    }
    return { x: box.x0, y: box.y0, w: box.x1 - box.x0, h: box.y1 - box.y0 };
  }

  return { thumbnail, framing, measure, bounds };
}

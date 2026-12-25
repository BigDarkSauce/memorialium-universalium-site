// The part inspector: one part alone, turned by hand (drag or arrow keys) and pulled apart along
// its own stacking order (the exploded view). It is a second view on the shared renderer.

import * as THREE from 'three';
import { glyphSolids, defaultGlyph, solidWithHull } from './shapes.js';
import { disposeTree } from './look.js';

const FOV = 26;

/**
 * @param {HTMLElement} host a positioned box; the canvas fills it
 * @param {ReturnType<import('./look.js').acquireLook>} look
 * @param {{ seed: string }} opts
 * @returns {{ show: (part: object|null) => void, explode: (e: number) => void, turn: (dyaw: number, dpitch: number) => void,
 *   resize: () => void, readonly pieces: number, destroy: () => void }}
 */
export function inspector(host, look, opts) {
  const view = look.createView();
  host.append(view.canvas);
  host.tabIndex = 0;
  host.setAttribute('role', 'img');
  const camera = new THREE.PerspectiveCamera(FOV, 1, 1, 2000);
  camera.up.set(0, 0, 1);
  view.camera = camera;
  const pose = { yaw: -0.6, pitch: 0.55, explode: 0 };
  let part = null;
  let pieces = [];
  let radius = 60;
  let centre = new THREE.Vector3();

  function build() {
    disposeTree(view.scene);
    look.light(view.scene);
    pieces = [];
    if (!part) { view.invalidate(); return; }
    const made = glyphSolids(part.glyph ?? defaultGlyph(part.role), look.tokens, { seed: `${opts.seed}/${part.id}`, pieces: true });
    const box = new THREE.Box3();
    made.pieces.forEach((geometry, i) => {
      geometry.computeBoundingBox();
      box.union(geometry.boundingBox);
      const mesh = solidWithHull(geometry, look);
      const mid = geometry.boundingBox.getCenter(new THREE.Vector3());
      view.scene.add(mesh);
      pieces.push({ mesh, mid, order: i });
    });
    centre = box.isEmpty() ? new THREE.Vector3() : box.getCenter(new THREE.Vector3());
    radius = box.isEmpty() ? 60 : Math.max(30, box.getSize(new THREE.Vector3()).length() / 2);
    // pieces part along the height they were stacked at, lowest first
    pieces.sort((a, b) => a.mid.z - b.mid.z).forEach((p, i) => { p.order = i; });
    place();
  }

  function place() {
    const e = pose.explode;
    const n = Math.max(1, pieces.length - 1);
    for (const p of pieces) {
      const out = new THREE.Vector3(p.mid.x - centre.x, p.mid.y - centre.y, 0);
      p.mesh.position.set(out.x * 0.45 * e, out.y * 0.45 * e, (p.order / n) * radius * 1.1 * e);
    }
    const spread = 1 + 0.85 * e;
    const dist = (radius * spread) / Math.sin((FOV * Math.PI) / 360) * 1.05;
    const target = new THREE.Vector3(centre.x, centre.y, centre.z + radius * 0.5 * e);
    camera.position.set(target.x + Math.sin(pose.yaw) * Math.cos(pose.pitch) * dist, target.y - Math.cos(pose.yaw) * Math.cos(pose.pitch) * dist, target.z + Math.sin(pose.pitch) * dist);
    camera.lookAt(target);
    camera.updateMatrixWorld();
    view.invalidate();
  }

  function resize() {
    const w = host.clientWidth;
    const h = host.clientHeight;
    if (w < 1 || h < 1) return;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    view.resize(w, h);
  }

  function turn(dyaw, dpitch) {
    pose.yaw += dyaw;
    pose.pitch = Math.min(1.4, Math.max(0.08, pose.pitch + dpitch));
    place();
  }

  let drag = null;
  const onDown = (ev) => { drag = { x: ev.clientX, y: ev.clientY }; host.setPointerCapture(ev.pointerId); };
  const onMove = (ev) => {
    if (!drag) return;
    turn((ev.clientX - drag.x) * -0.012, (ev.clientY - drag.y) * 0.01);
    drag = { x: ev.clientX, y: ev.clientY };
  };
  const onUp = () => { drag = null; };
  const onKey = (ev) => {
    const step = { ArrowLeft: [0.2, 0], ArrowRight: [-0.2, 0], ArrowUp: [0, 0.12], ArrowDown: [0, -0.12] }[ev.key];
    if (!step) return;
    ev.preventDefault();
    turn(step[0], step[1]);
  };
  host.addEventListener('pointerdown', onDown);
  host.addEventListener('pointermove', onMove);
  host.addEventListener('pointerup', onUp);
  host.addEventListener('pointercancel', onUp);
  host.addEventListener('keydown', onKey);
  view.onRebuild(build);
  resize();

  return {
    show(next) {
      part = next;
      host.setAttribute('aria-label', next ? `${next.name}, turn with the arrow keys` : 'No part selected');
      build();
    },
    explode(e) { pose.explode = Math.min(1, Math.max(0, e)); place(); },
    turn,
    resize,
    get pieces() { return pieces.length; },
    get stats() { return view.stats; },
    destroy() {
      host.removeEventListener('pointerdown', onDown);
      host.removeEventListener('pointermove', onMove);
      host.removeEventListener('pointerup', onUp);
      host.removeEventListener('pointercancel', onUp);
      host.removeEventListener('keydown', onKey);
      disposeTree(view.scene);
      view.dispose();
    },
  };
}

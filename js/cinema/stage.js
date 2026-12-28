/**
 * The cinema stage: a WebGL canvas with the particle cloud, a camera, and a layer of DOM labels pinned to 3D points.
 * It draws one frame description at a time and renders only when asked (weak GPU first: DPR at most 1.5, no post pass).
 *
 *   createStage(host, THREE, { n }) -> { draw(frame), names(height), resize(), render(), project([x,y,z]) -> [px, py, visible], dispose() }
 *   frame: { from, to, fromKey?, toKey?, mix, lift, jitter, time, size?, glow?, stagger?,
 *            camera: { pos: [x,y,z], look: [x,y,z], fov? }, labels?: [{ id, text, at: [x,y,z], tone?, size?, alpha?, lang? }],
 *            bodies?: [body spec] }  (solid objects, js/cinema/bodies.js; the grains of a body's channel fade as it solidifies)
 */
import { createCloud } from './particles.js';
import { createBodies } from './bodies.js';
import { createShadow } from './shadow.js';
import { badgeSpot } from '../core/cinema/phone.js';
import { carries, pinOf, stands, labelBands, clearLabels } from '../core/cinema/label-bands.js';

const MAX_DPR = 1.5;

// bands: true on the film page, whose title, caption and player bar lie over the stage (js/core/cinema/label-bands.js)
export function createStage(host, THREE, { n = 12000, background = '#06070c', read = (t) => t, bands = false } = {}) {
  const pr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'low-power' });
  renderer.setPixelRatio(pr);
  renderer.setClearColor(new THREE.Color(background), 1);
  renderer.domElement.className = 'cine-canvas';
  renderer.domElement.setAttribute('aria-hidden', 'true');
  host.appendChild(renderer.domElement);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 400);
  const cloud = createCloud(THREE, n, { pixelRatio: pr });
  scene.add(cloud.points); cloud.points.renderOrder = 2;
  const bodies = createBodies(THREE, scene); const shadow = createShadow(THREE, renderer);
  // The dark behind the stage is not flat: a faint cool glow low in the middle, so a dark object still has an outline.
  const back = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { uA: { value: 1 } },
    vertexShader: 'varying vec2 vP; void main() { vP = position.xy; gl_Position = vec4(position.xy, 1.0, 1.0); }',
    fragmentShader: 'uniform float uA; varying vec2 vP; void main() { vec2 p = vec2(vP.x * min(uA, 1.6) / 1.6, vP.y * 0.9 + 0.12); float g = exp(-dot(p, p) * 1.7); float n = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))); gl_FragColor = vec4(mix(vec3(0.020, 0.022, 0.034), vec3(0.066, 0.076, 0.112), g) + (n - 0.5) / 255.0, 1.0); }' }));
  back.frustumCulled = false; back.renderOrder = -10; scene.add(back);
  const layer = document.createElement('div'); layer.className = 'cine-labels'; host.appendChild(layer);
  const pool = new Map();
  const v = new THREE.Vector3();

  function resize() {
    const w = host.clientWidth || 1; const h = host.clientHeight || 1;
    renderer.setSize(w, h, false); camera.aspect = w / h; back.material.uniforms.uA.value = w / h; camera.updateProjectionMatrix();
  }

  function project(p) {
    v.set(p[0], p[1], p[2]).project(camera);
    const w = host.clientWidth; const h = host.clientHeight;
    const x = (v.x * 0.5 + 0.5) * w; const y = (-v.y * 0.5 + 0.5) * h;
    const front = v.z < 1;
    return [x, y, front && carries(x, y, w, h), front];
  }

  let namesHeight = 0; // of the object names at the top left, told by the player
  function placeLabels(labels = []) {
    const seen = new Set(); const shown = [];
    for (const l of labels) {
      seen.add(l.id);
      let el = pool.get(l.id);
      if (!el) { el = document.createElement('span'); el.className = 'cine-label'; layer.appendChild(el); pool.set(l.id, el); }
      if (el.muText !== l.text) { el.muText = l.text; el.textContent = read(l.text); el.muWidth = 0; }
      el.dataset.tone = l.tone ?? 'sand';
      el.dataset.size = l.size ?? 'md';
      if (l.lang) el.lang = l.lang; else el.removeAttribute('lang');
      const at = project(l.at); const spot = pinOf(l, at, at[3], host.clientWidth, host.clientHeight); const ok = !!spot;
      el.hidden = !ok || (l.alpha ?? 1) < 0.02;
      // A label stays whole on the screen: near an edge it moves in by what would be cut (its width is measured once per text).
      if (!el.hidden && (!el.muWidth || el.muHost !== host.clientWidth)) { el.muWidth = el.offsetWidth; el.muHeight = el.offsetHeight; el.muHost = host.clientWidth; }
      if (!ok) continue;
      const [px, y] = String(l.id).startsWith('badge.') ? badgeSpot(host.clientWidth, el.muHeight ?? 0, spot[0], spot[1], namesHeight) : spot;
      const room = Math.min(host.clientWidth, (el.muWidth ?? 0) + 12) / 2; const x = Math.max(room, Math.min(host.clientWidth - room, px));
      if (!el.hidden) shown.push({ el, x, y, w: el.muWidth, h: el.muHeight, alpha: Math.max(0, Math.min(1, l.alpha ?? 1)), fixed: stands(l) });
    }
    const spots = bands ? clearLabels(shown, labelBands(host.clientWidth, host.clientHeight)) : shown;
    shown.forEach(({ el, x }, i) => {
      el.style.opacity = String(spots[i].alpha);
      el.style.transform = `translate(${Math.round(x)}px, ${Math.round(spots[i].y)}px) translate(-50%, -50%)`;
    });
    for (const [id, el] of pool) if (!seen.has(id)) el.hidden = true;
  }

  function draw(f) {
    if (f.from && f.to) cloud.setForms(f.from, f.to, f.fromKey ?? null, f.toKey ?? null);
    const solid = [0, 0, 0];
    for (const b of f.bodies ?? []) if (b.channel >= 1 && b.channel <= 3) solid[b.channel - 1] = Math.max(solid[b.channel - 1], b.solid ?? 0);
    cloud.set({ mix: f.mix ?? 1, lift: f.lift ?? 0, jitter: f.jitter ?? 1, time: f.time ?? 0, size: f.size, glow: f.glow, stagger: f.stagger, solid });
    bodies.update(f.bodies ?? [], f.time ?? 0);
    const c = f.camera ?? { pos: [0, 0, 12], look: [0, 0, 0] };
    camera.position.set(c.pos[0], c.pos[1], c.pos[2]);
    if (c.fov && c.fov !== camera.fov) { camera.fov = c.fov; camera.updateProjectionMatrix(); }
    camera.lookAt(c.look[0], c.look[1], c.look[2]);
    camera.updateMatrixWorld();
    shadow.draw(scene, bodies.casters(), camera, c.look); bodies.shade(shadow.texture, shadow.matrix, shadow.params);
    placeLabels(f.labels);
    renderer.render(scene, camera);
  }

  resize();
  return { draw, names: (h) => { namesHeight = h; }, resize, project, render: () => renderer.render(scene, camera), canvas: renderer.domElement, dispose() { cloud.dispose(); back.geometry.dispose(); back.material.dispose(); bodies.dispose(); shadow.dispose(); renderer.dispose(); } };
}

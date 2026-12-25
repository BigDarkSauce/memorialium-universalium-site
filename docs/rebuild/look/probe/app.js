// Look prototype host. Flags: ?subject=A|B &look=pbr|painted|plate &dpr=1|1.5 &orbit=1 &t=2.5 (freeze at sim time)
// &switch=open &labels=1 &shadow=0 &aa=0
import * as THREE from './vendor/three/three.module.js';
import { makeLook } from './looks.js';
import { buildA } from './subjectA.js';
import { buildB } from './subjectB.js';

const q = new URLSearchParams(location.search);
const subject = q.get('subject') ?? 'A';
const lookName = q.get('look') ?? 'plate';
const dpr = Math.min(Number(q.get('dpr') ?? 1), 2);
const orbit = q.get('orbit') === '1';
document.body.classList.add(`look-${lookName}`, `subj-${subject}`);

const canvas = document.getElementById('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: q.get('aa') !== '0', alpha: true, powerPreference: 'high-performance', stencil: false });
renderer.setPixelRatio(dpr);
renderer.setClearColor(0x000000, 0);
const scene = new THREE.Scene();
const t0 = performance.now();
console.log('m1');
const L = makeLook(lookName, renderer, scene);
console.log('m2');
if (q.get('shadow') === '0') renderer.shadowMap.enabled = false;

const S = subject === 'B' ? buildB(L, scene) : buildA(L, scene);
console.log('m3', performance.now());
const buildMs = performance.now() - t0;
if (subject === 'A' && q.get('switch') === 'open') { S.state.closed = false; }

// ground island under the subject (A only: B floats in its medium)
if (subject === 'A') {
  const g = new THREE.Mesh(new THREE.PlaneGeometry(110, 110), L.mat('ground'));
  g.rotation.x = -Math.PI / 2; g.position.y = -1.2; g.receiveShadow = true; scene.add(g);
}
if (L.fog) scene.fog = new THREE.Fog(subject === 'B' ? 0xd3dcdc : 0xe3dccd, 30, 75);

const cam = new THREE.PerspectiveCamera(S.camera.fov, 1, 0.5, 200);
const target = new THREE.Vector3(...S.camera.target);
const home = new THREE.Vector3(...S.camera.pos);
cam.position.copy(home); cam.lookAt(target);

function resize() {
  const w = innerWidth, h = innerHeight; renderer.setSize(w, h, false);
  cam.aspect = w / h; cam.updateProjectionMatrix();
  L.res.value.set(w * dpr, h * dpr);
  requestRender();
}

// labels: HTML, projected; only when asked (screenshots test recognition without them)
const labelEls = [];
if (q.get('labels') === '1') for (const [text, anchor] of S.labels) {
  const el = document.createElement('div'); el.className = 'lab'; el.textContent = text; document.getElementById('labels').appendChild(el); labelEls.push([el, anchor]);
}
const v = new THREE.Vector3();
function placeLabels() {
  for (const [el, a] of labelEls) { a.getWorldPosition(v); v.project(cam); el.style.left = `${(v.x * 0.5 + 0.5) * innerWidth}px`; el.style.top = `${(-v.y * 0.5 + 0.5) * innerHeight - 14}px`; }
}

// ---- render on demand
let pending = false, last = performance.now(), orbitA = 0;
function frame(now) {
  pending = false;
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  let moving = S.update(dt);
  if (orbit) { orbitA += dt * 0.25; const rel = home.clone().sub(target); rel.applyAxisAngle(new THREE.Vector3(0, 1, 0), orbitA); cam.position.copy(target).add(rel); cam.lookAt(target); moving = true; }
  renderer.render(scene, cam); placeLabels();
  if (moving) requestRender();
}
function requestRender() { if (!pending) { pending = true; requestAnimationFrame(frame); } }
canvas.addEventListener('click', () => { S.toggle(); last = performance.now(); requestRender(); });
addEventListener('resize', resize);
resize();

// frozen frame for screenshots
const freeze = q.get('t');
if (freeze !== null) {
  const steps = Math.round(Number(freeze) / (1 / 60));
  for (let i = 0; i < steps; i++) S.update(1 / 60);
  console.log('m4');
  renderer.render(scene, cam); placeLabels();
  console.log('m5', performance.now()); window.__ready = true;
} else { requestRender(); window.__ready = true; }

// ---- measurement: n frames, each one rendered; rAF deltas plus a GPU-synced render time
window.__perf = async (n = 300) => {
  const gl = renderer.getContext(); const px = new Uint8Array(4);
  const deltas = [], sync = []; let prev = null;
  await new Promise((done) => {
    let i = 0;
    const step = (now) => {
      if (prev !== null) deltas.push(now - prev); prev = now;
      orbitA += 0.004; const rel = home.clone().sub(target); rel.applyAxisAngle(new THREE.Vector3(0, 1, 0), orbitA); cam.position.copy(target).add(rel); cam.lookAt(target);
      S.update(1 / 60);
      const a = performance.now(); renderer.render(scene, cam); if (q.get('sync') !== '0') gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); sync.push(performance.now() - a);
      if (++i < n) requestAnimationFrame(step); else done();
    };
    requestAnimationFrame(step);
  });
  const st = (a) => { const s = [...a].sort((x, y) => x - y); const m = a.reduce((x, y) => x + y, 0) / a.length; return { mean: +m.toFixed(2), p50: +s[Math.floor(s.length * 0.5)].toFixed(2), p95: +s[Math.floor(s.length * 0.95)].toFixed(2), max: +s[s.length - 1].toFixed(2) }; };
  const info = renderer.info;
  return { look: lookName, subject, dpr, shadow: renderer.shadowMap.enabled, raf: st(deltas), syncRender: st(sync), calls: info.render.calls, triangles: info.render.triangles, programs: info.programs.length, textures: info.memory.textures, geometries: info.memory.geometries, buildMs: +buildMs.toFixed(0), pmremMs: +L.pmremMs.toFixed(0), backing: [canvas.width, canvas.height], gpu: (() => { const e = gl.getExtension('WEBGL_debug_renderer_info'); return e ? gl.getParameter(e.UNMASKED_RENDERER_WEBGL) : 'n/a'; })() };
};
window.__dbg = { renderer, scene, cam, S, THREE };

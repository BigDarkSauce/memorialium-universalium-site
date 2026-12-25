// Look probe v2 host. ?subject=S|K|E &lift=0..1 &beat=n &labels=1 &t=<sim s> &dpr=1 &cut=0 &angle=<deg> (E)
import * as THREE from './vendor/three/three.module.js';
import { makeLook } from './looks.js';

const q = new URLSearchParams(location.search);
const subject = q.get('subject') ?? 'S';
const dpr = Math.min(Number(q.get('dpr') ?? 1), 2);
const lift = Math.max(0, Math.min(1, Number(q.get('lift') ?? 1)));
document.body.classList.add('look-painted', 'subj-B');

const canvas = document.getElementById('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance', stencil: true });
renderer.localClippingEnabled = true; renderer.setPixelRatio(dpr); renderer.setClearColor(0x000000, 0);
const scene = new THREE.Scene();
const t0 = performance.now();
const L = makeLook('painted', renderer, scene);
if (q.get('shadow') === '0') renderer.shadowMap.enabled = false;

const mod = subject === 'E' ? await import('./subjectE.js') : await import('./subjectM.js');
const S = await (subject === 'E' ? mod.buildE(L, scene, q) : subject === 'K' ? mod.buildK(L, scene, q) : mod.buildS(L, scene, q));
const buildMs = performance.now() - t0;
if (S.shadow) {
  L.key.position.set(...S.shadow.pos); L.key.target.position.set(...S.shadow.target);
  const sc = L.key.shadow.camera; sc.left = -S.shadow.half; sc.right = S.shadow.half; sc.top = S.shadow.half; sc.bottom = -S.shadow.half; sc.far = S.shadow.far; sc.updateProjectionMatrix();
}
const beat = Math.max(1, Math.min(S.lastBeat, Number(q.get('beat') ?? S.lastBeat)));
S.setBeat(beat); S.setLift(lift);

const cam = new THREE.PerspectiveCamera(30, 1, 0.5, 400);
function resize() { const w = innerWidth, h = innerHeight; renderer.setSize(w, h, false); cam.aspect = w / h; S.camera(cam, lift); L.res.value.set(w * dpr, h * dpr); requestRender(); }

const labelEls = [];
if (q.get('labels') === '1') for (const [text, anchor, b] of S.labels) {
  if (b > beat) continue;
  const el = document.createElement('div'); el.className = 'lab'; el.textContent = text; document.getElementById('labels').appendChild(el); labelEls.push([el, anchor]);
}
const v = new THREE.Vector3();
function placeLabels() { for (const [el, a] of labelEls) { a.getWorldPosition(v); v.project(cam); el.style.left = `${(v.x * 0.5 + 0.5) * innerWidth}px`; el.style.top = `${(-v.y * 0.5 + 0.5) * innerHeight - 14}px`; } }

let pending = false, last = performance.now();
window.__frames = 0; window.__frameMs = [];
function frame(now) { pending = false; window.__frames++; const a0 = performance.now(); queueMicrotask(() => { if (window.__frameMs.length < 400) window.__frameMs.push(+(performance.now() - a0).toFixed(1)); }); const dt = Math.max(0, Math.min(0.05, (now - last) / 1000)); last = now; const moving = S.update(dt); renderer.render(scene, cam); placeLabels(); if (moving) requestRender(); }
function requestRender() { if (!pending) { pending = true; requestAnimationFrame(frame); } }
canvas.addEventListener('click', () => { S.toggle(); last = performance.now(); requestRender(); });
addEventListener('resize', resize);
resize();

const freeze = q.get('t');
if (freeze !== null) { const steps = Math.round(Number(freeze) * 60); for (let i = 0; i < steps; i++) S.update(1 / 60); renderer.render(scene, cam); placeLabels(); S.state.running = false; }
window.__ids = () => S.bodies.filter((b) => b.visible).map((b) => b.userData.id);
window.__info = () => { renderer.render(scene, cam); const i = renderer.info; return { calls: i.render.calls, triangles: i.render.triangles, programs: i.programs.length, textures: i.memory.textures, geometries: i.memory.geometries, buildMs: +buildMs.toFixed(0) }; };
window.__perf = async (n = 120) => {
  const gl = renderer.getContext(); const px = new Uint8Array(4); const sync = []; S.state.running = true;
  await new Promise((done) => {
    let i = 0;
    const step = () => { S.update(1 / 60); const a = performance.now(); renderer.render(scene, cam); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); sync.push(performance.now() - a); if (++i < n) requestAnimationFrame(step); else done(); };
    requestAnimationFrame(step);
  });
  const s = [...sync].sort((x, y) => x - y); const e = gl.getExtension('WEBGL_debug_renderer_info');
  return { subject, lift, beat, dpr, frames: n, syncMean: +(sync.reduce((x, y) => x + y, 0) / n).toFixed(2), syncP50: +s[Math.floor(n * 0.5)].toFixed(2), syncP95: +s[Math.floor(n * 0.95)].toFixed(2), syncMax: +s[n - 1].toFixed(2), ...window.__info(), backing: [canvas.width, canvas.height], gpu: e ? gl.getParameter(e.UNMASKED_RENDERER_WEBGL) : 'n/a' };
};
window.__perfSync = (n = 60) => {
  const gl = renderer.getContext(); const px = new Uint8Array(4); const sync = []; S.state.running = true;
  for (let i = 0; i < n; i++) { S.update(1 / 60); const a = performance.now(); renderer.render(scene, cam); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); sync.push(performance.now() - a); }
  const s = [...sync].sort((x, y) => x - y); const e = gl.getExtension('WEBGL_debug_renderer_info');
  return { subject, lift, beat, dpr, frames: n, method: 'sync loop, render + readPixels', syncMean: +(sync.reduce((x, y) => x + y, 0) / n).toFixed(2), syncP50: +s[Math.floor(n * 0.5)].toFixed(2), syncP95: +s[Math.floor(n * 0.95)].toFixed(2), syncMax: +s[n - 1].toFixed(2), first5: sync.slice(0, 5).map((x) => +x.toFixed(1)), ...window.__info(), backing: [canvas.width, canvas.height], gpu: e ? gl.getParameter(e.UNMASKED_RENDERER_WEBGL) : 'n/a' };
};
window.__ready = true;

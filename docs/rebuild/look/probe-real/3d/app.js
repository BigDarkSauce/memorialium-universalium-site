// 3D viewer: scene, camera, state, layout (exact / pulled apart / exploded), section sweep, picking, render on demand.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { buildComplex, applyTransforms, syncTexture, buildMarks, pickComplex, centreOf, subColor } from './model.js';
import { shared, makeProgressive, progressiveStep } from './gl.js';
import { createLabels } from './labels.js';
import { createPaths, createGizmo, scaleBar } from './extras.js';
import { buildPanel } from './panel.js';

const IDS = ['psii', 'cytb6f', 'psi', 'atp-synthase'];
const TITLES = { psii: 'Photosystem II', cytb6f: 'Cytochrome b6f', psi: 'Photosystem I + Lhca', 'atp-synthase': 'ATP synthase' };
const SHORT = { psii: 'PSII', cytb6f: 'b6f', psi: 'PSI', 'atp-synthase': 'ATP synthase' };
const GAP = 3.5; const FOV = 32; const MOVE_MS = 600;
const q = new URLSearchParams(location.search);
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = (id) => document.getElementById(id);

// ---- theme: hues come from css/tokens.css; the page only reads them -------------------------------------------------------
function readTheme() {
  const cs = getComputedStyle(document.documentElement); const g = (k) => cs.getPropertyValue(k).trim();
  const attr = document.documentElement.dataset.theme;
  const night = attr === 'night' || (attr !== 'day' && matchMedia('(prefers-color-scheme: dark)').matches);
  return { night, paper: g('--mu-paper'), ink: g('--mu-ink'), ink3: g('--mu-ink-3'), a: g('--mu-a'), b: g('--mu-b'), d: g('--mu-d'), accent: g('--mu-accent'), slab: g('--mu-c') };
}
let theme = readTheme();

// ---- renderer, camera, controls ------------------------------------------------------------------------------------------
const view = $('view'); const canvas = $('gl');
const AA = q.get('aa') !== '0';
const renderer = new THREE.WebGLRenderer({ canvas, antialias: AA, alpha: false, powerPreference: 'high-performance' });
const DPR = Number(q.get('dpr')) || Math.min(window.devicePixelRatio || 1, 1.5);
renderer.setPixelRatio(DPR);
const scene = new THREE.Scene(); const root = new THREE.Group(); scene.add(root);
const camera = new THREE.PerspectiveCamera(FOV, 1, 0.05, 600); camera.position.set(0, 4, 60);
const controls = new OrbitControls(camera, canvas);
Object.assign(controls, { enableDamping: !reduced, dampingFactor: 0.12, screenSpacePanning: true, minDistance: 0.7, maxDistance: 160, zoomToCursor: true, rotateSpeed: 0.8 });
controls.target.set(0, 0, 0);
const raycaster = new THREE.Raycaster(); const ndc = new THREE.Vector2();

// ---- state -----------------------------------------------------------------------------------------------------------------
const S = {
  focus: q.get('focus') || 'all', pt: 0, layout: 'exact', explodeOn: false, ex: 0, exTarget: 0.65, tool: 'move', sel: null, hover: null, isolate: false,
  section: { on: false, axis: 'y', pos: 0.5, flip: false, auto: false }, instant: false,
  diagram: q.get('diagram') === 'fold' ? 'fold' : 'textbook', // the diagram mode: 'textbook' (authored shapes placed from measurements) or 'fold' (helices, strands, loops)
  show: { skin: false, loops: true, slab: true, marks: true, xray: true, labels: true, scale: true, path: false, markTrue: false, hetero: true, lipid: true },
  themeMode: document.documentElement.dataset.theme ?? 'auto', pathSites: null,
};
const cxs = []; const byId = {}; const tweens = []; let needs = false;
const prog = makeProgressive();
const PART = (v) => v > 0.004 && v < 0.996;
/** A part-way realism or a part-way fade is on screen: only then does the dither show, and only then is refinement worth its frames. */
function blendActive() {
  for (const cx of cxs) {
    if (!cx.group.visible) continue;
    if (PART(cx.memReal.value)) return true;
    for (const s of cx.subs) if (PART(s.real.value) || (s.ghost.value > 0.02 && PART(s.ghost.value))) return true;
  }
  return false;
}
const A = {}; // actions, filled below and handed to the panel

const request = () => { prog.k = 0; if (!needs) { needs = true; requestAnimationFrame(frame); } };
const requestNext = () => { if (!needs) { needs = true; requestAnimationFrame(frame); } };
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
function tween(key, dur, fn, done) {
  const i = tweens.findIndex((t) => t.key === key); if (i >= 0) tweens.splice(i, 1);
  if (S.instant || reduced || dur <= 0) { fn(1); done?.(); request(); return; }
  tweens.push({ key, t0: performance.now(), dur, fn, done }); request();
}
const lerp = (a, b, t) => a + (b - a) * t;

// ---- layout ----------------------------------------------------------------------------------------------------------------
const visibleCx = () => cxs.filter((c) => S.focus === 'all' || S.focus === c.id);
function extentNow(cx) {
  const e = cx.data.extent; const lo = []; const hi = [];
  for (let k = 0; k < 3; k += 1) {
    lo.push(e.exact.lo[k] + (e.pulled.lo[k] - e.exact.lo[k]) * S.pt + (e.exploded.lo[k] - e.exact.lo[k]) * S.ex);
    hi.push(e.exact.hi[k] + (e.pulled.hi[k] - e.exact.hi[k]) * S.pt + (e.exploded.hi[k] - e.exact.hi[k]) * S.ex);
  }
  return { lo, hi };
}
function placeRow() {
  const list = visibleCx(); let cursor = 0;
  for (const cx of list) { const e = extentNow(cx); cx.group.position.set(cursor - e.lo[0], 0, -(e.lo[2] + e.hi[2]) / 2); cursor += e.hi[0] - e.lo[0] + GAP; }
  const shift = (cursor - GAP) / 2; for (const cx of list) cx.group.position.x -= shift;
  for (const cx of cxs) cx.group.visible = list.includes(cx);
}
function worldBounds() {
  const lo = [1e9, 1e9, 1e9]; const hi = [-1e9, -1e9, -1e9];
  for (const cx of visibleCx()) { const e = extentNow(cx); for (let k = 0; k < 3; k += 1) { const p = cx.group.position.getComponent(k); lo[k] = Math.min(lo[k], e.lo[k] + p); hi[k] = Math.max(hi[k], e.hi[k] + p); } }
  return { lo, hi };
}
function refreshBase() {
  for (const cx of cxs) {
    for (const s of cx.subs) s.base.set(...s.meta.pulled).multiplyScalar(S.pt).addScaledVector(new THREE.Vector3(...s.meta.explode), S.ex);
    applyTransforms(cx);
  }
  placeRow(); request();
}

// ---- realism, ghost, highlight ------------------------------------------------------------------------------------------------
function refreshVisibility() {
  for (const cx of cxs) {
    for (const s of cx.subs) {
      s.group.visible = s.real.value < 0.999; const k = S.show.marks;
      for (const m of s.markMeshes) m.visible = k && (!m.userData.xray || S.show.xray);
      for (const m of s.bodyMeshes) {
        let on = !m.userData.mode || m.userData.mode === S.diagram;
        if (m.userData.loop) on = on && S.show.loops;
        if (m.userData.xray) on = on && S.show.xray;
        m.visible = on;
      }
    }
    // the diagram's membrane is drawn lipids (as in the 2D proof); the plain slab stands in where lipids cannot follow (a section, an explode)
    const drawn = S.show.slab && cx.memReal.value < 0.5 && !S.section.on && !S.explodeOn;
    cx.bilayer.visible = drawn;
    // as the 2D proof: a pale core band behind the drawn lipids; the box edges only where the plain slab stands in
    cx.slab.visible = S.show.slab && cx.memReal.value < 0.999;
    cx.slabEdges.visible = cx.slab.visible && !drawn;
    const sb = drawn ? cx.slabBand : cx.slabFull; cx.slab.scale.set(...sb.scale); cx.slab.position.set(...sb.pos);
    cx.slabMat.uniforms.uOpacity.value = 0.3 * (1 - cx.memReal.value); cx.slabEdges.material.opacity = 1 - cx.memReal.value; cx.slabEdges.material.transparent = true;
    for (const m of cx.skins) m.visible = S.show.skin;
    cx.atomMat.uniforms.uLipidOn.value = S.show.lipid ? 1 : 0; cx.atomMat.uniforms.uHetOn.value = S.show.hetero ? 1 : 0;
    cx.texDirty = true;
  }
  request();
}
function refreshGhost() { for (const cx of cxs) for (const s of cx.subs) s.ghost.value = S.isolate && S.sel && s !== S.sel ? 0.14 : 1; refreshVisibility(); }
function refreshHi() {
  for (const cx of cxs) for (const s of cx.subs) {
    s.hi.value = s === S.sel ? 1 : s === S.hover ? 0.55 : 0; s.ink.value.set(s === S.sel ? theme.accent : inkOf(s.color)); cx.texDirty = true;
  }
  request();
}
function setReal(subs, v) { for (const s of subs) s.real.value = v; refreshVisibility(); A.syncSliders?.(); }
const allSubs = () => cxs.flatMap((c) => c.subs);

/** The outline of a part is its own colour darkened, as the 2D proof strokes each shape. */
const inkOf = (hex) => new THREE.Color(hex).lerp(new THREE.Color('#1d1a26'), 0.5); // the 2D proof strokes each shape in darken(fill, 0.5)

// ---- theme ---------------------------------------------------------------------------------------------------------------------
function applyTheme() {
  theme = readTheme();
  shared.uInk.value.set(theme.night ? '#0b0910' : theme.ink); shared.uCap.value.set(theme.a); shared.uHiColor.value.set(theme.accent);
  shared.uLipid.value.set(theme.night ? '#8a7c5c' : '#e0d5bb'); shared.uNight.value = theme.night ? 1 : 0;
  renderer.setClearColor(new THREE.Color(theme.paper), 1);
  for (const cx of cxs) {
    cx.slabMat.uniforms.uColor.value.set(theme.slab); cx.slabEdges.material.color.set(theme.ink3);
    for (const s of cx.subs) { s.color = subColor(cx.id, s.meta, theme.night); for (const m of s.bodyMeshes) { if (m.userData.hull || m.userData.fixedColor) continue; m.material.uniforms.uColor.value.set(m.userData.tone === 'helix' ? new THREE.Color(s.color).lerp(new THREE.Color('#ffffff'), 0.55) : s.color); } }
    cx.texDirty = true;
  }
  paths?.setColor(theme.accent); refreshHi(); request();
}
let paths = null; let gizmo = null;

// ---- section -------------------------------------------------------------------------------------------------------------------
const AXIS = { x: new THREE.Vector3(1, 0, 0), y: new THREE.Vector3(0, 1, 0), z: new THREE.Vector3(0, 0, 1) };
function updateSection() {
  const sec = S.section; shared.uSection.value = sec.on ? 1 : 0;
  for (const cx of cxs) for (const s of cx.subs) for (const m of [...s.bodyMeshes, ...s.markMeshes]) if (!m.userData.hull) m.material.side = sec.on ? THREE.DoubleSide : THREE.FrontSide;
  if (!sec.on) return;
  const wb = worldBounds(); const k = { x: 0, y: 1, z: 2 }[sec.axis]; const pos = wb.lo[k] - 0.3 + sec.pos * (wb.hi[k] - wb.lo[k] + 0.6);
  const n = AXIS[sec.axis].clone().multiplyScalar(sec.flip ? -1 : 1); const w = sec.flip ? -pos : pos;
  shared.uPlane.value.set(n.x, n.y, n.z, w);
  const pl = new THREE.Plane(n, -w).applyMatrix4(camera.matrixWorldInverse); shared.uPlaneView.value.set(pl.normal.x, pl.normal.y, pl.normal.z, pl.constant);
  for (const cx of cxs) { const lp = new THREE.Plane(n.clone().negate(), w); cx.slabEdges.material.clippingPlanes = [lp]; }
  const nm = $('sec-pos'); if (nm) nm.textContent = `${sec.axis === 'y' ? 'membrane normal' : sec.axis} = ${pos.toFixed(1)} nm`;
}

// ---- camera ------------------------------------------------------------------------------------------------------------------
function fitFor(dir) {
  const wb = worldBounds(); const sx = wb.hi[0] - wb.lo[0]; const sy = wb.hi[1] - wb.lo[1]; const sz = wb.hi[2] - wb.lo[2];
  const top = Math.abs(dir.y) > 0.9; const w = top ? sx : sx * Math.abs(dir.z) + sz * Math.abs(dir.x) + 1; const h = top ? sz : sy; const depth = top ? sy : sz;
  const t = Math.tan((FOV * Math.PI) / 360); const d = Math.max(h / 2 / t, w / 2 / (t * camera.aspect)) * 1.12 + depth / 2;
  return { target: new THREE.Vector3((wb.lo[0] + wb.hi[0]) / 2, (wb.lo[1] + wb.hi[1]) / 2, (wb.lo[2] + wb.hi[2]) / 2), dist: d };
}
function goView(dir, dur = 550) {
  dir = dir.clone().normalize(); const fit = fitFor(dir); const p0 = camera.position.clone(); const t0 = controls.target.clone(); const p1 = fit.target.clone().addScaledVector(dir, fit.dist);
  tween('cam', dur, (u) => { const e = ease(u); camera.position.lerpVectors(p0, p1, e); controls.target.lerpVectors(t0, fit.target, e); camera.lookAt(controls.target); });
}
const HOME_DIR = new THREE.Vector3(0.2, 0.14, 1);
const VIEWS = { home: HOME_DIR, side: new THREE.Vector3(0, 0, 1), top: new THREE.Vector3(0, 1, 0.015), bottom: new THREE.Vector3(0, -1, 0.015), oblique: new THREE.Vector3(0.7, 0.45, 0.9) };
function orbitBy(dAz, dEl) {
  const off = camera.position.clone().sub(controls.target); const sp = new THREE.Spherical().setFromVector3(off);
  sp.theta += dAz; sp.phi = Math.min(Math.PI - 0.02, Math.max(0.02, sp.phi + dEl)); off.setFromSpherical(sp); camera.position.copy(controls.target).add(off); camera.lookAt(controls.target); request();
}
function zoomBy(f) { const off = camera.position.clone().sub(controls.target); const d = Math.min(controls.maxDistance, Math.max(controls.minDistance, off.length() * f)); camera.position.copy(controls.target).add(off.setLength(d)); request(); }
function panBy(dx, dy) { const d = camera.position.distanceTo(controls.target) * 0.06; const r = new THREE.Vector3().setFromMatrixColumn(camera.matrix, 0); const u = new THREE.Vector3().setFromMatrixColumn(camera.matrix, 1); const v = r.multiplyScalar(dx * d).add(u.multiplyScalar(dy * d)); camera.position.add(v); controls.target.add(v); request(); }

// ---- selection and moves -------------------------------------------------------------------------------------------------------
function select(sub) { S.sel = sub; if (S.isolate) refreshGhost(); refreshHi(); A.onSelect?.(); }
function camRight() { return new THREE.Vector3().setFromMatrixColumn(camera.matrix, 0); }
function camUp() { return new THREE.Vector3().setFromMatrixColumn(camera.matrix, 1); }
function camFwd() { return camera.getWorldDirection(new THREE.Vector3()); }
function moveSub(sub, v) { sub.user.add(v); applyTransforms(sub.cx); request(); A.onMoved?.(); }
function rotateSub(sub, axis, ang) { const qi = new THREE.Quaternion().setFromAxisAngle(axis.clone().normalize(), ang); sub.quat.premultiply(qi).normalize(); applyTransforms(sub.cx); request(); A.onMoved?.(); }
function returnToSetup(subs = allSubs()) {
  const moved = subs.filter((s) => s.user.lengthSq() > 0 || Math.abs(s.quat.w) < 0.9999999);
  const start = moved.map((s) => ({ u: s.user.clone(), q: s.quat.clone() })); const id = new THREE.Quaternion();
  tween('return', MOVE_MS, (u) => {
    const e = ease(u); moved.forEach((s, i) => { s.user.copy(start[i].u).multiplyScalar(1 - e); s.quat.slerpQuaternions(start[i].q, id, e); });
    if (u >= 1) moved.forEach((s) => { s.user.set(0, 0, 0); s.quat.set(0, 0, 0, 1); });
    for (const cx of new Set(moved.map((s) => s.cx))) applyTransforms(cx);
  }, () => A.onMoved?.());
}
function setExplodeOn(on) {
  if (on && S.layout === 'pulled') setLayout('exact');
  S.explodeOn = on; const target = on ? S.exTarget : 0; refreshVisibility();
  if (!on) returnToSetup();
  const from = S.ex; tween('explode', 600, (u) => { S.ex = lerp(from, target, ease(u)); refreshBase(); }); A.onLayout?.();
}
function setLayout(mode) {
  if (mode === 'pulled' && S.explodeOn) { S.explodeOn = false; const f = S.ex; tween('explode', 500, (u) => { S.ex = lerp(f, 0, ease(u)); refreshBase(); }); }
  S.layout = mode; returnToSetup(); const from = S.pt; const to = mode === 'pulled' ? 1 : 0;
  tween('pulled', MOVE_MS, (u) => { S.pt = lerp(from, to, ease(u)); refreshBase(); }); A.onLayout?.();
}
function setFocus(f) { S.focus = f; placeRow(); select(null); updateSection(); goView(HOME_DIR, S.instant ? 0 : 450); A.onFocus?.(); refreshNotes(); }

// ---- picking ---------------------------------------------------------------------------------------------------------------------
function pickAt(cx_, cy_) {
  const r = canvas.getBoundingClientRect(); ndc.set(((cx_ - r.left) / r.width) * 2 - 1, -((cy_ - r.top) / r.height) * 2 + 1); raycaster.setFromCamera(ndc, camera);
  let best = null;
  for (const cx of visibleCx()) {
    const o = raycaster.ray.origin.clone().sub(cx.group.position); const h = pickComplex(cx, o, raycaster.ray.direction);
    if (h && (!best || h.t < best.t)) best = h;
  }
  return best;
}
function project(p) { const v = p.clone().project(camera); const r = canvas.getBoundingClientRect(); return { x: (v.x * 0.5 + 0.5) * r.width, y: (-v.y * 0.5 + 0.5) * r.height }; }
const gizmoScale = () => camera.position.distanceTo(controls.target) * 0.11;
function hitHandle(ev) {
  if (!S.sel || !S.explodeOn || !gizmo.group.visible) return -1;
  const r = canvas.getBoundingClientRect(); const px = ev.clientX - r.left; const py = ev.clientY - r.top; const c = centreOf(S.sel).add(S.sel.cx.group.position); const sc = gizmo.group.scale.x;
  let best = -1; let bd = 11;
  gizmo.axes.forEach((ax, k) => {
    const a = project(c); const b = project(c.clone().addScaledVector(ax, sc * 1.1)); const dx = b.x - a.x; const dy = b.y - a.y; const L2 = dx * dx + dy * dy || 1;
    const t = Math.max(0, Math.min(1, ((px - a.x) * dx + (py - a.y) * dy) / L2)); const d = Math.hypot(px - (a.x + dx * t), py - (a.y + dy * t));
    if (d < bd) { bd = d; best = k; }
  });
  return best;
}
let drag = null; let down = null; let lastHover = 0;
view.addEventListener('pointerdown', (ev) => {
  if (ev.button !== 0) return;
  canvas.focus({ preventScroll: true });
  const hk = hitHandle(ev);
  if (hk >= 0) { drag = { kind: 'handle', axis: hk, x: ev.clientX, y: ev.clientY }; controls.enabled = false; view.setPointerCapture(ev.pointerId); ev.preventDefault(); return; }
  const hit = pickAt(ev.clientX, ev.clientY);
  if (hit && S.explodeOn) {
    select(hit.sub); const c = centreOf(hit.sub).add(hit.sub.cx.group.position);
    const rot = (S.tool === 'rotate') !== ev.shiftKey;
    const plane = new THREE.Plane().setFromNormalAndCoplanarPoint(camFwd(), c); const pt = new THREE.Vector3(); raycaster.ray.intersectPlane(plane, pt);
    drag = { kind: rot ? 'rot' : 'move', sub: hit.sub, plane, last: pt, x: ev.clientX, y: ev.clientY, moved: false }; controls.enabled = false; view.setPointerCapture(ev.pointerId); ev.preventDefault(); return;
  }
  down = { x: ev.clientX, y: ev.clientY, hit };
}, true);
view.addEventListener('pointermove', (ev) => {
  if (drag) {
    const dx = ev.clientX - drag.x; const dy = ev.clientY - drag.y; drag.moved = true;
    if (drag.kind === 'move') {
      const r = canvas.getBoundingClientRect(); ndc.set(((ev.clientX - r.left) / r.width) * 2 - 1, -((ev.clientY - r.top) / r.height) * 2 + 1); raycaster.setFromCamera(ndc, camera);
      const pt = new THREE.Vector3(); if (raycaster.ray.intersectPlane(drag.plane, pt)) { moveSub(drag.sub, pt.clone().sub(drag.last)); drag.last = pt; }
    } else if (drag.kind === 'rot') {
      rotateSub(drag.sub, camUp(), dx * 0.01); rotateSub(drag.sub, camRight(), dy * 0.01); drag.x = ev.clientX; drag.y = ev.clientY;
    } else if (drag.kind === 'handle' && S.sel) {
      const ax = gizmo.axes[drag.axis]; const c = centreOf(S.sel).add(S.sel.cx.group.position); const a = project(c); const b = project(c.clone().add(ax)); const sx = b.x - a.x; const sy = b.y - a.y; const pxPerNm = Math.hypot(sx, sy) || 1;
      if (S.tool === 'move') { const along = ((dx * sx + dy * sy) / pxPerNm) / pxPerNm; moveSub(S.sel, ax.clone().multiplyScalar(along)); } else { const perp = (dx * -sy + dy * sx) / pxPerNm; rotateSub(S.sel, ax, perp * 0.012); }
      drag.x = ev.clientX; drag.y = ev.clientY;
    }
    return;
  }
  const now = performance.now();
  if (ev.buttons === 0 && now - lastHover > 60) {
    lastHover = now; const h = pickAt(ev.clientX, ev.clientY); const sub = h?.sub ?? null;
    if (sub !== S.hover) { S.hover = sub; refreshHi(); A.onHover?.(); }
  }
});
const endPointer = (ev) => {
  if (drag) { drag = null; controls.enabled = true; try { view.releasePointerCapture(ev.pointerId); } catch { /* not captured */ } request(); return; }
  if (down && Math.hypot(ev.clientX - down.x, ev.clientY - down.y) < 5) { const sub = down.hit?.sub ?? null; select(sub === S.sel ? null : sub); }
  down = null;
};
view.addEventListener('pointerup', endPointer); view.addEventListener('pointercancel', endPointer);
view.addEventListener('pointerleave', () => { if (S.hover) { S.hover = null; refreshHi(); A.onHover?.(); } });
controls.addEventListener('change', request);

// keyboard on the canvas
canvas.addEventListener('keydown', (ev) => {
  const k = ev.key; const step = ev.shiftKey ? 0.03 : 0.09; let used = true;
  if (ev.altKey && S.sel && S.explodeOn) {
    const m = 0.4; const a = 0.12;
    const mv = { ArrowLeft: [-1, 0, 0], ArrowRight: [1, 0, 0], ArrowUp: [0, 1, 0], ArrowDown: [0, -1, 0], PageUp: [0, 0, 1], PageDown: [0, 0, -1] }[k];
    if (mv) { const vv = camRight().multiplyScalar(mv[0] * m).add(camUp().multiplyScalar(mv[1] * m)).addScaledVector(camFwd(), -mv[2] * m); if (ev.shiftKey) { if (mv[0]) rotateSub(S.sel, camUp(), mv[0] * a); if (mv[1]) rotateSub(S.sel, camRight(), -mv[1] * a); if (mv[2]) rotateSub(S.sel, camFwd(), mv[2] * a); } else moveSub(S.sel, vv); } else used = false;
  } else if (k === 'ArrowLeft') orbitBy(-step * 2, 0); else if (k === 'ArrowRight') orbitBy(step * 2, 0); else if (k === 'ArrowUp') (ev.shiftKey ? panBy(0, 1) : orbitBy(0, -step * 2));
  else if (k === 'ArrowDown') (ev.shiftKey ? panBy(0, -1) : orbitBy(0, step * 2)); else if (k === '+' || k === '=') zoomBy(0.88); else if (k === '-') zoomBy(1.14);
  else if (k === 'Home') goView(HOME_DIR); else if (k === 'Escape') select(null); else if (k === 'r' || k === 'R') { S.tool = S.tool === 'move' ? 'rotate' : 'move'; A.onSelect?.(); } else if (k === '.' || k === ',') {
    const list = visibleCx().flatMap((c) => c.subs); const i = list.indexOf(S.sel); select(list[(i + (k === '.' ? 1 : -1) + list.length) % list.length]);
  } else used = false;
  if (ev.shiftKey && (k === 'ArrowLeft' || k === 'ArrowRight') && !ev.altKey) { panBy(k === 'ArrowLeft' ? -1 : 1, 0); }
  if (used) ev.preventDefault();
});

// ---- notes and info ------------------------------------------------------------------------------------------------------------------
function refreshNotes() {
  const L = [];
  const vis = visibleCx();
  if (S.diagram === 'fold') L.push('Diagram, fold: each subunit drawn from its own HELIX and SHEET records at true scale; helices as cylinders on their measured axes, strands as arrows, loops on the C-alpha trace. Colour tells subunits apart; it carries no chemistry.');
  else L.push('Diagram, textbook: authored shapes placed and sized from the structure (bodies from percentile ranges of the atoms, the stalk and arm as tubes along their longest helix, TM helices on their measured axes); schematic, not the outline of the atoms. Colour tells subunits apart; it carries no chemistry.');
  if (S.focus === 'all' || S.focus === 'atp-synthase') L.push('ATP synthase half-channels are schematic: not resolved in 6FKF, drawn at the ring-facing edge of subunit a.');
  L.push(`Real layer: ${vis.map((c) => `PDB ${c.data.entry} (${c.data.licence.split(' ')[0]}) ${c.data.atoms.toLocaleString('en')} heavy atoms`).join('; ')}. Water is left out.`);
  if (S.show.slab) L.push('Membrane slab is assumed: 3.1 nm, the OPM value published for 6FKF, applied to all four. The PDB files contain no bilayer.');
  if (vis.length > 1) L.push('The four complexes are four separate structures set in one row for comparison. In the thylakoid they do not sit at this spacing.');
  if (S.pt > 0.01) L.push('Pulled apart is a textbook layout: subunits are separated for reading. It is not the arrangement in the membrane.');
  if (S.ex > 0.01) L.push('Exploded: parts move radially from the complex centre. Distances are for viewing, not measured.');
  if (S.section.on) L.push('Section: a clipping plane. Atoms are cut through their spheres; the cut face is hatched.');
  if (S.show.marks) L.push('Cofactor marks are enlarged and shown through the structure. Chlorophyll rings are a sample, at most 4 per subunit.');
  $('notes-list').replaceChildren(...L.map((t) => { const li = document.createElement('li'); li.textContent = t; return li; }));
  const banner = $('banner'); const parts = [];
  if (S.pt > 0.5) parts.push('Pulled apart: schematic layout, not the real arrangement');
  if (S.ex > 0.05) parts.push('Exploded: distances are not measured');
  if (vis.length > 1) parts.push('Complexes set side by side for comparison');
  banner.textContent = parts.join(' · '); banner.classList.toggle('on', parts.length > 0);
}
A.notes = refreshNotes;

// ---- frame ---------------------------------------------------------------------------------------------------------------------------
const labels = createLabels($('labels')); let hiddenLabels = 0;
let autoT0 = 0;
const perf = { last: 0, frames: [] };
function resize() {
  const w = view.clientWidth; const h = view.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); request();
}
new ResizeObserver(resize).observe(view);

function frame(now) {
  needs = false;
  if (!paths || !gizmo) return;
  for (const t of [...tweens]) { const u = Math.min(1, (now - t.t0) / t.dur); t.fn(u); if (u >= 1) { tweens.splice(tweens.indexOf(t), 1); t.done?.(); } }
  if (S.section.on && S.section.auto) { if (!autoT0) autoT0 = now; const ph = ((now - autoT0) / 9000) % 2; S.section.pos = ph < 1 ? ph : 2 - ph; A.onSection?.(); } else autoT0 = 0;
  const moving = controls.update();
  const dist = camera.position.distanceTo(controls.target); const near = Math.min(1, Math.max(0.03, dist * 0.02));
  if (Math.abs(camera.near - near) > 1e-4) { camera.near = near; camera.far = dist + 260; camera.updateProjectionMatrix(); }
  camera.updateMatrixWorld(); camera.matrixWorldInverse.copy(camera.matrixWorld).invert();
  shared.uPxK.value = (2 * Math.tan((FOV * Math.PI) / 360)) / renderer.domElement.height;
  updateSection();
  for (const cx of cxs) if (cx.texDirty) syncTexture(cx, theme.night);
  paths.update(S.show.path);
  if (S.sel && S.explodeOn) { gizmo.group.visible = true; gizmo.update(centreOf(S.sel).add(S.sel.cx.group.position), gizmoScale()); } else gizmo.group.visible = false;
  const still = !tweens.length && !moving && !(S.section.on && S.section.auto);
  const t0 = performance.now();
  if (overlayCam) { prog.k = 0; renderer.render(scene, overlayCam); } else if (still && renderer.capabilities.isWebGL2 && blendActive()) { if (progressiveStep(prog, renderer, scene, camera, AA ? 4 : 0)) requestNext(); } else { prog.k = 0; renderer.render(scene, camera); }
  perf.last = performance.now() - t0;
  hiddenLabels = labels.update({ camera, w: view.clientWidth, h: view.clientHeight, cxs: visibleCx(), S, enabled: S.show.labels });
  const sb = $('scale'); sb.hidden = !S.show.scale; if (S.show.scale) scaleBar($('scale-bar'), $('scale-label'), camera, dist, view.clientHeight);
  $('hidden-count').textContent = S.show.labels && hiddenLabels ? `${hiddenLabels} tags hidden (behind other parts or overlapping)` : '';
  if (tweens.length || moving || (S.section.on && S.section.auto)) request();
  window.__ready = true;
}

// ---- boot ---------------------------------------------------------------------------------------------------------------------------
async function boot() {
  const loaded = await Promise.all(IDS.map(async (id) => { const [j, b] = await Promise.all([fetch(`./3d/data/${id}.json`).then((r) => r.json()), fetch(`./3d/data/${id}.bin`).then((r) => r.arrayBuffer())]); return [id, j, b]; }));
  applyThemeVars(); const gl = renderer.getContext(); void gl;
  for (const [id, j, b] of loaded) { const cx = buildComplex(id, j, b, theme); root.add(cx.group); cxs.push(cx); byId[id] = cx; applyTransforms(cx); }
  paths = createPaths(root, cxs, theme.accent); gizmo = createGizmo(root, [theme.a, theme.b, theme.d]);
  const initR = q.has('r') ? Number(q.get('r')) : 0; setReal(allSubs(), initR);
  renderer.localClippingEnabled = true;
  Object.assign(A, { setLight: (on) => { renderer.setPixelRatio(on ? 1 : DPR); resize(); }, S, cxs, byId, IDS, TITLES, SHORT, tween, request, setReal, refreshVisibility, refreshGhost, refreshHi, select, setLayout, setExplodeOn, returnToSetup, setFocus, goView, VIEWS, orbitBy, zoomBy, moveSub, rotateSub, camRight, camUp, camFwd, refreshBase, updateSection, applyTheme, buildMarks, theme: () => theme, allSubs, refreshNotes });
  buildPanel(A);
  applyTheme(); placeRow(); refreshBase(); resize(); refreshVisibility();
  const f = fitFor(HOME_DIR); controls.target.copy(f.target); camera.position.copy(f.target).addScaledVector(HOME_DIR.clone().normalize(), f.dist); camera.lookAt(controls.target);
  if (q.has('apply')) { /* test hook: handled by the shoot script through window.__mu3d */ }
  refreshNotes(); request();
}
function applyThemeVars() { theme = readTheme(); renderer.setClearColor(new THREE.Color(theme.paper), 1); }
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { if (S.themeMode === 'auto') applyTheme(); });

// ---- frame-time bench and the test API -------------------------------------------------------------------------------------------------
function bench(n = 60, degPerFrame = 3) {
  const gl = renderer.getContext(); const px = new Uint8Array(4); const times = []; controls.enableDamping = false;
  for (let i = 0; i < n; i += 1) {
    orbitBy((degPerFrame * Math.PI) / 180, 0); camera.updateMatrixWorld(); camera.matrixWorldInverse.copy(camera.matrixWorld).invert(); updateSection();
    const t0 = performance.now(); renderer.render(scene, camera); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); times.push(performance.now() - t0);
  }
  controls.enableDamping = !reduced; const s = [...times].sort((a, b) => a - b); const mean = times.reduce((a, b) => a + b, 0) / n;
  return { frames: n, meanMs: +mean.toFixed(1), p50Ms: +s[Math.floor(n / 2)].toFixed(1), p95Ms: +s[Math.floor(n * 0.95)].toFixed(1), maxMs: +s[n - 1].toFixed(1), fpsEquivalent: +(1000 / mean).toFixed(1), dpr: DPR, canvas: `${renderer.domElement.width}x${renderer.domElement.height}`, atomsDrawn: visibleCx().reduce((a, c) => a + c.n, 0), renderer: gl.getParameter(gl.RENDERER) };
}
let overlayCam = null;
window.__mu3d = {
  A, S, bench, perf,
  /** Test only (3d/overlay.mjs): an orthographic front view of one complex over the window [x0, x1] x [y0, y1] nm, to lay over the 2D drawing; null ends it. */
  overlay(id, box) {
    if (!box) { overlayCam = null; request(); return; }
    const c = byId[id].group.position; const [x0, x1, y0, y1] = box;
    overlayCam = new THREE.OrthographicCamera(c.x + x0, c.x + x1, c.y + y1, c.y + y0, 0.1, 400); overlayCam.position.set(0, 0, 200); overlayCam.lookAt(0, 0, 0); overlayCam.updateProjectionMatrix(); overlayCam.updateMatrixWorld(); request();
  },
  instant(v = true) { S.instant = v; },
  projectXY(v) { const p = project(v); const r = canvas.getBoundingClientRect(); return [r.left + p.x, r.top + p.y]; },
  sub: (id, chain) => byId[id].subByChain.get(chain),
  home(dir = 'home') { const d = VIEWS[dir]; const f = fitFor(d); controls.target.copy(f.target); camera.position.copy(f.target).addScaledVector(d.clone().normalize(), f.dist); camera.lookAt(controls.target); request(); },
  camera(pos, target) { camera.position.set(...pos); controls.target.set(...target); camera.lookAt(controls.target); request(); },
  focusSub(id, chain, dist = 9, dir = [0.5, 0.35, 0.8]) { const s = byId[id].subByChain.get(chain); const c = centreOf(s).add(byId[id].group.position); controls.target.copy(c); camera.position.copy(c).addScaledVector(new THREE.Vector3(...dir).normalize(), dist); camera.lookAt(c); request(); },
  setTheme(mode) { document.documentElement.dataset.theme = mode; S.themeMode = mode; applyTheme(); },
  flush() { return new Promise((r) => { const w = () => (needs || tweens.length ? requestAnimationFrame(w) : r(true)); requestAnimationFrame(w); }); },
};
boot().catch((e) => { document.body.dataset.error = String(e); throw e; });

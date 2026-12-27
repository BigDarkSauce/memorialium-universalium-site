// KcsA 3D probe: scene, camera, state, layouts (exact / pulled apart / exploded), section sweep, picking, standard views (whole in the
// membrane, along the fourfold axis, the cut-away side view, the selectivity filter close up), render on demand. The real layer, the
// fold, the materials, the assumed membrane and the dither blend are probe-real's (3d/model.js, gl.js); the textbook is the drawing of
// kcsa.mjs given depth by textbook.js; the marks are marks.js.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { buildComplex, applyTransforms, syncTexture, buildMarks, pickComplex, centreOf } from '../probe-real/3d/model.js';
import { shared, makeProgressive, progressiveStep } from '../probe-real/3d/gl.js';
import { createGizmo, scaleBar } from '../probe-real/3d/extras.js';
import { kcsaArrays, place } from './textbook.js';
import { faceAt } from './kcsa.mjs';
import { kcsaMarks, MARK } from './marks.js';
import { lipidPatch, meetsBody } from './lipids.js';
import { createLabels } from './labels.js';
import { buildPanel } from './panel.js';
import { embedOf, prepareEmbed, startEmbed } from '../probe-embed/embed.js';
import { probeWords } from './words.js';

const FOV = 32; const MOVE_MS = 600; const FILTER_DIST = 7.5;
const q = new URLSearchParams(location.search);
const E = embedOf(q); prepareEmbed(E); // ?embed=1: a lesson room's or a film's 3D panel (probe-embed/embed.js); otherwise nothing changes
const T = probeWords(E.lang);
const dec = (v) => { const t = String(v); return E.lang === 'ru' ? t.replace('.', ',') : t; };
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = (id) => document.getElementById(id);

function readTheme() {
  const cs = getComputedStyle(document.documentElement); const g = (k) => cs.getPropertyValue(k).trim();
  const attr = document.documentElement.dataset.theme;
  const night = attr === 'night' || (attr !== 'day' && matchMedia('(prefers-color-scheme: dark)').matches);
  return { night, paper: g('--mu-paper'), ink: g('--mu-ink'), ink3: g('--mu-ink-3'), a: g('--mu-a'), b: g('--mu-b'), d: g('--mu-d'), accent: g('--mu-accent'), slab: g('--mu-c') };
}
let theme = readTheme();
const lift = (hex, night) => (night ? `#${new THREE.Color(hex).lerp(new THREE.Color('#ffffff'), 0.1).getHexString()}` : hex);
const colorOf = (s, night) => lift(s.fill, night);
const inkOf = (hex) => new THREE.Color(hex).lerp(new THREE.Color('#1d1a26'), 0.5);

// ---- renderer, camera, controls (weak GPU: render on demand, DPR at most 1.5, no post pass, no shadow maps) --------------------------------
const view = $('view'); const canvas = $('gl');
const AA = q.get('aa') !== '0';
const renderer = new THREE.WebGLRenderer({ canvas, antialias: AA, alpha: false, powerPreference: 'high-performance' });
const DPR = Math.min(1.5, Number(q.get('dpr')) || Math.min(window.devicePixelRatio || 1, 1.5));
renderer.setPixelRatio(DPR);
const scene = new THREE.Scene(); const root = new THREE.Group(); scene.add(root);
const camera = new THREE.PerspectiveCamera(FOV, 1, 0.05, 600); camera.position.set(0, 4, 30);
const controls = new OrbitControls(camera, canvas);
Object.assign(controls, { enableDamping: !reduced, dampingFactor: 0.12, screenSpacePanning: true, minDistance: 0.7, maxDistance: 80, zoomToCursor: true, rotateSpeed: 0.8 });
const raycaster = new THREE.Raycaster(); const ndc = new THREE.Vector2();

// ---- state -------------------------------------------------------------------------------------------------------------------------------
const S = {
  pt: 0, layout: 'exact', explodeOn: false, ex: 0, exTarget: 0.65, tool: 'move', sel: null, hover: null, isolate: false,
  section: { on: false, axis: 'z', pos: 0.5, flip: false, auto: false }, instant: false,
  diagram: q.get('diagram') === 'fold' ? 'fold' : 'textbook',
  view: 'whole', // whole | top | cut | filter
  show: { skin: false, loops: true, slab: true, marks: true, xray: true, labels: true, scale: true, bigMarks: false, hetero: true },
  themeMode: document.documentElement.dataset.theme ?? 'auto',
};
let cx = null; const tweens = []; let needs = false;
const prog = makeProgressive();
const PART = (v) => v > 0.004 && v < 0.996;
const blendActive = () => PART(cx.memReal.value) || cx.subs.some((s) => PART(s.real.value) || (s.ghost.value > 0.02 && PART(s.ghost.value)));
const A = {};
const request = () => { prog.k = 0; if (!needs) { needs = true; requestAnimationFrame(frame); } };
const requestNext = () => { if (!needs) { needs = true; requestAnimationFrame(frame); } };
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
function tween(key, dur, fn, done) {
  const i = tweens.findIndex((t) => t.key === key); if (i >= 0) tweens.splice(i, 1);
  if (S.instant || reduced || dur <= 0) { fn(1); done?.(); request(); return; }
  tweens.push({ key, t0: performance.now(), dur, fn, done }); request();
}
const lerp = (a, b, t) => a + (b - a) * t;

// ---- layout -------------------------------------------------------------------------------------------------------------------------------
function extentNow() {
  const e = cx.data.extent; const lo = []; const hi = [];
  for (let k = 0; k < 3; k += 1) { lo.push(e.exact.lo[k] + (e.pulled.lo[k] - e.exact.lo[k]) * S.pt + (e.exploded.lo[k] - e.exact.lo[k]) * S.ex); hi.push(e.exact.hi[k] + (e.pulled.hi[k] - e.exact.hi[k]) * S.pt + (e.exploded.hi[k] - e.exact.hi[k]) * S.ex); }
  return { lo, hi };
}
function refreshBase() { for (const s of cx.subs) s.base.set(...s.meta.pulled).multiplyScalar(S.pt).addScaledVector(new THREE.Vector3(...s.meta.explode), S.ex); applyTransforms(cx); refreshVisibility(); }

// ---- realism, ghost, highlight, membrane -----------------------------------------------------------------------------------------------------
function refreshVisibility() {
  for (const s of cx.subs) {
    // marks show through bodies only where nothing stands in front of the pore (the cut-away and the filter close-up); elsewhere a body hides them
    for (const m of s.markMeshes) m.visible = S.show.marks && (!m.userData.xray || (S.show.xray && (S.view === 'cut' || S.view === 'filter')));
    for (const m of s.bodyMeshes) { let on = s.real.value < 0.999 && (!m.userData.mode || m.userData.mode === S.diagram); if (m.userData.loop) on = on && S.show.loops; m.visible = on; }
  }
  for (const m of cx.skins) m.visible = S.show.skin;
  // the diagram's membrane is drawn lipids (as in the 2D proof); the plain slab stands in where lipids cannot follow (a section, an explode, pulled apart)
  const drawn = S.show.slab && cx.memReal.value < 0.5 && !S.section.on && !S.explodeOn && S.pt < 0.01;
  // seen along the axis a single row reads as a strip: there the lipids stand all round the channel (lipids.js)
  const top = S.view === 'top';
  cx.bilayer.visible = drawn && !top; cx.patch.visible = drawn && top;
  cx.slab.visible = S.show.slab && cx.memReal.value < 0.999 && !(drawn && top);
  cx.slabEdges.visible = cx.slab.visible && !drawn;
  // in the cut-away and filter views the pale band stands behind the whole complex: in front of the hidden subunits' place it would tint the bodies near the pore
  const sb = drawn ? cx.slabBand : cx.slabFull; cx.slab.scale.set(...sb.scale); cx.slab.position.set(...sb.pos);
  // drawn band: an opaque backdrop, the paper mixed with the slab tone as the translucent band shows it; the plain slab stays translucent
  if (cx.slabMat.transparent === drawn) { cx.slabMat.transparent = !drawn; cx.slabMat.needsUpdate = true; }
  cx.slab.renderOrder = drawn ? -10 : 8;
  cx.slabMat.uniforms.uColor.value.set(drawn ? new THREE.Color(theme.paper).lerp(new THREE.Color(theme.slab), 0.22) : new THREE.Color(theme.slab));
  // (as a backdrop its alpha must be 1: some drawing buffers keep an alpha channel even without blending, and the page would show through)
  cx.slabMat.uniforms.uOpacity.value = drawn ? 3 : 0.3 * (1 - cx.memReal.value); cx.slabEdges.material.opacity = 1 - cx.memReal.value; cx.slabEdges.material.transparent = true;
  cx.atomMat.uniforms.uHetOn.value = S.show.hetero ? 1 : 0; cx.texDirty = true; request();
}
/** The parts kept at full strength: in the cut-away and filter views the two subunits in the picture plane (A and C) and the ions. */
function keptSet() {
  if (S.view === 'cut' || S.view === 'filter') return new Set(['A', 'C', 'ions'].map((c) => cx.subByChain.get(c)));
  if (S.isolate && S.sel) return new Set([S.sel]);
  return null;
}
let ghostLevel = null; // null: by view (hidden in the cut-away and filter views, faded when isolating); a number: the test's
function refreshGhost() { const keep = keptSet(); const lvl = ghostLevel ?? (S.view === 'cut' || S.view === 'filter' ? 0 : 0.12); for (const s of cx.subs) s.ghost.value = keep && !keep.has(s) ? lvl : 1; refreshVisibility(); }
function refreshHi() { for (const s of cx.subs) { s.hi.value = s === S.sel ? 1 : s === S.hover ? 0.55 : 0; s.ink.value.set(s === S.sel ? theme.accent : inkOf(s.color)); } cx.texDirty = true; request(); }
function setReal(subs, v) { for (const s of subs) s.real.value = v; refreshVisibility(); A.syncSliders?.(); }
const allSubs = () => cx.subs;
const NEVER = { value: 0 };
/** The ions, the water and the filter oxygens are drawn at every realism (the real layer has them too, among the atoms). */
function keepMarks() { for (const s of cx.subs) for (const m of s.markMeshes) m.material.uniforms.uReal = NEVER; }

function applyTheme() {
  theme = readTheme();
  shared.uInk.value.set(theme.night ? '#0b0910' : theme.ink); shared.uCap.value.set(theme.a); shared.uHiColor.value.set(theme.accent); shared.uNight.value = theme.night ? 1 : 0;
  renderer.setClearColor(new THREE.Color(theme.paper), 1);
  if (cx) { cx.slabEdges.material.color.set(theme.ink3); refreshVisibility(); }
  if (cx && cx.night !== theme.night) {
    cx.night = theme.night;
    for (const s of cx.subs) {
      s.color = colorOf(s.meta, theme.night);
      for (const m of s.bodyMeshes) {
        if (m.userData.mode === 'textbook' && !m.userData.hull && m.userData.tone === 'body') { const a = kcsaArrays(s.meta.book, s.color).body; m.geometry.attributes.color.array.set(a.c); m.geometry.attributes.color.needsUpdate = true; }
        else if (m.userData.mode === 'fold' && !m.userData.hull) m.material.uniforms.uColor.value.set(s.color);
      }
    }
  }
  if (cx) cx.texDirty = true; refreshHi(); request();
}

// ---- section ---------------------------------------------------------------------------------------------------------------------------------
const AXIS = { x: new THREE.Vector3(1, 0, 0), y: new THREE.Vector3(0, 1, 0), z: new THREE.Vector3(0, 0, 1) };
function updateSection() {
  const sec = S.section; shared.uSection.value = sec.on ? 1 : 0;
  // the textbook bodies are drawn from both sides always: a sliver the loft winds the wrong way at a skewed row then still shows its fill, never the paper
  for (const s of cx.subs) for (const m of [...s.bodyMeshes, ...s.markMeshes]) if (!m.userData.hull) m.material.side = sec.on || (m.userData.mode === 'textbook' && m.userData.tone === 'body') ? THREE.DoubleSide : THREE.FrontSide;
  if (!sec.on) { cx.slabEdges.material.clippingPlanes = []; return; }
  const e = extentNow(); const k = { x: 0, y: 1, z: 2 }[sec.axis]; const pos = e.lo[k] - 0.3 + sec.pos * (e.hi[k] - e.lo[k] + 0.6);
  const n = AXIS[sec.axis].clone().multiplyScalar(sec.flip ? -1 : 1); const w = sec.flip ? -pos : pos;
  shared.uPlane.value.set(n.x, n.y, n.z, w);
  const pl = new THREE.Plane(n, -w).applyMatrix4(camera.matrixWorldInverse); shared.uPlaneView.value.set(pl.normal.x, pl.normal.y, pl.normal.z, pl.constant);
  cx.slabEdges.material.clippingPlanes = [new THREE.Plane(n.clone().negate(), w)];
  const nm = $('sec-pos'); if (nm) nm.textContent = `${sec.axis === 'y' ? 'along the pore axis' : sec.axis} = ${pos.toFixed(1)} nm`;
}

// ---- camera and standard views ------------------------------------------------------------------------------------------------------------
/** A narrow embed frame (a phone's lesson room or film panel): the structure fills the width and its tags stand above and below it. */
const narrow = () => E.on && camera.aspect < 0.8;
function fitFor(dir, pad = narrow() ? 0.15 : 1) {
  const e = extentNow(); const sx = e.hi[0] - e.lo[0] + 2 * pad; const sy = e.hi[1] - e.lo[1] + pad; const sz = e.hi[2] - e.lo[2] + 2 * pad;
  const up = Math.abs(dir.y) > 0.9; const w = up ? sx : sx * Math.abs(dir.z) + sz * Math.abs(dir.x) + 0.5; const hgt = up ? sz : sy + 0.5 * Math.abs(dir.y) * sz; const depth = up ? sy : sz;
  const t = Math.tan((FOV * Math.PI) / 360); const d = Math.max(hgt / 2 / t, w / 2 / (t * camera.aspect)) * (narrow() ? 1.02 : 1.12) + depth / 2;
  return { target: new THREE.Vector3((e.lo[0] + e.hi[0]) / 2, (e.lo[1] + e.hi[1]) / 2, (e.lo[2] + e.hi[2]) / 2), dist: d };
}
function camTo(p1, target, dur = 550) {
  const p0 = camera.position.clone(); const t0 = controls.target.clone();
  tween('cam', dur, (u) => { const e = ease(u); camera.position.lerpVectors(p0, p1, e); controls.target.lerpVectors(t0, target, e); camera.lookAt(controls.target); });
}
function goDir(dir, dur = 550) { dir = dir.clone().normalize(); const f = fitFor(dir); camTo(f.target.clone().addScaledVector(dir, f.dist), f.target, dur); }
// whole and side look between two subunits' planes, so two bodies face the viewer with their helices; the cut-away looks along one plane's normal
const VIEWS = { whole: new THREE.Vector3(1, 0.62, 1), top: new THREE.Vector3(0, 1, 0.06), cut: new THREE.Vector3(0, 0, 1), side: new THREE.Vector3(1, 0, 1) };
/** Standard views. whole: oblique, all four in the membrane; top: along the fourfold axis from outside the cell; cut: side view with the
 * front and back subunits faded (the textbook cut-away); filter: the cut-away close up on the selectivity filter. */
function goView(v, dur = 600) {
  resize(); // the frame's own size first: an embed frame may not have reported it yet
  S.view = v; refreshGhost(); A.onView?.(); refreshNotes();
  if (v === 'filter') {
    const y = (cx.data.filterY[0] + cx.data.filterY[1]) / 2 - 0.15; const target = new THREE.Vector3(narrow() ? 0 : 0.35, y, 0);
    camTo(target.clone().add(new THREE.Vector3(0.15, 0.1, 1).normalize().multiplyScalar(FILTER_DIST * (narrow() ? 1.25 : 1))), target, dur); return;
  }
  goDir(VIEWS[v] ?? VIEWS.whole, dur);
}
function orbitBy(dAz, dEl) { const off = camera.position.clone().sub(controls.target); const sp = new THREE.Spherical().setFromVector3(off); sp.theta += dAz; sp.phi = Math.min(Math.PI - 0.02, Math.max(0.02, sp.phi + dEl)); off.setFromSpherical(sp); camera.position.copy(controls.target).add(off); camera.lookAt(controls.target); request(); }
function zoomBy(f) { const off = camera.position.clone().sub(controls.target); const d = Math.min(controls.maxDistance, Math.max(controls.minDistance, off.length() * f)); camera.position.copy(controls.target).add(off.setLength(d)); request(); }
function panBy(dx, dy) { const d = camera.position.distanceTo(controls.target) * 0.06; const r = new THREE.Vector3().setFromMatrixColumn(camera.matrix, 0); const u = new THREE.Vector3().setFromMatrixColumn(camera.matrix, 1); const v = r.multiplyScalar(dx * d).add(u.multiplyScalar(dy * d)); camera.position.add(v); controls.target.add(v); request(); }

// ---- selection, moves, layouts --------------------------------------------------------------------------------------------------------------
function select(sub) { S.sel = sub; if (S.isolate) refreshGhost(); refreshHi(); A.onSelect?.(); }
const camRight = () => new THREE.Vector3().setFromMatrixColumn(camera.matrix, 0);
const camUp = () => new THREE.Vector3().setFromMatrixColumn(camera.matrix, 1);
const camFwd = () => camera.getWorldDirection(new THREE.Vector3());
function moveSub(sub, v) { sub.user.add(v); applyTransforms(cx); request(); A.onMoved?.(); }
function rotateSub(sub, axis, ang) { const qi = new THREE.Quaternion().setFromAxisAngle(axis.clone().normalize(), ang); sub.quat.premultiply(qi).normalize(); applyTransforms(cx); request(); A.onMoved?.(); }
function returnToSetup(subs = allSubs()) {
  const moved = subs.filter((s) => s.user.lengthSq() > 0 || Math.abs(s.quat.w) < 0.9999999);
  const start = moved.map((s) => ({ u: s.user.clone(), q: s.quat.clone() })); const id = new THREE.Quaternion();
  tween('return', MOVE_MS, (u) => {
    const e = ease(u); moved.forEach((s, i) => { s.user.copy(start[i].u).multiplyScalar(1 - e); s.quat.slerpQuaternions(start[i].q, id, e); });
    if (u >= 1) moved.forEach((s) => { s.user.set(0, 0, 0); s.quat.set(0, 0, 0, 1); });
    applyTransforms(cx);
  }, () => A.onMoved?.());
}
function setExplodeOn(on) {
  if (on && S.layout === 'pulled') setLayout('exact');
  S.explodeOn = on; const target = on ? S.exTarget : 0; refreshVisibility();
  if (!on) returnToSetup();
  const from = S.ex; tween('explode', 600, (u) => { S.ex = lerp(from, target, ease(u)); refreshBase(); }); A.onLayout?.(); refreshNotes();
}
function setLayout(mode) {
  if (mode === 'pulled' && S.explodeOn) { S.explodeOn = false; const f = S.ex; tween('explode', 500, (u) => { S.ex = lerp(f, 0, ease(u)); refreshBase(); }); }
  S.layout = mode; returnToSetup(); const from = S.pt; const to = mode === 'pulled' ? 1 : 0;
  tween('pulled', MOVE_MS, (u) => { S.pt = lerp(from, to, ease(u)); refreshBase(); refreshNotes(); }); A.onLayout?.(); refreshNotes();
}

// ---- picking and pointer --------------------------------------------------------------------------------------------------------------------
function pickAt(x, y) { const r = canvas.getBoundingClientRect(); ndc.set(((x - r.left) / r.width) * 2 - 1, -((y - r.top) / r.height) * 2 + 1); raycaster.setFromCamera(ndc, camera); return pickComplex(cx, raycaster.ray.origin.clone().sub(cx.group.position), raycaster.ray.direction); }
let overlayCam = null; let gizmo = null; let drag = null; let down = null; let lastHover = 0;
view.addEventListener('pointerdown', (ev) => {
  if (ev.button !== 0) return; canvas.focus({ preventScroll: true });
  const hit = pickAt(ev.clientX, ev.clientY);
  if (hit && S.explodeOn) {
    select(hit.sub); const c = centreOf(hit.sub); const rot = (S.tool === 'rotate') !== ev.shiftKey;
    const plane = new THREE.Plane().setFromNormalAndCoplanarPoint(camFwd(), c); const pt = new THREE.Vector3(); raycaster.ray.intersectPlane(plane, pt);
    drag = { kind: rot ? 'rot' : 'move', sub: hit.sub, plane, last: pt, x: ev.clientX, y: ev.clientY }; controls.enabled = false; view.setPointerCapture(ev.pointerId); ev.preventDefault(); return;
  }
  down = { x: ev.clientX, y: ev.clientY, hit };
}, true);
view.addEventListener('pointermove', (ev) => {
  if (drag) {
    const dx = ev.clientX - drag.x; const dy = ev.clientY - drag.y;
    if (drag.kind === 'move') { const r = canvas.getBoundingClientRect(); ndc.set(((ev.clientX - r.left) / r.width) * 2 - 1, -((ev.clientY - r.top) / r.height) * 2 + 1); raycaster.setFromCamera(ndc, camera); const pt = new THREE.Vector3(); if (raycaster.ray.intersectPlane(drag.plane, pt)) { moveSub(drag.sub, pt.clone().sub(drag.last)); drag.last = pt; } }
    else { rotateSub(drag.sub, camUp(), dx * 0.01); rotateSub(drag.sub, camRight(), dy * 0.01); drag.x = ev.clientX; drag.y = ev.clientY; }
    return;
  }
  const now = performance.now();
  if (ev.buttons === 0 && now - lastHover > 60) { lastHover = now; const sub = pickAt(ev.clientX, ev.clientY)?.sub ?? null; if (sub !== S.hover) { S.hover = sub; refreshHi(); A.onHover?.(); } }
});
const endPointer = (ev) => {
  if (drag) { drag = null; controls.enabled = true; try { view.releasePointerCapture(ev.pointerId); } catch { /* not captured */ } request(); return; }
  if (down && Math.hypot(ev.clientX - down.x, ev.clientY - down.y) < 5) { const sub = down.hit?.sub ?? null; select(sub === S.sel ? null : sub); }
  down = null;
};
view.addEventListener('pointerup', endPointer); view.addEventListener('pointercancel', endPointer);
view.addEventListener('pointerleave', () => { if (S.hover) { S.hover = null; refreshHi(); A.onHover?.(); } });
controls.addEventListener('change', request);
canvas.addEventListener('keydown', (ev) => {
  const k = ev.key; const step = ev.shiftKey ? 0.03 : 0.09; let used = true;
  if (ev.altKey && S.sel && S.explodeOn) {
    const mv = { ArrowLeft: [-1, 0, 0], ArrowRight: [1, 0, 0], ArrowUp: [0, 1, 0], ArrowDown: [0, -1, 0], PageUp: [0, 0, 1], PageDown: [0, 0, -1] }[k];
    if (mv) { if (ev.shiftKey) { if (mv[0]) rotateSub(S.sel, camUp(), mv[0] * 0.12); if (mv[1]) rotateSub(S.sel, camRight(), -mv[1] * 0.12); if (mv[2]) rotateSub(S.sel, camFwd(), mv[2] * 0.12); } else moveSub(S.sel, camRight().multiplyScalar(mv[0] * 0.4).add(camUp().multiplyScalar(mv[1] * 0.4)).addScaledVector(camFwd(), -mv[2] * 0.4)); } else used = false;
  } else if (k === 'ArrowLeft') (ev.shiftKey ? panBy(-1, 0) : orbitBy(-step * 2, 0)); else if (k === 'ArrowRight') (ev.shiftKey ? panBy(1, 0) : orbitBy(step * 2, 0));
  else if (k === 'ArrowUp') (ev.shiftKey ? panBy(0, 1) : orbitBy(0, -step * 2)); else if (k === 'ArrowDown') (ev.shiftKey ? panBy(0, -1) : orbitBy(0, step * 2));
  else if (k === '+' || k === '=') zoomBy(0.88); else if (k === '-') zoomBy(1.14); else if (k === 'Home') goView('whole'); else if (k === 'Escape') select(null);
  else if (k === 'r' || k === 'R') { S.tool = S.tool === 'move' ? 'rotate' : 'move'; A.onSelect?.(); }
  else if (k === '.' || k === ',') { const i = cx.subs.indexOf(S.sel); select(cx.subs[(i + (k === '.' ? 1 : -1) + cx.subs.length) % cx.subs.length]); } else used = false;
  if (used) ev.preventDefault();
});

// ---- notes and banner -----------------------------------------------------------------------------------------------------------------------
function refreshNotes() {
  const d = cx.data; const m = d.measured; const L = []; const n = (v) => Number(v).toLocaleString(E.lang === 'ru' ? 'ru' : 'en');
  L.push(T('note.what', { entry: d.entry, licence: d.licence, from: m.residuesModelled[0], to: m.residuesModelled[1] }));
  L.push(S.diagram === 'fold' ? T('note.fold') : T('note.textbook', { pad: dec(0.4) }));
  L.push(T('note.real', { atoms: n(d.atoms), protein: n(m.atoms.protein), ions: m.atoms.ions, water: m.atoms.water, d12: dec(m.ionSpacingNm['401-402']), d23: dec(m.ionSpacingNm['402-403']) }));
  if (S.show.slab) L.push(T('note.membrane', { t: dec(m.membrane.assumedThicknessNm), est: dec(m.membrane.estimatedSlab.thicknessNm) }));
  if (S.show.marks) L.push(T('note.marks', { rf: dec(m.pore.narrowestInFilter.radius), rc: dec(m.pore.cavityWidest.radius), rg: dec(m.pore.narrowestBelowCavity.radius) }));
  L.push(T('note.colour'));
  if (S.view === 'cut' || S.view === 'filter') L.push(T('note.cut'));
  if (S.pt > 0.01) L.push(T('note.pulled', { push: dec(d.pulledRule.pushNm), cell: dec(d.pulledRule.cellNm) }));
  if (S.ex > 0.01) L.push(T('note.exploded'));
  if (S.section.on) L.push(T('note.section'));
  $('notes-list').replaceChildren(...L.map((t) => { const li = document.createElement('li'); li.textContent = t; return li; }));
  const parts = []; if (S.pt > 0.5) parts.push(T('banner.pulled')); if (S.ex > 0.05) parts.push(T('banner.exploded'));
  $('banner').textContent = parts.join(' · '); $('banner').classList.toggle('on', parts.length > 0);
}

// ---- tags ------------------------------------------------------------------------------------------------------------------------------------
const labels = createLabels($('labels'));
function tagsNow() {
  if (!S.show.labels || overlayCam) return [];
  const W = (s, p) => new THREE.Vector3(...p).applyMatrix4(s.M).add(cx.group.position);
  const subA = cx.subByChain.get('A'); const bk = subA.meta.book; const ions = cx.subByChain.get('ions');
  const onFront = (r, y) => place(bk, r, y, faceAt(bk, r, 1));
  const sq = (name) => { const s = bk.squiggles.find((x) => x.name === name); return onFront((s.a[0] + s.b[0]) / 2, (s.a[1] + s.b[1]) / 2); };
  const col = subA.color; const t = [];
  const ionList = cx.data.marks.ions;
  if (S.view === 'top') {
    for (const s of cx.subs.filter((x) => x.meta.group === 'subunit')) { const c = s.meta.centroid; t.push({ key: `sub-${s.meta.chain}`, text: T('tag.sub', { c: s.meta.chain }), world: W(s, [c[0] * 1.3, 1.8, c[2] * 1.3]), colour: s.color }); }
    t.push({ key: 'pore', text: T('tag.pore'), world: W(ions, [0, 2.6, 0]), note: true });
    return t;
  }
  if (S.view === 'filter') {
    const ox = cx.data.marks.oxygens.filter((o) => o.chain === 'A' && o.name === 'O');
    t.push({ key: 'ox', text: T('tag.ox'), world: W(subA, ox[ox.length - 1].p), side: 1 });
    t.push({ key: 'filter', text: T('tag.filterFull'), world: W(subA, onFront(bk.filter[3][0], bk.filter[3][1])), colour: col, side: 1 });
    t.push({ key: 'ph', text: T('tag.ph'), world: W(subA, sq('pore helix')), colour: col, side: 1 });
    const name = { outer: T('ion.outer'), inner: T('ion.inner'), alt: T('ion.alt'), water: T('ion.water') };
    ionList.forEach((q, i) => t.push({ key: `ion-${i}`, text: T('tag.ion', { name: name[q.role] ?? q.k, id: `${q.k === 'HOH' ? 'HOH' : 'K'} ${q.chain}${q.seq}` }), world: W(ions, q.p), note: q.role === 'alt', side: -1 }));
    t.push({ key: 'cavity', text: T('tag.cavity', { r: dec(cx.data.measured.pore.cavityWidest.radius) }), world: W(ions, [0, cx.data.measured.pore.cavityWidest.y, 0]), note: true, side: -1 });
    return t;
  }
  t.push({ key: 'tm1', text: T('tag.tm1'), world: W(subA, sq('outer helix')), colour: col });
  t.push({ key: 'tm2', text: T('tag.tm2'), world: W(subA, sq('inner helix')), colour: col });
  t.push({ key: 'ph', text: T('tag.ph'), world: W(subA, sq('pore helix')), colour: col });
  if (S.view !== 'whole') t.push({ key: 'filter', text: T('tag.filter'), world: W(subA, onFront(bk.filter[4][0], bk.filter[4][1])), colour: col }); // from outside the filter is hidden inside the bodies
  if (S.view === 'cut') {
    t.push({ key: 'k', text: T('tag.k'), world: W(ions, ionList.find((q) => q.role === 'outer').p), side: -1 });
    t.push({ key: 'gate', text: T('tag.gate', { r: dec(cx.data.measured.pore.narrowestBelowCavity.radius) }), world: W(ions, [0, cx.data.measured.pore.narrowestBelowCavity.y, 0]), note: true, side: -1 });
  }
  if (S.show.slab && S.pt < 0.01 && !S.explodeOn) t.push({ key: 'mem', text: T('tag.mem', { t: dec(cx.data.measured.membrane.assumedThicknessNm) }), world: (narrow() || !cx.memAnchor ? new THREE.Vector3(cx.data.extent.exact.lo[0] + 0.1, cx.data.halfSlab - 0.3, cx.data.centre[2]) : cx.memAnchor.clone()).add(cx.group.position), note: true, side: -1 });
  return t;
}
function screenBox() {
  const e = extentNow(); let x0 = Infinity; let x1 = -Infinity; let y0 = Infinity; let y1 = -Infinity; const w = view.clientWidth; const h = view.clientHeight;
  for (const i of [0, 1]) for (const j of [0, 1]) for (const l of [0, 1]) { const v = new THREE.Vector3(i ? e.hi[0] : e.lo[0], j ? e.hi[1] : e.lo[1], l ? e.hi[2] : e.lo[2]).add(cx.group.position).project(camera); const x = (v.x * 0.5 + 0.5) * w; const y = (-v.y * 0.5 + 0.5) * h; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  return S.view === 'filter' ? null : { x0, x1, y0, y1 };
}

// ---- frame -------------------------------------------------------------------------------------------------------------------------------------
let autoT0 = 0; let altRing = null;
function resize() { const w = view.clientWidth; const h = view.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); request(); }
new ResizeObserver(resize).observe(view);
function frame(now) {
  needs = false; if (!cx) return;
  for (const t of [...tweens]) { const u = Math.min(1, (now - t.t0) / t.dur); t.fn(u); if (u >= 1) { tweens.splice(tweens.indexOf(t), 1); t.done?.(); } }
  if (S.section.on && S.section.auto) { if (!autoT0) autoT0 = now; const ph = ((now - autoT0) / 9000) % 2; S.section.pos = ph < 1 ? ph : 2 - ph; A.onSection?.(); } else autoT0 = 0;
  const moving = controls.update();
  const dist = camera.position.distanceTo(controls.target); const near = Math.min(1, Math.max(0.03, dist * 0.02));
  if (Math.abs(camera.near - near) > 1e-4) { camera.near = near; camera.far = dist + 200; camera.updateProjectionMatrix(); }
  camera.updateMatrixWorld(); camera.matrixWorldInverse.copy(camera.matrixWorld).invert();
  shared.uPxK.value = (2 * Math.tan((FOV * Math.PI) / 360)) / renderer.domElement.height;
  updateSection();
  if (cx.texDirty) syncTexture(cx, theme.night);
  if (altRing) { const ions = cx.subByChain.get('ions'); altRing.visible = S.show.marks && !overlayCam; altRing.position.copy(altRing.userData.p).applyMatrix4(ions.M).add(cx.group.position); altRing.quaternion.copy((overlayCam ?? camera).quaternion); altRing.scale.setScalar(cx.markScale); }
  if (S.sel && S.explodeOn) { gizmo.group.visible = true; gizmo.update(centreOf(S.sel), dist * 0.11); } else gizmo.group.visible = false;
  const still = !tweens.length && !moving && !(S.section.on && S.section.auto);
  if (overlayCam) { prog.k = 0; renderer.render(scene, overlayCam); } else if (still && renderer.capabilities.isWebGL2 && blendActive()) { if (progressiveStep(prog, renderer, scene, camera, AA ? 4 : 0)) requestNext(); } else { prog.k = 0; renderer.render(scene, camera); }
  labels.update({ camera, w: view.clientWidth, h: view.clientHeight, enabled: S.show.labels && !overlayCam, night: theme.night, tags: tagsNow(), box: screenBox(), stack: narrow() });
  $('scale').hidden = !S.show.scale || !!overlayCam; if (S.show.scale) scaleBar($('scale-bar'), $('scale-label'), camera, dist, view.clientHeight);
  if (tweens.length || moving || (S.section.on && S.section.auto)) request();
  window.__ready = true;
}

// ---- boot ---------------------------------------------------------------------------------------------------------------------------------------
async function boot() {
  const [data, bin, measured] = await Promise.all([fetch('./data/kcsa.json').then((r) => r.json()), fetch('./data/kcsa.bin').then((r) => r.arrayBuffer()), fetch('./data/measured.json').then((r) => r.json())]);
  data.measured = measured;
  theme = readTheme(); renderer.setClearColor(new THREE.Color(theme.paper), 1);
  cx = buildComplex('kcsa', data, bin, theme, { colorOf, textbook: (s) => kcsaArrays(s.book, colorOf(s, theme.night)), marks: kcsaMarks });
  cx.markScale = 1; for (const s of cx.subs) buildMarks(cx, s, cx.markScale);
  const books = data.subunits.filter((x) => x.book).map((x) => x.book);
  cx.patch = lipidPatch(cx, data.halfSlab, books); cx.group.add(cx.patch);
  // the side views' lipid row (probe-real's, built for atoms): a head that would poke through a drawn body is taken out, with its tails
  {
    const [heads, rims, tails] = cx.bilayer.children; const m = new THREE.Matrix4(); const p = new THREE.Vector3(); const zero = new THREE.Matrix4().makeScale(0, 0, 0);
    for (let k = 0; k < heads.count; k += 1) {
      heads.getMatrixAt(k, m); p.setFromMatrixPosition(m);
      if (!meetsBody(books, p.x, p.y, p.z, 0.37 * 1.1)) continue;
      heads.setMatrixAt(k, zero); rims.setMatrixAt(k, zero); const site = Math.floor(k / 2); const j = k % 2; tails.setMatrixAt(site * 4 + j * 2, zero); tails.setMatrixAt(site * 4 + j * 2 + 1, zero);
    }
    for (const me of [heads, rims, tails]) me.instanceMatrix.needsUpdate = true;
    // the membrane tag points at a real head: the drawn upper head nearest the complex on its left
    let best = null; for (let k = 0; k < heads.count; k += 1) { heads.getMatrixAt(k, m); const sc = new THREE.Vector3().setFromMatrixScale(m); p.setFromMatrixPosition(m); if (sc.x < 0.5 || p.y < 0 || p.x > data.extent.exact.lo[0]) continue; if (!best || p.x > best.x) best = p.clone(); }
    cx.memAnchor = best;
  }
  // the 2D proof's pale core band stands behind the drawing: here only its back half (z <= 0), so it never tints a body's front face
  // the 2D proof's pale core band: a sheet in the plane of the cut (z = 0), the assumed slab's full thickness, as long as the lipid row; drawn
  // first as an opaque backdrop that writes no depth, so every body, lipid and atom stands in front of it and it never tints a face
  cx.slabBand = { scale: [cx.slabBand.scale[0], cx.slabBand.scale[1], 0.02], pos: [cx.slabBand.pos[0], 0, data.centre[2]] };
  // the inner ion's other position (the file's K A403): one flat dashed circle of the ionic radius, empty inside, turned to face the viewer
  // every frame; ordinary depth, so a body in front hides it
  const alt = data.marks.ions.find((q) => q.role === 'alt');
  if (alt) {
    altRing = new THREE.Group(); altRing.userData.p = new THREE.Vector3(...alt.p); const mat = new THREE.MeshBasicMaterial({ color: MARK.alt });
    const N = 12; for (let k = 0; k < N; k += 1) { const arc = new THREE.Mesh(new THREE.TorusGeometry(0.138, 0.014, 6, 10, ((2 * Math.PI) / N) * 0.55), mat); arc.rotation.z = (2 * Math.PI * k) / N; altRing.add(arc); }
    altRing.renderOrder = 6; root.add(altRing);
  }
  cx.night = theme.night; root.add(cx.group); applyTransforms(cx); keepMarks();
  gizmo = createGizmo(root, [theme.a, theme.b, theme.d]);
  renderer.localClippingEnabled = true;
  Object.assign(A, { S, cx, tween, request, setReal, refreshVisibility, refreshGhost, refreshHi, select, setLayout, setExplodeOn, returnToSetup, goView, goDir, VIEWS, orbitBy, zoomBy, moveSub, rotateSub, camRight, camUp, camFwd, refreshBase, updateSection, applyTheme, buildMarks: (...a) => { buildMarks(...a); keepMarks(); }, allSubs, notes: refreshNotes, setLight: (on) => { renderer.setPixelRatio(on ? 1 : DPR); resize(); } });
  setReal(allSubs(), q.has('r') ? Number(q.get('r')) : 0);
  buildPanel(A);
  applyTheme(); refreshBase(); resize(); refreshVisibility();
  const v = ['whole', 'top', 'cut', 'filter'].includes(q.get('view')) ? q.get('view') : 'whole';
  S.instant = true; goView(v, 0); S.instant = false;
  refreshNotes(); request();
  if (E.on) startEmbed({ probe: 'kcsa', E, S, views: ['whole', 'top', 'cut', 'filter'].map((v) => [v, T(`view.${v}`)]), view: () => S.view, setView: (vv, dur) => goView(vv, dur),
    real: () => cx.subs.reduce((a, s) => a + s.real.value, 0) / cx.subs.length, setReal: (x) => setReal(allSubs(), x), setTheme: (mode) => window.__mu3d.setTheme(mode) });
}
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { if (S.themeMode === 'auto') applyTheme(); });

// ---- the test API (shoot.mjs) -------------------------------------------------------------------------------------------------------------------
window.__mu3d = {
  A, S,
  instant(v = true) { S.instant = v; },
  sub: (chain) => cx.subByChain.get(chain),
  view(v) { goView(v, 0); },
  /** Test only: where the camera stands and looks (touch-orbit check). */
  cameraState() { return { p: camera.position.toArray(), t: controls.target.toArray() }; },
  camera(pos, target) { camera.position.set(...pos); controls.target.set(...target); camera.lookAt(controls.target); request(); },
  setTheme(mode) { document.documentElement.dataset.theme = mode; S.themeMode = mode; applyTheme(); },
  /** Test only: the faded subunits fully hidden (0) or faded (0.12). */
  ghostLevel(v) { ghostLevel = v; refreshGhost(); },
  /** Test only: the textbook's ink outlines (inverted hulls) on or off, to see what draws what. */
  /** Test only: the textbook's lines (squiggles, filter stroke) on or off. */
  linesOn(v) { for (const s of cx.subs) for (const m of s.bodyMeshes) if (m.userData.tone === 'helix') m.material.visible = v; request(); },
  inkOn(v) { for (const s of cx.subs) for (const m of s.bodyMeshes) if (m.userData.hull) m.material.visible = v; request(); },
  /** Frame time: n frames, the camera turning degPerFrame about the axis each, each frame finished (readPixels) before the clock stops. */
  bench(n = 60, degPerFrame = 3) {
    const gl = renderer.getContext(); const px = new Uint8Array(4); const times = []; controls.enableDamping = false;
    for (let i = 0; i < n; i += 1) { orbitBy((degPerFrame * Math.PI) / 180, 0); camera.updateMatrixWorld(); camera.matrixWorldInverse.copy(camera.matrixWorld).invert(); updateSection(); if (cx.texDirty) syncTexture(cx, theme.night); const t0 = performance.now(); renderer.render(scene, camera); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); times.push(performance.now() - t0); }
    controls.enableDamping = !reduced; const s = [...times].sort((a, b) => a - b); const mean = times.reduce((a, b) => a + b, 0) / n; const dbg = gl.getExtension('WEBGL_debug_renderer_info');
    return { frames: n, meanMs: +mean.toFixed(2), p50Ms: +s[Math.floor(n / 2)].toFixed(2), p95Ms: +s[Math.floor(n * 0.95)].toFixed(2), maxMs: +s[n - 1].toFixed(2), dpr: DPR, canvas: `${renderer.domElement.width}x${renderer.domElement.height}`, renderer: dbg ? gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER) };
  },
  /** Test only: an orthographic view along `dir` over the window [x0, x1] x [y0, y1] nm of the picture plane (side: along +z, up y); null ends it. */
  ortho(dir, box) {
    if (!dir) { overlayCam = null; request(); return; }
    const d = new THREE.Vector3(...dir).normalize(); const [x0, x1, y0, y1] = box;
    const oc = new THREE.OrthographicCamera(x0, x1, y1, y0, 0.1, 200); oc.position.copy(d.multiplyScalar(60)); oc.up.set(0, Math.abs(dir[1]) > 0.9 ? 0 : 1, Math.abs(dir[1]) > 0.9 ? -1 : 0); oc.lookAt(0, 0, 0); oc.updateProjectionMatrix(); oc.updateMatrixWorld();
    overlayCam = oc; request(); return true;
  },
  flush() { return new Promise((r) => { const w = () => (needs || tweens.length ? requestAnimationFrame(w) : r(true)); requestAnimationFrame(w); }); },
};
boot().catch((e) => { document.body.dataset.error = String(e); throw e; });

// Rhodium substrate complex 3D probe: scene, camera, state, layouts (exact / pulled apart / exploded), section sweep, picking,
// standard views (whole cation, the coordination close-up, the bound face of the C=C seen from Rh), render on demand. The real
// layer, the materials and the dither blend are probe-real's (3d/model.js, gl.js) with the soluble-complex options and this
// subject's van der Waals radii; the textbook diagram is textbook.js, the element letters are sprites (letters.js).
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { buildComplex, applyTransforms, syncTexture, pickComplex, centreOf } from '../probe-real/3d/model.js';
import { shared, makeProgressive, progressiveStep } from '../probe-real/3d/gl.js';
import { createGizmo, scaleBar } from '../probe-real/3d/extras.js';
import { rhArrays } from './textbook.js';
import { createLetters } from './letters.js';
import { createLabels } from './labels.js';
import { buildPanel } from './panel.js';
import { probeWords } from './words.js';
import { embedOf, prepareEmbed, startEmbed } from '../probe-embed/embed.js';

const FOV = 32; const MOVE_MS = 600;
const q = new URLSearchParams(location.search);
const E = embedOf(q); prepareEmbed(E); // ?embed=1: the lesson room's 3D panel (probe-embed/embed.js); otherwise nothing changes
const T = probeWords(E.lang);
/** In a narrow embed frame (a phone's lesson room) the close-ups step back, so their tags fit beside the structure; 1 elsewhere. */
const narrowK = () => (E.on && camera.aspect < 1 ? Math.min(1.6, 1 / camera.aspect) : 1);
/** A number with the page's decimal mark (a comma in Russian). */
const dec = (v, k) => { const t = k === undefined ? String(v) : v.toFixed(k); return E.lang === 'ru' ? t.replace('.', ',') : t; };
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = (id) => document.getElementById(id);

function readTheme() {
  const cs = getComputedStyle(document.documentElement); const g = (k) => cs.getPropertyValue(k).trim();
  const attr = document.documentElement.dataset.theme;
  const night = attr === 'night' || (attr !== 'day' && matchMedia('(prefers-color-scheme: dark)').matches);
  return { night, paper: g('--mu-paper'), paperLit: g('--mu-paper-lit'), ink: g('--mu-ink'), ink3: g('--mu-ink-3'), a: g('--mu-a'), b: g('--mu-b'), d: g('--mu-d'), accent: g('--mu-accent'), font: g('--mu-font-ui') };
}
let theme = readTheme();
const lift = (hex, night) => (night ? `#${new THREE.Color(hex).lerp(new THREE.Color('#ffffff'), 0.22).getHexString()}` : hex);
const colorOf = (s, night) => lift(s.fill, night);
const inkOf = (hex) => new THREE.Color(hex).lerp(new THREE.Color('#1d1a26'), 0.5);

// ---- renderer, camera, controls (weak GPU: render on demand, DPR at most 1.5, no post pass, no shadow maps) -------------------
const view = $('view'); const canvas = $('gl');
const AA = q.get('aa') !== '0';
const renderer = new THREE.WebGLRenderer({ canvas, antialias: AA, alpha: false, powerPreference: 'high-performance' });
const DPR = Math.min(1.5, Number(q.get('dpr')) || Math.min(window.devicePixelRatio || 1, 1.5));
renderer.setPixelRatio(DPR);
const scene = new THREE.Scene(); const root = new THREE.Group(); scene.add(root);
const camera = new THREE.PerspectiveCamera(FOV, 1, 0.01, 100); camera.position.set(0, 1, 4);
const controls = new OrbitControls(camera, canvas);
Object.assign(controls, { enableDamping: !reduced, dampingFactor: 0.12, screenSpacePanning: true, minDistance: 0.25, maxDistance: 20, zoomToCursor: true, rotateSpeed: 0.8 });
const raycaster = new THREE.Raycaster(); const ndc = new THREE.Vector2();

// ---- state --------------------------------------------------------------------------------------------------------------------
const S = {
  pt: 0, layout: 'exact', explodeOn: false, ex: 0, exTarget: 0.65, tool: 'move', sel: null, hover: null, hoverAtom: null, isolate: false,
  section: { on: false, axis: 'y', pos: 0.5, flip: false, auto: false }, instant: false,
  view: 'whole',
  show: { ions: false, letters: true, hydrogens: true, labels: true, scale: true, readout: true },
  themeMode: document.documentElement.dataset.theme ?? 'auto',
};
let cx = null; const tweens = []; let needs = false; let letters = null;
const prog = makeProgressive();
const PART = (v) => v > 0.004 && v < 0.996;
const blendActive = () => cx.subs.some((s) => PART(s.real.value) || (s.ghost.value > 0.02 && PART(s.ghost.value)));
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
const isIon = (s) => s.meta.group === 'anion' || s.meta.group === 'solvent';

// ---- layout ---------------------------------------------------------------------------------------------------------------------
function extentNow() {
  const e = S.show.ions ? cx.data.extentAll : cx.data.extent; const lo = []; const hi = [];
  for (let k = 0; k < 3; k += 1) { lo.push(e.exact.lo[k] + (e.pulled.lo[k] - e.exact.lo[k]) * S.pt + (e.exploded.lo[k] - e.exact.lo[k]) * S.ex); hi.push(e.exact.hi[k] + (e.pulled.hi[k] - e.exact.hi[k]) * S.pt + (e.exploded.hi[k] - e.exact.hi[k]) * S.ex); }
  return { lo, hi };
}
function refreshBase() { for (const s of cx.subs) s.base.set(...s.meta.pulled).multiplyScalar(S.pt).addScaledVector(new THREE.Vector3(...s.meta.explode), S.ex); applyTransforms(cx); request(); }

// ---- realism, ghost, highlight ----------------------------------------------------------------------------------------------------
function refreshVisibility() {
  for (const s of cx.subs) for (const m of s.bodyMeshes) m.visible = s.real.value < 0.999 && (!m.userData.mode || m.userData.mode === 'textbook');
  cx.atomMat.uniforms.uHetOn.value = S.show.hydrogens ? 1 : 0; for (const m of cx.skins) m.visible = false;
  cx.texDirty = true; request();
}
/** Parts at full strength: all but the ions (shown only on request); the face view fades DIPAMP and Rh; isolate fades the rest. */
function ghostOf(s) {
  if (isIon(s) && !S.show.ions) return 0;
  if (S.view === 'face' && s.meta.group !== 'substrate') return 0.14;
  if (S.isolate && S.sel && s !== S.sel) return 0.14;
  return 1;
}
function refreshGhost() { for (const s of cx.subs) s.ghost.value = ghostOf(s); refreshVisibility(); }
function refreshHi() { for (const s of cx.subs) { s.hi.value = s === S.sel ? 1 : s === S.hover ? 0.55 : 0; s.ink.value.set(s === S.sel ? theme.accent : inkOf(s.color)); } cx.texDirty = true; request(); }
function setReal(subs, v) { for (const s of subs) s.real.value = v; refreshVisibility(); A.syncSliders?.(); }
const allSubs = () => cx.subs;

function recolour() {
  for (const s of cx.subs) {
    s.color = colorOf(s.meta, theme.night); const arr = rhArrays(s.meta.book, s.color);
    for (const m of s.bodyMeshes) {
      if (m.userData.hull) continue;
      const src = m.userData.tone === 'helix' ? arr.lines : arr.body;
      if (m.geometry.attributes.color.array.length === src.c.length) { m.geometry.attributes.color.array.set(src.c); m.geometry.attributes.color.needsUpdate = true; }
    }
  }
}
function applyTheme() {
  theme = readTheme();
  shared.uInk.value.set(theme.night ? '#0b0910' : theme.ink); shared.uCap.value.set(theme.a); shared.uHiColor.value.set(theme.accent); shared.uNight.value = theme.night ? 1 : 0;
  renderer.setClearColor(new THREE.Color(theme.paper), 1);
  if (cx && cx.night !== theme.night) { cx.night = theme.night; recolour(); letters?.retheme(theme); }
  if (cx) cx.texDirty = true; refreshHi(); request();
}

// ---- section --------------------------------------------------------------------------------------------------------------------
const AXIS = { x: new THREE.Vector3(1, 0, 0), y: new THREE.Vector3(0, 1, 0), z: new THREE.Vector3(0, 0, 1) };
function updateSection() {
  const sec = S.section; shared.uSection.value = sec.on ? 1 : 0;
  for (const s of cx.subs) for (const m of s.bodyMeshes) if (!m.userData.hull) m.material.side = sec.on ? THREE.DoubleSide : THREE.FrontSide;
  if (!sec.on) return;
  const e = extentNow(); const k = { x: 0, y: 1, z: 2 }[sec.axis]; const pos = e.lo[k] + sec.pos * (e.hi[k] - e.lo[k]);
  const n = AXIS[sec.axis].clone().multiplyScalar(sec.flip ? -1 : 1); const w = sec.flip ? -pos : pos;
  shared.uPlane.value.set(n.x, n.y, n.z, w);
  const pl = new THREE.Plane(n, -w).applyMatrix4(camera.matrixWorldInverse); shared.uPlaneView.value.set(pl.normal.x, pl.normal.y, pl.normal.z, pl.constant);
  const nm = $('sec-pos'); if (nm) nm.textContent = `${sec.axis === 'y' ? 'across the square plane, y' : sec.axis} = ${pos.toFixed(2)} nm`;
}
const cutAway = (p) => S.section.on && p.dot(new THREE.Vector3(shared.uPlane.value.x, shared.uPlane.value.y, shared.uPlane.value.z)) - shared.uPlane.value.w > 0;

// ---- camera and standard views ------------------------------------------------------------------------------------------------------
function fitFor(dir) {
  const e = extentNow(); const c = new THREE.Vector3((e.lo[0] + e.hi[0]) / 2, (e.lo[1] + e.hi[1]) / 2, (e.lo[2] + e.hi[2]) / 2);
  const r = Math.hypot(e.hi[0] - e.lo[0], e.hi[1] - e.lo[1], e.hi[2] - e.lo[2]) / 2;
  const t = Math.tan((FOV * Math.PI) / 360); const d = (r * 0.7) / Math.min(t, t * camera.aspect) + 0.2;
  void dir; return { target: c, dist: d };
}
function camTo(p1, target, dur = 550, up = new THREE.Vector3(0, 1, 0)) {
  const p0 = camera.position.clone(); const t0 = controls.target.clone(); const u0 = camera.up.clone();
  tween('cam', dur, (u) => { const e = ease(u); camera.position.lerpVectors(p0, p1, e); controls.target.lerpVectors(t0, target, e); camera.up.lerpVectors(u0, up, e).normalize(); camera.lookAt(controls.target); });
}
const VIEWS = { home: new THREE.Vector3(-0.25, 1, 0.3), top: new THREE.Vector3(0.001, 1, 0.012), side: new THREE.Vector3(0, 0, 1), end: new THREE.Vector3(-1, 0.05, 0) };
function goView(dir, dur = 550) {
  dir = dir.clone().normalize(); const f = fitFor(dir); const up = Math.abs(dir.y) > 0.6 ? new THREE.Vector3(-1, 0, 0) : new THREE.Vector3(0, 1, 0);
  // a narrow embed frame: the part names stand on the left, so the cation steps back and moves right to leave them room
  if (narrowK() > 1) f.dist *= 1.25;
  if (narrowK() > 1) f.target.addScaledVector(new THREE.Vector3().crossVectors(dir.clone().negate(), up).normalize(), -0.17 * 2 * f.dist * Math.tan((FOV * Math.PI) / 360) * camera.aspect);
  camTo(f.target.clone().addScaledVector(dir, f.dist), f.target, dur, up);
}
const P = (label) => { const s = cx.subs.find((x) => x.meta.book.atoms.some((a) => a.label === label)); const a = s.meta.book.atoms.find((x) => x.label === label); return new THREE.Vector3(...a.p).applyMatrix4(s.M); };
/** The coordination close-up: looking down on the square plane from +y, a little tilted, framing Rh and its four bonds. */
function coordFrame() {
  const L = cx.data.facts.labels; const pts = [P('Rh1'), ...L.P.map(P), P(L.O), ...L.CC.map(P)];
  const c = pts.reduce((s, p) => s.add(p), new THREE.Vector3()).multiplyScalar(1 / pts.length);
  return { c, dir: new THREE.Vector3(0, 1, 0.12).normalize(), dist: 3.2, up: new THREE.Vector3(-1, 0, 0) };
}
/** The face view: from the Rh side, along the line from the C=C midpoint through Rh, looking at the C=C. */
function faceFrame() {
  const L = cx.data.facts.labels; const m = P(L.CC[0]).add(P(L.CC[1])).multiplyScalar(0.5); const rh = P('Rh1');
  const dir = rh.clone().sub(m).normalize(); const cc = P(L.CC[1]).sub(P(L.CC[0])).normalize();
  const up = new THREE.Vector3().crossVectors(dir, cc).normalize(); // the C=C runs across the screen
  return { c: m, dir, dist: 2.6, up };
}
function goSpecial(kind, dur = 650) {
  S.view = kind; refreshGhost(); A.onView?.(); refreshNotes();
  const f = kind === 'coord' ? coordFrame() : faceFrame(); const dist = f.dist * narrowK(); const c = f.c.clone();
  // a narrow embed frame: the face's tags stand in one column on the left, so the carbons move right to leave them room
  if (narrowK() > 1 && kind === 'face') c.addScaledVector(new THREE.Vector3().crossVectors(f.dir.clone().negate(), f.up).normalize(), -0.27 * 2 * dist * Math.tan((FOV * Math.PI) / 360) * camera.aspect);
  camTo(c.clone().addScaledVector(f.dir, dist), c, dur, f.up);
}
function goWhole(dir = VIEWS.home, dur = 550) { S.view = 'whole'; refreshGhost(); A.onView?.(); refreshNotes(); goView(dir, dur); }
function orbitBy(dAz, dEl) { const off = camera.position.clone().sub(controls.target); const sp = new THREE.Spherical().setFromVector3(off); sp.theta += dAz; sp.phi = Math.min(Math.PI - 0.02, Math.max(0.02, sp.phi + dEl)); off.setFromSpherical(sp); camera.position.copy(controls.target).add(off); camera.lookAt(controls.target); request(); }
function zoomBy(f) { const off = camera.position.clone().sub(controls.target); const d = Math.min(controls.maxDistance, Math.max(controls.minDistance, off.length() * f)); camera.position.copy(controls.target).add(off.setLength(d)); request(); }
function panBy(dx, dy) { const d = camera.position.distanceTo(controls.target) * 0.06; const r = new THREE.Vector3().setFromMatrixColumn(camera.matrix, 0); const u = new THREE.Vector3().setFromMatrixColumn(camera.matrix, 1); const v = r.multiplyScalar(dx * d).add(u.multiplyScalar(dy * d)); camera.position.add(v); controls.target.add(v); request(); }

// ---- selection, moves, layouts -----------------------------------------------------------------------------------------------------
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

// ---- picking, pointer, keyboard --------------------------------------------------------------------------------------------------------
/** The part and the atom under the pointer (the atom is the file's: its index in the data's atom order). */
function pickAt(x, y) {
  const r = canvas.getBoundingClientRect(); ndc.set(((x - r.left) / r.width) * 2 - 1, -((y - r.top) / r.height) * 2 + 1); raycaster.setFromCamera(ndc, camera);
  const hit = pickComplex(cx, raycaster.ray.origin.clone().sub(cx.group.position), raycaster.ray.direction);
  if (!hit) return null;
  for (let k = hit.sub.start; k < hit.sub.end; k += 1) if (cx.pos[k * 3] === hit.local.x && cx.pos[k * 3 + 1] === hit.local.y && cx.pos[k * 3 + 2] === hit.local.z) return { ...hit, atom: k };
  return hit;
}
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
  if (ev.buttons === 0 && now - lastHover > 60) {
    lastHover = now; const hit = pickAt(ev.clientX, ev.clientY); const sub = hit?.sub ?? null; const atom = hit?.atom ?? null;
    if (sub !== S.hover || atom !== S.hoverAtom) { S.hover = sub; S.hoverAtom = atom; refreshHi(); A.onHover?.(); }
  }
});
const endPointer = (ev) => {
  if (drag) { drag = null; controls.enabled = true; try { view.releasePointerCapture(ev.pointerId); } catch { /* not captured */ } request(); return; }
  if (down && Math.hypot(ev.clientX - down.x, ev.clientY - down.y) < 5) { const sub = down.hit?.sub ?? null; select(sub === S.sel ? null : sub); }
  down = null;
};
view.addEventListener('pointerup', endPointer); view.addEventListener('pointercancel', endPointer);
view.addEventListener('pointerleave', () => { if (S.hover) { S.hover = null; S.hoverAtom = null; refreshHi(); A.onHover?.(); } });
controls.addEventListener('change', request);
canvas.addEventListener('keydown', (ev) => {
  const k = ev.key; const step = ev.shiftKey ? 0.03 : 0.09; let used = true;
  if (ev.altKey && S.sel && S.explodeOn) {
    const mv = { ArrowLeft: [-1, 0, 0], ArrowRight: [1, 0, 0], ArrowUp: [0, 1, 0], ArrowDown: [0, -1, 0], PageUp: [0, 0, 1], PageDown: [0, 0, -1] }[k];
    if (mv) { if (ev.shiftKey) { if (mv[0]) rotateSub(S.sel, camUp(), mv[0] * 0.12); if (mv[1]) rotateSub(S.sel, camRight(), -mv[1] * 0.12); if (mv[2]) rotateSub(S.sel, camFwd(), mv[2] * 0.12); } else moveSub(S.sel, camRight().multiplyScalar(mv[0] * 0.05).add(camUp().multiplyScalar(mv[1] * 0.05)).addScaledVector(camFwd(), -mv[2] * 0.05)); } else used = false;
  } else if (k === 'ArrowLeft') (ev.shiftKey ? panBy(-1, 0) : orbitBy(-step * 2, 0)); else if (k === 'ArrowRight') (ev.shiftKey ? panBy(1, 0) : orbitBy(step * 2, 0));
  else if (k === 'ArrowUp') (ev.shiftKey ? panBy(0, 1) : orbitBy(0, -step * 2)); else if (k === 'ArrowDown') (ev.shiftKey ? panBy(0, -1) : orbitBy(0, step * 2));
  else if (k === '+' || k === '=') zoomBy(0.88); else if (k === '-') zoomBy(1.14); else if (k === 'Home') goWhole(); else if (k === 'Escape') select(null);
  else if (k === 'r' || k === 'R') { S.tool = S.tool === 'move' ? 'rotate' : 'move'; A.onSelect?.(); }
  else if (k === '.' || k === ',') { const vis = cx.subs.filter((s) => s.ghost.value > 0.5); const i = vis.indexOf(S.sel); select(vis[(i + (k === '.' ? 1 : -1) + vis.length) % vis.length]); } else used = false;
  if (used) ev.preventDefault();
});

// ---- notes, banner, readout ----------------------------------------------------------------------------------------------------------------
const fmtA = (v) => `${dec(v, 3)} Å`;
function refreshNotes() {
  const d = cx.data; const f = d.facts; const L = [];
  L.push(T('note.diagram'));
  L.push(T('note.real', { entry: d.entry, radii: d.radiiSource, rh: dec(d.radiiNm[5]), p: dec(d.radiiNm[4]), c: dec(d.radiiNm[0]), n: dec(d.radiiNm[1]), o: dec(d.radiiNm[2]), h: dec(d.radiiNm[3]) }));
  if (S.show.letters) L.push(T('note.letters'));
  L.push(T('note.colour'));
  if (S.show.ions) L.push(`BF₄⁻ and 2-propanol: the symmetry copy closest to the cation is shown (BF₄⁻: operator ${d.subunits[3].packing.op}, cell shift [${d.subunits[3].packing.translation}]; 2-propanol: ${d.subunits[4].packing.op}, cell shift [${d.subunits[4].packing.translation}]). They are packing neighbours in the crystal, not bound to rhodium.`);
  if (S.view === 'coord') L.push(T('note.coord', { twist: dec(f.planeTwist, 1), p2: dec(Math.abs(f.planeDeviationNm.P2), 3), cc: dec(Math.abs(f.planeDeviationNm.CCmid), 3) }));
  if (S.view === 'face') L.push(T('note.face'));
  if (S.pt > 0.01) L.push(`Pulled apart is a textbook layout: DIPAMP moved ${d.pulledRule.pushNm} nm along +x, MAC along −x (the ions further out) until no two parts come within ${d.pulledRule.gapNm} nm. The dashed bonds stay on Rh. It is not the arrangement in the crystal.`);
  if (S.ex > 0.01) L.push('Exploded: parts move radially from rhodium. Distances are for viewing, not measured.');
  if (S.section.on) L.push('Section: a clipping plane. Atoms are cut through their spheres; the cut face is hatched.');
  $('notes-list').replaceChildren(...L.map((t) => { const li = document.createElement('li'); li.textContent = t; return li; }));
  const parts = []; if (S.pt > 0.5) parts.push('Pulled apart: schematic layout, not the real arrangement'); if (S.ex > 0.05) parts.push('Exploded: distances are not measured');
  $('banner').textContent = parts.join(' · '); $('banner').classList.toggle('on', parts.length > 0);
  const ro = $('readout'); const f2 = d.facts; const showRo = S.show.readout && S.view === 'coord';
  ro.classList.toggle('on', showRo);
  if (showRo) {
    const rows = [['Rh–P1', fmtA(f2.rhP1)], ['Rh–P2', fmtA(f2.rhP2)], ['Rh–C1', fmtA(f2.rhC1)], ['Rh–C2', fmtA(f2.rhC2)], [T('ro.mid'), fmtA(f2.rhCCmid)], ['Rh–O3', fmtA(f2.rhO)],
      [T('ro.bite'), `${dec(f2.bite, 2)}°`], [T('ro.twist'), `${dec(f2.planeTwist, 1)}°`]];
    const h = document.createElement('div'); h.className = 'rh-ro-h'; h.textContent = T('ro.head');
    ro.replaceChildren(h, ...rows.map(([k, v]) => { const r = document.createElement('div'); r.className = 'rh-ro-row'; const a = document.createElement('span'); a.textContent = k; const b = document.createElement('span'); b.textContent = v; r.append(a, b); return r; }));
  }
}

// ---- frame --------------------------------------------------------------------------------------------------------------------------
const labels = createLabels($('labels'), (s, selected) => { const label = T(`part.${s.meta.chain}`) === `part.${s.meta.chain}` ? s.meta.label : T(`part.${s.meta.chain}`); return selected ? T('part.selected', { label }) : label; });
let autoT0 = 0;
function resize() { const w = view.clientWidth; const h = view.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); request(); }
new ResizeObserver(resize).observe(view);
/** Tags of the current view: [{ key, text, world, note? }], and in the face view the CIP order around each bound carbon. */
function viewTags() {
  const f = cx.data.facts; const L = f.labels; const g = (p) => p.clone().add(cx.group.position);
  if (S.view === 'coord') {
    const m = P(L.CC[0]).add(P(L.CC[1])).multiplyScalar(0.5);
    return { tags: [{ key: 'rh', text: T('tag.rh'), world: g(P('Rh1')), disc: 22 }, { key: 'p1', text: T('tag.p1'), world: g(P(L.P[0])), disc: 16 }, { key: 'p2', text: T('tag.p2'), world: g(P(L.P[1])), disc: 16 },
      { key: 'cc', text: T('tag.cc'), world: g(m) }, { key: 'o', text: T('tag.o'), world: g(P(L.O)), disc: 14 }], cip: [] };
  }
  if (S.view === 'face') {
    const cip = f.faces.filter((fc) => fc.atom === f.alpha).map((fc) => ({ centre: g(P(fc.atom)), subs: fc.priorities.map((l) => g(P(l))), face: fc.faceTowardRh, atom: fc.atom }));
    const name = (fc) => T('tag.face', { atom: fc.atom, pos: fc.atom === f.alpha ? 'α' : 'β', face: fc.faceTowardRh });
    return { tags: [...f.faces.map((fc) => ({ key: `face-${fc.atom}`, text: name(fc), world: g(P(fc.atom)) })), { key: 'note', text: T('tag.faceNote'), world: g(P(L.CC[0]).add(P(L.CC[1])).multiplyScalar(0.5)), note: true }], cip };
  }
  return { tags: [], cip: [] };
}
function frame(now) {
  needs = false; if (!cx) return;
  for (const t of [...tweens]) { const u = Math.min(1, (now - t.t0) / t.dur); t.fn(u); if (u >= 1) { tweens.splice(tweens.indexOf(t), 1); t.done?.(); } }
  if (S.section.on && S.section.auto) { if (!autoT0) autoT0 = now; const ph = ((now - autoT0) / 9000) % 2; S.section.pos = ph < 1 ? ph : 2 - ph; A.onSection?.(); } else autoT0 = 0;
  const moving = controls.update();
  const dist = camera.position.distanceTo(controls.target); const near = Math.min(0.2, Math.max(0.01, dist * 0.02));
  if (Math.abs(camera.near - near) > 1e-5) { camera.near = near; camera.far = dist + 40; camera.updateProjectionMatrix(); }
  camera.updateMatrixWorld(); camera.matrixWorldInverse.copy(camera.matrixWorld).invert();
  shared.uPxK.value = (2 * Math.tan((FOV * Math.PI) / 360)) / renderer.domElement.height;
  updateSection();
  if (cx.texDirty) syncTexture(cx, theme.night);
  letters.update({ camera, enabled: S.show.letters && !overlayCam, cutAway });
  if (S.sel && S.explodeOn) { gizmo.group.visible = true; gizmo.update(centreOf(S.sel), dist * 0.11); } else gizmo.group.visible = false;
  const still = !tweens.length && !moving && !(S.section.on && S.section.auto);
  if (overlayCam) { prog.k = 0; renderer.render(scene, overlayCam); } else if (still && renderer.capabilities.isWebGL2 && blendActive()) { if (progressiveStep(prog, renderer, scene, camera, AA ? 4 : 0)) requestNext(); } else { prog.k = 0; renderer.render(scene, camera); }
  const vt = viewTags();
  labels.update({ camera, w: view.clientWidth, h: view.clientHeight, cx, S, enabled: S.show.labels && !overlayCam, night: theme.night, tags: vt.tags, cip: vt.cip, extent: extentNow() });
  $('scale').hidden = !S.show.scale; if (S.show.scale) scaleBar($('scale-bar'), $('scale-label'), camera, dist, view.clientHeight);
  if (tweens.length || moving || (S.section.on && S.section.auto)) request();
  window.__ready = true;
}

// ---- boot ---------------------------------------------------------------------------------------------------------------------------
async function boot() {
  const [data, bin] = await Promise.all([fetch('./data/rh.json').then((r) => r.json()), fetch('./data/rh.bin').then((r) => r.arrayBuffer())]);
  theme = readTheme(); renderer.setClearColor(new THREE.Color(theme.paper), 1);
  cx = buildComplex('rh', data, bin, theme, { membrane: false, colorOf, radii: data.radiiNm, textbook: (s) => rhArrays(s.book, colorOf(s, theme.night)), marks: () => [] });
  cx.night = theme.night; root.add(cx.group); applyTransforms(cx);
  const L = data.facts.labels; letters = createLetters(cx, theme, new Set(['Rh1', ...L.P, L.O])); root.add(letters.group);
  gizmo = createGizmo(root, [theme.a, theme.b, theme.d]);
  renderer.localClippingEnabled = true;
  Object.assign(A, { S, cx, tween, request, setReal, refreshVisibility, refreshGhost, refreshHi, select, setLayout, setExplodeOn, returnToSetup, goView, goWhole, goSpecial, VIEWS, orbitBy, zoomBy, moveSub, rotateSub, camRight, camUp, camFwd, refreshBase, updateSection, applyTheme, allSubs, notes: refreshNotes, setLight: (on) => { renderer.setPixelRatio(on ? 1 : DPR); resize(); } });
  setReal(allSubs(), q.has('r') ? Number(q.get('r')) : 0);
  buildPanel(A);
  applyTheme(); refreshBase(); resize(); refreshGhost();
  const v = q.get('view'); if (v === 'coord' || v === 'face') goSpecial(v, 0); else { const f = fitFor(VIEWS.home); camera.up.set(-1, 0, 0); controls.target.copy(f.target); camera.position.copy(f.target).addScaledVector(VIEWS.home.clone().normalize(), f.dist); camera.lookAt(controls.target); }
  refreshNotes(); request();
  if (E.on) embed();
}
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { if (S.themeMode === 'auto') applyTheme(); });

// ---- embed mode: the compact bar and the room's view messages (probe-embed/embed.js) ----------------------------------------------
function embed() {
  const setView = (v, dur) => { if (v === 'coord' || v === 'face') goSpecial(v, dur); else goWhole(VIEWS.home, dur); };
  startEmbed({ probe: 'rh', E, S, views: ['whole', 'coord', 'face'].map((v) => [v, T(`view.${v}`)]), view: () => S.view, setView,
    real: () => cx.subs.reduce((a, s) => a + s.real.value, 0) / cx.subs.length, setReal: (v) => setReal(allSubs(), v), setTheme: (mode) => window.__mu3d.setTheme(mode) });
}

// ---- the test API (shoot.mjs) -------------------------------------------------------------------------------------------------------
window.__mu3d = {
  A, S,
  instant(v = true) { S.instant = v; },
  sub: (chain) => cx.subByChain.get(chain),
  home(dir = 'home') { S.view = 'whole'; refreshGhost(); refreshNotes(); A.onView?.(); const d = VIEWS[dir]; const f = fitFor(d); controls.target.copy(f.target); camera.up.set(...(Math.abs(d.y) > 0.6 ? [-1, 0, 0] : [0, 1, 0])); camera.position.copy(f.target).addScaledVector(d.clone().normalize(), f.dist); camera.lookAt(controls.target); request(); },
  special(kind) { goSpecial(kind, 0); },
  setTheme(mode) { document.documentElement.dataset.theme = mode; S.themeMode = mode; applyTheme(); },
  /** Test only: an orthographic view along `dir` covering the cation, for the overlay check; null ends it. */
  ortho(dir) {
    if (!dir) { overlayCam = null; request(); return; }
    const d = new THREE.Vector3(...dir).normalize(); const R = 1.25; const a = view.clientWidth / view.clientHeight;
    const oc = new THREE.OrthographicCamera(-R * a, R * a, R, -R, 0.1, 50); oc.position.copy(d.multiplyScalar(10)); oc.up.set(Math.abs(dir[1]) > 0.9 ? -1 : 0, Math.abs(dir[1]) > 0.9 ? 0 : 1, 0); oc.lookAt(0, 0, 0); oc.updateProjectionMatrix(); oc.updateMatrixWorld();
    overlayCam = oc; request(); return true;
  },
  flush() { return new Promise((r) => { const w = () => (needs || tweens.length ? requestAnimationFrame(w) : r(true)); requestAnimationFrame(w); }); },
};
boot().catch((e) => { document.body.dataset.error = String(e); throw e; });

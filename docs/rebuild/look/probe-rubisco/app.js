// Rubisco 3D probe: scene, camera, state, layouts (exact / pulled apart / exploded), section sweep, picking, standard views
// (whole complex, along the fourfold axis, side, one active site close up), render on demand. The real layer, the fold, the
// materials and the dither blend are probe-real's (3d/model.js, gl.js) with the soluble-complex options; the textbook recipe is
// textbook.js, the active-site marks marks.js.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { buildComplex, applyTransforms, syncTexture, buildMarks, pickComplex, centreOf } from '../probe-real/3d/model.js';
import { shared, makeProgressive, progressiveStep } from '../probe-real/3d/gl.js';
import { createGizmo, scaleBar } from '../probe-real/3d/extras.js';
import { rubiscoArrays } from './textbook.js';
import { rubiscoMarks } from './marks.js';
import { createLabels } from './labels.js';
import { buildPanel } from './panel.js';
import { probeWords } from './words.js';
import { embedOf, prepareEmbed, startEmbed } from '../probe-embed/embed.js';

const FOV = 32; const MOVE_MS = 600; const SITE_DIST = 10; // nm from the site's centre: the chain and its partner fill the frame
const q = new URLSearchParams(location.search);
const E = embedOf(q); prepareEmbed(E); // ?embed=1: the lesson room's 3D panel (probe-embed/embed.js); otherwise nothing changes
const T = probeWords(E.lang);
/** In a narrow embed frame (a phone's lesson room) the close-up steps back, so its tags fit beside the site; 1 elsewhere. */
const narrowK = () => (E.on && camera.aspect < 1 ? Math.min(1.6, 1 / camera.aspect) : 1);
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = (id) => document.getElementById(id);

function readTheme() {
  const cs = getComputedStyle(document.documentElement); const g = (k) => cs.getPropertyValue(k).trim();
  const attr = document.documentElement.dataset.theme;
  const night = attr === 'night' || (attr !== 'day' && matchMedia('(prefers-color-scheme: dark)').matches);
  return { night, paper: g('--mu-paper'), ink: g('--mu-ink'), ink3: g('--mu-ink-3'), a: g('--mu-a'), b: g('--mu-b'), d: g('--mu-d'), accent: g('--mu-accent') };
}
let theme = readTheme();
const lift = (hex, night) => (night ? `#${new THREE.Color(hex).lerp(new THREE.Color('#ffffff'), 0.1).getHexString()}` : hex);
const colorOf = (s, night) => lift(s.fill, night);
const inkOf = (hex) => new THREE.Color(hex).lerp(new THREE.Color('#1d1a26'), 0.5); // the outline: the part's own colour, darkened

// ---- renderer, camera, controls (weak GPU: render on demand, DPR at most 1.5, no post pass, no shadow maps) ------------------------------
const view = $('view'); const canvas = $('gl');
const AA = q.get('aa') !== '0';
const renderer = new THREE.WebGLRenderer({ canvas, antialias: AA, alpha: false, powerPreference: 'high-performance' });
const DPR = Math.min(1.5, Number(q.get('dpr')) || Math.min(window.devicePixelRatio || 1, 1.5));
renderer.setPixelRatio(DPR);
const scene = new THREE.Scene(); const root = new THREE.Group(); scene.add(root);
const camera = new THREE.PerspectiveCamera(FOV, 1, 0.05, 600); camera.position.set(0, 4, 40);
const controls = new OrbitControls(camera, canvas);
Object.assign(controls, { enableDamping: !reduced, dampingFactor: 0.12, screenSpacePanning: true, minDistance: 0.7, maxDistance: 120, zoomToCursor: true, rotateSpeed: 0.8 });
const raycaster = new THREE.Raycaster(); const ndc = new THREE.Vector2();

// ---- state ------------------------------------------------------------------------------------------------------------------------------
const S = {
  pt: 0, layout: 'exact', explodeOn: false, ex: 0, exTarget: 0.65, tool: 'move', sel: null, hover: null, isolate: false,
  section: { on: false, axis: 'y', pos: 0.5, flip: false, auto: false }, instant: false,
  diagram: q.get('diagram') === 'fold' ? 'fold' : 'textbook',
  view: 'whole', site: 'A', // the active site in close-up: the large chain that carries it
  show: { skin: false, loops: true, marks: true, xray: true, labels: true, scale: true, markTrue: false, hetero: true, allSites: false },
  themeMode: document.documentElement.dataset.theme ?? 'auto',
};
let cx = null; const tweens = []; let needs = false;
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

// ---- layout ----------------------------------------------------------------------------------------------------------------------------------
function extentNow() {
  const e = cx.data.extent; const lo = []; const hi = [];
  for (let k = 0; k < 3; k += 1) { lo.push(e.exact.lo[k] + (e.pulled.lo[k] - e.exact.lo[k]) * S.pt + (e.exploded.lo[k] - e.exact.lo[k]) * S.ex); hi.push(e.exact.hi[k] + (e.pulled.hi[k] - e.exact.hi[k]) * S.pt + (e.exploded.hi[k] - e.exact.hi[k]) * S.ex); }
  return { lo, hi };
}
function refreshBase() { for (const s of cx.subs) s.base.set(...s.meta.pulled).multiplyScalar(S.pt).addScaledVector(new THREE.Vector3(...s.meta.explode), S.ex); applyTransforms(cx); request(); }

// ---- realism, ghost, highlight -----------------------------------------------------------------------------------------------------------------
function refreshVisibility() {
  for (const s of cx.subs) {
    // the group stays on so the active-site marks stay at any realism (they never fade: see keepMarks); the bodies go at 1
    for (const m of s.markMeshes) m.visible = S.show.marks && (!m.userData.xray || S.show.xray) && (S.show.allSites || S.view !== 'site' || s.meta.chain === S.site);
    for (const m of s.bodyMeshes) { let on = s.real.value < 0.999 && (!m.userData.mode || m.userData.mode === S.diagram); if (m.userData.loop) on = on && S.show.loops; m.visible = on; }
  }
  for (const m of cx.skins) m.visible = S.show.skin;
  cx.atomMat.uniforms.uHetOn.value = S.show.hetero ? 1 : 0; cx.texDirty = true; request();
}
/** The parts kept at full strength: the selected one when isolating; in the active-site view the chain and its dimer partner. */
function keptSet() {
  if (S.view === 'site') { const s = cx.subByChain.get(S.site); return new Set([s, cx.subByChain.get(s.meta.partner)]); }
  if (S.isolate && S.sel) return new Set([S.sel]);
  return null;
}
function refreshGhost() { const keep = keptSet(); for (const s of cx.subs) s.ghost.value = keep && !keep.has(s) ? 0.14 : 1; refreshVisibility(); }
function refreshHi() { for (const s of cx.subs) { s.hi.value = s === S.sel ? 1 : s === S.hover ? 0.55 : 0; s.ink.value.set(s === S.sel ? theme.accent : inkOf(s.color)); } cx.texDirty = true; request(); }
function setReal(subs, v) { for (const s of subs) s.real.value = v; refreshVisibility(); A.syncSliders?.(); }
const allSubs = () => cx.subs;
/** Active-site marks are drawn at every realism (the real layer has the ligands too, but buried): their materials ignore the blend. */
const NEVER = { value: 0 };
function keepMarks() { for (const s of cx.subs) for (const m of s.markMeshes) m.material.uniforms.uReal = NEVER; }

function applyTheme() {
  theme = readTheme();
  shared.uInk.value.set(theme.night ? '#0b0910' : theme.ink); shared.uCap.value.set(theme.a); shared.uHiColor.value.set(theme.accent); shared.uNight.value = theme.night ? 1 : 0;
  renderer.setClearColor(new THREE.Color(theme.paper), 1);
  // the textbook carries its fills per vertex, built in the day tones; at night they are rebuilt a little lighter
  if (cx && cx.night !== theme.night) {
    cx.night = theme.night;
    for (const s of cx.subs) {
      s.color = colorOf(s.meta, theme.night);
      for (const m of s.bodyMeshes) {
        if (m.userData.mode === 'textbook' && !m.userData.hull) { const a = rubiscoArrays(s.meta.book, s.color).body; m.geometry.attributes.color.array.set(a.c); m.geometry.attributes.color.needsUpdate = true; }
        else if (!m.userData.hull && !m.userData.fixedColor) m.material.uniforms.uColor.value.set(m.userData.tone === 'helix' ? new THREE.Color(s.color).lerp(new THREE.Color('#ffffff'), 0.55) : s.color);
      }
    }
  }
  if (cx) cx.texDirty = true; refreshHi(); request();
}

// ---- section ------------------------------------------------------------------------------------------------------------------------------------------
const AXIS = { x: new THREE.Vector3(1, 0, 0), y: new THREE.Vector3(0, 1, 0), z: new THREE.Vector3(0, 0, 1) };
function updateSection() {
  const sec = S.section; shared.uSection.value = sec.on ? 1 : 0;
  for (const s of cx.subs) for (const m of [...s.bodyMeshes, ...s.markMeshes]) if (!m.userData.hull) m.material.side = sec.on ? THREE.DoubleSide : THREE.FrontSide;
  if (!sec.on) return;
  const e = extentNow(); const k = { x: 0, y: 1, z: 2 }[sec.axis]; const pos = e.lo[k] - 0.3 + sec.pos * (e.hi[k] - e.lo[k] + 0.6);
  const n = AXIS[sec.axis].clone().multiplyScalar(sec.flip ? -1 : 1); const w = sec.flip ? -pos : pos;
  shared.uPlane.value.set(n.x, n.y, n.z, w);
  const pl = new THREE.Plane(n, -w).applyMatrix4(camera.matrixWorldInverse); shared.uPlaneView.value.set(pl.normal.x, pl.normal.y, pl.normal.z, pl.constant);
  const nm = $('sec-pos'); if (nm) nm.textContent = `${sec.axis === 'y' ? 'along the fourfold axis' : sec.axis} = ${pos.toFixed(1)} nm`;
}

// ---- camera and standard views --------------------------------------------------------------------------------------------------------------------
function fitFor(dir) {
  const e = extentNow(); const sx = e.hi[0] - e.lo[0]; const sy = e.hi[1] - e.lo[1]; const sz = e.hi[2] - e.lo[2];
  const up = Math.abs(dir.y) > 0.9; const w = up ? sx : sx * Math.abs(dir.z) + sz * Math.abs(dir.x) + 0.5; const hgt = up ? sz : sy + 0.5 * Math.abs(dir.y) * sz; const depth = up ? sy : sz;
  const t = Math.tan((FOV * Math.PI) / 360); const d = Math.max(hgt / 2 / t, w / 2 / (t * camera.aspect)) * 1.04 + depth / 2;
  return { target: new THREE.Vector3((e.lo[0] + e.hi[0]) / 2, (e.lo[1] + e.hi[1]) / 2, (e.lo[2] + e.hi[2]) / 2), dist: d };
}
function camTo(p1, target, dur = 550) {
  const p0 = camera.position.clone(); const t0 = controls.target.clone();
  tween('cam', dur, (u) => { const e = ease(u); camera.position.lerpVectors(p0, p1, e); controls.target.lerpVectors(t0, target, e); camera.lookAt(controls.target); });
}
function goView(dir, dur = 550) { dir = dir.clone().normalize(); const f = fitFor(dir); camTo(f.target.clone().addScaledVector(dir, f.dist), f.target, dur); }
const VIEWS = { home: new THREE.Vector3(0.3, 0.38, 1), top: new THREE.Vector3(0.001, 1, 0.012), side: new THREE.Vector3(0, 0, 1), oblique: new THREE.Vector3(1, 0.25, 0.35) };
/** Where the active site of `chain` is and how to look at it: from outside the complex, along the site's own radius, a little above. */
function siteFrame(chain) {
  const s = cx.subByChain.get(chain); const key = chain.replace("'", '′');
  const P = (name) => new THREE.Vector3(...cx.data.sites[`${name}-${key}`].p).applyMatrix4(s.M);
  const mg = P('mg'); const cap = P('cap'); const kcx = P('kcx'); const c = mg.clone().add(cap).add(kcx).multiplyScalar(1 / 3);
  const out = new THREE.Vector3(c.x, 0, c.z).normalize(); const dir = out.multiplyScalar(1).add(new THREE.Vector3(0, Math.sign(c.y) * 0.55, 0)).normalize();
  return { s, key, mg, cap, kcx, c, dir };
}
function goSite(chain = S.site, dur = 650) {
  S.view = 'site'; S.site = chain; refreshGhost(); A.onView?.(); refreshNotes();
  const f = siteFrame(chain); camTo(f.c.clone().addScaledVector(f.dir, SITE_DIST * narrowK()), f.c, dur);
}
function goWhole(dir = VIEWS.home, dur = 550) { S.view = 'whole'; refreshGhost(); A.onView?.(); refreshNotes(); goView(dir, dur); }
function orbitBy(dAz, dEl) { const off = camera.position.clone().sub(controls.target); const sp = new THREE.Spherical().setFromVector3(off); sp.theta += dAz; sp.phi = Math.min(Math.PI - 0.02, Math.max(0.02, sp.phi + dEl)); off.setFromSpherical(sp); camera.position.copy(controls.target).add(off); camera.lookAt(controls.target); request(); }
function zoomBy(f) { const off = camera.position.clone().sub(controls.target); const d = Math.min(controls.maxDistance, Math.max(controls.minDistance, off.length() * f)); camera.position.copy(controls.target).add(off.setLength(d)); request(); }
function panBy(dx, dy) { const d = camera.position.distanceTo(controls.target) * 0.06; const r = new THREE.Vector3().setFromMatrixColumn(camera.matrix, 0); const u = new THREE.Vector3().setFromMatrixColumn(camera.matrix, 1); const v = r.multiplyScalar(dx * d).add(u.multiplyScalar(dy * d)); camera.position.add(v); controls.target.add(v); request(); }

// ---- selection, moves, layouts ------------------------------------------------------------------------------------------------------------------------------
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

// ---- picking and pointer --------------------------------------------------------------------------------------------------------------------------------------
function pickAt(x, y) { const r = canvas.getBoundingClientRect(); ndc.set(((x - r.left) / r.width) * 2 - 1, -((y - r.top) / r.height) * 2 + 1); raycaster.setFromCamera(ndc, camera); return pickComplex(cx, raycaster.ray.origin.clone().sub(cx.group.position), raycaster.ray.direction); }
function project(p) { const v = p.clone().project(camera); const r = canvas.getBoundingClientRect(); return { x: (v.x * 0.5 + 0.5) * r.width, y: (-v.y * 0.5 + 0.5) * r.height }; }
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
  else if (k === '+' || k === '=') zoomBy(0.88); else if (k === '-') zoomBy(1.14); else if (k === 'Home') goWhole(); else if (k === 'Escape') select(null);
  else if (k === 'r' || k === 'R') { S.tool = S.tool === 'move' ? 'rotate' : 'move'; A.onSelect?.(); }
  else if (k === '.' || k === ',') { const i = cx.subs.indexOf(S.sel); select(cx.subs[(i + (k === '.' ? 1 : -1) + cx.subs.length) % cx.subs.length]); } else used = false;
  if (used) ev.preventDefault();
});

// ---- notes and banner -----------------------------------------------------------------------------------------------------------------------------------------------
function refreshNotes() {
  const d = cx.data; const L = [];
  if (S.diagram === 'fold') L.push('Diagram, fold: each chain drawn from its own HELIX and SHEET records at true scale: helices as cylinders on their measured axes, strands as arrows, loops on the C-alpha trace.');
  else L.push(T('note.textbook', { split: d.split - 1 }));
  L.push(T('note.real', { entry: d.entry, atoms: d.atoms.toLocaleString(E.lang) }));
  L.push(T('note.colour'));
  if (S.show.marks) L.push(T('note.marks'));
  if (S.view === 'site') L.push(T('note.site', { site: S.site.replace("'", '′'), partner: cx.subByChain.get(S.site).meta.partner.replace("'", '′') }));
  if (S.pt > 0.01) L.push(`Pulled apart is a textbook layout: each L2 dimer pushed ${d.pulledRule.dimerPushNm} nm out from the fourfold axis, each small subunit carried with it and lifted ${d.pulledRule.smallLiftNm} nm along the axis, until no two parts come within one 0.6 nm cell. It is not the arrangement in the protein.`);
  if (S.ex > 0.01) L.push('Exploded: parts move radially from the complex centre. Distances are for viewing, not measured.');
  if (S.section.on) L.push('Section: a clipping plane. Atoms are cut through their spheres; the cut face is hatched.');
  $('notes-list').replaceChildren(...L.map((t) => { const li = document.createElement('li'); li.textContent = t; return li; }));
  const parts = []; if (S.pt > 0.5) parts.push('Pulled apart: schematic layout, not the real arrangement'); if (S.ex > 0.05) parts.push('Exploded: distances are not measured');
  $('banner').textContent = parts.join(' · '); $('banner').classList.toggle('on', parts.length > 0);
}

// ---- frame -------------------------------------------------------------------------------------------------------------------------------------------------------------
const labels = createLabels($('labels'), { large: T('part.large'), small: T('part.small') });
let autoT0 = 0;
function resize() { const w = view.clientWidth; const h = view.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); request(); }
new ResizeObserver(resize).observe(view);
function siteTags() {
  if (!S.show.marks) return [];
  const tagsFor = (chain, full) => {
    const f = siteFrame(chain); const g = (p) => p.clone().add(cx.group.position);
    if (!full) return [{ key: `${f.key}`, text: T('site.one', { key: f.key }), world: g(f.c) }];
    return [{ key: `${f.key}-mg`, text: T('site.mg'), world: g(f.mg) }, { key: `${f.key}-kcx`, text: T('site.kcx'), world: g(f.kcx) }, { key: `${f.key}-cap`, text: T('site.cap'), world: g(f.cap) },
      { key: `${f.key}-note`, text: T('site.note'), world: g(f.c), note: true }];
  };
  if (S.view === 'site') return tagsFor(S.site, true);
  // whole view: the site nearest the camera stands for all eight
  const near = cx.subs.filter((s) => s.meta.group === 'large').map((s) => ({ s, d: siteFrame(s.meta.chain).c.distanceToSquared(camera.position) })).sort((a, b) => a.d - b.d)[0];
  return S.show.allSites ? cx.subs.filter((s) => s.meta.group === 'large').flatMap((s) => tagsFor(s.meta.chain, false)) : tagsFor(near.s.meta.chain, false).map((t) => ({ ...t, text: T('site.ofEight') }));
}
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
  if (S.sel && S.explodeOn) { gizmo.group.visible = true; gizmo.update(centreOf(S.sel), dist * 0.11); } else gizmo.group.visible = false;
  const still = !tweens.length && !moving && !(S.section.on && S.section.auto);
  if (overlayCam) { prog.k = 0; renderer.render(scene, overlayCam); } else if (still && renderer.capabilities.isWebGL2 && blendActive()) { if (progressiveStep(prog, renderer, scene, camera, AA ? 4 : 0)) requestNext(); } else { prog.k = 0; renderer.render(scene, camera); }
  const hidden = labels.update({ camera, w: view.clientWidth, h: view.clientHeight, cx, S, enabled: S.show.labels && !overlayCam, night: theme.night, sites: siteTags() });
  $('scale').hidden = !S.show.scale; if (S.show.scale) scaleBar($('scale-bar'), $('scale-label'), camera, dist, view.clientHeight);
  $('hidden-count').textContent = S.show.labels && hidden ? `${hidden} name tags hidden (behind other parts)` : '';
  if (tweens.length || moving || (S.section.on && S.section.auto)) request();
  window.__ready = true;
}

// ---- boot --------------------------------------------------------------------------------------------------------------------------------------------------------------
async function boot() {
  const [data, bin] = await Promise.all([fetch('./data/rubisco.json').then((r) => r.json()), fetch('./data/rubisco.bin').then((r) => r.arrayBuffer())]);
  theme = readTheme(); renderer.setClearColor(new THREE.Color(theme.paper), 1);
  cx = buildComplex('rubisco', data, bin, theme, { membrane: false, colorOf, textbook: (s) => rubiscoArrays(s.book, colorOf(s, theme.night)), marks: rubiscoMarks });
  cx.night = theme.night; root.add(cx.group); applyTransforms(cx); keepMarks();
  gizmo = createGizmo(root, [theme.a, theme.b, theme.d]);
  renderer.localClippingEnabled = true;
  Object.assign(A, { S, cx, tween, request, setReal, refreshVisibility, refreshGhost, refreshHi, select, setLayout, setExplodeOn, returnToSetup, goView, goWhole, goSite, VIEWS, orbitBy, zoomBy, moveSub, rotateSub, camRight, camUp, camFwd, refreshBase, updateSection, applyTheme, buildMarks: (...a) => { buildMarks(...a); keepMarks(); }, allSubs, notes: refreshNotes, setLight: (on) => { renderer.setPixelRatio(on ? 1 : DPR); resize(); } });
  setReal(allSubs(), q.has('r') ? Number(q.get('r')) : 0);
  buildPanel(A);
  applyTheme(); refreshBase(); resize(); refreshVisibility();
  if (q.get('view') === 'site') goSite(q.get('site') || 'A', 0); else { const f = fitFor(VIEWS.home); controls.target.copy(f.target); camera.position.copy(f.target).addScaledVector(VIEWS.home.clone().normalize(), f.dist); camera.lookAt(controls.target); }
  refreshNotes(); request();
  if (E.on) embed();
}
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { if (S.themeMode === 'auto') applyTheme(); });

// ---- embed mode: the compact bar and the room's view messages (probe-embed/embed.js) ------------------------------------------------------------------
let embedView = 'whole';
function embed() {
  const setView = (v, dur) => { embedView = v; if (v === 'site') goSite(S.site, dur); else goWhole(v === 'top' ? VIEWS.top : VIEWS.home, dur); };
  startEmbed({ probe: 'rubisco', E, S, views: ['whole', 'top', 'site'].map((v) => [v, T(`view.${v}`)]), view: () => (S.view === 'site' ? 'site' : embedView === 'top' ? 'top' : 'whole'), setView,
    real: () => cx.subs.reduce((a, s) => a + s.real.value, 0) / cx.subs.length, setReal: (v) => setReal(allSubs(), v), setTheme: (mode) => window.__mu3d.setTheme(mode) });
}

// ---- the test API (shoot.mjs, overlay.mjs) ---------------------------------------------------------------------------------------------------------------------------------
window.__mu3d = {
  A, S,
  instant(v = true) { S.instant = v; },
  sub: (chain) => cx.subByChain.get(chain),
  home(dir = 'home') { S.view = 'whole'; refreshGhost(); refreshNotes(); A.onView?.(); const d = VIEWS[dir]; const f = fitFor(d); controls.target.copy(f.target); camera.position.copy(f.target).addScaledVector(d.clone().normalize(), f.dist); camera.lookAt(controls.target); request(); },
  site(chain = 'A') { goSite(chain, 0); },
  camera(pos, target) { camera.position.set(...pos); controls.target.set(...target); camera.lookAt(controls.target); request(); },
  setTheme(mode) { document.documentElement.dataset.theme = mode; S.themeMode = mode; applyTheme(); },
  /** Test only: an orthographic view along `dir` covering the exact extent, for the overlay check; null ends it. */
  ortho(dir) {
    if (!dir) { overlayCam = null; request(); return; }
    const d = new THREE.Vector3(...dir).normalize(); const R = 7.4; const a = view.clientWidth / view.clientHeight;
    const oc = new THREE.OrthographicCamera(-R * a, R * a, R, -R, 0.1, 200); oc.position.copy(d.multiplyScalar(60)); oc.up.set(Math.abs(dir[1]) > 0.9 ? 0 : 0, Math.abs(dir[1]) > 0.9 ? 0 : 1, Math.abs(dir[1]) > 0.9 ? -1 : 0); oc.lookAt(0, 0, 0); oc.updateProjectionMatrix(); oc.updateMatrixWorld();
    overlayCam = oc; request(); return true;
  },
  flush() { return new Promise((r) => { const w = () => (needs || tweens.length ? requestAnimationFrame(w) : r(true)); requestAnimationFrame(w); }); },
};
boot().catch((e) => { document.body.dataset.error = String(e); throw e; });

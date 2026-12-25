// The camera demo page (assets/camera-demo.html): twelve plain solids stand in for actors so that
// every shot, the point of view, follow and the dolly zoom can be tried before real props exist.
// Nothing here is part of the product: the director (./index.js) is, and this page only feeds it
// bounds, anchors and headings the way the scene world will.

import * as THREE from 'three';
import { readTokens } from '../../stage/tokens.js';
import { createDirector, SHOTS } from './index.js';
import { bindInput } from './input.js';
import { boxCorners, easeInOut } from './solve.js';

const RAIL = 318;
const MARGIN = 300;
const CAPTION = 68;
const DPR_CAP = 1.5;
const HULL_PX = 1.4;
const PAGE = { w: 18, h: 12 };
const LIFT_SECONDS = 3.4;
const GROUND_GAP = 0.03;

const $ = (id) => document.getElementById(id);
const stage = $('stage');
const tokens = readTokens();

// ------------------------------------------------------------------ the look (toon ramp, hull outline, no shadows, no post pass)

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, stencil: false, powerPreference: 'high-performance' });
renderer.setClearColor(0x000000, 0);
renderer.localClippingEnabled = true;
renderer.domElement.setAttribute('aria-hidden', 'true');
stage.prepend(renderer.domElement);

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 500);
const hemi = new THREE.HemisphereLight(tokens.key, tokens.hex['d-wash-2'], tokens.night ? 0.7 : 1.1);
hemi.position.set(0, 0, 1);
const sun = new THREE.DirectionalLight(tokens.key, 2.1);
sun.position.set(-700, -520, 900);
scene.add(hemi, sun);

const ramp = new THREE.DataTexture(new Uint8Array([88, 146, 206, 255]), 4, 1, THREE.RedFormat);
ramp.minFilter = THREE.NearestFilter;
ramp.magFilter = THREE.NearestFilter;
ramp.needsUpdate = true;

const HULL_VERT = /* glsl */`
attribute vec3 hn;
uniform float px;
uniform vec2 res;
#include <clipping_planes_pars_vertex>
void main() {
  vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
  #include <clipping_planes_vertex>
  vec4 clip = projectionMatrix * mvPosition;
  vec4 n = projectionMatrix * vec4(normalize(normalMatrix * hn), 0.0);
  float l = length(n.xy);
  clip.xy += (l > 1e-6 ? n.xy / l : vec2(0.0)) * px * 2.0 / res * clip.w;
  gl_Position = clip;
}`;
const HULL_FRAG = /* glsl */`
uniform vec3 ink;
uniform float alpha;
#include <clipping_planes_pars_fragment>
void main() {
  #include <clipping_planes_fragment>
  gl_FragColor = vec4(ink, alpha);
  #include <colorspace_fragment>
}`;
const hullUniforms = { px: { value: HULL_PX }, res: { value: new THREE.Vector2(1, 1) } };
function hullMaterial() {
  return new THREE.ShaderMaterial({
    vertexShader: HULL_VERT, fragmentShader: HULL_FRAG, side: THREE.BackSide, clipping: true, transparent: true,
    uniforms: { px: hullUniforms.px, res: hullUniforms.res, ink: { value: new THREE.Color(tokens.hex.ink) }, alpha: { value: 1 } },
  });
}

// ------------------------------------------------------------------ twelve stand-ins

/** Stand a y-up three.js primitive on the z-up world and give it welded hull normals. */
function upright(geometry, smooth) {
  geometry.rotateX(Math.PI / 2);
  const pos = geometry.getAttribute('position');
  const nor = geometry.getAttribute('normal');
  const hn = new Float32Array(pos.count * 3);
  geometry.computeBoundingBox();
  const c = geometry.boundingBox.getCenter(new THREE.Vector3());
  const v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i += 1) {
    if (smooth) v.fromBufferAttribute(nor, i);
    else v.fromBufferAttribute(pos, i).sub(c).normalize();
    hn.set([v.x, v.y, v.z], i * 3);
  }
  geometry.setAttribute('hn', new THREE.BufferAttribute(hn, 3));
  return geometry;
}

const SPECS = [
  { id: 'tank', name: 'Tank', tone: 'b', at: [-5.6, 1.6], make: () => upright(new THREE.CylinderGeometry(1.7, 1.7, 3.6, 56)), lift: 1.8, eye: [0, 0, 2.3] },
  { id: 'lever', name: 'Lever', tone: 'c', at: [0.2, -4.0], make: () => upright(new THREE.BoxGeometry(5.2, 0.34, 0.5)), lift: 0.7, tilt: 0.16 },
  { id: 'ball', name: 'Ball', tone: 'a', at: [2.6, 1.4], make: () => upright(new THREE.SphereGeometry(0.6, 20, 14), true), lift: 0.6, moves: 'circle' },
  { id: 'cart', name: 'Cart', tone: 'd', at: [1, -1.6], make: () => upright(new THREE.BoxGeometry(1.7, 0.7, 0.95)), lift: 0.35, moves: 'shuttle' },
  { id: 'pillar', name: 'Pillar', tone: 'e', at: [7.0, 3.9], make: () => upright(new THREE.BoxGeometry(0.9, 4.4, 0.9)), lift: 2.2 },
  { id: 'cone', name: 'Cone', tone: 'a', at: [-1.6, 4.3], make: () => upright(new THREE.ConeGeometry(1.05, 2.3, 44)), lift: 1.15 },
  { id: 'ring', name: 'Ring', tone: 'c', at: [6.6, -3.6], make: () => upright(new THREE.TorusGeometry(0.95, 0.3, 12, 28), true), lift: 1.25, moves: 'spin' },
  { id: 'capsule', name: 'Capsule', tone: 'b', at: [3.6, 4.5], make: () => upright(new THREE.CapsuleGeometry(0.55, 1.3, 6, 16), true), lift: 1.2 },
  { id: 'bead', name: 'Bead', tone: 'accent', at: [-2.4, -1.0], make: () => upright(new THREE.SphereGeometry(0.15, 14, 10), true), lift: 0.15, moves: 'bounce' },
  { id: 'slab', name: 'Slab', tone: 'e', at: [-6.2, -3.9], make: () => upright(new THREE.BoxGeometry(2.8, 0.34, 1.8)), lift: 0.17 },
  { id: 'block', name: 'Block', tone: 'd', at: [-2.9, 1.9], make: () => upright(new THREE.BoxGeometry(1.2, 1.2, 1.2)), lift: 0.6, moves: 'turn' },
  { id: 'crystal', name: 'Crystal', tone: 'accent', at: [4.4, -4.3], make: () => upright(new THREE.OctahedronGeometry(0.95, 0)), lift: 0.95 },
];

const ghostFill = new THREE.MeshBasicMaterial({ color: tokens.hex['paper-3'], transparent: true, opacity: 0.22, depthWrite: false });
const shadowFill = new THREE.MeshBasicMaterial({ color: tokens.shade, transparent: true, opacity: 0.15, depthWrite: false });
const shadowDisc = new THREE.CircleGeometry(1, 28);
const actors = new Map();

function buildActors() {
  for (const spec of SPECS) {
    const geometry = spec.make();
    const fill = new THREE.MeshToonMaterial({ color: tokens.hex[spec.tone], gradientMap: ramp });
    const hull = hullMaterial();
    const group = new THREE.Group();
    const mesh = new THREE.Mesh(geometry, fill);
    const outline = new THREE.Mesh(geometry, hull);
    // what a cutaway shows inside: the pigment's wash, never the far side of the outline
    const inner = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ color: tokens.hex[`${spec.tone}-wash-2`], side: THREE.BackSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -12 }));
    inner.visible = false;
    if (spec.tilt) group.rotation.y = spec.tilt;
    group.add(mesh, outline, inner);
    group.position.set(spec.at[0], spec.at[1], spec.lift + GROUND_GAP);
    group.updateMatrixWorld(true);
    const foot = new THREE.Box3().setFromObject(mesh);
    const shadow = new THREE.Mesh(shadowDisc, shadowFill);
    shadow.position.set(spec.at[0], spec.at[1], 0.012);
    shadow.scale.set((foot.max.x - foot.min.x) * 0.62 + 0.12, (foot.max.y - foot.min.y) * 0.62 + 0.12, 1);
    shadow.renderOrder = -1;
    scene.add(group, shadow);
    actors.set(spec.id, { spec, group, mesh, outline, inner, fill, hull, shadow, box: null, heading: null, body: null });
  }
}

function buildPage() {
  const paper = new THREE.Mesh(new THREE.PlaneGeometry(PAGE.w, PAGE.h), new THREE.MeshBasicMaterial({ color: tokens.hex['paper-lit'] }));
  paper.renderOrder = -3;
  const ink = new THREE.LineBasicMaterial({ color: tokens.hex.ink });
  const faint = new THREE.LineBasicMaterial({ color: tokens.hex.rule });
  const hw = PAGE.w / 2; const hh = PAGE.h / 2;
  const loop = (pts, mat) => new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(pts.map(([x, y]) => new THREE.Vector3(x, y, 0.006))), mat);
  const lines = [];
  // the plan on the page: a frame, a ruled margin, and the footprint of each solid, as a plate would carry its sketch
  scene.add(paper, loop([[-hw, -hh], [hw, -hh], [hw, hh], [-hw, hh]], ink), loop([[-hw + 0.35, -hh + 0.35], [hw - 0.35, -hh + 0.35], [hw - 0.35, hh - 0.35], [-hw + 0.35, hh - 0.35]], faint));
  for (let i = 0; i < 9; i += 1) lines.push(new THREE.Vector3(-hw + 0.9, hh - 0.9 - i * 0.28, 0.006), new THREE.Vector3(-hw + 0.9 + (i % 3 === 2 ? 1.6 : 2.6), hh - 0.9 - i * 0.28, 0.006));
  scene.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(lines), faint));
  const box = new THREE.Box3();
  for (const a of actors.values()) {
    if (a.spec.moves && a.spec.moves !== 'turn' && a.spec.moves !== 'spin') continue;
    box.setFromObject(a.mesh);
    scene.add(loop([[box.min.x, box.min.y], [box.max.x, box.min.y], [box.max.x, box.max.y], [box.min.x, box.max.y]].map(([x, y]) => [x + (x < a.spec.at[0] ? -0.12 : 0.12), y + (y < a.spec.at[1] ? -0.12 : 0.12)]), faint));
  }
  const ring = [];
  for (let i = 0; i < 64; i += 1) ring.push([2.6 + 2.4 * Math.cos(i / 64 * 2 * Math.PI), 1.4 + 2.4 * Math.sin(i / 64 * 2 * Math.PI)]);
  scene.add(loop(ring, faint));
  scene.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(-3, -1.6, 0.006), new THREE.Vector3(5, -1.6, 0.006)]), faint));
}

// ------------------------------------------------------------------ a little motion to follow

let simT = 0;
const tmpBox = new THREE.Box3();
function pose(dt) {
  simT += dt;
  for (const a of actors.values()) {
    const { spec, group } = a;
    const before = group.position.clone();
    if (spec.moves === 'circle') group.position.set(2.6 + 2.4 * Math.cos(simT * 0.9), 1.4 + 2.4 * Math.sin(simT * 0.9), spec.lift + GROUND_GAP);
    else if (spec.moves === 'shuttle') group.position.set(1 + 4 * Math.sin(simT * 0.8), spec.at[1], spec.lift + GROUND_GAP);
    else if (spec.moves === 'bounce') group.position.z = spec.lift + GROUND_GAP + Math.abs(Math.sin(simT * 2.2)) * 1.3;
    else if (spec.moves === 'turn') group.rotation.z = simT * 0.7;
    else if (spec.moves === 'spin') group.rotation.z = simT * 0.5;
    group.updateMatrixWorld(true);
    tmpBox.setFromObject(a.mesh);
    a.box = { min: tmpBox.min.toArray(), max: tmpBox.max.toArray() };
    const d = group.position.clone().sub(before);
    if (dt > 0 && d.lengthSq() > 1e-10 && (spec.moves === 'circle' || spec.moves === 'shuttle')) a.heading = d.normalize().toArray();
    a.shadow.position.set(group.position.x, group.position.y, 0.012);
  }
}

// ------------------------------------------------------------------ the director

const flags = { calm: false, margin: false, showFree: true, running: false };
const osCalm = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
let size = { width: 2, height: 2 };
let free = { x: 0, y: 0, width: 2, height: 2 };
let frames = 0;
let chipShot = { name: '', on: [], transition: '' };

const director = createDirector(camera, (id) => actors.get(id)?.box ?? null, {
  viewport: () => size,
  actors: () => SPECS.map((s) => s.id),
  name: (id) => actors.get(id)?.spec.name ?? id,
  anchor: (id) => { const a = actors.get(id); return a?.spec.eye ? a.spec.eye.map((v, k) => v + (k < 2 ? a.group.position.getComponent(k) : 0)) : null; },
  heading: (id) => actors.get(id)?.heading ?? null,
  page: () => ({ min: [-PAGE.w / 2, -PAGE.h / 2, -0.01], max: [PAGE.w / 2, PAGE.h / 2, 0] }),
  setBody(id, mode) {
    const a = actors.get(id);
    if (!a) return;
    a.body = mode;
    a.group.visible = mode !== 'hidden';
    a.mesh.material = mode === 'ghost' ? ghostFill : a.fill;
    a.hull.uniforms.alpha.value = mode === 'ghost' ? 0.35 : 1;
    a.hull.depthWrite = mode !== 'ghost';
  },
  onPin(text) { $('pov-pin').textContent = text ?? ''; $('pov-pin').hidden = !text; },
  onVeil(v) { renderer.domElement.style.opacity = String(1 - v); },
  onCut(id, plane) {
    for (const a of actors.values()) {
      const cut = a.spec.id === id && plane ? [new THREE.Plane(new THREE.Vector3(...plane.normal).negate(), new THREE.Vector3(...plane.normal).dot(new THREE.Vector3(...plane.point)))] : null;
      if (!cut && !a.fill.clippingPlanes) continue;
      a.fill.clippingPlanes = cut;
      a.hull.clippingPlanes = cut;
      a.inner.material.clippingPlanes = cut;
      a.inner.visible = Boolean(cut);
      a.hull.polygonOffset = Boolean(cut);
      a.hull.polygonOffsetFactor = 1;
      a.hull.polygonOffsetUnits = 6;
      a.fill.needsUpdate = true;
      a.hull.needsUpdate = true;
      a.inner.material.needsUpdate = true;
    }
  },
  onShot(s) { chipShot = s; markShot(s.name); },
  onSelect(id) { if (id) $('subject').value = id; },
  reducedMotion: () => flags.calm || Boolean(osCalm?.matches),
});

// ------------------------------------------------------------------ frames on demand

let raf = 0;
let timer = 0;
let last = performance.now();
let dirty = true;
let liftPlay = null;

function layout() {
  size = { width: stage.clientWidth, height: stage.clientHeight };
  const dpr = Math.min(globalThis.devicePixelRatio || 1, DPR_CAP);
  renderer.setPixelRatio(dpr);
  renderer.setSize(size.width, size.height);
  hullUniforms.res.value.set(size.width * dpr, size.height * dpr);
  hullUniforms.px.value = HULL_PX * dpr;
  const right = flags.margin ? MARGIN : 0;
  free = { x: RAIL, y: 0, width: Math.max(120, size.width - RAIL - right), height: Math.max(120, size.height - CAPTION) };
  director.freeFrame(free);
  const el = $('free');
  el.style.left = `${free.x + 24}px`; el.style.top = `${free.y + 24}px`;
  el.style.width = `${free.width - 48}px`; el.style.height = `${free.height - 48}px`;
  const fromRight = `${size.width - free.x - free.width + 14}px`;
  $('chip').style.right = fromRight; $('chip').style.top = '12px';
  $('inset').style.right = fromRight; $('inset').style.bottom = `${CAPTION + 14}px`;
  $('pov-pin').style.left = `${free.x + free.width / 2}px`; $('pov-pin').style.top = '14px';
  $('caption').style.left = `${free.x + free.width / 2}px`; $('caption').style.transform = 'translateX(-50%)';
  $('margin-panel').hidden = !flags.margin;
  wake();
}

function overlays() {
  const st = director.state();
  const subject = $('subject').value;
  const box = actors.get(subject)?.box;
  const bounds = $('bounds');
  const pinEl = $('name-pin');
  if (box && !st.pov) {
    let x0 = Infinity; let y0 = Infinity; let x1 = -Infinity; let y1 = -Infinity; let ok = true;
    for (const p of boxCorners(box)) { const s = director.project(p); if (!s || s.depth <= 0) { ok = false; break; } x0 = Math.min(x0, s.x); x1 = Math.max(x1, s.x); y0 = Math.min(y0, s.y); y1 = Math.max(y1, s.y); }
    bounds.hidden = !ok || !flags.showFree;
    pinEl.hidden = !ok;
    if (ok) {
      bounds.style.left = `${x0}px`; bounds.style.top = `${y0}px`; bounds.style.width = `${x1 - x0}px`; bounds.style.height = `${y1 - y0}px`;
      pinEl.textContent = actors.get(subject).spec.name;
      pinEl.style.left = `${(x0 + x1) / 2}px`; pinEl.style.top = `${y0 - 6}px`;
    }
  } else { bounds.hidden = true; pinEl.hidden = true; }
  $('free').hidden = !flags.showFree;
  const info = renderer.info.render;
  $('chip').textContent = `${chipShot.name || '-'} · ${chipShot.on?.join(' + ') || 'all'} · ${chipShot.transition} · ${info.calls} calls · dpr ${renderer.getPixelRatio().toFixed(2)} · frame ${frames}`;
  $('lens').textContent = st.pose ? `lens ${st.pose.fov.toFixed(1)}°, ${st.pose.dist.toFixed(1)} away` : '';
  caption(st);
  drawInset(st);
}

function caption(st) {
  const el = $('caption');
  const parts = [];
  if (st.pov) parts.push(['b', `seen from ${actors.get(st.pov.id).spec.name}`], ['span', st.pov.look ? `looking at ${actors.get(st.pov.look).spec.name}` : 'looking along its way'], ['span', 'drag to look · Esc to leave']);
  else {
    parts.push(['b', st.shot?.name ?? ''], ['span', st.shot?.on.length ? `on ${st.shot.on.map((id) => actors.get(id).spec.name).join(' and ')}` : 'on everything']);
    if (st.follow) parts.push(['span', `following ${actors.get(st.follow).spec.name}`]);
    if (st.lift < 1) parts.push(['span', `lift ${st.lift.toFixed(2)}`]);
    if (st.lock) parts.push(['span', 'view held (V)']);
    else if (Math.abs(st.drift) > 1e-4) parts.push(['span', 'idle orbit']);
  }
  el.replaceChildren(...parts.map(([tag, text]) => Object.assign(document.createElement(tag), { textContent: text })));
}

const NS = 'http://www.w3.org/2000/svg';
function drawInset(st) {
  const fig = $('inset');
  const show = Boolean(st.pov || st.follow || st.motion?.kind === 'track');
  fig.hidden = !show;
  if (!show) return;
  const plan = director.inset({ width: 220, height: 140 });
  if (!plan) return;
  const svg = $('inset-svg');
  const poly = (pts, cls) => { const p = document.createElementNS(NS, 'polygon'); p.setAttribute('points', pts.map((q) => `${q[0].toFixed(1)},${q[1].toFixed(1)}`).join(' ')); p.setAttribute('class', cls); return p; };
  const nodes = [];
  if (plan.page) nodes.push(poly(plan.page.points, 'page'));
  nodes.push(poly([plan.eye, ...plan.wedge], 'wedge'));
  for (const f of plan.footprints) nodes.push(poly(f.points, f.id === plan.self ? 'foot foot--self' : 'foot'));
  const dot = document.createElementNS(NS, 'circle');
  dot.setAttribute('cx', plan.eye[0].toFixed(1)); dot.setAttribute('cy', plan.eye[1].toFixed(1)); dot.setAttribute('r', '4'); dot.setAttribute('class', 'eye');
  nodes.push(dot);
  svg.replaceChildren(...nodes);
}

function frame(now) {
  raf = 0;
  const dt = Math.max(0, (now - last) / 1000);
  last = now;
  if (flags.running) pose(Math.min(dt, 0.05));
  if (liftPlay) {
    liftPlay.t += Math.min(dt, 0.05);
    const u = flags.calm ? 1 : easeInOut(Math.min(1, Math.max(0, (liftPlay.t - 0.5) / LIFT_SECONDS)));
    setLift(u);
    if (u >= 1) liftPlay = null;
  }
  const moved = director.update(dt);
  if (moved || flags.running || dirty) {
    dirty = false;
    renderer.render(scene, camera);
    frames += 1;
    overlays();
  }
  wake();
}
function wake() {
  if (raf) return;
  clearTimeout(timer);
  if (flags.running || liftPlay || dirty || director.isMoving()) { raf = requestAnimationFrame(frame); return; }
  const wait = director.nextWake();
  if (Number.isFinite(wait)) timer = setTimeout(() => { if (!raf) raf = requestAnimationFrame(frame); }, wait * 1000 + 8);
}
function redraw() { dirty = true; wake(); }

// ------------------------------------------------------------------ controls

function setLift(u) {
  director.lift(u);
  $('lift').value = String(u);
  $('lift-value').textContent = u.toFixed(2);
}
function markShot(name) {
  for (const b of $('shots').children) b.setAttribute('aria-pressed', String(b.dataset.shot === name));
}
function takeShot(name) {
  const a = $('subject').value;
  const b = $('other').value;
  const third = SPECS[(SPECS.findIndex((s) => s.id === b) + 3) % SPECS.length].id;
  const on = ['plate', 'establish', 'wide', 'handover'].includes(name) ? undefined
    : ['two', 'medium'].includes(name) ? [a, b] : name === 'track' ? [...new Set([a, b, third])] : a;
  try {
    if (name === 'pov') director.pov(a, b === a ? null : b);
    else director.shot(name, { on });
  } catch (err) {
    $('caption').textContent = err instanceof Error ? err.message : String(err);
  }
  redraw();
}

function buildControls() {
  for (const sel of [$('subject'), $('other')]) for (const s of SPECS) sel.append(Object.assign(document.createElement('option'), { value: s.id, textContent: s.name }));
  $('subject').value = 'tank';
  $('other').value = 'cart';
  for (const name of SHOTS) {
    const b = Object.assign(document.createElement('button'), { type: 'button', className: 'mu-btn', textContent: name });
    b.dataset.shot = name;
    b.setAttribute('aria-pressed', 'false');
    b.addEventListener('click', () => takeShot(name));
    $('shots').append(b);
  }
  $('subject').addEventListener('change', () => { director.select($('subject').value); redraw(); });
  $('other').addEventListener('change', redraw);
  $('pov-in').addEventListener('click', () => takeShot('pov'));
  $('pov-next').addEventListener('click', () => { director.cyclePov(1); redraw(); });
  $('pov-out').addEventListener('click', () => { director.exitPov(); redraw(); });
  $('follow').addEventListener('click', () => { director.follow(director.state().follow ? null : $('subject').value); redraw(); });
  $('reset').addEventListener('click', () => { director.reset(); redraw(); });
  $('lift').addEventListener('input', () => { liftPlay = null; setLift(Number($('lift').value)); redraw(); });
  $('lift-play').addEventListener('click', () => { setLift(0); liftPlay = { t: 0 }; redraw(); });
  $('run').addEventListener('change', () => { flags.running = $('run').checked; last = performance.now(); redraw(); });
  $('idle').addEventListener('change', () => { director.idle($('idle').checked); redraw(); });
  $('calm').addEventListener('change', () => { flags.calm = $('calm').checked; redraw(); });
  $('show-free').addEventListener('change', () => { flags.showFree = $('show-free').checked; redraw(); });
  $('margin').addEventListener('change', () => { flags.margin = $('margin').checked; layout(); redraw(); });
}

function pick(at) {
  let best = null;
  for (const a of actors.values()) {
    if (!a.box || a.body === 'hidden') continue;
    let x0 = Infinity; let y0 = Infinity; let x1 = -Infinity; let y1 = -Infinity; let depth = Infinity;
    for (const p of boxCorners(a.box)) { const s = director.project(p); x0 = Math.min(x0, s.x); x1 = Math.max(x1, s.x); y0 = Math.min(y0, s.y); y1 = Math.max(y1, s.y); depth = Math.min(depth, s.depth); }
    if (at.x < x0 - 6 || at.x > x1 + 6 || at.y < y0 - 6 || at.y > y1 + 6 || depth <= 0) continue;
    if (!best || depth < best.depth) best = { id: a.spec.id, depth };
  }
  if (!best) return;
  $('subject').value = best.id;
  director.select(best.id);
  takeShot('close');
}

buildActors();
pose(0);
buildPage();
buildControls();
bindInput(director, stage, { onPick: pick, onChange: redraw });
new ResizeObserver(layout).observe(stage);
osCalm?.addEventListener('change', redraw);
document.addEventListener('visibilitychange', () => { last = performance.now(); if (!document.hidden) redraw(); });
layout();
director.select('tank');
director.shot('establish');
redraw();

// for the page's own browser checks
globalThis.cameraDemo = { director, stats: () => ({ frames, calls: renderer.info.render.calls, triangles: renderer.info.render.triangles, dpr: renderer.getPixelRatio() }), free: () => ({ ...free }), ids: SPECS.map((s) => s.id), bounds: (id) => actors.get(id)?.box ?? null };

// Wiring of assets/prop-sheet.html: every prop as a 3D tile, its 2D sketch, and its channels.
// One WebGL context for the page (the shared look of js/stage/look.js hands each tile a bitmap);
// a tile draws a frame only when its model, its angle or the theme changes.

import * as THREE from 'three';
import { acquireLook } from '../../stage/look.js';
import { readSceneTokens, painter, createSceneMaterials } from '../materials.js';
import { PROPS, propNames, makeProp, toObject, TRIANGLE_BUDGET } from './index.js';
import { buildPlace, placeObject, placeNames, contactShadows } from '../places/index.js';

const query = new URLSearchParams(location.search);
const only = (query.get('only') ?? '').split(',').filter(Boolean);
const grid = document.getElementById('grid');
const foot = document.getElementById('foot');
if (query.get('big')) document.getElementById('sheet').classList.add('ps--big');

const look = acquireLook();
let tokens = readSceneTokens();
let paint = painter(tokens);
const mats = createSceneMaterials(tokens);
const cards = [];
const state = { turn: query.get('turn') === '1', strokes: query.get('strokes') !== '0', place: query.get('place') ?? '' };
// ?only=flame:burner pins a card to one variant; ?set=glow:0.2,height:1 sets channels on every card that has them
const preset = Object.fromEntries((query.get('set') ?? '').split(',').filter(Boolean).map((kv) => kv.split(':')).map(([k, v]) => [k, Number(v)]));

const SVG = 'http://www.w3.org/2000/svg';
const el = (tag, cls, text) => { const node = document.createElement(tag); if (cls) node.className = cls; if (text !== undefined) node.textContent = text; return node; };

// The stock glyph the relief card shows: a pair of scales, as a model would write one.
const SCALES = { shapes: [
  { t: 'rect', at: [50, 88], size: [44, 8], tone: 'd', fill: 'solid' }, { t: 'rect', at: [50, 52], size: [5, 66], tone: 'd', fill: 'wash' },
  { t: 'path', pts: [[12, 24], [50, 16], [88, 24], [88, 28], [50, 21], [12, 28]], tone: 'c', fill: 'solid' }, { t: 'circle', at: [50, 18], size: [10, 10], tone: 'a', fill: 'solid' },
  { t: 'line', pts: [[14, 27], [6, 56]], tone: 'ink' }, { t: 'line', pts: [[14, 27], [24, 56]], tone: 'ink' }, { t: 'line', pts: [[86, 27], [76, 62]], tone: 'ink' }, { t: 'line', pts: [[86, 27], [96, 62]], tone: 'ink' },
  { t: 'path', pts: [[3, 56], [27, 56], [22, 64], [8, 64]], tone: 'c', fill: 'hatch' }, { t: 'path', pts: [[73, 62], [99, 62], [93, 70], [79, 70]], tone: 'c', fill: 'hatch' },
  { t: 'dots', pts: [[12, 52], [18, 52]], size: [6, 6], tone: 'a' },
] };

const OWN_CARDS = ['organelle:thylakoid', 'organelle:cristae', 'mountain:fault', 'database:table', 'beaker:ladle', 'coin-stack:weights', 'coin-stack:slips'];

function entries() {
  const list = [];
  for (const name of propNames) {
    const variants = PROPS[name].variants ?? [null];
    list.push({ name, key: name, family: PROPS[name].family, variants, p: {} });
  }
  // variants that are other objects (round 4: the cut organelles and the props the lessons asked for) have cards of their own
  if (only.length === 0) for (const item of OWN_CARDS) { const [name, variant] = item.split(':'); list.push({ name, key: item, family: PROPS[name].family, variants: [variant], p: { count: 6 } }); }
  // a pinned variant is a card of its own, after the library
  for (const item of only.filter((o) => o.includes(':'))) { const [name, variant] = item.split(':'); if (PROPS[name]) list.push({ name, key: item, family: PROPS[name].family, variants: [variant], p: {} }); }
  list.push({ name: 'relief', key: 'relief', family: 'relief (fallback)', variants: [null], p: { glyph: SCALES, label: 'Scales' } });
  return only.length > 0 ? list.filter((e) => only.includes(e.key)) : list;
}

function drawSketch(svg, model) {
  const { lines, box } = model.sketch();
  const pad = Math.max(box[2] - box[0], box[3] - box[1]) * 0.08;
  const side = Math.max(box[2] - box[0], box[3] - box[1]) + pad * 2;
  const [cx, cy] = [(box[0] + box[2]) / 2, (box[1] + box[3]) / 2];
  svg.setAttribute('viewBox', `${(cx - side / 2).toFixed(4)} ${(-cy - side / 2).toFixed(4)} ${side.toFixed(4)} ${side.toFixed(4)}`);
  const byPart = new Map();
  for (const line of lines) {
    const d = line.pts.map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${x.toFixed(4)} ${(-y).toFixed(4)}`).join('');
    byPart.set(line.part, (byPart.get(line.part) ?? '') + d);
  }
  svg.replaceChildren(...[...byPart].map(([id, d]) => { const path = document.createElementNS(SVG, 'path'); path.setAttribute('d', d); path.dataset.part = id; const title = document.createElementNS(SVG, 'title'); title.textContent = id; path.append(title); return path; }));
  return lines.length;
}

function makeCard(entry) {
  const card = el('article', 'ps__card');
  const head = el('div', 'ps__name');
  const title = el('strong', '', entry.key);
  const info = el('span');
  head.append(title, info);
  const tile3 = el('figure', 'ps__tile');
  const tile2 = el('figure', 'ps__tile');
  const svg = document.createElementNS(SVG, 'svg');
  svg.setAttribute('class', 'ps__sketch');
  svg.setAttribute('role', 'img');
  svg.setAttribute('aria-label', `Sketch of ${entry.name}`);
  tile2.append(svg, el('figcaption', '', 'sketch (cabinet oblique)'));
  const view = look.createView();
  tile3.append(view.canvas, el('figcaption', '', 'model'));
  const controls = el('div', 'ps__channels');
  card.append(head, tile3, tile2, controls);
  grid.append(card);

  const camera = new THREE.PerspectiveCamera(26, 1, 0.05, 60);
  camera.up.set(0, 0, 1);
  view.camera = camera;
  const pivot = new THREE.Group();
  view.scene.add(pivot);
  const c = { entry, card, view, camera, pivot, model: null, object: null, yaw: 0, variant: entry.variants[0], visible: true, ms: 0, sketchLines: 0 };

  const frame = () => {
    const b = c.model.bounds;
    const centre = b.getCenter(new THREE.Vector3());
    const r = b.getSize(new THREE.Vector3()).length() / 2;
    const dist = (r / Math.sin((camera.fov * Math.PI) / 360)) * 1.02;
    const [az, elv] = [(32 * Math.PI) / 180, (24 * Math.PI) / 180];
    pivot.position.set(0, 0, 0);
    camera.position.set(centre.x + dist * Math.sin(az) * Math.cos(elv), centre.y - dist * Math.cos(az) * Math.cos(elv), centre.z + dist * Math.sin(elv));
    camera.lookAt(centre);
    c.centre = centre;
  };
  const spin = () => { pivot.rotation.z = c.yaw; view.invalidate(); };

  let sketchTimer = 0;
  const resketch = () => { clearTimeout(sketchTimer); sketchTimer = setTimeout(() => { c.sketchLines = drawSketch(svg, c.model); }, 60); };

  c.build = () => {
    const t0 = performance.now();
    if (c.object) { pivot.clear(); c.model.dispose(); }
    c.model = makeProp(entry.name, { ...entry.p, variant: c.variant ?? undefined }, { paint });
    c.object = toObject(c.model, mats);
    c.object.children[0].onBeforeRender = (renderer) => { const size = renderer.getDrawingBufferSize(new THREE.Vector2()); mats.setView(size.x, size.y, size.x / Math.max(1, view.stats.width)); };
    c.object.children.forEach((o) => { if (o.userData.strokes) o.visible = state.strokes; });
    pivot.add(c.object);
    const f = c.model.footprint;
    if (!state.place) {
      // every prop stands on one soft contact shadow, as it does in a scene
      const blob = new THREE.Mesh(contactShadows([{ x: 0, y: 0, w: f.w, d: f.d }]), mats.shadow);
      blob.renderOrder = -1;
      pivot.add(blob);
    } else {
      const place = buildPlace(state.place, { radius: Math.max(2.2, Math.max(f.w, f.d) * 2), clear: [{ x: 0, y: 0, r: Math.max(f.w, f.d) / 2 }] }, paint);
      pivot.add(placeObject(place, mats, [{ x: 0, y: 0, w: f.w, d: f.d }]));
    }
    c.ms = performance.now() - t0;
    frame();
    const over = c.model.triangles > TRIANGLE_BUDGET;
    info.textContent = `${entry.family} · ${c.model.triangles} tris · 2 calls + strokes · ${c.ms.toFixed(0)} ms`;
    info.classList.toggle('ps__fail', over);
    controls.replaceChildren();
    if (entry.variants.length > 1) {
      const select = el('select');
      for (const v of entry.variants) { const o = el('option', '', v); o.selected = v === c.variant; select.append(o); }
      select.addEventListener('change', () => { c.variant = select.value; c.build(); });
      controls.append(el('span', '', 'variant'), select);
    }
    for (const [name, value] of Object.entries(preset)) if (c.model.ranges[name]) c.model.set(name, value);
    for (const [name, [min, max, first]] of Object.entries(c.model.ranges)) {
      const initial = c.model.ranges[name] && Number.isFinite(preset[name]) ? preset[name] : first;
      const input = el('input');
      Object.assign(input, { type: 'range', min: String(min), max: String(max), step: String(Number.isInteger(max) && max > 2 && name === 'count' ? 1 : (max - min) / 200), value: String(initial) });
      input.setAttribute('aria-label', `${entry.name} ${name}`);
      input.dataset.channel = name;
      const out = el('span', '', Number(initial).toFixed(2));
      input.addEventListener('input', () => { c.model.set(name, Number(input.value)); out.textContent = Number(input.value).toFixed(2); view.invalidate(); resketch(); });
      controls.append(el('span', '', name), input, out);
    }
    c.sketchLines = drawSketch(svg, c.model);
    spin();
  };

  const size = () => { const w = Math.round(tile3.clientWidth); if (w > 0) view.resize(w, w); };
  new ResizeObserver(size).observe(tile3);
  // drag to turn
  tile3.addEventListener('pointerdown', (e) => {
    tile3.setPointerCapture(e.pointerId);
    let last = e.clientX;
    const move = (ev) => { c.yaw += (ev.clientX - last) * 0.012; last = ev.clientX; spin(); };
    const up = () => { tile3.removeEventListener('pointermove', move); tile3.removeEventListener('pointerup', up); };
    tile3.addEventListener('pointermove', move);
    tile3.addEventListener('pointerup', up);
  });
  new IntersectionObserver(([hit]) => { c.visible = hit.isIntersecting; if (c.visible && state.turn) startTurn(c); }).observe(card);
  c.build();
  size();
  return c;
}

function startTurn(c) {
  if (c.turning) return;
  c.turning = true;
  let before = performance.now();
  c.view.animate((now) => {
    if (!state.turn || !c.visible) { c.turning = false; return false; }
    c.yaw += ((now - before) / 1000) * 0.6;
    before = now;
    c.model.animate?.(c.model, now / 1000); // idle motion a prop brings with it (a flame's flicker)
    c.pivot.rotation.z = c.yaw;
    return true;
  });
}

function report() {
  const tris = cards.reduce((n, c) => n + c.model.triangles, 0);
  const ms = cards.reduce((n, c) => n + c.ms, 0);
  const worst = cards.reduce((a, c) => (c.model.triangles > a.model.triangles ? c : a), cards[0]);
  foot.textContent = `${cards.length} props · ${tris} triangles in all · heaviest ${worst.entry.name} at ${worst.model.triangles} (budget ${TRIANGLE_BUDGET}) · built in ${ms.toFixed(0)} ms · one WebGL context · frames drawn: ${cards.reduce((n, c) => n + c.view.stats.frames, 0)}`;
  document.documentElement.dataset.sheet = 'ready';
}

// build a few cards per frame so the page stays responsive
const queue = entries();
let lastFamily = '';
function pump() {
  const t0 = performance.now();
  while (queue.length > 0 && performance.now() - t0 < 10) {
    const entry = queue.shift();
    if (entry.family !== lastFamily) { lastFamily = entry.family; grid.append(el('h2', 'ps__family', entry.family)); }
    try { cards.push(makeCard(entry)); } catch (err) { grid.append(el('p', 'ps__fail', `${entry.name}: ${err.message}`)); }
  }
  if (queue.length > 0) requestAnimationFrame(pump); else requestAnimationFrame(() => requestAnimationFrame(report));
}
pump();

const turnBox = document.getElementById('turn');
turnBox.checked = state.turn;
turnBox.addEventListener('change', () => { state.turn = turnBox.checked; if (state.turn) cards.filter((c) => c.visible).forEach(startTurn); });
document.getElementById('strokes').addEventListener('change', (e) => { state.strokes = e.target.checked; for (const c of cards) { c.object.children.forEach((o) => { if (o.userData.strokes) o.visible = state.strokes; }); c.view.invalidate(); } });
const placeSelect = document.getElementById('place');
for (const name of placeNames) placeSelect.append(el('option', '', name));
placeSelect.value = state.place;
placeSelect.addEventListener('change', () => { state.place = placeSelect.value; for (const c of cards) c.build(); });
document.getElementById('theme').addEventListener('click', () => {
  const root = document.documentElement;
  root.dataset.theme = root.dataset.theme === 'night' ? 'day' : 'night';
});
// the look rebuilds its own materials on a theme change; ours follow, and every model is repainted
new MutationObserver(() => { tokens = readSceneTokens(); paint = painter(tokens); mats.retint(tokens); for (const c of cards) c.build(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

// for tests and measurements
globalThis.__sheet = { cards, mats, look, state };

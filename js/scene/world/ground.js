// What the scene stands on (critic round 4, change 10): the page the sketches lie on is painted as the
// place's own ground at low contrast (a bench top, a desk, a cell's interior, a field) and runs into the
// place round it, so a frame is ground and props to the edges, not objects on a big white gridded sheet.
// Only the chart place keeps squared paper; a desk or a bench keeps a few faint planks of grain.
//
//   groundLook(env) -> { material, tone, pattern: 'grid' | 'planks' | 'none', margin: boolean }   pure
//   pagePattern(rect, pattern, pitch) -> number[]   flat line pairs [x0, y0, 0, x1, y1, 0, ...]  pure
//   buildGround({ scene, libs, mats, paint, seed, actors, homes, ribbonBase, root, faults, owned }) ->
//     { page, unit, span, tallest, place, backdrop, wall, ribbonVertices }

import * as THREE from 'three';
import { stream } from '../../core/util/rng.js';
import { ribbonGeometry } from '../lift/ribbons.js';
import { CABINET } from '../lift/phases.js';

/** Each place's floor, as a material and a pale tone of js/scene/materials.js: the page takes it on. */
const LOOKS = Object.freeze({
  desk: { material: 'card', tone: 'c-wash-2', pattern: 'planks', margin: false },
  lab: { material: 'card', tone: 'c-wash-2', pattern: 'planks', margin: false },
  board: { material: 'card', tone: 'd-wash-2', pattern: 'planks', margin: false },
  micro: { material: 'paper', tone: 'b-wash', pattern: 'none', margin: false },
  field: { material: 'paper', tone: 'e-wash-2', pattern: 'none', margin: false },
  water: { material: 'paper', tone: 'b-wash', pattern: 'none', margin: false },
  sky: { material: 'paper', tone: 'd-wash', pattern: 'none', margin: false },
  cosmos: { material: 'stone', tone: 'd-wash-2', pattern: 'none', margin: false },
  forum: { material: 'card', tone: 'c-wash-2', pattern: 'none', margin: false }, // the hall's boards (places, settings): one tone, no sheet edge
  chart: { material: 'paper', tone: null, pattern: 'grid', margin: true },
});

/** @param {string} env a place name @returns {{ material: string, tone: string|null, pattern: string, margin: boolean }} */
export function groundLook(env) {
  return LOOKS[env] ?? LOOKS.desk;
}

/**
 * Faint lines on the page: a square grid (chart paper), planks of grain running across (desk, bench), or none.
 * @param {number[]} rect [x0, x1, y0, y1] @param {string} pattern @param {number} pitch
 * @returns {number[]}
 */
export function pagePattern([x0, x1, y0, y1], pattern, pitch) {
  const pts = [];
  if (pattern === 'grid') {
    for (let x = x0 + pitch; x < x1 - pitch * 0.3; x += pitch) pts.push(x, y0, 0, x, y1, 0);
    for (let y = y0 + pitch; y < y1 - pitch * 0.3; y += pitch) pts.push(x0, y, 0, x1, y, 0);
  } else if (pattern === 'planks') {
    // boards three grid squares wide, with a butt joint now and then: grain, not squares
    const board = pitch * 3;
    let k = 0;
    for (let y = y0 + board; y < y1 - board * 0.3; y += board, k += 1) {
      pts.push(x0, y, 0, x1, y, 0);
      const x = x0 + (x1 - x0) * (((k * 0.618) % 1) * 0.8 + 0.1);
      pts.push(x, y, 0, x, Math.min(y1, y + board), 0);
    }
  }
  return pts;
}

export function buildGround({ scene, libs, mats, paint, seed, actors, homes, ribbonBase, root, faults, owned }) {
  // ---- the page: the floor of the scene, large enough for every sketch lying flat on it
  let x0 = Infinity; let x1 = -Infinity; let y0 = Infinity; let y1 = -Infinity; let tallest = 0;
  for (const a of actors.values()) {
    const { min, max } = a.box;
    const h = homes[a.id].pos;
    const depth = max[1] - min[1];
    x0 = Math.min(x0, h[0] + min[0]); x1 = Math.max(x1, h[0] + max[0] + depth * CABINET[0]);
    y0 = Math.min(y0, h[1] + min[1]); y1 = Math.max(y1, h[1] + min[1] + Math.max(depth, max[2] + depth * CABINET[1] + h[2]));
    tallest = Math.max(tallest, max[2] + h[2]);
  }
  if (!Number.isFinite(x0)) { x0 = -1; x1 = 1; y0 = -1; y1 = 1; tallest = 1; }
  const span = Math.max(x1 - x0, y1 - y0);
  const margin = span * 0.09;
  const page = { cx: (x0 + x1) / 2, cy: (y0 + y1) / 2, w: x1 - x0 + margin * 2, d: y1 - y0 + margin * 2 };
  const unit = span / 100; // one hundredth of the scene: the scale for skins, shadows, rings
  const env = scene.place?.env ?? 'desk';
  const look = groundLook(env);
  const sheet = libs.kit.box(page.w, page.d, unit * 0.9, { over: 0 }).at(page.cx, page.cy, -unit * 0.9);
  const inset = margin * 0.45;
  const [px0, px1, py0, py1] = [page.cx - page.w / 2 + inset, page.cx + page.w / 2 - inset, page.cy - page.d / 2 + inset, page.cy + page.d / 2 - inset];
  const pageModel = libs.model.assemble('page', { parts: [{ id: 'sheet', solid: sheet.geometry, strokes: [], material: look.material, tone: look.tone }] }, paint);
  const pageMesh = new THREE.Mesh(pageModel.geometry, mats.toon);
  pageMesh.name = 'page';
  // the place's ground has no hull: the page is part of it, so its edge is not drawn as the edge of a sheet
  if (look.margin) pageMesh.add(new THREE.Mesh(pageModel.geometry, mats.hull));
  root.add(pageMesh);
  owned.push(pageModel.geometry);
  // a ruled margin only on chart paper; elsewhere the rule lies there unseen (the lift host shows or hides it with the ground)
  const ruleGeo = ribbonGeometry([{ points: [[px0, py0, 0], [px1, py0, 0], [px1, py1, 0], [px0, py1, 0]], closed: true, w: 0.55 }], { size: span, rng: stream(`${seed}/page`).next, budget: 600 });
  const rule = new THREE.Mesh(ruleGeo.geometry, ribbonBase.material(0, unit * 0.2));
  rule.material.uniforms.uAll.value = 1; // not a lifted drawing: it lies where it is
  rule.material.uniforms.uAlpha.value = look.margin ? 0.45 : 0;
  rule.visible = look.margin;
  rule.frustumCulled = false;
  rule.raycast = () => {};
  root.add(rule);
  owned.push(ruleGeo.geometry, rule.material);
  const lines = pagePattern([px0, px1, py0, py1], look.pattern, span / 16);
  if (lines.length > 0) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(lines), 3));
    const grid = new THREE.LineSegments(g, mats.faint ?? mats.stroke);
    grid.position.z = unit * 0.05;
    grid.renderOrder = -1;
    grid.frustumCulled = false;
    grid.raycast = () => {};
    root.add(grid);
    owned.push(g);
  }

  // ---- the place round the page (js/scene/places): ground, clutter kept clear of the actors, backdrop
  let place = null;
  let backdrop = null;
  let wall = null; // the setting's back wall: drawn only while the camera is in front of it
  if (typeof libs.places?.buildPlace === 'function' && typeof libs.places?.placeObject === 'function') {
    const radius = Math.max(page.w / 1.24, page.d / 0.92) * 1.1;
    const clear = [...actors.values()].map((a) => ({ x: homes[a.id].pos[0] - page.cx, y: homes[a.id].pos[1] - page.cy, r: a.footprint.r }));
    const opts = { seed: `${seed}/place`, radius, clear, scale: scene.place?.scale, time: scene.place?.time, stage: { w: page.w, d: page.d, h: tallest } };
    for (const name of [env, 'desk']) {
      try {
        place = libs.places.buildPlace(name, opts, paint);
        const obj = libs.places.placeObject(place, mats, []);
        obj.position.set(page.cx, page.cy, -unit * 0.9 - 0.012);
        root.add(obj);
        wall = obj.children.find((c) => c.userData.wall) ?? null;
        backdrop = place.backdrop ?? null;
        if (name !== env) faults.push({ code: 'place-unbuilt', message: `Place "${env}" is not built yet; the desk stands in` });
        break;
      } catch (err) {
        place = null;
        if (name === 'desk') faults.push({ code: 'place-failed', message: err instanceof Error ? err.message : String(err) });
      }
    }
  }
  return { page, unit, span, tallest, place, backdrop, wall, ribbonVertices: ruleGeo.vertices };
}

/**
 * Lipid bilayer patch in nanometres. Parametric (no single ground-truth structure), true proportions:
 * phosphate planes 3.9 nm apart, hydrophobic core about 3.0 nm, about 0.64 nm² per lipid.
 * Lipids standing where a seated body is are absent while that body is present, and only then.
 *
 * params { x0, x1, z0, z1, seed? }; ctx.neighbours [{ id, points: [[x, z], ...] }] in this part's frame.
 */
import * as THREE from '../../../vendor/three/three.module.js';
import { ball, merge, mesh } from '../_prim/index.js';
import { rng } from '../../look/noise.js';
import { HEAD_Y, SPACING, regionsFor, stripFor } from './ports.js';
import { bendPoint, bendAngle } from '../../stage2/lifts/close.js';
import { buildMembraneDiagram } from '../looks/membrane-diagram.js';
import { createLayers } from '../looks/layers.js';

const CLEARANCE_NM = 0.62;
const JITTER_NM = 0.16;
/** More lipids than this is a typo in the patch size, not a membrane (S0 draws about 300). */
export const MAX_SPOTS = 6000;
const RIM_REACH = SPACING * 1.5;
export const HEAD_SIDES = 7;
export const HEAD_BANDS = 4;

function checkParams(params) {
  for (const key of ['x0', 'x1', 'z0', 'z1']) {
    if (!Number.isFinite(params[key])) throw new RangeError(`bilayer ${key} must be a finite number, got ${params[key]}`);
  }
  if (params.seed !== undefined && !Number.isFinite(params.seed)) throw new RangeError(`bilayer seed must be a finite number, got ${params.seed}`);
  if (!(params.x1 > params.x0 && params.z1 > params.z0)) throw new RangeError('bilayer needs x1 > x0 and z1 > z0');
  const across = (a, b) => Math.max(0, Math.ceil((b - a - SPACING / 2) / SPACING));
  const spots = 2 * across(params.x0, params.x1) * across(params.z0, params.z1);
  if (spots > MAX_SPOTS) throw new RangeError(`bilayer patch would hold ${spots} lipids (spots); the limit is ${MAX_SPOTS}`);
}

/** Buckets of the seated-body spots, so "is any owned spot near this one" looks at nine buckets, not at all spots. */
function ownedGrid(spots) {
  const buckets = new Map();
  const key = (side, i, j) => `${side}:${i}:${j}`;
  for (const b of spots) {
    if (b.owner === null) continue;
    const k = key(b.side, Math.floor(b.x / RIM_REACH), Math.floor(b.z / RIM_REACH));
    if (!buckets.has(k)) buckets.set(k, []);
    buckets.get(k).push(b);
  }
  return (a) => {
    const found = [];
    const ci = Math.floor(a.x / RIM_REACH);
    const cj = Math.floor(a.z / RIM_REACH);
    for (let i = ci - 1; i <= ci + 1; i += 1) {
      for (let j = cj - 1; j <= cj + 1; j += 1) {
        for (const b of buckets.get(key(a.side, i, j)) ?? []) if (Math.hypot(a.x - b.x, a.z - b.z) < RIM_REACH) found.push(b.owner);
      }
    }
    return found;
  };
}

function tailGeometry() {
  const strand = (dx, k) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3([
    new THREE.Vector3(dx, -0.3, 0), new THREE.Vector3(dx * 1.2, -0.75, k), new THREE.Vector3(dx * 0.7, -1.25, -k), new THREE.Vector3(dx * 1.1, -1.82, k * 0.5),
  ]), 4, 0.075, 3, false);
  return merge([strand(-0.13, 0.06), strand(0.13, -0.05)]);
}

function layout(params, neighbours) {
  const next = rng(params.seed ?? 42);
  const spots = [];
  for (const side of [1, -1]) {
    for (let x = params.x0 + SPACING / 2; x < params.x1; x += SPACING) {
      for (let z = params.z0 + SPACING / 2; z < params.z1; z += SPACING) {
        const px = x + (next() - 0.5) * JITTER_NM;
        const pz = z + (next() - 0.5) * JITTER_NM;
        const owner = neighbours.find((n) => n.points.some(([nx, nz]) => Math.hypot(px - nx, pz - nz) < CLEARANCE_NM))?.id ?? null;
        const edge = z > params.z1 - SPACING * 1.05 || x > params.x1 - SPACING * 1.05 || x < params.x0 + SPACING * 1.05;
        spots.push({ x: px, y: side * (HEAD_Y + (next() - 0.5) * 0.14), z: pz, side, owner, edge, turn: next() * Math.PI * 2 });
      }
    }
  }
  // Tails are drawn only where they can be seen: on the cut edges and round the hole a body leaves.
  const nearOwners = ownedGrid(spots);
  for (const a of spots) {
    a.rimOwners = a.owner === null ? [...new Set(nearOwners(a))] : [];
    a.rim = a.rimOwners.length > 0;
  }
  return spots;
}

export function build(ctx, params) {
  checkParams(params);
  const spots = layout(params, ctx.neighbours ?? []);
  const group = new THREE.Group();
  // Seven sides and four bands: seen edge-on (the diagram pose, most frames) a head keeps the eight-sided
  // outline four bands give, and seen straight down (a slab section read along the membrane normal) it is
  // seven-sided, not a hexagon tile. Three bands would make it a hexagon edge-on. The six triangles a
  // head costs more than before are taken back from the tails (three sides each, below).
  const heads = new THREE.InstancedMesh(ball(0.36, HEAD_SIDES, HEAD_BANDS), ctx.mat('lipidHead'), spots.length);
  // Tails are only ever seen on a cut edge or round the hole a body leaves: only those spots get one.
  const tailed = spots.filter((s) => s.edge || s.rim);
  const tails = new THREE.InstancedMesh(tailGeometry(), ctx.mat('lipidTail'), Math.max(1, tailed.length));
  heads.castShadow = false;
  heads.receiveShadow = true;
  tails.receiveShadow = true;
  // The lipid-by-lipid look is the real layer; the strip's diagram (looks/membrane-diagram.js) stands beside it.
  const real = new THREE.Group();
  real.name = 'real';
  real.add(heads, tails);
  group.add(real);
  // In the diagram the membrane is seen edge-on: only the row of heads at the cut edge shows its outline,
  // the rows behind it are hidden by it. So the line is drawn for that row alone (a fifth of the heads).
  // `rowAtCut` is never drawn itself (no layer): it carries the row's places for its line.
  const cutRow = spots.filter((s) => s.z > params.z1 - SPACING * 1.05);
  const rowAtCut = new THREE.InstancedMesh(heads.geometry, heads.material, Math.max(1, cutRow.length));
  rowAtCut.layers.disableAll();
  rowAtCut.raycast = () => {};
  real.add(rowAtCut);
  ctx.line.outline(rowAtCut, 0xe2b184, 1.1, false);
  const diagram = buildMembraneDiagram(ctx, params, HEAD_Y, ctx.neighbours, ctx.bodyId ?? 'membrane');
  group.add(diagram.group);
  const layers = createLayers({ real, realMaterials: [heads.material, tails.material], diagram, hasReal: true });
  const d = new THREE.Object3D();

  let shown = new Set();
  let bend = null;
  const turn = new THREE.Quaternion();
  const Z = new THREE.Vector3(0, 0, 1);

  /** Stand every lipid where it belongs for the bodies present and the bend of the strip (the `close` lift). */
  function layoutNow() {
    spots.forEach((s, i) => {
      const here = s.owner === null || !shown.has(s.owner);
      const at = bend ? bendPoint([s.x, s.y, s.z], bend) : [s.x, s.y, s.z];
      turn.setFromAxisAngle(Z, bend ? bendAngle(s.x, bend) : 0);
      d.position.set(at[0], at[1], at[2]);
      d.rotation.set(0, 0, 0);
      d.scale.setScalar(here ? 1 : 0.0001);
      d.updateMatrix();
      heads.setMatrixAt(i, d.matrix);
    });
    cutRow.forEach((s, i) => {
      const here = s.owner === null || !shown.has(s.owner);
      const at = bend ? bendPoint([s.x, s.y, s.z], bend) : [s.x, s.y, s.z];
      d.position.set(at[0], at[1], at[2]);
      d.rotation.set(0, 0, 0);
      d.scale.setScalar(here ? 1 : 0.0001);
      d.updateMatrix();
      rowAtCut.setMatrixAt(i, d.matrix);
    });
    rowAtCut.instanceMatrix.needsUpdate = true;
    tailed.forEach((s, i) => {
      const here = s.owner === null || !shown.has(s.owner);
      const rim = s.rim && s.rimOwners.some((owner) => shown.has(owner));
      const at = bend ? bendPoint([s.x, s.y, s.z], bend) : [s.x, s.y, s.z];
      turn.setFromAxisAngle(Z, bend ? bendAngle(s.x, bend) : 0);
      d.position.set(at[0], at[1], at[2]);
      d.rotation.set(s.side > 0 ? 0 : Math.PI, s.turn, 0);
      d.quaternion.premultiply(turn);
      d.scale.setScalar(here && (s.edge || rim) ? 1 : 0.0001);
      d.updateMatrix();
      tails.setMatrixAt(i, d.matrix);
    });
    heads.instanceMatrix.needsUpdate = true;
    tails.instanceMatrix.needsUpdate = true;
    diagram.layout(shown, bend);
  }

  /** Called by the stage whenever the set of present bodies changes. */
  function onShow(present) { shown = present; layoutNow(); }
  onShow(new Set());
  return {
    group, onShow, anchor: [params.x0 + 1.5, HEAD_Y + 0.8, params.z1], unclipped: true,
    /** The membrane as a strip: what a `close` lift bends, and which side of it a point is on. */
    strip: stripFor(params),
    regions: regionsFor(params),
    /** Two looks (docs/research/44): the strip's diagram and its lipid-by-lipid model; no structure stands behind the model. */
    look: {
      realism: layers.get,
      effective: layers.effective,
      set(r) { diagram.retheme(); return layers.set(r); },
      info: () => ({ real: true, diagram: true, basis: 'model', source: { name: 'membrane', source: '', licence: '', state: '', thicknessNm: 2 * HEAD_Y }, realism: layers.get(), effective: layers.effective() }),
    },
    dispose() { for (const m of diagram.materials) ctx.release?.(m); },
    /** Curl the strip (lifts/close.js bendOf), or lay it flat again (null). */
    setBend(next) { bend = next && next.u > 1e-4 ? next : null; layoutNow(); },
  };
}

/**
 * The diagram look of the bilayer: the textbook strip (docs/rebuild/look/probe-2d/glyphs.js `membrane`): a
 * pale band for the hydrophobic core, a row of round heads outlined in ink on each face, two tails under each
 * head. Drawn on the strip's front face, same extent, same head planes as the lipid-by-lipid look, with a hole
 * where a seated body is, and bent with the strip by the `close` lift. Units: nanometres.
 */
import * as THREE from '../../../vendor/three/three.module.js';
import { rbox, disc } from '../_prim/index.js';
import { bendPoint, bendAngle } from '../../stage2/lifts/close.js';
import { colourOf, fillOf, themeKey } from './palette.js';

/** The pale core band is the field the lipids stand in (a wash, as the older figure's strip); every drawn shape on it meets 3:1. */
const colourFor = (role) => (role === 'lipidCore' ? colourOf(role) : fillOf(role));

const SLICE_NM = 1;          // the core band is drawn in slices this wide, so a bend can curl it
const HEAD_PITCH_NM = 1.25;
const HEAD_R = 0.46;
const RING_R = 0.56;
const TAIL_W = 0.09;
const TAIL_GAP = 0.17;
const FRONT_EPS = 0.02;

/** x ranges (nm) a seated body takes out of the strip: [{ id, x0, x1 }]. */
export function holesOf(neighbours, rim = 0.5) {
  return (neighbours ?? []).filter((n) => n.points.length).map((n) => {
    const xs = n.points.map((p) => p[0]);
    return { id: n.id, x0: Math.min(...xs) - rim, x1: Math.max(...xs) + rim };
  });
}

/**
 * @returns {{ group: THREE.Group, materials: THREE.Material[], layout: (shown: Set<string>, bend: object|null) => void, retheme: () => void }}
 */
export function buildMembraneDiagram(ctx, params, headY, neighbours, owner) {
  const group = new THREE.Group();
  group.name = 'diagram';
  const holes = holesOf(neighbours);
  const depth = params.z1 - params.z0;
  const front = params.z1 + FRONT_EPS;
  const sliceXs = [];
  for (let x = params.x0 + SLICE_NM / 2; x < params.x1; x += SLICE_NM) sliceXs.push(x);
  const headXs = [];
  for (let x = params.x0 + HEAD_PITCH_NM / 2; x < params.x1; x += HEAD_PITCH_NM) headXs.push(x);
  const mat = (role, key) => {
    const m = ctx.mat('protein', { colour: colourFor(role), owner: `${owner}:diagram:${key}` });
    m.userData.unclipped = true;   // a drawing: the stage's section does not cut it
    return m;
  };
  const kinds = [
    { key: 'core', role: 'lipidCore', geometry: rbox(SLICE_NM, headY * 1.5, depth, 0.04, 1), xs: sliceXs, at: () => [[0, 0, params.z0 + depth / 2]], order: 2 },
    { key: 'ring', role: 'ink', geometry: disc(RING_R, 20), xs: headXs, at: () => [[0, headY, front], [0, -headY, front]], order: 3 },
    { key: 'head', role: 'lipidHead', geometry: disc(HEAD_R, 20), xs: headXs, at: () => [[0, headY, front + 0.01], [0, -headY, front + 0.01]], order: 4 },
    { key: 'tail', role: 'ink', geometry: rbox(TAIL_W, headY * 0.72, TAIL_W, 0.03, 1), xs: headXs, order: 4,
      at: () => [-TAIL_GAP, TAIL_GAP].flatMap((dx) => [[dx, headY * 0.5, front + 0.01], [dx, -headY * 0.5, front + 0.01]]) },
  ].map((k) => ({ ...k, offsets: k.at(), material: mat(k.role, k.key) }));
  for (const k of kinds) {
    k.mesh = new THREE.InstancedMesh(k.geometry, k.material, k.xs.length * k.offsets.length);
    k.mesh.renderOrder = k.order;
    k.mesh.raycast = () => {};
    k.mesh.frustumCulled = false;
    group.add(k.mesh);
  }
  const d = new THREE.Object3D();
  const turn = new THREE.Quaternion();
  const Z = new THREE.Vector3(0, 0, 1);
  const held = (x, shown) => holes.some((h) => shown.has(h.id) && x >= h.x0 && x <= h.x1);

  function layout(shown, bend) {
    for (const k of kinds) {
      let i = 0;
      for (const x of k.xs) {
        for (const [dx, y, z] of k.offsets) {
          const at = bend ? bendPoint([x + dx, y, z], bend) : [x + dx, y, z];
          turn.setFromAxisAngle(Z, bend ? bendAngle(x, bend) : 0);
          d.position.set(...at);
          d.quaternion.copy(turn);
          d.scale.setScalar(held(x, shown) ? 0.0001 : 1);
          d.updateMatrix();
          k.mesh.setMatrixAt(i, d.matrix);
          i += 1;
        }
      }
      k.mesh.instanceMatrix.needsUpdate = true;
    }
  }
  let theme = themeKey();
  const paint = () => { for (const k of kinds) { const c = colourFor(k.role); k.material.color.setHex(c); k.material.emissive.setHex(c); } };
  paint();
  return {
    group, layout, materials: kinds.map((k) => k.material),
    retheme() { const now = themeKey(); if (now !== theme) { theme = now; paint(); } },
  };
}

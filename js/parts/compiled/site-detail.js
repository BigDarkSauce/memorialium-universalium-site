/**
 * A named site drawn as its own atoms where the compiled part carries them (tools/parts recipe markerDetail):
 *   cluster  each atom of the cofactor at its position, coloured by element (the Mn4CaO5 cluster: four
 *            manganese, one calcium, the oxygens), in the CPK convention textbooks use
 *   pigment  each chlorophyll of the pair as its ring plane: a thin disc at the ring's centre, face-on to its
 *            normal, so the special pair reads as two stacked rings, as in a structure figure
 * Returns a THREE.Group (one named feature) or null when the marker carries no detail.
 */
import * as THREE from '../../../vendor/three/three.module.js';
import { ball, cyl } from '../_prim/index.js';

/** Element radii (nm, drawn smaller than van der Waals so the cluster's shape reads) and CPK-like colours. */
const ELEMENT = Object.freeze({
  MN: { r: 0.11, colour: 0x8a3fb0 },
  CA: { r: 0.13, colour: 0x3c9a4a },
  O: { r: 0.075, colour: 0xd23a2c },
});
const OTHER = Object.freeze({ r: 0.08, colour: 0x8a8a8a });
const RING_RADIUS_NM = 0.42;
const PIGMENT_GREEN = 0x0b4d24;
const RING_THICKNESS_NM = 0.05;

function atomsGroup(atoms, materialFor) {
  const group = new THREE.Group();
  const byEl = new Map();
  for (const a of atoms) {
    const key = ELEMENT[a.el] ? a.el : 'other';
    if (!byEl.has(key)) byEl.set(key, []);
    byEl.get(key).push(a.p);
  }
  const d = new THREE.Object3D();
  for (const [el, points] of byEl) {
    const look = ELEMENT[el] ?? OTHER;
    const m = new THREE.InstancedMesh(ball(look.r, 12, 9), materialFor(look.colour), points.length);
    points.forEach((p, i) => { d.position.set(...p); d.updateMatrix(); m.setMatrixAt(i, d.matrix); });
    m.name = `atoms-${el}`;
    m.raycast = () => {};
    group.add(m);
  }
  return group;
}

function ringsGroup(rings, materialFor, colour) {
  const group = new THREE.Group();
  const up = new THREE.Vector3(0, 1, 0);
  for (const [i, r] of rings.entries()) {
    // cyl stands on y = 0; centre it on the ring plane before it is turned to the ring's normal.
    const disc = new THREE.Mesh(cyl(RING_RADIUS_NM, RING_THICKNESS_NM, { bevel: 0.01, segments: 20 }).translate(0, -RING_THICKNESS_NM / 2, 0), materialFor(colour));
    disc.position.set(...r.c);
    disc.quaternion.setFromUnitVectors(up, new THREE.Vector3(...r.n).normalize());
    disc.name = `ring-${i}`;
    disc.raycast = () => {};
    group.add(disc);
  }
  return group;
}

/**
 * @param {object} marker a compiled marker ({ site, kind, p, atoms?, rings? })
 * @param {(colour: number) => THREE.Material} materialFor the body's own marker material for a colour
 * @param {number} colour the marker kind's colour (used for the rings)
 */
export function siteDetail(marker, materialFor, colour) {
  if (Array.isArray(marker.atoms) && marker.atoms.length) return atomsGroup(marker.atoms, materialFor);
  // Chlorophyll rings in a deep green apart from the proteins' greens, so the pair reads as pigment, not as a
  // helix end.
  if (Array.isArray(marker.rings) && marker.rings.length) return ringsGroup(marker.rings, materialFor, PIGMENT_GREEN);
  return null;
}

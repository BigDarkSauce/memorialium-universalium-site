/**
 * The cut faces of helices: where a body's own section plane (the `slice` lift) crosses a helix, the helix
 * shows one filled round face with a dark rim, in its subunit's colour, as a section is drawn in a textbook
 * plate. Sliced across, a ring of subunits is then a ring of clean faces that can be counted.
 *
 * Nothing is invented: every face stands where a helix axis of the compiled part (fitted to the deposited
 * coordinates) crosses the plane. A helix is drawn as a thin tube elsewhere; its face is drawn at about the
 * true radius of an alpha helix backbone, so neighbouring faces of a tight ring still stand apart.
 */
import * as THREE from '../../../vendor/three/three.module.js';
import { disc } from '../_prim/index.js';

/** nm. An alpha helix backbone is about 0.23 nm in radius (C-alpha); the face is a little larger so it covers the tube. */
export const FACE_NM = 0.3;
const RIM_NM = 0.38;
const RIM_DARKEN = 0.42;
const LIFT_NM = 0.012;          // the face stands this far off the plane, on the removed side, so it is never cut
const FACE_ORDER = 9000;        // after every stencil cut face, before the site marks drawn on the face
const Z = new THREE.Vector3(0, 0, 1);

/**
 * Where a polyline crosses a plane first, or null.
 * @param {number[][]} points [x, y, z] along a helix axis
 * @param {{ normal: number[], constant: number }} plane what satisfies normal . p + constant >= 0 is kept
 * @returns {number[]|null}
 */
export function crossingOf(points, plane) {
  const side = (p) => plane.normal[0] * p[0] + plane.normal[1] * p[1] + plane.normal[2] * p[2] + plane.constant;
  for (let i = 0; i + 1 < points.length; i += 1) {
    const a = side(points[i]);
    const b = side(points[i + 1]);
    if (a === b || a * b > 0) continue;
    const t = a / (a - b);
    return [0, 1, 2].map((k) => points[i][k] + (points[i + 1][k] - points[i][k]) * t);
  }
  return null;
}

/**
 * @param {{ colour: number, rotor: boolean, points: number[][] }[]} axes helix axes in the part's frame
 * @returns {{ group: THREE.Group, show: Function, hide: Function, count: () => number, dispose: Function }}
 */
export function createSectionFaces(axes) {
  const group = new THREE.Group();
  group.name = 'section-faces';
  group.visible = false;
  const max = Math.max(1, axes.length);
  const make = (radius, order) => {
    const material = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
    const mesh = new THREE.InstancedMesh(disc(radius, 20), material, max);
    mesh.renderOrder = order;
    mesh.frustumCulled = false;
    mesh.castShadow = false;
    mesh.receiveShadow = false;
    mesh.raycast = () => {};
    mesh.count = 0;
    group.add(mesh);
    return mesh;
  };
  const rims = make(RIM_NM, FACE_ORDER);
  const faces = make(FACE_NM, FACE_ORDER + 1);
  const d = new THREE.Object3D();
  const colour = new THREE.Color();
  const p = new THREE.Vector3();
  let shown = 0;
  /** Where the faces stand now, in the frame of the body's group. */
  let centres = [];

  /**
   * Stand a face at every crossing.
   * @param {THREE.Plane} plane the cut, in the frame of the body's group
   * @param {THREE.Matrix4} rotorMatrix how the rotor stands in that frame now
   */
  function show(plane, rotorMatrix) {
    const cut = { normal: plane.normal.toArray(), constant: plane.constant };
    const inverse = rotorMatrix.clone().invert();
    const rotorPlane = plane.clone().applyMatrix4(inverse);
    const rotorCut = { normal: rotorPlane.normal.toArray(), constant: rotorPlane.constant };
    d.quaternion.setFromUnitVectors(Z, plane.normal.clone().negate());
    let n = 0;
    centres = [];
    for (const axis of axes) {
      const at = crossingOf(axis.points, axis.rotor ? rotorCut : cut);
      if (!at) continue;
      p.set(...at);
      if (axis.rotor) p.applyMatrix4(rotorMatrix);
      centres.push(p.toArray());
      for (const [mesh, lift, tone] of [[rims, LIFT_NM, RIM_DARKEN], [faces, LIFT_NM * 2, 1]]) {
        d.position.copy(p).addScaledVector(plane.normal, -lift);
        d.updateMatrix();
        mesh.setMatrixAt(n, d.matrix);
        mesh.setColorAt(n, colour.setHex(axis.colour).multiplyScalar(tone));
      }
      n += 1;
    }
    for (const mesh of [rims, faces]) {
      mesh.count = n;
      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    }
    shown = n;
    group.visible = n > 0;
  }

  return {
    group, show,
    hide() { group.visible = false; shown = 0; centres = []; },
    /** The middle of every face on the cut, in the frame of the body's group: what a view of the section is framed on. */
    centres: () => centres.map((c) => [...c]),
    /** How many helix faces stand on the cut now (for tests and for the shot tool). */
    count: () => shown,
    dispose() { rims.material.dispose(); faces.material.dispose(); },
  };
}

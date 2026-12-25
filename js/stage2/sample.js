/**
 * Points of what a body draws: the camera is fitted to these, which hug the drawing far closer than the
 * corners of a box. Read-only: nothing here changes what is drawn.
 */
import * as THREE from '../../vendor/three/three.module.js';

const SAMPLES_PER_MESH = 160;
const AXES = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
/** The 26 directions of a cube's faces, edges and corners. */
const EXTREME_DIRECTIONS = [-1, 0, 1].flatMap((x) => [-1, 0, 1].flatMap((y) => [-1, 0, 1].map((z) => [x, y, z]))).filter(([x, y, z]) => x || y || z);

/** An even sample of the points, plus the outermost point along each axis and each diagonal, so no extreme is thinned away. */
function thinned(points) {
  if (points.length <= SAMPLES_PER_MESH) return points;
  const stride = Math.ceil(points.length / SAMPLES_PER_MESH);
  const keep = new Set();
  for (let i = 0; i < points.length; i += stride) keep.add(i);
  for (const [x, y, z] of EXTREME_DIRECTIONS) {
    let best = 0;
    let bestDot = -Infinity;
    for (let i = 0; i < points.length; i += 1) {
      const d = points[i].x * x + points[i].y * y + points[i].z * z;
      if (d > bestDot) { bestDot = d; best = i; }
    }
    keep.add(best);
  }
  return [...keep].map((i) => points[i]);
}

/**
 * Points of what a body draws, in world space: a thinned sample of its vertices (and of the places of its
 * instances).
 * @param {THREE.Object3D} group
 * @returns {THREE.Vector3[]}
 */
export function samplePoints(group) {
  const out = [];
  const m4 = new THREE.Matrix4();
  group.traverse((o) => {
    if (!o.isMesh || o.userData.line || !o.geometry?.attributes?.position) return;
    const position = o.geometry.attributes.position;
    if (o.isInstancedMesh) {
      // Every instance counts (the outermost lipid is the edge of the membrane), with the reach of its shape.
      if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere();
      const reach = o.geometry.boundingSphere.radius;
      const places = [];
      for (let i = 0; i < o.count; i += 1) {
        o.getMatrixAt(i, m4);
        places.push(new THREE.Vector3().setFromMatrixPosition(m4).applyMatrix4(o.matrixWorld));
      }
      for (const p of thinned(places)) for (const [x, y, z] of AXES) out.push(p.clone().add(new THREE.Vector3(x * reach, y * reach, z * reach)));
      return;
    }
    const all = [];
    for (let i = 0; i < position.count; i += 1) all.push(new THREE.Vector3().fromBufferAttribute(position, i).applyMatrix4(o.matrixWorld));
    out.push(...thinned(all));
  });
  return out;
}

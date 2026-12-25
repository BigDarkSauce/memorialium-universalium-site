/**
 * The mesh of a beta strand: the flat arrow of strand.js given a little thickness, so it reads from either side
 * and takes the toon light on its broad face. One geometry per strand; subunits.js merges them per set.
 */
import * as THREE from '../../../vendor/three/three.module.js';
import { strandRibbon } from './strand.js';

const THICKNESS_NM = 0.07;
const SAMPLES_PER_NM = 3;

/** Resample a trace into evenly spaced points along a smooth curve through it. */
function smooth(points) {
  const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)), false, 'centripetal');
  const n = Math.max(3, Math.round(curve.getLength() * SAMPLES_PER_NM));
  return curve.getSpacedPoints(n).map((v) => [v.x, v.y, v.z]);
}

/** @param {number[][]} points the strand's C-alpha trace @returns {THREE.BufferGeometry|null} */
export function strandGeometry(points) {
  if (!Array.isArray(points) || points.length < 2) return null;
  const { left, right, normals } = strandRibbon(smooth(points));
  const positions = [];
  const index = [];
  const half = THICKNESS_NM / 2;
  // Four vertices per station: top-left, top-right, bottom-right, bottom-left.
  for (let i = 0; i < left.length; i += 1) {
    const n = normals[i];
    const up = (p, k) => [p[0] + n[0] * k, p[1] + n[1] * k, p[2] + n[2] * k];
    positions.push(...up(left[i], half), ...up(right[i], half), ...up(right[i], -half), ...up(left[i], -half));
  }
  const quad = (a, b, c, d) => index.push(a, b, c, a, c, d);
  for (let i = 0; i + 1 < left.length; i += 1) {
    const a = i * 4;
    const b = a + 4;
    quad(a, b, b + 1, a + 1);       // top face
    quad(a + 3, a + 2, b + 2, b + 3); // bottom face
    // No edge faces: at 0.07 nm they are under a pixel at any stage distance, and the frame budget is tight.
  }
  quad(0, 1, 2, 3);                  // the strand's start
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setIndex(index);
  geometry.computeVertexNormals();
  return geometry;
}

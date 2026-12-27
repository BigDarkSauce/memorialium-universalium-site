// The drawn lipids seen from above: probe-real's lipid (a round head on each face, two wavy tails to the middle, the same colours and
// sizes as 3d/model.js buildBilayer) set on a triangular lattice 0.9 nm apart all round the channel, out to 3.5 nm past its widest
// atom, left open wherever a protein atom stands in the membrane band (0.55 nm clearance, as model.js). The side views keep the
// 2D proof's single row (model.js); this patch is for the view along the axis, where one row would read as a strip.
import * as THREE from 'three';
import { tube } from '../probe-real/3d/geo.js';
import { faceAt } from './kcsa.mjs';

const HEAD = '#e3b877'; const TAIL = '#b98f4a'; const RIM = '#8f6c1c'; // TOKEN.lipid, TOKEN.tail, the 2D head stroke (as model.js)
const STEP = 0.9; const CLEAR = 0.55; const HEAD_R = 0.37; const REACH = 3.5;

/**
 * Does a lipid head of radius `rad` at (x, y, z) meet a drawn body? Each body is tested in its own plane coordinates (r out from the
 * axis, t across): its rows within the head's height, widened by the radius, and its faces at that r, widened by the radius.
 * @param {object[]} books the subunits' drawings (kcsa.mjs bookOf)
 */
export function meetsBody(books, x, y, z, rad) {
  for (const b of books) {
    const c = Math.cos(b.phi); const s = Math.sin(b.phi); const r = x * c + z * s; const t = -x * s + z * c;
    const rows = b.rows.filter((q) => Math.abs(q.y - y) <= rad + 0.07);
    if (!rows.length) continue;
    if (!rows.some((q) => r >= q.r0 - rad && r <= q.r1 + rad)) continue;
    const rr = Math.max(Math.min(...rows.map((q) => q.r0)), Math.min(Math.max(...rows.map((q) => q.r1)), r));
    if (t >= faceAt(b, rr, -1) - rad && t <= faceAt(b, rr, 1) + rad) return true;
  }
  return false;
}

/** @param {{ pos: Float32Array, n: number }} cx the built complex (atom positions, nm) @param {number} half the assumed half slab, nm
 * @param {object[]} [books] the drawn bodies: a head that would poke through one is left out */
export function lipidPatch(cx, half, books = []) {
  const occ = []; let R = 0;
  for (let i = 0; i < cx.n; i += 1) {
    const x = cx.pos[i * 3]; const y = cx.pos[i * 3 + 1]; const z = cx.pos[i * 3 + 2];
    R = Math.max(R, Math.hypot(x, z)); if (Math.abs(y) <= half) occ.push([x, z]);
  }
  const free = (x, z) => !occ.some((p) => (p[0] - x) ** 2 + (p[1] - z) ** 2 < (CLEAR + HEAD_R * 0.6) ** 2);
  const sites = []; const lim = R + REACH;
  for (let j = -Math.ceil(lim / (STEP * 0.866)); j * STEP * 0.866 <= lim; j += 1) {
    const z = j * STEP * 0.866; const off = j % 2 ? STEP / 2 : 0;
    for (let x = -Math.ceil(lim / STEP) * STEP + off; x <= lim; x += STEP) if (Math.hypot(x, z) <= lim && free(x, z) && !meetsBody(books, x, half + 0.3, z, HEAD_R * 1.1) && !meetsBody(books, x, -(half + 0.3), z, HEAD_R * 1.1)) sites.push([x, z]);
  }
  const g = new THREE.Group(); g.name = 'kcsa-lipid-patch';
  const headGeo = new THREE.SphereGeometry(HEAD_R, 16, 10);
  const wave = []; for (let i = 0; i <= 24; i += 1) { const u = i / 24; wave.push([Math.sin(u * 2.5 * Math.PI) * 0.07, u - 0.5, 0]); }
  const tw = tube(wave, 0.035, 5); const tailGeo = new THREE.BufferGeometry();
  tailGeo.setAttribute('position', new THREE.BufferAttribute(tw.p, 3)); tailGeo.setAttribute('normal', new THREE.BufferAttribute(tw.n, 3)); tailGeo.setIndex(new THREE.BufferAttribute(tw.i, 1));
  const heads = new THREE.InstancedMesh(headGeo, new THREE.MeshBasicMaterial({ color: HEAD }), sites.length * 2);
  const rims = new THREE.InstancedMesh(headGeo, new THREE.MeshBasicMaterial({ color: RIM, side: THREE.BackSide }), sites.length * 2);
  const tails = new THREE.InstancedMesh(tailGeo, new THREE.MeshBasicMaterial({ color: TAIL }), sites.length * 4);
  const m = new THREE.Matrix4(); const yHead = half + 0.3; const tailLen = half - 0.1;
  sites.forEach(([x, z], i) => {
    [1, -1].forEach((side, k) => {
      m.makeTranslation(x, side * yHead, z); heads.setMatrixAt(i * 2 + k, m);
      m.makeScale(1.1, 1.1, 1.1).setPosition(x, side * yHead, z); rims.setMatrixAt(i * 2 + k, m);
      [-0.13, 0.13].forEach((dx, t) => { m.makeScale(1, tailLen, 1).setPosition(x + dx, side * (yHead - HEAD_R - tailLen / 2), z); tails.setMatrixAt(i * 4 + k * 2 + t, m); });
    });
  });
  for (const me of [heads, rims, tails]) { me.frustumCulled = false; me.raycast = () => {}; g.add(me); }
  g.userData.lipids = sites.length * 2;
  return g;
}

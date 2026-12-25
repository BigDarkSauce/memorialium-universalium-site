/**
 * The rotunda (docs/rebuild/library/00-DESIGN.md, Wings): the round floor the wings stand round and the visitor stands in,
 * built of the rotunda's own stone (porphyry, with bronze), never of a wing's. Under the visitor's feet a compass rose is
 * inlaid: a petal in each wing's colour points at that wing, with its numeral, the same rose the corner of the screen shows;
 * between each pair of wings a colonnade runs out like a spoke (ring.js colonnade), tall fluted columns under an
 * architrave, so that turning from one wing to the next the visitor sees the columns pass and knows a boundary was crossed.
 * Rebuilt whenever the ring changes (layout); nothing here keeps time.
 *
 *   createRotunda(THREE, scene) -> { layout(wings: [{ id, style }]), update({ time, level }), dispose() }
 */
import { surface } from '../cinema/surfaces.js';
import { RING, ringRadius, wingYaw, colonnade } from '../core/library/ring.js';
import { merge } from './geom.js';

const PORPHYRY = '#8a4a56'; const BRONZE = '#b8864e'; const FLOOR = '#2f2c28';

function fluted(THREE, r, h) {
  const g = new THREE.CylinderGeometry(r * 0.86, r, h, 32, 1, true); const p = g.attributes.position;
  for (let i = 0; i < p.count; i += 1) { const x = p.getX(i); const z = p.getZ(i); const k = 1 - 0.06 * Math.max(0, Math.cos(Math.atan2(z, x) * 12)); p.setX(i, x * k); p.setZ(i, z * k); }
  g.computeVertexNormals(); g.translate(0, h / 2, 0); return g;
}

/** The rose: a disc of dark stone, rings of bronze, a petal per wing in its hue pointing at it, its numeral at the tip. */
function roseTexture(THREE, wings, n) {
  const S = 1024; const c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d'); const h = S / 2;
  g.beginPath(); g.arc(h, h, h * 0.98, 0, Math.PI * 2); g.fillStyle = 'rgba(22,17,20,0.92)'; g.fill();
  g.strokeStyle = BRONZE; g.lineWidth = 10; g.stroke();
  g.beginPath(); g.arc(h, h, h * 0.9, 0, Math.PI * 2); g.lineWidth = 3; g.stroke();
  g.beginPath(); g.arc(h, h, h * 0.2, 0, Math.PI * 2); g.lineWidth = 4; g.stroke();
  wings.forEach((w, i) => {
    // on the floor, canvas x is world x and canvas y is world z; a wing at yaw y lies towards (-sin y, -cos y)
    const y = wingYaw(i, n); const dx = -Math.sin(y); const dz = -Math.cos(y); const px = dz; const pz = -dx;
    const tip = 0.86; const wd = Math.min(0.2, 1.4 / Math.max(2, n));
    g.beginPath(); g.moveTo(h + dx * h * tip, h + dz * h * tip);
    g.lineTo(h + (dx * 0.3 + px * wd) * h, h + (dz * 0.3 + pz * wd) * h); g.lineTo(h + dx * h * 0.12, h + dz * h * 0.12);
    g.lineTo(h + (dx * 0.3 - px * wd) * h, h + (dz * 0.3 - pz * wd) * h); g.closePath();
    g.fillStyle = w.style.hue; g.globalAlpha = 0.85; g.fill(); g.globalAlpha = 1; g.strokeStyle = BRONZE; g.lineWidth = 4; g.stroke();
    g.save(); g.translate(h + dx * h * 0.6, h + dz * h * 0.6); g.rotate(Math.atan2(dz, dx) + Math.PI / 2);
    g.font = '600 64px "EB Garamond", serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#140d10'; g.fillText(w.style.numeral, 0, 0); g.restore();
  });
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}

export function createRotunda(THREE, scene) {
  const group = new THREE.Group(); scene.add(group);
  const mats = []; let built = [];
  const own = (m, tint) => { const x = surface(THREE, m).clone(); const c = new THREE.Color(tint); x.uniforms.uTint.value.set(c.r, c.g, c.b); mats.push(x); return x; };
  const floorMat = own('stone', FLOOR); const shaftMat = own('chalk', PORPHYRY); const bronze = own('gold', BRONZE); const beamMat = own('stone', PORPHYRY);
  const roseMat = new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1 });
  const shaftGeo = fluted(THREE, RING.colR, RING.colH - 1.1);
  const baseGeo = merge(THREE, [new THREE.BoxGeometry(RING.colR * 2.6, 0.5, RING.colR * 2.6).translate(0, 0.25, 0), new THREE.TorusGeometry(RING.colR * 1.08, 0.07, 6, 24).rotateX(Math.PI / 2).translate(0, 0.55, 0)]);
  const capGeo = merge(THREE, [new THREE.CylinderGeometry(RING.colR * 1.35, RING.colR * 0.9, 0.35, 24).translate(0, RING.colH - 0.95, 0), new THREE.BoxGeometry(RING.colR * 2.9, 0.25, RING.colR * 2.9).translate(0, RING.colH - 0.65, 0)]);
  const dummy = new THREE.Object3D();

  function clear() { for (const o of built) { group.remove(o); if (o.userData.own) o.geometry.dispose(); } built = []; roseMat.map?.dispose(); roseMat.map = null; }

  function layout(wings) {
    clear();
    const n = wings.length; const D = ringRadius(n);
    const floor = new THREE.CircleGeometry(D + 40, 96); floor.rotateX(-Math.PI / 2); floor.translate(0, -0.3, 0);
    const f = new THREE.Mesh(floor, floorMat); f.userData.own = true; group.add(f); built.push(f);
    // the rose: the visitor's turning circle stands inside it, the stages beyond it
    const R = Math.min(D - 6.5, D - RING.eye + 3.2);
    const rose = new THREE.CircleGeometry(R, 96); rose.rotateX(-Math.PI / 2); rose.translate(0, -0.295, 0);
    roseMat.map = roseTexture(THREE, wings, n); roseMat.needsUpdate = true;
    const r = new THREE.Mesh(rose, roseMat); r.userData.own = true; r.renderOrder = 1; group.add(r); built.push(r);
    const spokes = colonnade(n); const cols = spokes.flatMap((s) => s.columns);
    if (cols.length) {
      for (const [geo, mat] of [[shaftGeo, shaftMat], [baseGeo, bronze], [capGeo, bronze]]) {
        const im = new THREE.InstancedMesh(geo, mat, cols.length);
        cols.forEach((p, i) => { dummy.position.set(p[0], (geo === shaftGeo ? 0.55 : 0) - 0.3, p[2]); dummy.updateMatrix(); im.setMatrixAt(i, dummy.matrix); });
        im.frustumCulled = false; group.add(im); built.push(im);
      }
      // an architrave along each row, from its first column to its last, and a lintel across the aisle at its mouth
      const beams = spokes.flatMap((s) => s.rows).map((row) => {
        const a = row[0]; const b = row.at(-1); const len = Math.hypot(b[0] - a[0], b[2] - a[2]) + RING.colR * 3;
        const g = new THREE.BoxGeometry(0.9, 0.8, len); g.rotateY(Math.atan2(b[0] - a[0], b[2] - a[2])); g.translate((a[0] + b[0]) / 2, RING.colH - 0.1, (a[2] + b[2]) / 2); return g;
      });
      for (const s of spokes) { const a = s.rows[0][0]; const b = s.rows[1][0]; const g = new THREE.BoxGeometry(Math.hypot(b[0] - a[0], b[2] - a[2]) + 0.9, 0.8, 0.9); g.rotateY(Math.atan2(b[0] - a[0], b[2] - a[2]) - Math.PI / 2); g.translate((a[0] + b[0]) / 2, RING.colH - 0.1, (a[2] + b[2]) / 2); beams.push(g); }
      const m = new THREE.Mesh(merge(THREE, beams), beamMat); m.userData.own = true; group.add(m); built.push(m);
    }
  }

  function update({ time = 0, level = 1 }) {
    for (const m of mats) { m.uniforms.uOpacity.value = level; m.uniforms.uTime.value = time; m.depthWrite = level > 0.6; }
    roseMat.opacity = level;
    group.visible = level > 0.005;
  }

  return { layout, update, group, dispose() { clear(); scene.remove(group); } };
}

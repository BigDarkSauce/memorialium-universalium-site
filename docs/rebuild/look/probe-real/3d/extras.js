// Extras: the electron path (cofactor positions of ONE complex only, never between complexes), the move/rotate gizmo, the scale bar.
import * as THREE from 'three';

const UP = new THREE.Vector3(0, 1, 0);
const flat = (color) => new THREE.MeshBasicMaterial({ color, depthTest: false, depthWrite: false });

/** Path objects for every path of a complex, rebuilt from the sites; positions follow the subunits that carry the cofactors. */
export function createPaths(root, cxs, accent) {
  const items = [];
  const shaft = new THREE.CylinderGeometry(0.045, 0.045, 1, 8); const cone = new THREE.ConeGeometry(0.12, 0.32, 10); const ball = new THREE.SphereGeometry(0.11, 12, 8);
  for (const cx of cxs) {
    for (const [pid, path] of Object.entries(cx.data.paths ?? {})) {
      const mat = flat(accent); const g = new THREE.Group(); g.visible = false; g.renderOrder = 20;
      const nodes = path.points.map(() => { const m = new THREE.Mesh(ball, mat); m.renderOrder = 21; g.add(m); return m; });
      const segs = path.points.slice(1).map(() => { const s = new THREE.Mesh(shaft, mat); const c = new THREE.Mesh(cone, mat); s.renderOrder = 20; c.renderOrder = 22; g.add(s, c); return { s, c }; });
      root.add(g); items.push({ cx, pid, path, g, nodes, segs, mat });
    }
  }
  return {
    items,
    setColor(c) { for (const it of items) it.mat.color.set(c); },
    update(show) {
      const a = new THREE.Vector3(); const b = new THREE.Vector3(); const q = new THREE.Quaternion();
      for (const it of items) {
        it.g.visible = show && it.cx.group.visible; if (!it.g.visible) continue;
        const pts = it.path.points.map((name) => { const site = it.cx.data.sites[name]; return new THREE.Vector3(...site.p).applyMatrix4(it.cx.subs[site.s].M).add(it.cx.group.position); });
        pts.forEach((p, k) => it.nodes[k].position.copy(p));
        it.segs.forEach(({ s, c }, k) => {
          a.copy(pts[k]); b.copy(pts[k + 1]); const dir = b.clone().sub(a); const len = dir.length(); dir.normalize(); q.setFromUnitVectors(UP, dir);
          s.position.copy(a).addScaledVector(dir, len / 2); s.quaternion.copy(q); s.scale.set(1, Math.max(0.01, len - 0.2), 1);
          c.position.copy(a).addScaledVector(dir, len * 0.62); c.quaternion.copy(q);
        });
      }
    },
  };
}

/** Three axis handles at the selected subunit's centre. */
export function createGizmo(root, colors) {
  const g = new THREE.Group(); g.visible = false; const axes = [new THREE.Vector3(1, 0, 0), new THREE.Vector3(0, 1, 0), new THREE.Vector3(0, 0, 1)];
  const shaft = new THREE.CylinderGeometry(0.03, 0.03, 1, 8); const tip = new THREE.ConeGeometry(0.09, 0.25, 12);
  axes.forEach((ax, k) => {
    const m = flat(colors[k]); const s = new THREE.Mesh(shaft, m); const t = new THREE.Mesh(tip, m); s.renderOrder = t.renderOrder = 30;
    const q = new THREE.Quaternion().setFromUnitVectors(UP, ax); s.quaternion.copy(q); t.quaternion.copy(q); s.position.copy(ax).multiplyScalar(0.5); t.position.copy(ax).multiplyScalar(1.12); g.add(s, t);
  });
  root.add(g);
  return { group: g, axes, update(center, scale) { g.position.copy(center); g.scale.setScalar(scale); } };
}

export function scaleBar(bar, label, camera, dist, heightPx) {
  const nmPerPx = (2 * Math.tan((camera.fov * Math.PI) / 360) * dist) / heightPx;
  const nice = [0.5, 1, 2, 5, 10, 20, 50]; let pick = nice[0];
  for (const n of nice) { pick = n; if (n / nmPerPx >= 90) break; }
  bar.style.width = `${Math.round(pick / nmPerPx)}px`; label.textContent = `${pick} nm`;
}

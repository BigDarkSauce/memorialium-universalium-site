/**
 * The finish of the Memorialium's architecture (docs/rebuild/library/00-DESIGN.md, polish): the half circle no longer
 * stops in blunt steps. At each end a cheek wall of dark granite climbs the tiers in steps, capped by a coping of pale
 * worked stone, with a newel post on every step to carry an oil lamp; along each ledge's lip a low balustrade runs between
 * the niches (open in front of every jar and plaque, so nothing is hidden); and at the stage's far corners two fluted
 * columns with gilt capitals hold an entablature whose frieze carries, in gilt, the title of Camillo's book. Pieces are
 * merged per tier (they fade in with their tier) so the weak GPU draws few calls.
 *
 *   createArchitecture(THREE, own, add) -> nothing to update: every material is faded by the room
 *   own(material, key, tint) -> a faded material · add(geometry, material) -> mesh
 */
import { GEO, TIERS, AISLES, CHEEK, PROSCENIUM, radiusOf, ledgeY, angleOf, cheekSteps, newel, prosceniumColumns } from '../core/library/theatre.js';
import { merge } from './geom.js';
import { giltText } from './inlay.js';

const at = (r, a, y) => [r * Math.sin(a), y, -r * Math.cos(a)];

/** A quad strip with flat normals from fn(u, v) -> [x, y, z]; n gives the face normal. */
function strip(THREE, fn, nu, nv = 1) {
  const pos = [];
  for (let j = 0; j < nv; j += 1) for (let i = 0; i < nu; i += 1) {
    const p = (a, b) => fn((i + a) / nu, (j + b) / nv);
    pos.push(...p(0, 0), ...p(1, 0), ...p(0, 1), ...p(1, 0), ...p(1, 1), ...p(0, 1));
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(new Array((pos.length / 3) * 2).fill(0), 2));
  g.computeVertexNormals(); return g;
}

/** A curved box: radii ri..ro, heights y0..y1, angles a0..a1. Faces are made both ways round (DoubleSide is not needed). */
function arcBox(THREE, ri, ro, y0, y1, a0, a1) {
  const seg = Math.max(2, Math.ceil(Math.abs(a1 - a0) * ro * 3));
  const A = (u) => a0 + (a1 - a0) * u;
  const faces = [
    strip(THREE, (u, v) => at(ri + (ro - ri) * v, A(u), y1), seg),          // top
    strip(THREE, (u, v) => at(ri, A(1 - u), y0 + (y1 - y0) * v), seg),     // inner (towards the stage)
    strip(THREE, (u, v) => at(ro, A(u), y0 + (y1 - y0) * v), seg),         // outer
    strip(THREE, (u, v) => at(ri + (ro - ri) * u, a0, y0 + (y1 - y0) * v), 1),
    strip(THREE, (u, v) => at(ri + (ro - ri) * (1 - u), a1, y0 + (y1 - y0) * v), 1),
  ];
  // make every face look outward from the box's middle
  const mid = at((ri + ro) / 2, (a0 + a1) / 2, (y0 + y1) / 2);
  for (const f of faces) {
    const p = f.attributes.position; const n = f.attributes.normal;
    const d = [p.getX(0) - mid[0], p.getY(0) - mid[1], p.getZ(0) - mid[2]];
    if (d[0] * n.getX(0) + d[1] * n.getY(0) + d[2] * n.getZ(0) < 0) {
      for (let i = 0; i < p.count; i += 3) { const x = [p.getX(i + 1), p.getY(i + 1), p.getZ(i + 1)]; p.setXYZ(i + 1, p.getX(i + 2), p.getY(i + 2), p.getZ(i + 2)); p.setXYZ(i + 2, ...x); }
      f.computeVertexNormals();
    }
  }
  return merge(THREE, faces);
}

/** A box placed at a point, turned by yaw. */
function box(THREE, w, h, d, pos, yaw = 0) { const b = new THREE.BoxGeometry(w, h, d); b.rotateY(yaw); b.translate(...pos); return b; }

function cheek(THREE, side) {
  const st = cheekSteps(); const s = new THREE.Shape();
  s.moveTo(st[0].from, -0.3); s.lineTo(st[0].from, st[0].top);
  st.forEach((x, t) => { s.lineTo(x.to, x.top); if (t < TIERS - 1) s.lineTo(x.to, st[t + 1].top); });
  s.lineTo(st[TIERS - 1].to, -0.3); s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: CHEEK.thick, bevelEnabled: false, curveSegments: 1 });
  if (side < 0) g.translate(0, 0, -CHEEK.thick);
  // local x runs outward along the end's radius, y up, z along the half circle (outward, past the last niche)
  const a = side * GEO.edge; const d = [Math.sin(a), 0, -Math.cos(a)]; const t = [Math.cos(a), 0, Math.sin(a)];
  g.applyMatrix4(new THREE.Matrix4().makeBasis(new THREE.Vector3(...d), new THREE.Vector3(0, 1, 0), new THREE.Vector3(...t)));
  return g;
}

/** The pale pieces of one tier: the cheeks' copings and newels at its step, and the balustrade along its lip. */
function tierTrim(THREE, tier) {
  const st = cheekSteps()[tier]; const parts = [];
  for (const side of [-1, 1]) {
    const a0 = side * GEO.edge; const a1 = side * (GEO.edge + CHEEK.thick / radiusOf(tier));
    const lo = Math.min(a0, a1) - 0.012 / radiusOf(tier); const hi = Math.max(a0, a1) + 0.012 / radiusOf(tier);
    parts.push(arcBox(THREE, st.from - 0.05, st.to + (tier === TIERS - 1 ? 0.04 : 0), st.top, st.top + 0.07, lo, hi));
    const n = newel(tier, side); const h = CHEEK.postH;
    parts.push(box(THREE, CHEEK.post, h - 0.06, CHEEK.post, [n.pos[0], n.pos[1] - h / 2 - 0.03, n.pos[2]], n.yaw));
    parts.push(box(THREE, CHEEK.post + 0.08, 0.06, CHEEK.post + 0.08, [n.pos[0], n.pos[1] - 0.03, n.pos[2]], n.yaw));
    parts.push(box(THREE, CHEEK.post + 0.06, 0.05, CHEEK.post + 0.06, [n.pos[0], n.pos[1] - h + 0.025, n.pos[2]], n.yaw));
  }
  // the balustrade: open in front of every niche, its plaque and its jar
  const r = radiusOf(tier); const y = ledgeY(tier); const rr = r - GEO.front + 0.08; const H = 0.3;
  const gap = 0.52 / (r - 0.26);
  const runs = [[-GEO.edge + 0.03, angleOf(0) - gap]];
  for (let k = 0; k < AISLES - 1; k += 1) runs.push([angleOf(k) + gap, angleOf(k + 1) - gap]);
  runs.push([angleOf(AISLES - 1) + gap, GEO.edge - 0.03]);
  const baluster = new THREE.LatheGeometry([[0.001, 0], [0.032, 0], [0.032, 0.02], [0.018, 0.04], [0.03, 0.09], [0.034, 0.12], [0.016, 0.17], [0.014, 0.19], [0.026, 0.2], [0.001, 0.2]].map(([x, yy]) => new THREE.Vector2(x, yy)), 8);
  for (const [a0, a1] of runs) {
    if (a1 - a0 < 0.02) continue;
    parts.push(arcBox(THREE, rr - 0.05, rr + 0.05, y, y + 0.05, a0, a1));            // the plinth
    parts.push(arcBox(THREE, rr - 0.055, rr + 0.055, y + H - 0.05, y + H, a0, a1));    // the rail
    const n = Math.max(1, Math.floor(((a1 - a0) * rr) / 0.16));
    for (let i = 0; i <= n; i += 1) {
      const a = a0 + ((a1 - a0) * i) / n; const p = at(rr, a, y + 0.05);
      if (i === 0 || i === n) { parts.push(box(THREE, 0.09, H - 0.1, 0.09, [p[0], y + H / 2, p[2]], -a)); continue; }
      const b = baluster.clone(); b.translate(...p); parts.push(b);
    }
  }
  return merge(THREE, parts);
}

function fluted(THREE, r, h) {
  const g = new THREE.CylinderGeometry(r * 0.88, r, h, 48, 1, true);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i += 1) {
    const x = p.getX(i); const z = p.getZ(i); const a = Math.atan2(z, x); const k = 1 - 0.05 * Math.max(0, Math.cos(a * 16));
    p.setX(i, x * k); p.setZ(i, z * k);
  }
  g.computeVertexNormals(); return g;
}

const cache = new Map();
const once = (key, make) => { if (!cache.has(key)) cache.set(key, make()); return cache.get(key); };

export function createArchitecture(THREE, own, add, { style, name }) {
  const S = style.stones;
  // the cheek walls, in the wing's dark stone (geometry shared by every wing: only the materials differ)
  add(once('cheeks', () => merge(THREE, [cheek(THREE, -1), cheek(THREE, 1)])), own('stone', 0, S.cheek));
  // each tier's pale trim
  for (let t = 0; t < TIERS; t += 1) add(once(`trim${t}`, () => tierTrim(THREE, t)), own('chalk', t, S.trim));

  // the proscenium: two fluted columns at the stage's far corners, their entablature and its gilt frieze
  const P = PROSCENIUM; const cols = prosceniumColumns(); const shafts = []; const brass = []; const gilt = [];
  const baseH = 0.7; const capH = 0.55; const shaftH = P.height - baseH - capH;
  for (const c of cols) {
    const s = fluted(THREE, P.r, shaftH); s.translate(c[0], baseH + shaftH / 2, c[2]); shafts.push(s);
    shafts.push(box(THREE, P.r * 2.7, baseH - 0.18, P.r * 2.7, [c[0], (baseH - 0.18) / 2, c[2]]));
    const t1 = new THREE.TorusGeometry(P.r * 1.12, 0.07, 8, 32); t1.rotateX(Math.PI / 2); t1.translate(c[0], baseH - 0.1, c[2]); brass.push(t1);
    const t2 = new THREE.TorusGeometry(P.r * 1.02, 0.05, 8, 32); t2.rotateX(Math.PI / 2); t2.translate(c[0], baseH + 0.02, c[2]); brass.push(t2);
    const ech = new THREE.LatheGeometry([[P.r * 0.9, 0], [P.r * 1.02, 0.05], [P.r * 1.3, 0.28], [P.r * 1.42, 0.36]].map(([x, y]) => new THREE.Vector2(x, y)), 32);
    ech.translate(c[0], baseH + shaftH, c[2]); gilt.push(ech);
    gilt.push(box(THREE, P.r * 3.0, capH - 0.36, P.r * 3.0, [c[0], baseH + shaftH + 0.36 + (capH - 0.36) / 2, c[2]]));
  }
  const span = Math.abs(cols[1][0] - cols[0][0]) + P.r * 3.4; const z = cols[0][2]; const y0 = P.height;
  const beam = box(THREE, span, P.beam, 0.9, [0, y0 + P.beam / 2, z]);
  add(merge(THREE, [...shafts]), own('chalk', 0, S.column));
  add(merge(THREE, [beam]), own('stone', 0, S.beam));
  add(merge(THREE, brass), own('brass', 0));
  gilt.push(box(THREE, span + 0.2, 0.1, 1.0, [0, y0 + 0.05, z]), box(THREE, span + 0.36, 0.14, 1.12, [0, y0 + P.beam + 0.07, z]));
  add(merge(THREE, gilt), own('gold', 0));
  // the frieze: the first wing keeps L'Idea del Theatro (Camillo, 1550); every wing shows its numeral and name, gilt in its
  // metal, facing the rotunda, where it is read while turning and from the plan
  const words = style.id === 'sol' ? "L'Idea del Theatro" : `${style.numeral} \u00b7 ${name}`;
  const { texture, aspect } = giltText(THREE, words, { px: 120, track: 0.22, metal: style.metal });
  const fh = P.beam * 0.62; const fw = Math.min(span * 0.8, fh * aspect);
  const frieze = new THREE.MeshBasicMaterial({ map: texture, transparent: true });
  const plane = new THREE.PlaneGeometry(fw, fh); plane.translate(0, y0 + P.beam / 2, z + 0.456);
  const m = add(plane, frieze);
  return { frieze: m };
}

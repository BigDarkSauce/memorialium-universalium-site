/**
 * The tables on the wings' stages (docs/rebuild/library/00-DESIGN.md, Wings; kinds in js/core/library/theatre.js TABLES).
 * Every top stands at Ole Worm's height with its middle clear, so a memento carried down stands where it always does and
 * its doors unfold round it; what tells the wings apart is the shape of the top, what is inlaid or laid on it, and the
 * instrument that stands on the floor beside it (right of the table, beyond the doors' half ring):
 *   worm       Ole Worm's long wooden table, banded in brass (the first wing's, unchanged)
 *   lectern    a round marble reading table, and a tall lectern beside it with a book open on its desk
 *   map        a cartographer's table with a chart on its top, and a globe on a tripod
 *   mosaic     a round table whose top is a mosaic of tesserae in rings
 *   astrolabe  a round table of dark wood, and a great astrolabe standing upright on its stand
 *   armillary  a long table, and an armillary sphere on a pedestal
 *   hourglass  a dark desk, and a tall hourglass in its frame, its sand running
 *   stars      a round table whose top is a chart of the sky, and a telescope on its tripod
 *
 *   createTable(THREE, kind, { own, add, style }) -> { basics: [MeshBasicMaterial] (faded by the room with the table),
 *     update(time) (the hourglass's sand and the armillary's slow turn: pure functions of time) }
 */
import { TABLE, TABLES } from '../core/library/theatre.js';
import { merge } from './geom.js';

const COMPANION = Object.freeze([2.35, 0, 1.0]);
const hash = (i, s = 0) => { let x = Math.imul((i + 1) ^ (s * 0x9e3779b1), 0x85ebca6b); x ^= x >>> 13; x = Math.imul(x, 0xc2b2ae35); x ^= x >>> 16; return (x >>> 0) / 4294967296; };

function canvas(size, draw) { const c = document.createElement('canvas'); c.width = c.height = size; draw(c.getContext('2d'), size); return c; }
function tex(THREE, c) { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }

/** A chart: parchment, a graticule, rhumb lines from a compass rose, and coasts traced by a deterministic walk. */
function chart(g, n, ink = '#5a3a1c') {
  const bg = g.createRadialGradient(n / 2, n / 2, n * 0.1, n / 2, n / 2, n * 0.75); bg.addColorStop(0, '#e9d6a8'); bg.addColorStop(1, '#b8955c');
  g.fillStyle = bg; g.fillRect(0, 0, n, n);
  g.strokeStyle = 'rgba(90,58,28,0.35)'; g.lineWidth = n / 600;
  for (let k = 1; k < 8; k += 1) { g.beginPath(); g.moveTo((k * n) / 8, 0); g.lineTo((k * n) / 8, n); g.moveTo(0, (k * n) / 8); g.lineTo(n, (k * n) / 8); g.stroke(); }
  g.strokeStyle = 'rgba(120,30,20,0.4)';
  for (let k = 0; k < 16; k += 1) { const a = (k / 16) * Math.PI * 2; g.beginPath(); g.moveTo(n * 0.42, n * 0.55); g.lineTo(n * 0.42 + Math.cos(a) * n, n * 0.55 + Math.sin(a) * n); g.stroke(); }
  g.fillStyle = 'rgba(120,96,52,0.55)'; g.strokeStyle = ink; g.lineWidth = n / 420;
  for (let isle = 0; isle < 6; isle += 1) {
    const cx = n * (0.15 + 0.7 * hash(isle, 3)); const cy = n * (0.15 + 0.7 * hash(isle, 4)); const r = n * (0.05 + 0.13 * hash(isle, 5));
    g.beginPath();
    for (let k = 0; k <= 48; k += 1) { const a = (k / 48) * Math.PI * 2; const rr = r * (0.7 + 0.5 * hash(k + isle * 50, 6)); const x = cx + Math.cos(a) * rr; const y = cy + Math.sin(a) * rr * 0.8; if (k) g.lineTo(x, y); else g.moveTo(x, y); }
    g.closePath(); g.fill(); g.stroke();
  }
  g.save(); g.translate(n * 0.42, n * 0.55); g.fillStyle = '#7a2a18';
  for (let k = 0; k < 8; k += 1) { g.rotate(Math.PI / 4); g.beginPath(); g.moveTo(0, -n * (k % 2 ? 0.05 : 0.09)); g.lineTo(n * 0.012, 0); g.lineTo(-n * 0.012, 0); g.closePath(); g.fill(); }
  g.restore();
}

function mosaic(g, n, style) {
  g.fillStyle = '#1a2a22'; g.fillRect(0, 0, n, n);
  const pal = [style.hue, style.metal.mid, style.stones.pale, '#f1ead8', style.stones.dark, '#1f6b4f'];
  const t = n / 64;
  for (let r = t; r < n / 2; r += t * 1.08) {
    const ring = Math.floor(r / t); const count = Math.max(6, Math.floor((2 * Math.PI * r) / (t * 1.1)));
    for (let k = 0; k < count; k += 1) {
      const a = (k / count) * Math.PI * 2; const x = n / 2 + Math.cos(a) * r; const y = n / 2 + Math.sin(a) * r;
      const band = ring % 9 < 2 ? 0 : ring % 9 < 4 ? 1 : (Math.floor((a / (Math.PI * 2)) * 14 + ring * 0.5) % 2 ? 2 : 3);
      g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = pal[(band + (hash(k, ring) < 0.08 ? 4 : 0)) % pal.length];
      g.fillRect(-t * 0.45, -t * 0.45, t * 0.9, t * 0.9); g.restore();
    }
  }
}

function sky(g, n, style) {
  const bg = g.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2); bg.addColorStop(0, '#152048'); bg.addColorStop(1, '#05081a');
  g.fillStyle = bg; g.fillRect(0, 0, n, n);
  g.strokeStyle = style.metal.mid; g.lineWidth = n / 300;
  for (const r of [0.48, 0.44, 0.3]) { g.beginPath(); g.arc(n / 2, n / 2, n * r, 0, Math.PI * 2); g.stroke(); }
  for (let k = 0; k < 12; k += 1) { const a = (k / 12) * Math.PI * 2; g.beginPath(); g.moveTo(n / 2 + Math.cos(a) * n * 0.44, n / 2 + Math.sin(a) * n * 0.44); g.lineTo(n / 2 + Math.cos(a) * n * 0.48, n / 2 + Math.sin(a) * n * 0.48); g.stroke(); }
  const stars = Array.from({ length: 260 }, (_, i) => { const a = hash(i, 7) * Math.PI * 2; const r = Math.sqrt(hash(i, 8)) * n * 0.43; return [n / 2 + Math.cos(a) * r, n / 2 + Math.sin(a) * r, hash(i, 9) ** 3]; });
  g.strokeStyle = 'rgba(200,215,255,0.35)'; g.lineWidth = n / 700;
  for (let k = 0; k < 40; k += 1) { const a = stars[k * 3]; const b = stars[k * 3 + 1]; if (Math.hypot(a[0] - b[0], a[1] - b[1]) < n * 0.16) { g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); } }
  for (const [x, y, b] of stars) { g.beginPath(); g.arc(x, y, n / 900 + b * n / 180, 0, Math.PI * 2); g.fillStyle = `rgba(255,248,230,${0.5 + b * 0.5})`; g.fill(); }
}

function astrolabeFace(g, n, style) {
  g.fillStyle = style.metal.deep; g.fillRect(0, 0, n, n);
  g.strokeStyle = style.metal.light; g.fillStyle = style.metal.light; g.lineWidth = n / 260;
  for (const r of [0.48, 0.42, 0.3, 0.18]) { g.beginPath(); g.arc(n / 2, n / 2, n * r, 0, Math.PI * 2); g.stroke(); }
  for (let k = 0; k < 72; k += 1) { const a = (k / 72) * Math.PI * 2; const l = k % 6 ? 0.03 : 0.06; g.beginPath(); g.moveTo(n / 2 + Math.cos(a) * n * 0.48, n / 2 + Math.sin(a) * n * 0.48); g.lineTo(n / 2 + Math.cos(a) * n * (0.48 - l), n / 2 + Math.sin(a) * n * (0.48 - l)); g.stroke(); }
  // the rete's almucantars, as circles crowded towards the zenith
  for (let k = 1; k < 7; k += 1) { g.beginPath(); g.arc(n / 2, n / 2 - n * 0.02 * k, n * (0.3 - 0.035 * k), 0, Math.PI * 2); g.stroke(); }
}

const lathe = (THREE, pts, seg = 24) => new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), seg);
const at = (g, [x, y, z]) => { g.translate(x, y, z); return g; };

export function createTable(THREE, kind, { own, add, style }) {
  const spec = TABLES[kind] ?? TABLES.worm; const basics = []; const movers = [];
  const [tx, ty, tz] = TABLE.pos; const sy = TABLE.size[1]; const top = ty + sy / 2;
  const basic = (map, extra = {}) => { const m = new THREE.MeshBasicMaterial({ map, transparent: true, ...extra }); basics.push(m); return m; };
  const wood = own('root', 'table', kind === 'hourglass' ? '#4a3626' : kind === 'astrolabe' ? '#5a3f2a' : null);
  const metal = own(style.metal.frame, 'table', style.metal.frameTint);
  const gilt = own(style.metal.gilt, 'table', style.metal.giltTint);

  if (spec.shape === 'rect') {
    const [sx, , sz0] = TABLE.size; const sz = kind === 'map' ? 1.55 : sz0;
    const t = new THREE.BoxGeometry(sx, sy, sz); t.translate(tx, ty, tz);
    const legs = [-1, 1].flatMap((i) => [-1, 1].map((j) => { const g = kind === 'hourglass' ? new THREE.BoxGeometry(0.12, ty - sy / 2, 0.12) : new THREE.CylinderGeometry(0.07, 0.05, ty - sy / 2, 10); g.translate(tx + i * (sx / 2 - 0.2), (ty - sy / 2) / 2, tz + j * (sz / 2 - 0.15)); return g; }));
    const stretcher = new THREE.BoxGeometry(sx - 0.4, 0.06, 0.06); stretcher.translate(tx, 0.22, tz);
    add(merge(THREE, [t, ...legs, stretcher]), wood);
    const band = (w, d, x, z) => { const b = new THREE.BoxGeometry(w, sy + 0.02, d); b.translate(tx + x, ty, tz + z); return b; };
    add(merge(THREE, [band(sx + 0.04, 0.03, 0, sz / 2), band(sx + 0.04, 0.03, 0, -sz / 2), band(0.03, sz, sx / 2, 0), band(0.03, sz, -sx / 2, 0)]), metal);
    if (kind === 'map') {
      const p = new THREE.PlaneGeometry(sx - 0.16, sz - 0.14); p.rotateX(-Math.PI / 2); p.translate(tx, top + 0.004, tz);
      add(p, basic(tex(THREE, canvas(1024, (g, n) => chart(g, n))), { polygonOffset: true, polygonOffsetFactor: -1 })).renderOrder = 1;
      // a pair of dividers lying open on the chart, near the front left
      const leg = (a) => { const g = new THREE.BoxGeometry(0.018, 0.012, 0.5); g.translate(0, 0, -0.25); g.rotateY(a); g.translate(tx - 1.15, top + 0.012, tz + 0.55); return g; };
      add(merge(THREE, [leg(2.7), leg(3.3)]), gilt);
    }
  } else {
    const r = spec.r;
    const t = new THREE.CylinderGeometry(r, r, sy, 72); t.translate(tx, ty, tz);
    const marble = kind === 'lectern';
    add(t, marble ? own('chalk', 'table', style.stones.pale) : wood);
    const rim = new THREE.TorusGeometry(r + 0.01, 0.022, 6, 96); rim.rotateX(Math.PI / 2); rim.translate(tx, ty + sy / 2 - 0.01, tz);
    add(rim, metal);
    // a central pedestal on three claw feet
    const ped = at(lathe(THREE, [[0.001, 0], [0.55, 0], [0.5, 0.06], [0.16, 0.12], [0.1, 0.3], [0.14, 0.45], [0.09, 0.6], [0.12, ty - sy / 2 - 0.05], [0.32, ty - sy / 2], [0.001, ty - sy / 2]], 28), [tx, 0, tz]);
    add(ped, marble ? own('chalk', 'table', style.stones.trim) : wood);
    const face = { mosaic: (g, n) => mosaic(g, n, style), stars: (g, n) => sky(g, n, style) }[kind];
    if (face) {
      const d = new THREE.CircleGeometry(r - 0.05, 96); d.rotateX(-Math.PI / 2); d.translate(tx, top + 0.004, tz);
      add(d, basic(tex(THREE, canvas(1024, face)), { polygonOffset: true, polygonOffsetFactor: -1 })).renderOrder = 1;
    }
  }

  // ---- the instrument beside the table ----------------------------------------------------------------------------
  const [cx, , cz] = COMPANION;
  if (kind === 'lectern') {
    const post = at(lathe(THREE, [[0.001, 0], [0.32, 0], [0.3, 0.06], [0.08, 0.14], [0.06, 1.1], [0.09, 1.16], [0.001, 1.18]], 20), [cx, 0, cz]);
    const desk = new THREE.BoxGeometry(0.7, 0.04, 0.5); desk.rotateX(0.5); desk.translate(cx, 1.3, cz);
    add(merge(THREE, [post, desk]), wood);
    const page = (s) => { const g = new THREE.BoxGeometry(0.3, 0.012, 0.42); g.rotateZ(s * 0.12); g.translate(s * 0.155, 0.035, 0); g.rotateX(0.5); g.translate(cx, 1.3, cz); return g; };
    add(merge(THREE, [page(-1), page(1)]), own('chalk', 'table', '#f3ead2'));
  } else if (kind === 'map') {
    const legs = [0, 1, 2].map((k) => { const a = (k / 3) * Math.PI * 2; const g = new THREE.CylinderGeometry(0.025, 0.03, 1.0, 6); g.rotateZ(0.25); g.rotateY(a); g.translate(cx + Math.cos(a) * 0.14, 0.5, cz + Math.sin(a) * 0.14); return g; });
    add(merge(THREE, legs), wood);
    const globe = new THREE.SphereGeometry(0.42, 40, 28); globe.translate(cx, 1.42, cz);
    add(globe, basic(tex(THREE, canvas(1024, (g, n) => chart(g, n, '#3a2410')))));
    const mer = new THREE.TorusGeometry(0.47, 0.02, 6, 48); mer.rotateY(Math.PI / 2); mer.rotateZ(0.41); mer.translate(cx, 1.42, cz);
    const hor = new THREE.TorusGeometry(0.5, 0.025, 6, 48); hor.rotateX(Math.PI / 2); hor.translate(cx, 1.42, cz);
    add(merge(THREE, [mer, hor]), gilt);
  } else if (kind === 'astrolabe') {
    const stand = at(lathe(THREE, [[0.001, 0], [0.36, 0], [0.3, 0.08], [0.06, 0.2], [0.05, 0.9], [0.001, 0.92]], 20), [cx, 0, cz]);
    add(stand, wood);
    const R = 0.62; const y = 0.92 + R;
    const disc = new THREE.CircleGeometry(R * 0.96, 64); disc.rotateY(-0.5); disc.translate(cx, y, cz);
    add(disc, basic(tex(THREE, canvas(1024, (g, n) => astrolabeFace(g, n, style))), { side: THREE.DoubleSide }));
    const ring = new THREE.TorusGeometry(R, 0.04, 8, 64); ring.rotateY(-0.5); ring.translate(cx, y, cz);
    const throne = new THREE.TorusGeometry(0.12, 0.03, 6, 20); throne.rotateY(-0.5); throne.translate(cx, y + R + 0.1, cz);
    add(merge(THREE, [ring, throne]), gilt);
    const rule = new THREE.BoxGeometry(R * 1.9, 0.035, 0.012); const ruleMesh = add(rule, metal); ruleMesh.position.set(cx, y, cz); ruleMesh.rotation.set(0, -0.5, 0);
    movers.push((t) => { ruleMesh.rotation.set(0, -0.5, t * 0.05, 'YXZ'); });
  } else if (kind === 'armillary') {
    const ped = at(lathe(THREE, [[0.001, 0], [0.34, 0], [0.3, 0.1], [0.1, 0.22], [0.08, 0.95], [0.18, 1.0], [0.001, 1.02]], 24), [cx, 0, cz]);
    add(ped, own('chalk', 'table', style.stones.trim));
    const sphere = new THREE.Group(); sphere.position.set(cx, 1.62, cz); add(new THREE.BufferGeometry(), metal).add(sphere);
    const ringGeo = (r, rx, ry) => { const g = new THREE.TorusGeometry(r, 0.022, 6, 64); g.rotateX(rx); g.rotateY(ry); return g; };
    const outer = new THREE.Mesh(merge(THREE, [ringGeo(0.56, Math.PI / 2, 0), ringGeo(0.56, 0, 0), ringGeo(0.56, 0, Math.PI / 2)]), gilt);
    const inner = new THREE.Mesh(merge(THREE, [ringGeo(0.48, Math.PI / 2 - 0.41, 0), ringGeo(0.44, 0, 0.3)]), metal);
    const earth = new THREE.Mesh(new THREE.SphereGeometry(0.1, 20, 14), own('chalk', 'table', style.hue));
    const axis = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 1.3, 6), metal);
    sphere.add(outer, inner, earth, axis); sphere.rotation.z = 0.41;
    movers.push((t) => { inner.rotation.y = t * 0.12; });
  } else if (kind === 'hourglass') {
    const H = 1.5; const frame = []; const y0 = 0.05;
    for (const y of [y0, y0 + H]) { const p = new THREE.CylinderGeometry(0.4, 0.4, 0.07, 6); p.translate(cx, y, cz); frame.push(p); }
    for (let k = 0; k < 3; k += 1) { const a = (k / 3) * Math.PI * 2 + 0.5; const p = new THREE.CylinderGeometry(0.03, 0.03, H, 8); p.translate(cx + Math.cos(a) * 0.33, y0 + H / 2, cz + Math.sin(a) * 0.33); frame.push(p); }
    add(merge(THREE, frame), wood);
    const bulb = (s) => { const pts = []; for (let k = 0; k <= 16; k += 1) { const u = k / 16; pts.push([0.04 + 0.24 * Math.sin(Math.PI * u) ** 0.8, s * (0.06 + u * 0.62)]); } return lathe(THREE, s > 0 ? pts : pts.reverse(), 28); };
    const glass = add(merge(THREE, [at(bulb(1), [cx, y0 + H / 2, cz]), at(bulb(-1), [cx, y0 + H / 2, cz])]), own('glass', 'table')); glass.renderOrder = 3;
    const sand = own('chalk', 'table', '#e8c58a');
    const upper = add(new THREE.ConeGeometry(0.2, 0.3, 24), sand); const lower = add(new THREE.ConeGeometry(0.22, 0.3, 24), sand);
    const thread = add(new THREE.CylinderGeometry(0.006, 0.006, 0.6, 5), sand);
    movers.push((t) => {
      const u = (t / 90) % 1; // one turn of the glass every minute and a half
      upper.scale.setScalar(Math.max(0.05, 1 - u)); upper.rotation.x = Math.PI; upper.position.set(cx, y0 + H / 2 + 0.12 + 0.18 * (1 - u), cz);
      lower.scale.setScalar(Math.max(0.05, u)); lower.position.set(cx, y0 + H / 2 - 0.62 + 0.15 * u, cz);
      thread.position.set(cx, y0 + H / 2 - 0.25, cz); thread.visible = u > 0.01 && u < 0.99;
    });
  } else if (kind === 'stars') {
    const legs = [0, 1, 2].map((k) => { const a = (k / 3) * Math.PI * 2 + 0.3; const g = new THREE.CylinderGeometry(0.022, 0.03, 1.3, 6); g.rotateZ(0.28); g.rotateY(a); g.translate(cx + Math.cos(a) * 0.18, 0.64, cz + Math.sin(a) * 0.18); return g; });
    add(merge(THREE, legs), wood);
    const tube = new THREE.CylinderGeometry(0.07, 0.11, 1.6, 20); tube.rotateX(-0.95); tube.translate(cx, 1.75, cz - 0.35);
    add(tube, gilt);
    const ring = new THREE.TorusGeometry(0.115, 0.018, 6, 20); ring.rotateX(-0.95 + Math.PI / 2); ring.translate(cx, 1.75 + Math.cos(0.95) * 0.8, cz - 0.35 - Math.sin(0.95) * 0.8);
    add(ring, metal);
  }

  return { basics, update(time) { for (const m of movers) m(time); } };
}

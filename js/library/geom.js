/**
 * Geometry of the Memorialium's architecture (js/library/room.js uses it): curved ledges and risers of the tiers, the
 * arched niche, the coffered ribs of the dome, merged into few buffers so the weak GPU draws few calls.
 *
 *   merge(THREE, geometries) -> BufferGeometry (position, normal, uv; non-indexed)
 *   tierGeometry(THREE, tier) -> the ledge's top, its front riser and (top tier) the parapet behind it
 *   archGeometry(THREE, w, h, depth) -> a thin arched frame (two jambs and a half ring) centred on its base
 *   archPanel(THREE, w, h) -> a flat arched panel (uv 0..1 across and up)
 *   ribs(THREE, dome) -> the dome's meridians and parallels as tubes, merged
 */
import { GEO, TIERS, radiusOf, ledgeY } from '../core/library/theatre.js';

export function merge(THREE, list) {
  const parts = list.map((g) => (g.index ? g.toNonIndexed() : g));
  const n = parts.reduce((s, g) => s + g.attributes.position.count, 0);
  const pos = new Float32Array(n * 3); const nor = new Float32Array(n * 3); const uv = new Float32Array(n * 2);
  let o = 0;
  for (const g of parts) {
    const c = g.attributes.position.count;
    pos.set(g.attributes.position.array, o * 3);
    if (g.attributes.normal) nor.set(g.attributes.normal.array, o * 3);
    if (g.attributes.uv) uv.set(g.attributes.uv.array, o * 2);
    o += c;
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  out.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  out.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  return out;
}

/** A grid of quads from a function (i, j) -> [x, y, z] over (si + 1) x (sj + 1) points. */
function sheet(THREE, si, sj, fn, want = null) {
  const pos = []; const uv = []; const idx = [];
  for (let j = 0; j <= sj; j += 1) for (let i = 0; i <= si; i += 1) { pos.push(...fn(i / si, j / sj)); uv.push(i / si, j / sj); }
  for (let j = 0; j < sj; j += 1) for (let i = 0; i < si; i += 1) { const a = j * (si + 1) + i; idx.push(a, a + si + 1, a + 1, a + 1, a + si + 1, a + si + 2); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
  g.computeVertexNormals();
  // wound so the face looks where it should (want: the direction its first point's normal must lean towards)
  if (want) {
    const n = g.attributes.normal; const p0 = fn(0.5, 0.5); const w = typeof want === 'function' ? want(p0) : want;
    const mid = Math.floor((sj / 2)) * (si + 1) + Math.floor(si / 2);
    if (n.getX(mid) * w[0] + n.getY(mid) * w[1] + n.getZ(mid) * w[2] < 0) {
      const ix = g.index.array; for (let k = 0; k < ix.length; k += 3) { const t = ix[k + 1]; ix[k + 1] = ix[k + 2]; ix[k + 2] = t; }
      g.index.needsUpdate = true; g.computeVertexNormals();
    }
  }
  return g;
}
const inward = (p) => [-p[0], 0, -p[2]];
const UP = [0, 1, 0];

const at = (r, a, y) => [r * Math.sin(a), y, -r * Math.cos(a)];

/** part: 'all', 'pale' (the worked stone: the ledge's top, its nosing, the parapet's coping) or 'dark' (the granite risers). */
export function tierGeometry(THREE, tier, part = 'all') {
  const r = radiusOf(tier); const y = ledgeY(tier); const seg = 72; const E = GEO.edge;
  const r0 = r - GEO.front; const r1 = r + GEO.back;
  const bottom = tier === 0 ? -0.3 : ledgeY(tier - 1);
  const pale = [
    // the ledge's top: a curved band (wound so its normal points up)
    sheet(THREE, seg, 1, (u, v) => at(r0 + (r1 - r0) * v, -E + 2 * E * u, y), UP),
    // a nosing: the ledge's lip, a hand's breadth proud of the riser, and its underside
    sheet(THREE, seg, 1, (u, v) => at(r0 - 0.045, E - 2 * E * u, y - 0.09 + 0.09 * v), inward),
    sheet(THREE, seg, 1, (u, v) => at(r0 - 0.045 + 0.045 * v, E - 2 * E * u, y - 0.09), [0, -1, 0]),
    sheet(THREE, seg, 1, (u, v) => at(r0 - 0.045 + 0.045 * v, -E + 2 * E * u, y), UP),
  ];
  // the riser below its front edge (facing the stage)
  const dark = [sheet(THREE, seg, 1, (u, v) => at(r0, E - 2 * E * u, bottom + (y - bottom) * v), inward)];
  if (tier === TIERS - 1) {
    // the parapet behind the top tier: a wall with its own niches' backs, then a coping
    dark.push(sheet(THREE, seg, 1, (u, v) => at(r1, E - 2 * E * u, y + 1.75 * v), inward));
    pale.push(sheet(THREE, seg, 1, (u, v) => at(r1 - 0.05 + 0.4 * v, -E + 2 * E * u, y + 1.75), UP));
    pale.push(sheet(THREE, seg, 1, (u, v) => at(r1 - 0.05, E - 2 * E * u, y + 1.67 + 0.08 * v), inward));
  }
  return merge(THREE, part === 'pale' ? pale : part === 'dark' ? dark : [...pale, ...dark]);
}

export function archPanel(THREE, w, h) {
  const s = new THREE.Shape(); const r = w / 2; const spring = h - r;
  s.moveTo(-r, 0); s.lineTo(r, 0); s.lineTo(r, spring); s.absarc(0, spring, r, 0, Math.PI, false); s.lineTo(-r, 0);
  const g = new THREE.ShapeGeometry(s, 16);
  const p = g.attributes.position; const uv = g.attributes.uv;
  for (let i = 0; i < p.count; i += 1) uv.setXY(i, p.getX(i) / w + 0.5, p.getY(i) / h);
  return g;
}

export function archGeometry(THREE, w, h, thick = 0.035) {
  const r = w / 2; const spring = h - r;
  const ring = new THREE.TorusGeometry(r, thick, 6, 22, Math.PI); ring.translate(0, spring, 0);
  const jamb = (x) => { const c = new THREE.CylinderGeometry(thick, thick, spring, 6); c.translate(x, spring / 2, 0); return c; };
  // a keystone at the crown, and small imposts where the arch springs
  const key = new THREE.BoxGeometry(0.08, 0.12, 0.06); key.translate(0, h + 0.01, 0.01);
  const imp = (x) => { const b = new THREE.BoxGeometry(0.1, 0.035, 0.07); b.translate(x, spring, 0.01); return b; };
  return merge(THREE, [ring, jamb(-r), jamb(r), key, imp(-r), imp(r)]);
}

/** The dome's ribs: meridians from the springing ring up to the oculus, and parallels round it. */
export function ribs(THREE, dome, oculusR) {
  const { centre: c, radius: R, springs, meridians, parallels } = dome;
  const top = Math.asin(Math.min(1, Math.sqrt(Math.max(0, R * R - oculusR * oculusR)) / R));
  const low = Math.asin((springs - c[1]) / R);
  const pt = (lat, lon) => new THREE.Vector3(c[0] + R * Math.cos(lat) * Math.sin(lon), c[1] + R * Math.sin(lat), c[2] - R * Math.cos(lat) * Math.cos(lon));
  const tubes = [];
  for (let m = 0; m < meridians; m += 1) {
    const lon = (m / meridians) * Math.PI * 2;
    const pts = Array.from({ length: 14 }, (_, i) => pt(low + ((top - low) * i) / 13, lon));
    tubes.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, m % 2 ? 0.05 : 0.09, 5, false));
  }
  for (let p = 0; p <= parallels; p += 1) {
    const lat = low + ((top - low) * p) / parallels;
    const pts = Array.from({ length: 64 }, (_, i) => pt(lat, (i / 64) * Math.PI * 2));
    tubes.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 128, p === 0 || p === parallels ? 0.13 : 0.06, 5, true));
  }
  return merge(THREE, tubes);
}

/** Rosettes: one gilded boss at the centre of every coffer (between ribs), as points for an instanced mesh. */
export function cofferCentres(dome, oculusR) {
  const { centre: c, radius: R, springs, meridians, parallels } = dome;
  const top = Math.asin(Math.sqrt(R * R - oculusR * oculusR) / R); const low = Math.asin((springs - c[1]) / R);
  const out = [];
  for (let p = 0; p < parallels; p += 1) {
    const lat = low + ((top - low) * (p + 0.5)) / parallels; const k = R * 0.985;
    for (let m = 0; m < meridians; m += 1) {
      const lon = ((m + 0.5) / meridians) * Math.PI * 2;
      out.push([c[0] + k * Math.cos(lat) * Math.sin(lon), c[1] + k * Math.sin(lat), c[2] - k * Math.cos(lat) * Math.cos(lon)]);
    }
  }
  return out;
}

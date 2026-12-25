// DOM tags projected from 3D. A tag is hidden when its anchor is behind another subunit's drawn fold (ray against the helix
// and strand segments of every other subunit, as capsules of the drawn radius) or when it would collide with a tag already placed. Priority: selected, hovered, cofactor sites, big subunits.
import * as THREE from 'three';

const QUIET = (g) => g === 'small' || g === 'cyt b559' || /\?$/.test(g);

function rayObb(o, d, l) {
  const c = l.c; let tmin = -Infinity; let tmax = Infinity;
  for (let k = 0; k < 3; k += 1) {
    const ax = l.ax[k]; const h = l.h[k] * 0.85;
    const e = ax[0] * (o.x - c[0]) + ax[1] * (o.y - c[1]) + ax[2] * (o.z - c[2]); const f = ax[0] * d.x + ax[1] * d.y + ax[2] * d.z;
    if (Math.abs(f) < 1e-9) { if (Math.abs(e) > h) return null; continue; }
    let t1 = (-e - h) / f; let t2 = (-e + h) / f; if (t1 > t2) [t1, t2] = [t2, t1];
    tmin = Math.max(tmin, t1); tmax = Math.min(tmax, t2); if (tmin > tmax) return null;
  }
  return tmin > 0 ? tmin : null;
}
/** Distance between a ray (o + t d, t > 0) and a segment a-b, with the ray parameter at the closest point. */
function raySeg(o, d, a, b) {
  const ux = b[0] - a[0]; const uy = b[1] - a[1]; const uz = b[2] - a[2];
  const wx = o.x - a[0]; const wy = o.y - a[1]; const wz = o.z - a[2];
  const A = d.x * d.x + d.y * d.y + d.z * d.z; const B = d.x * ux + d.y * uy + d.z * uz; const C = ux * ux + uy * uy + uz * uz;
  const D = d.x * wx + d.y * wy + d.z * wz; const E = ux * wx + uy * wy + uz * wz; const den = A * C - B * B;
  let s = den > 1e-9 ? (B * E - C * D) / den : 0; let u = den > 1e-9 ? (A * E - B * D) / den : (C > 0 ? E / C : 0);
  if (u < 0) { u = 0; s = -D / A; } else if (u > 1) { u = 1; s = (B - D) / A; }
  if (s < 0) s = 0;
  const px = o.x + d.x * s - (a[0] + ux * u); const py = o.y + d.y * s - (a[1] + uy * u); const pz = o.z + d.z * s - (a[2] + uz * u);
  return { dist: Math.hypot(px, py, pz), t: s };
}
const SOLID_R = 0.3;
function occluded(cx, camLocal, target, self, S) {
  const dir = target.clone().sub(camLocal); const dist = dir.length(); dir.normalize();
  const o = new THREE.Vector3(); const d = new THREE.Vector3();
  for (const s of cx.subs) {
    if (s === self || s.ghost.value < 0.5) continue;
    o.copy(camLocal).applyMatrix4(s.Minv); d.copy(dir).transformDirection(s.Minv);
    // quick reject: the ray misses the subunit's bounding sphere
    const lx = o.x - s.centroid.x; const ly = o.y - s.centroid.y; const lz = o.z - s.centroid.z; const tc = -(lx * d.x + ly * d.y + lz * d.z);
    if (lx * lx + ly * ly + lz * lz - tc * tc > (s.boundR + 0.4) ** 2) continue;
    if (S.diagram === 'fold') {
      for (const g of s.meta.cartoon ?? []) {
        if (g.k === 'C') continue;
        for (let i = 0; i + 1 < g.p.length; i += 1) { const h = raySeg(o, d, g.p[i], g.p[i + 1]); if (h.dist < SOLID_R && h.t < dist - 0.3) return true; }
      }
      continue;
    }
    for (const l of s.meta.lobes) {
      if (l.kind === 'spine') { for (let i = 0; i + 1 < l.p.length; i += 1) { const h = raySeg(o, d, l.p[i], l.p[i + 1]); if (h.dist < l.r && h.t < dist - 0.3) return true; } continue; }
      const t = rayObb(o, d, l); if (t !== null && t < dist - 0.2) return true;
    }
  }
  return false;
}

const LEADER_PX = 64;
/** The complex's extent in the current layout, projected: its left and right edges on screen, px. */
function screenBox(cx, S, camera, w, h) {
  const ex = cx.data.extent[S.layout === 'pulled' ? 'pulled' : S.explodeOn ? 'exploded' : 'exact'];
  let x0 = Infinity; let x1 = -Infinity; const v = new THREE.Vector3();
  for (const i of [0, 1]) for (const j of [0, 1]) for (const k of [0, 1]) {
    v.set(i ? ex.hi[0] : ex.lo[0], j ? ex.hi[1] : ex.lo[1], k ? ex.hi[2] : ex.lo[2]).add(cx.group.position).project(camera);
    const px = (v.x * 0.5 + 0.5) * w; x0 = Math.min(x0, px); x1 = Math.max(x1, px);
  }
  void h; return { x0, x1 };
}
/** The 2D proof writes a part's name in its own colour darkened by 0.35 (diagram.js side()). */
const nameColour = (hex) => new THREE.Color(hex).lerp(new THREE.Color('#1d1a26'), 0.35).getStyle();
export function createLabels(container) {
  const pool = new Map();
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); svg.setAttribute('class', 'leaders'); container.appendChild(svg);
  const tag = (key) => { let e = pool.get(key); if (!e) { e = document.createElement('span'); e.className = 'tag'; container.appendChild(e); pool.set(key, e); } return e; };
  return {
    update({ camera, w, h, cxs, S, enabled }) {
      const used = new Set(); let hidden = 0; const lines = [];
      if (enabled) {
        const placed = []; const items = [];
        const v = new THREE.Vector3();
        for (const cx of cxs) {
          const camLocal = camera.position.clone().sub(cx.group.position);
          const groups = new Map(); for (const s of cx.subs) { const g = s.meta.group; (groups.get(g) ?? groups.set(g, []).get(g)).push(s); }
          // textbook: the names are the approved drawing's own (diagram.js labels), placed below; only the fold mode tags groups
          if (S.diagram !== 'fold') groups.clear();
          for (const [g, subs] of groups) {
            const pick = subs.find((s) => s === S.sel) ?? subs.find((s) => s === S.hover);
            if (QUIET(g) && !pick) continue;
            const text = pick ? (S.sel === pick || S.hover === pick ? pick.meta.label : g) : `${/\?$/.test(g) ? subs[0].meta.label : g.replace('alpha', 'α').replace('beta', 'β').replace('gamma', 'γ').replace('delta', 'δ').replace('epsilon', 'ε')}${subs.length > 1 ? ` ×${subs.length}` : ''}`;
            items.push({ key: `${cx.id}:${g}`, text, cx, subs, pick, prio: pick ? 0 : 3 + (1 - Math.min(1, subs.reduce((a, s) => a + s.meta.atoms, 0) / 12000)), kind: 'part' });
          }
          if (S.show.marks && (S.focus !== 'all' || S.show.path)) for (const [name, site] of Object.entries(cx.data.sites)) {
            if (S.show.path && S.pathSites && !S.pathSites.has(`${cx.id}:${name}`)) continue;
            items.push({ key: `${cx.id}@${name}`, text: site.label, cx, site, sub: cx.subs[site.s], prio: 1, kind: 'site' });
          }
        }
        items.sort((a, b) => a.prio - b.prio);
        for (const it of items) {
          let world = null; let anchorSub = null;
          if (it.kind === 'site') {
            anchorSub = it.sub; world = new THREE.Vector3(...it.site.p).applyMatrix4(anchorSub.M).add(it.cx.group.position);
          } else {
            const camLocal = camera.position.clone().sub(it.cx.group.position);
            const ordered = it.pick ? [it.pick] : [...it.subs].sort((a, b) => a.centroid.clone().add(a.base).add(a.user).distanceToSquared(camLocal) - b.centroid.clone().add(b.base).add(b.user).distanceToSquared(camLocal));
            for (const s of ordered) {
              const cpos = s.centroid.clone().applyMatrix4(s.M).add(it.cx.group.position);
              if (!occluded(it.cx, camLocal, cpos.clone().sub(it.cx.group.position), s, S)) { world = cpos; anchorSub = s; break; }
            }
          }
          if (!world) { hidden += 1; continue; }
          v.copy(world).project(camera);
          if (v.z > 1 || v.z < -1) { hidden += 1; continue; }
          const ax = (v.x * 0.5 + 0.5) * w; const ay = (-v.y * 0.5 + 0.5) * h;
          const e = tag(it.key); e.textContent = it.text; const part = it.kind === 'part'; const tw = it.text.length * (part ? 8.4 : 6.6) + 14;
          // a part's name stands off to the side of its complex with a dotted leader, as the 2D proof sets its labels
          let x = ax; const y = ay; let left = false;
          if (part) {
            // outside the complex's drawn extent on the anchor's side, as the 2D proof sets every name beside the drawing
            const box = screenBox(it.cx, S, camera, w, h); left = ax < (box.x0 + box.x1) / 2;
            x = left ? box.x0 - 14 - tw : box.x1 + 14;
            if (x < 4 || x + tw > w - 4) x = left ? ax - LEADER_PX - tw : ax + LEADER_PX;
            // never over a neighbouring complex: then the name stays near its part
            const over = cxs.some((o) => o !== it.cx && (() => { const ob = screenBox(o, S, camera, w, h); return x < ob.x1 && x + tw > ob.x0; })());
            if (over) x = left ? ax - LEADER_PX - tw : ax + LEADER_PX;
          }
          const rect = { x: part ? x : x + 5, y: y - 10, w: tw, h: 20 };
          if (rect.x < 0 || rect.y < 0 || rect.x + rect.w > w || rect.y + rect.h > h || placed.some((r) => rect.x < r.x + r.w && rect.x + rect.w > r.x && rect.y < r.y + r.h && rect.y + rect.h > r.y)) { hidden += 1; continue; }
          placed.push(rect); used.add(it.key);
          if (part) {
            lines.push(`<path d="M${ax.toFixed(1)} ${ay.toFixed(1)} L${(left ? x + tw - 6 : x + 2).toFixed(1)} ${y.toFixed(1)}"/>`);
            e.style.color = nameColour(anchorSub.color);
          } else e.style.color = '';
          e.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px)`; e.style.display = 'block';
          e.classList.toggle('part', part); e.classList.toggle('left', left);
          e.classList.toggle('site', it.kind === 'site'); e.classList.toggle('sel', !!(it.pick && it.pick === S.sel)); void anchorSub;
        }
      }
      if (enabled && S.diagram !== 'fold') {
        // the drawing's labels and letters, at the drawing's places, on the front face of their chain, moved with it
        const v = new THREE.Vector3();
        const toScreen = (p) => { v.copy(p).project(camera); return v.z > 1 || v.z < -1 ? null : [(v.x * 0.5 + 0.5) * w, (-v.y * 0.5 + 0.5) * h]; };
        for (const cx of cxs) {
          for (const [i, d] of (cx.data.drawing?.shapes ?? []).entries()) {
            if (d.k !== 'label' && d.k !== 'letter') continue;
            const sub = d.chain ? cx.subByChain.get(d.chain) : null; const dep = d.chain ? cx.data.depth?.[d.chain] : null;
            const zf = dep ? dep.zc + Math.max(0.3, dep.zh) + 0.05 : cx.data.centre[2];
            const place = (x, y) => { const p = new THREE.Vector3(x, y, zf); if (sub) p.applyMatrix4(sub.M); return p.add(cx.group.position); };
            if (sub && sub.ghost.value < 0.5) continue;
            const key = `${cx.id}#${i}`; const e = tag(key);
            e.textContent = d.t; e.style.color = d.fill; e.classList.add('part'); e.classList.toggle('letter', d.k === 'letter');
            if (d.k === 'letter') {
              const q = toScreen(place(d.x, d.y)); if (!q) continue;
              const tw = d.t.length * 11; e.style.transform = `translate(${Math.round(q[0] - tw / 2)}px, ${Math.round(q[1])}px)`; e.style.display = 'block'; used.add(key); continue;
            }
            const a = toScreen(place(d.ax, d.ay)); const n = toScreen(place(d.nx, d.ny)); if (!a || !n) continue;
            const tw = d.t.length * 8.4 + 8; const x = d.anchor === 'end' ? n[0] - tw : d.anchor === 'middle' ? n[0] - tw / 2 : n[0];
            if (x < 0 || x + tw > w || n[1] < 8 || n[1] > h - 8) { hidden += 1; continue; }
            lines.push(`<path d="M${a[0].toFixed(1)} ${a[1].toFixed(1)} L${n[0].toFixed(1)} ${n[1].toFixed(1)}"/>`);
            e.style.transform = `translate(${Math.round(x)}px, ${Math.round(n[1] - (d.anchor === 'middle' ? 10 : 0))}px)`; e.style.display = 'block'; used.add(key);
          }
        }
      }
      for (const [k, e] of pool) if (!used.has(k)) e.style.display = 'none';
      svg.setAttribute('width', w); svg.setAttribute('height', h); svg.innerHTML = lines.join('');
      return hidden;
    },
  };
}

// Name tags for the Rubisco probe, projected from 3D. Part names stand beside the complex with a dotted leader, in the part's
// own darker colour (as the approved drawing sets them); a name is moved to the nearest part of its group that no other part's
// drawn shape hides, or counted as hidden. Active-site tags stand in a column beside their marks, spread so they never overlap,
// each with a leader to its mark; the marks are drawn through the structure, so these tags are never hidden.
import * as THREE from 'three';
import { primitivesOf } from './textbook.js';

/** A name in its part's own colour: darkened on paper, lightened at night (so it keeps its contrast). */
const nameColour = (hex, night) => new THREE.Color(hex).lerp(new THREE.Color(night ? '#ece2cd' : '#1d1a26'), 0.35).getStyle();
function rayObb(o, d, b) {
  let tmin = -Infinity; let tmax = Infinity;
  for (let k = 0; k < 3; k += 1) {
    const ax = b.ax[k]; const h = b.h[k] * 0.9;
    const e = ax[0] * (o.x - b.c[0]) + ax[1] * (o.y - b.c[1]) + ax[2] * (o.z - b.c[2]); const f = ax[0] * d.x + ax[1] * d.y + ax[2] * d.z;
    if (Math.abs(f) < 1e-9) { if (Math.abs(e) > h) return null; continue; }
    let t1 = (-e - h) / f; let t2 = (-e + h) / f; if (t1 > t2) [t1, t2] = [t2, t1];
    tmin = Math.max(tmin, t1); tmax = Math.min(tmax, t2); if (tmin > tmax) return null;
  }
  return tmin > 0 ? tmin : null;
}
function raySeg(o, d, a, b) {
  const ux = b[0] - a[0]; const uy = b[1] - a[1]; const uz = b[2] - a[2]; const wx = o.x - a[0]; const wy = o.y - a[1]; const wz = o.z - a[2];
  const A = 1; const B = d.x * ux + d.y * uy + d.z * uz; const C = ux * ux + uy * uy + uz * uz; const D = d.x * wx + d.y * wy + d.z * wz; const E = ux * wx + uy * wy + uz * wz; const den = A * C - B * B;
  let s = den > 1e-9 ? (B * E - C * D) / den : 0; let u = den > 1e-9 ? (A * E - B * D) / den : (C > 0 ? E / C : 0);
  if (u < 0) { u = 0; s = -D; } else if (u > 1) { u = 1; s = B - D; }
  if (s < 0) s = 0;
  return { dist: Math.hypot(o.x + d.x * s - (a[0] + ux * u), o.y + d.y * s - (a[1] + uy * u), o.z + d.z * s - (a[2] + uz * u)), t: s };
}
/** Is the point `target` (complex frame) hidden from the camera by a drawn shape of a subunit other than `self`? */
function occluded(cx, camLocal, target, self, S) {
  const dir = target.clone().sub(camLocal); const dist = dir.length(); dir.normalize(); const o = new THREE.Vector3(); const d = new THREE.Vector3();
  for (const s of cx.subs) {
    if (s === self || s.ghost.value < 0.5 || s.real.value > 0.5) continue;
    o.copy(camLocal).applyMatrix4(s.Minv); d.copy(dir).transformDirection(s.Minv);
    if (S.diagram === 'fold') {
      for (const g of s.meta.cartoon) { if (g.k === 'C') continue; for (let i = 0; i + 1 < g.p.length; i += 1) { const h = raySeg(o, d, g.p[i], g.p[i + 1]); if (h.dist < 0.3 && h.t < dist - 0.3) return true; } }
      continue;
    }
    s.prims ??= primitivesOf(s.meta.book);
    for (const b of s.prims.boxes) { const t = rayObb(o, d, b); if (t !== null && t < dist - 0.2) return true; }
    for (const c of s.prims.caps) { const h = raySeg(o, d, c.a, c.b); if (h.dist < c.r && h.t < dist - 0.3) return true; }
  }
  return false;
}

/** The drawn extent of the complex in the current layout (its eight corners), projected: left and right edge on screen, px. */
function screenBox(cx, S, toScreen) {
  const e = cx.data.extent; const k = S.pt > 0.5 ? 'pulled' : S.ex > 0.05 ? 'exploded' : 'exact'; let x0 = Infinity; let x1 = -Infinity;
  for (const i of [0, 1]) for (const j of [0, 1]) for (const l of [0, 1]) {
    const q = toScreen(new THREE.Vector3(i ? e[k].hi[0] : e[k].lo[0], j ? e[k].hi[1] : e[k].lo[1], l ? e[k].hi[2] : e[k].lo[2]).add(cx.group.position));
    if (q) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); }
  }
  return { x0, x1 };
}

/** @param {HTMLElement} container @param {{ large: string, small: string }} [names] the two group names (the embed mode passes them in its language) */
export function createLabels(container, names = { large: 'Large subunit (RbcL)', small: 'Small subunit (RbcS)' }) {
  const pool = new Map();
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); svg.setAttribute('class', 'leaders'); container.appendChild(svg);
  const tag = (key) => { let e = pool.get(key); if (!e) { e = document.createElement('span'); e.className = 'tag'; container.appendChild(e); pool.set(key, e); } return e; };
  return {
    /** sites: [{ key, text, world: Vector3, note? }] to set in a column; returns how many name tags are hidden. */
    update({ camera, w, h, cx, S, enabled, sites, night }) {
      const used = new Set(); const lines = []; let hidden = 0; const placed = [];
      const toScreen = (p) => { const v = p.clone().project(camera); return v.z > 1 || v.z < -1 ? null : [(v.x * 0.5 + 0.5) * w, (-v.y * 0.5 + 0.5) * h]; };
      const free = (r) => r.x >= 0 && r.y >= 0 && r.x + r.w <= w && r.y + r.h <= h && !placed.some((q) => r.x < q.x + q.w && r.x + r.w > q.x && r.y < q.y + q.h && r.y + r.h > q.y);
      if (enabled) {
        // 1. active-site tags: a column beside the marks, at least 24 px apart, leaders to each mark
        const anchors = (sites ?? []).map((s) => ({ ...s, a: toScreen(s.world) })).filter((s) => s.a);
        if (anchors.length) {
          const els = anchors.map((s) => { const e = tag(`site:${s.key}`); e.textContent = s.text; e.className = `tag site${s.note ? ' note' : ''}`; e.style.display = 'block'; return e; });
          const widths = els.map((e) => e.offsetWidth + 4);
          // the whole view sets the column beside the complex; the close-up beside the marks
          const ax = anchors.map((s) => s.a[0]); const bx = S.view === 'site' ? null : screenBox(cx, S, toScreen);
          const right = Math.max(Math.max(...ax) + 70, bx ? bx.x1 + 24 : -Infinity); const left = Math.min(Math.min(...ax) - 70, bx ? bx.x0 - 24 : Infinity);
          const useRight = right + Math.max(...widths) < w - 8 || left - Math.max(...widths) < 8;
          const order = anchors.map((s, i) => i).sort((i, j) => anchors[i].a[1] - anchors[j].a[1]);
          // a tag that wraps (a long note in a narrow frame) pushes the next one down by its own height; one line keeps the 26 px step
          const GAP = 26; const ys = order.map((i) => anchors[i].a[1]); const step = (k) => Math.max(GAP, els[order[k - 1]].offsetHeight + 6);
          const floor = [14]; for (let k = 1; k < ys.length; k += 1) floor.push(floor[k - 1] + step(k));
          for (let k = 1; k < ys.length; k += 1) ys[k] = Math.max(ys[k], ys[k - 1] + step(k));
          const shift = Math.max(0, ys[ys.length - 1] - (h - 16)); for (let k = 0; k < ys.length; k += 1) ys[k] = Math.max(floor[k], ys[k] - shift);
          order.forEach((i, k) => {
            const s = anchors[i]; const e = els[i]; const tw = widths[i]; const y = ys[k];
            const x = useRight ? Math.min(right, w - 8 - tw) : Math.max(8, left - tw);
            e.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px)`; used.add(`site:${s.key}`);
            placed.push({ x, y: y - 10, w: tw, h: Math.max(20, e.offsetHeight) });
            lines.push(`<path class="${s.note ? 'note' : ''}" d="M${s.a[0].toFixed(1)} ${s.a[1].toFixed(1)} L${(useRight ? x - 2 : x + tw + 2).toFixed(1)} ${y.toFixed(1)}"/>`);
            lines.push(`<circle cx="${s.a[0].toFixed(1)}" cy="${s.a[1].toFixed(1)}" r="2.5"/>`);
          });
        }
        // 2. part names: one per group (the selected or hovered part by its own name), beside the complex
        const camLocal = camera.position.clone().sub(cx.group.position);
        const box = screenBox(cx, S, toScreen);
        const groups = [['large', names.large], ['small', names.small]];
        for (const [g, name] of S.view === 'site' ? [] : groups) { // in the active-site close-up only the site's own tags stand
          const subs = cx.subs.filter((s) => s.meta.group === g && s.ghost.value > 0.5);
          if (!subs.length) continue;
          const pick = [S.sel, S.hover].find((s) => s && s.meta.group === g);
          const text = pick ? `${name.split(' (')[0]} ${pick.meta.label.split(' ')[1]}` : `${name} ×${subs.length}`;
          const ordered = pick ? [pick] : [...subs].sort((a, b) => a.centroid.clone().applyMatrix4(a.M).distanceToSquared(camLocal) - b.centroid.clone().applyMatrix4(b.M).distanceToSquared(camLocal));
          let anchor = null; let sub = null;
          for (const s of ordered) { const c = s.centroid.clone().applyMatrix4(s.M); if (!occluded(cx, camLocal, c, s, S)) { anchor = c; sub = s; break; } }
          if (!anchor) { hidden += 1; continue; }
          const a = toScreen(anchor.clone().add(cx.group.position)); if (!a) { hidden += 1; continue; }
          const e = tag(`part:${g}`); e.textContent = text; e.className = 'tag part'; e.style.display = 'block'; e.style.color = nameColour(sub.color, night);
          const tw = e.offsetWidth + 4; const onLeft = a[0] < (box.x0 + box.x1) / 2;
          // beside the complex on the anchor's side; if that runs off the view, beside it on the other side; only then near the anchor
          const sideX = (l) => (l ? box.x0 - 24 - tw : box.x1 + 24); const fits = (x) => x >= 4 && x + tw <= w - 4;
          let x = sideX(onLeft); if (!fits(x)) x = sideX(!onLeft); if (!fits(x)) x = onLeft ? a[0] - 60 - tw : a[0] + 60;
          let rect = { x, y: a[1] - 10, w: tw, h: 20 };
          for (let k = 1; k < 8 && !free(rect); k += 1) rect = { ...rect, y: a[1] - 10 + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 24 };
          if (!free(rect)) { e.style.display = 'none'; hidden += 1; continue; }
          placed.push(rect); used.add(`part:${g}`);
          e.style.transform = `translate(${Math.round(rect.x)}px, ${Math.round(rect.y + 10)}px)`;
          lines.push(`<path d="M${a[0].toFixed(1)} ${a[1].toFixed(1)} L${(rect.x + tw / 2 < a[0] ? rect.x + tw - 4 : rect.x + 2).toFixed(1)} ${(rect.y + 10).toFixed(1)}"/>`);
        }
      }
      for (const [k, e] of pool) if (!used.has(k)) e.style.display = 'none';
      svg.setAttribute('width', w); svg.setAttribute('height', h); svg.innerHTML = lines.join('');
      return hidden;
    },
  };
}

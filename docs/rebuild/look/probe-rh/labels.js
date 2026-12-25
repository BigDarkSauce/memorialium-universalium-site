// Name tags for the rhodium probe, projected from 3D. In the whole view each visible part is named beside the molecule with a
// dotted leader to its atom nearest the camera, in the part's own darker colour. In the coordination and face views the view's
// tags stand in a column beside the molecule, spread so they never overlap, each with a leader to its point; the face view also
// draws the CIP order around each bound carbon as it projects on the screen (numbers on the substituents and an arrow 1 -> 2 -> 3),
// so the reader sees the clockwise or anticlockwise turn that names the face.
import * as THREE from 'three';

const nameColour = (hex, night) => new THREE.Color(hex).lerp(new THREE.Color(night ? '#ece2cd' : '#1d1a26'), 0.35).getStyle();

/** @param {HTMLElement} container @param {(s: object, selected: boolean) => string} [partName] a part's tag (the embed mode passes one in its language) */
export function createLabels(container, partName = (s, selected) => (selected ? `${s.meta.label} (selected)` : s.meta.label)) {
  const pool = new Map();
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); svg.setAttribute('class', 'leaders'); container.appendChild(svg);
  const tag = (key) => { let e = pool.get(key); if (!e) { e = document.createElement('span'); e.className = 'tag'; container.appendChild(e); pool.set(key, e); } return e; };
  return {
    /** tags: [{ key, text, world, note? }] set in a column; cip: [{ centre, subs: [3 Vector3], face, atom }]. Returns 0 (no tag is ever hidden). */
    update({ camera, w, h, cx, S, enabled, night, tags, cip, extent }) {
      const used = new Set(); const lines = []; const placed = [];
      const toScreen = (p) => { const v = p.clone().project(camera); return v.z > 1 || v.z < -1 ? null : [(v.x * 0.5 + 0.5) * w, (-v.y * 0.5 + 0.5) * h]; };
      const free = (r) => r.x >= 0 && r.y >= 0 && r.x + r.w <= w && r.y + r.h <= h && !placed.some((q) => r.x < q.x + q.w + 4 && r.x + r.w + 4 > q.x && r.y < q.y + q.h && r.y + r.h > q.y);
      // the molecule's screen box: every atom of the visible parts, widened by a van der Waals radius (0.2 nm) as it projects there
      let x0 = Infinity; let x1 = -Infinity; let y0 = Infinity; let y1 = -Infinity; void extent;
      const right = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 0).multiplyScalar(0.2);
      for (const s of cx.subs) {
        if (s.ghost.value < 0.5) continue;
        for (let k = s.start; k < s.end; k += 1) {
          const p = new THREE.Vector3(cx.pos[k * 3], cx.pos[k * 3 + 1], cx.pos[k * 3 + 2]).applyMatrix4(s.M).add(cx.group.position);
          const qq = toScreen(p); const qr = toScreen(p.clone().add(right)); if (!qq || !qr) continue; const r = Math.hypot(qr[0] - qq[0], qr[1] - qq[1]);
          x0 = Math.min(x0, qq[0] - r); x1 = Math.max(x1, qq[0] + r); y0 = Math.min(y0, qq[1] - r); y1 = Math.max(y1, qq[1] + r);
        }
      }
      if (enabled) {
        // 1. the view's tags: a column, 26 px apart, beside the drawn molecule (or beside the anchors when the molecule fills the view)
        const anchors = (tags ?? []).map((s) => ({ ...s, a: toScreen(s.world) })).filter((s) => s.a);
        if (anchors.length) {
          const els = anchors.map((s) => { const e = tag(`v:${s.key}`); e.textContent = s.text; e.className = `tag site${s.note ? ' note' : ''}`; e.style.display = 'block'; e.style.color = ''; return e; });
          const widths = els.map((e) => e.offsetWidth + 4); const heights = els.map((e) => Math.max(20, e.offsetHeight));
          // two columns: a tag stands on the side of the molecule its point is on (a note always on the left), each column spread
          const mid = (x0 + x1) / 2; const side = anchors.map((s) => (s.note ? 'left' : s.side ?? (s.a[0] < mid ? 'left' : 'right')));
          for (const col of ['left', 'right']) {
            const ids = anchors.map((s, i) => i).filter((i) => side[i] === col).sort((i, j) => anchors[i].a[1] - anchors[j].a[1]);
            if (!ids.length) continue;
            const ys = ids.map((i) => anchors[i].a[1]);
            for (let k = 1; k < ys.length; k += 1) ys[k] = Math.max(ys[k], ys[k - 1] + (heights[ids[k - 1]] + heights[ids[k]]) / 2 + 8);
            const shift = Math.max(0, ys[ys.length - 1] + heights[ids[ids.length - 1]] / 2 - (h - 30)); for (let k = 0; k < ys.length; k += 1) ys[k] -= shift;
            ys[0] = Math.max(ys[0], 40 + heights[ids[0]] / 2);
            for (let k = 1; k < ys.length; k += 1) ys[k] = Math.max(ys[k], ys[k - 1] + (heights[ids[k - 1]] + heights[ids[k]]) / 2 + 8);
            ids.forEach((i, k) => {
              const s = anchors[i]; const e = els[i]; const tw = widths[i]; const th = heights[i]; const y = ys[k];
              const x = col === 'right' ? Math.min(Math.max(x1 + 24, s.a[0] + 40), w - 8 - tw) : Math.max(8, Math.min(x0 - 24, s.a[0] - 40) - tw);
              e.style.transform = `translate(${Math.round(x)}px, ${Math.round(y - th / 2 + 9)}px)`; used.add(`v:${s.key}`);
              placed.push({ x, y: y - th / 2, w: tw, h: th });
              // a tag on a lettered atom stops its leader at the letter's disc (s.disc px), so the letter stays readable; otherwise a dot marks the point
              const ex = col === 'right' ? x - 2 : x + tw + 2; const dx = ex - s.a[0]; const dy = y - s.a[1]; const dl = Math.hypot(dx, dy) || 1; const k0 = s.disc ? Math.min(s.disc, dl) / dl : 0;
              lines.push(`<path class="${s.note ? 'note' : ''}" d="M${(s.a[0] + dx * k0).toFixed(1)} ${(s.a[1] + dy * k0).toFixed(1)} L${ex.toFixed(1)} ${y.toFixed(1)}"/>`);
              if (!s.disc) lines.push(`<circle cx="${s.a[0].toFixed(1)}" cy="${s.a[1].toFixed(1)}" r="2.5"/>`);
            });
          }
        }
        // 2. the CIP turn around each bound carbon, as projected: 1, 2, 3 on the substituents and an arc arrow through them
        for (const c of cip ?? []) {
          const o = toScreen(c.centre); const ps = c.subs.map(toScreen); if (!o || ps.some((p) => !p)) continue;
          const ang = ps.map((p) => Math.atan2(p[1] - o[1], p[0] - o[0]));
          const R = 40;
          // the numbers stand on a ring around the carbon, each in the direction of its substituent
          ps.forEach((p, k) => {
            const e = tag(`cip:${c.atom}:${k}`); e.textContent = String(k + 1); e.className = 'tag cipnum'; e.style.display = 'block'; used.add(`cip:${c.atom}:${k}`);
            const px = o[0] + Math.cos(ang[k]) * (R + 13); const py = o[1] + Math.sin(ang[k]) * (R + 13);
            e.style.transform = `translate(${Math.round(px - 9)}px, ${Math.round(py)}px)`;
          });
          // sweep from 1 to 2 to 3 the short way each step; screen y points down, so a positive sweep turns clockwise on the screen
          const step = (a, b) => { let d = b - a; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; return d; };
          const d1 = step(ang[0], ang[1]); const d2 = step(ang[1], ang[2]);
          const pts = [];
          const total = d1 + d2; const a0 = ang[0] + Math.sign(total) * 0.25; const span = total - Math.sign(total) * 0.5;
          for (let k = 0; k <= 24; k += 1) { const t = a0 + (span * k) / 24; pts.push([o[0] + R * Math.cos(t), o[1] + R * Math.sin(t)]); }
          const end = pts[pts.length - 1]; const prev = pts[pts.length - 3]; const tx = end[0] - prev[0]; const ty = end[1] - prev[1]; const tl = Math.hypot(tx, ty) || 1; const ux = tx / tl; const uy = ty / tl;
          lines.push(`<path class="cip" d="M${pts.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' L')}"/>`);
          lines.push(`<path class="cip head" d="M${end[0].toFixed(1)} ${end[1].toFixed(1)} L${(end[0] - ux * 10 - uy * 6).toFixed(1)} ${(end[1] - uy * 10 + ux * 6).toFixed(1)} L${(end[0] - ux * 10 + uy * 6).toFixed(1)} ${(end[1] - uy * 10 - ux * 6).toFixed(1)} Z"/>`);
        }
        // 3. part names (whole view): beside the molecule, leader to the part's atom nearest the camera
        if (S.view === 'whole') {
          for (const s of cx.subs) {
            if (s.ghost.value < 0.5 || s.meta.group === 'metal') continue; // rhodium carries its letter; it is named in the coordination view
            // the part's side of the molecule on screen (its centre), and on that side its outermost drawn atom as the anchor
            const pts = s.meta.book.atoms.map((at) => toScreen(new THREE.Vector3(...at.p).applyMatrix4(s.M).add(cx.group.position))).filter(Boolean);
            if (!pts.length) continue;
            const cxs = pts.reduce((v, p) => v + p[0], 0) / pts.length; const onLeft = cxs < (x0 + x1) / 2;
            const a = pts.reduce((b, p) => ((onLeft ? p[0] < b[0] : p[0] > b[0]) ? p : b), pts[0]);
            const e = tag(`part:${s.meta.chain}`); e.textContent = partName(s, s === S.sel); e.className = 'tag part'; e.style.display = 'block'; e.style.color = nameColour(s.color, night);
            const tw = e.offsetWidth + 4;
            const x = Math.max(4, Math.min(w - 4 - tw, onLeft ? x0 - 18 - tw : x1 + 18));
            let rect = { x, y: a[1] - 10, w: tw, h: 20 };
            for (let k = 1; k < 10 && !free(rect); k += 1) rect = { ...rect, y: a[1] - 10 + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 24 };
            placed.push(rect); used.add(`part:${s.meta.chain}`);
            e.style.transform = `translate(${Math.round(rect.x)}px, ${Math.round(rect.y + 10)}px)`;
            lines.push(`<path d="M${a[0].toFixed(1)} ${a[1].toFixed(1)} L${(rect.x + tw / 2 < a[0] ? rect.x + tw - 4 : rect.x + 2).toFixed(1)} ${(rect.y + 10).toFixed(1)}"/>`);
          }
        }
      }
      for (const [k, e] of pool) if (!used.has(k)) e.style.display = 'none';
      svg.setAttribute('width', w); svg.setAttribute('height', h); svg.innerHTML = lines.join('');
      return 0;
    },
  };
}

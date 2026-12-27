// Name tags for the KcsA probe, projected from 3D: two columns beside the picture (anchors left of the view's centre go left, the
// rest right), spread at least 24 px apart, each with a dotted leader to its anchor and a dot on it. Names stand in the darker colour
// of their part (as the approved drawing sets them); notes in italics.
import * as THREE from 'three';

const nameColour = (hex, night) => new THREE.Color(hex).lerp(new THREE.Color(night ? '#ece2cd' : '#1d1a26'), 0.35).getStyle();

/** @param {HTMLElement} container */
export function createLabels(container) {
  const pool = new Map();
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); svg.setAttribute('class', 'leaders'); container.appendChild(svg);
  const tag = (key) => { let e = pool.get(key); if (!e) { e = document.createElement('span'); e.className = 'tag'; container.appendChild(e); pool.set(key, e); } return e; };
  return {
    /** tags: [{ key, text, world: Vector3, colour?, note?, side?: -1|1 }]; box: the complex's screen extent { x0, x1, y0, y1 } (px); stack: rows above and below. */
    update({ camera, w, h, enabled, tags, night, box, stack = false }) {
      const used = new Set(); const lines = [];
      if (enabled && tags.length) {
        const toScreen = (p) => { const v = p.clone().project(camera); return v.z > 1 || v.z < -1 ? null : [(v.x * 0.5 + 0.5) * w, (-v.y * 0.5 + 0.5) * h]; };
        const items = tags.map((t) => ({ ...t, a: toScreen(t.world) })).filter((t) => t.a);
        const cx = box ? (box.x0 + box.x1) / 2 : w / 2;
        if (stack) { // a narrow frame: the left column's tags stand above the structure, the right column's below, one to a row
          const ys = items.map((t) => t.a[1]); const top = Math.max(16, (box ? box.y0 : Math.min(...ys)) - 14); const bottom = Math.min(h - 16, (box ? box.y1 : Math.max(...ys)) + 14);
          for (const side of [-1, 1]) {
            const mine = items.filter((t) => (t.side ?? (t.a[0] < cx ? -1 : 1)) === side).sort((p, q) => p.a[1] - q.a[1]);
            const els = mine.map((t) => { const e = tag(t.key); e.textContent = t.text; e.className = `tag site${t.note ? ' note' : ''}`; e.style.display = 'block'; e.style.color = t.colour ? nameColour(t.colour, night) : ''; return e; });
            const hs = els.map((e) => Math.max(20, e.offsetHeight) + 4); const total = hs.reduce((a, b) => a + b, 0);
            // above: the block ends at the top of the structure (or starts at the frame's top); below: it starts under it (or ends at the foot)
            let y = side < 0 ? Math.max(14, top - total + hs[hs.length - 1]) : Math.min(bottom, h - 14 - total + hs[0]);
            mine.forEach((t, k) => {
              const e = els[k]; const tw = e.offsetWidth + 4;
              const x = Math.max(4, Math.min(w - 4 - tw, t.a[0] - tw / 2)); e.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px)`; used.add(t.key);
              const lx = Math.max(x + 6, Math.min(x + tw - 6, t.a[0])); const ly = side < 0 ? y + hs[k] - 13 : y - 9;
              lines.push(`<path class="${t.note ? 'note' : ''}" d="M${t.a[0].toFixed(1)} ${t.a[1].toFixed(1)} L${lx.toFixed(1)} ${ly.toFixed(1)}"/>`, `<circle cx="${t.a[0].toFixed(1)}" cy="${t.a[1].toFixed(1)}" r="2.5"/>`);
              y += hs[k];
            });
          }
        } else for (const side of [-1, 1]) {
          const mine = items.filter((t) => (t.side ?? (t.a[0] < cx ? -1 : 1)) === side).sort((p, q) => p.a[1] - q.a[1]);
          if (!mine.length) continue;
          const els = mine.map((t) => { const e = tag(t.key); e.textContent = t.text; e.className = `tag site${t.note ? ' note' : ''}`; e.style.display = 'block'; e.style.color = t.colour ? nameColour(t.colour, night) : ''; return e; });
          const widths = els.map((e) => e.offsetWidth + 4);
          const edge = side < 0 ? Math.max(8, (box ? box.x0 : Math.min(...mine.map((t) => t.a[0]))) - 28) : Math.min(w - 8, (box ? box.x1 : Math.max(...mine.map((t) => t.a[0]))) + 28);
          const ys = mine.map((t) => t.a[1]); const GAP = 26;
          for (let k = 1; k < ys.length; k += 1) ys[k] = Math.max(ys[k], ys[k - 1] + GAP);
          const shift = Math.max(0, ys[ys.length - 1] - (h - 16)); for (let k = 0; k < ys.length; k += 1) ys[k] = Math.max(14 + k * GAP, ys[k] - shift);
          mine.forEach((t, k) => {
            const tw = widths[k]; const x = side < 0 ? Math.max(4, edge - tw) : Math.min(w - 4 - tw, edge); const y = ys[k];
            els[k].style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px)`; used.add(t.key);
            // the leader meets the tag on the side that faces its anchor; an anchor above or below the tag meets its top or bottom (no stub
            // running back across the tag)
            const ex = t.a[0] > x + tw ? x + tw + 2 : t.a[0] < x ? x - 2 : t.a[0]; const ey = ex === t.a[0] ? y + (t.a[1] < y ? -9 : 9) : y;
            lines.push(`<path class="${t.note ? 'note' : ''}" d="M${t.a[0].toFixed(1)} ${t.a[1].toFixed(1)} L${ex.toFixed(1)} ${ey.toFixed(1)}"/>`);
            lines.push(`<circle cx="${t.a[0].toFixed(1)}" cy="${t.a[1].toFixed(1)}" r="2.5"/>`);
          });
        }
      }
      for (const [k, e] of pool) if (!used.has(k)) e.style.display = 'none';
      svg.setAttribute('width', w); svg.setAttribute('height', h); svg.innerHTML = lines.join('');
    },
  };
}

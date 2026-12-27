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
    /** tags: [{ key, text, world: Vector3, colour?, note?, side?: -1|1 }]; box: the complex's screen extent { x0, x1 } (px). */
    update({ camera, w, h, enabled, tags, night, box }) {
      const used = new Set(); const lines = [];
      if (enabled && tags.length) {
        const toScreen = (p) => { const v = p.clone().project(camera); return v.z > 1 || v.z < -1 ? null : [(v.x * 0.5 + 0.5) * w, (-v.y * 0.5 + 0.5) * h]; };
        const items = tags.map((t) => ({ ...t, a: toScreen(t.world) })).filter((t) => t.a);
        const cx = box ? (box.x0 + box.x1) / 2 : w / 2;
        for (const side of [-1, 1]) {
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
            lines.push(`<path class="${t.note ? 'note' : ''}" d="M${t.a[0].toFixed(1)} ${t.a[1].toFixed(1)} L${(side < 0 ? x + tw + 2 : x - 2).toFixed(1)} ${y.toFixed(1)}"/>`);
            lines.push(`<circle cx="${t.a[0].toFixed(1)}" cy="${t.a[1].toFixed(1)}" r="2.5"/>`);
          });
        }
      }
      for (const [k, e] of pool) if (!used.has(k)) e.style.display = 'none';
      svg.setAttribute('width', w); svg.setAttribute('height', h); svg.innerHTML = lines.join('');
    },
  };
}

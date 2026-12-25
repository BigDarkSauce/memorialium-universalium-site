// Concept map mock for the light reactions. Positions are fixed in data (col, row), so the map never
// jumps as it fills. Nodes carry a glyph drawn by the same functions the figures use.
import { P, stateAt } from './engine.js';
import * as G from './glyphs.js';
import { scene as gradientScene } from './fig2.js';

export const NODES = [
  { id: 'light', name: 'Light', c: 1.5, r: 0, glyph: () => G.photon(), gs: 1, gx: -30, gy: 0 },
  { id: 'psii', name: 'Photosystem II', short: 'PS II', c: 0, r: 1, cluster: 'A', glyph: () => G.photosystem('P680'), gs: 0.72, gy: -6 },
  { id: 'water', name: 'Water', c: 0, r: 2, cluster: 'A', glyph: G.water, gs: 1.05 },
  { id: 'o2', name: 'Oxygen', c: 0, r: 3, cluster: 'A', glyph: G.oxygen, gs: 1 },
  { id: 'etc', name: 'Electron carriers', short: 'Carriers', c: 1, r: 1, cluster: 'B', glyph: G.electronCarriers, gs: 0.78, gy: -6 },
  { id: 'b6f', name: 'Proton pump', short: 'Pump', c: 2, r: 1, cluster: 'B', glyph: () => [...G.membrane(96, [[-38, 38]]), ...G.pump()], gs: 0.6 },
  { id: 'psi', name: 'Photosystem I', short: 'PS I', c: 3, r: 1, cluster: 'B', glyph: () => G.photosystem('P700'), gs: 0.72, gy: -6 },
  { id: 'nadph', name: 'NADPH', c: 4, r: 1, cluster: 'B', glyph: G.nadph, gs: 1.05 },
  { id: 'gradient', name: 'Proton gradient', short: 'Gradient', c: 2, r: 2, cluster: 'C', glyph: G.gradient, gs: 0.55, gy: 6 },
  { id: 'membrane', name: 'Membrane', c: 2, r: 3, cluster: 'C', glyph: () => G.membrane(120), gs: 0.72 },
  { id: 'synthase', name: 'ATP synthase', short: 'Synthase', c: 3, r: 2, cluster: 'C', glyph: () => [...G.membrane(150, [[-68, 40]]), ...G.synthase(0.3)], gs: 0.36, gy: -20 },
  { id: 'atp', name: 'ATP', c: 4, r: 2, cluster: 'C', glyph: G.atp, gs: 1.35, gx: -4 },
];
export const EDGES = [
  ['light', 'psii', 'excites'], ['light', 'psi', 'excites'], ['psii', 'water', 'splits'], ['water', 'o2', 'releases'],
  ['water', 'gradient', 'adds H⁺ to'], ['psii', 'etc', 'passes e⁻ to'], ['etc', 'b6f', 'powers'], ['b6f', 'gradient', 'pumps H⁺ into'],
  ['b6f', 'psi', 'passes e⁻ to'], ['psi', 'nadph', 'reduces NADP⁺ to'], ['membrane', 'gradient', 'holds back'],
  ['gradient', 'synthase', 'drives'], ['synthase', 'atp', 'makes'],
];
const CLUSTERS = { A: { name: 'Capture light', tint: '#dfe3c4', hue: P.sap }, B: { name: 'Move electrons', tint: '#d9dcea', hue: P.indigo }, C: { name: 'Use the gradient', tint: '#efd5c6', hue: P.madder } };

export function buildMap({ W, H, zoom = 2, known = null, open = null }) {
  const objs = new Map(); const add = (id, o) => objs.set(id, o);
  const tall = H > W;
  const card = tall ? { w: 84, h: 84, name: 10.5, label: 9.5 } : { w: 152, h: 104, name: 13, label: 12 };
  const pos = (n) => (tall
    ? { x: 54 + n.r * ((W - 108) / 3), y: 150 + n.c * ((H - 250) / 4) }
    : { x: 150 + n.c * ((W - 300) / 4), y: 150 + n.r * 170 });
  const byId = new Map(NODES.map((n) => [n.id, { ...n, ...pos(n) }]));
  const isKnown = (id) => !known || known.includes(id);
  const frontier = (id) => !isKnown(id) && EDGES.some(([a, b]) => (a === id && isKnown(b)) || (b === id && isKnown(a)));
  const shown = (id) => isKnown(id) || frontier(id);
  const near = open ? new Set([open]) : null;
  const rects = zoom >= 2 ? [...byId.values()].filter((n) => shown(n.id)).map((n) => ({ x0: n.x - card.w / 2 - 3, x1: n.x + card.w / 2 + 3, y0: n.y - card.h / 2 - 3, y1: n.y + card.h / 2 + 3 })) : [];
  const dimOf = (id) => (near && !near.has(id) ? 0.16 : 1);

  add('title', { kind: 'text', x: tall ? 16 : 32, y: tall ? 34 : 46, text: 'Light reactions', size: tall ? 20 : 26, weight: 700, fill: P.ink });
  const nk = NODES.filter((n) => isKnown(n.id)).length;
  add('sub', { kind: 'text', x: tall ? 16 : 32, y: tall ? 54 : 70, text: known ? `${nk} of ${NODES.length} ideas found · pencil = not yet met` : `${NODES.length} ideas, ${EDGES.length} verified links`, size: tall ? 11.5 : 14, fill: P.ink3 });

  // cluster regions: the bounding box of the member cards
  for (const [key, cl] of Object.entries(CLUSTERS)) {
    const members = [...byId.values()].filter((n) => n.cluster === key);
    if (!members.some((n) => shown(n.id))) continue;
    const pad = tall ? 9 : 16, padB = tall ? 22 : 26;
    const x0 = Math.min(...members.map((n) => n.x)) - card.w / 2 - pad, x1 = Math.max(...members.map((n) => n.x)) + card.w / 2 + pad;
    const y0 = Math.min(...members.map((n) => n.y)) - card.h / 2 - pad - (tall ? 4 : 10), y1 = Math.max(...members.map((n) => n.y)) + card.h / 2 + padB;
    add(`cl.${key}`, { kind: 'rect', x: x0, y: y0, w: x1 - x0, h: y1 - y0, rx: 18, fill: cl.tint, opacity: (zoom === 1 ? 0.95 : 0.5) * (near ? 0.4 : 1), z: 0 });
    if (zoom === 1) {
      const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, got = members.filter((n) => isKnown(n.id)).length;
      const emblem = members.find((n) => ['psii', 'b6f', 'synthase'].includes(n.id));
      const es = (tall ? 0.7 : 1.25) * emblem.gs;
      add(`cl.${key}.g`, { kind: 'g', x: cx, y: (y1 - y0 < (tall ? 150 : 220) ? y0 + (tall ? 36 : 50) : cy - (tall ? 18 : 20)) + (emblem.gy || 0) * es, s: es, children: emblem.glyph(), z: 2 });
      add(`cl.${key}.t`, { kind: 'text', x: cx, y: y1 - (tall ? 38 : 52), text: cl.name, anchor: 'middle', size: tall ? 12.5 : 19, weight: 700, fill: cl.hue, z: 2 });
      add(`cl.${key}.n`, { kind: 'text', x: cx, y: y1 - (tall ? 24 : 32), text: `${got} of ${members.length} ideas`, anchor: 'middle', size: tall ? 10.5 : 13, fill: P.ink3, z: 2 });
      const names = members.map((n) => (isKnown(n.id) ? (n.short || n.name) : '?')).join(' \u00B7 ');
      if (names.length * (tall ? 9 : 12) * 0.5 < x1 - x0 - 8) add(`cl.${key}.m`, { kind: 'text', x: cx, y: y1 - (tall ? 10 : 13), text: names, anchor: 'middle', size: tall ? 9 : 12, fill: P.ink2, z: 2 });
    } else if (!tall) add(`cl.${key}.t`, { kind: 'text', x: x0 + 14, y: y0 + 17, text: cl.name.toUpperCase(), size: 11, track: 0.8, weight: 600, fill: cl.hue, opacity: near ? 0.3 : 0.9, z: 1 });
  }

  // edges
  const border = (n, tx, ty, hw, hh) => { const dx = tx - n.x, dy = ty - n.y; const k = Math.min(hw / Math.abs(dx || 1e-6), hh / Math.abs(dy || 1e-6)); return [n.x + dx * k, n.y + dy * k]; };
  if (zoom === 1) {
    const centre = (key) => { const o = objs.get(`cl.${key}`); return o ? { x: o.x + o.w / 2, y: o.y + o.h / 2, hw: o.w / 2, hh: o.h / 2 } : null; };
    for (const [a, b, text] of [['A', 'B', 'electrons'], ['A', 'C', 'protons from water'], ['B', 'C', 'pumped protons']]) {
      const p = centre(a), q = centre(b); if (!p || !q) continue;
      let s = border(p, q.x, q.y, p.hw + 4, p.hh + 4), e = border(q, p.x, p.y, q.hw + 10, q.hh + 10);
      const len = Math.hypot(e[0] - s[0], e[1] - s[1]);
      if (len < 70) {
        const dx = q.x - p.x, dy = q.y - p.y, arrow = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? '\u2192' : '\u2190') : (dy > 0 ? '\u2193' : '\u2191');
        const label = `${text} ${arrow}`, tw = label.length * card.label * 0.58 + 16, th = card.label + 10, mx = (s[0] + e[0]) / 2, my = (s[1] + e[1]) / 2;
        add(`ce.${a}${b}.lb`, { kind: 'rect', x: mx - tw / 2, y: my - th / 2, w: tw, h: th, rx: th / 2, fill: P.lit, stroke: P.ink2, sw: 1.2, z: 3 });
        add(`ce.${a}${b}.l`, { kind: 'text', x: mx, y: my + card.label * 0.35, text: label, anchor: 'middle', size: card.label, fill: P.ink2, italic: true, z: 3 });
        continue;
      }
      edge(`ce.${a}${b}`, s, e, text, false, 1, 2.4);
    }
  } else {
    EDGES.forEach(([a, b, text], i) => {
      if (!shown(a) || !shown(b) || (!isKnown(a) && !isKnown(b))) return;
      const p = byId.get(a), q = byId.get(b);
      const s = border(p, q.x, q.y, card.w / 2 + 2, card.h / 2 + 2), e = border(q, p.x, p.y, card.w / 2 + 8, card.h / 2 + 8);
      edge(`e.${i}`, s, e, text, !isKnown(a) || !isKnown(b), near ? 0.12 : 1, 1.8, Math.max(p.y, q.y) + card.h / 2);
    });
  }
  function edge(id, s, e, text, pencil, opacity, sw, below) {
    const ang = Math.atan2(e[1] - s[1], e[0] - s[0]); const col = pencil ? P.pencil : P.ink2;
    add(id, { kind: 'path', d: `M${s[0].toFixed(1)} ${s[1].toFixed(1)} L${e[0].toFixed(1)} ${e[1].toFixed(1)}`, stroke: col, sw, dash: pencil ? '5 5' : null, opacity, z: 1 });
    const h = 9; const pt = (a, r) => `${(e[0] + r * Math.cos(a)).toFixed(1)} ${(e[1] + r * Math.sin(a)).toFixed(1)}`;
    add(`${id}.h`, { kind: 'path', d: `M${pt(ang, 6)} L${pt(ang + 2.6, h)} L${pt(ang - 2.6, h)} Z`, fill: col, opacity, z: 1 });
    const tw = text.length * card.label * 0.56 + 12, th = card.label + 8;
    const hits = (x, y) => rects.some((r) => x + tw / 2 > r.x0 && x - tw / 2 < r.x1 && y + th / 2 > r.y0 && y - th / 2 < r.y1);
    let mx = (s[0] + e[0]) / 2, my = (s[1] + e[1]) / 2, placed = false;
    for (const k of [0.5, 0.42, 0.58, 0.34, 0.66, 0.26, 0.74]) { const x = s[0] + (e[0] - s[0]) * k, y = s[1] + (e[1] - s[1]) * k; if (!hits(x, y)) { mx = x; my = y; placed = true; break; } }
    if (!placed && below !== undefined) my = below + th / 2 + 2;
    add(`${id}.lb`, { kind: 'rect', x: mx - tw / 2, y: my - th / 2, w: tw, h: th, rx: th / 2, fill: P.paper, opacity, z: 2 });
    add(`${id}.l`, { kind: 'text', x: mx, y: my + card.label * 0.35, text, anchor: 'middle', size: card.label, fill: col, italic: true, opacity, z: 2 });
  }

  // nodes
  if (zoom >= 2) for (const n of byId.values()) {
    if (!shown(n.id)) continue;
    const k = isKnown(n.id), op = dimOf(n.id), x = n.x - card.w / 2, y = n.y - card.h / 2;
    add(`n.${n.id}`, { kind: 'rect', x, y, w: card.w, h: card.h, rx: 12, fill: k ? P.lit : P.paper, stroke: k ? P.ink : P.pencil, sw: k ? 1.4 : 1.4, dash: k ? null : '5 5', opacity: op, z: 3 });
    if (k) {
      const gs = n.gs * (tall ? 0.62 : 1);
      add(`n.${n.id}.g`, { kind: 'g', x: n.x + (n.gx || 0) * gs, y: n.y - (tall ? 9 : 10) + (n.gy || 0) * (tall ? 0.62 : 1), s: gs, children: n.glyph(), opacity: op, z: 4 });
      add(`n.${n.id}.t`, { kind: 'text', x: n.x, y: y + card.h - (tall ? 8 : 10), text: tall ? (n.short || n.name) : n.name, anchor: 'middle', size: card.name, weight: 600, fill: P.ink, opacity: op, z: 4 });
    } else add(`n.${n.id}.q`, { kind: 'text', x: n.x, y: n.y + 12, text: '?', anchor: 'middle', size: tall ? 30 : 38, fill: P.pencil, weight: 300, opacity: op, z: 4 });
  }

  // an opened node: the live figure in place, neighbours docked on its border as chips
  if (zoom === 3 && open && byId.has(open)) {
    const n = byId.get(open); const pw = tall ? W - 24 : 780, ph = tall ? 416 : 500;
    const px = Math.max(12, Math.min(W - pw - 12, n.x - pw / 2)), py = Math.max(84, Math.min(H - ph - (tall ? 110 : 60), n.y - ph / 2));
    add('pop', { kind: 'rect', x: px, y: py, w: pw, h: ph, rx: 16, fill: P.lit, stroke: P.ink, sw: 1.8, z: 10 });
    add('pop.t', { kind: 'text', x: px + 18, y: py + 30, text: n.name, size: tall ? 17 : 20, weight: 700, fill: P.ink, z: 12 });
    add('pop.s', { kind: 'text', x: px + pw - 18, y: py + 30, text: 'live figure · SPACE runs it', anchor: 'end', size: tall ? 11 : 13, fill: P.ink3, z: 12 });
    const s = tall ? (pw - 20) / 530 : 0.86, fx = tall ? 405 : 395, fw = tall ? 530 : 850;
    const skip = tall ? /^(bar|tr\.|lab\.mem)/ : /^$/;
    const parts = [...stateAt(gradientScene, 5, 0.55).objs.entries()].filter(([id]) => !skip.test(id)).map(([, o]) => o).sort((a, b) => (a.z ?? 0) - (b.z ?? 0));
    add('pop.fig', { kind: 'g', x: px + (pw - fw * s) / 2 - fx * s, y: py + 44 - (tall ? 150 : 140) * s, s, children: parts, key: 'fig', z: 11 });
    const links = EDGES.filter(([a, b]) => a === open || b === open);
    links.forEach(([a, b, text], i) => {
      const out = a === open, other = byId.get(out ? b : a);
      const label = out ? `${text} → ${other.name}` : `${other.name} → ${text}`;
      const cw = label.length * 7.1 + 26, cy = py + ph + 26 + (tall ? i * 42 : 0), cx = px + 14 + (tall ? 0 : i * 250);
      add(`chip.${i}`, { kind: 'rect', x: cx, y: cy - 17, w: cw, h: 34, rx: 17, fill: P.paper, stroke: P.ink, sw: 1.4, z: 12 });
      add(`chip.${i}.t`, { kind: 'text', x: cx + cw / 2, y: cy + 5, text: label, anchor: 'middle', size: 13, fill: P.ink, weight: 600, z: 13 });
      add(`chip.${i}.s`, { kind: 'line', x: cx + 24, y: py + ph, x2: cx + 24, y2: cy - 17, stroke: P.ink, sw: 1.4, z: 11 });
    });
  }
  return { objs, trackers: {} };
}

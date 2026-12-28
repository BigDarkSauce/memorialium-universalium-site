/**
 * Small pieces episode 10's planned deep dives (ep10-d11.js and after) draw with the shared dive kit (js/cinema/dive-kit.js):
 * plates with legible letters, easing, a fade window, a camera key, and a relief map (stone land, glass rivers, water lakes,
 * a stone ridge) from js/core/geb/atlas-cinema.js terrains. Pure; every piece is a body spec plus the kit's fields.
 *
 *   ease · fadeIn · live(local)(a, b) · VIEW(at, pos, look, span) · lerp3
 *   plate(id, text, pos, o) · relief(prefix, terrain, o) · flat(x, z, y)
 */
import { textWidth } from '../dive-kit.js';
import { TERRAINS } from '../../core/geb/atlas-cinema.js';

export const ease = (u) => { const v = Math.min(1, Math.max(0, u)); return v * v * (3 - 2 * v); };
export const fadeIn = (local, a, b) => ease((local - a) / (b - a));
export const live = (local) => (a, b) => fadeIn(local, a, a + 0.8) * (1 - fadeIn(local, b - 0.5, b));
export const VIEW = (at, pos, look, span = 9.0) => ({ at, pos, look, span });
export const lerp3 = (a, b, u) => a.map((x, d) => x + (b[d] - x) * u);

/** A plate with letters standing clear on its face (gold on iron or stone reads best). */
export function plate(id, text, pos, { height = 0.3, font = 'mono', slab = 'iron', ink = 'gold', pad = 0.22, depth = 0.1, ...rest } = {}) {
  const lines = String(text).split('\n'); const w = Math.max(...lines.map((l) => textWidth(l, height, font))) + pad * 2; const h = lines.length * height * 1.35 + pad;
  return [
    { id: `${id}-plate`, kind: 'slab', material: slab, channel: 2, pos, size: [w, h, depth], g: Math.round(Math.min(500, 90 + w * h * 40)), ...rest },
    ...lines.map((l, k) => ({ id: `${id}-t${k}`, kind: 'text', text: l, pos: [pos[0], pos[1] + ((lines.length - 1) / 2 - k) * height * 1.35, pos[2] + depth / 2 + 0.12], height, font, material: ink, channel: 3, ...rest })),
  ];
}

export const LAND_Y = -1.0;
export const flat = (x, z, y = LAND_Y) => [x, y, z];
/** The wordless atlas: a stone land, rivers of blue glass, lakes of water and a stone ridge (all of one terrain). */
export function relief(prefix, terrain, { y = LAND_Y, ...rest } = {}) {
  const T = TERRAINS[terrain];
  return [
    { id: `${prefix}land`, kind: 'slab', material: 'stone', channel: 1, pos: [0, y - 0.1, 0], size: [7.6, 0.2, 4.2], g: 420, ...rest },
    ...T.rivers.map((r, k) => ({ id: `${prefix}river${k}`, kind: 'band', material: 'glass', tint: '#5aa6ff', channel: 2, path: r.map(([x, z]) => [x, y + 0.06, z]), width: k ? 0.13 : 0.2, flat: true, g: 160, ...rest })),
    ...T.lakes.map(([x, z, r], k) => ({ id: `${prefix}lake${k}`, kind: 'water', material: 'water', channel: 2, pos: [x, y + 0.025, z], radius: r, g: 90, ...rest })),
    { id: `${prefix}ridge`, kind: 'spheres', material: 'stone', channel: 2, radius: 0.3, points: T.ridge.flatMap(([x, z], k) => [[x, y - 0.1, z], [x + 0.25, y - 0.14, z + 0.2]]), g: 160, ...rest },
  ];
}

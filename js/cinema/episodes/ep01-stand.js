/**
 * What holds episode 1's deep dives up (dives 4 to 8): plaques and rows of tiles stand on two thin iron rods behind them,
 * down to the table, so nothing hangs in the air (tools/scene-check.mjs). Rods sit behind the back face, never across the
 * writing. Pure; the pieces are body specs for the shared kit (js/cinema/dive-kit.js) with episode 1's set ids.
 *   up(pieces, o?)      marks the first slab of a board or tile row to stand on rods
 *   ledge(pieces, o?)   a stone ledge under a row of tiles (the row's slabs), standing on rods
 *   standSet(name, layout, labels)   ep01-parts set(), whose layout gets the rods of every marked slab, named name-postK-L|R
 */
import { set } from './ep01-parts.js';

export const FLOOR = -1.9;
const keep = (p) => Object.fromEntries(['from', 'to', 'alpha', 'delay'].filter((k) => p[k] !== undefined).map((k) => [k, p[k]]));

/** Mark the first slab in a list of pieces to stand on rods (spread: rods at ±spread of its width). */
export const up = (pieces, { spread = 0.32, floorY = FLOOR, thick = 0.022 } = {}) => {
  const i = pieces.findIndex((p) => p && p.kind === 'slab');
  return pieces.map((p, k) => (k === i ? { ...p, stand: { spread, floorY, thick } } : p));
};

/** A stone ledge under the slabs of a tile row, itself on rods; the tiles rest on it. */
export function ledge(pieces, { thick = 0.06, spread = 0.36, floorY = FLOOR } = {}) {
  const slabs = pieces.filter((p) => p && p.kind === 'slab'); if (!slabs.length) return pieces;
  const x0 = Math.min(...slabs.map((s) => s.pos[0] - s.size[0] / 2)); const x1 = Math.max(...slabs.map((s) => s.pos[0] + s.size[0] / 2));
  const y0 = Math.min(...slabs.map((s) => s.pos[1] - s.size[1] / 2)); const z = slabs[0].pos[2]; const d = slabs[0].size[2];
  const shelf = { kind: 'slab', material: 'stone', channel: 1, tint: '#3a3632', pos: [(x0 + x1) / 2, y0 - thick / 2 - 0.004, z - 0.01], size: [x1 - x0 + 0.12, thick, d], g: 40, ...keep(slabs[0]), stand: { spread, floorY, thick: 0.022 } };
  return [shelf, ...pieces];
}

/** Two rods behind a slab, from a third of the way up its back down to the floor. */
function rods(name, k, p) {
  const { spread, floorY, thick } = p.stand; const [x, y, z] = p.pos; const [w, h, d] = p.size;
  if (y - h / 2 <= floorY + 0.1) return [];
  const zb = z - d / 2 - thick - 0.006; const top = y - h / 2 + Math.min(h * 0.4, 0.3);
  return ['L', 'R'].map((s, i) => ({ id: `${name}-post${k}-${s}`, kind: 'bar', material: 'iron', channel: 1, tint: '#4a4440', a: [x + (i ? 1 : -1) * w * spread, top, zb], b: [x + (i ? 1 : -1) * w * spread, floorY, zb], thick, g: 18, ...keep(p) }));
}

export function withRods(name, pieces) {
  let k = 0; const out = [];
  for (const p of pieces.filter(Boolean)) { out.push(p); if (p.stand) { out.push(...rods(name, k, p)); k += 1; } }
  return out;
}

export const standSet = (name, layout, labels) => set(name, (l) => withRods(name, layout(l)), labels);

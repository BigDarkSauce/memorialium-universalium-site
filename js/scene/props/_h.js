// Shorthand shared by the prop families: the part record of the contract, and channel makers.

import { join } from '../kit/index.js';
import { rotAbout, scaleAbout, shift, clamp01 } from './model.js';

export * from '../kit/index.js';
export { rotAbout, scaleAbout, shift, clamp01 };

/**
 * One named part of a prop (note 18, B.3): { id, solid, strokes, tone, material }.
 * @param {string} id @param {string} material a preset of js/scene/materials.js
 * @param {string|null} tone "a".."e" | "ink" | "paper" | "accent" | null for the material's own colour
 * @param {...import('../kit/index.js').Solid} solids
 */
export function part(id, material, tone, ...solids) {
  const s = join(...solids);
  return { id, solid: s.geometry, strokes: s.strokes, silhouette: s.silhouette, open: s.open === true, material, tone };
}

const pick = (m, ids) => (typeof ids === 'string' && ids.endsWith('*') ? m.ids(ids.slice(0, -1)) : ids);

// Channel makers. A channel is (model, value) => void and is the only way a value changes a prop.
/** Liquid level: the part is scaled along z about its floor z0. */
export const level = (ids, z0, min = 0.02) => (m, v) => m.pose(pick(m, ids), scaleAbout([0, 0, z0], 1, 1, Math.max(min, v)));
/** Rotation about a fixed axis through a point. */
export const turn = (ids, point, axis, k = 1) => (m, v) => m.pose(pick(m, ids), rotAbout(point, axis, v * k));
/** Travel along a direction. */
export const slide = (ids, dir) => (m, v) => m.pose(pick(m, ids), shift(dir[0] * v, dir[1] * v, dir[2] * v));
/** Glow: the part's colour goes to a lit material and it stops taking shade. */
export const glow = (ids, material = 'ember', tone = null, self = 0.8) => (m, v) => { const k = clamp01(v); m.tint(pick(m, ids), material, tone, k); m.glow(pick(m, ids), k * self); };
/** Heat tint: toward the accent pigment, still shaded. */
export const heat = (ids) => (m, v) => m.tint(pick(m, ids), 'cloth', 'accent', clamp01(v) * 0.85);
/** Count: the first n parts whose id starts with the prefix are shown. */
export const count = (prefix) => (m, v) => m.ids(prefix).forEach((id, i) => m.show(id, i < Math.round(v)));
/** Several channels under one name. */
export const both = (...fns) => (m, v) => { for (const fn of fns) fn(m, v); };

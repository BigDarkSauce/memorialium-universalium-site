/**
 * Per-node framing (plan 3.5): the camera looks at the bodies a node is about, with some of their
 * surroundings, and moves only when that set changes. Pure: plain arrays, no three.js, no DOM.
 */

/** Share of the focused bodies' size left around them as context. */
export const CONTEXT_MARGIN = 0.28;
export const FOCUS_SECONDS = 0.45;

const AXES = [0, 1, 2];

/** @param {number[][]} points [x, y, z] each @returns {{ min: number[], max: number[] }|null} */
export function boxOf(points) {
  if (!points?.length) return null;
  const min = [Infinity, Infinity, Infinity];
  const max = [-Infinity, -Infinity, -Infinity];
  for (const p of points) for (const k of AXES) { if (p[k] < min[k]) min[k] = p[k]; if (p[k] > max[k]) max[k] = p[k]; }
  return min.every(Number.isFinite) && max.every(Number.isFinite) ? { min, max } : null;
}

/** Grow a box about its middle by a share of its largest side, the same on every axis. */
export function padBox(box, margin = CONTEXT_MARGIN) {
  const pad = Math.max(...AXES.map((k) => box.max[k] - box.min[k])) * Math.max(0, margin) / 2;
  return { min: box.min.map((v) => v - pad), max: box.max.map((v) => v + pad) };
}

export const lerpBox = (a, b, k) => ({ min: a.min.map((v, i) => v + (b.min[i] - v) * k), max: a.max.map((v, i) => v + (b.max[i] - v) * k) });

/** Smooth start and stop; k outside 0..1 is clamped. */
export const ease = (k) => { const t = Math.min(1, Math.max(0, k)); return t * t * (3 - 2 * t); };

export const cornersOf = (box) => [0, 1, 2, 3, 4, 5, 6, 7].map((i) => [i & 1 ? box.max[0] : box.min[0], i & 2 ? box.max[1] : box.min[1], i & 4 ? box.max[2] : box.min[2]]);

/** Do two id lists name the same set? Order and repeats do not matter. */
export function sameSet(a, b) {
  const x = new Set(a);
  const y = new Set(b);
  return x.size === y.size && [...x].every((id) => y.has(id));
}

/**
 * The state of a focus move. `step` advances it; `boxAt` is what the camera should be fitted to now.
 *   start(from, ids) -> { ids, from, k: 0 }   from: the box the camera holds now (null: nothing to ease from)
 */
export const startFocus = (from, ids) => ({ ids: [...new Set(ids)], from, k: from ? 0 : 1 });
export const stepFocus = (focus, dt, seconds = FOCUS_SECONDS) => (focus.k >= 1 ? focus : { ...focus, k: Math.min(1, focus.k + Math.max(0, Number.isFinite(dt) ? dt : 0) / seconds) });
export const boxAt = (focus, target) => (focus.k >= 1 || !focus.from ? target : lerpBox(focus.from, target, ease(focus.k)));

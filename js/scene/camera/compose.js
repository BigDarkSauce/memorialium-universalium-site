// Composition helpers for the scene director. Pure: no DOM, no three.js, no clock.
//
//   freeAreas   the rectangles of the stage that no panel covers (a Try-it card, a caption), so a
//               shot is fitted beside the panels and centred in what is left, never under them
//   castOf      who an unnamed shot is fitted to: what stands, with the wiring kept as a soft body
//   neighbours  the actors standing next to one (a handover frames the actor handed over with them)

import { boxCentre, boxRadius, unionBox } from './solve.js';

/** Prop kinds that are a path between things, not a thing: they never set the size of a frame. */
export const PATH_KINDS = Object.freeze(['wire']);
export const CAST = Object.freeze({ raised: 0.08, near: 2, reach: 0.6, smallest: 16 });

/** A rectangle in either spelling ({ x, y, w, h } of the label layer, { x, y, width, height } here). */
export function toRect(r) {
  if (!r) return null;
  const width = Number(r.width ?? r.w);
  const height = Number(r.height ?? r.h);
  const x = Number(r.x);
  const y = Number(r.y);
  if (![x, y, width, height].every(Number.isFinite) || width <= 0 || height <= 0) return null;
  return { x, y, width, height };
}

const overlap = (a, b) => Math.max(0, Math.min(a.x + a.width, b.x + b.width) - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.y + a.height, b.y + b.height) - Math.max(a.y, b.y));
const inside = (a, b) => a.x >= b.x - 1e-9 && a.y >= b.y - 1e-9 && a.x + a.width <= b.x + b.width + 1e-9 && a.y + a.height <= b.y + b.height + 1e-9;

/**
 * The largest rectangles of `free` that touch none of the keep-out rectangles, largest first.
 * Each is maximal (it cannot grow on any side); rectangles under `share` of the largest are left out.
 * With no keep-out in the way the answer is `free` itself.
 * @param {{x:number,y:number,width:number,height:number}} free
 * @param {Array<object>} keepOuts rectangles in either spelling; those outside `free` are ignored
 * @param {{ share?: number, most?: number }} [q]
 * @returns {Array<{x:number,y:number,width:number,height:number}>} never empty
 */
export function freeAreas(free, keepOuts, { share = 0.35, most = 4 } = {}) {
  const outs = (keepOuts ?? []).map(toRect).filter((k) => k && overlap(k, free) > 0.5);
  if (outs.length === 0) return [free];
  const cut = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
  const xs = [...new Set([free.x, free.x + free.width, ...outs.flatMap((k) => [cut(k.x, free.x, free.x + free.width), cut(k.x + k.width, free.x, free.x + free.width)])])].sort((a, b) => a - b);
  const ys = [...new Set([free.y, free.y + free.height, ...outs.flatMap((k) => [cut(k.y, free.y, free.y + free.height), cut(k.y + k.height, free.y, free.y + free.height)])])].sort((a, b) => a - b);
  const found = [];
  for (let i = 0; i < xs.length; i += 1) for (let j = i + 1; j < xs.length; j += 1) for (let m = 0; m < ys.length; m += 1) for (let n = m + 1; n < ys.length; n += 1) {
    const r = { x: xs[i], y: ys[m], width: xs[j] - xs[i], height: ys[n] - ys[m] };
    if (r.width < CAST.smallest || r.height < CAST.smallest) continue;
    if (outs.some((k) => overlap(k, r) > 0.5)) continue;
    found.push(r);
  }
  if (found.length === 0) return [free];
  found.sort((a, b) => b.width * b.height - a.width * a.height);
  const maximal = [];
  for (const r of found) if (!maximal.some((m) => inside(r, m))) maximal.push(r);
  const best = maximal[0].width * maximal[0].height;
  return maximal.filter((r) => r.width * r.height >= share * best).slice(0, most);
}

/** One string for a free rectangle and its keep-outs, to the pixel: when it changes the shot is solved again. */
export function areaKey(free, keepOuts) {
  const n = (v) => Math.round(v);
  const one = (r) => `${n(r.x)},${n(r.y)},${n(r.width)},${n(r.height)}`;
  return [one(free), ...(keepOuts ?? []).map(toRect).filter(Boolean).map(one)].join('|');
}

/**
 * Who an unnamed shot (establish, wide, a handover with nobody named) is fitted to.
 * hard: what stands (lift at or over CAST.raised) and is a thing; soft: the standing wiring.
 * While nothing stands yet the answer is everybody with bounds, so the flat sheet is filmed whole.
 * @param {Array<{ id: string, box: object, lift?: number, kind?: string|null }>} actors
 * @returns {{ hard: object[], soft: object[], ids: string[] }}
 */
export function castOf(actors) {
  const up = actors.filter((a) => a.box && (a.lift ?? 1) >= CAST.raised);
  const things = up.filter((a) => !PATH_KINDS.includes(a.kind));
  if (things.length === 0) { const all = actors.filter((a) => a.box); return { hard: all.map((a) => a.box), soft: [], ids: all.map((a) => a.id) }; }
  return { hard: things.map((a) => a.box), soft: up.filter((a) => PATH_KINDS.includes(a.kind)).map((a) => a.box), ids: things.map((a) => a.id) };
}

const gap = (a, b) => Math.hypot(...[0, 1, 2].map((k) => Math.max(0, a.min[k] - b.max[k], b.min[k] - a.max[k])));

/**
 * The actors standing next to one: the nearest `n` things by the gap between boxes (its own kind first), no farther off
 * than CAST.reach of the radius of everything that stands (the nearest one is taken however far). Wiring and flat
 * sketches are not neighbours.
 * @param {string} id @param {Array<{ id: string, box: object, lift?: number, kind?: string|null }>} actors
 * @returns {string[]} ids, nearest first
 */
export function neighbours(id, actors, n = CAST.near) {
  const me = actors.find((a) => a.id === id && a.box);
  if (!me) return [];
  const others = actors.filter((a) => a.id !== id && a.box && (a.lift ?? 1) >= CAST.raised && !PATH_KINDS.includes(a.kind));
  if (others.length === 0) return [];
  const reach = CAST.reach * boxRadius(unionBox([me.box, ...others.map((a) => a.box)]));
  // one of its own kind (the other resistor of the fork) counts as half as far: that is the comparison the learner is handed
  const far = (a) => (gap(me.box, a.box) + 1e-3 * Math.hypot(...boxCentre(a.box).map((v, k) => v - boxCentre(me.box)[k]))) * (me.kind && a.kind === me.kind ? 0.5 : 1);
  // the nearest one always (nobody is handed over alone), the rest only when they stand within reach
  return others.map((a) => ({ id: a.id, d: far(a) })).sort((a, b) => a.d - b.d).filter((a, i) => i === 0 || a.d <= reach).slice(0, n).map((a) => a.id);
}

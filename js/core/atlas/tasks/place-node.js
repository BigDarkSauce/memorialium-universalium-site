/**
 * Map task "place a node": four nodes are lifted off the map and one is named; the learner puts it back in
 * the gap it came from. Scored by distance to the stored position, and by whether it lands beside one of
 * its neighbours. Pure. See rebuild-edge.js for the shape every task shares.
 */
import { indexAtlas, list } from '../schema.js';
import { attempt, met, rngOf } from './common.js';

export const type = 'place-node';
const LIFTED = 4;

const centre = (r) => ({ x: r.x + r.w / 2, y: r.y + r.h / 2 });
const far = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

export function make(atlas, fog, seed, opts = {}) {
  const rng = rngOf(`${type}:${seed}`);
  const ix = indexAtlas(atlas);
  const known = list(atlas.nodes).filter((n) => n.target && met(fog, n.id) && (opts.zoom === undefined || n.zoom === opts.zoom));
  const groupOf = (n) => known.filter((m) => m.zoom === n.zoom && m.lesson === n.lesson && m.parent === n.parent);
  const able = known.filter((n) => groupOf(n).length >= LIFTED && (opts.node === undefined || n.id === opts.node));
  if (able.length === 0) return null;
  const n = rng.pick(able);
  const lifted = [n, ...rng.shuffle(groupOf(n).filter((m) => m.id !== n.id)).slice(0, LIFTED - 1)];
  const slots = rng.shuffle(lifted).map((m, i) => ({ id: `s${i}`, x: m.x, y: m.y, w: m.w, h: m.h }));
  const beside = [...ix.out(n.id).map((e) => e.to), ...ix.into(n.id).map((e) => e.from)].filter((id) => !lifted.some((m) => m.id === id));
  return {
    type, node: n.id, lesson: n.lesson, zoom: n.zoom, title: n.title, lifted: lifted.map((m) => m.id), slots,
    key: { x: n.x, y: n.y, w: n.w, h: n.h, target: n.target, beside: beside.map((id) => centre(ix.node(id))) },
  };
}

export function score(task, answer) {
  const k = task.key;
  // A slot is a place on the map or it is not the right one: slots are compared, never measured.
  if (answer?.slot !== undefined) {
    const slot = task.slots.find((s) => s.id === answer.slot);
    const outcome = slot && slot.x === k.x && slot.y === k.y ? 'right' : 'wrong';
    return { outcome, parts: { place: outcome === 'right' }, events: [attempt(type, task.lesson, k.target, outcome)] };
  }
  // A free drop is measured: on its place, or near it and beside one of its neighbours.
  const at = Number.isFinite(answer?.x) && Number.isFinite(answer?.y) ? { x: answer.x, y: answer.y } : null;
  const reach = Math.hypot(k.w, k.h) / 2;
  let outcome = 'wrong';
  if (at !== null) {
    const drop = { x: at.x + k.w / 2, y: at.y + k.h / 2 };
    const distance = far(drop, centre(k));
    const near = k.beside.some((c) => far(drop, c) <= far(centre(k), c) + reach);
    outcome = distance <= reach ? 'right' : distance <= 3 * reach && near ? 'partial' : 'wrong';
  }
  return { outcome, parts: { place: outcome === 'right' }, events: [attempt(type, task.lesson, k.target, outcome)] };
}

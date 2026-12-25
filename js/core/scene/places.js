// Layout solver of mu-scene/1: PlaceRef words become positions, from footprints alone (design
// note 18, B.1: a scene never carries a coordinate). Pure and deterministic.
//
// World frame: x to the right, y up, z towards the viewer; the ground is y = 0 and the scene is
// centred on the origin. Units are scene units (a hand-sized prop is about 1 across).
//
// PlaceRef grammar:  centre | left | right | back | front
//                    on:<actor>   standing on top of it        in:<actor>   inside it
//                    ring:<i>/<n> | row:<i>/<n> | grid:<i>/<n>  i counts from 1
// An actor with no `at` joins a row in front of everything else.

import { PLACE_PREFIXES, PLACE_WORDS, propOf } from './registry.js';

const GAP = 0.35;
const ID = /^[\p{L}_][\p{L}\p{N}_]*$/u;

/**
 * @param {unknown} ref
 * @returns {{ kind: 'word', word: string } | { kind: 'on' | 'in', actor: string } | { kind: 'ring' | 'row' | 'grid', i: number, n: number } | null}
 */
export function parsePlaceRef(ref) {
  if (typeof ref !== 'string') return null;
  if (PLACE_WORDS.includes(ref)) return { kind: 'word', word: ref };
  const colon = ref.indexOf(':');
  const kind = colon < 0 ? '' : ref.slice(0, colon);
  if (!PLACE_PREFIXES.includes(kind)) return null;
  const rest = ref.slice(colon + 1);
  if (kind === 'on' || kind === 'in') return ID.test(rest) ? { kind, actor: rest } : null;
  const m = /^(\d{1,3})\/(\d{1,3})$/.exec(rest);
  if (!m) return null;
  const i = Number(m[1]);
  const n = Number(m[2]);
  return i >= 1 && n >= 1 && i <= n ? { kind, i, n } : null;
}

/** Props that can stand for "some" of a thing (one molecule for some sugar, one bead for a joule). */
export const COUNT_PROPS = Object.freeze(['molecule', 'droplet', 'atom', 'packet']);
/** One such prop is drawn at no more than this share of the largest other actor's size (critic r5, 8). */
export const COUNT_SHARE = 0.4;
const SIZE_RANGE = [0.5, 2];
const sizeWord = (a) => (typeof a?.p?.size === 'number' && Number.isFinite(a.p.size) ? Math.min(SIZE_RANGE[1], Math.max(SIZE_RANGE[0], a.p.size)) : 1);

/** Does Actor.p.count mean "this many of them" (a crowd laid out member by member, js/scene/world/crowd.js)? Pure. */
export function isCrowdSpec(actor) {
  const n = Number(actor?.p?.count);
  if (!Number.isFinite(n) || n < 2) return false;
  if (['molecule', 'droplet', 'packet'].includes(actor.prop)) return !(actor.prop === 'molecule' && /generic/i.test(actor.p.variant ?? ''));
  return actor.prop === 'atom' && /cloud|gas|particle/i.test(actor.p.variant ?? '');
}

/**
 * The size one counting prop that is not a crowd (a single molecule standing for "some sugar") is drawn at: never more
 * than COUNT_SHARE of the largest other actor, so a stand-in for a store does not take half the frame beside the things
 * it is stored by. The layout, the validator's frame estimate and the world all read this one number, so the size a
 * scene states and the size drawn cannot drift apart unseen. Pure.
 * @param {object} actor an Actor @param {object[]} actors every Actor of the scene
 * @returns {number|null} the size to draw, or null: as written
 */
export function countCap(actor, actors) {
  if (!COUNT_PROPS.includes(actor?.prop) || isCrowdSpec(actor)) return null;
  const others = (actors ?? []).filter((s) => s && s.id !== actor.id && !COUNT_PROPS.includes(s.prop)).map(sizeWord);
  if (others.length === 0) return null;
  const cap = Math.max(SIZE_RANGE[0], Math.max(...others) * COUNT_SHARE);
  return sizeWord(actor) > cap + 1e-9 ? cap : null;
}

/** Size of an actor: measured footprint if the caller has one, else the registry's, times p.size (capped by countCap). */
export function sizeOf(actor, ctx = {}) {
  const measured = ctx.footprints?.[actor.id] ?? ctx.footprints?.[actor.prop] ?? null;
  const base = measured ?? propOf(actor.prop)?.footprint ?? { w: 0.8, d: 0.8, h: 0.8 };
  // a measured footprint is of the model as built, at its drawn size already (the world passes size 1 with it)
  const k = (measured ? null : countCap(actor, ctx.actors)) ?? sizeWord(actor);
  return { w: base.w * k, d: base.d * k, h: base.h * k };
}

/** Where each actor stands once the first `upTo` steps have played: `move` and `attach` re-place it. */
function refsAt(scene, upTo) {
  const refs = new Map(scene.actors.map((a) => [a.id, a.at]));
  const ids = new Set(refs.keys());
  (Array.isArray(scene.steps) ? scene.steps : []).slice(0, upTo).forEach((step) => {
    for (const act of step.do ?? []) {
      if ((act.verb !== 'move' && act.verb !== 'attach') || typeof act.to !== 'string') continue;
      const to = ids.has(act.to) ? `on:${act.to}` : act.to;
      for (const who of Array.isArray(act.who) ? act.who : [act.who]) if (ids.has(who)) refs.set(who, to);
    }
  });
  return refs;
}

function spread(items, axis, at) {
  const total = items.reduce((a, it) => a + it.size[axis === 'x' ? 'w' : 'd'], 0) + GAP * (items.length - 1);
  let cursor = -total / 2;
  for (const it of items) {
    const len = it.size[axis === 'x' ? 'w' : 'd'];
    it[axis] = cursor + len / 2;
    it[axis === 'x' ? 'z' : 'x'] = at;
    cursor += len + GAP;
  }
  return total;
}

function relax(ground) {
  for (let pass = 0; pass < 60; pass += 1) {
    let moved = false;
    for (let i = 0; i < ground.length; i += 1) {
      for (let j = i + 1; j < ground.length; j += 1) {
        const a = ground[i];
        const b = ground[j];
        const ox = (a.size.w + b.size.w) / 2 + GAP - Math.abs(b.x - a.x);
        const oz = (a.size.d + b.size.d) / 2 + GAP - Math.abs(b.z - a.z);
        if (ox <= 1e-9 || oz <= 1e-9) continue;
        moved = true;
        const wa = a.pinned ? 0 : b.pinned ? 1 : 0.5;
        if (ox <= oz) {
          const s = b.x >= a.x ? 1 : -1;
          a.x -= s * ox * wa; b.x += s * ox * (1 - wa);
        } else {
          const s = b.z >= a.z ? 1 : -1;
          a.z -= s * oz * wa; b.z += s * oz * (1 - wa);
        }
      }
    }
    if (!moved) break;
  }
}

/**
 * Resolve every actor's PlaceRef to a position.
 * @param {object} scene a mu-scene/1 scene
 * @param {{ footprints?: Record<string, { w: number, d: number, h: number }>, upTo?: number }} [ctx]
 *   footprints by actor id or prop name (measured by the prop builders); upTo = number of steps already played
 * @returns {{ places: Record<string, { x: number, y: number, z: number, rot: number, w: number, d: number, h: number, parent: string | null, ref: string | null }>,
 *   bounds: { min: number[], max: number[] }, radius: number, faults: { path: string, code: string, message: string }[] }}
 */
export function resolvePlaces(scene, ctx = {}) {
  const actors = Array.isArray(scene?.actors) ? scene.actors.filter((a) => a && typeof a.id === 'string') : [];
  const refs = refsAt({ ...scene, actors }, ctx.upTo ?? 0);
  const faults = [];
  const items = actors.map((a, index) => {
    let ref = parsePlaceRef(refs.get(a.id));
    if (refs.get(a.id) !== undefined && ref === null) faults.push({ path: `actors[${index}].at`, code: 'place-bad', message: `"${refs.get(a.id)}" is not a place; write centre, left, right, back, front, on:<actor>, in:<actor>, ring:<i>/<n>, row:<i>/<n> or grid:<i>/<n>` });
    if (ref && (ref.kind === 'on' || ref.kind === 'in') && (!refs.has(ref.actor) || ref.actor === a.id)) {
      faults.push({ path: `actors[${index}].at`, code: 'ref-missing', message: `Actor "${a.id}" is placed ${ref.kind} "${ref.actor}", which is not another actor` });
      ref = null;
    }
    return { id: a.id, index, ref, raw: refs.get(a.id) ?? null, size: sizeOf(a, { ...ctx, actors }), x: 0, y: 0, z: 0, rot: 0, parent: null, pinned: false };
  });
  const byId = new Map(items.map((it) => [it.id, it]));

  // an actor placed on or in another follows it; a circle of such references is broken at its first member
  for (const it of items) {
    const seen = new Set([it.id]);
    for (let cur = it; cur.ref && (cur.ref.kind === 'on' || cur.ref.kind === 'in'); cur = byId.get(cur.ref.actor)) {
      if (seen.has(cur.ref.actor)) {
        faults.push({ path: `actors[${it.index}].at`, code: 'place-cycle', message: `Actor "${it.id}" is placed on or in itself through "${cur.ref.actor}"` });
        it.ref = null;
        break;
      }
      seen.add(cur.ref.actor);
    }
  }
  // what stands on or in a thing may be wider than it (a cylinder on a burner): the thing on the
  // ground claims the room of the whole stack, so its neighbours keep clear of all of it
  const own = new Map(items.map((it) => [it.id, it.size]));
  for (const it of items) {
    let root = it;
    for (let hops = 0; hops < items.length && root.ref && (root.ref.kind === 'on' || root.ref.kind === 'in'); hops += 1) root = byId.get(root.ref.actor);
    if (root !== it) root.size = { ...root.size, w: Math.max(root.size.w, own.get(it.id).w), d: Math.max(root.size.d, own.get(it.id).d) };
  }
  const ground = items.filter((it) => !it.ref || (it.ref.kind !== 'on' && it.ref.kind !== 'in'));
  const of = (kind, word) => ground.filter((it) => it.ref?.kind === kind && (word === undefined || it.ref.word === word));

  const centre = of('word', 'centre');
  const rows = of('row').sort((a, b) => a.ref.i - b.ref.i);
  const grid = of('grid').sort((a, b) => a.ref.i - b.ref.i);
  const ring = of('ring').sort((a, b) => a.ref.i - b.ref.i);
  let halfX = 0;
  let halfZ = 0;
  const grow = (it) => { halfX = Math.max(halfX, Math.abs(it.x) + it.size.w / 2); halfZ = Math.max(halfZ, Math.abs(it.z) + it.size.d / 2); };
  if (centre.length > 0) { spread(centre, 'x', 0); centre.forEach((it) => { it.pinned = centre.length === 1; grow(it); }); }
  if (rows.length > 0) { spread(rows, 'x', 0); rows.forEach(grow); }
  if (grid.length > 0) {
    const n = Math.max(...grid.map((it) => it.ref.n));
    const cols = Math.ceil(Math.sqrt(n));
    const cw = Math.max(...grid.map((it) => it.size.w)) + GAP;
    const cd = Math.max(...grid.map((it) => it.size.d)) + GAP;
    const lines = Math.ceil(n / cols);
    for (const it of grid) {
      const k = it.ref.i - 1;
      it.x = ((k % cols) - (cols - 1) / 2) * cw;
      it.z = (Math.floor(k / cols) - (lines - 1) / 2) * cd;
      grow(it);
    }
  }
  if (ring.length > 0) {
    const n = Math.max(...ring.map((it) => it.ref.n));
    const widest = Math.max(...ring.map((it) => Math.max(it.size.w, it.size.d)));
    const inner = Math.hypot(halfX, halfZ);
    const radius = Math.max((n * (widest + GAP)) / (2 * Math.PI), inner + widest / 2 + GAP, 1.2);
    for (const it of ring) {
      const angle = (2 * Math.PI * (it.ref.i - 1)) / n; // 1 stands at the back, then clockwise seen from above
      it.x = radius * Math.sin(angle);
      it.z = -radius * Math.cos(angle);
      it.rot = Math.atan2(-it.x, -it.z); // facing the centre
    }
    ring.forEach(grow);
  }
  const coreX = halfX;
  const coreZ = halfZ;
  for (const [word, axis, sx, sz] of [['left', 'z', -1, 0], ['right', 'z', 1, 0], ['back', 'x', 0, -1], ['front', 'x', 0, 1]]) {
    const group = of('word', word);
    if (group.length === 0) continue;
    const deep = Math.max(...group.map((it) => (axis === 'z' ? it.size.w : it.size.d)));
    const at = sx !== 0 ? sx * (coreX + GAP + deep / 2) : sz * (coreZ + GAP + deep / 2);
    spread(group, axis, at);
    group.forEach(grow);
  }
  const loose = ground.filter((it) => !it.ref);
  if (loose.length > 0) {
    const deep = Math.max(...loose.map((it) => it.size.d));
    const others = ground.length > loose.length;
    spread(loose, 'x', others ? halfZ + GAP + deep / 2 : 0);
  }
  relax(ground);

  // children, parents first
  const placed = new Set(ground.map((it) => it.id));
  const kids = items.filter((it) => !placed.has(it.id));
  for (let guard = 0; guard < items.length && kids.some((it) => !placed.has(it.id)); guard += 1) {
    for (const parent of items.filter((it) => placed.has(it.id))) {
      const mine = kids.filter((it) => !placed.has(it.id) && it.ref.actor === parent.id);
      for (const kind of ['on', 'in']) {
        const set = mine.filter((it) => it.ref.kind === kind);
        const total = set.reduce((a, it) => a + it.size.w, 0);
        const squeeze = total > own.get(parent.id).w * 0.9 && set.length > 1 ? (own.get(parent.id).w * 0.9) / total : 1;
        let cursor = -(total * squeeze) / 2;
        for (const it of set) {
          const off = set.length === 1 ? 0 : cursor + (it.size.w * squeeze) / 2;
          cursor += it.size.w * squeeze;
          it.x = parent.x + off * Math.cos(parent.rot);
          it.z = parent.z - off * Math.sin(parent.rot);
          it.y = parent.y + (kind === 'on' ? own.get(parent.id).h : own.get(parent.id).h * 0.08);
          it.rot = parent.rot;
          it.parent = parent.id;
          placed.add(it.id);
        }
      }
    }
  }

  const min = [Infinity, 0, Infinity];
  const max = [-Infinity, 0, -Infinity];
  const places = {};
  for (const it of items) {
    places[it.id] = { x: it.x, y: it.y, z: it.z, rot: it.rot, w: own.get(it.id).w, d: own.get(it.id).d, h: own.get(it.id).h, parent: it.parent, ref: it.raw };
    min[0] = Math.min(min[0], it.x - it.size.w / 2); max[0] = Math.max(max[0], it.x + it.size.w / 2);
    min[2] = Math.min(min[2], it.z - it.size.d / 2); max[2] = Math.max(max[2], it.z + it.size.d / 2);
    max[1] = Math.max(max[1], it.y + it.size.h);
  }
  if (items.length === 0) { min[0] = 0; min[2] = 0; max[0] = 0; max[2] = 0; }
  // centre the ground plan on the origin so the camera's establish shot needs no offset
  const cx = (min[0] + max[0]) / 2;
  const cz = (min[2] + max[2]) / 2;
  for (const p of Object.values(places)) { p.x -= cx; p.z -= cz; }
  const bounds = { min: [min[0] - cx, 0, min[2] - cz], max: [max[0] - cx, max[1], max[2] - cz] };
  return { places, bounds, radius: Math.hypot(bounds.max[0], bounds.max[1] / 2, bounds.max[2]), faults };
}

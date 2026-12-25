// The registered lift inside one mounted scene (runtime/register.js has the arithmetic): asks the
// host where its own pictures are, puts the sheet's drawings on them under the flat camera, keeps
// the scene's ground out of sight while they lie there and dissolves it in as they leave (no sheet
// with an edge), and gives the camera the bounds of where each prop will stand, so that the flat key
// does not depend on where the host's pictures are.
//
//   createLiftHost({ el, parts }) -> lift
//     el      the .mu-scene element; before: kept for the hosts that still pass it (nothing is put in front of it)
//     parts() -> { view, world, sheet }   the live parts of the scene (they are rebuilt after a lost context)
//   lift.active                 whether a host has registered
//   lift.set(get | null)        get() -> { rects: { actorId: { x, y, w, h } } } stage pixels of the host's pictures
//   lift.free(rect)             the free rectangle the director was given (the flat key is solved in it)
//   lift.cap(actors, cap)       the host's 2D to 3D cap: each actor leaves the page in its turn (reading order of the
//                               pictures, then the rest by where they stand; a vessel's contents right after it, wiring last)
//   lift.lay(actors)            before the sheet lays a state: remember where the steps put each actor, place the slots
//   lift.ground()               after: dissolve the scene's own ground in by how many of the standing drawings have left their pictures
//   underfootOf(world)          the world's ground objects (page, rule, place): world.underfoot, else found by its ground() switch
//   lift.camera(top)            how far the camera is off the flat key (registered: the first actor, then the share that has left)
//   lift.boundsOf(id)           what the camera frames
//   lift.rectOf(id, project)    where an actor's flat drawing is on the stage through the live camera, for checks
//   lift.reset()                the world was rebuilt

import { solveShot, project as projectPose } from '../camera/solve.js';
import { calibrate, slotFor, edgeSlots, groundAt, leftShare, cameraAt, sameSlots, homeBox, readingOrder, staggerLift } from './register.js';
import { HOME_AT } from './sheet.js';

const EDGE_INSET = 24;
const smoothstep = (a, b, x) => { const u = Math.min(1, Math.max(0, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
const UNDER = new WeakMap();

/**
 * The objects the world shows and hides with its ground (world.ground): read from world.underfoot when it says, else found once
 * by turning the ground off and on and seeing what went (nothing else is touched by that switch).
 * @param {{ underfoot?: object[], ground: (on: boolean) => void, root?: { children: object[] } }} world @returns {object[]}
 */
export function underfootOf(world) {
  if (Array.isArray(world?.underfoot)) return world.underfoot;
  if (!world || UNDER.has(world)) return UNDER.get(world) ?? [];
  const kids = world.root?.children ?? [];
  world.ground(true);
  const was = kids.map((o) => o.visible);
  world.ground(false);
  const found = kids.filter((o, i) => was[i] && !o.visible);
  world.ground(true);
  UNDER.set(world, found);
  return found;
}

const sameRects = (a, b) => { const ka = Object.keys(a); return ka.length === Object.keys(b).length && ka.every((k) => b[k] && Math.abs(a[k].x - b[k].x) < 0.5 && Math.abs(a[k].y - b[k].y) < 0.5); };

/** @param {{ el: HTMLElement, parts: () => { view: object, world: object, sheet: object } }} o */
export function createLiftHost({ el, parts }) {
  const reg = { get: null, slots: null, base: {}, ground: -1, free: null, rects: {}, rank: null, share: 1, capped: null };

  /** Stage pixels to the page under the flat camera (the director's plate key), or null before there is a view. */
  function flatMap() {
    const { view, world } = parts();
    const vp = { width: Math.max(1, view.stats.width), height: Math.max(1, view.stats.height) };
    try {
      const pose = solveShot('plate', { subject: [], all: [], page: world.pageBox(), viewport: vp, free: reg.free ?? undefined }).pose;
      const a = projectPose(pose, vp, [0, 0, 0]);
      const b = projectPose(pose, vp, [1, 1, 0]);
      const back = calibrate({ px: [0, 0], at: [a.x, a.y] }, { px: [1, 1], at: [b.x, b.y] }); // page -> pixels
      return back ? { ox: -back.ox / back.sx, oy: -back.oy / back.sy, sx: 1 / back.sx, sy: 1 / back.sy } : null;
    } catch { return null; }
  }

  /** Put every drawing on the picture the host measured for it; nothing is asked once the drawings are home. */
  function place(top) {
    if (top >= HOME_AT && reg.slots) return;
    const { view, world, sheet } = parts();
    const got = reg.get?.();
    const cal = got ? flatMap() : null;
    if (!cal) return;
    const rects = got.rects ?? {};
    if (!sameRects(reg.rects, rects)) { reg.rects = rects; reg.rank = null; }
    const slots = {}; const homes = {}; const tight = {}; const loose = [];
    for (const it of sheet.items) {
      const a = world.actors.get(it.id);
      tight[it.id] = sheet.tight(it.id);
      homes[it.id] = a.home.pos;
      const slot = rects[it.id] && tight[it.id] ? slotFor(rects[it.id], tight[it.id], a.home.pos, cal) : null;
      if (slot) slots[it.id] = slot; else if (tight[it.id]) loose.push(it.id);
    }
    // what is drawn inside a vessel has its own picture only when the host measured one
    for (const [id, r] of Object.entries(rects)) {
      if (slots[id] || !world.actors.has(id) || sheet.hidden.has(id)) continue;
      const rect = sheet.tight(id);
      const slot = rect ? slotFor(r, rect, world.actors.get(id).home.pos, cal) : null;
      if (slot) slots[id] = slot;
    }
    // an actor with no picture rises from the bottom edge, in the order the props stand
    loose.sort((p, q) => homes[p][0] - homes[q][0]);
    // ... from just off the foot of the stage, under where it will stand: never over the host's legend or caption
    const frame = reg.free ?? { x: 0, y: 0, width: view.stats.width, height: view.stats.height };
    Object.assign(slots, edgeSlots(loose, tight, homes, cal, { x: frame.x + EDGE_INSET, y: 0, width: frame.width - EDGE_INSET * 2, height: view.stats.height }));
    if (reg.slots && sameSlots(reg.slots, slots)) return;
    reg.slots = slots;
    sheet.place(slots);
  }

  /** Each actor's turn to leave the page: 0 first. */
  function ranks() {
    if (reg.rank) return reg.rank;
    const { world, sheet } = parts();
    const homes = {}; const ids = [];
    for (const a of world.actors.values()) { homes[a.id] = a.home.pos; ids.push(a.id); }
    const within = (id) => { const at = world.actors.get(id)?.spec.at; return typeof at === 'string' && /^(in|on):/.test(at) && world.actors.has(at.slice(3)) ? at.slice(3) : null; };
    const wires = new Set(ids.filter((id) => sheet?.hidden.has(id)));
    // what stands in or on a vessel rises right after it, into it; the wiring last, between props that stand
    const own = readingOrder(ids.filter((id) => !wires.has(id) && !within(id)), reg.get ? reg.rects : {}, homes);
    const inner = readingOrder(ids.filter((id) => !wires.has(id) && within(id)), reg.get ? reg.rects : {}, homes);
    const order = [];
    for (const id of own) order.push(id, ...inner.filter((k) => within(k) === id));
    order.push(...inner.filter((k) => !order.includes(k)), ...wires);
    const rank = Object.fromEntries(order.map((id, i) => [id, i]));
    reg.rank = { rank, n: Math.max(1, order.length) };
    return reg.rank;
  }

  /**
   * The scene's own ground (backdrop, page, place, labels) at g: 0 lets the host's page show through the canvas, 1 hides it.
   * Between, the modelled ground is drawn and dissolved over the host's page as one layer (view.underlay, js/stage/look.js):
   * no sheet of its own with an edge (critic r5, 2: a hard white rectangle stood over the plate mid-lift), and the ground is
   * where the camera now sees it, not where the flat key saw it.
   */
  function setGround(g) {
    if (g === reg.ground) return;
    reg.ground = g;
    const { world, view } = parts();
    el.style.setProperty('--mu-scene-ground', g.toFixed(3));
    el.dataset.ground = g >= 1 ? 'on' : g <= 0 ? 'off' : 'rising';
    world.ground(g > 0); // the page, its rule and the place
    if (view) view.underlay = g > 0 && g < 1 ? { objects: underfootOf(world), alpha: g } : null;
  }

  return {
    get active() { return reg.get !== null; },
    set(get) {
      reg.get = typeof get === 'function' ? get : null;
      reg.slots = null; reg.rank = null;
      if (!reg.get) parts().sheet?.place(null);
      // registered (the layer is shown over the host's page): the host's page shows through from the very first frame, before
      // the next drawn state says how far the lift has come (else the last ground, 1, covers the plate for a frame)
      else if (parts().world) setGround(0);
      el.dataset.registered = reg.get ? '1' : '0';
    },
    free(rect) { reg.free = rect; reg.slots = null; },
    cap(actors, cap) {
      const { rank, n } = ranks();
      reg.capped = [];
      for (const [id, a] of Object.entries(actors)) {
        const want = a.lift;
        const turn = staggerLift(cap, rank[id] ?? 0, n);
        a.lift = Math.min(a.lift, turn);
        // how far each actor is on its way: against where the step has it now; one the step has not brought in (yet) goes by
        // its turn under the cap, so the page neither waits for it for ever nor goes before the cap has risen
        reg.capped.push(want > 0.001 ? Math.min(1, a.lift / want) : turn);
      }
    },
    lay(actors) {
      let top = 0;
      for (const [id, a] of Object.entries(actors)) { reg.base[id] = a.pos; top = Math.max(top, a.lift); }
      if (reg.get) place(top);
    },
    // under the host's cap: the share of the standing actors that have left their pictures; with no cap the lift is over
    ground() { reg.share = reg.capped ? leftShare(reg.capped) : 1; reg.capped = null; setGround(reg.get ? groundAt(reg.share) : 1); },
    camera(top) { return reg.get ? cameraAt(top, reg.share) : smoothstep(0.04, 0.7, top); },
    /** While a drawing lies on a registered slot, the box where its prop will stand. */
    boundsOf(id) {
      const { world } = parts();
      const box = world.boxOf(id);
      const a = reg.get ? world.actors.get(id) : null;
      return a?.state && a.state.lift < HOME_AT ? homeBox(box, a.state.pos, reg.base[id]) : box;
    },
    rectOf(id, project) {
      const { world, sheet } = parts();
      const a = world?.actors.get(id);
      const rect = a?.state && a.state.lift < 0.05 ? sheet.tight(id) : null;
      if (!rect) return null;
      const k = a.state.scale;
      const at = (x, y) => project([a.state.pos[0] + x * k, a.state.pos[1] + y * k, 0]);
      const [p, q] = [at(rect.x0, rect.y1), at(rect.x1, rect.y0)];
      return p && q ? { x: Math.min(p.x, q.x), y: Math.min(p.y, q.y), w: Math.abs(q.x - p.x), h: Math.abs(q.y - p.y) } : null;
    },
    reset() { reg.slots = null; reg.ground = -1; reg.rank = null; },
    destroy() { const { view } = parts(); if (view) view.underlay = null; },
  };
}

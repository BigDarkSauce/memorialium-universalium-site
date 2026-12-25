// The flat sheet of one built world (runtime/sheet.js has the arithmetic): measures every actor's
// drawing, gives a crowd a drawing of several units, and packs the drawings on the page.
//
//   buildSheet(world, seed) -> { slots, items, hidden, lay(state, step), refresh() }
//     lay(state, step, { gather }) -> { top, state }   put a state of steps/compile.js on the sheet (in place):
//              gather false: a drawing that waits stays on its slot until its own lift (the registered lift)
//              where each drawing lies at its lift, what steps back, what is not drawn; `state` is
//              what the world is given, `top` the highest lift in it
//     slots    { actorId: { dx, dy, k } }   runtime/sheet.js sheetPose() reads them
//     hidden   Set of actors whose drawing is not shown while flat (a harness: it only makes sense
//              between props that stand at home)
//     refresh()  put a crowd's several-unit drawing back after the world has inked it again
//     tight(id)  the rectangle of an actor's strokes as drawn flat (runtime/register.js measures against it)
//     place(given | null)   registered lift: put the drawings on the slots a host page measured
//              ({ actorId: { dx, dy, k } }); what stands in a vessel follows its vessel; null: the packed sheet again

import { stream } from '../../core/util/rng.js';
import { CABINET } from '../lift/phases.js';
import { ribbonGeometry } from '../lift/ribbons.js';
import { silhouetteLines } from '../lift/silhouette.js';
import { PHASES } from '../lift/phases.js';
import { flatRect, rectOfLines, packSheet, crowdUnits, sheetPose, gatherAt, HOME_AT } from './sheet.js';

const CROWD_BUDGET = 4400;
const INK_IN = 0.3; // the share of its lift over which a harness is inked in where it lies
const smooth = (a, b, x) => { const u = Math.min(1, Math.max(0, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
const hostIn = (a) => (typeof a.spec.at === 'string' && a.spec.at.startsWith('in:') ? a.spec.at.slice(3) : null);

/** Every line of one unit as the flat sketch draws it: feature strokes, then the side lines of round forms. */
function unitLines(model) {
  const lines = model.strokeLines().map((l) => l.pts);
  const position = model.geometry.getAttribute('position').array;
  for (const id of model.order ?? []) {
    const part = model.parts[id];
    if (part.hidden || part.vn === 0) continue;
    for (const line of silhouetteLines(position, part.v0, part.vn, undefined, 90)) lines.push(line);
  }
  return lines;
}

/** @param {object} world js/scene/world/world.js @param {string} seed */
export function buildSheet(world, seed) {
  const actors = world.actors;
  const hidden = new Set();
  const rects = new Map();
  const feet = new Map();
  const crowds = [];

  for (const a of actors.values()) {
    feet.set(a.id, a.ribbon?.material.uniforms.uFoot.value ?? a.box.min[1]);
    if (a.model.flows) { hidden.add(a.id); continue; }
    if (a.crowd && a.ribbon) {
      const b = a.model.bounds;
      const k = a.crowd.k;
      const host = a.crowd.host ? actors.get(a.crowd.host) : null;
      const bore = host?.model.bore ? { x: host.home.pos[0] - a.home.pos[0], z: host.home.pos[2] - a.home.pos[2], ...host.model.bore } : null;
      const y0 = host ? host.home.pos[1] - a.home.pos[1] : 0;
      const u = a.unitCentre;
      const one = unitLines(a.model);
      const lines = [];
      for (const [cx, cz] of crowdUnits(a.crowd.n, { w: (b.max.x - b.min.x) * k, h: (b.max.z - b.min.z) * k }, bore)) {
        const dz = bore ? cz - u[2] * k : cz;
        for (const line of one) lines.push(line.map((p) => [(p[0] - u[0]) * k + cx, (p[1] - u[1]) * k + y0, p[2] * k + dz]));
      }
      let foot = Infinity;
      for (const line of lines) for (const p of line) foot = Math.min(foot, p[1]);
      const size = Math.max(...lines.flat().map((p) => Math.abs(p[0])), ...lines.flat().map((p) => Math.abs(p[2])), 1e-6) * 2;
      const made = ribbonGeometry(lines.map((points) => ({ points, closed: false, w: 1, keep: 1 })), { size, rng: stream(`${seed}/${a.id}/sheet`).next, budget: CROWD_BUDGET });
      if (made) {
        crowds.push({ a, geometry: made.geometry, foot });
        feet.set(a.id, foot);
        rects.set(a.id, rectOfLines(lines, foot));
        continue;
      }
    }
    rects.set(a.id, flatRect(a.box));
  }

  // what is drawn inside a vessel stays inside the vessel's drawing: one figure, one slot
  const inside = new Map(); // child -> { host, rx, ry }
  for (const a of actors.values()) {
    const h = actors.get(hostIn(a));
    if (!h || !rects.has(a.id) || !rects.has(h.id) || hostIn(h)) continue;
    const d = (a.home.pos[1] + feet.get(a.id)) - (h.home.pos[1] + feet.get(h.id));
    inside.set(a.id, { host: h.id, rx: a.home.pos[0] - h.home.pos[0] + d * CABINET[0], ry: feet.get(h.id) - feet.get(a.id) + (a.home.pos[2] - h.home.pos[2]) + d * CABINET[1] });
  }
  const items = [];
  for (const a of actors.values()) {
    if (!rects.has(a.id) || inside.has(a.id)) continue;
    const rect = { ...rects.get(a.id) };
    for (const [child, at] of inside) {
      if (at.host !== a.id) continue;
      const r = rects.get(child);
      rect.x0 = Math.min(rect.x0, r.x0 + at.rx); rect.x1 = Math.max(rect.x1, r.x1 + at.rx);
      rect.y0 = Math.min(rect.y0, r.y0 + at.ry); rect.y1 = Math.max(rect.y1, r.y1 + at.ry);
    }
    items.push({ id: a.id, x: a.home.pos[0], y: a.home.pos[1], rect });
  }
  const page = world.pageBox();
  const inset = Math.min(page.max[0] - page.min[0], page.max[1] - page.min[1]) * 0.05;
  const bounds = { x0: page.min[0] + inset, x1: page.max[0] - inset, y0: page.min[1] + inset, y1: page.max[1] - inset };
  const packed = packSheet(items, bounds, { gap: world.unit * 2.2 });
  /** What is drawn inside a vessel lies where its vessel's drawing lies. */
  const withInside = (table, keep = {}) => {
    const out = { ...table };
    for (const [child, at] of inside) {
      const s = out[at.host];
      if (!s || keep[child]) continue;
      const h = actors.get(at.host);
      const a = actors.get(child);
      out[child] = { dx: h.home.pos[0] + s.dx + at.rx * s.k - a.home.pos[0], dy: h.home.pos[1] + s.dy + at.ry * s.k - a.home.pos[1], k: s.k };
    }
    return out;
  };
  const packedSlots = withInside(packed);
  let slots = packedSlots;
  const tights = new Map();

  const sheet = {
    get slots() { return slots; },
    items, hidden, bounds,
    /** The rectangle of the strokes of an actor's flat drawing, relative to its position, at scale 1. */
    tight(id) {
      if (tights.has(id)) return tights.get(id);
      const a = actors.get(id);
      let rect = rects.get(id) ?? null;
      // a crowd's rectangle is already that of its strokes; a single prop's is that of its box, which is wider than what is drawn
      if (a && rect && !crowds.some((c) => c.a === a)) {
        try { const lines = unitLines(a.model); if (lines.length > 0) rect = rectOfLines(lines, feet.get(id)); } catch { /* the box rectangle stands */ }
      }
      tights.set(id, rect);
      return rect;
    },
    place(given) {
      slots = given ? withInside({ ...packedSlots, ...given }, given) : packedSlots;
    },
    lay(s, step, o = {}) {
      let top = 0;
      for (const a of Object.values(s.actors)) top = Math.max(top, a.lift);
      const gather = o.gather === false ? 0 : gatherAt(top);
      const waiting = smooth(0.2, 0.75, top); // a sketch that waits its turn steps back once something stands
      let crowdFlat = false;
      for (const [id, a] of Object.entries(s.actors)) {
        const built = actors.get(id);
        if (a.lift < HOME_AT) { const p = sheetPose(a.pos, a.scale, slots[id], a.lift, gather); a.pos = p.pos; a.scale = p.scale; }
        if (a.lift <= 0) a.dim = Math.max(a.dim, waiting);
        // what will stand on or in another thing has no place of its own among the standing props:
        // it is on the sheet while the sheet is flat, and leaves as the sheet gathers
        if (a.lift <= 0 && gather > 0 && typeof built?.spec.at === 'string' && /^(on|in):/.test(built.spec.at)) { a.alpha *= 1 - gather; a.lift = 1e-4; }
        if (a.lift < 0.75 && built?.crowd) crowdFlat = true;
        // a harness is the wiring between props that stand. As a flat elevation its leads collapse
        // into one line, so it is not drawn on the sheet and does not peel: its lines are inked in
        // where they lie, then the leads shade in like any other body.
        if (hidden.has(id) && a.lift < 1) {
          if (a.lift <= 0) { a.alpha = 0; a.lift = 1e-4; } else { a.alpha *= smooth(0, INK_IN, a.lift); a.lift = PHASES.peel + (1 - PHASES.peel) * a.lift; }
        }
      }
      if (crowdFlat) sheet.refresh();
      // flat: the world shows the drawing of a hosted actor too (it has its own slot on the flat sheet)
      return { top, state: s, flat: top < HOME_AT };
    },
    refresh() {
      for (const c of crowds) {
        if (!c.a.ribbon || c.a.ribbon.geometry === c.geometry) continue;
        c.a.ribbon.geometry.dispose(); // the one-unit drawing the world made when it inked the actor again
        c.a.ribbon.geometry = c.geometry;
        c.a.ribbon.material.uniforms.uFoot.value = c.foot;
      }
    },
    dispose() { for (const c of crowds) c.geometry.dispose(); },
  };
  sheet.refresh();
  return sheet;
}

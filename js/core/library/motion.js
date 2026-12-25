/**
 * How the Memorialium moves (pure; every value is a function of time, so any moment can be drawn again exactly):
 * the entry (the theatre gathers from grains and solidifies tier by tier, the mementos last), the stream of a memento's
 * grains along an arc from one place to another, the opening on the table, the drifting shaft of starlight, and the
 * camera's views and glides.
 *
 *   ENTRY · entryAt(t) -> { gather, floor, table, dome, tiers[7], memento(i), done }
 *   MOVE · moveAt(local) -> { leave, mix, arrive, done }      (leave: solidity at the old place; arrive: at the new)
 *   OPEN · openAt(local) -> { lift, fade, rise, doors }       (the jar lifts away, the emblem rises, the doors unfold)
 *   shaftAt(t) -> { foot: [x, 0, z], glow }
 *   VIEWS: overview(aspect) · nicheView(niche, aspect) · tableView(aspect) · entryCamera(t, aspect)
 *   glide(a, b, u) · arc(a, b, u, height)
 *   flicker(t, seed) (a lamp's flame) · settleAt(local) (the glow of a niche a memento has just landed in)
 *   SECTOR · sectorOf(aisle) (on a narrow screen the overview faces three aisles at a time and turns)
 */
import { span } from '../cinema/timeline.js';
import { smooth } from '../cinema/ease.js';
import { TIERS, AISLES, TABLE, angleOf } from './theatre.js';

export const ENTRY = Object.freeze({ gather: [0.2, 3.4], floor: 1.4, table: 2.0, tier0: 2.3, tierStep: 0.45, dome: 3.0, memento0: 5.6, mementoStep: 0.3, ramp: 1.3 });

export function entryAt(t) {
  const ramp = (at) => span(t, at, at + ENTRY.ramp);
  const tiers = Array.from({ length: TIERS }, (_, k) => ramp(ENTRY.tier0 + ENTRY.tierStep * k));
  const memento = (i) => ramp(ENTRY.memento0 + ENTRY.mementoStep * i);
  return { gather: span(t, ENTRY.gather[0], ENTRY.gather[1]), floor: ramp(ENTRY.floor), table: ramp(ENTRY.table), dome: ramp(ENTRY.dome), tiers, memento, done: t >= ENTRY.memento0 + ENTRY.mementoStep * 6 + ENTRY.ramp };
}

/** A move: the jar dissolves into grains (0..0.6 s), they stream on an arc (0.5..2.3 s), and solidify where they land. */
export const MOVE = Object.freeze({ leave: 0.6, flyFrom: 0.45, flyTo: 2.3, arrive: 1.1 });
export function moveAt(local) {
  return {
    leave: 1 - span(local, 0, MOVE.leave),
    mix: span(local, MOVE.flyFrom, MOVE.flyTo),
    // the jar firms up while the last grains are still landing: a soft settle, not a pop
    arrive: span(local, MOVE.flyTo - 0.45, MOVE.flyTo + MOVE.arrive),
    done: local >= MOVE.flyTo + MOVE.arrive,
  };
}

/** Opening on the table: the jar is lifted off and fades, the emblem rises and turns, the doors unfold one by one. */
export const OPEN = Object.freeze({ lift: [0, 1.4], rise: [0.6, 2.0], doors: [1.2, 2.8] });
export function openAt(local) {
  const lift = span(local, ...OPEN.lift);
  return { lift, fade: 1 - span(local, 0.5, 1.4), rise: span(local, ...OPEN.rise), doors: span(local, ...OPEN.doors), done: local >= OPEN.doors[1] };
}

/** The shaft of starlight from the oculus: its foot wanders slowly over the stage, and it breathes. */
export function shaftAt(t) {
  const x = 1.1 * Math.sin(t * 0.045) + 0.35 * Math.sin(t * 0.11 + 1.3);
  const z = 0.6 + 0.9 * Math.cos(t * 0.037 + 0.4) + 0.25 * Math.sin(t * 0.09);
  return { foot: [x, 0, z], glow: 0.82 + 0.12 * Math.sin(t * 0.21) + 0.06 * Math.sin(t * 0.57 + 2) };
}

const lerp = (a, b, u) => a.map((x, i) => x + (b[i] - x) * u);

/** A point on an arc from a to b that rises height above the straight line at its middle. */
export function arc(a, b, u, height = 2) {
  const p = lerp(a, b, u); p[1] += Math.sin(Math.PI * u) * height; return p;
}

/** The camera between two views: an eased glide that rises a little on the way, so it never cuts through the tiers. */
export function glide(a, b, u) {
  const e = smooth(u);
  const pos = lerp(a.pos, b.pos, e); pos[1] += Math.sin(Math.PI * e) * 0.6;
  return { pos, look: lerp(a.look, b.look, e), fov: a.fov + (b.fov - a.fov) * e };
}

/** On a narrow screen the camera stands further back, so the half circle still fits across. */
const back = (aspect, wide = 1.6) => Math.max(1, Math.min(2.1, wide / Math.max(0.3, aspect)));

/**
 * On a narrow screen (portrait phone) the half circle cannot fit across with niches big enough to touch, so the overview
 * stands high on the stage and faces three aisles at a time; `turn` (-2..2) swings it round the theatre's centre to face
 * aisle 3 + turn. Every sector is the same picture turned, because the niches are evenly spaced round that centre.
 */
export const SECTOR = Object.freeze({ below: 0.7, pos: Object.freeze([0, 8, 1.5]), look: Object.freeze([0, 4, -8]), fov: 80, turns: 2 });
export const sectorOf = (aisle) => Math.max(-SECTOR.turns, Math.min(SECTOR.turns, aisle - (AISLES - 1) / 2));

export function overview(aspect = 16 / 9, turn = 0) {
  if (aspect < SECTOR.below) {
    const t = Math.max(-SECTOR.turns, Math.min(SECTOR.turns, Math.round(turn)));
    const a = angleOf((AISLES - 1) / 2 + t);
    // turning by the aisle's angle: a point at angle 0 and radius r goes to [r sin a, y, -r cos a]
    const turnP = (p) => [p[0] * Math.cos(a) - p[2] * Math.sin(a), p[1], p[0] * Math.sin(a) + p[2] * Math.cos(a)];
    return { pos: turnP(SECTOR.pos), look: turnP(SECTOR.look), fov: SECTOR.fov, turn: t };
  }
  const k = back(aspect);
  return { pos: [0, 3.3 + 1.2 * (k - 1), 12.4 + 7 * (k - 1)], look: [0, aspect < 1 ? 5.6 : 3.9, -4.8], fov: aspect < 1 ? 64 : 50 };
}

/** A lamp's flame: a steady glow that gutters a little, different for every lamp (seed 0..1), a pure function of time. */
export function flicker(t, seed = 0) {
  const p = seed * 37.7;
  return 0.84 + 0.08 * Math.sin(t * 7.3 + p) + 0.05 * Math.sin(t * 13.1 + p * 1.7) + 0.03 * Math.sin(t * 2.3 + p * 0.6);
}

/** The niche a memento lands in breathes out once: a glow that swells as the jar firms up and fades in a second and a half. */
export const SETTLE = Object.freeze({ at: MOVE.flyTo - 0.2, peak: 0.5, fade: 1.6 });
export function settleAt(local) {
  const u = local - SETTLE.at;
  if (u <= 0 || u >= SETTLE.fade) return 0;
  return u < SETTLE.peak ? smooth(u / SETTLE.peak) : 1 - smooth((u - SETTLE.peak) / (SETTLE.fade - SETTLE.peak));
}

export function nicheView(n, aspect = 16 / 9) {
  const d = aspect < 1 ? 3.6 : 2.5;
  const look = [n.pos[0], n.pos[1] + 0.42, n.pos[2]];
  return { pos: [look[0] + n.normal[0] * d, look[1] + 0.55, look[2] + n.normal[2] * d], look, fov: aspect < 1 ? 58 : 44 };
}

export function tableView(aspect = 16 / 9) {
  // on a phone the doors' panel covers the lower half, so the camera aims below the emblem to lift it into the upper half
  if (aspect < 1) { const look = [TABLE.pos[0], TABLE.pos[1] - 0.35, TABLE.pos[2]]; return { pos: [0, TABLE.pos[1] + 1.6, TABLE.pos[2] + 5.4], look, fov: 58 }; }
  const look = [TABLE.pos[0], TABLE.pos[1] + 0.85, TABLE.pos[2]];
  return { pos: [0, look[1] + 0.9, TABLE.pos[2] + 3.9], look, fov: 46 };
}

/** Entering: the visitor first looks up into the oculus as the grains gather, then lowers their eyes to the tiers. */
export function entryCamera(t, aspect = 16 / 9) {
  const end = overview(aspect);
  const start = { pos: [0, 1.6, 6.2], look: [0, 12, -3.2], fov: end.fov + 6 };
  const u = span(t, 1.2, 6.4);
  return glide(start, end, u);
}

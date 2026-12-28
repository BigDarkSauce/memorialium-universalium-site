/**
 * Solid bodies of the cinema (pure): when grains have gathered into a clear shape that the eye should rest on (a balance, a
 * gear, a pool, a seal), the shape solidifies into a real object made of its material (docs/rebuild/cinema/02-MATTER.md).
 * This module says which body kinds exist, what each may be made of, and the physics a body acts out, all as functions of
 * time, so a frame stays a pure function of t. The page draws bodies with js/cinema/bodies.js and js/cinema/surfaces.js.
 *
 *   KINDS · checkBody(spec) -> [faults] · solidity(local, appear, gone) -> 0..1 · sway(target, tau, amp?) · settle(a, b, tau, k?)
 *   spec: { id, kind, material, channel (1..3, the grains it replaces), solid (0..1), pos?, rot?, scale?, ...kind params }
 */
import { MATERIALS } from './materials.js';
import { span } from './timeline.js';

const METAL = ['brass', 'iron', 'gold', 'rust'];
export const KINDS = Object.freeze({
  gear: Object.freeze({ materials: METAL, params: ['radius', 'teeth', 'angle'], says: 'a toothed wheel that turns' }),
  bar: Object.freeze({ materials: [...METAL, 'stone', 'root', 'wood', 'wax', 'glass', 'chalk', 'earth'], params: ['a', 'b', 'thick'], says: 'a straight beam, post or rod from a to b' }),
  bowl: Object.freeze({ materials: METAL, params: ['radius', 'depth'], says: 'a shallow pan' }),
  spheres: Object.freeze({ materials: ['glass', 'mercury', 'ice', 'water', 'stone', 'gold', 'brass', 'earth'], params: ['points', 'radius'], says: 'beads, drops or pebbles' }),
  slab: Object.freeze({ materials: ['stone', 'wax', 'ice', 'gold', 'glass', 'chalk', 'brass', 'iron', 'wood', 'earth'], params: ['size'], says: 'a tablet or block' }),
  disc: Object.freeze({ materials: ['wax', ...METAL, 'stone', 'wood', 'earth'], params: ['radius', 'thick'], says: 'a seal or coin facing the viewer' }),
  water: Object.freeze({ materials: ['water', 'mercury', 'honey', 'ink'], params: ['radius', 'ripples'], says: 'a liquid surface with waves, ripples and reflections' }),
  tubes: Object.freeze({ materials: ['root', 'wood', 'thread', 'iron', 'brass', 'chalk', 'leaf'], params: ['paths', 'thick'], says: 'roots, cords, wires or (straight) rails and frames along paths' }),
  grid: Object.freeze({ materials: ['iron', 'brass', 'root', 'wood'], params: ['xs', 'ys', 'z', 'thick'], says: 'a mesh, a sieve, a lattice' }),
  band: Object.freeze({ materials: ['thread', 'brass', 'gold', 'iron', 'root', 'wood', 'leaf', 'chalk', 'wax', 'glass'], params: ['path', 'width', 'twist', 'closed', 'flat'], says: 'a flat ribbon, tape or strip along a path, twisted by half turns' }),
  lens: Object.freeze({ materials: ['glass', 'ice'], params: ['pos', 'radius', 'thick', 'rot'], says: 'a lens, a pane of curved glass, a drop seen side on' }),
  // Shapes for built things (js/core/cinema/props.js): most made objects are turned, cut from plate, or linked.
  lathe: Object.freeze({ materials: [...METAL, 'stone', 'wood', 'glass', 'ice', 'wax', 'chalk', 'earth'], params: ['pos', 'profile', 'rot'], says: 'a turned part: a bell, a pillar, a pan, a jar, a cone, a cylinder; profile [[radius, height]...] from the foot up' }),
  extrude: Object.freeze({ materials: [...METAL, 'stone', 'wood', 'wax', 'chalk', 'glass', 'ice', 'leaf'], params: ['pos', 'outline', 'holes', 'depth', 'bevel', 'rot'], says: 'a part cut from plate along an outline: a beam, a bracket, a key, a blade' }),
  ring: Object.freeze({ materials: [...METAL, 'stone', 'wood', 'glass', 'ice', 'thread', 'wax'], params: ['pos', 'radius', 'thick', 'rot'], says: 'a ring, a hoop, a hook eye' }),
  chain: Object.freeze({ materials: METAL, params: ['a', 'b', 'links', 'thick'], says: 'a chain of links hanging from a to b' }),
  // A string the viewer must read: its grains gather, then it solidifies into crisp letters of its material (owner,
  // 2026-12-26: grain text must be readable). font: 'mono' for formal strings, 'serif' for words.
  text: Object.freeze({ materials: ['chalk', 'gold', 'brass', 'iron', 'stone', 'wax', 'glass', 'ice', 'root', 'wood', 'thread', 'leaf', 'rust'], params: ['text', 'pos', 'height', 'font', 'align', 'rot'], says: 'letters cut, cast or written in a material' }),
});

export function checkBody(b) {
  const faults = []; const k = KINDS[b?.kind];
  if (!k) return [`${b?.id ?? '?'}: no body kind "${b?.kind}"`];
  const m = MATERIALS[b.material];
  if (!m) faults.push(`${b.id}: no material "${b.material}"`);
  else {
    if (m.nature !== 'body') faults.push(`${b.id}: ${b.material} is granular by nature and stays grains`);
    if (!k.materials.includes(b.material)) faults.push(`${b.id}: a ${b.kind} is not made of ${b.material}`);
  }
  if (!(Number.isInteger(b.channel) && b.channel >= 1 && b.channel <= 3)) faults.push(`${b.id}: channel 1..3`);
  if (!(b.solid >= 0 && b.solid <= 1)) faults.push(`${b.id}: solid in 0..1`);
  return faults;
}

/** How solid a body is at local time: it appears over [appear, appear + over] and dissolves over [gone - 1.2, gone]. */
export const solidity = (local, appear, gone = Infinity, over = 1.2) => span(local, appear, appear + over) * (1 - span(local, gone - 1.2, gone));

/** A hung thing settling at its target angle: a small damped swing that has died away after a few seconds. */
export const sway = (target, tau, amp = 0.07) => target + (tau > 0 ? amp * Math.exp(-0.9 * tau) * Math.sin(3.6 * tau) : 0);

/** A value moving from a to b, critically damped (no overshoot), starting at tau = 0. */
export const settle = (a, b, tau, k = 2.2) => (tau <= 0 ? a : b + (a - b) * (1 + k * tau) * Math.exp(-k * tau));

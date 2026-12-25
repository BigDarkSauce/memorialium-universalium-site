// The prop library (research note 18, B.3): the builders of the registry's props, plus "relief".
//
// INTERFACE (where note 18 is silent, this is the contract the other packages build against)
//
//   propNames                    string[]  the names built here, as in B.3 (the integrator
//                                reconciles them with js/core/scene/registry.js when it lands)
//   PROPS[name]                  { family, variants?, build(p, rng) }
//   hasProp(name)                boolean ("relief" included)
//   buildProp(name, p?, seed?)   -> Built, the pure result of the builder
//   makeProp(name, p?, opts)     -> Model  (opts: { seed?, paint })  see js/scene/props/model.js
//   toObject(model, mats)        -> THREE.Group  (re-exported)
//
//   p      the uniform parameter record of mu-scene/1: { size?, count?, fill?, tone?, variant?,
//          label?, glyph? }. A parameter a prop does not use is ignored. `variant` is a free
//          word; unknown words fall back to the default look. `size` scales the whole prop.
//   rng    a Stream of js/core/util/rng.js seeded from `seed` (default: the prop's name), so a
//          prop is the same on every machine.
//
//   Built {
//     parts:    [{ id, solid: BufferGeometry, strokes: number[][][], tone, material, silhouette, cover? }]
//     anchors:  { name: [x, y, z] }                 points for callouts, wires and shots; "top" always
//     sockets:  { name: { at: [x, y, z], dir } }    where another actor attaches, and which way it faces
//     channels: { name: (model, value) => void }    the only way a value changes a prop. Names follow
//               Quantity.show.as: level count length height glow heat angle width dial
//     ranges:   { name: [min, max, initial] }       the domain of each channel
//     paths?:   { name: [[x, y, z], ...] }          polylines for flow markers (wire, pipe, coil)
//     footprint:{ w, d }                            the ground rectangle, centred on the origin
//     eye:      [x, y, z]                           where a point of view sits (note 18, D.5)
//   }
//
//   Frame: z up, the prop stands on z = 0, its front faces -y. Units: a prop at size 1 is about
//   one unit across. Budget: at most 6,000 triangles; 2 draw calls plus one stroke set.

import { stream } from '../../core/util/rng.js';
import { PROPS as REGISTRY } from '../../core/scene/registry.js';
import { assemble, toObject } from './model.js';
import * as electricity from './electricity.js';
import * as heat from './heat.js';
import * as vessels from './vessels.js';
import * as mechanics from './mechanics.js';
import * as matter from './matter.js';
import * as life from './life.js';
import * as society from './society.js';
import { relief, reliefFaults } from './relief.js';
import { liftCylinder, crate } from './rig.js';
import * as living from './living.js';
import * as signs from './signs.js';
import * as more from './more.js';
import * as light from './light.js';
import * as flow from './flowparts.js';
import * as r3 from './round3.js';
import * as r3b from './round3b.js';
import * as lands from './lands.js';
import * as beings from './beings.js';
import * as r4 from './round4.js';
import * as r6 from './round6.js';

// a variant that is a different object, not a different look, has its own builder
const own = (build) => ({ build });
// a thing a scene counts (p.tally, from the world: js/scene/props/round6.js tallyOf) is a rack of countable members
const counted = (base, rack) => ({ ...base, build: (p, rng) => (p?.tally ? rack(p) : base.build(p, rng)) });
const byVariant = (base, ...others) => ({ ...base, build: (p, rng) => ((others.find(([test]) => test.test(p?.variant ?? '')) ?? [0, base])[1]).build(p, rng) });

export { toObject, assemble, relief, reliefFaults };

/** @type {Readonly<Record<string, { family: string, variants?: string[], build: Function }>>} */
export const PROPS = Object.freeze({
  cell: electricity.cell, resistor: electricity.resistor, bulb: light.bulb, switch: electricity.switch_, wire: r3b.wire,
  meter: electricity.meter, capacitor: electricity.capacitor, coil: electricity.coil,
  piston: byVariant(heat.piston, [/cylinder|lift|syringe/i, liftCylinder]), flame: light.flame, heater: heat.heater, thermometer: heat.thermometer, turbine: byVariant(flow.turbine, [/^(?!.*(steam|gas|water|rotor|engine)).*$/i, own(r4.windTurbine)]),
  'gas-box': heat.gasBox, radiator: heat.radiator, sun: r3b.sun, lamp: heat.lamp,
  beaker: counted(byVariant(vessels.beaker, [/ladle|spoon|scoop/i, r4.ladle]), r6.vialRack), tank: flow.tank, pipe: flow.pipe, valve: vessels.valve, pump: byVariant(flow.handPump, [/rotary|centrifugal|motor|piston/i, vessels.pump]),
  lever: mechanics.lever, gear: mechanics.gear, spring: mechanics.spring, pulley: mechanics.pulley, pendulum: mechanics.pendulum, wheel: mechanics.wheel,
  atom: byVariant(matter.atom, [/cloud|gas|particle/i, flow.particle], [/ion|charge|electron|carrier/i, flow.charge]), molecule: matter.molecule, droplet: matter.droplet, membrane: r3b.membrane,
  'cell-body': living.cellBody, organelle: byVariant(life.organelle, [/thylakoid|lumen|grana|interior/i, r4.thylakoid], [/crist|matrix/i, r4.cristae], [/chloro|plastid/i, living.chloroplast]), leaf: r3b.leaf, helix: life.helix,
  person: living.person, plant: life.plant,
  server: society.server, packet: byVariant(signs.envelope, [/block|token|data|frame/i, r3b.datagram]), 'queue-lane': r3b.queueLane,
  'coin-stack': byVariant(society.coinStack, [/weight|slip|load|paper|vote/i, r4.panLoad]), balance: society.balance, document: counted(society.document, r6.cardRack),
  crate, 'axis-frame': signs.axisFrame,
  flask: more.flask, funnel: more.funnel, 'test-tube': more.testTube, incline: { ...more.incline, build: (p) => r4.inclinePlane(p) }, boiler: more.boiler, lattice: more.lattice, magnet: more.magnet,
  nucleus: more.nucleus, bacterium: more.bacterium, mountain: byVariant(r3.mountain, [/fault|quake|block|strata/i, r4.faultBlock]), cloud: more.cloud,
  planet: more.planet, star: r3.star, orbit: { ...more.orbit, build: (p) => r4.orrery(p) }, lens: r3.lens, mirror: r3.mirror, prism: more.prism, target: more.target, 'wave-string': more.waveString,
  chip: more.chip, database: byVariant(more.database, [/table|rows|sheet|record/i, r4.recordTable]), 'memory-array': more.memoryArray, tree: more.tree, house: more.house, factory: more.factory,
  reservoir: lands.reservoir, river: lands.river, 'map-tile': lands.mapTile, city: lands.city, fort: lands.fort, road: lands.road, bridge: lands.bridge, ship: lands.ship,
  'market-stall': lands.marketStall, vault: lands.vault, 'ledger-book': lands.ledgerBook,
  enzyme: { ...beings.enzyme, build: (p) => r4.enzymeRibbon(p) }, neuron: { ...beings.neuron, build: (p, rng) => r4.neuronFull(p, rng) }, heart: beings.heart, crowd: beings.crowd, animal: beings.animal, tape: beings.tape,
  banner: more.banner, monument: more.monument, crown: r3.crown, pillar: more.pillar, gate: r3.gate, die: more.die, urn: r3.urn, wedge: r3.wedge,
});

// Channels the registry (js/core/scene/registry.js) names for a prop that are the same motion as
// one it already has, read on a 0..1 scale over that channel's own range.
const ALIASES = Object.freeze({
  bulb: { heat: 'glow' }, capacitor: { level: 'glow' }, piston: { length: 'height' }, thermometer: { dial: 'level' }, pulley: { length: 'angle' },
  droplet: { height: 'level' }, balance: { dial: 'angle' }, document: { length: 'count' }, server: { glow: 'count' }, organelle: { level: 'glow' },
});

/** The names of the library props built in this slice (B.3 names). "relief" is not among them: it is the fallback. */
export const propNames = Object.freeze(Object.keys(PROPS));
/** Triangles a prop may spend (note 18, D.7). */
export const TRIANGLE_BUDGET = 6000;

export const hasProp = (name) => name === 'relief' || Object.hasOwn(PROPS, name);

/**
 * Run a builder.
 * @param {string} name a prop name or "relief"
 * @param {object} [p] the uniform parameters
 * @param {string} [seed] identity for the prop's seeded variation
 * @throws {RangeError} for an unknown prop (the checker's `prop-unknown`)
 */
export function buildProp(name, p = {}, seed = name) {
  const def = name === 'relief' ? relief : PROPS[name];
  if (!def || !hasProp(name)) throw new RangeError(`props: unknown prop ${JSON.stringify(name)} (prop-unknown)`);
  return def.build(p ?? {}, stream(`prop/${seed}`));
}

/**
 * Build a prop and assemble it into one drawable model.
 * @param {string} name @param {object} [p]
 * @param {{ seed?: string, paint: Function }} opts paint is painter(tokens) of js/scene/materials.js
 */
export function makeProp(name, p = {}, opts) {
  if (typeof opts?.paint !== 'function') throw new TypeError('makeProp: opts.paint is required (painter(tokens) of js/scene/materials.js)');
  const size = Math.max(0.5, Math.min(2, Number.isFinite(p?.size) ? p.size : 1));
  const model = assemble(name, buildProp(name, p, opts.seed ?? name), opts.paint, { size });
  const channels = { ...model.channels };
  for (const [alias, target] of Object.entries(ALIASES[name] ?? {})) {
    const [min, max] = model.ranges[target] ?? [0, 1];
    const drive = channels[target];
    if (!channels[alias] && drive) channels[alias] = (m, v) => drive(m, min + (max - min) * Math.max(0, Math.min(1, v)));
  }
  // A library prop drives exactly the channels js/core/scene/registry.js lists for it: what a builder
  // offers beyond them is dropped, and a listed channel it cannot show is named in model.unbound
  // (set() then answers false, and the runtime falls back to its generic scale or glow).
  const spec = Object.hasOwn(REGISTRY, name) ? REGISTRY[name] : null;
  model.unbound = [];
  if (spec) {
    for (const ch of Object.keys(channels)) if (!spec.channels.includes(ch) && ch !== 'speed') { delete channels[ch]; }
    model.ranges = Object.fromEntries(Object.entries(model.ranges).filter(([ch]) => channels[ch]));
    model.unbound = spec.channels.filter((ch) => ch !== 'speed' && !channels[ch]);
  }
  // speed is a rate: the runtime integrates it into `angle` or drives flow markers along `paths`.
  // The prop only keeps the value (model.values.speed), so a binding to it is never refused.
  if (!channels.speed) channels.speed = () => {};
  model.channels = channels;
  return model;
}

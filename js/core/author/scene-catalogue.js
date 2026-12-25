// The scene vocabulary of the prompt pack (design note 18, G.1 and G.2), rendered from the one
// registry the validator reads (js/core/scene/registry.js) and from the kernels themselves
// (js/core/sim), so the model is never told a name the validator does not know.
//   sceneCatalogue()        the static part: the mu-scene/1 shapes, every prop by family, the
//                           kernels that are built with their slots, net shape, events and main
//                           outputs, the verbs, shots, places and limits. It goes in the prefix.
//   kernelSignature(name)   one kernel's parameters with their ranges: sent in the unit's own
//                           part of the request, for the three kernels ranked highest for it.
//   rankKernels(text)       which kernels a unit's text speaks for (keyword and unit cues).
// Pure: no DOM, no clock, no randomness.

import { CHANNELS, EFFECTS, ENVS, FAMILIES, LIMITS, PLACE_PREFIXES, PLACE_WORDS, PROPS, RELIEF_MIN_SHAPES, ROLES, SHOTS, SHOT_SUBJECTS, VERBS } from '../scene/registry.js';
import { KERNELS as BUILT } from '../sim/index.js';

export const SCENE_FORMAT = 'mu-scene/1';

/**
 * rule.net of each kernel as the model must write it (null: the kernel takes none), and the
 * outputs worth naming. A test holds this against the kernels that exist.
 */
export const KERNEL_NOTES = Object.freeze({
  circuit: { net: 'parts [{ id, kind cell|resistor|bulb|switch|capacitor|wire|meter, a, b }]', out: '<id>.I .V .P, <bulb>.glow, I, P' },
  flow: { net: 'links [{ id, from, to }]', out: '<node>.level .fill, <link>.q, stored' },
  stocks: { net: 'flows [{ id, from?, to?, rate: expr over stock ids and params }]', out: '<stock>, <flow>.rate, total' },
  motion: { net: null, out: '<body>.x .y .speed .angle, KE, PE, lost' },
  machine: { net: 'chart { nodes, edges, vars } of a statechart, script? [event]', out: 'state, at.<stateId>, chart vars, fired' },
  assembly: { net: 'parts [{ id, needs? [id] }]', out: 'placed, progress, <part>.placed' },
  statics: { net: 'mode lever|incline|pulley', out: 'left, right, net, tilt, balanced' },
  reaction: { net: 'species { actorId: formula }, equation { in { actorId: n }, out { actorId: n } }', out: '<species>.n, atoms.<El>, done, possible, through' },
  particles: { net: null, out: 'T, P, V, L, W, Qin, Qout, eta, carnot, mix, <species>.T .left' },
  queue: { net: null, out: 'length, busy, wait, util, arrived, served, lost' },
  diffusion: { net: null, out: '<species>.left .right .gap, flux, mix' },
  waves: { net: null, out: 'amp, probe, peak, E, wavelength, turns' },
  agents: { net: null, out: 'yes, no, share, flips, walls, settled' },
  weigh: { net: null, out: 'pro, con, net, tilt, verdict, <reason>.share' },
  chronicle: { net: null, out: 'year, progress, reached, <event>.reached .since, gap' },
  market: { net: null, out: 'price, demand, supply, traded, excess, pstar, qstar' },
});

/** Words in a unit's text that speak for a kernel (English and Russian stems). */
const CUES = Object.freeze({
  circuit: /\b(?:circuit|current|volt\w*|resist\w*|ohm\w*|batter\w+|amp(?:s|ere\w*)?|capacitor\w*)\b|ток[аеу]?\b|напряжени|сопротивлени|цеп[ьи]/giu,
  flow: /\b(?:flows?|pipes?|tanks?|reservoirs?|drain\w*|pressure head|traffic|pump\w*|valves?)\b|поток|труб[аеуы]|насос|резервуар/giu,
  stocks: /\b(?:per (?:year|day|hour|second)|half-life|doubl\w+|growth|decay\w*|rate of|population\w*|accumulat\w+|deplet\w+|stor(?:e|es|ed|age)|infect\w+)\b|рост[аеу]?\b|распад|накопл|скорость/giu,
  motion: /\b(?:veloc\w+|accelerat\w+|gravity|orbit\w*|pendulum|falls?|falling|projectile|kinetic|momentum|spring)\b|скорост|ускорени|маятник|орбит|падени/giu,
  machine: /\b(?:states?|modes?|protocol\w*|transitions?|life ?cycle|handshake|stages?|phases?|steps?)\b|состояни|режим|этап|стади|протокол/giu,
  assembly: /\b(?:assembl\w+|parts?|components?|built from|consists? of|mounted|attached)\b|сборк|детал|состоит из|компонент/giu,
  statics: /\b(?:lever|balances?|torque|weighs?|weight|pulley|incline|equilibrium|mean|average|cent(?:re|er) of)\b|рычаг|равновеси|весы|момент сил/giu,
  reaction: /\b(?:react\w+|molecules?|atoms?|oxidi[sz]\w+|reduc\w+|compound\w*|glucose|carbon dioxide|oxygen|enzyme\w*|synthes\w+)\b|реакци|молекул|атом|кислород|фермент/giu,
  particles: /\b(?:gas(?:es)?|temperature|pressure|heat|piston|entropy|kelvin|molecular motion|diffus\w+|mix\w*|engine\w*)\b|газ[аеу]?\b|температур|давлени|тепл|энтроп|поршен/giu,
  diffusion: /\b(?:diffus\w+|concentration|osmosis|spreads?|permeab\w+|gradient)\b|диффузи|концентраци|осмос/giu,
  waves: /\b(?:waves?|wavelength|frequenc\w+|amplitude|vibrat\w+|oscillat\w+|sound|standing)\b|волн|частот|амплитуд|колебани/giu,
  agents: /\b(?:opinions?|voters?|neighbou?rs?|majority|imitat\w+|conform\w+|crowds?|segregat\w+)\b|мнени|большинств|сосед|избирател/giu,
  weigh: /\b(?:argu\w+|objection\w*|evidence|reasons?|critics?|claims?|rebut\w+|disput\w+|debate\w*)\b|довод|возражени|аргумент|доказательств|спор/giu,
  chronicle: /\b(?:in 1[0-9]{3}|in 20[0-9]{2}|century|decade|years? later|reign\w*|era|dynasty|war)\b|век[аеу]?\b|столети|год[ау]\b|эпох|войн/giu,
  market: /\b(?:price\w*|demand|supply|market\w*|shortage|surplus|buyers?|sellers?|tax\w*)\b|цен[аеуы]\b|спрос|предложени|рын[ок]|дефицит/giu,
  queue: /\b(?:queues?|wait\w*|arriv\w+|servers?|requests?|throughput|buffer\w*|customers?|backlog)\b|очеред|ожидани|запрос|сервер/giu,
});

const count = (text, rx) => (String(text).match(rx) ?? []).length;

/**
 * Rank the kernels that exist by how much a text speaks for them.
 * @param {string} text the unit's prose
 * @returns {{ kernel: string, score: number }[]} every built kernel, best first (ties in catalogue order)
 */
export function rankKernels(text) {
  return Object.keys(BUILT)
    .map((kernel, order) => ({ kernel, score: count(text, CUES[kernel] ?? /$^/gu), order }))
    .sort((a, b) => b.score - a.score || a.order - b.order)
    .map(({ kernel, score }) => ({ kernel, score }));
}

const short = (n) => (Math.abs(n) >= 1e6 || (n !== 0 && Math.abs(n) < 1e-3) ? n.toExponential(0).replace('e+', 'e') : String(Math.round(n * 1000) / 1000));
const builtKernel = (name) => (Object.hasOwn(BUILT, name) ? BUILT[name] : null);

const slotsOf = (k) => Object.entries(k.slots).map(([slot, kind]) => `${slot}${kind.startsWith('many') ? '*' : ''}${kind.endsWith('?') ? '?' : ''}`).join(' ');

/**
 * What a model needs to wire one kernel, in one line: its slots (* takes several actors,
 * ? may be left out), its parameters with their defaults (global ones by name, per-actor ones as
 * "<actor>.<field>"), the outputs worth naming, and its events.
 * @param {string} name @returns {string} @throws {RangeError} for a kernel that is not built
 */
export function kernelSignature(name) {
  const k = builtKernel(name);
  if (!k) throw new RangeError(`kernelSignature: no kernel "${name}"; built: ${Object.keys(BUILT).join(', ')}`);
  const field = (prefix) => ([id, d]) => `${prefix}${id}=${short(d.default)}`;
  const params = [...Object.entries(k.params ?? {}).map(field('')), ...Object.entries(k.per ?? {}).map(field('<actor>.'))];
  const out = KERNEL_NOTES[name]?.out;
  return `${name}: wire ${slotsOf(k)}; params ${params.join(' ') || 'none'}${out ? `; out ${out}` : ''}; events ${k.events.join(' ')}`;
}

function shotLine() {
  const groups = new Map();
  for (const shot of SHOTS) {
    const [lo, hi] = SHOT_SUBJECTS[shot] ?? [0, 0];
    const key = hi === 0 ? 'no on' : lo === hi ? `on ${lo}` : hi >= LIMITS.actors[1] ? `on ${lo}+` : `on ${lo}-${hi}`;
    groups.set(key, [...(groups.get(key) ?? []), shot]);
  }
  return [...groups].map(([key, shots]) => `${shots.join(' ')} (${key})`).join(', ');
}

let text = null;

/**
 * The static scene part of the prompt prefix. Byte-identical on every call.
 * @returns {string}
 */
export function sceneCatalogue() {
  if (text !== null) return text;
  const families = FAMILIES.map((family) => `  ${Object.values(PROPS).filter((p) => p.family === family).map((p) => p.name).join(' ')}`);
  const [a0, a1] = LIMITS.actors;
  const [s0, s1] = LIMITS.steps;
  const names = Object.keys(BUILT);
  const withNet = names.filter((n) => KERNEL_NOTES[n]?.net);
  text = [
    `Scene { format: "${SCENE_FORMAT}", id, kind: "scene", title, epistemic: Epistemic, place: { env }, actors: [Actor] ${a0}-${a1}, quantities: [Quantity]≤${LIMITS.quantities[1]}, rule: Rule | null, steps: [SceneStep] ${s0}-${s1} }`,
    `Actor { id, name, prop, p? { size? ${LIMITS.size[0]}-${LIMITS.size[1]}, count? ${LIMITS.count[0]}-${LIMITS.count[1]}, tone? a-e, variant?, label? }, at? Place, role? ${ROLES.join('|')} }`,
    `Place: ${PLACE_WORDS.join(' ')} ${PLACE_PREFIXES.slice(0, 2).map((p) => `${p}:actorId`).join(' ')} ${PLACE_PREFIXES.slice(2).map((p) => `${p}:i/n`).join(' ')}`,
    'Quantity { id, label, unit, expr?, show { on actorId, as channel }, source as Var }',
    'Rule { kernel, wire { slot: actorId | [actorId] }, params { name: num | expr over vars }, net?, vars? { name: Var } }',
    `SceneStep { for stepId, do [Act] ${LIMITS.acts[0]}-${LIMITS.acts[1]}, shot, on? actorId | [actorId], run? { for? seconds, until? event }, callout { on actorId, text≤${LIMITS.calloutWords}w } }`,
    'Act { verb, who? actorId | [actorId], to? Place | actorId, from? actorId, set? { var: num }, fx? }',
    `env: ${ENVS.join(' ')}`,
    'prop (variant: a near relative, as molecule co2):',
    ...families,
    `channel: ${CHANNELS.join(' ')}`,
    `verb: ${VERBS.join(' ')}; fx: ${EFFECTS.join(' ')}`,
    `shot: ${shotLine()}`,
    `kernel: ${names.join(' ')}. net of those that take one:`,
    ...withNet.map((n) => `  ${n}: ${KERNEL_NOTES[n].net}`),
    `  Every lesson ends with scene: the unit's things as recognisable props, moved by one rule; never a box for an idea. Where no prop fits (a third of the actors at most): prop "relief", glyph of ${RELIEF_MIN_SHAPES} or more shapes. Actor ids are plain names.`,
    '  One group: a hero of size 2 at centre, the rest on:, in: or beside it; counts up to 12; step one adds most actors. No links.',
    `  One scene step for each of ${s0} to ${s1} lesson steps, in order; each acts on an actor or sets a var of rule.vars; neighbours differ in shot or subjects.`,
    '  A Quantity without expr is the rule output of that id (per actor: r1.I). Use a kernel the unit request describes; run.until is one of its events.',
  ].join('\n');
  return text;
}

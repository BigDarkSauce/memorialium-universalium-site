/**
 * Pattern A1, "machine chain across a barrier": the golden exemplar (plan 3.2). Pure.
 *
 *   compile(lesson)                         -> compiled   once per lesson; throws PatternError with what is missing
 *   frame(lesson, compiled, s, { lang, run }) -> what the stage and the figures draw for the core's stateAt result `s`
 *   begin(lesson, compiled, s, prevRun, { seed }) -> run   start or carry on the kernel for a state
 *   tick(lesson, compiled, run, dt)         -> run        advance it (dt clamped to 0..0.25 s)
 *   items(lesson, { seed, lang })           -> the questions it can ask, keyed by the kernel
 *
 * This file only assembles the eight files of the set; a later pattern keeps it as it is.
 */
import { indexReason, stateAt } from '../../core/reason/index.js';
import { ID, TITLE, PatternError, rolesOf } from './roles.js';
import { seatedParts, outlineNeeds, streams, crowds, SEAT_PORT, CROWD_MAX } from './bodies.js';
import { layoutOf, outlineParams } from './layout.js';
import { SKELETON, begin, tick, setParams, flowing, observe, runOf } from './beats.js';
import { LIFTS, liftDecls, liftValues } from './lifts.js';
import { FIGURES, figureOf, nameOf, labelOf } from './graph.js';
import { contractFor } from './contract.js';
import { itemsOf, actOf, checkAct } from './items.js';

const list = (v) => (Array.isArray(v) ? v : []);

/** The question state in which exactly this node and what it depends on are revealed, in the graph's order. */
function stateFor(lesson, nodeId) {
  const ix = indexReason(lesson.reason);
  const node = ix.node(nodeId);
  if (!node) throw new PatternError('pattern-node', `no node "${String(nodeId)}" in this lesson`);
  const wanted = new Set([...ix.ancestors(nodeId), nodeId]);
  const revealed = list(lesson.reason.nodes).filter((n) => wanted.has(n.id)).map((n) => n.id);
  const chosen = {};
  for (const id of revealed) {
    const option = ix.node(id).option;
    if (option !== undefined) chosen[ix.branchOf(option).id] = option;
  }
  return { id: node.question, revealed, cursor: revealed.length - 1, chosen, answers: {}, notes: {}, view: {} };
}

/**
 * What `frame` gives for the state in which exactly this node's dependencies and the node are revealed:
 * the picture of that one node, for its thumbnail in the reasoning graph.
 * @returns {{ node: string, ids: string[], sets: object, tokens: object, pose: string, lift: object|null, lifts: object[], focus: string[] }}
 * @throws {PatternError} "pattern-node" for an unknown node
 */
export function thumbnailState(lesson, compiled, nodeId, opts = {}) {
  const s = stateAt(lesson, stateFor(lesson, nodeId), { lang: opts.lang ?? 'en' });
  const f = frame(lesson, compiled, s, { lang: opts.lang ?? 'en', run: begin(lesson, compiled, s, null) });
  return { node: nodeId, ids: f.ids, sets: f.sets, tokens: f.tokens, pose: f.pose, lift: f.lift, lifts: f.lifts, focus: f.focus };
}

/**
 * @param {object} lesson a mu-lesson/2 lesson of this pattern
 * @returns {object} compiled: { id, stageSpec, lifts, figures, thumbnails, hosts, fidelity, ... }
 * @throws {PatternError}
 */
export function compile(lesson) {
  if (lesson?.pattern?.id !== ID) throw new PatternError('pattern-mismatch', `this lesson's pattern is "${String(lesson?.pattern?.id)}", not "${ID}"`);
  const roles = rolesOf(lesson.mech);
  const membrane = list(lesson.bodies).find((b) => b.mech === roles.barrier.id && b.kind === 'body');
  if (!membrane) throw new PatternError('pattern-body', `the barrier "${roles.barrier.id}" has no body`);
  const seated = outlineNeeds(seatedParts(lesson, roles));
  // The lesson may name the parameter that says how much roomier the emptier side is; the bands are drawn to it.
  const ratioName = lesson.pattern?.figure?.volumeRatio;
  if (ratioName !== undefined && !Object.hasOwn(lesson.mech.params ?? {}, ratioName)) throw new PatternError('pattern-figure', `the figure's volume ratio "${String(ratioName)}" is not a parameter of the mechanism`);
  const layout = layoutOf(seated, { high: roles.high.id, low: roles.low.id }, ratioName === undefined ? {} : { volumeRatio: lesson.mech.params[ratioName].value });
  const flows = streams(lesson, seated);
  const stands = crowds(lesson, roles, membrane.id);
  const lifts = liftDecls(lesson, seated, membrane.id);
  const drawn = new Set(seated.filter((s) => !s.outline).map((s) => s.entity));
  const stageSpec = {
    parts: [
      { id: membrane.id, part: membrane.part, params: layout.params },
      ...seated.map((s) => ({ id: s.id, part: s.part, ...(s.outline ? { params: outlineParams(s.part) } : {}) })),
    ],
    joins: seated.map((s) => ({ a: `${membrane.id}.${s.id}`, b: `${s.id}.${SEAT_PORT}` })),
    features: lifts.features.map(({ id, of, site }) => ({ id, of, site })),
    tokens: [...flows.map(({ id, kind, along }) => ({ id, kind, along })), ...stands.map(({ id, kind, in: space, max, bounded }) => ({ id, kind, in: space, max, bounded }))],
    lifts: lifts.decls,
    view: layout.view,
  };
  const hosts = Object.fromEntries([
    [membrane.id, [membrane.id]],
    ...seated.map((s) => [s.id, s.needs]),
    ...flows.map((f) => [f.id, f.needs]),
    ...stands.map((c) => [c.id, c.needs]),
    ...lifts.features.map((f) => [f.id, f.needs]),
  ]);
  const processes = list(lesson.mech.processes);
  const run = runOf(lesson, { carrier: roles.carrier.id, high: roles.high.id });
  // A node runs the model when it fires processes itself, or is about what an earlier node set running.
  const firing = (n) => list(n.fires).length > 0 || run.runsOn.includes(n.kind);
  const compiled = {
    id: ID, title: TITLE, mech: lesson.mech, stageSpec, lifts: lifts.decls, figures: [...FIGURES], hosts, run,
    runs: list(lesson.reason.nodes).filter((n) => firing(n)).map((n) => n.id),
    notes: list(lesson.bodies).filter((b) => typeof b.note === 'string').map((b) => ({ id: b.id, key: b.note })),
    outlines: seated.filter((s) => s.outline).map((s) => ({ id: s.id, key: `outline.${s.id}`, nameKey: `name.${s.id}` })),
    visibleCounts: lifts.counts,
    seated, flows, stands, features: lifts.features, membrane: membrane.id,
    fidelity: Object.fromEntries([...list(lesson.bodies).map((b) => [b.id, b.fidelity]), ...seated.filter((s) => s.outline).map((s) => [s.id, 'F0'])]),
    gated: processes.filter((p) => drawn.has(p.at)).map((p) => p.id),
    returning: processes.filter((p) => roles.seated.find((e) => e.id === p.at)?.role === 'return').map((p) => p.id),
    carrier: roles.carrier.id, carrierBody: stands[0]?.token ?? roles.carrier.id, high: roles.high.id, low: roles.low.id,
    crowdMax: { [roles.high.id]: CROWD_MAX.high, [roles.low.id]: CROWD_MAX.low },
    bands: layout.bands ? { [roles.high.id]: layout.bands.high, [roles.low.id]: layout.bands.low, exact: layout.bands.exact } : null,
    questionOf: Object.fromEntries(list(lesson.reason.nodes).map((n) => [n.id, n.question])),
    nodes: Object.fromEntries(list(lesson.reason.nodes).map((n) => [n.id, { kind: n.kind, fires: list(n.fires) }])),
  };
  // Each node's own picture (ids, focus, pose and lift values of that node), so no two thumbnails need be alike.
  compiled.thumbnails = list(lesson.reason.nodes).map((n) => thumbnailState(lesson, compiled, n.id));
  return Object.freeze(compiled);
}

/**
 * A figure counts the carrier. Until the carrier is on the stage it shows nothing: bars and a trace of
 * something not yet named would give the answer away (and would be a picture of nothing drawn).
 */
const withheld = (figure, carrierShown) => (carrierShown ? { ...figure, hidden: false } : { ...figure, hidden: true, bars: [], trace: { ...figure.trace, points: [], faultAt: null } });

const wordOf = (lesson, key, lang, fallback) => {
  for (const l of [lang, 'en']) if (lesson.strings?.[l] && Object.hasOwn(lesson.strings[l], key)) return lesson.strings[l][key];
  return fallback;
};

/** The declared starting condition of the question shown now, in words, or null when it starts fresh. */
function startOf(lesson, s, lang) {
  const qid = s.card?.question ?? list(lesson.reason.nodes).find((n) => n.id === s.card?.node)?.question;
  const key = list(lesson.reason.questions).find((q) => q.id === qid)?.initial?.note;
  return typeof key === 'string' ? { key, text: wordOf(lesson, key, lang, '') } : null;
}

/**
 * What to draw for a state. A view adds nothing: every id returned is hosted by bodies in `s.ids`.
 * @param {object} s the core's stateAt(lesson, questionState, { lang })
 * @param {{ lang?: string, run?: object }} [opts] `run` from begin()/tick(); without it the resting counts are used
 * @returns {{ ids: string[], sets: object, tokens: object, pose: string, lift: object|null, lifts: object[], focus: string[],
 *   readouts: object[], figure: object, contract: object }}
 */
export function frame(lesson, compiled, s, opts = {}) {
  const present = new Set(s.ids);
  const here = (x) => x.needs.every((id) => present.has(id));
  const run = opts.run ?? begin(lesson, compiled, s, null);
  const moving = flowing(compiled, run);
  const { lift, lifts } = liftValues(s.lift, compiled.lifts);
  const sliced = lift?.id === 'slice';
  const ids = [
    ...(present.has(compiled.membrane) ? [compiled.membrane] : []),
    ...compiled.seated.filter(here).map((b) => b.id),
    ...compiled.flows.filter(here).map((f) => f.id),
    ...compiled.stands.filter(here).map((c) => c.id),
    ...(sliced ? compiled.features.filter(here).map((f) => f.id) : []),
  ];
  const tokens = {};
  for (const f of compiled.flows.filter(here)) tokens[f.id] = { running: moving.includes(f.process) };
  for (const c of compiled.stands.filter(here)) tokens[c.id] = { count: Math.min(c.max, Math.max(0, Math.round(run.kernelState.amounts[`${compiled.carrier}.${c.compartment}`] ?? 0))) };
  const sets = {};
  for (const b of compiled.seated.filter(here)) {
    const turns = compiled.returning.filter((id) => compiled.mech.processes.find((p) => p.id === id).at === b.entity);
    if (turns.length) sets[b.id] = { turning: turns.some((id) => moving.includes(id)) };
  }
  const values = observe(compiled, run);
  const labels = new Map(list(lesson.mech.observables).map((o) => [o.id, o]));
  const lang = opts.lang ?? 'en';
  return {
    ids, sets, tokens, pose: s.pose, lift, lifts,
    focus: s.focus.filter((id) => id !== compiled.membrane && ids.includes(id)),
    readouts: s.readouts.filter((id) => labels.has(id)).map((id) => ({ id, key: `obs.${id}`, label: labelOf(lesson, labels.get(id), lang), unit: labels.get(id).unit, value: values[id] })),
    // Words that stand on the stage beside a body: an on-screen note (what the structure really is) and
    // the name of an outline. Only for bodies drawn now.
    notes: compiled.notes.filter((n) => present.has(n.id)).map((n) => ({ id: n.id, key: n.key, text: wordOf(lesson, n.key, lang, '') })),
    outlines: compiled.outlines.filter((o) => ids.includes(o.id)).map((o) => ({ id: o.id, key: o.key, name: nameOf(lesson, o.id, lang), text: wordOf(lesson, o.key, lang, nameOf(lesson, o.id, lang)) })),
    visibleCount: sliced ? (compiled.visibleCounts.find((c) => c.node === s.card?.node) ?? null) : null,
    running: compiled.runs.includes(s.card?.node),
    // A question that starts from a state prepared unseen says so on screen: { key, text } or null.
    start: startOf(lesson, s, lang),
    // The learner's own work at this node (rebuild, transfer, derive), as plain data with no key in it.
    act: actOf(lesson, s, lang),
    figure: withheld(figureOf(lesson, compiled, run, lang), present.has(compiled.carrierBody)),
    contract: contractFor(lesson, compiled, lang),
  };
}

export { begin, tick, setParams, PatternError, SKELETON, LIFTS, ID as id, TITLE as title };
export const items = itemsOf;
export { checkAct };

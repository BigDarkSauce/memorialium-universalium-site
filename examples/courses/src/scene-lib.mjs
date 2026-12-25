// Shorthands for the hand-written scenes (mu-scene/1) of the example courses. Like lib.mjs they
// only save typing: what they return is plain data, and the build validates every scene inside
// its lesson with the validator the app uses (validateLesson -> validateScene).

/**
 * An actor.
 * @param {string} id plain name @param {string} name what the learner reads @param {string} prop a library prop
 * @param {string} at PlaceRef @param {string} role subject|agent|store|path|gauge|setting @param {object} [p] prop parameters
 */
export const actor = (id, name, prop, at, role, p) => ({ id, name, prop, ...(p ? { p } : {}), at, role });

/**
 * A quantity shown on an actor.
 * @param {string} id a rule output of that name, unless `more.expr` is given
 * @param {string} label @param {string} unit @param {string} on actor id @param {string} as channel
 * @param {{ expr?: string, span?: [number, number], source?: string, claim?: string }} [more]
 */
export const qty = (id, label, unit, on, as, more = {}) => ({
  id, label, unit, ...(more.expr === undefined ? {} : { expr: more.expr }),
  show: { on, as, ...(more.span ? { span: more.span } : {}) },
  source: more.source ?? 'illustrative', ...(more.claim ? { claim: more.claim } : {}),
});

/**
 * A learner's variable of the rule.
 * @param {'int'|'real'} type @param {number} min @param {number} max @param {number} init @param {string} label
 * @param {{ unit?: string, source?: string, claim?: string }} [more]
 */
export const rvar = (type, min, max, init, label, more = {}) => ({ type, min, max, init, unit: more.unit ?? '', source: more.source ?? 'illustrative', ...(more.claim ? { claim: more.claim } : {}), label });

/**
 * A scene step.
 * @param {string} forStep lesson step id @param {string} shot @param {string | string[] | null} on shot subjects
 * @param {[string, string]} callout [actor id, text of at most six words] @param {object[]} acts 1 to 4 acts
 * @param {{ run?: object, look?: string, cut?: string }} [more]
 */
export const beat = (forStep, shot, on, callout, acts, more = {}) => ({
  for: forStep, do: acts, shot, ...(on ? { on } : {}), ...(more.look ? { look: more.look } : {}), ...(more.run ? { run: more.run } : {}),
  callout: { on: callout[0], text: callout[1] }, ...(more.cut ? { cut: more.cut } : {}),
});

export const add = (who, order) => ({ verb: 'add', who, ...(order ? { order } : {}) });
export const remove = (who) => ({ verb: 'remove', who });
export const point = (who) => ({ verb: 'point', who });
export const run = (who) => ({ verb: 'run', who });
export const set = (who, values) => ({ verb: 'set', who, set: values });
export const emit = (who, fx, to) => ({ verb: 'emit', who, fx, ...(to ? { to } : {}) });
export const move = (who, to) => ({ verb: 'move', who, to });
export const from = (who, source) => ({ verb: 'from', who, from: source });
export const compare = (who) => ({ verb: 'compare', who });
export const open = (who) => ({ verb: 'open', who });

/**
 * The scene envelope.
 * @param {string} id @param {string} title @param {object} epistemic the honesty card (SPEC section 6, without its check)
 * @param {string} env place @param {object} parts actors, quantities, rule, steps, links (plate node -> actor)
 */
export const scene = (id, title, epistemic, env, { actors, quantities = [], rule = null, steps, links = [] }) => ({
  format: 'mu-scene/1', id, kind: 'scene', title, epistemic, place: { env }, actors, quantities, rule, steps, ...(links.length > 0 ? { links } : {}),
});

/**
 * The actor each node of one plate rises into: `{ nodeId: actorId }` for the instrument `inst`.
 * Several nodes may share an actor (four stages of a cycle are one cylinder); every node is listed.
 * @param {string} inst instrument id @param {Record<string, string>} map node id -> actor id
 * @returns {{ node: string, actor: string }[]}
 */
export const linksOf = (inst, map) => Object.entries(map).map(([node, actor]) => ({ node: `${inst}/${node}`, actor }));

/**
 * The honesty card of a scene.
 * @param {string} represents @param {string} question @param {'deterministic'|'stochastic'|'illustrative'} behaviour
 * @param {{ assumptions: string[], simplifications: string[], establishes: string[], cannot: string[] }} rest
 */
export const card = (represents, question, behaviour, rest) => ({ represents, question, ...rest, behaviour });

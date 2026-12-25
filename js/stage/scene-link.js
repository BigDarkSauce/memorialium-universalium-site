// What ties a lesson to its scene (research note 18, work package 4). Pure: no DOM, no three.js.
//
// A lesson carries at most one scene (lesson.scene, mu-scene/1). Its steps name the lesson steps
// they belong to (`for`); a lesson step that has none of its own shows the scene as the last
// scene step before it left it. Diagram nodes are tied to actors by scene.links.
//
//   sceneStepFor(scene, lessonStepIds, stepId) -> index of the scene step on show, -1 before the first
//   canPop(instrument, scene) -> boolean          popRefusal(instrument, words, scene) -> string | null
//   actorOfNode(scene, instrumentId, nodeId) / nodeOfActor(scene, instrumentId, actorId) -> id | null
//   linkActors(scene, instrumentId, nodes) -> { actorId: nodeId }    which plate picture each actor rises from
//   driftShot(subjects, standing, k) -> { name, on } | null          the camera on a lesson step with no scene step

const steps = (scene) => (Array.isArray(scene?.steps) ? scene.steps : []);

/**
 * The scene step a lesson step shows.
 * @param {object | null | undefined} scene mu-scene/1
 * @param {string[]} lessonStepIds the lesson's step ids, in order
 * @param {string | null | undefined} stepId the lesson step on stage
 * @returns {number} index into scene.steps; -1 when the lesson has not reached the first scene step (or there is none)
 */
export function sceneStepFor(scene, lessonStepIds, stepId) {
  const order = Array.isArray(lessonStepIds) ? lessonStepIds : [];
  const at = order.indexOf(stepId);
  if (at === -1) return -1;
  let found = -1;
  steps(scene).forEach((s, i) => {
    const k = order.indexOf(s?.for);
    if (k !== -1 && k <= at) found = i;
  });
  return found;
}

/** Whether a scene can be raised over this instrument's plate. */
export function canPop(instrument, scene) {
  return Boolean(instrument) && scene?.format === 'mu-scene/1' && steps(scene).length > 0 && Array.isArray(scene.actors) && scene.actors.length > 0;
}

/**
 * Why no scene is offered, in reader words; null when one is.
 * @param {object | null | undefined} instrument
 * @param {{ noScene?: string, noInstrument?: string }} [words] the same reasons in the room's language
 * @param {object | null} [scene]
 */
export function popRefusal(instrument, words, scene) {
  const said = words ?? {};
  if (!instrument) return said.noInstrument || 'There is no instrument on stage to raise.';
  if (canPop(instrument, scene)) return null;
  return said.noScene || 'This lesson has no scene: nothing in it was recognised as a thing that can be modelled, so its plate stays flat.';
}

const linksOf = (scene) => (Array.isArray(scene?.links) ? scene.links : []);

/** The actor a diagram node is drawn as, or null. */
export function actorOfNode(scene, instrumentId, nodeId) {
  if (!nodeId) return null;
  const hit = linksOf(scene).find((l) => l?.node === `${instrumentId}/${nodeId}` || l?.node === nodeId);
  return hit && (scene.actors ?? []).some((a) => a?.id === hit.actor) ? hit.actor : null;
}

/** The diagram node of this instrument an actor stands for, or null. */
export function nodeOfActor(scene, instrumentId, actorId) {
  if (!actorId) return null;
  const hit = linksOf(scene).find((l) => l?.actor === actorId && typeof l.node === 'string' && (l.node.startsWith(`${instrumentId}/`) || !l.node.includes('/')));
  return hit ? hit.node.slice(hit.node.indexOf('/') + 1) : null;
}

// ------------------------------------------------------------------ the registered lift: which picture becomes which actor

const wordsOf = (text) => new Set(String(text ?? '').toLowerCase().split(/[^\p{L}\p{N}]+/u).filter((w) => w.length >= 3).map((w) => (w.length > 4 ? w.replace(/(es|s|ы|и|а|я|ов|ей)$/u, '') : w)));
const SAME_PROP = 3; const SAME_VARIANT = 1; const SAME_WORD = 2; const LEAST = 2;

/**
 * Tie every actor that can be tied to the plate node whose picture it rises from. The author's
 * links come first (scene.links, or the actor a node's picture already names); then a node whose
 * picture is the actor's own prop, or whose name shares a word with the actor's. A node gives its
 * picture to one actor and an actor rises from one node.
 * @param {object | null | undefined} scene mu-scene/1
 * @param {string | null | undefined} instrumentId the instrument on the plate
 * @param {{ id: string, label?: string, prop?: string | null, variant?: string | null, actor?: string | null }[]} nodes the plate's pictures
 * @returns {Record<string, string>} actorId -> nodeId
 */
export function linkActors(scene, instrumentId, nodes) {
  const actors = Array.isArray(scene?.actors) ? scene.actors.filter((a) => a && typeof a.id === 'string') : [];
  const list = Array.isArray(nodes) ? nodes.filter((n) => n && typeof n.id === 'string') : [];
  const out = {};
  const taken = new Set();
  const tie = (actor, node) => { out[actor] = node; taken.add(node); };
  // of several nodes an author ties to one actor, the one drawn as that actor's own prop gives its picture
  const propOf = new Map(actors.map((a) => [a.id, a.prop]));
  for (const same of [true, false]) for (const n of list) {
    const named = typeof n.actor === 'string' && actors.some((a) => a.id === n.actor) ? n.actor : actorOfNode(scene, instrumentId, n.id);
    if (named && out[named] === undefined && !taken.has(n.id) && (!same || (n.prop && n.prop === propOf.get(named)))) tie(named, n.id);
  }
  const pairs = [];
  // a node the author tied to one actor is never borrowed by another for a shared word ("cold", "healthy")
  const ownerOf = new Map(list.map((n) => [n.id, typeof n.actor === 'string' && actors.some((a) => a.id === n.actor) ? n.actor : actorOfNode(scene, instrumentId, n.id)]));
  for (const a of actors) {
    if (out[a.id] !== undefined) continue;
    const mine = new Set([...wordsOf(a.name), ...wordsOf(a.id)]);
    for (const n of list) {
      if (taken.has(n.id)) continue;
      const owner = ownerOf.get(n.id);
      if (owner && owner !== a.id) continue;
      let score = 0;
      if (n.prop && n.prop === a.prop) score += SAME_PROP + (n.variant && n.variant === a.p?.variant ? SAME_VARIANT : 0);
      for (const w of wordsOf(n.label ?? n.id)) if (mine.has(w)) score += SAME_WORD;
      if (score >= LEAST) pairs.push({ actor: a.id, node: n.id, score });
    }
  }
  // the surest pair first; equal scores keep the order of the scene and of the plate
  pairs.sort((p, q) => q.score - p.score);
  for (const p of pairs) if (out[p.actor] === undefined && !taken.has(p.node)) tie(p.actor, p.node);
  return out;
}

const DRIFT = Object.freeze(['orbit', 'push', 'side', 'medium']);

/**
 * The shot of a lesson step that has no scene step of its own: the camera still goes somewhere,
 * slowly, to what the step is about. `k` counts such steps since the scene last moved (1, 2, ...).
 * The frame stays a composed group: what the lesson step names leads it, and the group the scene step
 * was filming stays in it (a lone small prop filmed close is a wall of one colour).
 * @param {string[]} subjects actors the lesson step is about (its focused nodes' actors), most important first
 * @param {string[]} standing actors that stand now, in scene order
 * @param {number} k
 * @param {string[]} [group] the actors the scene step on show films
 * @returns {{ name: string, on: string[] } | null} null when nothing stands to look at
 */
export function driftShot(subjects, standing, k, group = []) {
  const up = Array.isArray(standing) ? standing : [];
  if (up.length === 0) return null;
  const here = (list) => (Array.isArray(list) ? list : []).filter((id, i, all) => up.includes(id) && all.indexOf(id) === i);
  const about = here(subjects);
  const held = here(group);
  const n = Math.max(1, Math.round(Number(k) || 1));
  const rest = held.length > 0 ? held : up;
  const on = [...about.slice(0, 2), ...rest.filter((id) => !about.includes(id))];
  return { name: DRIFT[(n - 1) % DRIFT.length], on };
}

// completeLinks: tie every node of every plate of a lesson to an actor of its scene, so that the
// 2D to 3D lift has something to rise into for each picture (the lesson gate asks for it:
// `node-unlinked`). Links an author wrote are kept. A node without one is tied, in this order, to
//   1. the actor whose prop the node's own name calls for (when the caller can read names as props:
//      the drafter's lexicon),
//   2. the actor that shares a word with it,
//   3. the actor of a neighbour along the plate's own edges (nearest first),
//   4. the actor of the node before it on the plate, and failing all that the scene's first subject.
// Several nodes may share an actor: four stages of a cycle are one cylinder.
// Pure: no DOM, no clock, no randomness.

const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const list = (v) => (Array.isArray(v) ? v : []);
const wordsOf = (text) => new Set(String(text ?? '').toLowerCase().split(/[^\p{L}\p{N}]+/u).filter((w) => w.length >= 4).map((w) => (w.length > 5 ? w.replace(/(es|s|ы|и|а|я|ов|ей)$/u, '') : w)));

/** The graph nodes and bench parts of a lesson's instruments, as { key: "inst/node", inst, id, name }. */
export function plateNodes(lesson) {
  return list(lesson?.instruments).filter(isObj).flatMap((inst) => [...list(inst.nodes), ...list(inst.parts)]
    .filter((n) => isObj(n) && typeof n.id === 'string')
    .map((n) => ({ key: `${inst.id}/${n.id}`, inst, id: n.id, name: typeof n.label === 'string' ? n.label : typeof n.name === 'string' ? n.name : n.id })));
}

/**
 * @param {object} lesson mu-lesson/1 @param {object} scene mu-scene/1
 * @param {{ propOf?: (text: string) => ({ prop: string, variant: string | null } | null) }} [opts] how a name is read as a prop
 * @returns {object} the scene with `links` covering every plate node (the same object when nothing was missing)
 */
export function completeLinks(lesson, scene, opts = {}) {
  if (!isObj(scene) || !Array.isArray(scene.actors)) return scene;
  const actors = scene.actors.filter((a) => isObj(a) && typeof a.id === 'string');
  if (actors.length === 0) return scene;
  const nodes = plateNodes(lesson);
  const ids = new Set(actors.map((a) => a.id));
  const kept = list(scene.links).filter((l) => isObj(l) && ids.has(l.actor) && typeof l.node === 'string');
  const tied = new Map(kept.map((l) => [l.node, l.actor]));
  const missing = nodes.filter((n) => !tied.has(n.key));
  if (missing.length === 0) return scene;
  const actorWords = actors.map((a) => ({ id: a.id, words: new Set([...wordsOf(a.name), ...wordsOf(a.id)]) }));
  const byName = (node) => {
    const hit = opts.propOf?.(node.name);
    if (hit) {
      const same = actors.filter((a) => a.prop === hit.prop);
      const exact = same.find((a) => hit.variant && a.p?.variant === hit.variant) ?? (hit.variant ? null : same[0]);
      if (exact) return exact.id;
    }
    const mine = wordsOf(node.name);
    let best = null;
    for (const a of actorWords) { let n = 0; for (const w of mine) if (a.words.has(w)) n += 1; if (n > 0 && (best === null || n > best.n)) best = { id: a.id, n }; }
    return best?.id ?? null;
  };
  for (const node of missing) { const actor = byName(node); if (actor) tied.set(node.key, actor); }
  // what is still loose follows its neighbours on the plate, nearest first
  for (const inst of new Set(nodes.map((n) => n.inst))) {
    const mine = nodes.filter((n) => n.inst === inst);
    const next = new Map(mine.map((n) => [n.id, []]));
    for (const e of list(inst.edges)) if (isObj(e) && next.has(e.from) && next.has(e.to)) { next.get(e.from).push(e.to); next.get(e.to).push(e.from); }
    for (let round = 0; round < mine.length; round += 1) {
      let moved = false;
      for (const n of mine) {
        if (tied.has(n.key)) continue;
        const near = next.get(n.id).map((id) => tied.get(`${inst.id}/${id}`)).find(Boolean);
        if (near) { tied.set(n.key, near); moved = true; }
      }
      if (!moved) break;
    }
  }
  const fallback = (actors.find((a) => a.role === 'subject') ?? actors[0]).id;
  let before = null;
  for (const n of nodes) {
    if (!tied.has(n.key)) tied.set(n.key, before ?? fallback);
    before = tied.get(n.key);
  }
  const keys = new Set(nodes.map((n) => n.key));
  return { ...scene, links: [...kept.filter((l) => !keys.has(l.node)), ...nodes.map((n) => ({ node: n.key, actor: tied.get(n.key) }))] };
}

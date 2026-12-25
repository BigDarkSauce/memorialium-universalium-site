// Which states a microstep enters (SCXML addDescendantStatesToEnter / addAncestorStatesToEnter).
// A history pseudo-state restores its memory, or enters its parent by default when it has none.
// Restored states are all added before their ancestors are, so a parallel state entered through
// history does not also default-enter its regions (the bug note 23 found in the first prototype).

/** @returns {string[]} the state and its ancestors, innermost first */
export function ancestors(M, id) {
  const out = [];
  for (let p = id; p !== null; p = M.states.get(p).parent) out.push(p);
  return out;
}

/** True when `a` lies strictly inside `b`. */
export const isDesc = (M, a, b) => a !== b && ancestors(M, a).includes(b);

const kidsOf = (M, id) => M.states.get(id).kids.filter((k) => M.states.get(k).type !== 'history');

function covered(M, set, active, kid) {
  if (set.has(kid) || active.has(kid)) return true;
  for (const s of set) if (isDesc(M, s, kid)) return true;
  return false;
}

function addDescendants(M, id, set, history, active) {
  const n = M.states.get(id);
  if (n.type === 'history') {
    const memory = history[n.parent];
    const restore = memory && memory.length ? memory : [n.def.target ? String(n.def.target).replace(/^#/, '') : null].filter(Boolean);
    if (!restore.length) {
      addDescendants(M, n.parent, set, history, active);
      return;
    }
    if (n.history === 'deep' && memory && memory.length) restore.forEach((s) => set.add(s));
    else restore.forEach((s) => addDescendants(M, s, set, history, active));
    restore.forEach((s) => addAncestors(M, s, n.parent, set, history, active));
    return;
  }
  set.add(id);
  if (n.type === 'compound') addDescendants(M, n.def.initial, set, history, active);
  if (n.type === 'parallel') {
    for (const k of kidsOf(M, id)) if (!covered(M, set, active, k)) addDescendants(M, k, set, history, active);
  }
}

function addAncestors(M, id, stop, set, history, active) {
  for (const a of ancestors(M, id).slice(1)) {
    if (a === stop) {
      if (M.states.get(a).type === 'parallel') fillRegions(M, a, set, history, active);
      return;
    }
    set.add(a);
    if (M.states.get(a).type === 'parallel') fillRegions(M, a, set, history, active);
  }
}

function fillRegions(M, id, set, history, active) {
  for (const k of kidsOf(M, id)) if (!covered(M, set, active, k)) addDescendants(M, k, set, history, active);
}

/**
 * @param {object} M compiled chart
 * @param {{ target: string, domain: string|null }[]} moves
 * @param {object} history memory per state
 * @param {Set<string>} active states still active after the exits
 * @returns {string[]} states to enter, in entry order (document order, ancestors first)
 */
export function enterSet(M, moves, history, active) {
  const set = new Set();
  for (const m of moves) {
    addDescendants(M, m.target, set, history, active);
    addAncestors(M, m.target, m.domain, set, history, active);
  }
  return M.order.filter((id) => set.has(id) && !active.has(id));
}

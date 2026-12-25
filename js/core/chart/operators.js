// Single-edit mutation operators over a mu-chart/2 document. Each returns [{ op, at, chart }] with a
// fresh copy; the input is never changed. Merging two states also renames the merged state's flag in
// guards and props, so the mutant stays well-formed and is judged on behaviour, not on a broken name.

const isObj = (x) => x !== null && typeof x === 'object' && !Array.isArray(x);
const list = (x) => (x === undefined || x === null ? [] : Array.isArray(x) ? x : [x]);
const clone = (x) => structuredClone(x);

function eachState(def, id, parent, visit, parentId = null) {
  visit(id, def, parent, parentId);
  for (const [k, d] of Object.entries(isObj(def.states) ? def.states : {})) eachState(d, k, def, visit, id);
}

function findState(chart, id) {
  let found = null;
  eachState(chart.machine, chart.machine.id, null, (k, def, parent, parentId) => { if (k === id) found = { def, parent, parentId }; });
  return found;
}

/** Every transition of a document as { state, group, ev, n } (group: 'on' | 'always' | 'onDone'). */
function transitionRefs(chart) {
  const out = [];
  eachState(chart.machine, chart.machine.id, null, (id, def) => {
    for (const [ev, t] of Object.entries(isObj(def.on) ? def.on : {})) list(t).forEach((_, n) => out.push({ state: id, group: 'on', ev, n }));
    list(def.always).forEach((_, n) => out.push({ state: id, group: 'always', ev: 'always', n }));
    list(def.onDone).forEach((_, n) => out.push({ state: id, group: 'onDone', ev: 'onDone', n }));
  });
  return out;
}

const keyOfRef = (r) => `${r.state}.${r.ev}.${r.n}`;

function getT(def, r) {
  const holder = r.group === 'on' ? def.on : def;
  const field = r.group === 'on' ? r.ev : r.group;
  const value = holder[field];
  const arr = list(value).map((t) => (typeof t === 'string' ? { target: t } : t));
  return { holder, field, arr };
}

function edit(chart, r, fn) {
  const c = clone(chart);
  const { def } = findState(c, r.state);
  const { holder, field, arr } = getT(def, r);
  const next = fn(arr, r.n);
  if (next === null) return null;
  if (!next.length) delete holder[field];
  else holder[field] = next.length === 1 ? next[0] : next;
  return c;
}

const kidsOf = (def) => Object.entries(isObj(def.states) ? def.states : {}).filter(([, d]) => d.type !== 'history').map(([k]) => k);

function dropTransition(chart) {
  return transitionRefs(chart).map((r) => ({ op: 'drop-transition', at: keyOfRef(r), chart: edit(chart, r, (arr, n) => arr.filter((_, i) => i !== n)) }));
}

function negateGuard(chart) {
  return transitionRefs(chart).flatMap((r) => {
    const t = getT(findState(chart, r.state).def, r).arr[r.n];
    if (t.guard === undefined) return [];
    const src = typeof t.guard === 'string' ? t.guard : t.guard.params?.expr ?? `in_${t.guard.params?.state}`;
    return [{ op: 'negate-guard', at: keyOfRef(r), chart: edit(chart, r, (arr, n) => arr.map((x, i) => (i === n ? { ...x, guard: `!(${src})` } : x))) }];
  });
}

function swapTarget(chart) {
  return transitionRefs(chart).flatMap((r) => {
    const t = getT(findState(chart, r.state).def, r).arr[r.n];
    if (typeof t.target !== 'string') return [];
    const target = t.target.replace(/^#/, '');
    const parent = findState(chart, target)?.parent;
    const sibs = parent ? kidsOf(parent) : [];
    if (sibs.length < 2 || !sibs.includes(target)) return [];
    const other = sibs[(sibs.indexOf(target) + 1) % sibs.length];
    return [{ op: 'swap-target', at: keyOfRef(r), chart: edit(chart, r, (arr, n) => arr.map((x, i) => (i === n ? { ...x, target: other } : x))) }];
  });
}

function dropAction(chart) {
  const out = [];
  eachState(chart.machine, chart.machine.id, null, (id, def) => {
    for (const field of ['entry', 'exit']) {
      list(def[field]).forEach((_, n) => {
        const c = clone(chart);
        const d = findState(c, id).def;
        d[field] = list(d[field]).filter((__, i) => i !== n);
        out.push({ op: 'drop-action', at: `${field} of ${id}.${n}`, chart: c });
      });
    }
  });
  for (const r of transitionRefs(chart)) {
    const t = getT(findState(chart, r.state).def, r).arr[r.n];
    list(t.actions).forEach((_, a) => out.push({ op: 'drop-action', at: `${keyOfRef(r)} action ${a}`,
      chart: edit(chart, r, (arr, n) => arr.map((x, i) => (i === n ? { ...x, actions: list(x.actions).filter((__, j) => j !== a) } : x))) }));
  }
  return out;
}

function changeInitial(chart) {
  const out = [];
  eachState(chart.machine, chart.machine.id, null, (id, def) => {
    if (def.type === 'parallel' || typeof def.initial !== 'string') return;
    const kids = kidsOf(def);
    if (kids.length < 2) return;
    const c = clone(chart);
    findState(c, id).def.initial = kids[(kids.indexOf(def.initial) + 1) % kids.length];
    out.push({ op: 'change-initial', at: id, chart: c });
  });
  return out;
}

/** Point every transition that targets `from` at `to`, in place (on a copy the caller owns). */
function retarget(chart, from, to) {
  for (const r of transitionRefs(chart)) {
    const { def } = findState(chart, r.state);
    const { holder, field, arr } = getT(def, r);
    if (arr[r.n].target?.replace(/^#/, '') === from) {
      const next = arr.map((x, i) => (i === r.n ? { ...x, target: to } : x));
      holder[field] = next.length === 1 ? next[0] : next;
    }
  }
}

function removeHistory(chart) {
  const out = [];
  eachState(chart.machine, chart.machine.id, null, (id, def) => {
    if (def.type !== 'history') return;
    const c = clone(chart);
    const { parent, parentId } = findState(c, id);
    delete parent.states[id];
    retarget(c, id, parentId);
    out.push({ op: 'remove-history', at: id, chart: c });
  });
  return out;
}

const rename = (src, a, b) => String(src).replace(new RegExp(`\\bin_${b}\\b`, 'g'), `in_${a}`);

function renameFlags(chart, a, b) {
  for (const r of transitionRefs(chart)) {
    const { holder, field, arr } = getT(findState(chart, r.state).def, r);
    const t = arr[r.n];
    if (typeof t.guard === 'string') {
      const next = arr.map((x, i) => (i === r.n ? { ...x, guard: rename(t.guard, a, b) } : x));
      holder[field] = next.length === 1 ? next[0] : next;
    }
  }
  for (const p of list(chart.props)) for (const k of ['expr', 'from', 'to', 'via', 'start', 'end']) if (typeof p[k] === 'string') p[k] = rename(p[k], a, b);
}

function mergeStates(chart) {
  const out = [];
  eachState(chart.machine, chart.machine.id, null, (id, def) => {
    if (def.type === 'parallel') return;
    const kids = kidsOf(def).filter((k) => !isObj(def.states[k].states) && !def.states[k].type);
    const all = kidsOf(def);
    for (let i = 0; i + 1 < all.length; i++) {
      const [a, b] = [all[i], all[i + 1]];
      if (!kids.includes(a) || !kids.includes(b)) continue;
      const c = clone(chart);
      const parent = findState(c, id).def;
      const moved = parent.states[b].on ?? {};
      parent.states[a].on = { ...(parent.states[a].on ?? {}) };
      for (const [ev, t] of Object.entries(moved)) parent.states[a].on[ev] = [...list(parent.states[a].on[ev]), ...list(t)];
      delete parent.states[b];
      if (parent.initial === b) parent.initial = a;
      retarget(c, b, a);
      renameFlags(c, a, b);
      out.push({ op: 'merge-states', at: `${a}+${b}`, chart: c });
    }
  });
  return out;
}

/** Drop every transition on one event, and the event: the learner could no longer cause it. */
function removeEvent(chart) {
  return Object.keys(chart.events ?? {}).map((ev) => {
    const c = clone(chart);
    delete c.events[ev];
    eachState(c.machine, c.machine.id, null, (id, def) => { if (isObj(def.on)) delete def.on[ev]; });
    return { op: 'remove-event', at: ev, chart: c };
  });
}

/** The top-level conjuncts of a guard: `a && (b || c) && d` -> ['a', '(b || c)', 'd']. */
function conjuncts(src) {
  const out = []; let depth = 0; let from = 0;
  for (let i = 0; i < src.length; i++) {
    if (src[i] === '(') depth += 1; else if (src[i] === ')') depth -= 1;
    else if (depth === 0 && src.startsWith('&&', i)) { out.push(src.slice(from, i).trim()); from = i + 2; i += 1; }
  }
  out.push(src.slice(from).trim());
  return out;
}

/** Drop one conjunct of a guard: the guard lets the move happen in more configurations than it should. */
function weakenGuard(chart) {
  return transitionRefs(chart).flatMap((r) => {
    const t = getT(findState(chart, r.state).def, r).arr[r.n];
    if (typeof t.guard !== 'string') return [];
    const parts = conjuncts(t.guard);
    if (parts.length < 2) return [];
    return parts.map((_, k) => ({ op: 'weaken-guard', at: `${keyOfRef(r)} part ${k}`,
      chart: edit(chart, r, (arr, n) => arr.map((x, i) => (i === n ? { ...x, guard: parts.filter((__, j) => j !== k).join(' && ') } : x))) }));
  });
}

/** Remove one region of a parallel state with two or more: flags of its states read false, moves into it go. */
function dropRegion(chart) {
  const out = [];
  eachState(chart.machine, chart.machine.id, null, (id, def) => {
    if (def.type !== 'parallel') return;
    const regions = kidsOf(def);
    if (regions.length < 2) return;
    for (const region of regions) {
      const c = clone(chart);
      const gone = [];
      eachState(findState(c, region).def, region, null, (k) => gone.push(k));
      delete findState(c, id).def.states[region];
      const flags = new RegExp(`\\bin_(${gone.join('|')})\\b`, 'g');
      for (const r of transitionRefs(c)) {
        const { holder, field, arr } = getT(findState(c, r.state).def, r);
        const next = arr.filter((x) => !gone.includes(String(x.target ?? '').replace(/^#/, '')))
          .map((x) => (typeof x.guard === 'string' ? { ...x, guard: x.guard.replace(flags, 'false') } : x));
        if (!next.length) delete holder[field]; else holder[field] = next.length === 1 ? next[0] : next;
      }
      for (const p of list(c.props)) for (const k of ['expr', 'from', 'to', 'via', 'start', 'end']) if (typeof p[k] === 'string') p[k] = p[k].replace(flags, 'false');
      out.push({ op: 'drop-region', at: region, chart: c });
    }
  });
  return out;
}

export const OPERATORS = Object.freeze(['drop-transition', 'swap-target', 'negate-guard', 'drop-action', 'change-initial', 'remove-history', 'merge-states', 'remove-event', 'weaken-guard', 'drop-region']);

/** @returns {{ op: string, at: string, chart: object }[]} every single-edit mutant, in a fixed order */
export function mutants(chart) {
  return [dropTransition, swapTarget, negateGuard, dropAction, changeInitial, removeHistory, mergeStates, removeEvent, weakenGuard, dropRegion]
    .flatMap((f) => f(chart)).filter((m) => m.chart !== null);
}

/**
 * Pattern B6, procedure with decision points and faults: the model mu-proc/1, its simulator and its checker. Pure.
 *
 *   {
 *     format: 'mu-proc/1',
 *     items:      [{ id, label, claim, covers? }]           what is worn; covers: 'hands' for gloves
 *     surfaces:   [{ id, label, claim }]                    surfaces the document says are contaminated
 *     conditions: [{ id, label, claim, default }]           yes/no facts a decision tests
 *     procedures: [{ id, label, start, wearing, place, claim }]
 *     steps: [{ id, procedure, kind: 'do'|'decide'|'clean'|'end', label, claim,
 *               next?,                                       do, clean
 *               test?: { condition } | { hands: 'dirty' }, yes?, no?,   decide
 *               wears?, removes?, requires?: [items], touches?: [surfaces], moves?: place, at?: place,   do
 *               cleanLast?: true }]                          end: the last action before it must be hand hygiene
 *     faults: [{ id, label, claim, step, change: { skip: true } | { touch: surface }, conditions?, consequence: { kind, at } }]
 *   }
 *
 * The simulator runs a procedure for given conditions and one injected fault and reports what it computes: the
 * steps taken, the state after each, and the issues (hands-dirty, wrong-place, unmet, end-unclean). Every
 * answer of the lesson is one of these runs. A fault's stated consequence must be the first issue its run
 * produces; the checker refuses it otherwise, and refuses a branch that no run takes or a loop with no exit.
 */
export const FORMAT = 'mu-proc/1';
export const STEP_KINDS = Object.freeze(['do', 'decide', 'clean', 'end']);
export const ISSUE_KINDS = Object.freeze(['hands-dirty', 'wrong-place', 'unmet', 'end-unclean', 'loop']);
const MAX_STEPS = 200;
const MAX_CONDITIONS = 6;

const ID = /^[A-Za-z0-9_.-]+$/;
const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const list = (v) => (Array.isArray(v) ? v : []);
const fault = (code, id, message) => ({ code, id, message });

const byId = (items) => new Map(list(items).filter(isObj).map((x) => [x.id, x]));

/** The outgoing edges of a step: next, or yes and no. */
export function edgesOf(step) {
  if (!isObj(step)) return [];
  if (step.kind === 'decide') return [{ to: step.yes, branch: 'yes' }, { to: step.no, branch: 'no' }];
  return step.next === undefined ? [] : [{ to: step.next, branch: null }];
}

/** The steps of one procedure and the edges between them, with the decision word on a decision's edges. */
export function graphOf(model, procedure) {
  const steps = list(model?.steps).filter((s) => s?.procedure === procedure);
  const edges = steps.flatMap((s) => edgesOf(s).map((e) => ({ from: s.id, to: e.to, branch: e.branch })));
  return { steps, edges };
}

const defaultsOf = (model) => Object.fromEntries(list(model.conditions).map((c) => [c.id, c.default === true]));

/**
 * Run one procedure. @param {object} model
 * @param {{ procedure: string, conditions?: object, fault?: string }} opts
 * @returns {{ path: string[], trace: { step, hands, place, worn }[], issues: { kind, at }[], conditions: object }}
 */
export function simulate(model, { procedure, conditions, fault: faultId } = {}) {
  const proc = list(model.procedures).find((p) => p.id === procedure);
  if (!proc) throw new RangeError(`no procedure "${procedure}"`);
  const steps = byId(model.steps); const items = byId(model.items);
  const f = faultId === undefined ? null : list(model.faults).find((x) => x.id === faultId);
  if (faultId !== undefined && !f) throw new RangeError(`no fault "${faultId}"`);
  const cond = { ...defaultsOf(model), ...(f?.conditions ?? {}), ...(conditions ?? {}) };
  const worn = new Set(list(proc.wearing));
  const onHands = (id) => items.get(id)?.covers === 'hands';
  let hands = [...worn].some(onHands) ? 'gloved' : 'clean';
  let place = proc.place; let last = null;
  const path = []; const trace = []; const issues = [];
  const issue = (kind, at) => { if (!issues.some((i) => i.kind === kind && i.at === at)) issues.push({ kind, at }); };
  const touch = (at) => { if (hands === 'clean') { hands = 'dirty'; issue('hands-dirty', at); } };
  let cur = proc.start;
  for (let n = 0; ; n += 1) {
    if (n >= MAX_STEPS) { issue('loop', cur); break; }
    const s = steps.get(cur);
    if (!s) break;
    const skip = f?.step === cur && f.change?.skip === true && (s.kind === 'do' || s.kind === 'clean');
    if (skip) { cur = s.next; continue; }
    path.push(cur);
    if (s.kind === 'do') {
      if (list(s.requires).some((id) => !worn.has(id))) issue('unmet', cur);
      if (s.at !== undefined && s.at !== place) issue('wrong-place', cur);
      if (s.moves !== undefined) place = s.moves;
      // What the step itself handles is handled first, with the hands as they are (a gloved hand may grasp a
      // glove's outside); a slip's touch comes after, with the hands the step leaves bare.
      if (list(s.touches).length) touch(cur);
      if (s.wears !== undefined) { worn.add(s.wears); if (onHands(s.wears)) hands = 'gloved'; }
      if (s.removes !== undefined) { worn.delete(s.removes); if (onHands(s.removes) && ![...worn].some(onHands)) hands = 'clean'; }
      if (f?.step === cur && typeof f.change?.touch === 'string') touch(cur);
      last = 'do';
    } else if (s.kind === 'clean') {
      if (hands !== 'gloved') hands = 'clean';
      last = 'clean';
    }
    trace.push({ step: cur, hands, place, worn: [...worn] });
    if (s.kind === 'end') { if (s.cleanLast && last !== 'clean') issue('end-unclean', cur); break; }
    if (s.kind === 'decide') {
      const t = s.test ?? {};
      const yes = typeof t.condition === 'string' ? cond[t.condition] === true : hands === t.hands;
      cur = yes ? s.yes : s.no;
    } else cur = s.next;
  }
  return { path, trace, issues, conditions: cond };
}

const claimOk = (claims, id) => typeof id === 'string' && claims.get(id)?.type === 'claim';

function idFaults(model) {
  const out = [];
  for (const key of ['items', 'surfaces', 'conditions', 'procedures', 'steps', 'faults']) {
    const seen = new Set();
    for (const x of list(model[key])) {
      if (!isObj(x) || typeof x.id !== 'string' || !ID.test(x.id)) { out.push(fault('proc-id', String(x?.id), `${key}: "${String(x?.id)}" is not a plain id`)); continue; }
      if (seen.has(x.id)) out.push(fault('proc-id', x.id, `${key}: "${x.id}" is used twice`));
      seen.add(x.id);
    }
  }
  return out;
}

function sourceFaults(model, claims) {
  const out = [];
  for (const key of ['items', 'surfaces', 'conditions', 'procedures', 'steps', 'faults']) {
    for (const x of list(model[key])) if (!claimOk(claims, x.claim)) out.push(fault('proc-unsourced', x.id, `"${x.id}" cites no claim of this lesson`));
  }
  return out;
}

function stepRefFaults(s, procs, steps, items, surfaces, conds) {
  const out = [];
  const bad = (what) => out.push(fault('proc-dangling', s.id, `step "${s.id}" ${what}`));
  if (!procs.has(s.procedure)) bad(`belongs to no procedure ("${s.procedure}")`);
  if (!STEP_KINDS.includes(s.kind)) { out.push(fault('proc-kind', s.id, `step "${s.id}" has an unknown kind`)); return out; }
  if (s.kind === 'decide' && !(typeof s.test?.condition === 'string' ? conds.has(s.test.condition) : s.test?.hands === 'dirty')) bad('tests neither a known condition nor dirty hands');
  for (const e of edgesOf(s)) if (steps.get(e.to)?.procedure !== s.procedure) bad(`leads to "${String(e.to)}", which is not a step of its procedure`);
  if ((s.kind === 'do' || s.kind === 'clean') && s.next === undefined) bad('leads nowhere');
  for (const id of [s.wears, s.removes, ...list(s.requires)].filter((v) => v !== undefined)) if (!items.has(id)) bad(`names the item "${id}", which is not in the model`);
  for (const id of list(s.touches)) if (!surfaces.has(id)) bad(`touches "${id}", which is not a surface of the model`);
  return out;
}

function refFaults(model) {
  const out = [];
  const procs = byId(model.procedures); const steps = byId(model.steps); const items = byId(model.items);
  const surfaces = byId(model.surfaces); const conds = byId(model.conditions);
  for (const p of procs.values()) if (steps.get(p.start)?.procedure !== p.id) out.push(fault('proc-dangling', p.id, `procedure "${p.id}" starts at "${p.start}", which is not one of its steps`));
  for (const s of steps.values()) out.push(...stepRefFaults(s, procs, steps, items, surfaces, conds));
  for (const f of list(model.faults)) {
    const touchBad = f.change?.touch !== undefined && !surfaces.has(f.change.touch);
    if (!steps.has(f.step) || !steps.has(f.consequence?.at) || touchBad || !(f.change?.skip === true || typeof f.change?.touch === 'string')) {
      out.push(fault('proc-dangling', f.id, `fault "${f.id}" names a step, a surface or a change that the model does not have`));
    }
    if (!ISSUE_KINDS.includes(f.consequence?.kind)) out.push(fault('proc-fault-consequence', f.id, `fault "${f.id}" states an unknown kind of consequence`));
  }
  return out;
}

/** Steps unreachable from their start, and steps from which no end can be reached (a loop with no way out). */
function shapeFaults(model) {
  const out = [];
  for (const p of list(model.procedures)) {
    const { steps, edges } = graphOf(model, p.id);
    const seen = new Set([p.start]); const queue = [p.start];
    while (queue.length) { const id = queue.shift(); for (const e of edges.filter((x) => x.from === id)) if (!seen.has(e.to)) { seen.add(e.to); queue.push(e.to); } }
    for (const s of steps) if (!seen.has(s.id)) out.push(fault('proc-unreached', s.id, `step "${s.id}" cannot be reached from the start of "${p.id}"`));
    const ends = new Set(steps.filter((s) => s.kind === 'end').map((s) => s.id));
    let grew = true;
    while (grew) { grew = false; for (const e of edges) if (ends.has(e.to) && !ends.has(e.from)) { ends.add(e.from); grew = true; } }
    for (const s of steps) if (!ends.has(s.id)) out.push(fault('proc-cycle', s.id, `from "${s.id}" no end can be reached: a loop with no way out`));
  }
  return out;
}

function combinations(model) {
  const ids = list(model.conditions).map((c) => c.id).slice(0, MAX_CONDITIONS);
  return Array.from({ length: 2 ** ids.length }, (_, k) => Object.fromEntries(ids.map((id, i) => [id, Boolean((k >> i) & 1)])));
}

/** Runs: every procedure under every condition with no fault, and every fault as stated. */
function runFaults(model) {
  const out = [];
  const taken = new Set();
  const note = (run) => { for (let i = 0; i < run.path.length - 1; i += 1) taken.add(`${run.path[i]}>${run.path[i + 1]}`); };
  for (const p of list(model.procedures)) {
    for (const conditions of combinations(model)) {
      const run = simulate(model, { procedure: p.id, conditions });
      note(run);
      if (run.issues.length) out.push(fault('proc-unsound', run.issues[0].at, `"${p.id}" done as written, with ${JSON.stringify(conditions)}, already ends in "${run.issues[0].kind}" at "${run.issues[0].at}"`));
    }
  }
  const steps = byId(model.steps);
  for (const f of list(model.faults)) {
    const run = simulate(model, { procedure: steps.get(f.step).procedure, fault: f.id });
    note(run);
    const first = run.issues[0];
    if (!first || first.kind !== f.consequence.kind || first.at !== f.consequence.at) {
      out.push(fault('proc-fault-consequence', f.id, `fault "${f.id}" states ${f.consequence.kind} at "${f.consequence.at}", but the run gives ${first ? `${first.kind} at "${first.at}"` : 'no issue'}`));
    }
  }
  for (const s of list(model.steps).filter((x) => x.kind === 'decide')) {
    for (const b of ['yes', 'no']) if (!taken.has(`${s.id}>${s[b]}`)) out.push(fault('proc-branch-unreached', s.id, `no run takes the "${b}" branch of "${s.id}"`));
  }
  return out;
}

/**
 * @param {unknown} model a mu-proc/1 model @param {{ claims: Map<string, object> }} ctx the lesson's knowledge nodes
 * @returns {{ code: string, id: string, message: string }[]} empty when the model is sound
 */
export function checkProc(model, { claims = new Map() } = {}) {
  if (!isObj(model) || model.format !== FORMAT || !Array.isArray(model.steps) || !Array.isArray(model.procedures)) return [fault('proc-format', '', `not a ${FORMAT} model`)];
  const ids = idFaults(model);
  if (ids.length) return ids;
  const out = [...sourceFaults(model, claims), ...refFaults(model)];
  if (out.some((f) => f.code === 'proc-dangling' || f.code === 'proc-kind')) return out;
  const shape = shapeFaults(model);
  out.push(...shape);
  if (shape.length) return out;
  return [...out, ...runFaults(model)];
}

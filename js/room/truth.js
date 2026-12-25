/**
 * Truth checks of the lesson room. Pure. A card may not say what the model contradicts: a lesson node can
 * carry an `expect` list, and the room reads it against the numbers the pattern reports for that node.
 *
 * An expectation is one of
 *   { readout|bar|observable|id: 'inside', op: '>', value: 5 }       a number against a constant
 *   { left: 'inside', op: '<', right: 'stroma' }                     a number against another
 * with op one of > >= < <= == !=, and optionally `after: seconds` of model time before it must hold.
 */

const OPS = Object.freeze({
  '>': (a, b) => a > b, '>=': (a, b) => a >= b, '<': (a, b) => a < b, '<=': (a, b) => a <= b,
  '==': (a, b) => Math.abs(a - b) < 1e-9, '!=': (a, b) => Math.abs(a - b) >= 1e-9,
});
const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const list = (v) => (Array.isArray(v) ? v : []);

/**
 * The numbers on show, under plain names: a readout by its id, a bar by `bar.<id>` and by its id where no
 * readout has it, the last point of the trace as `trace.last`, the model time as `t`.
 * @param {{ readouts?: object[], figure?: object }} frame the pattern's frame
 * @param {object|null} run
 * @returns {Record<string, number>}
 */
export function valuesOf(frame, run) {
  const out = {};
  for (const r of list(frame?.readouts)) if (typeof r?.id === 'string') out[r.id] = r.value;
  for (const b of list(frame?.figure?.bars)) {
    if (typeof b?.id !== 'string') continue;
    out[`bar.${b.id}`] = b.value;
    if (!Object.hasOwn(out, b.id)) out[b.id] = b.value;
  }
  const points = list(frame?.figure?.trace?.points);
  if (points.length) out['trace.last'] = points[points.length - 1].v;
  const t = run?.kernelState?.t ?? run?.t;
  if (Number.isFinite(t)) out.t = t;
  return out;
}

function sideOf(e, which, values) {
  const name = which === 'left' ? (e.left ?? e.readout ?? e.bar ?? e.observable ?? e.id) : e.right;
  if (which === 'right' && name === undefined) return { name: String(e.value), value: e.value, constant: true };
  if (typeof name !== 'string') return { name: String(name), value: undefined };
  const key = which === 'left' && e.bar !== undefined && e.left === undefined && e.readout === undefined ? `bar.${name}` : name;
  return { name, value: Object.hasOwn(values, key) ? values[key] : undefined };
}

/**
 * @param {unknown} expect a node's expect list
 * @param {Record<string, number>} values from valuesOf
 * @returns {string[]} one sentence per expectation that does not hold or cannot be read
 */
export function checkExpect(expect, values) {
  const fails = [];
  for (const e of list(expect)) {
    if (!isObj(e)) { fails.push(`an expectation cannot be read: ${JSON.stringify(e)}`); continue; }
    if (!Object.hasOwn(OPS, e.op)) { fails.push(`unknown comparison "${String(e.op)}" in ${JSON.stringify(e)}`); continue; }
    if (Number.isFinite(e.after) && !((values.t ?? 0) >= e.after - 1e-9)) continue;
    const left = sideOf(e, 'left', values);
    const right = sideOf(e, 'right', values);
    if (!Number.isFinite(left.value)) { fails.push(`no value for "${left.name}" to check ${JSON.stringify(e)}`); continue; }
    if (!Number.isFinite(right.value)) { fails.push(`no value for "${right.name}" to check ${JSON.stringify(e)}`); continue; }
    if (!OPS[e.op](left.value, right.value)) {
      fails.push(`${left.name} is ${left.value}, expected ${e.op} ${right.constant ? right.value : `${right.name} (${right.value})`}`);
    }
  }
  return fails;
}

/**
 * Expectations written as expressions over the run (`{ expr, wait?, after?, committed? }`, the form the
 * lesson checker reads: js/core/lesson2/expect.js), judged on the very run the room shows. With `after`
 * the run is carried on, on a copy, and the change over that window is offered as d.<observable>.
 * @param {{ compile: Function, runOn: Function, envOfRun: Function }} api the core's own tools, so the room and the checker cannot disagree
 * @param {object} cfg the core's run configuration for the lesson
 * @param {{ id: string }[]} observables
 * @param {object} run the room's run for the node
 * @param {unknown} expect the node's expect list
 * @param {boolean} committed whether the node's act is committed: only expectations for that moment are judged
 * @returns {string[]}
 */
export function checkModelExpect(api, cfg, observables, run, expect, committed) {
  const fails = [];
  for (const e of list(expect)) {
    if (!isObj(e) || typeof e.expr !== 'string') continue;
    if ((e.committed === true) !== Boolean(committed)) continue;
    try {
      // The core's own judge, where it is handed in: the room and the lesson checker then cannot disagree.
      if (typeof api.holds === 'function') {
        if (api.holds(cfg, { mech: { observables } }, run, e) !== true) fails.push(`the card rests on "${e.expr}"${e.after ? ` over ${e.after} s` : ''}, and the model on screen says otherwise`);
        continue;
      }
      const start = e.wait > 0 ? api.runOn(cfg, run, e.wait) : run;
      const before = api.envOfRun(cfg, start);
      const later = e.after > 0 ? api.envOfRun(cfg, api.runOn(cfg, start, e.after)) : before;
      const env = { ...later };
      for (const o of list(observables)) env[`d.${o.id}`] = later[o.id] - before[o.id];
      // The core's expression object has a method named after what it does; it runs no code, only its own small grammar.
      const expression = api.compile(e.expr);
      if (expression.eval.call(expression, env) !== true) fails.push(`the card rests on "${e.expr}"${e.after ? ` over ${e.after} s` : ''}, and the model on screen says otherwise`);
    } catch (err) {
      fails.push(`"${e.expr}" could not be judged on the run on screen: ${String(err?.message ?? err).slice(0, 120)}`);
    }
  }
  return fails;
}

/** Expectations of the plain form (see the head of this file), apart from the expression form. */
export const plainExpects = (expect) => list(expect).filter((e) => !(isObj(e) && typeof e.expr === 'string'));
export const modelExpects = (expect) => list(expect).filter((e) => isObj(e) && typeof e.expr === 'string');

/** Counts cannot be negative and every number on show is a number. @returns {string[]} */
export function insane(values) {
  return Object.entries(values).filter(([, v]) => typeof v !== 'number' || Number.isNaN(v) || v < 0).map(([k, v]) => `${k} reads ${String(v)}`);
}

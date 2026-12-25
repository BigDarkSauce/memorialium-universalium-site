import { phraseFaults } from '../_shared/link-phrase.js';
/**
 * Pattern A2, the model mu-loop/1: a closed loop of signed links, and (when the document states its rules) the
 * run a negative loop holds. Pure and deterministic.
 *
 *   model = { format: 'mu-loop/1', vars, links, loops, run? }
 *     var   { id, label: { en, ru }, at: [col, row] }            where it stands on the loop diagram (a 3 by 3 grid)
 *     link  { id, from, to, sign: 1 | -1, claim, also?: [claimId] }   every link rests on a quoted or inferred claim
 *     loop  { id, links: [linkId], kind: 'positive'|'negative', claim }  the links in order, each ending where the next starts
 *     run   { law: 'aimd', start, threshold, capacity, rounds, claims: { start, threshold, capacity, double, add, halve, loss } }
 *       Each round: past the capacity a packet is lost and the window halves; below the threshold it doubles;
 *       otherwise it grows by one. Halving and doubling keep the numbers exact (a half of an odd number stays a half).
 *
 *   loopSign(model, loopId) -> 1 | -1        the product of the loop's link signs
 *   loopFate(model, loopId) -> 'run' | 'hold'  a positive loop runs away, a negative one holds a level
 *   runSeries(run)          -> [window at round 0, 1, ...]
 *   propagate(model, { set, cut })          -> { [varId]: 'up'|'down'|'mixed'|'none' }   every simple path from `set`
 *   checkLoop(model, { claims }) -> faults
 */
export const FORMAT = 'mu-loop/1';
export const KINDS = Object.freeze({ positive: 1, negative: -1 });
export const RUN_PARAMS = Object.freeze(['start', 'threshold', 'capacity', 'double', 'add', 'halve', 'loss']);

const list = (v) => (Array.isArray(v) ? v : []);
const fault = (code, id, message) => ({ code, id, message });
const isNum = (v) => typeof v === 'number' && Number.isFinite(v);

export function loopSign(model, loopId) {
  const loop = list(model.loops).find((l) => l.id === loopId);
  if (!loop) throw new RangeError(`loopSign: no loop "${String(loopId)}"`);
  const links = new Map(list(model.links).map((l) => [l.id, l]));
  return list(loop.links).reduce((s, id) => s * (links.get(id)?.sign ?? NaN), 1);
}

export const loopFate = (model, loopId) => (loopSign(model, loopId) === 1 ? 'run' : 'hold');

/** The window at each round, from round 0 to `rounds`. */
export function runSeries(run) {
  if (!run || run.law !== 'aimd') throw new RangeError('runSeries: the only law is "aimd"');
  for (const k of ['start', 'threshold', 'capacity', 'rounds']) if (!isNum(run[k]) || run[k] <= 0) throw new RangeError(`runSeries: "${k}" must be a number above zero`);
  if (run.rounds > 400) throw new RangeError('runSeries: at most 400 rounds');
  const out = [run.start];
  let w = run.start; let slow = true;
  for (let r = 1; r <= run.rounds; r += 1) {
    if (w > run.capacity) { w /= 2; slow = false; } else if (slow && w < run.threshold) w *= 2; else { slow = false; w += 1; }
    out.push(w);
  }
  return out;
}

/** The rounds at which a loss halved the window. */
export const lossesOf = (series) => series.flatMap((v, i) => (i > 0 && v < series[i - 1] ? [i] : []));

const signOf = (dir) => (dir === 'up' ? 1 : dir === 'down' ? -1 : 0);

export function propagate(model, { set, cut = [] } = {}) {
  const vars = list(model?.vars).map((v) => v.id);
  if (!vars.includes(set?.var)) throw new RangeError(`propagate: no variable "${String(set?.var)}"`);
  const start = signOf(set.dir);
  if (start === 0) throw new RangeError('propagate: a set variable goes "up" or "down"');
  const off = new Set(list(cut));
  const out = new Map();
  for (const l of list(model.links)) if (!off.has(l.id)) { if (!out.has(l.from)) out.set(l.from, []); out.get(l.from).push(l); }
  const seen = new Map(vars.map((id) => [id, new Set()]));
  const go = (at, visited, sign) => {
    for (const l of out.get(at) ?? []) {
      if (visited.has(l.to)) continue;
      const s = sign * l.sign;
      seen.get(l.to)?.add(s);
      go(l.to, new Set([...visited, l.to]), s);
    }
  };
  go(set.var, new Set([set.var]), start);
  const res = {};
  for (const id of vars) {
    const s = seen.get(id);
    res[id] = id === set.var ? set.dir : s.size === 0 ? 'none' : s.size === 2 ? 'mixed' : s.has(1) ? 'up' : 'down';
  }
  return res;
}

const restsOn = (claims, id) => {
  const c = claims.get(id);
  return c?.type === 'claim' && (c.provenance === 'INFERENCE' || typeof c.quote === 'string');
};

function varFaults(model) {
  const out = []; const ids = new Set(); const cells = new Set();
  for (const v of model.vars) {
    if (ids.has(v.id)) out.push(fault('loop-id', v.id, `two variables are called "${v.id}"`));
    ids.add(v.id);
    if (typeof v.label?.en !== 'string' || v.label.en.trim() === '') out.push(fault('loop-label', v.id, `variable "${v.id}" has no label`));
    const [c, r] = list(v.at);
    if (!(Number.isInteger(c) && Number.isInteger(r) && c >= 0 && c <= 2 && r >= 0 && r <= 2)) { out.push(fault('loop-at', v.id, `variable "${v.id}" stands at no cell of the 3 by 3 diagram`)); continue; }
    if (cells.has(`${c},${r}`)) out.push(fault('loop-at', v.id, `two variables stand at cell ${c},${r}`));
    cells.add(`${c},${r}`);
  }
  return out;
}

function linkFaults(model, claims, vars) {
  const out = []; const ids = new Set();
  for (const l of model.links) {
    if (ids.has(l.id)) out.push(fault('loop-id', l.id, `two links are called "${l.id}"`));
    ids.add(l.id);
    if (!vars.has(l.from) || !vars.has(l.to) || l.from === l.to) out.push(fault('loop-dangling', l.id, `link "${l.id}" must join two different variables of the model`));
    if (l.sign !== 1 && l.sign !== -1) out.push(fault('loop-sign', l.id, `link "${l.id}" has sign ${String(l.sign)}; a sign is +1 or -1`));
    out.push(...phraseFaults(l, 'loop-phrase'));
    if (!restsOn(claims, l.claim)) out.push(fault('loop-claim', l.id, `link "${l.id}" must rest on a quoted claim or one marked as an inference`));
  }
  return out;
}

function cycleFaults(model, claims) {
  const out = [];
  const links = new Map(model.links.map((l) => [l.id, l]));
  const used = new Set();
  for (const loop of list(model.loops)) {
    const ls = list(loop.links).map((id) => links.get(id));
    if (ls.length < 2 || ls.some((l) => !l)) { out.push(fault('loop-open', loop.id, `loop "${loop.id}" names fewer than two links, or a link the model does not have`)); continue; }
    const closes = ls.every((l, i) => l.to === ls[(i + 1) % ls.length].from) && new Set(ls.map((l) => l.from)).size === ls.length;
    if (!closes) { out.push(fault('loop-open', loop.id, `the links of loop "${loop.id}" do not close: each must end where the next begins, the last where the first begins`)); continue; }
    if (!Object.hasOwn(KINDS, loop.kind)) out.push(fault('loop-kind', loop.id, `loop "${loop.id}" says neither positive nor negative`));
    else if (loopSign(model, loop.id) !== KINDS[loop.kind]) out.push(fault('loop-kind', loop.id, `loop "${loop.id}" is said to be ${loop.kind}; the product of its signs is ${loopSign(model, loop.id) === 1 ? 'positive' : 'negative'}`));
    if (!restsOn(claims, loop.claim)) out.push(fault('loop-claim', loop.id, `loop "${loop.id}" must rest on a quoted claim or one marked as an inference`));
    for (const l of ls) used.add(l.id);
  }
  for (const l of model.links) if (!used.has(l.id)) out.push(fault('loop-orphan', l.id, `link "${l.id}" is on no loop`));
  return out;
}

function runFaults(model, claims) {
  const run = model.run;
  if (run === undefined) return [];
  const out = [];
  for (const k of RUN_PARAMS) if (!claims.get(run.claims?.[k])) out.push(fault('loop-run', k, `the run's "${k}" rests on no claim of the lesson`));
  let series;
  try { series = runSeries(run); } catch (e) {
    if (!(e instanceof RangeError)) throw e;
    return [...out, fault('loop-run', '', e.message)];
  }
  // A negative loop holds: the run must meet its bottleneck at least twice and stay in the band it then finds.
  const losses = lossesOf(series);
  if (losses.length < 2) return [...out, fault('loop-run-hold', '', `the run meets its bottleneck ${losses.length} time(s) in ${run.rounds} rounds; a held level needs at least two`)];
  const peak = series[losses[0] - 1];
  if (series.slice(losses[0]).some((v) => v < peak / 2 || v > peak)) out.push(fault('loop-run-hold', '', 'after its first loss the run leaves the band between half its peak and its peak'));
  if (!list(model.loops).some((l) => l.kind === 'negative')) out.push(fault('loop-run-hold', '', 'a run is the level a negative loop holds; the model has no negative loop'));
  return out;
}

/**
 * @param {object} model mu-loop/1 @param {{ claims: Map<string, object> }} ctx the lesson's claims by id
 * @returns {{ code: string, id: string, message: string }[]}
 */
export function checkLoop(model, { claims = new Map() } = {}) {
  if (model?.format !== FORMAT || !Array.isArray(model.vars) || !Array.isArray(model.links) || !Array.isArray(model.loops)) return [fault('loop-format', '', `not a ${FORMAT} model`)];
  const out = varFaults(model);
  const vars = new Set(model.vars.map((v) => v.id));
  out.push(...linkFaults(model, claims, vars));
  if (out.length) return out;
  out.push(...cycleFaults(model, claims), ...runFaults(model, claims));
  return out;
}

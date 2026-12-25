/**
 * Pattern A11, the model mu-cause/1: variables that rise or fall, and signed causal links between them, each
 * resting on a stated mechanism or on evidence. Pure and deterministic.
 *
 *   model = { format: 'mu-cause/1', vars, links, conditions?, effects? }
 *     var       { id, label: { en, ru } }
 *     link      { id, from, to, sign: 1 | -1, claim, how?: claimId, evidence?: [claimId], when?: conditionId, delay?: text, feedback?: true,
 *                 phrase?: { en, ru } }  what the link does, at most 4 words, written after its sign; never the opposite
 *                 of the sign (a + link that "lowers" is refused); absent, the room writes "raises" or "lowers"
 *     condition { id, label, default: boolean }
 *     effect    { id, set: { var, dir }, cut?: [linkId], var, dir, claim, exception?: claimId, cites?: [claimId] }
 *               what the document says follows; an exception is a quoted claim the effect cites (ties.js)
 *
 *   propagate(model, { set: { var, dir: 'up'|'down' }, cut?, conditions? }) -> { [varId]: 'up'|'down'|'mixed'|'none' }
 *     Every simple path from the set variable is followed; a variable reached only by paths of one sign moves
 *     that way, one reached by paths of both signs is 'mixed' (reported, never guessed), one not reached is 'none'.
 *   pathsBetween(model, from, to, opts) -> [[varId]]   every simple path, in link order
 *   checkCause(model, { claims }) -> faults
 */
import { tieFaults } from './ties.js';
import { phraseFaults } from '../_shared/link-phrase.js';

export const FORMAT = 'mu-cause/1';
export const DIRS = Object.freeze(['up', 'down', 'mixed', 'none']);

const list = (v) => (Array.isArray(v) ? v : []);
const fault = (code, id, message) => ({ code, id, message });
const signOf = (dir) => (dir === 'up' ? 1 : dir === 'down' ? -1 : 0);

function conditionsOf(model, given = {}) {
  const out = {};
  for (const c of list(model.conditions)) out[c.id] = Object.hasOwn(given, c.id) ? given[c.id] === true : c.default !== false;
  return out;
}

/** The links that carry an effect under these settings: not cut, and their condition on. */
function liveLinks(model, { cut = [], conditions } = {}) {
  const off = new Set(list(cut));
  const on = conditionsOf(model, conditions);
  return list(model.links).filter((l) => !off.has(l.id) && (l.when === undefined || on[l.when] === true));
}

function outOf(links) {
  const out = new Map();
  for (const l of links) { if (!out.has(l.from)) out.set(l.from, []); out.get(l.from).push(l); }
  return out;
}

/** Every simple path from `from`, as the list of links taken, in a fixed order (link order). */
function walks(model, from, opts) {
  const out = outOf(liveLinks(model, opts));
  const done = [];
  const go = (at, seen, taken) => {
    for (const l of out.get(at) ?? []) {
      if (seen.has(l.to)) continue;
      const next = [...taken, l];
      done.push(next);
      go(l.to, new Set([...seen, l.to]), next);
    }
  };
  go(from, new Set([from]), []);
  return done;
}

export function propagate(model, { set, cut = [], conditions } = {}) {
  const vars = list(model?.vars).map((v) => v.id);
  if (!vars.includes(set?.var)) throw new RangeError(`propagate: no variable "${String(set?.var)}"`);
  const start = signOf(set.dir);
  if (start === 0) throw new RangeError('propagate: a set variable goes "up" or "down"');
  const seen = new Map(vars.map((id) => [id, new Set()]));
  for (const walk of walks(model, set.var, { cut, conditions })) {
    const sign = walk.reduce((s, l) => s * l.sign, start);
    seen.get(walk.at(-1).to)?.add(sign);
  }
  const out = {};
  for (const id of vars) {
    const s = seen.get(id);
    out[id] = id === set.var ? set.dir : s.size === 0 ? 'none' : s.size === 2 ? 'mixed' : s.has(1) ? 'up' : 'down';
  }
  return out;
}

export function pathsBetween(model, from, to, opts = {}) {
  return walks(model, from, opts).filter((w) => w.at(-1).to === to).map((w) => [from, ...w.map((l) => l.to)]);
}

/**
 * Links on a loop that no link named as feedback breaks: with the feedback links set aside, a link whose end
 * leads back to its start.
 */
function cyclesOf(model) {
  const open = { ...model, links: list(model.links).filter((l) => l.feedback !== true) };
  // Every condition on: a loop that closes only under some condition is still a loop.
  const allOn = Object.fromEntries(list(model.conditions).map((c) => [c.id, true]));
  return open.links.filter((l) => l.from === l.to || walks(open, l.to, { conditions: allOn }).some((w) => w.at(-1).to === l.from));
}

function linkFaults(model, claims, vars) {
  const out = []; const ids = new Set();
  for (const l of list(model.links)) {
    if (ids.has(l.id)) out.push(fault('cause-id', l.id, `two links are called "${l.id}"`));
    ids.add(l.id);
    if (!vars.has(l.from) || !vars.has(l.to)) { out.push(fault('cause-dangling', l.id, `link "${l.id}" joins a variable the model does not have`)); continue; }
    if (l.sign !== 1 && l.sign !== -1) out.push(fault('cause-sign', l.id, `link "${l.id}" has sign ${String(l.sign)}; a sign is +1 or -1`));
    const c = claims.get(l.claim);
    if (!c || c.type !== 'claim' || !(c.provenance === 'INFERENCE' || typeof c.quote === 'string')) out.push(fault('cause-claim', l.id, `link "${l.id}" must rest on a quoted claim or one marked as an inference`));
    const how = l.how !== undefined && l.how !== null && claims.get(l.how)?.type === 'claim';
    const ev = list(l.evidence).filter((id) => claims.get(id)?.type === 'claim');
    if (!how && ev.length === 0) out.push(fault('cause-no-basis', l.id, `link "${l.id}" names neither a mechanism nor evidence: no cause without either`));
    out.push(...phraseFaults(l, 'cause-phrase'));
    if (l.when !== undefined && !list(model.conditions).some((c2) => c2.id === l.when)) out.push(fault('cause-dangling', l.id, `link "${l.id}" names a condition the model does not have`));
  }
  return out;
}

function effectFaults(model, claims) {
  const out = [];
  for (const e of list(model.effects)) {
    if (!claims.get(e.claim)) { out.push(fault('cause-claim', e.id, `effect "${e.id}" cites no claim of this lesson`)); continue; }
    let got;
    try { got = propagate(model, { set: e.set, cut: e.cut, conditions: e.conditions })[e.var]; } catch (err) {
      if (!(err instanceof RangeError)) throw err;
      out.push(fault('cause-dangling', e.id, `effect "${e.id}": ${err.message}`)); continue;
    }
    if (got === undefined) { out.push(fault('cause-dangling', e.id, `effect "${e.id}" names a variable the model does not have`)); continue; }
    if (got !== e.dir && !(e.exception && tieFaults({ ...model, links: [], effects: [e] }, claims).length === 0 && claims.get(e.exception))) out.push(fault('cause-effect', e.id, `the document says ${e.var} goes ${e.dir}; the links give ${got}`));
  }
  return out;
}

/**
 * @param {object} model mu-cause/1 @param {{ claims: Map<string, object> }} ctx the lesson's claims by id
 * @returns {{ code: string, id: string, message: string }[]}
 */
export function checkCause(model, { claims = new Map() } = {}) {
  if (model?.format !== FORMAT || !Array.isArray(model.vars) || !Array.isArray(model.links)) return [fault('cause-format', '', `not a ${FORMAT} model`)];
  const out = [];
  const vars = new Set();
  for (const v of model.vars) {
    if (vars.has(v.id)) out.push(fault('cause-id', v.id, `two variables are called "${v.id}"`));
    vars.add(v.id);
    if (typeof v.label?.en !== 'string' || v.label.en.trim() === '') out.push(fault('cause-label', v.id, `variable "${v.id}" has no label`));
  }
  out.push(...linkFaults(model, claims, vars));
  const used = new Set(model.links.flatMap((l) => [l.from, l.to]));
  for (const id of vars) if (!used.has(id)) out.push(fault('cause-orphan', id, `variable "${id}" is on no link`));
  if (out.length) return out;
  for (const l of cyclesOf(model)) if (l.feedback !== true) out.push(fault('cause-cycle', l.id, `link "${l.id}" closes a loop; name it as feedback (feedback: true) or teach it as a loop (pattern A2)`));
  out.push(...effectFaults(model, claims), ...tieFaults(model, claims));
  return out;
}

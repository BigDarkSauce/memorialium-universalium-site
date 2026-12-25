/**
 * The learner's own work on a lesson: rebuild the chain in order, carry it to a new case, follow a
 * derivation (MASTER_PROMPT 8.5, 16). Pure.
 *
 * Every key is computed from the lesson's mechanism: the order from what feeds what, the transfer from a
 * run of the mirrored mechanism, each derivation step from a declared expression. Nothing is typed in,
 * and `actData` never hands the key out: the room asks `checkAct`.
 */
import { compile, ExprError } from '../util/expr.js';
import { createKernel } from '../mech/kernel.js';
import { checkOrderBy, rightOrdersBy, startOrderBy, rightOrderBy } from './order.js';

export const ACT_TYPES = Object.freeze(['predict', 'rebuild', 'transfer', 'derive']);

const list = (v) => (Array.isArray(v) ? v : []);
const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const isNum = (v) => typeof v === 'number' && Number.isFinite(v);
const fault = (code, id, message) => ({ code, id, message });
const KEY_FIELDS = Object.freeze(['key', 'correct', 'correctId', 'correctOrder', 'value', 'order', 'answer']);
const MAX_TOLERANCE_SHARE = 0.25;
const TRANSFER_RUN_S = 20;
const STEP_S = 0.1;

const outKeys = (p) => list(p.produces).map((a) => `${a.token}@${a.to}`);
const inKeys = (p) => [...list(p.consumes).map((a) => `${a.token}@${a.from}`), ...list(p.requires).map((a) => `${a.token}@${a.at}`)];

/** Every "A makes what B takes" pair among the mechanism's processes. */
function feeds(mech) {
  const out = new Map();
  for (const a of list(mech.processes)) {
    const made = new Set(outKeys(a));
    out.set(a.id, list(mech.processes).filter((b) => b.id !== a.id && inKeys(b).some((k) => made.has(k))).map((b) => b.id));
  }
  return out;
}

/** How many feeding steps each process is from the drive (the token of role "drive"); Infinity when unreached. */
function distanceFromDrive(mech, fed) {
  const drive = list(mech.tokens).find((t) => t.role === 'drive')?.id;
  const dist = new Map(list(mech.processes).map((p) => [p.id, Infinity]));
  let frontier = list(mech.processes).filter((p) => list(p.consumes).some((a) => a.token === drive)).map((p) => p.id);
  for (let d = 0; frontier.length; d += 1) {
    const next = [];
    for (const id of frontier) {
      if (dist.get(id) <= d) continue;
      dist.set(id, d);
      next.push(...fed.get(id));
    }
    frontier = next.filter((id) => dist.get(id) === Infinity);
  }
  return dist;
}

/**
 * The order the mechanism itself imposes on some of its processes: A comes before B when A makes what B
 * takes and A is nearer the drive. Two processes that feed each other at the same distance are tied.
 * @param {object} mech a mu-mech/1 mechanism
 * @param {string[]} items process ids
 * @returns {[string, string][]} pairs [before, after]
 */
export function orderEdges(mech, items) {
  const fed = feeds(mech);
  const dist = distanceFromDrive(mech, fed);
  const wanted = new Set(list(items));
  const out = [];
  for (const a of wanted) {
    for (const b of fed.get(a) ?? []) {
      if (!wanted.has(b)) continue;
      const nearer = dist.get(a) < dist.get(b);
      const tied = dist.get(a) === dist.get(b) && !(fed.get(b) ?? []).includes(a);
      if (nearer || tied) out.push([a, b]);
    }
  }
  return out;
}

/**
 * The bar for an order is the mechanism's own partial order: nothing may stand before what feeds it.
 * Several orders can meet it, and each of them is right.
 * @param {string[]} order the learner's order of `items`
 * @returns {{ correct: boolean, firstWrongIndex: number, misplaced: string[] }} the first place holding something
 *   whose feeder comes later (or -1), and every item that stands before one of its feeders
 */
export const checkOrder = (mech, items, order) => checkOrderBy(orderEdges(mech, items), items, order);

/** How many orders of the items meet the bar (counted only for short lists; otherwise 0 for "not counted"). */
export const rightOrders = (mech, items) => rightOrdersBy(orderEdges(mech, items), items);

/**
 * The order a rebuild starts from: the one the lesson shows when that is a wrong order, else the first
 * rotation or swap of the items that is wrong. Never a right order, so an untouched list earns nothing.
 */
export const startOrder = (mech, items, shown) => startOrderBy(orderEdges(mech, items), items, shown);

/** One right order: the items as the lesson lists them, each moved only as far back as its feeders demand. */
export const rightOrder = (mech, items) => rightOrderBy(orderEdges(mech, items), items);


/** The stoichiometry of every process, as names an expression may use: n.<process>.in.<token>, n.<process>.out.<token>. */
function stoichiometry(mech) {
  const env = {};
  for (const p of list(mech?.processes)) {
    for (const a of list(p.consumes)) env[`n.${p.id}.in.${a.token}`] = (env[`n.${p.id}.in.${a.token}`] ?? 0) + a.n;
    for (const a of list(p.produces)) env[`n.${p.id}.out.${a.token}`] = (env[`n.${p.id}.out.${a.token}`] ?? 0) + a.n;
  }
  return env;
}

function givenValue(lesson, g) {
  if (isNum(g?.value)) return g.value;
  const claim = list(lesson.know?.nodes).find((n) => n.id === g?.disputed);
  const figure = list(claim?.disputed?.figures)[g?.figure];
  return isNum(figure?.value) ? figure.value : NaN;
}

/**
 * Evaluate a derivation: each step is an expression over the mechanism's parameters and stoichiometry,
 * the act's givens (each a stated number or one figure of a disputed claim) and the steps before it.
 * @returns {{ id: string, value: number, unit: string, ask: object|null }[]}
 * @throws {RangeError} naming the step and the unknown name or bad value
 */
export function deriveSteps(lesson, act) {
  const env = { ...stoichiometry(lesson.mech) };
  for (const [name, p] of Object.entries(isObj(lesson.mech?.params) ? lesson.mech.params : {})) env[name] = p.value;
  for (const [name, g] of Object.entries(isObj(act.given) ? act.given : {})) env[name] = givenValue(lesson, g);
  const out = [];
  for (const step of list(act.steps)) {
    let value;
    try {
      const c = compile(String(step.expr));
      const unknown = c.vars.filter((v) => !Object.hasOwn(env, v));
      if (unknown.length) throw new RangeError(`derivation step "${step.id}": nothing here is called "${unknown[0]}"`);
      value = c.eval(env);
    } catch (e) {
      if (e instanceof ExprError) throw new RangeError(`derivation step "${step.id}": ${e.message}`);
      throw e;
    }
    if (!isNum(value)) throw new RangeError(`derivation step "${step.id}" does not come to a number`);
    env[step.id] = value;
    out.push({ id: step.id, value, unit: step.unit ?? '', ask: isObj(step.ask) ? step.ask : null });
  }
  return out;
}

const variantOf = (lesson, act) => list(lesson.variants).find((v) => v.id === act.variant);

/**
 * The answer to a transfer, read off the mechanism: run it, see on which side of the barrier the carrier
 * gathers and on which side the product appears, and name both sides as the variant names them (the
 * variant says, with its source, which of its spaces the carrier is pumped out of).
 * @returns {string} "<space that fills>.<space the product side faces>"
 * @throws {RangeError} when the lesson has no such variant or the mechanism has no pump to mirror
 */
export function transferKey(lesson, act, opts = {}) {
  const variant = variantOf(lesson, act);
  const mech = lesson.mech;
  const carrier = list(mech.tokens).find((t) => t.role === 'carrier')?.id;
  const machines = new Set(list(mech.entities).filter((e) => e.role === 'machine').map((e) => e.id));
  const pump = list(mech.processes).find((p) => machines.has(p.at) && p.across !== undefined && list(p.consumes).some((a) => a.token === carrier));
  if (!isObj(variant) || !pump) throw new RangeError('transfer: the lesson declares no such variant, or the mechanism has no pump to mirror');
  const from = pump.consumes.find((a) => a.token === carrier).from;
  const to = pump.produces.find((a) => a.token === carrier).to;
  const named = { [from]: variant.pumpedFrom, [to]: variant.pumpedInto };
  const kernel = createKernel(mech);
  const start = kernel.init({ seed: opts.seed ?? 1 });
  let s = start;
  for (let i = 0; i < Math.round(TRANSFER_RUN_S / STEP_S); i += 1) s = kernel.step(s, STEP_S);
  const gain = (place) => (s.amounts[`${carrier}.${place}`] ?? 0) - (start.amounts[`${carrier}.${place}`] ?? 0);
  const fills = gain(to) > gain(from) ? to : from;
  const product = list(mech.tokens).find((t) => t.role === 'product')?.id;
  const maker = list(mech.processes).find((p) => list(p.produces).some((a) => a.token === product && Object.hasOwn(named, a.to)));
  const faces = maker ? maker.produces.find((a) => a.token === product).to : from;
  return `${named[fills]}.${named[faces]}`;
}

function reader(lesson, lang) {
  const en = isObj(lesson.strings?.en) ? lesson.strings.en : {};
  const own = isObj(lesson.strings?.[lang]) ? lesson.strings[lang] : {};
  return (key, fallback = '') => (Object.hasOwn(own, key) ? own[key] : Object.hasOwn(en, key) ? en[key] : fallback);
}

/**
 * What the room shows for a node's act, as plain data with no key in it.
 *   rebuild  { kind, prompt, hint, items: [{ id, label }] }            items in the order the node shows them
 *   transfer { kind, prompt, hint, choices: [{ id, label }] }
 *   derive   { kind, prompt, hint, steps: [{ id, text, unit, value?, ask?: { numeric: true, tolerance } }] }
 *            the asked step carries no value until `answered`
 * @param {object} node a reasoning node with an act of one of these three types
 * @param {{ answered?: boolean }} [opts]
 * @returns {object|null} null for a node that asks none of these
 */
export function actData(lesson, node, lang = 'en', opts = {}) {
  const act = node?.act;
  const t = reader(lesson, lang);
  const base = { kind: act?.type, prompt: t(`${node?.id}.prompt`, t(`${node?.id}.body`)), hint: t(`${node?.id}.hint`) };
  if (act?.type === 'rebuild') {
    return { ...base, items: startOrder(lesson.mech, act.items, act.shown).map((id) => ({ id, label: t(`proc.${id}`, id) })) };
  }
  if (act?.type === 'transfer') {
    return { ...base, choices: list(act.choices).map((id) => ({ id, label: t(`${node.id}.choice.${id}`, id) })) };
  }
  if (act?.type === 'derive') {
    const all = deriveSteps(lesson, act);
    const askedAt = all.findIndex((s) => s.ask);
    // Until it is answered, the asked step and every step after it carry no value: a later step would
    // let the asked one be worked back.
    const closed = (i) => opts.answered !== true && askedAt !== -1 && i >= askedAt;
    const steps = all.map((s, i) => ({
      id: s.id, text: t(`${node.id}.step.${s.id}`, s.id), unit: s.unit,
      ...(closed(i) ? {} : { value: s.value }),
      ...(s.ask ? { ask: { numeric: { tolerance: s.ask.tolerance } } } : {}),
    }));
    return { ...base, steps };
  }
  return null;
}

/**
 * Is the learner's answer right? The room calls this and commits the result; it holds no key.
 * @param {string} nodeId
 * @param {string[]|string|number} answer an order of item ids, a choice id, or the asked step's value
 * @returns {{ correct: boolean, firstWrongIndex?: number, hint: string }} `hint` is empty when correct
 */
export function checkAct(lesson, nodeId, answer, opts = {}) {
  const node = list(lesson.reason?.nodes).find((n) => n.id === nodeId);
  const act = node?.act;
  const hint = reader(lesson, opts.lang ?? 'en')(`${nodeId}.hint`);
  // The key itself (`key`, `correctId`, `value`) is handed back only with a right answer, or when the
  // caller asks to `reveal` it: a wrong try may be tried again, so it must not be told the answer.
  const tell = (correct) => correct || opts.reveal === true;
  const done = (correct, extra = {}, key = {}) => ({ correct, ...extra, ...(tell(correct) ? key : {}), hint: correct ? '' : hint });
  if (act?.type === 'rebuild') {
    const r = checkOrder(lesson.mech, act.items, answer);
    // Told with the key: which items stand before something that feeds them, and how many orders are right
    // (the mechanism fixes only what feeds what).
    return done(r.correct, { firstWrongIndex: r.firstWrongIndex }, { key: rightOrder(lesson.mech, act.items), misplaced: r.misplaced, orders: rightOrders(lesson.mech, act.items) });
  }
  if (act?.type === 'transfer') {
    const correctId = transferKey(lesson, act, opts);
    return done(typeof answer === 'string' && answer === correctId, {}, { correctId });
  }
  if (act?.type === 'derive') {
    const asked = deriveSteps(lesson, act).find((s) => s.ask);
    const given = typeof answer === 'number' ? answer : Number(String(answer).replace(',', '.'));
    const correct = Boolean(asked) && isNum(given) && String(answer).trim() !== '' && Math.abs(given - asked.value) <= asked.ask.tolerance;
    return done(correct, {}, { value: asked?.value, step: asked?.id });
  }
  throw new RangeError(`node "${String(nodeId)}" asks nothing that checkAct can check`);
}

/** Faults in a node's rebuild, transfer or derive act (code "lesson-act"). */
export function actFaults(lesson, node) {
  const act = node.act;
  const bad = (why) => [fault('lesson-act', node.id, `node "${node.id}": ${why}`)];
  if (!isObj(act)) return [];
  // A lesson never carries an answer: every key is computed from the mechanism when the learner commits.
  const told = KEY_FIELDS.find((field) => Object.hasOwn(act, field));
  if (told) return bad(`an act may not carry its own answer ("${told}"); the key is computed from the mechanism`);
  if (act.type === 'predict' || act.type === undefined) return [];
  if (!ACT_TYPES.includes(act.type)) return bad(`unknown act "${String(act.type)}"`);
  const processes = new Set(list(lesson.mech?.processes).map((p) => p.id));
  if (act.type === 'rebuild') {
    const items = list(act.items);
    if (items.length < 3 || items.some((id) => !processes.has(id))) return bad('a rebuild orders three or more processes of the mechanism');
    const shown = list(act.shown);
    if (shown.length !== items.length || items.some((id) => !shown.includes(id))) return bad('a rebuild declares the order its items are shown in');
    return checkOrder(lesson.mech, items, shown).correct ? bad('the items are shown already in a right order') : [];
  }
  if (act.type === 'transfer') {
    const v = variantOf(lesson, act);
    const claim = list(lesson.know?.nodes).find((n) => n.id === v?.claim);
    if (!isObj(v) || typeof v.pumpedFrom !== 'string' || typeof v.pumpedInto !== 'string' || !claim) return bad('a transfer names a variant with its two spaces and the claim that says which is pumped from');
    try { return list(act.choices).includes(transferKey(lesson, act)) ? [] : bad('the right answer is not among the choices'); } catch (e) { if (e instanceof RangeError) return bad(e.message); throw e; }
  }
  const claims = new Set(list(lesson.know?.nodes).map((n) => n.id));
  for (const [name, g] of Object.entries(isObj(act.given) ? act.given : {})) {
    if (!isNum(givenValue(lesson, g)) || !(claims.has(g.claim) || claims.has(g.disputed))) return bad(`the given "${name}" is not a number stated by a claim`);
  }
  try {
    const asked = deriveSteps(lesson, act).filter((s) => s.ask);
    if (asked.length !== 1 || !isNum(asked[0].ask.tolerance) || asked[0].ask.tolerance <= 0) return bad('a derivation asks for exactly one step, with a tolerance');
    // A tolerance wide enough to take any number would credit a guess.
    const widest = MAX_TOLERANCE_SHARE * Math.abs(asked[0].value);
    return asked[0].ask.tolerance <= widest ? [] : bad(`the tolerance ${asked[0].ask.tolerance} is more than a quarter of the value asked for`);
  } catch (e) { if (e instanceof RangeError) return bad(e.message); throw e; }
}

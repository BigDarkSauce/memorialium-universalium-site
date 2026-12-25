// A numeric answer is never the author's word (law 3: computed beats asserted).
//
// The rule, for every question of every kind (on a step, on an instrument's card, on a part):
//   1. An option that writes a number anywhere in its text, in digits or in words ("50 %",
//      "The figure is 6 kJ", "ninety-three percent", "none": see numbers.js), carries it as
//      `value`, and value is the first number written. An option that writes no number has no value.
//   2. A question whose right option writes a number, or in which two or more options open with
//      one, says where the right number comes from:
//        computed: { expr, set?, path? }   the instrument works it out, or
//        stated: "<claim id>"              the document states it: a claim with basis "document"
//                                          whose verified quote contains the number.
//      Neither is a fault ("ask-uncomputed"). There is no third way and no switch to turn the
//      rule off: an option that is not a number is worded without one.
//   3. With computed, the option marked right must state what the engine gets, and no other may.
//      A comparison is kept: "more than 100" is right when the engine gets more than 100.
//   4. The computed answer is the instrument's, not a constant in disguise: the result must change
//      when any name the expression reads changes.
//   5. The computed answer belongs to the step: where a view of the step (or of a step up to the
//      reveal that follows) sets a variable that `set` sets, the values agree, and what the view
//      sets beyond that does not change the result; and when the prompt names readings of the
//      instrument, the expression reads one of them (directly, or through what it reads), or
//      gives the same number as one of them.
//
// The expression reads the instrument the question is asked on:
//   plot        the x variable, the parameters, and every function by its id
//   causal      every node by its id (after do(set)), and the parameters
//   bench       readings by id and everything a break predicate may read
//   proof       the variables, and every line that has expr by its id
//   statechart  the variables after playing `path` from the initial state, and `steps`, the
//               number of transitions played
//   others      the declared variables at their starting values
// `set` overrides values before computing. Nothing here throws: problems come back as faults.

import { faultAt, isPlainObject } from './shape.js';
import { numbersIn, numberOf } from './numbers.js';
import { solve } from '../check/index.js';
import { stepChart, initialChartState } from '../check/statechart.js';
import { parse, evaluate, vars as namesIn, ExprError } from '../util/expr.js';
import { contentStems } from '../util/text.js';

const TOLERANCE = 0.005;
/** A question is held to the rule from this many options that open with a number, whatever is marked right. */
const NUMERIC_OPTIONS_MIN = 2;

/** Two numbers that a reader would call the same answer (half a percent, or 1e-9 near zero). */
export const sameNumber = (a, b) => Math.abs(a - b) <= TOLERANCE * Math.max(Math.abs(a), Math.abs(b)) + 1e-9;

const inits = (vars) => Object.fromEntries(Object.entries(isPlainObject(vars) ? vars : {}).filter(([, d]) => isPlainObject(d)).map(([name, d]) => [name, d.init]));
const expected = (err) => err instanceof RangeError || err instanceof ExprError || err instanceof TypeError;
const source = (expr) => (typeof expr === 'number' ? String(expr) : expr);
const list = (v) => (Array.isArray(v) ? v : []);

/** The variables of a chart after playing a path of transition ids, and how many were played. */
function afterPath(chart, set, path) {
  try {
    const start = initialChartState(chart);
    const { state: at = start.at, ...vars } = set;
    let state = { at, vars: { ...start.vars, ...vars } };
    for (const id of path) {
      const step = stepChart(chart, state, id);
      if (step.fired === null) throw new RangeError(`transition "${id}" cannot be taken from "${state.at}": ${step.message}`);
      state = step.state;
    }
    return { steps: path.length, ...state.vars };
  } catch (err) {
    throw err instanceof RangeError ? err : new RangeError(err.message); // the chart's own faults are reported by the checker
  }
}

/** The names an expression may read on one instrument, with their values after `set`. */
function environment(inst, set, path) {
  const base = { ...inits(inst.vars), ...set };
  if (inst.kind === 'plot' || inst.kind === 'causal' || inst.kind === 'bench') return { ...base, ...solve(inst, set).values };
  if (inst.kind === 'statechart') return afterPath(inst, set, path);
  if (inst.kind !== 'proof') return base;
  const lines = {};
  for (const n of list(inst.nodes)) {
    if (!isPlainObject(n) || typeof n.id !== 'string' || n.expr === undefined) continue;
    try { lines[n.id] = evaluate(parse(source(n.expr)), base); } catch (err) { if (!expected(err)) throw err; } // a broken line is the checker's fault to report
  }
  return { ...lines, ...base };
}

/** Parse a computed expression and build what it reads. @throws {RangeError|ExprError} */
function prepare(inst, computed) {
  const set = isPlainObject(computed.set) ? computed.set : {};
  const path = Array.isArray(computed.path) ? computed.path : [];
  if (path.length > 0 && inst.kind !== 'statechart') throw new RangeError('"path" is for a statechart; this instrument has no transitions to play');
  const src = source(computed.expr);
  const ast = parse(src);
  const reads = namesIn(ast);
  if (reads.length === 0) throw new RangeError(`"${src}" reads nothing from the instrument, so it is the author's number and not the model's; name the reading or the variables it follows from`);
  const env = environment(inst, set, path);
  const value = evaluate(ast, env);
  if (typeof value !== 'number' || !Number.isFinite(value)) throw new RangeError(`"${src}" gives ${JSON.stringify(value)}, not a number`);
  return { src, ast, reads, env, value };
}

/**
 * Evaluate an ask's computed expression on its instrument.
 * @param {object} inst
 * @param {{ expr: unknown, set?: Record<string, unknown>, path?: string[] }} computed
 * @returns {number}
 * @throws {RangeError|ExprError} unknown names, values out of range, a result that is not a number
 */
export function computeAsk(inst, computed) {
  return prepare(inst, computed).value;
}

const shown = (n) => String(Math.round(n * 1e6) / 1e6);

/**
 * The number an option states: its value, else the first number its text writes; null when it states none.
 * @param {unknown} option
 * @returns {{ n: number, percent: boolean, slack: number, cmp: string, head: boolean, text: number|null } | null}
 *   cmp: the comparison written before the number ("more than 100" is ">"); head: the option opens with the number
 */
export function optionNumber(option) {
  if (!isPlainObject(option)) return null;
  const w = numberOf(option.text);
  if (typeof option.value === 'number' && Number.isFinite(option.value)) return { n: option.value, percent: w?.percent ?? false, slack: w?.slack ?? 0, cmp: w?.cmp ?? '=', head: w?.head ?? false, text: w ? w.n : null };
  return w ? { n: w.n, percent: w.percent, slack: w.slack, cmp: w.cmp, head: w.head, text: w.n } : null;
}

const near = (s, value) => sameNumber(s.n, value) || Math.abs(s.n - value) <= s.slack;
/** Is what the option states true of the number the engine got? */
function holds(s, got) {
  if (s.cmp === '>') return got > s.n && !sameNumber(got, s.n);
  if (s.cmp === '<') return got < s.n && !sameNumber(got, s.n);
  if (s.cmp === '>=') return got > s.n || sameNumber(got, s.n);
  if (s.cmp === '<=') return got < s.n || sameNumber(got, s.n);
  return near(s, got);
}

/** Rule 1: an option whose text writes a number carries that number as value, and no other option has one. */
function checkValues(ask, at, faults) {
  ask.options.forEach((o, i) => {
    if (!isPlainObject(o)) return;
    const w = numberOf(o.text);
    const here = [...at, 'options', i, 'value'];
    if (!w) {
      if (typeof o.value === 'number') faults.push(faultAt(here, 'option-value', `Option ${i} has value ${shown(o.value)}, but its text ${JSON.stringify(o.text)} writes no number; value is the number the option writes, so write it in the option (in digits) or drop the value`));
      return;
    }
    if (o.value === undefined) faults.push(faultAt(here, 'option-value', `Option ${i} writes the number ${shown(w.n)}, so it needs "value": ${shown(w.n)} (or word the option without a number)`, { op: 'set', at: here, value: w.n }));
    else if (typeof o.value === 'number' && !sameNumber(o.value, w.n)) faults.push(faultAt(here, 'option-value', `Option ${i} reads ${JSON.stringify(o.text)} but its value is ${shown(o.value)}; value is the first number the option writes (${shown(w.n)})`));
  });
}

const namesOf = (expr) => { try { return namesIn(parse(source(expr))); } catch (err) { if (!expected(err)) throw err; return []; } };

/** The single quantities an instrument computes: curves of a plot, readings of a bench, derived nodes of a causal model, lines of a proof that carry their arithmetic. */
function readingsOf(inst) {
  const nodes = (keep) => list(inst.nodes).filter((n) => isPlainObject(n) && keep(n));
  const found = inst.kind === 'plot' ? inst.fns : inst.kind === 'bench' ? inst.readings : inst.kind === 'causal' ? nodes((n) => n.fn !== undefined) : inst.kind === 'proof' ? nodes((n) => n.expr !== undefined) : [];
  return list(found).filter((r) => isPlainObject(r) && typeof r.id === 'string');
}

/** Everything of an instrument a question can be about: its readings (with what each is worked out from) and its variables. */
function quantitiesOf(inst) {
  const out = readingsOf(inst).map((r) => ({ id: r.id, label: r.label, reads: namesOf(r.expr ?? r.fn), reading: true }));
  const add = (id, def) => { if (typeof id === 'string' && !out.some((q) => q.id === id)) out.push({ id, label: isPlainObject(def) ? def.label : undefined, reads: [], reading: false }); };
  for (const [name, def] of Object.entries(isPlainObject(inst.vars) ? inst.vars : {})) add(name, def);
  if (inst.kind === 'plot' && isPlainObject(inst.x)) add(inst.x.var, inst.x);
  if (inst.kind === 'causal') for (const n of list(inst.nodes)) if (isPlainObject(n)) add(n.id, n);
  for (const p of list(inst.parts)) for (const [name, def] of Object.entries(isPlainObject(p?.params) ? p.params : {})) add(`${p.id}.${name}`, def);
  return out;
}

const escapeRe = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
/** Does the text name this quantity by every content word of its label? (Ids are not matched: "half", "net" and "power" are also plain words.) */
function says(text, quantity) {
  if (typeof text !== 'string') return false;
  const label = typeof quantity.label === 'string' ? contentStems(quantity.label) : [];
  if (label.length === 0) return false;
  const said = new Set(contentStems(text));
  return label.every((s) => said.has(s));
}
/** Does the prompt name this reading, by its label or by its id as a whole word? Only proposes a fix, which is then checked against the options. */
function names(prompt, reading) {
  const whole = (term) => term.length >= 2 && new RegExp(String.raw`(?<![\p{L}\p{N}_])${escapeRe(term)}(?![\p{L}\p{N}_])`, 'iu').test(prompt);
  return whole(reading.id) || (typeof reading.label === 'string' && reading.label.trim().length >= 3 && whole(reading.label.trim()));
}

const PLAIN = 'computed: { expr, set } when the instrument works it out, or stated: the id of a document claim whose quote contains the number';

/**
 * Rule 2 without computed or stated: always a fault. Where the instrument makes the missing field
 * derivable, the fault carries it as a deterministic fix (see fix.js): the instrument has one
 * reading (or the prompt names exactly one), and at the values of the step's view that reading
 * is what the option marked right states, and what no other option states. When another option
 * states it instead, the stated answer contradicts the model: no fix, the author must look.
 * Otherwise the author must say how the number is computed.
 */
function checkUncomputed(ask, stated, at, inst, view, faults) {
  const here = [...at, 'computed'];
  const right = stated[ask.answer];
  const heads = stated.filter((s) => s?.head).length;
  const plain = heads >= NUMERIC_OPTIONS_MIN
    ? `${heads} options of this question open with a number, so it must say where the right one comes from: ${PLAIN}`
    : `The option marked right writes the number ${shown(right.n)}, so the question must say where it comes from: ${PLAIN}. If the number is not the answer, word the option without it`;
  const all = readingsOf(inst);
  const named = typeof ask.prompt === 'string' ? all.filter((r) => names(ask.prompt, r)) : [];
  const reading = named.length === 1 ? named[0] : all.length === 1 ? all[0] : null;
  if (!reading || !right || right.cmp !== '=') { faults.push(faultAt(here, 'ask-uncomputed', plain)); return; }
  const set = isPlainObject(view?.set) ? view.set : {};
  let got;
  try { got = computeAsk(inst, { expr: reading.id, set }); } catch (err) {
    if (!expected(err)) throw err;
    faults.push(faultAt(here, 'ask-uncomputed', `${plain}. ("${reading.label ?? reading.id}" could not be worked out at the values this step shows.)`));
    return;
  }
  const what = `"${reading.label ?? reading.id}"`;
  const scale = (s) => (s.cmp !== '=' ? 0 : near(s, got) ? 1 : s.percent && near(s, got * 100) ? 100 : 0);
  const others = stated.map((s, i) => (i !== ask.answer && s && scale(s) ? i : -1)).filter((i) => i >= 0);
  if (scale(right) && others.length === 0) {
    const expr = scale(right) === 1 ? reading.id : `${reading.id} * 100`;
    faults.push(faultAt(here, 'ask-uncomputed', `${plain}. Instrument "${inst.id}" gives ${shown(got)} for ${what} at the values this step shows, which is the option marked right`, { op: 'set', at: here, value: { expr, ...(Object.keys(set).length > 0 ? { set } : {}) } }));
  } else if (!scale(right) && others.length > 0) {
    faults.push(faultAt([...at, 'answer'], 'ask-computed', `Instrument "${inst.id}" computes ${shown(got)} for ${what} at the values this step shows, which is option ${others[0]}, but option ${ask.answer} is marked right; the model and the stated answer must agree`));
  } else {
    faults.push(faultAt(here, 'ask-uncomputed', `${plain}. (${what} gives ${shown(got)} at the values this step shows; ${others.length > 0 ? 'more than one option states that' : 'the option marked right does not state that'}.)`));
  }
}

/**
 * Rule 2 by the document. The claim exists and quotes the document; its quote contains the right
 * number; the quote can tell the options apart (it holds no number another option states, and the
 * right number is written in no other option); and the quote is about the question (they share a term).
 */
function checkStated(ask, stated, at, claims, faults, inst, view) {
  const here = [...at, 'stated'];
  const claim = list(claims).find((c) => isPlainObject(c) && c.id === ask.stated);
  if (!claim) { faults.push(faultAt(here, 'ref-missing', `The question names claim ${JSON.stringify(ask.stated)} as the place its number is stated, and the lesson has no such claim`)); return; }
  const quote = claim.basis === 'document' && isPlainObject(claim.anchor) && typeof claim.anchor.quote === 'string' ? claim.anchor.quote : null;
  if (quote === null) { faults.push(faultAt(here, 'ask-stated', `Claim "${claim.id}" does not quote the document (basis "${claim.basis}"), so it cannot vouch for a number; use a document claim, or compute the answer on the instrument`)); return; }
  const right = stated[ask.answer];
  if (!right) { faults.push(faultAt([...at, 'options', ask.answer, 'value'], 'ask-stated', 'The option marked right needs "value": the number it states, which the quote must contain')); return; }
  const found = numbersIn(quote).map((x) => x.n);
  const isRight = (n) => n === right.n || n === right.text;
  if (!found.some(isRight)) { faults.push(faultAt([...at, 'answer'], 'ask-stated', `The option marked right states ${shown(right.n)}, but the quote of claim "${claim.id}" does not contain that number${found.length > 0 ? ` (it contains ${[...new Set(found)].map(shown).join(', ')})` : ' (it contains no number)'}; the document and the stated answer must agree`)); return; }
  ask.options.forEach((o, i) => {
    if (i === ask.answer || !isPlainObject(o)) return;
    const written = numbersIn(o.text).map((x) => x.n);
    if (written.some(isRight)) faults.push(faultAt(here, 'ask-stated', `Option ${i} also writes ${shown(right.n)}, so finding that number in the quote of claim "${claim.id}" does not single out the option marked right; compute the answer, or word the options so that only one writes it`));
    else if (stated[i] && found.includes(stated[i].n)) faults.push(faultAt(here, 'ask-stated', `The quote of claim "${claim.id}" also contains ${shown(stated[i].n)}, which option ${i} states, so it cannot say which option is right; quote only the words that state the right number`));
  });
  // The document may not overrule the model: when a reading of the instrument, at the values the
  // step shows, is what another option states and none is what the right option states, compute.
  const set = isPlainObject(view?.set) ? view.set : {};
  const worked = readingsOf(inst).map((r) => { try { return { r, got: computeAsk(inst, { expr: r.id, set }) }; } catch (err) { if (!expected(err)) throw err; return null; } }).filter(Boolean);
  if (!worked.some((w) => holds(right, w.got))) {
    const rival = worked.map((w) => ({ ...w, i: stated.findIndex((s, i) => i !== ask.answer && s && holds(s, w.got)) })).find((w) => w.i >= 0);
    if (rival) faults.push(faultAt([...at, 'answer'], 'ask-computed', `Instrument "${inst.id}" computes ${shown(rival.got)} for "${rival.r.label ?? rival.r.id}" at the values this step shows, which is option ${rival.i}, and computes nothing that the option marked right states; a quote cannot overrule the model, so give computed and let the instrument decide`));
  }
  if (typeof ask.prompt === 'string') {
    const asked = new Set(contentStems(ask.prompt));
    if (asked.size > 0 && !contentStems(quote).some((s) => asked.has(s))) faults.push(faultAt(here, 'ask-stated', `The quote of claim "${claim.id}" shares no term with the question, so the number in it is not shown to answer this question; name in the prompt what the quote is about, or cite the claim that states the answer`));
  }
}

/** Other values a name could have: across its declared range when the instrument declares one. */
function alternatives(inst, name, value) {
  const def = isPlainObject(inst.vars) && isPlainObject(inst.vars[name]) ? inst.vars[name] : inst.kind === 'plot' && inst.x?.var === name ? inst.x : null;
  if (typeof value === 'boolean') return [!value];
  if (typeof value === 'string') return list(def?.values).filter((v) => typeof v === 'string' && v !== value);
  if (typeof value !== 'number') return [];
  const ranged = def && typeof def.min === 'number' && typeof def.max === 'number';
  const tries = ranged ? [def.min, def.max, (def.min + def.max) / 2, def.min + (def.max - def.min) / 3] : [value + 1, value - 1, value * 2 + 1, value / 2 - 1];
  return [...new Set(tries)].filter((v) => Number.isFinite(v) && v !== value);
}

/** Rule 4: a name the result does not depend on is decoration around the author's own number. */
function checkDependence(work, inst, at, faults) {
  for (const name of work.reads) {
    const current = work.env[name];
    const tries = alternatives(inst, name, current);
    if (typeof current === 'number' && tries.length === 0) {
      faults.push(faultAt([...at, 'computed', 'expr'], 'ask-computed', `"${work.src}" reads "${name}", which instrument "${inst.id}" fixes at ${shown(current)}, so the result is a constant and not something the instrument works out`));
      return;
    }
    let tried = 0;
    let moved = false;
    for (const v of tries) {
      try { const r = evaluate(work.ast, { ...work.env, [name]: v }); tried += 1; if (typeof r !== 'number' || !sameNumber(r, work.value)) { moved = true; break; } } catch (err) { if (!expected(err)) throw err; }
    }
    if (tried > 0 && !moved) {
      faults.push(faultAt([...at, 'computed', 'expr'], 'ask-computed', `"${work.src}" gives ${shown(work.value)} whatever "${name}" is (tried ${tries.map(shown).join(', ')}), so the number is the author's and "${name}" is decoration; compute the answer from the reading or the variables it really follows from`));
      return;
    }
  }
}

/** Rule 5, the settings: the computed answer is worked out at what a view of the step shows. */
function checkShown(ask, work, at, inst, views, faults) {
  const set = isPlainObject(ask.computed.set) ? ask.computed.set : {};
  const candidates = views.map((v) => (isPlainObject(v?.set) ? v.set : {}));
  if (candidates.every((v) => Object.keys(v).length === 0)) return;
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  let reason = '';
  for (const k of Object.keys(set)) {
    const setters = candidates.filter((v) => Object.hasOwn(v, k));
    if (setters.length > 0 && !setters.some((v) => same(v[k], set[k]))) reason ||= `it is computed at ${k} = ${JSON.stringify(set[k])}, but the step shows ${k} = ${JSON.stringify(setters[0][k])}`;
  }
  for (const v of reason ? [] : candidates) {
    if (Object.keys(set).some((k) => Object.hasOwn(v, k) && !same(v[k], set[k]))) continue;
    if (Object.keys(v).every((k) => Object.hasOwn(set, k))) return;
    try {
      const there = computeAsk(inst, { ...ask.computed, set: { ...v, ...set } });
      if (sameNumber(there, work.value)) return;
      const extra = Object.keys(v).filter((k) => !Object.hasOwn(set, k));
      reason ||= `it gives ${shown(work.value)}, but at the values the step shows (${extra.map((k) => `${k} = ${JSON.stringify(v[k])}`).join(', ')}) the same expression gives ${shown(there)}`;
    } catch (err) {
      if (!expected(err)) throw err;
      reason ||= `it cannot be worked out at the values the step shows: ${err.message}`;
    }
  }
  faults.push(faultAt([...at, 'computed', 'set'], 'ask-computed', `The computed answer does not belong to what the learner is shown: ${reason}. Compute it at the values of this step's view (or of the step that reveals the answer)`));
}

/**
 * Rule 5, the quantity: when the prompt names readings of the instrument, the expression is about
 * one of them. Only readings count (a variable named in a prompt is usually a given: "with the
 * light off, how many turns..."), and only the prompt (the step's words describe the scene).
 */
function checkAbout(ask, work, at, inst, faults) {
  const all = quantitiesOf(inst);
  const asked = all.filter((q) => q.reading && typeof work.env[q.id] === 'number' && says(ask.prompt, q));
  if (asked.length === 0) return;
  const byId = new Map(all.map((q) => [q.id, q]));
  const reach = new Set(work.reads);
  for (const id of reach) for (const below of byId.get(id)?.reads ?? []) reach.add(below);
  if (asked.some((q) => reach.has(q.id))) return;
  if (asked.some((q) => sameNumber(work.env[q.id], work.value))) return;
  const title = (q) => `"${q.label ?? q.id}"`;
  faults.push(faultAt([...at, 'computed', 'expr'], 'ask-computed', `The question is about ${asked.slice(0, 3).map(title).join(', ')}, but "${work.src}" reads ${work.reads.map((n) => `"${n}"`).join(', ')}, which ${asked.length === 1 ? 'that is' : 'those are'} not worked out from, and gives a different number (${shown(work.value)}); compute the quantity the question asks for`));
}

/** Rules 3 to 5: the stated answer against the engine's, and the computation against the instrument and the step. */
function checkAgainstModel(ask, stated, at, inst, faults, around) {
  let work;
  try { work = prepare(inst, ask.computed); } catch (err) {
    if (!expected(err)) throw err;
    faults.push(faultAt([...at, 'computed', 'expr'], 'ask-computed', `The computed answer cannot be worked out on instrument "${inst.id}": ${err.message}`));
    return;
  }
  const got = work.value;
  checkDependence(work, inst, at, faults);
  if (around.views.length > 0) checkShown(ask, work, at, inst, around.views, faults);
  checkAbout(ask, work, at, inst, faults);
  const right = stated[ask.answer];
  if (!isPlainObject(ask.options[ask.answer])) return; // ask-answer already says so
  if (!right) faults.push(faultAt([...at, 'options', ask.answer, 'value'], 'ask-computed', `The question has a computed answer (${shown(got)}), so the option marked right must write that number and carry it as "value"`));
  else if (!holds(right, got)) faults.push(faultAt([...at, 'answer'], 'ask-computed', `Instrument "${inst.id}" computes ${shown(got)} for this question, but the option marked right states ${right.cmp === '=' ? '' : `${right.cmp} `}${shown(right.n)}; the model and the stated answer must agree`));
  stated.forEach((s, i) => {
    if (i !== ask.answer && s && holds(s, got)) faults.push(faultAt([...at, 'options', i, 'value'], 'ask-computed', `Option ${i} is also true of the computed value ${shown(got)} but is marked wrong`));
  });
}

/**
 * Hold one question to the rule at the head of this file.
 * @param {unknown} ask
 * @param {(string|number)[]} at path segments of the ask
 * @param {object | undefined} inst the instrument the question is asked on
 * @param {import('./shape.js').Fault[]} faults
 * @param {{ set?: Record<string, unknown> }} [view] the view of the step that asks ({} for a card)
 * @param {unknown} [claims] the lesson's claims, for `stated`
 * @param {{ later?: object[] }} [step] for a question on a step: the views of the steps after it
 *   up to the reveal that answers it
 */
export function checkComputed(ask, at, inst, faults, view = {}, claims = [], step = null) {
  if (!isPlainObject(ask) || !Array.isArray(ask.options) || !inst) return;
  const hasComputed = isPlainObject(ask.computed);
  const hasStated = typeof ask.stated === 'string';
  checkValues(ask, at, faults);
  const stated = ask.options.map(optionNumber);
  if (hasComputed && hasStated) faults.push(faultAt([...at, 'stated'], 'ask-stated', 'A question gives computed or stated, not both: an answer the instrument works out is checked against the instrument'));
  if (hasComputed) { checkAgainstModel(ask, stated, at, inst, faults, { views: step ? [view, ...list(step.later)] : [] }); return; }
  if (!Number.isInteger(ask.answer) || ask.answer < 0 || ask.answer >= ask.options.length) return; // ask-answer already says so
  if (hasStated) { checkStated(ask, stated, at, claims, faults, inst, view); return; }
  if (stated[ask.answer] || stated.filter((s) => s?.head).length >= NUMERIC_OPTIONS_MIN) checkUncomputed(ask, stated, at, inst, view, faults);
}

/**
 * Pattern B7: what one node puts on the sheet. Pure. The node names a case of the model (a circuit, assembled or
 * with a fault made on purpose); in the circuit that is put together part by part, the parts and wires stand as
 * far as the node's steps have gone (a part not yet placed is drawn out of its place, a wire not yet joined in
 * pencil). The readings beside the loop are the simulator's; a reading an act asks about shows "?" until that
 * act is answered, and a fault the learner must find is not marked until then.
 *
 *   compile(lesson)                                       -> { id, view: 'stage', ancestors, stageSpec, ... }
 *   stateFor(lesson, compiled, nodeId, { lang, solved })  -> the state figure.js draws
 */
import { indexReason } from '../../core/reason/index.js';
import { simulate, caseOf, circuitOf, ledgerOf, toNumber } from './model.js';
import { formOf, baseOf } from './acts.js';
import { stageSpecOf, stageFacts } from './stage.js';

export const ID = 'B7';
export const TITLE = 'assembly';
export class PatternError extends Error {
  constructor(code, message) { super(message); this.name = 'PatternError'; this.code = code; }
}

const list = (v) => (Array.isArray(v) ? v : []);

export function compile(lesson) {
  if (lesson?.pattern?.id !== ID) throw new PatternError('pattern-mismatch', `this lesson's pattern is "${String(lesson?.pattern?.id)}", not "${ID}"`);
  if (!Array.isArray(lesson.model?.circuits) || !Array.isArray(lesson.model?.cases)) throw new PatternError('pattern-model', 'the lesson has no mu-assembly/1 model');
  const ix = indexReason(lesson.reason);
  const ancestors = Object.fromEntries(list(lesson.reason.nodes).map((n) => [n.id, [...ix.ancestors(n.id)]]));
  // On the room's 3D stage: each circuit built from real parts on its own board (stage.js).
  const stageSpec = stageSpecOf(lesson);
  // `runs: []`: no node runs the model (the readings are still); the beads only show current going round.
  return Object.freeze({ id: ID, title: TITLE, view: 'stage', ancestors, stageSpec, lifts: stageSpec.lifts, runs: [], ...stageFacts(lesson) });
}

const say = (lesson, lang, key) => lesson.strings?.[lang]?.[key] ?? lesson.strings?.en?.[key] ?? key;
const labelOf = (x, lang) => x?.label?.[lang] ?? x?.label?.en ?? x?.id;
/** A value as the language writes it: at most two decimals, rounded half up, its decimal mark, and from 10,000 up
 *  its thousands mark (the same way the part labels write 10,000 Ω and 10 000 Ом). */
export function written(r, lang) {
  if (r === null || r === undefined) return '—';
  const v = Math.round(toNumber(r) * 100) / 100;
  const [whole, frac] = String(v).split('.');
  const group = Math.abs(v) >= 10000 ? whole.replace(/\B(?=(\d{3})+(?!\d))/g, lang === 'ru' ? ' ' : ',') : whole;
  return frac === undefined ? group : `${group}${lang === 'ru' ? ',' : '.'}${frac}`;
}

/** The reading an act asks about, as a readout id. */
function askedReadout(act) {
  const form = formOf(act);
  if (form === 'misassemble') return 'current';
  if (form !== 'reading') return null;
  return act.quantity === 'drop' || act.quantity === 'across' ? `${act.quantity}.${act.part}` : act.quantity;
}

/** How far the assembly has gone at this node: the steps done, the parts placed and the wires joined. */
function progressOf(lesson, node, solved) {
  const steps = list(lesson.model.assembly?.steps);
  const asked = formOf(node.act) === 'order' && !solved;
  const done = asked ? [] : node.shows?.steps === 'all' || formOf(node.act) === 'order' ? steps : steps.filter((s) => list(node.shows?.steps).includes(s.id));
  return { placed: new Set(done.flatMap((s) => list(s.places))), joined: new Set(done.flatMap((s) => list(s.joins).map((j) => j.split('|').sort().join('|')))) };
}

function readoutsOf(lesson, node, k, sim, hidden, lang) {
  const parts = list(circuitOf(lesson.model, k.circuit)?.parts);
  const short = (id) => labelOf(parts.find((p) => p.id === id), lang).split(',')[0];
  const ohm = say(lesson, lang, 'unit.ohm'); const amp = say(lesson, lang, 'unit.amp'); const volt = say(lesson, lang, 'unit.volt');
  const base = baseOf(lesson.model, k.id);
  const before = base ? simulate(lesson.model, base.id) : sim;
  const asked = askedReadout(node.act);
  const ids = [...list(node.shows?.readouts)];
  if (asked && !ids.includes(asked)) ids.push(asked);
  return ids.map((id) => {
    const [what, part] = id.split('.');
    let label; let value; let raw; let unit = '';
    if (id === 'rt') { label = say(lesson, lang, 'read.rt'); raw = sim.rt; unit = ohm; value = sim.rt === null ? say(lesson, lang, 'read.open') : `${written(sim.rt, lang)} ${ohm}`; }
    else if (id === 'rt.before') { label = say(lesson, lang, 'read.rt.before'); raw = before.rt; unit = ohm; value = `${written(before.rt, lang)} ${ohm}`; }
    else if (id === 'current') { label = say(lesson, lang, 'read.current'); raw = sim.current; unit = amp; value = `${written(sim.current, lang)} ${amp}`; }
    else if (id === 'ratio') { label = say(lesson, lang, 'read.ratio'); raw = sim.ratio(before); value = written(sim.ratio(before), lang); }
    else { label = `${say(lesson, lang, 'read.across')} ${short(part)}`; raw = (what === 'drop' ? sim.drops : sim.across)[part]; unit = volt; value = `${written(raw, lang)} ${volt}`; }
    // `num` and `unit` are the same reading as a number, for the room's readout and its truth check.
    const num = raw === null || raw === undefined ? null : Math.round(toNumber(raw) * 100) / 100;
    return { id, label, value, num, unit, hidden: hidden.has(id), focus: id === asked };
  });
}

function ledgerLines(lesson, k, lang) {
  const l = ledgerOf(lesson.model, k.id);
  if (!l) return null;
  const parts = list(circuitOf(lesson.model, k.circuit)?.parts);
  const part = labelOf(parts.find((p) => p.id === l.intervention.part), lang);
  const ohm = say(lesson, lang, 'unit.ohm');
  return {
    title: say(lesson, lang, 'ledger.title'),
    lines: [
      `${say(lesson, lang, l.intervention.kind === 'short' ? 'read.short' : 'read.open')}: ${part}`,
      `${say(lesson, lang, 'read.rt')}: ${written(l.changes.rt.before, lang)} → ${l.changes.rt.after === null ? say(lesson, lang, 'read.open') : written(l.changes.rt.after, lang)} ${ohm}`,
      `${say(lesson, lang, 'read.ratio')} ${written(l.outcome.currentRatio, lang)}`,
    ],
  };
}

/**
 * @returns {{ node, lang, case, parts, wires, readouts, ledger, caption, focus: string[], act: string|null }}
 */
export function stateFor(lesson, compiled, nodeId, { lang = 'en', solved = false } = {}) {
  const node = list(lesson.reason.nodes).find((n) => n.id === nodeId);
  if (!node) throw new PatternError('pattern-node', `no node "${nodeId}"`);
  const k = caseOf(lesson.model, node.shows?.case);
  const c = circuitOf(lesson.model, k?.circuit);
  if (!c) throw new PatternError('pattern-node', `node "${nodeId}" shows no circuit`);
  const sim = simulate(lesson.model, k.id);
  const building = lesson.model.assembly?.circuit === c.id;
  const { placed, joined } = building ? progressOf(lesson, node, solved) : { placed: null, joined: null };
  const focus = new Set(list(node.shows?.focus));
  const hideFault = node.shows?.hideFault === true && !solved;
  const parts = list(c.parts).map((p) => ({
    id: p.id, kind: p.kind, label: labelOf(p, lang), placed: placed ? placed.has(p.id) : true, focus: focus.has(p.id),
    ...(k.fault && k.fault.part === p.id && !hideFault ? { fault: k.fault.kind } : {}),
  }));
  const ids = list(c.parts).map((p) => p.id);
  const wires = ids.map((a, i) => { const b = ids[(i + 1) % ids.length]; return { id: `${a}|${b}`, joined: joined ? joined.has([a, b].sort().join('|')) : true }; });
  const hidden = new Set(solved ? [] : [askedReadout(node.act)].filter(Boolean));
  return {
    node: nodeId, lang, case: k.id, parts, wires, readouts: readoutsOf(lesson, node, k, sim, hidden, lang),
    ledger: node.shows?.ledger ? ledgerLines(lesson, k, lang) : null, caption: say(lesson, lang, 'caption'),
    focus: [...focus], act: formOf(node.act),
  };
}

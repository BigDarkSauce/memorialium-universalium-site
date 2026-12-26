/**
 * Pattern A6: what one node puts on the sheet. Pure. The ring is the model's own: its stations are the carrier
 * and what each step hands the next; every station and step keeps its place from the first node (not yet shown,
 * a pencil outline). A node shows what it and every node it rests on show, its own part in focus. An order asked
 * from memory hides the steps' names until it is answered; a worked ring (a fault pick) shows its own counts.
 *
 *   compile(lesson)                                       -> { id, view: 'figure', ancestors }
 *   stateFor(lesson, compiled, nodeId, { lang, solved })  -> the state figure.js draws
 *   ringOf(model) -> { stations: [speciesId], arcs: [{ step, from, to, feeds }] }
 */
import { indexReason } from '../../core/reason/index.js';
import { chainOf, ledgerOf } from './model.js';
import { formOf } from './acts.js';

export const ID = 'A6';
export const TITLE = 'cyclic pathway';
export class PatternError extends Error {
  constructor(code, message) { super(message); this.name = 'PatternError'; this.code = code; }
}

const list = (v) => (Array.isArray(v) ? v : []);

export function compile(lesson) {
  if (lesson?.pattern?.id !== ID) throw new PatternError('pattern-mismatch', `this lesson's pattern is "${String(lesson?.pattern?.id)}", not "${ID}"`);
  if (!chainOf(lesson.model ?? {})) throw new PatternError('pattern-model', 'the lesson has no mu-cycle/1 ring');
  const ix = indexReason(lesson.reason);
  const ancestors = Object.fromEntries(list(lesson.reason.nodes).map((n) => [n.id, [...ix.ancestors(n.id)]]));
  return Object.freeze({ id: ID, title: TITLE, view: 'figure', ancestors, stageSpec: null, lifts: [] });
}

/** The stations round the ring and the step between each pair; a step's feeds are what it takes from outside. */
export function ringOf(model) {
  const chain = chainOf(model);
  const step = (id) => list(model.steps).find((s) => s.id === id);
  const stations = [model.carrier];
  for (const id of chain.slice(0, -1)) {
    const next = step(chain[chain.indexOf(id) + 1]);
    stations.push(list(step(id).out).find((o) => list(next.in).some((x) => x.species === o.species)).species);
  }
  const arcs = chain.map((id, i) => ({ step: id, from: stations[i], to: stations[(i + 1) % stations.length], feeds: list(step(id).in).filter((x) => x.species !== stations[i]) }));
  return { stations, arcs };
}

const say = (lesson, lang, key) => lesson.strings?.[lang]?.[key] ?? lesson.strings?.en?.[key] ?? key;
const fill = (t, vars) => String(t).replace(/\{(\w+)\}/g, (_, k) => String(vars[k] ?? ''));
const labelOf = (x, lang) => x?.label?.[lang] ?? x?.label?.en ?? x?.id;
const shortOf = (x, lang) => x?.short?.[lang] ?? x?.short?.en ?? labelOf(x, lang);

function ledgerLines(lesson, model, lang) {
  const l = ledgerOf(model, model.basis);
  const sp = (id) => list(model.species).find((s) => s.id === id);
  const items = (o, of) => Object.entries(o).filter(([, v]) => v > 0).map(([k, v]) => `${shortOf(of(k), lang)} ×${v}`).join(', ');
  return [
    `${say(lesson, lang, 'ledger.in')} ${items(l.fed, sp)}`,
    `${say(lesson, lang, 'ledger.out')} ${items(l.made, sp)}`,
    `${say(lesson, lang, 'ledger.spent')} ${items(l.uses, (id) => list(model.currencies).find((c) => c.id === id))}`,
  ];
}

/**
 * The focal station of a node's question: the last station its nodes put in focus (what the question ends on),
 * else the carrier. One per question, so it does not wander from node to node.
 */
export function focalOf(lesson, node, stations) {
  const named = list(lesson.reason.nodes).filter((n) => n.question === node?.question).flatMap((n) => list(n.shows?.focus)).filter((id) => stations.includes(id));
  return `st.${named.at(-1) ?? stations[0]}`;
}

/**
 * The station the product leaves the ring from (cycle-ring draws a leave mark only at a station): the product's
 * own station when it is one (the Calvin cycle's G3P), else the station whose step releases it (a rhodium cycle's
 * alkane comes off the alkyl hydride complex in reductive elimination).
 */
function leaveStationOf(model, stations, arcs, madeId) {
  if (stations.includes(madeId)) return madeId;
  const arc = arcs.find((a) => list(list(model.steps).find((s) => s.id === a.step)?.out).some((o) => o.species === madeId));
  return arc?.from ?? null;
}

/**
 * @returns {{ node, lang, stations, arcs, leave, ledger, focus: string[], act: string|null, focal: string }}
 */
export function stateFor(lesson, compiled, nodeId, { lang = 'en', solved = false } = {}) {
  const nodes = list(lesson.reason.nodes);
  const node = nodes.find((n) => n.id === nodeId);
  if (!node) throw new PatternError('pattern-node', `no node "${nodeId}"`);
  const upto = [...compiled.ancestors[nodeId], nodeId].map((id) => nodes.find((n) => n.id === id));
  const form = formOf(node.act);
  const working = form === 'fault' ? node.act.working ?? {} : {};
  const model = { ...lesson.model, steps: list(lesson.model.steps).map((s) => ({ ...s, ...(working[s.id] ?? {}) })) };
  const { stations, arcs } = ringOf(lesson.model);
  const shownSteps = new Set(upto.flatMap((n) => list(n.shows?.steps)));
  const focus = new Set(list(node.shows?.focus));
  const produced = (sid) => list(model.steps).reduce((t, s) => t + list(s.out).filter((o) => o.species === sid).reduce((a, o) => a + o.n, 0), 0);
  const sp = (id) => list(model.species).find((s) => s.id === id);
  const stationShown = (sid) => arcs.some((a) => shownSteps.has(a.step) && (a.from === sid || a.to === sid));
  const hideNames = form === 'order' && !solved;
  const cur = (s) => Object.entries(s.uses ?? {}).map(([c, n]) => `${shortOf(list(model.currencies).find((x) => x.id === c), lang)} ×${n}`).join(' · ');
  // A step the learner's act at this node brought (shown by it, or its order rebuilt) has run: its trail stays.
  const brought = new Set([...list(node.shows?.steps), ...(form === 'order' && solved ? list(node.act.steps) : [])]);
  const made = ledgerOf(model, model.basis).made;
  const madeId = Object.keys(made)[0] ?? null;
  const leaveAt = madeId ? leaveStationOf(model, stations, arcs, madeId) : null;
  return {
    node: nodeId, lang, act: form, title: say(lesson, lang, 'figure.title'),
    // The beads draw the same two numbers as the count's words: molecules made per turn of the basis, element atoms each.
    stations: stations.map((sid) => ({ id: `st.${sid}`, label: labelOf(sp(sid), lang), count: fill(say(lesson, lang, 'station.count'), { n: produced(sid), c: sp(sid)?.atoms?.[model.element] ?? 0 }), beads: { n: produced(sid), c: sp(sid)?.atoms?.[model.element] ?? 0 }, shown: stationShown(sid), focus: focus.has(sid) })),
    arcs: arcs.map((a) => {
      const s = list(model.steps).find((x) => x.id === a.step);
      return { id: a.step, label: labelOf(s, lang), uses: cur(s), feed: a.feeds.map((f) => `+ ${shortOf(sp(f.species), lang)} ×${f.n}`).join(', '), shown: shownSteps.has(a.step), focus: focus.has(a.step), hidden: hideNames, ran: shownSteps.has(a.step) && !hideNames && brought.has(a.step) };
    }),
    leave: leaveAt ? { at: `st.${leaveAt}`, text: fill(say(lesson, lang, 'leave.text'), { what: shortOf(sp(madeId), lang), n: made[madeId] }), shown: upto.some((n) => n.shows?.leave === true), focus: focus.has('leave'), ran: node.shows?.leave === true } : null,
    focal: focalOf(lesson, node, stations),
    ledger: { shown: upto.some((n) => n.shows?.ledger === true), focus: focus.has('ledger'), title: fill(say(lesson, lang, 'ledger.title'), { n: model.basis }), lines: ledgerLines(lesson, model, lang) },
    focus: [...focus],
  };
}

// What the run page does when the learner moves: pick a node on the map, pass a gate, enter, leave, go back
// in where they left, finish a node whose last verdict was interrupted, and start a new expedition. Items are
// play-answer.js's, the end of an encounter play-resolve.js's. Every act is logged in the run record first,
// so a reload resumes at the exact beat. State lives in `cx.s`; drawing is cx.draw's.
import { stateOf } from '../../core/learn/index.js';
import {
  positionOf, nextNodes, pendingResolve, openRepairs, toolsHeld, sealedOf, campItems, startGate, stepGate, proveItems, detourItems,
  startEncounter, stepEncounter, generateRun, hashText, journalAfter,
} from '../../core/run/index.js';
import { createBase } from './play-base.js';
import { createAnswer } from './play-answer.js';
import { createResolve } from './play-resolve.js';

export function createPlay(cx) {
  const { s, store, clock } = cx;
  const base = createBase(cx);
  const { log, save, nodeById, rank } = base;
  const resolver = createResolve(cx, base);
  const answer = createAnswer(cx, base, resolver);

  /** A fresh run for the chapter: its seed from the chapter and how many runs it has had. */
  function newRun(lesson) {
    const runs = s.campaign.bosses.filter((b) => b.lesson === lesson.id).length;
    const run = generateRun({ lesson: lesson.lesson, catalog: lesson.entries, events: store.events(), now: clock.now(), seed: hashText(`${lesson.id}:${runs}`), repairs: openRepairs(s.campaign) });
    return { format: 'mu-run-record/1', run, log: [] };
  }

  /** A stored run is kept only when every item it asks is still in the chapter's catalogue. */
  const usable = (record) => record && [...record.run.rows.flat(), ...record.run.sealed].every((n) => n.items.every((it) => cx.byEntry.has(it.entry)));

  function resumeOrStart(lesson) {
    s.lesson = lesson;
    const stored = cx.stores.run(lesson.id);
    // A map not yet set foot on is drawn again on opening: a repair that has ripened since, or what is due, is on it.
    s.record = usable(stored) && stored.log.length > 0 ? stored : newRun(lesson);
    save();
    const pos = positionOf(s.record);
    s.node = pos.node ? (pos.def ?? nodeById(pos.node)) : null;
    s.enc = pos.encounter;
    s.gate = null;
    // Inside a gate's prove-out or detour when the page was left: the gate and its host come back with it.
    if (s.node?.door) {
      s.host = nodeById(s.node.of);
      s.gate = stepGate(startGate({ ...s.host.gate, open: false }), { type: s.node.door });
    }
    // Every item answered and the page left during the last verdict: the node is finished first.
    if (pendingResolve(s.record)) { resolver.resolve(); return; }
    if (s.enc && s.enc.phase === 'item') answer.beginItem(); else { s.phase = 'map'; cx.draw(); }
  }

  /** A gate stands while the previous question's answer has not been shown by the learner and was not opened in this run. */
  function gateClosed(node) {
    if (!node.gate) return false;
    if (positionOf(s.record).gatesOpen.includes(node.id)) return false;
    return rank(stateOf(store.events(), node.gate.target, clock.now()).state) < rank('shown');
  }

  /** Back into the node the learner stands in: re-entered after a leave, finished if its last verdict was interrupted. */
  function goBackIn(pos, id) {
    s.node = pos.def ?? nodeById(id);
    if (pos.encounter.phase === 'resolved') { s.enc = pos.encounter; resolver.resolve(); return; }
    if (pos.encounter.phase === 'left' || pos.encounter.phase === 'brief') { log({ type: 'enter', node: id, ...(s.node.of ? { def: s.node } : {}) }); s.enc = stepEncounter(pos.encounter, { type: 'enter' }); } else s.enc = pos.encounter;
    answer.beginItem();
  }

  function pick(id) {
    if (s.phase !== 'map' || s.busy) return;
    const pos = positionOf(s.record);
    if (pos.node === id && pos.encounter) { goBackIn(pos, id); return; }
    const node = nodeById(id);
    const sealed = s.record.run.sealed.find((n) => n.id === id);
    // A sealed node opens only with its tool held: the map draws it so, and the move is refused here too.
    if (sealed && !sealedOf({ sealed: [sealed] }, toolsHeld(s.campaign))[0].open) return;
    if (!node || !(nextNodes(s.record).includes(id) || sealed)) return;
    if (gateClosed(node)) { s.node = node; s.gate = startGate({ ...node.gate, open: false }); s.phase = 'gate'; cx.draw(); return; }
    s.node = node.kind === 'camp' ? campDef(node) : node;
    s.phase = 'brief';
    cx.draw();
  }

  function campDef(node) {
    const camp = campItems({ events: store.events(), catalog: s.lesson.entries, now: clock.now(), session: store.session(), repairs: openRepairs(s.campaign) });
    s.campMore = camp.more;
    return { ...node, of: node.id, items: camp.items.map((it) => ({ ...it })) };
  }

  function door(which) {
    if (s.phase !== 'gate') return;
    const host = s.node;
    s.gate = stepGate(s.gate, { type: which });
    const stageIndex = host.gate.stage;
    const seed = hashText(`${host.id}:${which}:${s.record.log.length}`);
    const items = which === 'prove'
      ? proveItems(s.record.run, s.lesson.entries, stageIndex, seed).map(({ production, ...it }) => it)
      : detourItems(s.record.run, s.lesson.entries, stageIndex, seed);
    s.host = host;
    s.node = { id: `${host.id}:${which}`, of: host.id, row: host.row, col: host.col, kind: 'inspect', stage: stageIndex, items, estMs: 0, door: which };
    s.phase = 'brief';
    cx.draw();
  }

  function enter() {
    if (s.phase !== 'brief') return;
    const pos = positionOf(s.record);
    log({ type: 'enter', node: s.node.id, ...(s.node.of ? { def: s.node } : {}) });
    s.enc = pos.node === s.node.id && pos.encounter ? stepEncounter(pos.encounter, { type: 'enter' }) : stepEncounter(startEncounter(s.node), { type: 'enter' });
    if (s.enc.phase === 'resolved') { resolver.resolve(); return; }
    answer.beginItem();
  }

  function leave() {
    if (!['brief', 'item', 'feedback', 'gate'].includes(s.phase) || s.asking) return;
    if (s.enc && s.enc.phase === 'item') log({ type: 'leave', node: s.node.id });
    s.phase = 'map';
    cx.draw();
  }

  function newExpedition() {
    cx.stores.dropRun(s.lesson.id);
    resumeOrStart(s.lesson);
  }

  /** The end screen: the learner picks one question to come back to; it is kept in the journal. */
  function chooseQuestion(entry) {
    if (s.phase !== 'end' || !cx.byEntry.has(entry)) return;
    s.journal = journalAfter(s.journal, { type: 'question', entry, at: clock.now() });
    s.chosen = entry;
    save();
    cx.draw();
  }

  /** On the map: the next node of the suggested route among those open, else the first open one; null when the route is done. */
  function suggestedNext() {
    const open = nextNodes(s.record);
    if (positionOf(s.record).visited.includes(s.record.run.rows.at(-1)[0].id)) return null;
    return open.find((id) => s.record.run.suggested.includes(id)) ?? open[0] ?? null;
  }

  function primary() {
    if (s.phase === 'map') { const id = suggestedNext(); if (id) pick(id); else newExpedition(); return; }
    if (s.phase === 'gate') { door(s.gate.failedProve ? 'detour' : 'prove'); return; }
    if (s.phase === 'brief') enter();
    else if (s.phase === 'item') answer.check();
    else if (s.phase === 'feedback') answer.afterFeedback();
    else if (s.phase === 'resolved') resolver.onwards();
    else if (s.phase === 'end') newExpedition();
  }

  return Object.freeze({
    handlers: answer.handlers, resumeOrStart, pick, door, enter, primary, leave, takeHint: answer.takeHint, newExpedition, chooseQuestion,
    ask: base.ask, suggestedNext, nodeById, campDef,
  });
}

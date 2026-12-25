/**
 * What the learner can do in a lesson room, as functions of the room (`r`, built in room-core.js).
 * Each act either moves to another address or appends events to the ledger; none draws anything
 * itself. Also: what window.__mu.state reports while a room is open.
 */
import { courseRoute } from './route.js';
import { toast, messageOf } from './dom.js';
import { gateStatus, isComplete, inkOf, valuesOf, variablesOf } from './model/gate.js';
import { computedOnScene } from './room-scene.js';
import { recordPrediction, recordCheck, recordSkip, nameBranch, removeBranch, linkObject, unlinkObject } from '../core/store/ledger.js';

const now = () => Date.now();

/**
 * Acts of the rail: moving between steps, committing or skipping a prediction, answering.
 * @param {object} r the room
 * @returns {Record<string, Function>}
 */
export function stepActs(r) {
  const { unit, lesson, s } = r;
  const reink = () => r.stage.setInk(inkOf(lesson, r.book(), unit, s.index));
  return {
    goto: r.go,
    next: () => r.go(s.index + 1),
    back: () => r.go(s.index - 1),
    leave: () => r.app.go(courseRoute(r.course)),
    replay: () => { const tl = r.stage.timeline; if (!tl) return; s.motionEnded = false; tl.seek(0); tl.play(); r.refreshRail(); },
    commit: (st, choice, confidence) => r.write((l) => recordPrediction(l, { unit, step: st.id, choice, confidence, at: now() })).then(reink),
    skipPredict: (st) => r.write((l) => recordSkip(l, { unit, step: st.id, gate: 'predict', at: now() })).then(() => { if (s.lock) r.enter(s.index, r.routeNow()); else reink(); }),
    answer: (st, choice) => r.write((l) => recordCheck(l, { unit, step: st.id, ask: st.ask.kind === 'transfer' ? 'transfer' : 'check', choice, correct: choice === st.ask.answer, at: now() })),
    explain: (st, text) => r.write((l) => recordCheck(l, { unit, step: st.id, ask: 'explain', text, at: now() })),
    skipAsk: (st) => r.write((l) => recordSkip(l, { unit, step: st.id, gate: st.ask.kind, at: now() })).then(() => r.go(s.index + 1)),
    showSources: () => { r.margin.open('sources'); r.refreshMargin(); r.sync(); },
    dismissCost: () => { s.cost = null; s.note = null; r.refreshRail(); },
  };
}

/**
 * Acts of the lower fixtures: variables, branches, selection, links and notes.
 * @param {object} r the room
 * @returns {Record<string, Function>}
 */
export function fixtureActs(r) {
  const { unit, s } = r;
  const instrument = () => r.instrumentOf(r.shown());
  const canonical = () => valuesOf(instrument(), r.shown().show.view);
  const leave = (overrides, branch, animate) => { s.overrides = overrides; s.branch = branch; s.showCanon = false; r.present(animate); };
  return {
    set(name, value, live) {
      const next = { ...s.overrides, [name]: value };
      if (canonical()[name] === value) delete next[name];   // back on the canonical value
      leave(next, null, false);
      if (!live) r.refresh();
    },
    canonical() { leave({}, null, true); r.refresh(); },
    saveBranch(name) {
      const values = { ...canonical(), ...s.overrides };
      if (Object.keys(values).length === 0) { toast('This instrument has no variables, so there is nothing to save as a branch.'); return; }
      r.write((l) => nameBranch(l, { unit, instrument: instrument().id, name, values, step: r.step().id, at: now() })).then(() => { s.branch = name; r.refreshFixtures(); });
    },
    loadBranch(branch) {
      const known = new Set(variablesOf(instrument()).map((v) => v.name));
      leave(Object.fromEntries(Object.entries(branch.values).filter(([name]) => known.has(name))), branch.name, true);
      r.refresh();
    },
    removeBranch: (branch) => r.write((l) => removeBranch(l, { unit, instrument: branch.instrument, name: branch.name, at: now() })),
    select: (id) => r.select(id, false),
    link(objectId, claimId, note) {
      const inst = instrument();
      if (claimId) return r.write((l) => linkObject(l, { unit, object: { instrument: inst.id, id: objectId }, target: { claim: claimId }, note: note || undefined, at: now() }));
      if (!note) { toast('Choose a claim to link, or write a note to keep.'); return undefined; }
      r.notes[`${unit}/${inst.id}/${objectId}`] = note;
      return r.app.saveNotes(r.course, r.notes).then(() => r.refreshFixtures(), (err) => toast(`The note could not be kept: ${messageOf(err)}`));
    },
    unlink: (link) => r.write((l) => unlinkObject(l, { unit, object: link.object, target: link.target, at: now() })),
  };
}

/**
 * The room as window.__mu.state reports it: every field is read live.
 * @param {object} r the room
 * @returns {object}
 */
export function liveState(r) {
  const { s, unit, lesson, stage } = r;
  const step = () => r.step();
  const state = {
    view: 'room', loading: false, course: r.course, unit, lesson: lesson.id, grammar: lesson.grammar, steps: lesson.steps.length,
    get step() { return s.index; },
    get stepId() { return step()?.id ?? null; },
    get phase() { return step()?.phase ?? null; },
    get locked() { return Boolean(s.lock); },
    get gate() { return step() ? gateStatus(r.book(), unit, step().id).status : 'open'; },
    get ask() { return step()?.ask?.kind ?? null; },
    get ink() { return stage.figure.dataset.ink ?? 'wash'; },
    get renderer() { return stage.renderer; },
    get sides() { return stage.sides; },
    get instrument() { return stage.instrument?.id ?? null; },
    get kind() { return stage.instrument?.kind ?? null; },
    get canPop() { return stage.canPop; },
    get panel() { return r.margin.panel; },
    get selection() { return s.selection; },
    get values() { return { ...s.overrides }; },
    get branch() { return s.branch; },
    get pop() { return stage.pop; },
    get scene() { return stage.scene; },
    get sceneVars() { return { ...stage.sceneVars }; },
    /** What the step's ask.computed comes to on the scene as the learner has set it (null: no such ask, or it reads the instrument only). */
    get sceneComputed() { return computedOnScene(step()?.ask, stage.sceneValues); },
    get t() { return stage.timeline?.t ?? 0; },
    get duration() { return stage.timeline?.duration ?? 0; },
    get playing() { return Boolean(stage.timeline?.playing); },
    get complete() { return Boolean(step()) && !s.lock && isComplete(step(), { ledger: r.book(), unit, motionEnded: s.motionEnded || (stage.timeline?.duration ?? 0) <= 0 }); },
    get events() { return r.book().events.length; },
  };
  // the scene's handle, for checks in a browser (not listed: it is not plain data)
  Object.defineProperty(state, 'sceneHandle', { enumerable: false, get: () => stage.sceneHandle });
  return state;
}

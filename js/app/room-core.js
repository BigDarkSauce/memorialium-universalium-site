/**
 * The engine of a lesson room, the same for every grammar. It turns an address (step, pop, t,
 * panel, sel) into what is on the stage, the rail and the margin, and turns what the learner does
 * into ledger events and a new address. Rules live in model/gate.js; this file only wires them.
 *
 *   - a predict step locks the reveal that answers it until a prediction with a confidence is
 *     committed, or the learner skips it (the skip is logged)
 *   - reveals are recorded by kind; a pending prediction is settled when its reveal is shown
 *   - a step with motion completes when its timeline ends; one with a question when it is
 *     answered; the learner can always go on, go back, replay or leave
 */
import { courseRoute, stepRoute } from './route.js';
import { h, fill, toast, messageOf } from './dom.js';
import { createStage } from './room-stage.js';
import { createTransport } from './room-transport.js';
import { renderRail } from './room-rail.js';
import { renderFixtures } from './room-inspect.js';
import { createMargin } from './panels.js';
import { lessonText } from './model/lesson-text.js';
import { stringsFor } from './model/strings.js';
import { stepActs, fixtureActs, liveState } from './room-acts.js';
import { lookOutside, intentsOf } from './lookup.js';
import { hashWithVars, sceneBranch } from './room-scene.js';
import { focusBefore, focusPlan, applyFocus, keepFocus } from './room-focus.js';
import {
  ROOMS, COMPARE_MODES, nextCompare, roomOf, clampStep, lockOn, popPlan, answersAt, nextUnit, gateStatus, askStatus, revealSeen, completionOf, isComplete, inkOf, phaseStrip, hookAt, viewWith, valuesOf, differs,
} from './model/gate.js';
import { resolvePrediction, recordReveal, branchesOf, linksOf, nameBranch } from '../core/store/ledger.js';

const END_EVENTS = new Set(['end', 'done', 'complete', 'finished']);
// A contrast opens on ONE state at full size, the misconception, with the choice in plain sight above
// the stage (and the C key): two plates do not fit side by side at a readable size on a laptop, and a
// stack whose second half is off screen reads as one plate. "Both" is the stacked view, by choice.
const COMPARE_ORDER = COMPARE_MODES;

function skeleton(held, lesson, room, app, t) {
  const grammar = Object.hasOwn(ROOMS, lesson.grammar) ? lesson.grammar : 'inquiry';
  const pips = h('ol.mu-pips', { 'aria-label': t('room.steps') });
  const count = h('span.mu-room__count');
  const stageHost = h('div.mu-room__stage', { role: 'region', 'aria-label': room.stage });
  const transportHost = h('div.mu-room__transport');
  const stepBox = h('div.mu-rail__step', { 'aria-live': 'polite' });
  const fixtures = h('div.mu-rail__fixtures');
  const marginHost = h('aside.mu-room__margin', { 'aria-label': t('margin.label') });
  const text = h('div.mu-visually-hidden', { id: 'mu-lesson-text', role: 'region', 'aria-label': t('text.label') });
  const root = h('div.mu-room', { dataset: { margin: 'folded', grammar: lesson.grammar, tone: room.tone } },
    h('header.mu-room__head', null,
      h('a.mu-room__back', { href: app.href(courseRoute(held.course.id)), dataset: { act: 'leave' } }, t('room.back')),
      // the whole of both names is always to hand: the head wraps them before it cuts them, and a cut line still says them on hover
      h('span.mu-room__where', { title: `${held.course.title}: ${lesson.title}` }, h('b', null, held.course.title), h('span.mu-room__lesson', null, lesson.title)),
      h('span.mu-chip.mu-room__kind', { title: room.motto }, t.lang === 'en' ? `${room.name} · ${lesson.grammar}` : t(`room.${grammar}`)), pips, count),
    stageHost, transportHost,
    h('aside.mu-room__rail', { 'aria-label': t('room.rail') }, stepBox, fixtures),
    marginHost, text);
  return { root, pips, count, stageHost, transportHost, stepBox, fixtures, marginHost, text };
}

/**
 * Build a room for a validated lesson.
 * @param {object} app the app context
 * @param {{ course: object, source: object, outline: object, ext: object, book: object }} held
 * @param {string} unit unit id, or "capstone"
 * @param {object} lesson a validated mu-lesson/1
 * @param {HTMLElement} host
 * @param {{ cost?: string, note?: object|null, storedCost?: string, reauthor?: { label: string, run: () => void }|null }} made
 *   what authoring reported if it just ran, the cost kept from an earlier run, and how to author the lesson again
 * @returns {Promise<{ apply: (route: object) => void, destroy: () => void }>}
 */
export async function buildRoom(app, held, unit, lesson, host, made = {}) {
  const course = held.course.id;
  const room = roomOf(lesson.grammar);
  // the room's own words follow the language of the document (model/strings.js: en and ru, others read English)
  const t = stringsFor(held.source.lang);
  const el = skeleton(held, lesson, room, app, t);
  fill(host, el.root);
  const claims = new Map(lesson.claims.map((c) => [c.id, c]));
  const unitWord = held.source.unit === 'slide' ? t('unit.sl') : t('unit.p');
  const POP_WAITS = t('pop.waits');
  const COMPARE_TABS = COMPARE_ORDER.map((key) => [key, t(`compare.${key}`)]);
  // read together: the room is under the veil until it is built, so every wait here is blank paper
  const [notes, lookupsKept] = await Promise.all([app.notesOf(course).catch(() => ({})), app.lookupsOf(course, unit).catch(() => [])]);
  let lookups = lookupsKept;
  const onward = nextUnit(held.outline, unit);
  const unitTitles = new Map(held.outline.chapters.flatMap((ch) => ch.units.map((u) => [u.id, u.title])));
  const s = { sceneVars: app.takeAddressVars?.(course, unit) ?? {}, index: -1, overrides: {}, branch: null, compare: COMPARE_ORDER[0], showCanon: false, motionEnded: false, selection: null, lastT: null, pendingPop: null, cost: made.cost ?? null, note: made.note ?? null, offEnd: null, lock: null };

  const book = () => held.book.ledger;
  const step = () => lesson.steps[s.index];
  const instrumentOf = (st) => lesson.instruments.find((i) => i.id === st.show.ref);
  const shown = () => (s.lock ? s.lock.step : step());
  const routeNow = () => stepRoute(course, unit, s.index, { pop: stage.pop >= 0.5 || (Boolean(s.lock) && s.pendingPop === s.index), t: s.lastT, panel: margin.panel, sel: s.selection });
  // the learner's scene sliders ride in the address beside pop and t (room-scene.js): put back after every move of the address
  const stamp = () => {
    const want = hashWithVars(window.location.hash, stage.pop >= 0.5 ? s.sceneVars : null);
    if (want !== window.location.hash) window.history.replaceState(window.history.state ?? null, '', `${window.location.pathname}${window.location.search}${want}`);
  };
  const sync = () => { app.go(routeNow(), { replace: true }); stamp(); };
  const write = (change) => held.book.apply(change).then(() => refresh(), (err) => { toast(`The ledger could not be written: ${messageOf(err)}`); });

  const stage = await createStage(app, el.stageHost, {
    lesson, sourceUnit: held.source.unit, t,
    dock: () => transport.dock,
    // a scene slider let go: the setting is in the address at once and in the ledger as the scene's branch
    onSceneVar: (name, value, vars) => {
      s.sceneVars = { ...vars };
      stamp();
      const record = sceneBranch(lesson.scene, unit, step()?.id ?? null, vars, Date.now());
      if (record) write((l) => nameBranch(l, record));
    },
    onSelect: (id) => select(id, true),
    onEvent: (event) => {
      if (END_EVENTS.has(event.type)) { s.motionEnded = true; refreshRail(); }
      else if ((event.type === 'set' || event.type === 'change') && typeof event.id === 'string' && ['number', 'string', 'boolean'].includes(typeof event.value)) { s.overrides = { ...s.overrides, [event.id]: event.value }; s.branch = null; refreshFixtures(); }
      else if (event.type === 'select' && typeof event.id === 'string') select(event.id, true);
    },
    onTimeline: (tl) => {
      s.offEnd?.();
      s.offEnd = tl && typeof tl.on === 'function' ? tl.on('end', () => { const hadT = s.lastT !== null; s.motionEnded = true; s.lastT = null; refreshRail(); if (hadT) sync(); }) : null;
      transport.bind(tl);
    },
  });
  const transport = createTransport(el.transportHost, {
    onReset: () => { s.overrides = {}; s.branch = null; s.showCanon = false; s.lastT = null; present(true); refresh(); sync(); },
    onCompare: () => {
      if (step().contrast && !s.lock) s.compare = nextCompare(s.compare);
      else s.showCanon = !s.showCanon;
      present(false);
      refresh();
    },
    onPop: (p, done) => { stage.setPop(p); transport.setPop({ available: stage.canPop, value: stage.pop }); if (done) sync(); },
    onSeek: (at) => { s.lastT = at > 0 ? at : null; sync(); },
  }, t);
  const margin = createMargin(el.marginHost, el.root, {
    onToggle: (panel) => { margin.open(panel); refreshMargin(); sync(); },
    onSelect: (id) => select(id, false),
    onLookup: async () => {
      const got = await lookOutside(app, held, unit, lesson);
      lookups = got.ids;
      refreshMargin();
      const failed = got.lanes.length ? ` Some catalogues did not answer (${got.lanes.slice(0, 3).join('; ')}).` : '';
      return got.found ? `${got.found} record${got.found === 1 ? '' : 's'} fetched and kept with this course.${failed}` : `No record was found for these phrases.${failed}`;
    },
  }, t);

  /** Put the current step (or the prediction that locks it) on the stage. */
  function present(animate) {
    const st = shown();
    const inst = instrumentOf(st);
    const ink = s.lock ? 'line' : inkOf(lesson, book(), unit, s.index);
    if (st.contrast && !s.lock && s.compare === 'side') {
      stage.show(inst, [{ key: 'misconception', text: t('compare.misconception'), view: st.contrast.misconception.view }, { key: 'corrected', text: t('compare.corrected'), view: st.contrast.corrected.view }], { animate, ink, step: st.id });
    } else {
      const base = st.contrast && !s.lock ? st.contrast[s.compare].view : st.show.view;
      stage.show(inst, { view: s.showCanon ? base : viewWith(base, s.overrides) }, { animate, ink, step: st.id });
    }
    stage.setModes(st.contrast && !s.lock ? { options: COMPARE_TABS, current: s.compare, label: t('compare.tabs'), hint: t('compare.key'), onPick: (mode) => { s.compare = mode; present(false); refresh(); } } : null);
    stage.select(s.selection);
    transport.refresh();
  }

  function refreshRail() {
    const st = step();
    const hasMotion = (stage.timeline?.duration ?? 0) > 0;
    // the rail is drawn anew: the control that had the focus keeps it
    keepFocus(el.stepBox, () => renderRail(el.stepBox, {
      lesson, room, index: s.index, total: lesson.steps.length, step: st, strip: phaseStrip(lesson, s.index), hook: s.lock ? null : hookAt(lesson, s.index), lock: s.lock,
      answers: st.reveal ? answersAt(lesson, book(), unit, s.index) : [], gate: gateStatus(book(), unit, st.id), ask: askStatus(book(), unit, st.id),
      complete: !s.lock && isComplete(st, { ledger: book(), unit, motionEnded: s.motionEnded || !hasMotion }), hasMotion, claims, unitWord, cost: s.cost, note: s.note, t,
      onward: onward ? { title: onward.title, href: app.href(stepRoute(course, onward.id, 0)) } : null,
    }, handlers));
  }

  function refreshFixtures() {
    const inst = instrumentOf(shown());
    const canonical = valuesOf(inst, shown().show.view);
    renderFixtures(el.fixtures, {
      lesson, instrument: inst, canonical, values: { ...canonical, ...s.overrides }, branches: branchesOf(book(), { unit, instrument: inst.id }), activeBranch: s.branch,
      selection: s.selection, unitTitles, links: linksOf(book(), { unit, instrument: inst.id }), note: s.selection ? notes[`${unit}/${inst.id}/${s.selection}`] ?? '' : '', unitWord,
      off: Boolean(s.lock) || Boolean(step().contrast && s.compare === 'side'), t,
    }, fixtureHandlers);
    const contrast = Boolean(step().contrast) && !s.lock;
    const moved = differs(canonical, s.overrides);
    transport.setCompare({ available: contrast || moved, pressed: contrast ? s.compare !== 'side' : s.showCanon, label: contrast ? t(`compare.say.${s.compare}`) : s.showCanon ? t('compare.say.canon') : t('compare.say.yours') });
    transport.setPop({ available: stage.canPop, value: stage.pop });
  }

  function refreshMargin() {
    margin.update({ lesson, instrument: instrumentOf(shown()), source: held.source, ext: held.ext, ledger: book(), unit, stepClaims: s.lock ? [] : step().claims ?? [], cost: made.cost ?? made.storedCost ?? null, reauthor: made.reauthor ?? null, intents: intentsOf(lesson), lookups });
  }

  function refreshText() {
    // a prediction's answer may be told once its reveal has been seen (or it was skipped); a question's once it is answered
    const told = (st) => { const g = gateStatus(book(), unit, st.id); return st.ask.kind === 'predict' ? g.status === 'skipped' || (g.status === 'committed' && g.outcome !== 'pending') : askStatus(book(), unit, st.id).status === 'answered'; };
    const settled = lesson.steps.filter((st) => st.ask && told(st)).map((st) => st.id);
    fill(el.text, lessonText(lesson, { current: s.index, settled, unitWord: held.source.unit === 'slide' ? t('unit.slide') : t('unit.page'), t }).map((b) => h(b.tag === 'li' ? 'p' : b.tag, { dataset: { step: b.step, li: b.tag === 'li' ? '1' : undefined }, 'aria-current': b.current ? 'step' : undefined }, b.text)));
  }

  function refresh() {
    const onPip = el.pips.contains(document.activeElement);   // the ticks are drawn anew: the focus stays on the row, on the current one
    fill(el.pips, lesson.steps.map((st, i) => h('li', { 'aria-current': i === s.index ? 'step' : undefined, dataset: { done: i < s.index ? '' : undefined } }, h('a', { href: app.href(stepRoute(course, unit, i)), 'aria-label': t('room.stepLink', i + 1, st.title), title: st.title }))));
    if (onPip) el.pips.querySelector(`li:nth-child(${s.index + 1}) a`)?.focus({ preventScroll: true });
    el.count.textContent = t('room.count', s.index + 1, lesson.steps.length);
    refreshRail();
    refreshFixtures();
    refreshMargin();
    refreshText();
  }

  /** Record what entering a reveal means: the reveal itself, and the outcome of the prediction it answers. */
  function recordArrival(st) {
    if (!st.reveal) return Promise.resolve();
    const pending = (ledger) => answersAt(lesson, ledger, unit, s.index).filter((a) => a.gate.status === 'committed' && a.gate.outcome === 'pending');
    if (revealSeen(book(), unit, st.id) && pending(book()).length === 0) return Promise.resolve();
    return write((ledger) => {
      let next = ledger;
      if (!revealSeen(next, unit, st.id)) next = recordReveal(next, { unit, step: st.id, reveal: st.reveal, at: Date.now() });
      for (const a of pending(next)) next = resolvePrediction(next, { unit, step: a.step.id, correct: a.gate.choice === a.step.ask.answer });
      return next;
    });
  }

  function enter(index, route) {
    const moved = s.index !== -1 && s.index !== index;
    const had = moved ? focusBefore(document.activeElement, el.root) : null;   // the control pressed keeps the focus
    s.index = index;
    s.overrides = {};
    s.branch = null;
    s.showCanon = false;
    s.compare = COMPARE_ORDER[0];
    s.motionEnded = false;
    s.lastT = null;
    s.lock = lockOn(lesson, book(), unit, index);
    present(moved);
    const st = step();
    // a pop-out asked for while a prediction locks the step is kept (in the room and in the address) and answered
    // when the step opens: after the gate is skipped here, or when the reader comes back from committing it
    const plan = popPlan({ routePop: route.pop === 1, pending: s.pendingPop === index, locked: Boolean(s.lock), authored: st.show.view?.pop === 1, canPop: stage.canPop, sides: stage.sides });
    if (plan.pending) s.pendingPop = index; else if (s.pendingPop === index) s.pendingPop = null;
    const wantPop = plan.pop;
    stage.setPop(wantPop);
    // a pop-out that was asked for (by the address, or by the step itself) and cannot be given is refused aloud, with the
    // instrument's own reason (a contrast shown two-up is the one case where the step's own pop is passed over in silence)
    stage.notePop(plan.say === 'waits' ? POP_WAITS : plan.say === 'refusal' ? stage.popRefusal : null);
    const tl = stage.timeline;
    if (tl && tl.duration > 0 && !s.lock) {
      if (stage.holding && route.t === null) { /* the first build waits for the room to arrive, then is written on (room-stage.js) */ }
      else if (route.t !== null) { tl.pause(); s.lastT = Math.min(route.t, tl.duration); tl.seek(s.lastT); }
      else if (app.reducedMotion) { tl.pause(); tl.seek(tl.duration); s.motionEnded = true; }
      else if (st.show.view?.play && !moved) { tl.seek(0); tl.play(); }   // entered by its address: the step's one dominant action still plays
      else if (!tl.playing && tl.t < tl.duration - 1e-6) tl.play();
      else if (!tl.playing) s.motionEnded = true;
    } else if (completionOf(st) === 'motion') s.motionEnded = true;
    refresh();
    if (!s.lock) recordArrival(st);
    if (moved) applyFocus(focusPlan(had, index), el.stepBox, el.root);
    // the address keeps only what is on screen: a pop-out that was not given and a time the step does not have are dropped
    if ((wantPop || plan.pending ? 1 : 0) !== (route.pop ? 1 : 0) || (route.t !== null && s.lastT !== route.t)) sync();
  }

  function select(id, fromStage) {
    const next = id ?? null;
    if (next === s.selection) return;
    s.selection = next;
    if (!fromStage) stage.select(next);
    refreshFixtures();
    sync();
  }

  // the scene stays up from step to step: it is the lesson's, and each step plays its part of it
  const go = (i) => { app.go(stepRoute(course, unit, clampStep(lesson, i), { pop: stage.pop >= 0.5 })); stamp(); };
  // the room, as its acts and its test hook see it (room-acts.js)
  const r = { app, held, course, unit, lesson, s, notes, stage, margin, book, step, shown, instrumentOf, present, refresh, refreshRail, refreshFixtures, refreshMargin, write, sync, select, enter, go, routeNow };
  stage.setSceneVars(s.sceneVars);
  const handlers = stepActs(r);
  const fixtureHandlers = fixtureActs(r);
  app.state = liveState(r);

  const onKey = (event) => {
    // C turns a contrast to its next state from anywhere but a text field: also right after a tab was clicked,
    // when the focus is on that tab (event.code, so the key works on a Cyrillic layout too)
    if (event.code === 'KeyC' && !event.defaultPrevented && !event.altKey && !event.ctrlKey && !event.metaKey && step().contrast && !s.lock
      && !event.target.closest?.('input, textarea, select, [contenteditable]')) {
      event.preventDefault();
      s.compare = nextCompare(s.compare);
      present(false);
      refresh();
      return;
    }
    if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.target.closest?.('input, textarea, select, button, a, summary, dialog, [role="button"], [contenteditable], .mu-room__stage')) return;
    if (event.key === 'ArrowRight' && s.index < lesson.steps.length - 1 && !(step().ask?.kind === 'predict' && gateStatus(book(), unit, step().id).status === 'open')) handlers.next();
    else if (event.key === 'ArrowLeft' && s.index > 0) handlers.back();
    else if (event.key === ' ' && stage.timeline?.duration > 0) { event.preventDefault(); if (stage.timeline.playing) stage.timeline.pause(); else stage.timeline.play(); }
    else if (event.key === 'Escape' && margin.panel) { margin.open(null); sync(); }
  };
  document.addEventListener('keydown', onKey);

  return {
    apply(route) {
      // sliders named by the address (a link opened, Back pressed) are the scene's; an address without them leaves it as it is
      const named = app.takeAddressVars?.(course, unit) ?? {};
      if (Object.keys(named).length > 0) { s.sceneVars = named; stage.setSceneVars(named); }
      const index = clampStep(lesson, route.step);
      if (index !== route.step) { app.go(stepRoute(course, unit, index, route), { replace: true }); return; }
      if (index !== s.index) enter(index, route);
      else {
        const tl = stage.timeline;
        const t = route.t !== null && tl && tl.duration > 0 && !s.lock ? Math.min(route.t, tl.duration) : null;
        if (t !== null && !tl.playing && Math.abs(tl.t - t) > 0.01) { tl.seek(t); s.lastT = t; }
        if (route.t !== null && t !== route.t) sync();   // a time this step does not have leaves the address
        if (s.lock) {
          // the step is still locked: the request is only remembered, or forgotten when the address drops it
          const want = route.pop === 1;
          if (want !== (s.pendingPop === s.index)) { s.pendingPop = want ? s.index : null; stage.notePop(want ? POP_WAITS : null); }
        } else if ((route.pop ? 1 : 0) !== (stage.pop >= 0.5 ? 1 : 0) && stage.canPop) { stage.setPop(route.pop); transport.setPop({ available: true, value: stage.pop }); }
        else if (route.pop && !stage.canPop && !s.lock) { stage.notePop(stage.popRefusal); sync(); }
      }
      if (route.panel !== margin.panel) { margin.open(route.panel); refreshMargin(); }
      stamp();
      if ((route.sel ?? null) !== s.selection) { s.selection = route.sel ?? null; stage.select(s.selection); refreshFixtures(); }
    },
    destroy() {
      document.removeEventListener('keydown', onKey);
      s.offEnd?.();
      stage.timeline?.pause?.();
      transport.destroy();
      stage.destroy();
      el.root.remove();
    },
  };
}

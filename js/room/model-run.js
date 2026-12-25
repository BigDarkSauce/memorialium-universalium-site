// The model while a node runs it: the room keeps the pattern's run state, hands it the learner's
// parameter values through the pattern (never by reaching into the kernel where the pattern offers a way),
// ticks it only while something flows, and draws the run controls only at nodes that run the model.
import { createClock } from './run.js';
import { maybe } from './words.js';
import { stepOneFiring, paramsApplied, withLearnerParams, runsHere, canonicalRun, holdAfter, settleRun } from './run-logic.js';

const READOUT_EVERY = 0.2;     // seconds of model time between redraws of the numbers
const STEP_DT = 0.05;
const STEP_LIMIT_S = 10;       // a step that finds nothing to fire gives up after this much model time
const SEED = 1;

/**
 * @param {object} cx the room's shared context
 * @param {{ onTick: (fv: object) => void }} hooks
 */
export function createModelRun(cx, hooks) {
  const { view, els, lesson, pattern, compiled, lang, t } = cx;
  let run = null;
  let playing = true;
  let since = 0;
  let handedBy = 'none';         // how the learner's parameters reached the run: for the page handle
  const clock = createClock(view, (dt) => tick(dt));
  const unit = lesson.mech?.time?.unit ?? compiled.timeUnit ?? 's';
  // A run that holds itself (samples drawn up to the count its card speaks of) is neither warmed up nor
  // stopped by the room: it starts from what the node before it had drawn, and says itself when it is done.
  const selfHeld = Boolean(cx.kind?.selfHeld);

  /** The learner's settings in the run: by the pattern's own hook where it has one. */
  function hand(r, sv) {
    const params = cx.params();
    if (!r || paramsApplied(r, params)) return r;
    if (typeof pattern.setParams === 'function') {
      const set = pattern.setParams(lesson, compiled, sv, r, params);
      if (paramsApplied(set, params)) { handedBy = 'pattern'; return set; }
    }
    handedBy = 'room';         // a pattern with no way to take them: the room writes them, and says so in its handle
    return withLearnerParams(r, params);
  }
  let origin = 0;                // the model's own time when this node was shown or reset: the readout counts from there
  let shownFor = null;
  const rawTime = (r) => r?.kernelState?.t ?? r?.t ?? 0;
  /** After this much model time at a node the model holds, until the learner asks for more (run-logic.js holdAfter). */
  let holdFor = Infinity;
  let asked = false;             // the learner pressed Play or Step at this node: from then on the run is theirs
  const beginAt = (sv, prev) => hand(pattern.begin(lesson, compiled, sv, prev, { seed: SEED, params: { ...cx.params() } }), sv);
  /**
   * Where a self-held run draws again from: the nearest earlier node of the path that stood at a lower count
   * (begun from nothing, with the lesson's own values: what the learner set here is not that node's to take).
   */
  function before(sv) {
    const q = cx.qs();
    if (!q || !(q.cursor > 0)) return null;
    const here = pattern.begin(lesson, compiled, sv, null, { seed: SEED, params: {} });
    for (let i = q.cursor - 1; i >= 0; i -= 1) {
      const r = pattern.begin(lesson, compiled, cx.core({ ...q, cursor: i, revealed: q.revealed.slice(0, i + 1) }), null, { seed: SEED, params: {} });
      if (!(r?.target >= here?.target)) return r;
    }
    return null;
  }
  function startSelfHeld(sv, prev, again) {
    const at = `${cx.active()}:${sv.card?.node ?? ''}`;
    const fresh = !prev || at !== shownFor;
    const revealed = cx.arrival?.() === 'reveal';
    // Shown again by Back, Forward, a reload or another question: the picture stands at its count.
    const r = again ? beginAt(sv, before(sv)) : beginAt(sv, fresh && !revealed ? null : prev);
    if (fresh) { origin = 0; shownFor = at; asked = false; playing = true; holdFor = Infinity; }
    return cx.reduced ? settleRun(advance, r) : r;
  }
  function start(sv, prev, again = false) {
    if (selfHeld) return startSelfHeld(sv, prev, again);
    const at = `${cx.active()}:${sv.card?.node ?? ''}`;
    const fresh = !prev || at !== shownFor;
    // A node newly shown starts from the lesson's own run (every earlier node for its own warm-up and no
    // longer), not from wherever lingering left the model: its card was checked against that run, so it is true.
    const q = cx.qs();
    const r = fresh && typeof cx.core === 'function' && q
      ? canonicalRun(beginAt, (i) => (i === q.cursor ? sv : cx.core({ ...q, cursor: i, revealed: q.revealed.slice(0, Math.max(0, i) + (i < 0 ? 0 : 1)) })), q.cursor)
      : beginAt(sv, prev);
    // A pause belongs to the node it was pressed at: a node newly shown plays, so a reload and pressing through agree.
    if (fresh) { origin = rawTime(r); shownFor = at; asked = false; playing = true; bank = 0; holdFor = holdAfter(cx.nodeDef(sv.card?.node ?? null)); }
    return r;
  }
  const advance = (r, dt) => pattern.tick(lesson, compiled, r, dt);
  const frameOf = (sv) => pattern.frame(lesson, compiled, sv, { lang, run });
  /** Something runs when the pattern says a stream of tokens is running: only then is the model ticked. */
  const flows = (fv) => Boolean(run) && (fv.running === true || Object.values(fv.tokens ?? {}).some((p) => p?.running === true));
  const timeOf = () => Math.max(0, rawTime(run) - origin);
  /** Held: the node has run for as long as its card speaks of, and the learner has not asked for more. */
  const held = () => !asked && timeOf() >= holdFor;
  // While the figure plays a transition the model waits: two motions at once would hide both.
  const going = () => playing && !cx.reduced && !held() && !cx.viewBusy?.();
  // A node that is the learner's own work is not a run, whatever keeps going under it: no controls there.
  const shownAt = (sv, fv) => Boolean(run) && !cx.quietAt?.(sv.card.node ?? null) && runsHere(compiled, sv.card.node ?? null, sv, flows(fv));

  /**
   * A mechanism's run depends on how its time is cut into ticks (one draw of its generator per tick), so
   * the room never hands it the frame's own time: the time banks up and is spent in equal steps, and the
   * steps stop at the hold. A held model then stands at one state whatever the frames were, which is what
   * a reload shows again.
   */
  let bank = 0;
  function stepFixed(dt) {
    bank += dt;
    while (bank >= STEP_DT && !held()) { run = advance(run, STEP_DT); bank -= STEP_DT; }
    if (held()) bank = 0;
  }

  function tick(dt) {
    if (cx.disposed() || !run) { clock.stop(); return; }
    try {
      if (selfHeld) run = advance(run, dt); else stepFixed(dt);
      since += dt;
      // A run that counts samples is drawn on every frame (each new dot is seen arriving), and its last
      // frame is shown at once; the numbers on the card keep their slower pace.
      const last = selfHeld && run.done === true;
      if (selfHeld && !last && since < READOUT_EVERY) { hooks.onFrame?.(frameOf(cx.core())); return; }
      if (since < READOUT_EVERY && !last) return;
      since = 0;
      const fv = frameOf(cx.core());
      hooks.onTick(fv);
      paint(cx.core(), fv);
      if (!flows(fv) || held()) clock.stop();
    } catch (e) {
      // A rate law that cannot be evaluated where the run has got to: the clock stops and the room, which
      // knows how to put the settings back and say so, draws the node again. Nothing is left ticking.
      clock.stop();
      playing = false;
      hooks.onError?.(e);
    }
  }

  /** The controls stay while the node runs the model, even when nothing can flow just now (in the dark, say). */
  function paint(sv, fv) {
    const shown = shownAt(sv, fv);
    if (shown && flows(fv) && going()) clock.start(); else clock.stop();
    els.run.hidden = !shown;
    if (!shown) return;
    const play = els.run.querySelector('[data-run="play"]');
    play.hidden = cx.reduced;
    // The button says what a press does now. A model that has run as far as its card speaks of is held:
    // "Run on" takes it further as the learner's own experiment. A pile drawn to its count is "Draw again".
    const moving = going() && flows(fv);
    const again = selfHeld && run.done === true;
    const label = moving ? 'run.pause' : again ? 'run.again' : held() ? 'run.on' : 'run.play';
    play.textContent = t(label);
    play.setAttribute('aria-pressed', String(moving));
    play.title = label === 'run.on' || label === 'run.again' ? t(`${label}.why`) : '';
    const shownClock = cx.kind?.clock ? cx.kind.clock(run, origin) : { value: Math.floor(timeOf()), unit };
    els.run.querySelector('[data-run="time"]').textContent = t('run.time', { t: shownClock.value, unit: maybe(t, `unit.${shownClock.unit}`, shownClock.unit) });
  }

  function act(what) {
    if (cx.disposed() || !run) return;
    // Play on a held model means "go on": the run is the learner's own experiment from here.
    // Run on a self-held run that has reached its count draws it again.
    if (what === 'play' && selfHeld && run.done === true) { run = start(cx.core(), null, true); playing = true; cx.update(); return; }
    if (what === 'play') { if (held()) { asked = true; playing = true; } else playing = !playing; }
    if (what === 'step') { asked = true; playing = false; run = stepOneFiring(advance, run, { dt: selfHeld ? STEP_DT / 5 : STEP_DT, maxSeconds: STEP_LIMIT_S }); }
    if (what === 'reset') { run = start(cx.core(), null, true); playing = false; }
    cx.update();
  }

  return {
    /** Called on every state change, before the frame is asked for. */
    sync(sv) { run = start(sv, run); },
    /** The learner changed a parameter: the run carries on with it. */
    reparam() { run = start(cx.core(), run); },
    /** Forget the run altogether: the next sync starts the model afresh, with its clock at the start. */
    reset() { clock.stop(); run = null; shownFor = null; origin = 0; since = 0; playing = true; },
    frameOf, flows, paint, act, going, shownAt,
    /** The figure has come to rest: the run may go on. */
    resume() { if (cx.disposed() || !run) return; const sv = cx.core(); paint(sv, frameOf(sv)); },
    run: () => run,
    time: timeOf,
    stop: () => clock.stop(),
    facts: (fv) => (run && !els.run.hidden ? { t: timeOf(), playing: going(), flowing: flows(fv), fired: Object.values(run.kernelState?.fired ?? {}).reduce((a, b) => a + b, 0), handedBy, unit, ...(Number.isFinite(run.drawn) ? { drawn: run.drawn, target: run.target } : {}) } : null),
  };
}

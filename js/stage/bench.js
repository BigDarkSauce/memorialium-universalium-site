// The assembly and break bench (research note 04, section 11): assemble, probe, break, explain.
//
//   place     pick a part in the tray, then its ghost slot: drag with a forgiving snap radius,
//             click part then slot, or the keyboard (the slots are real buttons)
//   needs     enforced by the core's run(); a refusal always names what is missing
//   verbs     place, join, connect, orient, power, probe: the authored ops, on the assembly sheet
//   readings  evaluated by solve() from core, shown as live gauges with units
//   breaks    the spec owns the predicate; the engine owns the choreography: flare, effect, commit
//             after about 160 ms, degraded state, one-word verdict with the why note
//   recovery  changing the cause (the break clears when its condition is false), or one-click undo
//   complete  read from the state, never from clicks
//   view      what a step shows is a function of its view alone (bench-logic viewPlan): which parts
//             are on the table, which ops are already done, and which the timeline performs
//
// The bench has the same interface as every other instrument view (SPEC section 7).

import { check, init, run } from '../core/check/index.js';
import { timeline } from '../core/time/timeline.js';
import { drive } from '../core/time/driver.js';
import { acquireLook, stageAvailable } from './look.js';
import { benchScene } from './bench-scene.js';
import { inspector } from './inspect.js';
import { trayDrag } from './bench-drag.js';
import { defaultGlyph } from './shapes.js';
import { dropOn, evaluate, reconcile, choreography, isComplete, viewPlan, stateForView, retune, breakFace, verdictWord, ROLE_TONE } from './bench-logic.js';
import { h, buildShell, buildTray, buildSpots, buildSheet, buildGauges, showGauges, showCard, showPill, glyphIcon } from './bench-ui.js';
import { declutter } from './labels.js';

const STEP = 0.7; // seconds per op when the bench demonstrates its own assembly
const HISTORY = 200;
const MAX_NAMES = 8; // SPEC section 8: at most eight labels on stage
const STRIP_BELOW = 1000; // host width, CSS pixels, under which the tray lies along the bottom and the board takes its column
const NARROW_BELOW = 720;
const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);

/**
 * Mount a bench.
 * @param {HTMLElement} host
 * @param {object} instrument a bench instrument that passes check()
 * @param {{ report?: object, reducedMotion?: boolean, onSelect?: (id: string|null) => void,
 *   onEvent?: (e: { type: string, id?: string, value?: unknown }) => void, seed?: string }} [ctx]
 *   events: op, refused, break, repair, complete, undo, inspect, exercise, check (the last two carry the part's Ask)
 * @returns {{ setView: (view: object, opts?: { animate?: boolean }) => void, timeline: import('../core/time/timeline.js').Timeline,
 *   select: (id: string|null) => void, getState: () => object, setState: (s: object) => void, resize: () => void, destroy: () => void }}
 * @throws {TypeError|Error} when the instrument is not a valid bench or the stage cannot run
 */
export function mountBench(host, instrument, ctx = {}) {
  if (!(host instanceof HTMLElement)) throw new TypeError('mountBench: host must be an element');
  if (!isObj(instrument) || instrument.kind !== 'bench') throw new TypeError('mountBench: the instrument must be of kind "bench"');
  const report = ctx.report ?? check(instrument);
  if (!report.ok) throw new Error(`mountBench: the bench does not pass its check: ${report.faults[0]?.message ?? 'unknown fault'}`);
  if (!stageAvailable()) throw new Error('mountBench: this browser has no WebGL; show the bench as its assembly sheet instead');

  const reduced = ctx.reducedMotion === true;
  const seed = `${ctx.seed ?? 'mu'}/${instrument.id}`;
  const emit = (type, id, value) => ctx.onEvent?.({ type, id, value });
  const partOf = (id) => instrument.parts.find((p) => p.id === id) ?? null;
  const glyphOf = (part) => part.glyph ?? defaultGlyph(part.role);
  const nominal = evaluate(instrument, { ...init(instrument), placed: instrument.parts.map((p) => p.id), power: true }).readings;
  const needsProbe = instrument.ops.some((o) => o.verb === 'probe');

  const look = acquireLook();
  const view = look.createView();
  const refs = buildShell(host, instrument);
  refs.stage.prepend(view.canvas);
  const scene = benchScene(instrument, look, view, { seed, reducedMotion: reduced });
  const viewport = h('div', 'mu-bench__viewport');
  refs.card.append(viewport);
  const insp = inspector(viewport, look, { seed });
  const trayBtns = buildTray(refs, instrument, glyphOf);
  const spots = buildSpots(refs, instrument);
  const rows = buildSheet(refs, instrument);
  const gauges = buildGauges(refs, instrument);
  // the lesson scene's objects that no part stands for get a picture strip under the bench (inside its frame, never
  // over the caption), so a raised scene rises from them as it does from a plate (js/plate/cast.js)
  const castHost = h('div', 'mu-bench__cast');
  refs.root.append(castHost);
  let castStrip = null;
  if (ctx.scene && Array.isArray(ctx.scene.actors)) {
    import('../plate/cast.js').then((m) => m.mountCast(castHost, ctx.scene, { seed: `${seed}/cast` }))
      .then((c) => { if (dead) { c.destroy(); return; } castStrip = c; if (c.root) castHost.prepend(h('h4', '', 'In the scene')); })
      .catch((err) => { castHost.hidden = true; emit('fault', 'cast', `the picture strip was not drawn: ${err instanceof Error ? err.message : String(err)}`); });
  }

  let state = init(instrument);
  const history = [];
  const ui = { selected: null, picked: null, shown: null, focus: null, marks: [], explode: 0, hover: null, fresh: null };
  let committed = new Set();
  let pending = []; // breaks whose choreography is playing
  let base = null; // frame time at which the pending choreography began
  let complete = false;
  let demoCount = 0;
  let turning = null; // pointer x while the table is being turned
  let dead = false;

  const probed = () => instrument.ops.filter((o) => o.verb === 'probe' && state.done.includes(o.id)).map((o) => o.part);
  const shown = (id) => ui.shown === null || ui.shown.has(id);
  const snapshot = () => ({ state, committed: new Set(committed) });

  function notice(text) { refs.notice.textContent = text; }

  /** An op belongs to this view when its part is on the table; an op of the whole bench, when every part is. */
  const opShown = (o) => (o.part ? shown(o.part) : ui.shown === null);
  const nextOp = () => instrument.ops.find((o) => opShown(o) && !state.done.includes(o.id)) ?? null;

  /** Whether a break of the learner's own making is playing, and which verdicts are shown (bench-logic breakFace). */
  const face = () => breakFace(state.broken, pending, committed);

  function sayLine() {
    if (face().waiting) return '';
    if (ui.picked) return `Choose the place for ${partOf(ui.picked).name} on the board.`;
    if (complete) return 'The bench is complete and working.';
    if (ui.shown !== null && ui.shown.size === 0) return 'The bench is bare. Its parts are still to come.';
    const next = nextOp();
    if (next) return next.say;
    if (ui.shown !== null) return `On the board: ${state.placed.filter(shown).map((id) => partOf(id).name).join(', ')}.`;
    return state.broken.length > 0 ? 'Every step is done. Change the cause of what broke, or undo.' : 'Every step is done.';
  }

  /** What the step marks, by where it shows: on a part (a break is marked on the part it breaks) or on a reading. */
  function markedParts() {
    const out = new Map();
    for (const m of ui.marks) {
      const at = partOf(m.id) ? m.id : instrument.breaks?.find((b) => b.id === m.id)?.at ?? null;
      if (at) out.set(at, m.as);
    }
    return out;
  }
  const markedReadings = () => new Map(ui.marks.filter((m) => gauges.has(m.id)).map((m) => [m.id, m.as]));

  function layoutSpots() {
    const marks = markedParts();
    const fronts = new Map();
    for (const [id, spot] of spots) {
      const on = state.placed.includes(id);
      const at = scene.screenOf(id, on ? scene.heightOf(id) * 0.5 : 0);
      const front = scene.screenFront(id);
      spot.btn.hidden = !shown(id) || !at;
      if (!at) continue;
      spot.btn.style.transform = `translate3d(${at.x.toFixed(1)}px, ${at.y.toFixed(1)}px, 0)`;
      const text = marks.has(id) ? `${partOf(id).name} · ${marks.get(id)}` : partOf(id).name;
      if (spot.tag.textContent !== text) { spot.tag.textContent = text; spot.size = null; }
      if (on) fronts.set(id, { at, front });
    }
    // every part on the board is named, in front of itself and never over another name: the part in
    // hand, the one just placed and whatever the step marks are placed first, and a name that has
    // no room waits for the pointer
    const rank = (id) => (id === ui.selected ? 0 : marks.has(id) ? 1 : id === ui.fresh ? 2 : 3);
    const order = [...fronts.keys()].sort((a, b) => rank(a) - rank(b)).slice(0, MAX_NAMES);
    const items = order.map((id) => {
      const spot = spots.get(id);
      spot.size ??= { w: spot.tag.offsetWidth, h: spot.tag.offsetHeight };
      return { id, x: fronts.get(id).front.x, y: fronts.get(id).front.y, ...spot.size, place: 'below' };
    });
    const placed = declutter(items, { reach: 0, rungs: 3 });
    for (const [id, spot] of spots) {
      const got = placed[id] ?? null;
      spot.btn.dataset.named = String(Boolean(got));
      const where = fronts.get(id) ?? { at: { x: 0, y: 0 }, front: { x: 0, y: 0 } };
      const drop = got?.reach ?? 0;
      spot.tag.style.setProperty('--mu-stem', `${(10 + drop).toFixed(1)}px`);
      spot.tag.style.transform = `translate(calc(-50% + ${(where.front.x - where.at.x).toFixed(1)}px), ${(where.front.y - where.at.y + drop).toFixed(1)}px)`;
    }
  }

  function render() {
    if (dead) return;
    const ev = evaluate(instrument, state);
    const done = isComplete(instrument, state) && pending.length === 0;
    if (done && !complete) emit('complete', instrument.id, { ops: state.done.length });
    complete = done;
    scene.sync(state, { shown: ui.shown, committed, probed: probed(), focus: ui.selected ?? ui.focus, picked: ui.picked });
    for (const [id, btn] of trayBtns) {
      const on = state.placed.includes(id);
      btn.dataset.state = on ? 'placed' : 'tray';
      btn.setAttribute('aria-pressed', String(ui.picked === id));
      btn.setAttribute('aria-label', `${partOf(id).name}, ${partOf(id).role}, ${on ? 'on the bench' : 'in the tray'}`);
      btn.parentElement.hidden = !shown(id);
    }
    for (const [id, spot] of spots) {
      const on = state.placed.includes(id);
      spot.btn.dataset.state = on ? 'placed' : 'empty';
      spot.btn.dataset.over = String(ui.hover === id);
      spot.btn.dataset.selected = String(ui.selected === id && on);
      spot.btn.setAttribute('aria-label', on ? `${partOf(id).name}, on the bench` : `Place ${spot.index + 1} of ${spots.size}, empty`);
    }
    const next = nextOp();
    for (const [id, row] of rows) {
      row.li.hidden = !opShown(row.op);
      row.li.dataset.done = String(state.done.includes(id));
      row.li.dataset.next = String(next?.id === id);
    }
    refs.trayEmpty.hidden = !(ui.shown !== null && ui.shown.size === 0);
    const shownNow = face();
    refs.root.dataset.breaking = String(shownNow.waiting);
    refs.root.dataset.complete = String(complete);
    refs.done.hidden = !complete;
    refs.say.textContent = sayLine();
    refs.undo.disabled = history.length === 0;
    showGauges(gauges, ev.readings, nominal, { live: !needsProbe || probed().length > 0, hidden: shownNow.waiting, over: state.broken.length > 0, notes: markedReadings() });
    showCard(refs, partOf(ui.selected), state, instrument, cardHandlers, viewport, ui.explode);
    const settled = state.broken.filter((b) => shownNow.settled.includes(b.id));
    showPill(refs, settled.map((b) => {
      const spec = instrument.breaks.find((x) => x.id === b.id);
      return { verdict: verdictWord(b, ui.marks), partName: partOf(b.at)?.name ?? b.at, why: spec?.why ?? '', fix: spec?.fix ?? '' };
    }));
    layoutSpots();
  }

  /** The frame loop exists only while something moves. */
  function loop(now) {
    let busy = false;
    if (pending.length > 0) {
      base ??= now;
      const t = now - base;
      for (const e of pending) {
        if (!e.flared && t >= e.start) { e.flared = true; scene.startBreak(e.at, e.effect, base + e.start, e.commit - e.start); scene.sync(state, {}); }
        if (!e.committed && t >= e.commit) { e.committed = true; committed.add(e.id); scene.playEffect(e.effect, e.at, `${seed}/${e.id}`, now); scene.sync(state, { committed }); }
      }
      if (pending.every((e) => t >= e.end)) { pending = []; base = null; render(); } else busy = true;
    }
    if (scene.tick(now)) busy = true;
    return busy;
  }
  const wake = () => view.animate(loop);

  /** told: the step's own view put the bench in this state, so its readings and verdict do not wait for the effect. */
  function startBreaks(triggered, told = false) {
    for (const b of triggered) emit('break', b.id, { at: b.at, effect: b.effect, why: b.why, fix: b.fix });
    const plan = choreography(instrument, triggered, { reduced });
    if (reduced) { for (const e of plan) committed.add(e.id); return; }
    pending.push(...plan.map((e) => ({ ...e, told, flared: false, committed: false })));
    wake();
  }

  /** Take one result from the core. A refusal is always said aloud; nothing fails silently. */
  function accept(result, record = true) {
    if (result.note) {
      notice(result.note.message);
      emit('refused', result.note.code, result.note);
      render();
      return false;
    }
    if (record) { history.push(snapshot()); if (history.length > HISTORY) history.shift(); }
    const before = state;
    state = result.state;
    notice('');
    for (const op of instrument.ops) {
      if (before.done.includes(op.id) || !state.done.includes(op.id)) continue;
      emit('op', op.id, { verb: op.verb, part: op.part ?? null });
    }
    ui.fresh = null;
    for (const id of state.placed) if (!before.placed.includes(id)) { ui.fresh = id; scene.drop(id); wake(); }
    const fixed = reconcile(instrument, state);
    if (fixed.repaired.length > 0) {
      state = fixed.state;
      for (const b of fixed.repaired) { committed.delete(b.id); emit('repair', b.id, { at: b.at }); }
      pending = pending.filter((e) => !fixed.repaired.some((b) => b.id === e.id));
      notice(`${fixed.repaired.map((b) => partOf(b.at)?.name ?? b.at).join(', ')} replaced: the cause is gone.`);
    }
    if (result.triggered.length > 0) startBreaks(result.triggered);
    demoCount = -1;
    tl.pause();
    render();
    return true;
  }

  function attempt(fn, record = true) {
    try { return accept(fn(), record); } catch (err) {
      if (!(err instanceof RangeError)) throw err;
      notice(err.message);
      emit('refused', 'range', { code: 'range', message: err.message });
      return false;
    }
  }

  function pick(id) {
    ui.picked = ui.picked === id ? null : id;
    select(id, false);
  }

  function place(partId, slotId) {
    const ok = attempt(() => dropOn(instrument, state, partId, slotId));
    ui.picked = ok ? null : ui.picked;
    ui.hover = null;
    if (ok) ui.selected = partId;
    insp.show(partOf(ui.selected));
    render();
  }

  function select(id, announce = true) {
    if (id !== null && !partOf(id)) throw new RangeError(`bench.select: there is no part "${id}"`);
    ui.selected = id;
    insp.show(partOf(id));
    insp.explode(ui.explode);
    render();
    insp.resize();
    if (announce) { ctx.onSelect?.(id); emit('inspect', id ?? undefined); }
  }

  function undo() {
    const prev = history.pop();
    if (!prev) return;
    state = prev.state;
    committed = prev.committed;
    pending = [];
    base = null;
    scene.stopEffects();
    ui.picked = null;
    notice('Undone.');
    emit('undo');
    render();
  }

  const cardHandlers = {
    onOrient(partId, value) {
      const op = instrument.ops.find((o) => o.verb === 'orient' && o.part === partId && !state.done.includes(o.id));
      if (attempt(() => run(instrument, state, { type: 'orient', part: partId, value })) && op && state.placed.includes(partId)) attempt(() => run(instrument, state, { type: 'op', id: op.id }), false);
    },
    onParam: (name, value) => attempt(() => run(instrument, state, { type: 'set', name, value })),
    onVar: (name, value) => attempt(() => run(instrument, state, { type: 'set', name, value })),
    onOp: (id) => attempt(() => run(instrument, state, { type: 'op', id })),
    onRemove: (id) => attempt(() => run(instrument, state, { type: 'remove', part: id })),
    onAsk: (kind, part) => emit(kind, part.id, part[kind]),
    onExplode(v) { ui.explode = v; insp.explode(v); },
  };

  // ---------------------------------------------------------------- the view and its demonstration
  // What the bench shows is a function of the step's view (bench-logic viewPlan): the ops done
  // before the step's own action, then that action on a timeline. Before any step has spoken the
  // bench is empty and its timeline demonstrates the whole assembly.
  const ops = instrument.ops;
  let viewNow = { play: 'run' };
  let viewKey = null;
  let tl = null;
  let undrive = null;

  /** Show a state derived from the view (not reached by the learner's own hand). quiet: no falls, no break effects. */
  function adopt(next, quiet) {
    const before = state;
    state = next;
    pending = [];
    base = null;
    ui.picked = null;
    ui.fresh = null;
    notice('');
    scene.stopEffects();
    const fresh = state.broken.filter((b) => !before.broken.some((x) => x.id === b.id));
    committed = new Set(state.broken.map((b) => b.id));
    if (!quiet && fresh.length > 0) {
      for (const b of fresh) committed.delete(b.id);
      startBreaks(fresh.map((b) => { const spec = instrument.breaks.find((x) => x.id === b.id); return { ...b, why: spec?.why ?? '', fix: spec?.fix ?? '' }; }), true);
    }
    if (!quiet) for (const id of state.placed) if (!before.placed.includes(id)) { ui.fresh = id; scene.drop(id); wake(); }
  }

  /** A fresh timeline for a view's own action: one beat per op of its path, nothing when the view is a still. */
  function demonstrate(plan) {
    undrive?.();
    tl?.pause();
    const n = plan.path.length;
    const made = timeline({ duration: n * STEP, cues: plan.path.map((id, i) => ({ t: i * STEP, name: id })) });
    demoCount = 0;
    if (n > 0) {
      made.add({ from: 0, to: made.duration, ease: 'linear', apply(u) {
        const count = Math.min(n, Math.floor(u * n + 1e-6));
        if (count === demoCount || dead) return;
        if (demoCount < 0) { history.push(snapshot()); if (history.length > HISTORY) history.shift(); }
        demoCount = count;
        adopt(stateForView(instrument, viewNow, count).state, !made.playing);
        render();
      } });
    }
    tl = made;
    undrive = drive(made);
  }

  // ---------------------------------------------------------------- input
  const drag = trayDrag({
    tray: refs.trayList, stage: refs.stage,
    points: () => instrument.parts.filter((p) => shown(p.id) && !state.placed.includes(p.id)).map((p) => ({ id: p.id, ...scene.screenOf(p.id) })),
    chip(id) { const c = h('div', 'mu-bench__drag', null, { 'data-tone': ROLE_TONE[partOf(id).role] ?? 'b' }); c.append(glyphIcon(glyphOf(partOf(id))), h('span', '', partOf(id).name)); return c; },
    onStart(id) { ui.picked = id; render(); },
    onHover(id) { if (ui.hover !== id) { ui.hover = id; render(); } },
    onDrop(id, slot) { if (slot) place(id, slot); else { ui.picked = null; notice(`${partOf(id).name} went back to the tray: drop it on a place on the board.`); render(); } },
  });
  const on = (el, type, fn) => { el.addEventListener(type, fn); return () => el.removeEventListener(type, fn); };
  const off = [
    on(refs.trayList, 'click', (ev) => {
      const btn = ev.target.closest('[data-part]');
      if (!btn || drag.justDragged) return;
      if (state.placed.includes(btn.dataset.part)) select(btn.dataset.part); else pick(btn.dataset.part);
    }),
    on(refs.overlay, 'click', (ev) => {
      const id = ev.target.closest('[data-slot]')?.dataset.slot;
      if (!id) return;
      if (ui.picked) place(ui.picked, id);
      else if (state.placed.includes(id)) select(id);
      else notice('Pick a part from the tray first, then its place.');
    }),
    on(refs.overlay, 'keydown', (ev) => {
      const btn = ev.target.closest('[data-slot]');
      if (!btn) return;
      const all = [...refs.overlay.querySelectorAll('[data-slot]:not([hidden])')];
      const i = all.indexOf(btn);
      if (ev.key === 'ArrowRight' || ev.key === 'ArrowDown') { ev.preventDefault(); all[(i + 1) % all.length].focus(); }
      if (ev.key === 'ArrowLeft' || ev.key === 'ArrowUp') { ev.preventDefault(); all[(i - 1 + all.length) % all.length].focus(); }
      if ((ev.key === 'Delete' || ev.key === 'Backspace') && state.placed.includes(btn.dataset.slot)) { ev.preventDefault(); cardHandlers.onRemove(btn.dataset.slot); }
      if (ev.key === 'Escape' && ui.picked) { ui.picked = null; render(); }
    }),
    on(refs.sheet, 'click', (ev) => {
      const id = ev.target.closest('[data-op]')?.dataset.op;
      const op = ops.find((o) => o.id === id);
      if (!op) return;
      if (op.verb === 'place' && !state.placed.includes(op.part)) { ui.picked = null; pick(op.part); notice(''); } else attempt(() => run(instrument, state, { type: 'op', id }));
    }),
    on(refs.undo, 'click', undo),
    on(refs.reset, 'click', () => { ui.picked = null; attempt(() => run(instrument, state, { type: 'reset' })); committed = new Set(); pending = []; scene.stopEffects(); render(); }),
    on(refs.left, 'click', () => { scene.orbit(-0.26); layoutSpots(); }),
    on(refs.right, 'click', () => { scene.orbit(0.26); layoutSpots(); }),
    // dragging the empty table turns the bench; the slots are buttons and take their own presses
    on(refs.stage, 'pointerdown', (ev) => { if (ev.target === refs.stage || ev.target === view.canvas || ev.target === refs.overlay) { turning = ev.clientX; refs.stage.setPointerCapture(ev.pointerId); } }),
    on(refs.stage, 'pointermove', (ev) => { if (turning === null) return; scene.orbit((turning - ev.clientX) * 0.006); turning = ev.clientX; layoutSpots(); }),
    on(refs.stage, 'pointerup', () => { turning = null; }),
    on(refs.stage, 'pointercancel', () => { turning = null; }),
  ];

  function resize() {
    if (dead) return;
    // the bench answers to its own width, not the window's: a narrow host stacks the columns
    refs.root.dataset.narrow = String(host.clientWidth < NARROW_BELOW);
    refs.root.dataset.tray = host.clientWidth < STRIP_BELOW ? 'strip' : 'side';
    const w = refs.stage.clientWidth;
    const hgt = refs.stage.clientHeight;
    if (w < 1 || hgt < 1) return;
    view.resize(w, hgt);
    scene.aim();
    insp.resize();
    layoutSpots();
  }
  const ro = new ResizeObserver(resize);
  ro.observe(refs.stage);
  ro.observe(host);
  view.onRebuild(() => { if (!dead) render(); });
  demonstrate(viewPlan(instrument, viewNow));
  resize();
  render();

  return {
    /** The timeline of the current view's own action; a new one after every setView that changes what is assembled. */
    get timeline() { return tl; },
    setView(v = {}, opts = {}) {
      if (!isObj(v)) throw new TypeError('bench.setView: view must be an object');
      const plan = viewPlan(instrument, v);
      ui.shown = plan.shown;
      ui.focus = Array.isArray(v.focus) && partOf(v.focus[0]) ? v.focus[0] : null;
      ui.marks = Array.isArray(v.mark) ? v.mark.filter((m) => isObj(m) && typeof m.id === 'string' && typeof m.as === 'string') : [];
      if (ui.selected !== null && !shown(ui.selected)) { ui.selected = null; insp.show(null); }
      // only "component" closes in on the focus; a mechanism is how the parts work together, so it keeps the whole board
      scene.frame(v.frame === 'component' && Array.isArray(v.focus) ? v.focus.filter((id) => partOf(id)) : null);
      viewNow = v;
      if (plan.key !== viewKey) {
        // another assembly: the bench becomes what this view shows, whatever it showed before
        viewKey = plan.key;
        history.length = 0;
        demonstrate(plan);
        const made = stateForView(instrument, v, 0);
        adopt(made.state, opts.animate !== true || reduced);
        if (made.notes.length > 0) { notice(made.notes[0]); emit('refused', 'view', { code: 'view', message: made.notes[0] }); }
        if (plan.path.length > 0) { if (opts.animate && !reduced) tl.play(); else tl.seek(tl.duration); }
      } else {
        // the same assembly with other values: only the values move, what the learner built stays
        // A break these values cause is the step's statement, not the reader's doing: it is told
        // (bench-logic retune), so the readings, the names and the verdict do not wait for the effect.
        const moved = retune(instrument, state, plan.sets, { reduced });
        if (moved.changed) {
          history.push(snapshot());
          if (history.length > HISTORY) history.shift();
          state = moved.state;
          ui.fresh = null;
          for (const b of moved.repaired) { committed.delete(b.id); emit('repair', b.id, { at: b.at }); }
          pending = pending.filter((e) => !moved.repaired.some((b) => b.id === e.id));
          for (const b of moved.triggered) emit('break', b.id, { at: b.at, effect: b.effect, why: b.why, fix: b.fix });
          if (reduced) for (const e of moved.plays) committed.add(e.id);
          else if (moved.plays.length > 0) { pending.push(...moved.plays); wake(); }
          demoCount = -1;
          tl.pause();
        }
        notice(moved.notes[0] ?? '');
        if (moved.notes.length > 0) emit('refused', 'view', { code: 'view', message: moved.notes[0] });
      }
      render();
    },
    select,
    getState: () => ({ bench: state, committed: [...committed], selected: ui.selected, yaw: scene.yaw, explode: ui.explode }),
    setState(s) {
      if (!isObj(s) || !isObj(s.bench) || !Array.isArray(s.bench.placed) || !Array.isArray(s.bench.done) || !Array.isArray(s.bench.broken)) throw new TypeError('bench.setState: expected what getState() returned');
      state = s.bench;
      committed = new Set(Array.isArray(s.committed) ? s.committed : state.broken.map((b) => b.id));
      pending = [];
      history.length = 0;
      demoCount = -1;
      ui.explode = typeof s.explode === 'number' ? s.explode : 0;
      if (typeof s.yaw === 'number') scene.yaw = s.yaw;
      scene.stopEffects();
      select(partOf(s.selected) ? s.selected : null, false);
    },
    resize,
    get stats() { return { ...view.stats, inspector: insp.stats }; },
    destroy() {
      if (dead) return;
      dead = true;
      undrive();
      ro.disconnect();
      drag.destroy();
      for (const fn of off) fn();
      insp.destroy();
      castStrip?.destroy();
      scene.dispose();
      view.dispose();
      refs.root.remove();
      look.release();
    },
  };
}

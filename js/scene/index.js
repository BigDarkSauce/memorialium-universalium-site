// The scene runtime (research note 18, work package 3): one mu-scene/1 spec in, a modelled,
// simulated, staged three.js scene out. Scenes are data; nothing in a spec is ever executed.
//
// INTERFACE
//
//   mountScene(host, scene, ctx) -> handle            (also exported as `mount`)
//     host   an element with a size; the scene fills it
//     scene  mu-scene/1 (note 18, B.1)
//     ctx    every field optional:
//       seed           identity string for seeded strokes (default scene.id)
//       reducedMotion  boolean: cross-fade instead of the peel; steps do not start by themselves
//       autoplay       false: a step holds at its start (default: it plays, and the scene opens on step 1 lifting)
//       controls       false: no Back/Run/Step/Tick keys in the caption capsule (the app has a transport bar)
//       say(stepFor, index) -> string    the step sentence for the caption (default: the callout text)
//       free() -> { x, y, width, height } the part of the stage not under panels (default: all above the caption)
//       keepOut() -> [{ x, y, w, h }]   rectangles of the stage a host panel covers: no label is placed on them
//       onSelect(actorId | null), onEvent({ type, id, value }), onStep(index)
//                      onEvent types: event (of the rule), step-end, var, pov (id: actor or null)
//       libs           replacements for the neighbour modules (world/adapt.js), for tests and lab pages
//       words          the controls in the reader's language (labels/words.js lists the keys; what is left out stays English)
//
//   handle.ready            Promise<handle>; rejects when WebGL, the tokens or the prop library are missing
//   handle.goTo(i)          reset + replay: the state at the start of step i, then play it
//   handle.play() / pause() Run: the step's verbs, then its kernel at run.rate x real time
//   handle.step(dir = 1) / tick(dir = 1)   to the kernel's next event and hold (-1: the hold before) / one fixed dt
//   handle.seek(t)          seconds inside the current step; any t gives the same frame every time
//   handle.setVar(name, v)  a learner's slider: a rule variable; every bound channel follows
//   handle.setLift(p, id?)  scrub the lift 0..1 by hand, for one actor or all; null releases it
//   handle.capLift(p)       the lesson room's 2D to 3D slider: the actors leave the page in turn as p rises; null releases it
//   handle.register(get)    the registered lift (runtime/lift-host.js): the drawings start on the host page's own pictures
//   handle.establish(on)    every actor stands (the establish shot of the raised scene); quiet(on): the step's callout hidden
//   handle.select(id|null)  pin and readouts emphasised, camera eases to the actor
//   handle.setShot(name, { on, look })     one of the 15 shots of the director
//   handle.pov(id, lookAtId?)              point of view of an actor (refused with the reason in the chip); pov(null) leaves it
//   handle.getState() -> { step, t, vars, selected, camera }      handle.setState(s)
//   handle.stats            { frames, calls, triangles, dpr, ribbonVertices, flowMarkers, actors, faults }
//   handle.values()         the one values object (kernel outputs, variables, quantities) as shown now
//   handle.actors() / sketch(id) / steps() / vars()     actors, 2D sketches, step rows (`invite`: what a handover hands over), sliders
//   handle.setRate(k) / idle(on) / resize() / destroy() playback speed; the director's idle orbit
//
// WHERE THE DESIGN WAS SILENT (decided here, kept small)
//
//   * Kernel wiring: init(params, { slots: rule.wire, net: rule.net }, seed). rule.params may hold
//     numbers or expressions over rule.vars; they are evaluated and passed as inputs.params.
//   * Values: kernel outputs are flattened (steps/sim.js flatten): "r1.I" is also "r1_I"; arrays
//     become name_0, name_1 and name_<actorId>. A Quantity reads values[id], or its expr over them.
//   * Quantity.show.as = "speed" draws flow markers along the actor's path (model.paths.flow, else
//     its first path, else its long axis); speeds of one scene share a scale, so branches compare.
//   * Act.fx names the effect of an `emit` (default "puffs"); Act.n is how many.
//   * The page: every actor's sketch lies on the floor page as a cabinet-oblique elevation. Flat,
//     the sketches are set apart so that none runs into another (runtime/sheet.js); `add` slides a
//     sketch to the place it will stand while its first strokes peel (lift/phases.js). A sketch
//     that waits its turn fades back once something stands; a harness is not drawn until it lifts.
//   * Labels: one callout, two readouts at most, a pin only under the pointer or selected (runtime/labelplan.js).
//   * Flow markers move with the step's clock, so a held scene draws no frames. A step's verbs come
//     first (a lift takes 2.2 s), then its `run`: run.for is simulated seconds; with no end, 4 (DEFAULT_RUN).
// World: z up, the reader at -y (js/stage/look.js, js/scene/camera). Colours: css/tokens.css only.
// The parts: runtime/rule.js (the kernel on the step clock), runtime/channels.js (values onto the
// picture), runtime/sheet*.js (the flat sheet), runtime/labelplan.js (which labels), runtime/pointer.js.

import * as THREE from 'three';
import { acquireLook, stageAvailable, sceneSkin } from '../stage/look.js';
import { hash } from '../core/util/rng.js';
import { compile as compileExpr } from '../core/util/expr.js';
import { loadLibs } from './world/adapt.js';
import { buildWorld } from './world/world.js';
import { compileSteps, evaluate, varsAt, VERBS, EFFECTS } from './steps/compile.js';
import { EVENT_HORIZON } from './steps/sim.js';
import { createFlow } from './fx/flow.js';
import { createEffects } from './fx/effects.js';
import { createLabels } from './labels/labels.js';
import { createRule } from './runtime/rule.js';
import { createChannels } from './runtime/channels.js';
import { buildSheet } from './runtime/sheet-build.js';
import { HOME_AT } from './runtime/sheet.js';
import { invitedVars } from './runtime/labelplan.js';
import { labelFrame } from './runtime/labelframe.js';
import { bindPointer, bindKeys } from './runtime/pointer.js';
import { REGISTER_HOLD } from './runtime/register.js';
import { createLiftHost } from './runtime/lift-host.js';
import { createPovHost } from './runtime/pov-host.js';
import { sceneWords } from './labels/words.js';
export { VERBS, EFFECTS };

const STEP_CHASE_SECONDS = 0.9; // wall time a Step takes to reach its event
export const IDLE_WAKE = 0.1; // s: a director waking this soon drifts slowly; a gliding callout rides its wakes (r6: it held the loop at 160 fps)
const div = (cls) => { const d = document.createElement('div'); d.className = cls; return d; };

/**
 * @param {HTMLElement} host @param {object} scene mu-scene/1 @param {object} [ctx]
 * @returns {object} the handle described in the header
 */
export function mountScene(host, scene, ctx = {}) {
  const seed = ctx.seed ?? scene.id ?? 'scene';
  const el = div('mu-scene');
  el.tabIndex = 0;
  el.dataset.env = scene.place?.env ?? 'desk';
  el.setAttribute('role', 'group');
  el.setAttribute('aria-label', scene.title ?? 'Scene');
  const backdrop = div('mu-scene__backdrop');
  const stage = div('mu-scene__stage');
  const veil = div('mu-scene__veil');
  el.append(backdrop, stage, veil);
  host.append(el);

  let look = null; let view = null; let camera = null; let mats = null; let libs = null; let missing = {};
  let world = null; let flow = null; let fx = null; let labels = null; let director = null; let pointer = null; let unbindKeys = null;
  let steps = []; let rule = null; let channels = null; let sheet = null; let invites = []; let acted = [];
  let values = {}; let before = null; let lastShape = 0;
  let destroyed = false; let looping = false; let last = null; let wake = null; let once = false; let snapLabels = true;
  const perf = { interval: 0, cpu: 0, n: 0 };
  let rate = 1;
  const st = { index: 0, t: 0, establish: false, playing: false, chase: null, event: null, selected: null, hover: null, hoverAt: null, pov: null, playFrom: -Infinity, simCap: null, overrides: {}, lifts: {}, cap: null, history: [], note: null, flowT: 0 };
  const exprs = new Map();
  const words = sceneWords(ctx.words);
  const lift = createLiftHost({ el, parts: () => ({ view, world, sheet }) }); // the registered lift (runtime/lift-host.js)
  const ray = new THREE.Raycaster();
  const v3 = new THREE.Vector3();

  const reduced = () => ctx.reducedMotion === true;
  const povHost = createPovHost({ world: () => world, st, words, kick: () => kick(), once: () => { once = true; } }); // any actor in any action (round 5)
  const quantities = scene.quantities ?? [];
  const evalExpr = (src, env) => {
    if (!exprs.has(src)) { try { exprs.set(src, compileExpr(src)); } catch { exprs.set(src, null); } }
    const c = exprs.get(src);
    if (!c) return NaN;
    try { const v = c.eval(env); return typeof v === 'boolean' ? Number(v) : Number(v); } catch { return NaN; }
  };

  // the rule on the step clock lives in runtime/rule.js; these read it
  const run = () => rule?.run ?? null;
  const endNow = (step) => rule.endNow(step);
  const stepTimeOf = (step, local) => rule.stepTimeOf(step, local);

  // ---------------------------------------------------------------- one state, drawn

  function drawState() {
    const step = steps[st.index];
    if (!step) return;
    const s = evaluate(step, st.t);
    Object.assign(s.vars, st.overrides);
    // before the lesson has come to the scene, the whole of it stands: the establish shot, not a sheet of drawings
    if (st.establish) for (const a of Object.values(s.actors)) { a.lift = 1; a.dim = 0; }
    for (const [id, p] of Object.entries(st.lifts)) if (s.actors[id]) s.actors[id].lift = p;
    // the host's 2D to 3D slider: 0 is the flat sheet, 1 the step as it is; between, the actors leave the page in turn
    if (st.cap !== null) lift.cap(s.actors, st.cap);
    // the flat sheet: a sketch lies on its own slot of the page and slides home as it starts to lift
    lift.lay(s.actors);
    const { top, state, flat } = sheet.lay(s, step, { gather: !lift.active }); // registered: a drawing waits on its picture for its turn
    lift.ground();
    world.apply(state, { reduced: reduced(), flat });
    rule.sync();
    values = rule.values(s.vars);
    let shape = 0;
    for (const a of Object.values(s.actors)) shape += a.lift * 7 + a.pos[0] + a.pos[1] * 3 + a.pos[2] * 5 + a.scale;
    director.lift?.(lift.camera(top));
    // actors rose or moved: the shot is framed on their bounds, so it is solved again
    if (Math.abs(shape - lastShape) > 1e-6) { lastShape = shape; director.resize?.(); }
    channels.draw(values, rule);
    world.settle();
    flow.setTime(st.flowT);
    flow.update();
    fx.draw(st.t);
    labels.setValues(values, step.compare ? before : null);
    labels.setCaption({
      text: ctx.say?.(step.for, st.index) ?? step.callout?.text ?? '',
      eventName: st.event ? `${words.event(st.event.name)}${st.event.who ? ` · ${world.actors.get(st.event.who)?.name ?? st.event.who}` : ''}` : null,
      index: st.index, count: steps.length, playing: st.playing || st.chase !== null, hasRule: run() !== null, note: st.note,
    });
  }

  function project(p) {
    if (!p) return null;
    v3.set(p[0], p[1], p[2]).project(camera);
    if (v3.z > 1 || v3.z < -1) return null;
    return { x: (v3.x * 0.5 + 0.5) * view.stats.width, y: (-v3.y * 0.5 + 0.5) * view.stats.height };
  }

  function layoutLabels(dt) {
    const gliding = labels.update({ ...labelFrame({ world, step: steps[st.index], acted: acted[st.index] ?? [], st, quantities, values, project }), stage: { width: view.stats.width, height: view.stats.height }, keep: ctx.keepOut?.() ?? [], dt, snap: snapLabels });
    snapLabels = false;
    return gliding;
  }

  // ---------------------------------------------------------------- frames on demand

  function frame(now) {
    if (destroyed) return false;
    const t0 = performance.now();
    const wall = last === null ? 0 : Math.min(0.1, (now - last) / 1000);
    if (last !== null) { perf.interval += ((now - last) - perf.interval) * (perf.n < 1 ? 1 : 0.1); perf.n += 1; }
    const dt = wall * rate;
    last = now;
    const step = steps[st.index];
    let changed = once;
    once = false;
    if (st.chase) {
      const c = st.chase;
      st.t = Math.min(c.to, st.t + Math.max(dt, 1 / 240) * c.speed);
      st.flowT += dt;
      if (st.t >= c.to) { st.chase = null; if (c.event) st.event = c.event; }
      changed = true;
    } else if (st.playing && step) {
      st.t += dt;
      st.flowT += dt;
      const end = step.run ? stepTimeOf(step, endNow(step)) : step.duration;
      if (st.t >= Math.max(end, step.duration)) {
        st.t = Math.max(end, step.duration);
        st.playing = false;
        ctx.onEvent?.({ type: 'step-end', id: step.for, value: st.index });
      }
      changed = true;
    }
    if (changed) drawState();
    director.update(wall);
    world.frame(camera, view.stats);
    fx.face(camera);
    const gliding = layoutLabels(wall);
    perf.cpu += ((performance.now() - t0) - perf.cpu) * 0.1;
    const more = st.playing || st.chase !== null || director.isMoving() || (gliding && !((director.nextWake?.() ?? Infinity) < IDLE_WAKE));
    if (!more) { looping = false; last = null; scheduleWake(); }
    return more;
  }

  /** Ask for frames: the loop runs while something moves and stops by itself. */
  function kick(redraw = true) {
    if (destroyed || !view) return;
    if (redraw) once = true;
    clearTimeout(wake);
    if (looping) return;
    looping = true;
    view.animate(frame);
  }

  // the director's idle drift starts after a pause with no frames: wake for it, once
  function scheduleWake() {
    clearTimeout(wake);
    const w = director.nextWake?.() ?? Infinity;
    if (!Number.isFinite(w) || document.hidden) return;
    // no frames are drawn while it waits, so the director is told how long the pause was
    const since = performance.now();
    wake = setTimeout(() => { director.update((performance.now() - since) / 1000); kick(false); }, Math.max(16, w * 1000 + 10));
  }

  // ---------------------------------------------------------------- transport

  function enterStep(i, play) {
    st.index = Math.min(Math.max(0, i), steps.length - 1);
    const step = steps[st.index];
    st.t = 0; st.flowT = 0; st.chase = null; st.event = null; st.history = []; st.note = null; st.quiet = false;
    povHost.letDown();
    for (const tr of step.tracks) if (tr.kind === 'var') delete st.overrides[tr.name];
    rule.prepare(st.index);
    st.playFrom = -Infinity;
    st.simCap = null;
    before = rule.values(rule.varsNow(step, 0));

    fx.clear();
    for (const e of step.emits) fx.emit(e.fx, world.anchor(e.actor, e.anchor ?? undefined), e.at, e.n, hash(`${seed}/${st.index}/${e.actor}`));
    labels.setCallout(st.establish ? '' : step.callout?.text ?? '');
    st.playing = play;
    if (!play) st.t = reduced() ? rule.restAt(st.index) : 0; // no frames to play it (reduced motion): entered at rest, its rule run
    drawState();
    // the step's shot replaces whatever point of view the learner had taken
    shoot(step);
    syncPov();
    // a handover names the control it hands over; the host page points at it (handle.steps()[i].invite)
    st.note = inviteNote() ?? st.note;
    snapLabels = false;
    ctx.onStep?.(st.index);
    kick();
  }

  /** Film a step's shot. Flat under a host's page the camera must be where the drawings were measured, at once: a move there is cut. */
  function shoot(step) {
    const shot = st.establish ? { name: 'establish', opts: {} } : { name: step.shot, opts: { on: step.on ?? (step.shot === 'handover' ? step.callout?.on ?? undefined : undefined), look: step.look ?? undefined, cut: step.cut ?? undefined } };
    const flat = lift.active && st.cap !== null && st.cap <= REGISTER_HOLD;
    try { director.shot(shot.name, { ...shot.opts, ...(flat ? { transition: 'cut' } : {}) }); } catch (err) { st.note = err instanceof Error ? err.message : String(err); director.shot('wide', {}); }
  }
  const reshoot = () => { if (world && lift.active && st.cap !== null && st.cap <= REGISTER_HOLD && steps[st.index]) { shoot(steps[st.index]); syncPov(); } };

  const api = {
    element: el,
    ready: null,
    goTo(i) { if (world) enterStep(i, ctx.autoplay !== false && !reduced()); return api; },
    play() {
      if (!world) return api;
      const step = steps[st.index];
      const end = Math.max(step.duration, step.run ? stepTimeOf(step, endNow(step)) : 0);
      if (st.t >= end) { if (st.index < steps.length - 1) { enterStep(st.index + 1, true); return api; } st.t = 0; st.flowT = 0; fx.clear(); }
      st.playing = true;
      st.playFrom = run()?.time ?? 0;
      kick();
      return api;
    },
    pause() { st.playing = false; st.chase = null; kick(); return api; },
    step(dir = 1) {
      if (!world) return api;
      const step = steps[st.index];
      st.playing = false;
      st.simCap = null;
      if (dir < 0) {
        const prev = st.history.pop();
        if (prev !== undefined) { st.t = prev.t; st.event = prev.event; st.chase = null; }
        else if (st.index > 0) { enterStep(st.index - 1, false); return api; }
        kick();
        return api;
      }
      st.history.push({ t: st.t, event: st.event });
      const r = run();
      if (!r || !step.run) {
        // no kernel in this step: the next hold is the end of its verbs, then the next step
        if (st.t < step.duration) st.chase = { to: step.duration, speed: Math.max(1, (step.duration - st.t) / STEP_CHASE_SECONDS), event: null };
        else if (st.index < steps.length - 1) { enterStep(st.index + 1, true); return api; }
        kick();
        return api;
      }
      if (st.t < step.run.start) st.t = step.run.start;
      rule.sync();
      const found = r.nextEvent(rule.inputsFor(st.index));
      const cap = rule.base(st.index) + rule.endLocal(step);
      if (found && found.t <= cap + 1e-9) {
        const to = stepTimeOf(step, found.t - rule.base(st.index));
        st.chase = { to, speed: Math.max(1, (to - st.t) / STEP_CHASE_SECONDS), event: found };
        st.note = null;
      } else if (Number.isFinite(cap) && cap > r.time + 1e-9) {
        const to = stepTimeOf(step, rule.endLocal(step));
        st.chase = { to, speed: Math.max(1, (to - st.t) / STEP_CHASE_SECONDS), event: null };
      } else st.note = words.noEvent(EVENT_HORIZON);
      kick();
      return api;
    },
    tick(dir = 1) {
      const r = run();
      if (!world || !r) return api;
      const step = steps[st.index];
      st.playing = false; st.chase = null; st.simCap = null;
      if (dir < 0) { const prev = st.history.pop(); if (prev !== undefined) { st.t = prev.t; st.event = prev.event; } kick(); return api; }
      if (!step.run) return api;
      st.history.push({ t: st.t, event: st.event });
      st.t = Math.max(st.t, step.run.start) + r.dt / step.run.rate + 1e-9;
      st.flowT += r.dt;
      kick();
      return api;
    },
    seek(t) { if (!world) return api; st.t = Math.max(0, Number(t) || 0); st.flowT = st.t; st.chase = null; kick(); return api; },
    setVar(name, value) {
      if (!world || !Number.isFinite(value)) return api;
      st.overrides[name] = value;
      rule.vary();
      ctx.onEvent?.({ type: 'var', id: name, value });
      kick();
      return api;
    },
    select(id) {
      if (!world) return api;
      st.selected = world.actors.has(id) ? id : null;
      labels.select(st.selected);
      director.select?.(st.selected);
      const step = steps[st.index];
      try {
        if (st.selected) director.shot('close', { on: st.selected });
        else director.shot(step.shot, { on: step.on ?? undefined, look: step.look ?? undefined });
      } catch { /* a subject with no bounds keeps the present shot */ }
      ctx.onSelect?.(st.selected);
      kick();
      return api;
    },
    /** Scrub the lift by hand: p in 0..1 for one actor or for all; null hands it back to the steps. */
    setLift(p, id) {
      if (!world) return api;
      for (const key of id ? [id] : [...world.actors.keys()]) { if (p === null || p === undefined) delete st.lifts[key]; else st.lifts[key] = Math.min(1, Math.max(0, Number(p) || 0)); }
      kick();
      return api;
    },
    /** The registered lift (see the header). get: () => ({ rects }) | null, asked while the drawings are not yet home. */
    register(get) {
      lift.set(get);
      reshoot();
      kick();
      return api;
    },
    /** Where an actor's flat drawing is on the stage now, through the live camera: { x, y, w, h } px, null once it has left the page. */
    drawingRect: (id) => lift.rectOf(id, project),
    /** Hide the step's callout (the lesson has moved on to text the callout does not speak to), or show it again. */
    quiet(on) { st.quiet = Boolean(on); st.note = inviteNote(); if (world) { labels.setCallout(st.quiet || st.establish ? '' : steps[st.index]?.callout?.text ?? ''); kick(); } return api; },
    establish(on) { if (world && st.establish !== Boolean(on)) { st.establish = Boolean(on); enterStep(st.index, false); } return api; },
    /** Hold every actor's lift at or under p (0 flat sheet .. 1); null lets the steps decide again. The lesson room's 2D to 3D slider. */
    capLift(p) {
      if (!world) return api;
      const was = st.cap;
      st.cap = p === null || p === undefined ? null : Math.min(1, Math.max(0, Number(p) || 0));
      if (was === null || was > REGISTER_HOLD) reshoot(); // let down onto the host's page: the camera is on the flat key at once
      kick();
      return api;
    },
    setShot(name, opts = {}) {
      if (!world) return api;
      // a shot the director cannot solve (no subject with bounds yet) leaves the present one and says why
      try { director.shot(name, opts); } catch (err) { st.note = err instanceof Error ? err.message : String(err); }
      kick();
      return api;
    },
    pov(id, lookAtId) {
      if (!world) return api;
      const a = world.actors.get(id);
      if (id === null || id === undefined) { director.exitPov?.(); povHost.letDown(); st.note = inviteNote(); } else if (a) {
        // the camera rides a crowd's member and raises what has not risen; refused only when nothing of it is drawn (chip says why)
        let why = null;
        { try { const got = director.pov(id, lookAtId ?? steps[st.index].look ?? undefined); why = got?.refused ?? null; } catch (err) { why = err instanceof Error ? err.message.replace(/^[\w-]+: /, '') : String(err); } }
        if (why) director.exitPov?.({ transition: 'cut' });
        st.note = why ? words.povRefused(a.name, words.povReason(why)) : words.seeingAs(a.name);
      }
      syncPov();
      kick();
      return api;
    },
    values: () => ({ ...values }),
    /** Every built actor: { id, name, prop, role, lift } as it stands now. */
    actors: () => (world ? [...world.actors.values()].map((a) => ({ id: a.id, name: a.name, prop: a.spec.prop, role: a.spec.role ?? null, lift: a.state?.lift ?? 0 })) : []),
    /** The 2D sketch of an actor (js/scene/kit/sketch.js): { lines: [{ part, pts }], box } for thumbnails. */
    sketch: (id) => world?.actors.get(id)?.model.sketch() ?? null,
    /** The compiled steps, for a step list: { for, shot, on, callout, actor } (actor: whom the step is about). */
    steps: () => steps.map((s, i) => ({ for: s.for, shot: s.shot, on: s.on, callout: s.callout?.text ?? '', actor: s.callout?.on ?? [s.on ?? []].flat()[0] ?? s.tracks.find((t) => t.actor)?.actor ?? null, hasRun: s.run !== null, invite: invites[i] ?? [] })),
    /** The learner's variables with their ranges and present values. */
    vars: () => Object.entries(scene.rule?.vars ?? {}).map(([name, v]) => ({ name, label: v?.label ?? name, unit: v?.unit ?? '', type: v?.type ?? 'real', min: Number(v?.min ?? 0), max: Number(v?.max ?? 1), value: st.overrides[name] ?? (steps[st.index] ? varsAt(steps[st.index], st.t)[name] : Number(v?.init ?? 0)) })),
    /** Playback speed: a multiplier on the step clock (the camera keeps wall time). */
    setRate(k) { rate = Math.min(8, Math.max(0.1, Number(k) || 1)); return api; },
    /** The idle orbit of the director, on or off. */
    idle(on) { director?.idle?.(on); kick(false); return api; },
    getState: () => ({ step: st.index, t: st.t, vars: { ...st.overrides }, selected: st.selected, camera: director?.state?.() ?? null }),
    setState(s) {
      if (!world || !s) return api;
      st.overrides = { ...(s.vars ?? {}) };
      rule.clear();
      enterStep(s.step ?? 0, false);
      st.t = Math.max(0, s.t ?? 0); st.flowT = st.t;
      if (s.selected !== undefined) { st.selected = s.selected; labels.select(s.selected); }
      if (s.camera) director.restore?.(s.camera);
      snapLabels = true;
      kick();
      return api;
    },
    get stats() {
      return { ...(view?.stats ?? {}), ...(world?.stats ?? {}), flowMarkers: flow?.count ?? 0, faults: world?.faults ?? [], missing, looping, frameMs: perf.interval, cpuMs: perf.cpu, shot: el.dataset.shot ?? null, pov: syncPov(), hover: st.hover, event: st.event?.name ?? null, time: st.t, step: st.index, sim: run()?.time ?? 0, playing: st.playing, labelsDropped: labels?.dropped ?? [], labelCover: Math.round(labels?.cover ?? 0) };
    },
    resize() {
      if (!view) return;
      const r = el.getBoundingClientRect();
      if (r.width < 1 || r.height < 1) return;
      view.resize(Math.round(r.width), Math.round(r.height));
      director?.resize?.();
      applyFree();
      reshoot();
      snapLabels = true;
      kick();
    },
    destroy() {
      destroyed = true;
      clearTimeout(wake);
      observer?.disconnect();
      pointer?.unbind();
      unbindKeys?.();
      document.removeEventListener('visibilitychange', onVisible);
      labels?.destroy();
      lift.destroy();
      teardown();
      mats?.dispose();
      view?.dispose();
      look?.release();
      el.remove();
    },
  };

  function applyFree() {
    if (!director?.freeFrame || !view) return;
    const given = ctx.free?.();
    const cap = el.querySelector('.mu-caption');
    const capTop = cap && cap.offsetHeight > 0 ? cap.offsetTop : view.stats.height;
    const free = given ?? { x: 0, y: 0, width: view.stats.width, height: Math.max(120, capTop - 8) };
    lift.free(free);
    director.freeFrame(free);
  }

  // ---------------------------------------------------------------- input

  const inviteNote = () => (invites[st.index]?.length > 0 && !st.establish && !st.quiet ? words.yourTurn(invites[st.index].map((n) => scene.rule.vars[n]?.label ?? n).join(', ')) : null);
  /** The point of view as the director holds it now: it may have been taken or left by key (P, Esc). */
  function syncPov() {
    const now = director?.state?.()?.pov?.id ?? null;
    if (now !== st.pov) { st.pov = now; ctx.onEvent?.({ type: 'pov', id: now, value: now }); }
    return st.pov;
  }
  const keys = {
    ' ': () => (st.playing ? api.pause() : api.play()), '.': () => api.step(1), '>': () => api.step(-1), ',': () => api.tick(1), '<': () => api.tick(-1),
    ArrowRight: () => enterStep(st.index + 1, true), ArrowLeft: () => enterStep(st.index - 1, true), Escape: () => (syncPov() ? api.pov(null) : api.select(null)),
  };
  const onVisible = () => { if (!document.hidden) kick(false); else clearTimeout(wake); };
  function pickAt(x, y) {
    ray.setFromCamera(new THREE.Vector2((x / view.stats.width) * 2 - 1, -(y / view.stats.height) * 2 + 1), camera);
    const hit = world.pick(ray);
    // the world also answers for a drawing on the page; a prop that stands is picked by its body only
    // (a harness has a box as large as the board: its drawing would answer everywhere)
    const a = hit && hit.part === null ? world.actors.get(hit.actor) : null;
    return a && (a.model.flows || (a.state?.lift ?? 0) >= HOME_AT) ? null : hit;
  }
  function setHover(id, point = null) {
    const next = id && world?.actors.has(id) ? id : null;
    if (next === st.hover) return;
    st.hover = next;
    // a harness runs all over the board: it is named where the pointer met it, not at its middle
    st.hoverAt = next && point && world.actors.get(next).model.flows ? point : null;
    kick(false);
  }

  // ---------------------------------------------------------------- building (and rebuilding after a lost context or a theme change)

  function teardown() {
    if (!world) return;
    view.scene.remove(world.root, flow.object, fx.object);
    sheet?.dispose(); world.dispose(); flow.dispose(); fx.dispose();
    world = null;
  }

  function construct() {
    const skin = sceneSkin(libs, libs.materials.readSceneTokens()); // by night a thing keeps its day look; the room takes the night's
    if (mats) mats.retint(skin.sheet); else mats = libs.materials.createSceneMaterials(skin.sheet);
    world = buildWorld({ scene, libs: skin.libs, look, mats, paint: skin.paint, hex: skin.tokens.hex, seed });
    skin.dress(world);
    flow = createFlow(look, { unit: world.unit });
    fx = createEffects(look, { unit: world.unit });
    view.scene.add(world.root, flow.object, fx.object);
    sheet = buildSheet(world, seed);
    lift.reset();
    channels = createChannels({ world, flow, quantities });
    // the place names two tokens for the gradient behind the canvas; css/scene.css has the default per env
    const tok = /^[a-z0-9-]+$/;
    if (world.backdrop && tok.test(world.backdrop.from) && tok.test(world.backdrop.to)) backdrop.style.background = `linear-gradient(${Number(world.backdrop.angle) || 180}deg, var(--mu-${world.backdrop.from}), var(--mu-${world.backdrop.to}))`;
    const geo = {
      home: (id) => world.homes[id] ?? { pos: [0, 0, 0], rot: 0 },
      pose: (ref) => world.pose(ref),
      size: (id) => world.actors.get(id)?.size ?? 1,
    };
    const known = { ...scene, actors: (scene.actors ?? []).filter((a) => world.actors.has(a.id)) };
    // `set` values may be expressions over the variables: resolve them before compiling
    const vars0 = Object.fromEntries(Object.entries(scene.rule?.vars ?? {}).map(([k, v]) => [k, typeof v === 'number' ? v : Number(v?.value ?? v?.default ?? v?.init ?? v?.min ?? 0)]));
    known.steps = (scene.steps ?? []).map((s) => ({ ...s, do: [s.do ?? []].flat().map((a) => (a.set ? { ...a, set: Object.fromEntries(Object.entries(a.set).map(([k, v]) => [k, typeof v === 'number' ? v : evalExpr(String(v), vars0)])) } : a)) }));
    steps = compileSteps(known, geo);
    if (steps.length === 0) steps = compileSteps({ ...known, steps: [{ for: null, do: [{ verb: 'add', who: known.actors.map((a) => a.id), order: 'left-right' }], shot: 'establish' }] }, geo);
    invites = (scene.steps ?? []).map((spec) => invitedVars(scene, spec));
    acted = (scene.steps ?? []).map((spec) => [spec.do ?? []].flat().flatMap((a) => [a.who ?? []].flat()).filter((id, i, all) => world.actors.has(id) && all.indexOf(id) === i));
    rule = createRule({ scene, seed, st, sim: libs.sim, evalExpr, steps: () => steps, onEvent: ctx.onEvent, faults: world.faults });
    rule.start(steps[0].base.vars);
  }

  let observer = null;

  async function build() {
    if (!stageAvailable()) throw new Error('scene: WebGL 2 is not available');
    const loaded = await loadLibs(ctx.libs);
    if (destroyed) return api;
    libs = loaded.libs;
    missing = loaded.missing;
    for (const need of ['materials', 'kit', 'model', 'camera']) if (!libs[need]) throw new Error(`scene: js/scene ${need} module is missing (${missing[need] ?? 'not loaded'})`);
    look = acquireLook();
    view = look.createView();
    stage.append(view.canvas);
    camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
    camera.up.set(0, 0, 1);
    view.camera = camera;
    construct();
    const opts = {
      viewport: () => ({ width: Math.max(1, view.stats.width), height: Math.max(1, view.stats.height) }),
      actors: () => [...world.actors.values()].filter((a) => !a.state || a.state.lift > 0.001).map((a) => a.id),
      name: (id) => world.actors.get(id)?.name ?? id,
      anchor: (id, name) => (name === 'eye' && !world.actors.get(id)?.model.eye ? null : world.anchor(id, name)),
      page: () => world.pageBox(),
      setBody: (id, how) => world.setBody(id, how),
      // the director names whose eyes these are; the words are the host's
      onPin: (text) => { const who = text ? director?.state?.()?.pov?.id ?? null : null; st.note = who && world.actors.has(who) ? words.seenFrom(world.actors.get(who).name) : text ?? inviteNote(); once = true; syncPov(); },
      onVeil: (v) => { veil.style.opacity = String(v); },
      onShot: (s) => { el.dataset.shot = s.name; },
      reducedMotion: reduced,
      // a crowd with no member left has nothing to show (no pov target); lift, keep-out panels, drawn points and parts fit shots to what is drawn
      kind: (id) => { const a = world.actors.get(id); return !a ? null : a.crowd ? 'crowd' : a.spec.prop === 'wire' ? 'wire' : a.spec.prop === 'axis-frame' ? 'chart' : a.spec.prop; },
      lift: (id) => world.actors.get(id)?.state?.lift ?? 1, keepOut: () => ctx.keepOut?.() ?? [], points: (id) => world.drawnPoints?.(id) ?? null, parts: (id) => world.partsOf?.(id) ?? null,
      clear: (id) => ['piston', 'gas-box', 'beaker', 'flask', 'test-tube', 'tank', 'cell-body'].includes(world.actors.get(id)?.spec.prop), // one sees through it
      ...povHost.opts,
      shown: (id) => { const c = world.actors.get(id)?.crowd; return !c || Math.min(c.n, c.shown) - (c.hold ?? 0) > 0; },
    };
    director = libs.camera.createDirector(camera, lift.boundsOf, opts);
    labels = createLabels(el, {
      select: (id) => api.select(st.selected === id ? null : id), pov: (id) => api.pov(syncPov() === id ? null : id), hover: (id) => pointer?.pin(id), goTo: (i) => enterStep(i, ctx.autoplay !== false && !reduced()),
      toggle: () => (st.playing ? api.pause() : api.play()), step: (d) => api.step(d), tick: (d) => api.tick(d),
    }, { controls: ctx.controls, words });
    labels.setActors([...world.actors.values()].map((a) => ({ id: a.id, name: a.name })));
    labels.setQuantities(quantities.filter((q) => world.actors.has(q.show?.on)).map((q) => ({ id: q.id, label: q.label, unit: q.unit, on: q.show.on })));
    pointer = bindPointer({ stage, el, input: libs.input, director, pick: pickAt, select: (id) => api.select(id), hover: setHover, kick });
    unbindKeys = bindKeys(el, keys, () => world !== null);
    document.addEventListener('visibilitychange', onVisible);
    view.onRebuild(() => { const keep = api.getState(); teardown(); construct(); api.setState(keep); });
    const r = el.getBoundingClientRect();
    view.resize(Math.max(1, Math.round(r.width)), Math.max(1, Math.round(r.height)));
    applyFree();
    enterStep(0, ctx.autoplay !== false && !reduced()); // opens on its first step playing: the page tilts, the drawing lifts
    st.t = 0;
    snapLabels = true;
    kick();
    observer = new ResizeObserver(() => api.resize());
    observer.observe(el);
    return api;
  }

  api.ready = build();
  return api;
}

export { mountScene as mount };

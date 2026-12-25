// Scene steps as data-driven tweens (research note 18, B.7). Pure: no DOM, no three.js, no clock.
//
// compileSteps(scene, geo) turns every SceneStep into a list of tracks with explicit `from` and
// `to` values, by walking a small logical state (which actors are lifted, where they stand, what
// the rule variables are). Because each track carries both ends, the state of a step at time t is
// a pure function of t: evaluate(step, t) starts from the step's base state and applies each
// track at its own progress, in order. Seeking is therefore reset + replay, never history.
//
//   geo = { pose(placeRef, actorId) -> { pos:[x,y,z], rot } | null,   where a PlaceRef resolves
//           home(actorId) -> { pos, rot },  size(actorId) -> number }
//   step = { index, for, duration, tracks:[Track], base: State, end: State, run: Run | null,
//            shot, on, look, callout, cut, emits:[{ at, fx, actor, n }],
//            links:[Link], compare: boolean, compared:[actorId], becomes:[{ from, to, at, dur }] }
//   Link = { fx: 'stream'|'dashes'|'flow'|'trail', from: actorId, to: actorId | null, at, n }
//     an effect that lasts: `emit` with fx stream, dashes or flow and `to` another actor joins the
//     two for as long as both are in the scene; `trail` follows one actor. `at` is the step time it
//     starts (-Infinity when an earlier step started it). One-shot effects stay in `emits`.
//   evaluate(step, t) also carries state.clock = { index, t, step } (not enumerable): what the
//   world needs to draw the things that depend on where in the step the scene is.
//   Track = { kind, actor?, name?, at, dur, ease, from, to, arc? }
//     kinds: lift | pose | scale | alpha | dim | cut | squash | var | ring
//   State = { actors: { id: { lift, pos, rot, scale, alpha, dim, cut, squash, ring } }, vars: { name: number } }
//   Run   = { start, for, until, rate, ticks }       (seconds of step time, simulated seconds)

export const VERBS = Object.freeze(['add', 'remove', 'move', 'attach', 'become', 'from', 'set', 'run', 'emit', 'point', 'open', 'compare']);
export const EFFECTS = Object.freeze(['flow', 'puffs', 'sparks', 'stream', 'glow', 'ripple', 'trail', 'dashes']);

/** Effects that last (a Link), as against the one-shot ones. */
export const LASTING = Object.freeze(['stream', 'dashes', 'flow', 'trail']);
/** Seconds: the lift of one actor, from sketch to settled model. */
export const LIFT_SECONDS = 2.2;
/** No tween is longer than this; a longer motion is a chain (B.7). */
export const TWEEN_MAX = 0.45;
/** Stagger steps between the members of one verb, seconds. */
export const STAGGER = Object.freeze([0.025, 0.06, 0.1]);
const LIFT_STAGGER = 0.4;
const HOLD = 0.35;

export const EASES = Object.freeze({
  linear: (u) => u,
  inOut: (u) => (u < 0.5 ? 4 * u * u * u : 1 - ((-2 * u + 2) ** 3) / 2),
  out: (u) => 1 - (1 - u) ** 3,
  back: (u) => 1 + 2.70158 * (u - 1) ** 3 + 1.70158 * (u - 1) ** 2,
  bounce: (u) => {
    const n = 7.5625;
    const d = 2.75;
    if (u < 1 / d) return n * u * u;
    if (u < 2 / d) return n * (u - 1.5 / d) ** 2 + 0.75;
    if (u < 2.5 / d) return n * (u - 2.25 / d) ** 2 + 0.9375;
    return n * (u - 2.625 / d) ** 2 + 0.984375;
  },
  // there and back: 0 at both ends, 1 in the middle (a squash, a passing ring)
  pulse: (u) => Math.sin(Math.PI * u),
});

const list = (v) => (Array.isArray(v) ? v : v === undefined || v === null ? [] : [v]);
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

function blankActor(home) {
  return { lift: 0, pos: home.pos.slice(), rot: home.rot ?? 0, scale: 1, alpha: 1, dim: 0, cut: 0, squash: 0, ring: 0 };
}

function cloneState(s) {
  const actors = {};
  for (const [id, a] of Object.entries(s.actors)) actors[id] = { ...a, pos: a.pos.slice() };
  return { actors, vars: { ...s.vars } };
}

/** Order the members of a verb from geometry, never by hand (B.7). */
export function orderActors(ids, order, state) {
  const p = (id) => state.actors[id]?.pos ?? [0, 0, 0];
  const key = (() => {
    if (typeof order === 'string' && order.startsWith('from:')) {
      const o = p(order.slice(5));
      return (id) => dist(p(id), o);
    }
    if (order === 'bottom-up') return (id) => p(id)[2];
    if (order === 'near-far') return (id) => p(id)[1];
    if (order === 'by-row') return (id) => Math.round(p(id)[1] * 4) * 1000 + p(id)[0];
    if (order === 'left-right') return (id) => p(id)[0];
    return null;
  })();
  if (!key) return ids.slice();
  return ids.map((id, i) => ({ id, i, k: key(id) })).sort((a, b) => a.k - b.k || a.i - b.i).map((e) => e.id);
}

function initialVars(scene) {
  const vars = {};
  for (const [name, v] of Object.entries(scene.rule?.vars ?? {})) {
    vars[name] = typeof v === 'number' ? v : Number(v?.value ?? v?.default ?? v?.init ?? v?.min ?? 0);
  }
  return vars;
}

/**
 * @param {object} scene a mu-scene/1 spec
 * @param {{ pose: Function, home: Function, size: Function }} geo
 * @returns {object[]} one compiled step per SceneStep
 */
/** How far `point` dims everything it does not point at (0 in a handover step). */
export const POINT_DIM = 0.75;

export function compileSteps(scene, geo) {
  const state = { actors: {}, vars: initialVars(scene) };
  for (const a of scene.actors ?? []) state.actors[a.id] = blankActor(geo.home(a.id));
  const known = (id) => Object.hasOwn(state.actors, id);
  const out = [];
  let lasting = []; // links carried from step to step

  (scene.steps ?? []).forEach((spec, index) => {
    const base = cloneState(state);
    const tracks = [];
    const emits = [];
    const becomes = [];
    const compared = [];
    const links = lasting.map((l) => ({ ...l, at: -Infinity }));
    let cursor = 0.15;
    let run = null;
    let firstSet = null; // the rule runs while a variable is on its way, so the event a `set` causes is an event of the run
    const push = (t) => { tracks.push(t); return t.at + t.dur; };

    for (const act of list(spec.do)) {
      const who = orderActors(list(act.who).filter(known), act.order, state);
      const gap = who.length > 12 ? STAGGER[0] : who.length > 5 ? STAGGER[1] : STAGGER[2];
      let end = cursor;
      switch (act.verb) {
        case 'add':
          who.forEach((id, i) => {
            const a = state.actors[id];
            if (a.lift >= 1) return;
            end = Math.max(end, push({ kind: 'lift', actor: id, at: cursor + i * LIFT_STAGGER, dur: LIFT_SECONDS, ease: 'linear', from: a.lift, to: 1 }));
            a.lift = 1;
          });
          break;
        case 'remove':
          who.forEach((id, i) => {
            const a = state.actors[id];
            if (a.lift <= 0) return;
            end = Math.max(end, push({ kind: 'lift', actor: id, at: cursor + i * gap, dur: LIFT_SECONDS * 0.45, ease: 'linear', from: a.lift, to: 0 }));
            a.lift = 0;
            // what joined it to something else goes with it
            for (let k = links.length - 1; k >= 0; k -= 1) if (links[k].from === id || links[k].to === id) links.splice(k, 1);
          });
          break;
        case 'move':
        case 'attach':
          who.forEach((id, i) => {
            const a = state.actors[id];
            const target = geo.pose(act.to, id);
            if (!target) return;
            const d = dist(a.pos, target.pos);
            const size = geo.size(id);
            // long moves are chains of short tweens through way points on the arc
            const legs = Math.max(1, Math.ceil((0.25 + 0.05 * d / Math.max(size, 1e-6)) / TWEEN_MAX));
            const legDur = clamp((0.25 + 0.05 * d / Math.max(size, 1e-6)) / legs, 0.2, TWEEN_MAX);
            const at = cursor + i * gap;
            const t1 = push({ kind: 'pose', actor: id, at, dur: legDur * legs, ease: 'inOut', from: { pos: a.pos.slice(), rot: a.rot }, to: { pos: target.pos.slice(), rot: target.rot ?? a.rot }, arc: Math.min(d * 0.25, size * 0.8), legs });
            a.pos = target.pos.slice();
            a.rot = target.rot ?? a.rot;
            end = Math.max(end, t1);
            if (act.verb === 'attach') end = Math.max(end, push({ kind: 'squash', actor: id, at: t1 - 0.04, dur: 0.22, ease: 'pulse', from: 0, to: 0.06 }));
          });
          break;
        case 'become': {
          const into = known(act.to) ? act.to : null;
          who.forEach((id) => {
            const a = state.actors[id];
            becomes.push({ from: id, to: into, at: cursor, dur: TWEEN_MAX });
            push({ kind: 'scale', actor: id, at: cursor, dur: TWEEN_MAX, ease: 'inOut', from: a.scale, to: 0.02 });
            end = Math.max(end, push({ kind: 'alpha', actor: id, at: cursor, dur: TWEEN_MAX, ease: 'inOut', from: a.alpha, to: 0 }));
            a.scale = 0.02; a.alpha = 0;
            if (!into) return;
            const b = state.actors[into];
            const home = geo.home(into);
            // the new thing starts where the old one stood and has its own size and place at the end
            push({ kind: 'lift', actor: into, at: cursor, dur: 0.001, ease: 'linear', from: b.lift, to: 1, instant: true });
            push({ kind: 'alpha', actor: into, at: cursor, dur: TWEEN_MAX, ease: 'inOut', from: 0, to: 1 });
            push({ kind: 'scale', actor: into, at: cursor, dur: TWEEN_MAX, ease: 'back', from: 0.3, to: 1 });
            end = Math.max(end, push({ kind: 'pose', actor: into, at: cursor, dur: TWEEN_MAX, ease: 'inOut', from: { pos: a.pos.slice(), rot: b.rot }, to: { pos: home.pos.slice(), rot: home.rot ?? 0 }, arc: 0, legs: 1 }));
            Object.assign(b, { lift: 1, alpha: 1, scale: 1, pos: home.pos.slice() });
          });
          break;
        }
        case 'from': {
          const src = known(act.from) ? state.actors[act.from] : null;
          who.forEach((id, i) => {
            const a = state.actors[id];
            const at = cursor + i * STAGGER[2];
            const target = { pos: a.pos.slice(), rot: a.rot };
            const start = src ? src.pos.slice() : a.pos.slice();
            push({ kind: 'lift', actor: id, at, dur: 0.001, ease: 'linear', from: a.lift, to: 1, instant: true });
            push({ kind: 'scale', actor: id, at, dur: TWEEN_MAX, ease: 'back', from: 0.15, to: 1 });
            end = Math.max(end, push({ kind: 'pose', actor: id, at, dur: TWEEN_MAX, ease: 'inOut', from: { pos: start, rot: a.rot }, to: target, arc: dist(start, target.pos) * 0.3, legs: 1 }));
            a.lift = 1;
          });
          break;
        }
        case 'set':
          for (const [name, value] of Object.entries(act.set ?? {})) {
            if (typeof value !== 'number') continue; // expressions are resolved by the caller before compiling
            const fromV = state.vars[name] ?? value;
            firstSet ??= cursor;
            end = Math.max(end, push({ kind: 'var', name, at: cursor, dur: TWEEN_MAX, ease: 'inOut', from: fromV, to: value }));
            state.vars[name] = value;
          }
          break;
        case 'run':
          run = { start: cursor };
          break;
        case 'emit': {
          const fx = EFFECTS.includes(act.fx ?? act.effect ?? act.set?.effect) ? (act.fx ?? act.effect ?? act.set.effect) : 'puffs';
          const to = typeof act.to === 'string' && known(act.to) ? act.to : null;
          who.forEach((id, i) => {
            if (LASTING.includes(fx) && (to !== null || fx === 'trail')) {
              // the same pair is joined once: emitting again restarts it
              for (let k = links.length - 1; k >= 0; k -= 1) if (links[k].fx === fx && links[k].from === id && links[k].to === to) links.splice(k, 1);
              links.push({ fx, from: id, to: fx === 'trail' ? null : to, at: cursor + i * gap, n: act.n ?? null });
            } else emits.push({ at: cursor + i * gap, actor: id, fx: LASTING.includes(fx) ? 'puffs' : fx, n: act.n ?? 12, anchor: typeof act.to === 'string' && !known(act.to) ? act.to : null });
          });
          end = cursor + 0.3;
          break;
        }
        case 'point': {
          const others = Object.keys(state.actors).filter((id) => !who.includes(id) && state.actors[id].lift > 0);
          // a handover hands the whole scene to the learner: the ring marks what to change and nothing is washed out
          const wash = spec.shot === 'handover' ? 0 : POINT_DIM;
          for (const id of others) if (state.actors[id].dim !== wash) push({ kind: 'dim', actor: id, at: cursor, dur: 0.3, ease: 'inOut', from: state.actors[id].dim, to: wash });
          for (const id of others) state.actors[id].dim = wash;
          who.forEach((id, i) => {
            if (state.actors[id].dim > 0) { push({ kind: 'dim', actor: id, at: cursor, dur: 0.3, ease: 'inOut', from: state.actors[id].dim, to: 0 }); state.actors[id].dim = 0; }
            end = Math.max(end, push({ kind: 'ring', actor: id, at: cursor + i * STAGGER[2], dur: 0.9, ease: 'linear', from: 0, to: 1 }));
          });
          break;
        }
        case 'open':
          who.forEach((id) => {
            const a = state.actors[id];
            end = Math.max(end, push({ kind: 'cut', actor: id, at: cursor, dur: TWEEN_MAX, ease: 'out', from: a.cut, to: a.cut > 0.5 ? 0 : 1 }));
            a.cut = a.cut > 0.5 ? 0 : 1;
          });
          break;
        case 'compare':
          // the values of the step's start are state A; the world draws A beside the live value for each of these
          for (const id of who) if (!compared.includes(id)) compared.push(id);
          end = cursor + 0.2;
          break;
        default:
          break;
      }
      cursor = Math.max(cursor, end) + 0.12;
    }

    // a step that does not point undims what the last one dimmed
    if (!list(spec.do).some((a) => a.verb === 'point')) {
      for (const [id, a] of Object.entries(state.actors)) {
        if (a.dim > 0) { tracks.push({ kind: 'dim', actor: id, at: 0, dur: 0.3, ease: 'inOut', from: a.dim, to: 0 }); a.dim = 0; }
      }
    }
    if (spec.cut && known(spec.cut) && state.actors[spec.cut].cut < 1) {
      tracks.push({ kind: 'cut', actor: spec.cut, at: Math.min(cursor, 0.6), dur: TWEEN_MAX, ease: 'out', from: state.actors[spec.cut].cut, to: 1 });
      state.actors[spec.cut].cut = 1;
    }
    for (const a of Object.values(state.actors)) a.ring = 0;

    if (spec.run || run) {
      const r = spec.run ?? {};
      run = {
        start: firstSet ?? run?.start ?? cursor,
        for: typeof r.for === 'number' ? r.for : null,
        until: typeof r.until === 'string' ? r.until : null,
        rate: clamp(typeof r.rate === 'number' ? r.rate : 1, 0.1, 8),
        ticks: Number.isInteger(r.ticks) ? r.ticks : null,
      };
    }
    out.push({
      index, for: spec.for ?? null, duration: cursor + HOLD, tracks, base, end: cloneState(state), run, emits,
      shot: spec.shot ?? 'wide', on: spec.on ?? null, look: spec.look ?? null, callout: spec.callout ?? null, cut: spec.cut ?? null,
      compare: list(spec.do).some((a) => a.verb === 'compare'), compared, becomes, links,
    });
    lasting = links.filter((l) => state.actors[l.from]?.lift > 0 && (l.to === null || state.actors[l.to]?.lift > 0)).map((l) => ({ ...l }));
    // a cutaway lasts for its step only (C: "cutaway only on the shot that needs it")
    if (spec.cut && known(spec.cut)) state.actors[spec.cut].cut = 0;
  });
  return out;
}

function applyTrack(state, tr, u) {
  const e = (EASES[tr.ease] ?? EASES.inOut)(u);
  if (tr.kind === 'var') { state.vars[tr.name] = tr.from + (tr.to - tr.from) * e; return; }
  const a = state.actors[tr.actor];
  if (!a) return;
  if (tr.kind === 'pose') {
    for (let i = 0; i < 3; i += 1) a.pos[i] = tr.from.pos[i] + (tr.to.pos[i] - tr.from.pos[i]) * e;
    a.pos[2] += Math.sin(Math.PI * u) * (tr.arc ?? 0);
    a.rot = tr.from.rot + (tr.to.rot - tr.from.rot) * e;
    return;
  }
  a[tr.kind] = tr.from + (tr.to - tr.from) * e;
}

/**
 * The state of a compiled step at time t (seconds from the step's start). Pure.
 * @param {object} step from compileSteps @param {number} t
 * @returns {{ actors: object, vars: object }} a fresh object each call
 */
export function evaluate(step, t) {
  const state = cloneState(step.base);
  for (const tr of step.tracks) {
    if (t <= tr.at) continue;
    applyTrack(state, tr, Math.min(1, (t - tr.at) / tr.dur));
  }
  // a cutaway that the step ends with is undone by the next step's base, not here
  Object.defineProperty(state, 'clock', { value: { index: step.index, t, step }, enumerable: false });
  return state;
}

/** How far an actor has been lifted by the step's own tracks at time t, whatever a hand on the lift slider says. Pure. */
export function liftAt(step, id, t) {
  let lift = step.base.actors[id]?.lift ?? 0;
  for (const tr of step.tracks) if (tr.kind === 'lift' && tr.actor === id && t > tr.at) lift = tr.from + (tr.to - tr.from) * Math.min(1, (t - tr.at) / tr.dur);
  return lift;
}

/** The rule variables alone at time t: what the kernel is given as inputs. Pure. */
export function varsAt(step, t) {
  const vars = { ...step.base.vars };
  for (const tr of step.tracks) {
    if (tr.kind !== 'var' || t <= tr.at) continue;
    const e = (EASES[tr.ease] ?? EASES.inOut)(Math.min(1, (t - tr.at) / tr.dur));
    vars[tr.name] = tr.from + (tr.to - tr.from) * e;
  }
  return vars;
}

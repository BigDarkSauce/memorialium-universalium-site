// The bench's rules, pure: where slots sit, how a drop snaps, why a part cannot go on yet, which
// breaks are live, in what order their choreography plays, and when the build is complete.
// Everything that decides is here or in core (run, solve); bench.js only draws and listens.

import { run, solve, init } from '../core/check/index.js';

/** Screen-space snap radius by pointer type, CSS pixels (forgiving on touch). */
export const SNAP_RADIUS = Object.freeze({ mouse: 60, pen: 60, touch: 78, key: Infinity });

/** One-word verdict shown after a break's effect. */
export const VERDICT = Object.freeze({ pop: 'Popped', smoke: 'Smoking', burn: 'Burnt', crack: 'Cracked', leak: 'Leaking', stall: 'Stalled', collapse: 'Collapsed' });

/** Role to tone: the role colour of a part's plinth, chip and inspector. */
export const ROLE_TONE = Object.freeze({ foundational: 'd', relational: 'b', material: 'c', effectual: 'a' });

/** Choreography timings, milliseconds (SPEC: commit after about 160 ms). */
export const BEAT = Object.freeze({ flare: 160, commit: 160, effect: 1200, stagger: 260 });

const list = (v) => (Array.isArray(v) ? v : []);

/**
 * Bench coordinates for every slot. `slot.at` is [x, y, z] in any unit: x to the right, y towards
 * the viewer (as on a plate), z up. The set is centred and scaled so that the closest two slots sit
 * a comfortable part-width apart, whatever unit the author used.
 * @param {{ id: string, slot?: { at?: number[] } }[]} parts
 * @param {{ pitch?: number }} [opts] pitch: world distance between the two closest slots
 * @returns {{ at: Record<string, [number, number, number]>, size: number, half: [number, number] }}
 *   at: world position per part (x right, y away from the viewer, z up); size: world width of one
 *   part's 100-unit glyph box; half: half extents of the occupied area
 */
export function fitSlots(parts, opts = {}) {
  const pitch = opts.pitch ?? 130;
  const raw = list(parts).map((p) => {
    const [x = 0, y = 0, z = 0] = list(p.slot?.at).map(Number);
    return { id: p.id, x: Number.isFinite(x) ? x : 0, y: Number.isFinite(y) ? y : 0, z: Number.isFinite(z) ? z : 0 };
  });
  if (raw.length === 0) return { at: {}, size: 100, half: [pitch / 2, pitch / 2] };
  let nearest = Infinity;
  for (let i = 0; i < raw.length; i += 1) {
    for (let j = i + 1; j < raw.length; j += 1) {
      const d = Math.hypot(raw[i].x - raw[j].x, raw[i].y - raw[j].y, raw[i].z - raw[j].z);
      if (d > 1e-9) nearest = Math.min(nearest, d);
    }
  }
  const unit = Number.isFinite(nearest) ? pitch / nearest : 1;
  const xs = raw.map((r) => r.x);
  const ys = raw.map((r) => r.y);
  const cx = (Math.min(...xs) + Math.max(...xs)) / 2;
  const cy = (Math.min(...ys) + Math.max(...ys)) / 2;
  const zMin = Math.min(...raw.map((r) => r.z));
  const at = {};
  for (const r of raw) at[r.id] = [(r.x - cx) * unit, (cy - r.y) * unit, (r.z - zMin) * unit];
  return { at, size: pitch * 0.74, half: [((Math.max(...xs) - Math.min(...xs)) / 2) * unit + pitch * 0.62, ((Math.max(...ys) - Math.min(...ys)) / 2) * unit + pitch * 0.62] };
}

/**
 * The slot a pointer would snap to: the nearest projected slot within the radius.
 * @param {{ id: string, x: number, y: number }[]} points projected slot centres, CSS pixels
 * @param {number} x @param {number} y
 * @param {number} [radius]
 * @returns {{ id: string, distance: number } | null}
 */
export function nearestSlot(points, x, y, radius = SNAP_RADIUS.mouse) {
  let best = null;
  for (const pt of list(points)) {
    const distance = Math.hypot(pt.x - x, pt.y - y);
    if (distance <= radius && (best === null || distance < best.distance)) best = { id: pt.id, distance };
  }
  return best;
}

const partOf = (inst, id) => list(inst.parts).find((p) => p.id === id) ?? null;
const nameOf = (inst, id) => partOf(inst, id)?.name ?? id;

/** The op that places a part, or null. @returns {{ id: string, verb: string, part: string, say: string } | null} */
export function placeOp(inst, partId) {
  return list(inst.ops).find((o) => o.verb === 'place' && o.part === partId) ?? null;
}

/**
 * Why a part cannot be placed now, in words that name what is missing; null when it can.
 * (The core enforces the same rule in run(); this is for hints before the attempt.)
 * @param {object} inst @param {{ placed: string[] }} state @param {string} partId
 * @returns {{ code: 'needs'|'placed'|'unknown', message: string, missing: string[] } | null}
 */
export function prerequisite(inst, state, partId) {
  const part = partOf(inst, partId);
  if (!part) return { code: 'unknown', message: `There is no part "${partId}" on this bench`, missing: [] };
  if (list(state.placed).includes(partId)) return { code: 'placed', message: `${part.name} is already on the bench`, missing: [] };
  const missing = list(part.needs).filter((id) => !list(state.placed).includes(id));
  if (missing.length === 0) return null;
  return { code: 'needs', message: `${part.name} goes on after ${missing.map((id) => nameOf(inst, id)).join(' and ')}`, missing };
}

/**
 * Try to put a part on a slot. A wrong slot or a missing prerequisite is refused with a named
 * reason; nothing is ever refused silently.
 * @param {object} inst @param {object} state a BenchState
 * @param {string} partId the part in hand @param {string} slotId the slot's own part id
 * @returns {{ state: object, done: boolean, note: null | { code: string, message: string, missing?: string[] }, triggered: object[], readings: object }}
 */
export function dropOn(inst, state, partId, slotId) {
  const still = (code, message, extra = {}) => ({ state, done: false, note: { code, message, ...extra }, triggered: [], readings: {} });
  const part = partOf(inst, partId);
  if (!part) return still('unknown', `There is no part "${partId}" on this bench`);
  if (slotId !== partId) {
    const taken = list(state.placed).includes(slotId);
    return still('wrong-slot', taken ? `${nameOf(inst, slotId)} already sits there; ${part.name} has its own place` : `That place is shaped for ${nameOf(inst, slotId)}, not for ${part.name}`);
  }
  if (list(state.placed).includes(partId)) return still('placed', `${part.name} is already on the bench`);
  const op = placeOp(inst, partId);
  if (op && !list(state.done).includes(op.id)) return run(inst, state, { type: 'op', id: op.id });
  // lifted off earlier and put back: the op is done, the part returns
  const need = prerequisite(inst, state, partId);
  if (need) return still(need.code, need.message, { missing: need.missing });
  return run(inst, state, { type: 'set', name: `${partId}.placed`, value: true });
}

/** A BenchState as the flat values solve() reads. @returns {Record<string, number|string|boolean>} */
export function envOf(inst, state) {
  const env = { ...state.vars, power: state.power === true };
  for (const p of list(inst.parts)) {
    env[`${p.id}.placed`] = list(state.placed).includes(p.id);
    if (p.orient) env[`${p.id}.orient`] = state.orient?.[p.id] ?? p.orient.correct;
  }
  return env;
}

/** Readings and the ids of the breaks whose condition is true right now. */
export function evaluate(inst, state) {
  const { values, breaks } = solve(inst, envOf(inst, state));
  return { readings: values, active: breaks };
}

/**
 * Recovery is changing the cause: a break that has happened is cleared as soon as its own
 * condition is false again (the part is replaced), and stays while the cause stays.
 * @param {object} inst @param {object} state
 * @returns {{ state: object, repaired: { id: string, at: string, effect: string }[] }} the same state object when nothing changed
 */
export function reconcile(inst, state) {
  const { active } = evaluate(inst, state);
  const repaired = list(state.broken).filter((b) => !active.includes(b.id));
  if (repaired.length === 0) return { state, repaired };
  return { state: { ...state, broken: state.broken.filter((b) => active.includes(b.id)) }, repaired };
}

/**
 * The engine-owned timetable of a set of breaks that fired together. Order is the spec's own
 * order of `breaks`, never the order of arrival, so the same cause always plays the same way.
 * @param {object} inst
 * @param {{ id: string, at: string, effect: string, why?: string, fix?: string }[]} triggered
 * @param {{ reduced?: boolean }} [opts] reduced motion: everything lands at once, no effect time
 * @returns {{ id: string, at: string, effect: string, why: string, fix: string, verdict: string, start: number, commit: number, end: number }[]}
 *   times in milliseconds from the moment the breaks fired
 */
export function choreography(inst, triggered, opts = {}) {
  const order = new Map(list(inst.breaks).map((b, i) => [b.id, i]));
  const sorted = list(triggered).slice().sort((a, b) => (order.get(a.id) ?? Infinity) - (order.get(b.id) ?? Infinity));
  return sorted.map((b, i) => {
    const start = opts.reduced ? 0 : i * BEAT.stagger;
    return {
      id: b.id, at: b.at, effect: b.effect, why: b.why ?? '', fix: b.fix ?? '', verdict: VERDICT[b.effect] ?? 'Broken',
      start, commit: opts.reduced ? 0 : start + BEAT.commit, end: opts.reduced ? 0 : start + BEAT.commit + BEAT.effect,
    };
  });
}

/**
 * What the bench shows of its breaks at this instant. A break the learner has just caused is a
 * moment of suspense: readings, name plates and the status line wait until its effect has played,
 * and the verdict comes after. A break the step itself shows (`told`: the view put the bench in
 * that state) is a statement, so nothing waits: the readings the step talks about and the verdict
 * are on the board from the first frame, while the effect plays beside them.
 * @param {{ id: string }[]} broken the state's broken list
 * @param {{ id: string, told?: boolean }[]} pending breaks whose choreography is playing
 * @param {Set<string>|string[]} committed ids of the breaks whose effect has landed
 * @returns {{ waiting: boolean, settled: string[] }} waiting: hold readings, names and status back;
 *   settled: ids of the breaks whose verdict is shown
 */
export function breakFace(broken, pending, committed) {
  const landed = committed instanceof Set ? committed : new Set(list(committed));
  const playing = new Map(list(pending).map((e) => [e.id, e.told === true]));
  return {
    waiting: [...playing.values()].some((told) => !told),
    settled: list(broken).filter((b) => (playing.has(b.id) ? playing.get(b.id) : landed.has(b.id))).map((b) => b.id),
  };
}

/**
 * The one word for a broken state. When the step marks the break with a word of its own, that word
 * is the state's name everywhere (the verdict stamp and the part's name plate); otherwise the
 * effect's stock word. Two different words for one state read as two different states.
 * @param {{ id: string, effect: string }} broken
 * @param {{ id: string, as: string }[]} [marks] the view's marks
 * @returns {string}
 */
export function verdictWord(broken, marks = []) {
  const own = list(marks).find((m) => m && m.id === broken.id && typeof m.as === 'string' && m.as.trim() !== '');
  return own ? own.as.trim() : VERDICT[broken.effect] ?? 'Broken';
}

/**
 * Completion is read from the state, never from clicks: every op done, every part on the bench,
 * and nothing broken.
 * @param {object} inst @param {object} state
 * @returns {boolean}
 */
export function isComplete(inst, state) {
  const ops = list(inst.ops);
  if (ops.length === 0) return false;
  return ops.every((o) => list(state.done).includes(o.id)) && list(inst.parts).every((p) => list(state.placed).includes(p.id)) && list(state.broken).length === 0;
}

/**
 * The state after the first `count` authored ops, from a fresh bench. Used by the bench timeline:
 * the demonstration is a pure function of time.
 * @param {object} inst @param {number} count
 * @returns {object} BenchState
 */
export function replay(inst, count) {
  let state = init(inst);
  for (const op of list(inst.ops).slice(0, Math.max(0, count))) {
    const step = run(inst, state, { type: 'op', id: op.id });
    state = step.state;
  }
  return state;
}

const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);

/**
 * What a step's view asks of a bench, read without touching any state. The bench a view shows is a
 * function of the view alone, never of what was shown before it:
 *   reveal   the parts on the table; a part that is not revealed is neither in the tray nor on the board
 *   play     the ops the step demonstrates ("run": all of them). The bench starts with every op
 *            before the first of them done, and the timeline performs them one by one
 *   no play  a still: every op of a revealed part is done. An op of the whole bench (power) needs
 *            every part revealed. A probe is a result, so it is taken only when the view shows
 *            results (it marks something, or it is the overview); a view that only sets values
 *            keeps the readings back, which is what lets a prediction come before them
 *   set      values, and `<part>.placed`, applied after the ops before the demonstration
 * @param {object} inst a bench instrument
 * @param {object} [view] a View (SPEC section 5)
 * @returns {{ shown: Set<string>|null, before: string[], path: string[], sets: [string, unknown][], key: string }}
 *   shown: null when every part is revealed; before: op ids done at the start; path: op ids the
 *   timeline performs; key: changes exactly when the assembly this view shows changes (values do
 *   not change it, so a slider can move without undoing what the learner built)
 */
export function viewPlan(inst, view = {}) {
  const v = isObj(view) ? view : {};
  const parts = list(inst.parts).map((p) => p.id);
  const ops = list(inst.ops);
  const revealed = Array.isArray(v.reveal) ? new Set(v.reveal.filter((id) => parts.includes(id))) : null;
  const whole = revealed === null || parts.every((id) => revealed.has(id));
  const has = (id) => revealed === null || revealed.has(id);
  const asked = v.play === 'run' ? ops.map((o) => o.id) : list(v.play?.path).filter((id) => ops.some((o) => o.id === id));
  const sets = Object.entries(isObj(v.set) ? v.set : {});
  let before;
  let path = [];
  if (asked.length > 0) {
    const first = Math.min(...asked.map((id) => ops.findIndex((o) => o.id === id)));
    before = ops.slice(0, first).map((o) => o.id);
    path = ops.slice(first).filter((o) => asked.includes(o.id)).map((o) => o.id);
  } else {
    const results = list(v.mark).length > 0 || v.frame === 'overview';
    before = ops.filter((o) => (o.part ? has(o.part) : whole) && (o.verb !== 'probe' || results)).map((o) => o.id);
  }
  const placedSets = sets.filter(([name]) => name.endsWith('.placed')).map(([name, value]) => `${name}=${String(value)}`).sort();
  return {
    shown: whole ? null : revealed, before, path, sets,
    key: JSON.stringify([whole ? 'all' : [...revealed].sort(), before, path, placedSets]),
  };
}

/**
 * The bench a view shows after the first `count` ops of its demonstration.
 * @param {object} inst @param {object} [view]
 * @param {number} [count] how many ops of the plan's path are done (default: none; Infinity: all)
 * @returns {{ state: object, notes: string[] }} notes: what the bench refused on the way, in reader words
 */
export function stateForView(inst, view = {}, count = 0) {
  const plan = viewPlan(inst, view);
  const notes = [];
  let state = init(inst);
  const act = (event) => {
    try {
      const step = run(inst, state, event);
      if (step.note) notes.push(step.note.message); else state = step.state;
    } catch (err) {
      if (!(err instanceof RangeError)) throw err;
      notes.push(err.message);
    }
  };
  for (const id of plan.before) act({ type: 'op', id });
  for (const [name, value] of plan.sets) act({ type: 'set', name, value });
  for (const id of plan.path.slice(0, Math.max(0, count))) act({ type: 'op', id });
  return { state, notes };
}

/**
 * A step's view on the bench the reader already has (same assembly, other values): the values
 * move, what was built stays. A break these values cause is the step's own statement, exactly as
 * on a fresh mount, so its choreography is `told` and nothing waits for the effect: readings,
 * names and the verdict are there in the frame the step is shown (breakFace).
 * @param {object} inst @param {object} state the bench as it stands
 * @param {[string, unknown][]} sets the view's values (viewPlan().sets); `<part>.placed` is skipped
 * @param {{ reduced?: boolean }} [opts]
 * @returns {{ state: object, changed: boolean, plays: object[], triggered: object[], repaired: object[], notes: string[] }}
 *   plays: choreography entries for the breaks that fired, each `told: true`
 */
export function retune(inst, state, sets, opts = {}) {
  const notes = [];
  const triggered = [];
  let next = state;
  for (const [name, value] of list(sets)) {
    if (name.endsWith('.placed') || next.vars?.[name] === value) continue;
    try {
      const step = run(inst, next, { type: 'set', name, value });
      if (step.note) { notes.push(step.note.message); continue; }
      next = step.state;
      triggered.push(...list(step.triggered));
    } catch (err) {
      if (!(err instanceof RangeError)) throw err;
      notes.push(err.message);
    }
  }
  const fixed = reconcile(inst, next);
  const live = triggered.filter((b, i) => fixed.state.broken.some((x) => x.id === b.id) && triggered.findIndex((x) => x.id === b.id) === i);
  const plays = choreography(inst, live, opts).map((e) => ({ ...e, told: true, flared: false, committed: false }));
  return { state: fixed.state, changed: fixed.state !== state, plays, triggered: live, repaired: fixed.repaired, notes };
}

/**
 * A variable's identifier as words a reader can say: "heatIn" is "Heat in", "sink.placed" is
 * "Sink placed". A symbol of one or two characters (q, T1) is left as it is.
 * @param {string} id @returns {string}
 */
export function humanName(id) {
  const text = String(id ?? '').trim();
  if (text.length <= 2) return text;
  const words = text.replace(/([a-z0-9])([A-Z])/g, '$1 $2').replace(/([A-Z]+)([A-Z][a-z])/g, '$1 $2').split(/[\s._-]+/).filter(Boolean)
    .map((w) => (w.length > 1 && w === w.toUpperCase() ? w : w.toLowerCase()));
  if (words.length === 0) return text;
  return [words[0][0].toUpperCase() + words[0].slice(1), ...words.slice(1)].join(' ');
}

/** Rotation about the vertical for an orientation option, radians: options are evenly spaced turns. */
export function orientAngle(options, value) {
  const n = list(options).length;
  const i = list(options).indexOf(value);
  return n > 0 && i >= 0 ? (i / n) * Math.PI * 2 : 0;
}

/**
 * The ruled scale of a gauge: from zero to twice the working value, stretched if the reading runs
 * past it, with the working value marked.
 * @param {number|null} nominal the reading on a finished, working bench
 * @param {number|null} value the reading now
 * @returns {{ lo: number, hi: number, at: number|null, mark: number|null }} at and mark are 0..1 positions
 */
export function gaugeScale(nominal, value) {
  const finite = (v) => typeof v === 'number' && Number.isFinite(v);
  const n = finite(nominal) ? nominal : 0;
  const v = finite(value) ? value : null;
  const lo = Math.min(0, n, v ?? 0);
  let hi = Math.max(0, n * 2, (v ?? 0) * 1.08);
  if (!(hi > lo)) hi = lo + 1;
  const pos = (x) => (x - lo) / (hi - lo);
  return { lo, hi, at: v === null ? null : pos(v), mark: finite(nominal) ? pos(n) : null };
}

/** A reading as text: at most three significant figures, no trailing zeros. */
export function formatReading(value) {
  if (typeof value !== 'number' || !Number.isFinite(value)) return '—';
  if (value === 0) return '0';
  const abs = Math.abs(value);
  if (abs >= 1000 || abs < 0.01) return value.toExponential(2).replace(/\.?0+e/, 'e').replace('e+', 'e');
  return String(Number(value.toPrecision(3)));
}

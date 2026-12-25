/**
 * The verbs of a figure (plan 3.7, after Manim), as plain data, and the timing of a beat.
 *
 *   draw(id)  write(id)  fade(id, { to: 1 | 0, dx, dy })  become(id, props)  move(id, { to | by })
 *   replace(from, to)  fromCopy(from, to)  match(from, to)  set(tracker, value)  indicate(id)
 *   frame(ids | view, margin)  lag(ratio, ...anims)  seq(...anims)
 *
 * Every builder takes a last argument `{ at, dur, rate }`: seconds after the beat (or its group) starts,
 * seconds it lasts (default 0.6), and the name of a rate function. `timeline(beat)` lays the leaves out in
 * time; `beatDuration(fig, i)` is the longest of them plus the beat's hold.
 */

export const RATES = Object.freeze({
  linear: (u) => u,
  smooth: (u) => u * u * u * (u * (6 * u - 15) + 10),
  thereAndBack: (u) => RATES.smooth(u < 0.5 ? 2 * u : 2 - 2 * u),
  doubleSmooth: (u) => (u < 0.5 ? 0.5 * RATES.smooth(2 * u) : 0.5 + 0.5 * RATES.smooth(2 * u - 1)),
  rushInto: (u) => 2 * RATES.smooth(u / 2),
  rushFrom: (u) => 2 * RATES.smooth(u / 2 + 0.5) - 1,
});

export const VERBS = Object.freeze(['draw', 'write', 'fade', 'become', 'replace', 'fromCopy', 'match', 'move', 'set', 'indicate', 'frame', 'lag', 'seq']);
export const DEFAULT_DUR = 0.6;
export const DEFAULT_RATE = Object.freeze({ indicate: 'thereAndBack' });

const timing = ({ at, dur, rate } = {}) => ({ ...(at === undefined ? {} : { at }), ...(dur === undefined ? {} : { dur }), ...(rate === undefined ? {} : { rate }) });

export const draw = (id, o) => ({ verb: 'draw', id, ...timing(o) });
export const write = (id, o) => ({ verb: 'write', id, ...timing(o) });
export const fade = (id, o = {}) => ({ verb: 'fade', id, to: o.to ?? 1, ...(o.dx === undefined ? {} : { dx: o.dx }), ...(o.dy === undefined ? {} : { dy: o.dy }), ...timing(o) });
export const become = (id, props, o) => ({ verb: 'become', id, props: { ...props }, ...timing(o) });
export const replace = (from, to, o) => ({ verb: 'replace', from, to, ...timing(o) });
export const fromCopy = (from, to, o) => ({ verb: 'fromCopy', from, to, ...timing(o) });
export const match = (from, to, o) => ({ verb: 'match', from, to, ...timing(o) });
export const move = (id, o = {}) => ({ verb: 'move', id, ...(o.to ? { to: { x: o.to.x, y: o.to.y } } : {}), ...(o.by ? { by: { dx: o.by.dx ?? 0, dy: o.by.dy ?? 0 } } : {}), ...timing(o) });
export const set = (tracker, value, o) => ({ verb: 'set', tracker, value, ...timing(o) });
export const indicate = (id, o) => ({ verb: 'indicate', id, ...timing(o) });
export const frame = (target, margin = 0, o) => ({ verb: 'frame', ...(Array.isArray(target) ? { ids: [...target] } : { view: { ...target } }), margin, ...timing(o) });
export const lag = (ratio, ...anims) => ({ verb: 'lag', ratio, anims });
export const seq = (...anims) => ({ verb: 'seq', anims });
/** A dependant: object `id` takes what the named function of derive.js makes of `inputs`. */
export const derive = (id, fn, inputs = {}) => ({ id, fn, inputs });

const durOf = (a) => (typeof a.dur === 'number' && a.dur > 0 ? a.dur : DEFAULT_DUR);

/** Lay `anims` out from `t0`: returns the leaves with their start and length, and when the last one ends. */
function lay(anims, t0, mode, ratio, out) {
  let cursor = t0; let end = t0;
  for (const a of anims ?? []) {
    const start = mode === 'par' ? t0 : cursor;
    let stop;
    if (a.verb === 'lag' || a.verb === 'seq') stop = lay(a.anims, start + (a.at ?? 0), a.verb, a.ratio ?? 0, out);
    else { const s = start + (a.at ?? 0); out.push({ anim: a, start: s, dur: durOf(a) }); stop = s + durOf(a); }
    if (mode === 'seq') cursor = stop;
    else if (mode === 'lag') cursor = start + (stop - start) * ratio;
    if (stop > end) end = stop;
  }
  return end;
}

/** @returns {{ leaves: Array<{ anim: object, start: number, dur: number }>, end: number }} */
export function timeline(beat) {
  const leaves = [];
  const end = lay(beat?.anims, 0, 'par', 0, leaves);
  return { leaves, end };
}

/** Seconds beat `i` lasts: its animations, then its hold. */
export function beatDuration(fig, i) {
  const beat = fig?.beats?.[i];
  if (!beat) throw new RangeError(`this figure has no beat ${i}`);
  return Math.ceil((timeline(beat).end + (beat.hold ?? 0)) * 1000 - 1e-6) / 1000;   // never shorter than its last animation
}

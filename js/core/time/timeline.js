// The timeline: what is on screen is a pure function of t.
// A track is { from, to, ease, apply(u) }. Rendering time t calls every track's apply with its
// progress at t and with nothing else: no history, no clock. Seeking backwards, scrubbing and
// stepping are therefore the same operation as playing. There are no timers in here; whoever owns
// the frame loop calls tick(now) (see driver.js), which is also how tests drive it without a clock.
//
// Time is in seconds. tick(now) takes milliseconds, as requestAnimationFrame supplies them.

const EPS = 1e-9;
const MAX_FRAME_MS = 100; // a tab that slept must not jump the animation

const clamp01 = (u) => (u < 0 ? 0 : u > 1 ? 1 : u);

/** Easing curves, all closed-form functions of progress u in [0, 1] with f(0) = 0 and f(1) = 1. */
export const EASES = Object.freeze({
  linear: (u) => u,
  in: (u) => u * u * u,
  out: (u) => 1 - (1 - u) ** 3,
  inOut: (u) => (u < 0.5 ? 4 * u * u * u : 1 - ((-2 * u + 2) ** 3) / 2),
  // a damped cosine: overshoots once, settles exactly at 1
  spring: (u) => (u >= 1 ? 1 : 1 - Math.exp(-6 * u) * Math.cos(9 * u) * (1 - u)),
});

function resolveEase(ease) {
  if (ease === undefined || ease === null) return EASES.inOut;
  if (typeof ease === 'function') return ease;
  if (Object.hasOwn(EASES, ease)) return EASES[ease];
  throw new RangeError(`timeline: unknown ease ${JSON.stringify(ease)}; use ${Object.keys(EASES).join(', ')} or a function`);
}

function readCues(cues, duration) {
  if (!Array.isArray(cues)) throw new TypeError('timeline: cues must be an array of { t, name }');
  const out = cues.map((c, i) => {
    if (c === null || typeof c !== 'object' || typeof c.t !== 'number' || !Number.isFinite(c.t) || c.t < 0 || c.t > duration + EPS) {
      throw new RangeError(`timeline: cue ${i} needs a time t between 0 and ${duration}`);
    }
    return Object.freeze({ t: Math.min(c.t, duration), name: typeof c.name === 'string' ? c.name : `cue-${i}`, hold: c.hold === true });
  });
  return out.sort((a, b) => a.t - b.t);
}

/**
 * @typedef {object} Timeline
 * @property {(track: { from: number, to: number, ease?: string | ((u: number) => number), apply: (u: number) => void }) => Timeline} add
 * @property {(t: number) => Timeline} seek jump to time t (clamped) and render; idempotent
 * @property {() => Timeline} play run to the next holding cue or the end; at the end, restart
 * @property {() => Timeline} pause
 * @property {(dir: number) => Timeline} step dir > 0: advance to the next cue; dir < 0: jump back to the previous cue
 * @property {(evt: 'update'|'play'|'pause'|'cue'|'end', fn: (payload: unknown) => void) => () => void} on returns the unsubscribe function
 * @property {(now: number) => boolean} tick advance by wall-clock time; false when nothing was drawn
 * @property {(fps: number) => number[]} frames times for frame-by-frame export
 * @property {number} t current time, seconds (read-only)
 * @property {boolean} playing (read-only)
 * @property {number} rate playback speed, settable, > 0
 * @property {number} duration
 * @property {readonly { t: number, name: string, hold: boolean }[]} cues
 */

/**
 * @param {{ duration: number, cues?: { t: number, name: string, hold?: boolean }[] }} spec
 *   a cue with `hold: true` stops play() (a prediction gate); step() stops at every cue
 * @param {{ reducedMotion?: boolean }} [opts] with reducedMotion, play() and step() jump straight
 *   to the next cue's end state instead of animating
 * @returns {Timeline}
 */
export function timeline(spec, opts = {}) {
  const duration = spec?.duration;
  if (typeof duration !== 'number' || !Number.isFinite(duration) || duration < 0) throw new RangeError('timeline: duration must be a number >= 0');
  const cues = readCues(spec.cues ?? [], duration);
  const stops = [...new Set([0, ...cues.map((c) => c.t), duration])].sort((a, b) => a - b);
  const reduced = opts.reducedMotion === true;
  const tracks = []; // kept sorted by (from, insertion order)
  const listeners = new Map();
  let t = 0;
  let playing = false;
  let rate = 1;
  let until = duration;
  let last = null;

  const emit = (evt, payload) => { for (const fn of [...(listeners.get(evt) ?? [])]) fn(payload); };

  // Tracks that have not started are applied at u = 0, latest first, then started tracks in
  // order of start. Where several tracks drive one property, the one that should be visible at t
  // is therefore always applied last, whatever was rendered before.
  const render = () => {
    let firstPending = tracks.length;
    for (let i = 0; i < tracks.length; i += 1) if (tracks[i].from > t + EPS) { firstPending = i; break; }
    for (let i = tracks.length - 1; i >= firstPending; i -= 1) tracks[i].apply(tracks[i].ease(0));
    for (let i = 0; i < firstPending; i += 1) {
      const k = tracks[i];
      k.apply(k.ease(k.to - k.from < EPS ? 1 : clamp01((t - k.from) / (k.to - k.from))));
    }
  };

  const nextStop = (from) => stops.find((s) => s > from + EPS);
  const prevStop = (from) => { for (let i = stops.length - 1; i >= 0; i -= 1) if (stops[i] < from - EPS) return stops[i]; return undefined; };
  const nextHold = (from) => cues.find((c) => c.hold && c.t > from + EPS)?.t ?? duration;
  const cuesIn = (lo, hi) => cues.filter((c) => c.t > lo + EPS && c.t <= hi + EPS);

  const moveTo = (target) => {
    const crossed = target > t ? cuesIn(t, target) : cues.filter((c) => Math.abs(c.t - target) <= EPS);
    t = target;
    render();
    emit('update', t);
    for (const c of crossed) emit('cue', c);
  };
  const stop = () => {
    if (!playing) return;
    playing = false;
    last = null;
    emit('pause', t);
  };
  const start = (target) => {
    until = target;
    if (playing) return;
    playing = true;
    last = null;
    emit('play', t);
  };

  const api = {
    add(track) {
      if (track === null || typeof track !== 'object' || typeof track.apply !== 'function') throw new TypeError('timeline.add: a track needs apply(u)');
      const { from, to } = track;
      if (![from, to].every((n) => typeof n === 'number' && Number.isFinite(n)) || from < 0 || to < from || to > duration + EPS) {
        throw new RangeError(`timeline.add: need 0 <= from <= to <= ${duration}, got from ${from}, to ${to}`);
      }
      const entry = { from, to, ease: resolveEase(track.ease), apply: track.apply };
      let at = tracks.length;
      while (at > 0 && tracks[at - 1].from > from) at -= 1;
      tracks.splice(at, 0, entry);
      render();
      return api;
    },
    seek(time) {
      if (typeof time !== 'number' || Number.isNaN(time)) throw new TypeError(`timeline.seek: expected a number, got ${String(time)}`);
      const target = time < 0 ? 0 : time > duration ? duration : time;
      const wasPlaying = playing;
      t = target;
      render();
      emit('update', t);
      if (wasPlaying && t >= until - EPS) until = nextHold(t);
      return api;
    },
    play() {
      if (t >= duration - EPS) { t = 0; render(); emit('update', t); }
      if (reduced) { stop(); moveTo(nextStop(t) ?? duration); if (t >= duration - EPS) emit('end', t); return api; }
      start(nextHold(t));
      return api;
    },
    pause() { stop(); return api; },
    step(dir) {
      if (typeof dir !== 'number' || dir === 0 || Number.isNaN(dir)) throw new RangeError('timeline.step: dir must be a positive or negative number');
      if (dir < 0) {
        stop();
        const target = prevStop(t);
        if (target !== undefined) moveTo(target);
        return api;
      }
      const target = nextStop(t);
      if (target === undefined) return api; // already at the end
      if (reduced || playing) { // reduced motion jumps; a press during motion finishes the motion in flight
        stop();
        moveTo(target);
        if (t >= duration - EPS) emit('end', t);
        return api;
      }
      start(target);
      return api;
    },
    tick(now) {
      if (!playing) return false;
      if (typeof now !== 'number' || !Number.isFinite(now)) throw new TypeError('timeline.tick: now must be a finite number of milliseconds');
      if (last === null) { last = now; return false; }
      const elapsed = now - last;
      last = now;
      const dt = ((elapsed < 0 ? 0 : elapsed > MAX_FRAME_MS ? MAX_FRAME_MS : elapsed) / 1000) * rate;
      if (dt <= 0) return false;
      const arrived = t + dt >= until - EPS;
      moveTo(arrived ? until : t + dt);
      if (arrived) { stop(); if (t >= duration - EPS) emit('end', t); }
      return true;
    },
    on(evt, fn) {
      if (typeof fn !== 'function') throw new TypeError('timeline.on: listener must be a function');
      if (!listeners.has(evt)) listeners.set(evt, new Set());
      listeners.get(evt).add(fn);
      return () => { listeners.get(evt).delete(fn); };
    },
    frames(fps) {
      if (typeof fps !== 'number' || !(fps > 0)) throw new RangeError('timeline.frames: fps must be > 0');
      const count = Math.round(duration * fps);
      return Array.from({ length: count + 1 }, (_, i) => Math.min(duration, i / fps));
    },
    get t() { return t; },
    get playing() { return playing; },
    get rate() { return rate; },
    set rate(value) {
      if (typeof value !== 'number' || !Number.isFinite(value) || value <= 0) throw new RangeError('timeline.rate must be a number > 0');
      rate = value;
    },
    get duration() { return duration; },
    get cues() { return cues; },
    get reducedMotion() { return reduced; },
  };
  return api;
}

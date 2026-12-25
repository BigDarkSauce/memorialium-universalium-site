// A timeline that outlives the transitions it plays. Each setView() builds a new core timeline;
// whoever holds `mount(...).timeline` (a transport, a scrub slider, the frame driver) keeps one
// object whose listeners and rate carry over, and which always controls the change in progress.

const EVENTS = Object.freeze(['update', 'play', 'pause', 'cue', 'end']);

/**
 * @param {import('../core/time/timeline.js').Timeline} first
 * @returns {{ api: import('../core/time/timeline.js').Timeline, swap: (next: import('../core/time/timeline.js').Timeline) => void }}
 *   api has the interface of a core timeline; swap replaces what it controls (the old one is paused)
 */
export function relay(first) {
  let inner = first;
  let offs = [];
  let rate = 1;
  const listeners = new Map(EVENTS.map((e) => [e, new Set()]));
  const hook = () => { offs = EVENTS.map((evt) => inner.on(evt, (payload) => { for (const fn of [...listeners.get(evt)]) fn(payload); })); };
  hook();
  const api = {
    add(track) { inner.add(track); return api; },
    seek(t) { inner.seek(t); return api; },
    play() { inner.play(); return api; },
    pause() { inner.pause(); return api; },
    step(dir) { inner.step(dir); return api; },
    tick: (now) => inner.tick(now),
    frames: (fps) => inner.frames(fps),
    on(evt, fn) {
      if (!listeners.has(evt)) throw new RangeError(`timeline.on: unknown event ${JSON.stringify(evt)}; use ${EVENTS.join(', ')}`);
      if (typeof fn !== 'function') throw new TypeError('timeline.on: listener must be a function');
      listeners.get(evt).add(fn);
      return () => { listeners.get(evt).delete(fn); };
    },
    get t() { return inner.t; },
    get playing() { return inner.playing; },
    get duration() { return inner.duration; },
    get cues() { return inner.cues; },
    get reducedMotion() { return inner.reducedMotion; },
    get rate() { return rate; },
    set rate(v) { inner.rate = v; rate = v; },
  };
  const swap = (next) => {
    inner.pause();
    offs.forEach((off) => off());
    inner = next;
    inner.rate = rate;
    hook();
  };
  return { api, swap };
}

/**
 * The playback clock (pure reducers). Time is the only playback state; everything drawn is read from it.
 *   { t, playing, speed, held, done }   held: the id of an interactive hold that stopped the clock, until released
 *   start(ep) · toggle(c) · advance(c, realSeconds, ep) · seek(c, t, ep) · setSpeed(c, s) · release(c, id)
 */
export const SPEEDS = Object.freeze([0.25, 0.5, 0.75, 1, 1.25, 1.5, 2, 3]);

export const start = () => Object.freeze({ t: 0, playing: false, speed: 1, held: null, done: Object.freeze([]) });

export const toggle = (c) => (c.held ? c : Object.freeze({ ...c, playing: !c.playing }));

/** A speed between 0.1 and 4 in size; a negative speed plays the film backwards (unwinding). */
export function setSpeed(c, speed) {
  if (!(Number.isFinite(speed) && Math.abs(speed) >= 0.1 && Math.abs(speed) <= 4)) throw new RangeError('the speed is between 0.1 and 4 in size, either way');
  return Object.freeze({ ...c, speed });
}

export function seek(c, t, ep) {
  return Object.freeze({ ...c, t: Math.min(Math.max(t, 0), ep.total), held: null });
}

export function release(c, id) {
  if (c.held !== id) return c;
  return Object.freeze({ ...c, held: null, done: Object.freeze([...c.done, id]) });
}

export function advance(c, dt, ep) {
  if (!c.playing || c.held || !(dt > 0)) return c;
  const next = c.t + dt * c.speed;
  if (c.speed < 0) return next <= 0 ? Object.freeze({ ...c, t: 0, playing: false }) : Object.freeze({ ...c, t: next });
  const hold = ep.holds.filter((h) => h.t > c.t && h.t <= next && !c.done.includes(h.id)).sort((a, b) => a.t - b.t)[0];
  if (hold) return Object.freeze({ ...c, t: hold.t, playing: false, held: hold.id });
  if (next >= ep.total) return Object.freeze({ ...c, t: ep.total, playing: false });
  return Object.freeze({ ...c, t: next });
}

// The thin frame-loop driver for a timeline. It is the only place that touches a clock, and it
// asks for frames only while the timeline is playing: a paused lesson draws zero frames.

/**
 * Connect a timeline to a frame source.
 * @param {import('./timeline.js').Timeline} tl
 * @param {{ raf?: (cb: (now: number) => void) => number, caf?: (handle: number) => void }} [host]
 *   defaults to requestAnimationFrame / cancelAnimationFrame; pass fakes in tests
 * @returns {() => void} disconnect: cancels any pending frame and stops listening
 */
export function drive(tl, host = {}) {
  const raf = host.raf ?? globalThis.requestAnimationFrame?.bind(globalThis);
  const caf = host.caf ?? globalThis.cancelAnimationFrame?.bind(globalThis);
  if (typeof raf !== 'function') throw new Error('drive: no requestAnimationFrame available; pass { raf, caf }');
  let handle = null;
  const frame = (now) => {
    handle = null;
    tl.tick(now);
    if (tl.playing) handle = raf(frame);
  };
  const wake = () => { if (handle === null) handle = raf(frame); };
  const sleep = () => { if (handle !== null && typeof caf === 'function') caf(handle); handle = null; };
  const offPlay = tl.on('play', wake);
  const offPause = tl.on('pause', sleep);
  if (tl.playing) wake();
  return () => { offPlay(); offPause(); sleep(); };
}

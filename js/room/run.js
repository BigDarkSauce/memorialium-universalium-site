// The clock of a running model: calls back with the seconds that passed, on animation frames, and
// stops when told. A step is never negative and never longer than MAX_DT, so a stalled tab cannot
// make the model jump, and the loop holds no frame once stopped.

const MAX_DT = 0.1;

/**
 * @param {Window} view
 * @param {(dt: number) => void} onTick
 * @returns {{ start: () => void, stop: () => void, running: () => boolean }}
 */
export function createClock(view, onTick) {
  let frame = 0;
  let last = null;
  let on = false;
  const loop = (now) => {
    if (!on) return;
    const dt = last == null ? 0 : Math.max(0, Math.min(MAX_DT, (now - last) / 1000));
    last = now;
    try { onTick(dt); } catch (e) { on = false; frame = 0; throw e; }
    if (on) frame = view.requestAnimationFrame(loop);
  };
  return {
    start() { if (on) return; on = true; last = null; frame = view.requestAnimationFrame(loop); },
    stop() { on = false; if (frame) view.cancelAnimationFrame(frame); frame = 0; },
    running: () => on,
  };
}

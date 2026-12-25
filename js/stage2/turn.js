/**
 * The learner's turn of the lit object: a drag turns it a little about its key view and a double click
 * puts it back. Free rotation harms learners with weak spatial ability (note 33), so the turn is limited.
 */

/** How far a learner may turn the object away from the key view, in degrees. */
export const ROTATE_LIMIT_DEG = 20;
const DRAG_DEG_PER_PX = 0.25;
const DRAG_SLOP_PX = 4;

export const clampTurn = (deg) => Math.max(-ROTATE_LIMIT_DEG, Math.min(ROTATE_LIMIT_DEG, deg));

/**
 * @param {HTMLCanvasElement} canvas
 * @param {{ enabled: () => boolean, onChange: () => void }} hooks
 * @returns {{ yaw: number, pitch: number, set(yaw: number, pitch: number): void, dispose(): void }}
 */
export function createTurn(canvas, { enabled, onChange }) {
  const turn = { yaw: 0, pitch: 0 };
  const drag = { id: null, x: 0, y: 0, moved: false };
  const set = (yaw, pitch) => { turn.yaw = clampTurn(yaw); turn.pitch = clampTurn(pitch); };

  function onPointerDown(event) {
    if (!enabled() || !event.isPrimary) return;
    Object.assign(drag, { id: event.pointerId, x: event.clientX, y: event.clientY, moved: false });
  }
  function onPointerMove(event) {
    if (drag.id !== event.pointerId) return;
    const dx = event.clientX - drag.x;
    const dy = event.clientY - drag.y;
    if (!drag.moved && Math.hypot(dx, dy) < DRAG_SLOP_PX) return;
    if (!drag.moved) canvas.setPointerCapture?.(event.pointerId);
    drag.moved = true;
    drag.x = event.clientX;
    drag.y = event.clientY;
    set(turn.yaw - dx * DRAG_DEG_PER_PX, turn.pitch + dy * DRAG_DEG_PER_PX);
    onChange();
  }
  function onPointerUp(event) {
    if (drag.id !== event.pointerId) return;
    drag.id = null;
    // The click that ends a drag is not a pick.
    if (drag.moved) canvas.addEventListener('click', (e) => e.stopImmediatePropagation(), { capture: true, once: true });
  }
  function onDoubleClick() { set(0, 0); onChange(); }

  const listeners = [['pointerdown', onPointerDown], ['pointermove', onPointerMove], ['pointerup', onPointerUp], ['pointercancel', onPointerUp], ['dblclick', onDoubleClick]];
  for (const [type, handler] of listeners) canvas.addEventListener(type, handler);

  return {
    get yaw() { return turn.yaw; },
    get pitch() { return turn.pitch; },
    set,
    dispose() { for (const [type, handler] of listeners) canvas.removeEventListener(type, handler); },
  };
}

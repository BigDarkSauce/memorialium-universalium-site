/**
 * Turning the stage from the keyboard. Pure: the next yaw and pitch for a key, inside the stage's own limit.
 */

export const ROTATE_STEP_DEG = 5;
const MOVES = Object.freeze({ ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] });
const RESET = new Set(['Home', '0', 'Escape']);

/**
 * @param {{ yaw?: number, pitch?: number, limit?: number }} now from stage.orientation()
 * @param {string} key
 * @returns {{ yaw: number, pitch: number }|null} null when the key does not turn the stage
 */
export function rotateBy(now, key) {
  if (RESET.has(key)) return { yaw: 0, pitch: 0 };
  if (!Object.hasOwn(MOVES, key)) return null;
  const limit = Number.isFinite(now?.limit) ? Math.abs(now.limit) : 20;
  const clamp = (v) => Math.max(-limit, Math.min(limit, v));
  const [dy, dp] = MOVES[key];
  return { yaw: clamp((now?.yaw ?? 0) + dy * ROTATE_STEP_DEG), pitch: clamp((now?.pitch ?? 0) + dp * ROTATE_STEP_DEG) };
}

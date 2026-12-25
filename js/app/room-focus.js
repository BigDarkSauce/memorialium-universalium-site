/**
 * Where the keyboard's focus goes after the room moves to another step (platform r4, 10). It stays on the control the
 * learner pressed (Next, Back, a step tick) when the new step has one; else it goes to the step's first control. It never
 * goes to the step's title: a heading is not in the tab order and draws no ring, so every step cost two extra Tabs. A step that
 * asks something first (a prediction locks the step: it has no Next) takes the focus on its first answer, not on the rail's
 * beat chips above it (platform r5, F: "GOAL" took it, seven Tabs before the first answer).
 * Pure: the room hands in what it read from the page.
 */

/** The controls of the rail that are kept across a step. */
const KEPT = new Set(['next', 'back', 'skip-predict', 'skip-gate', 'to-predict', 'onward', 'finish']);
const FIRST = 'button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex="0"]';
/** The first answer of a question the step asks (js/app/room-rail.js: a radio group of options in an open fieldset). */
export const ANSWER = '.mu-ask .mu-options input:not([disabled])';

/**
 * @param {{ act?: string|null, pip?: boolean }} before what had the focus: a rail control's data-act, or a step tick
 * @param {number} index the step now on show
 * @returns {{ selector: string, fallback: string[]|null } | null} null: the focus was elsewhere and is left alone; fallback: tried in order
 */
export function focusPlan(before, index) {
  if (before?.pip) return { selector: `.mu-pips li:nth-child(${index + 1}) a`, fallback: null };
  const act = before?.act ?? null;
  if (!act) return null;
  // a step that has no Next (the last) or no Back (the first): the other way along, then the first control of the step
  const along = act === 'next' ? '[data-act="next"], [data-act="onward"], [data-act="finish"]' : act === 'back' ? '[data-act="back"], [data-act="next"]' : KEPT.has(act) ? `[data-act="${act}"]` : null;
  return { selector: along ?? ANSWER, fallback: [ANSWER, FIRST] };
}

/**
 * Read what has the focus now, inside the room.
 * @param {Element|null} active document.activeElement @param {Element} room
 * @returns {{ act: string|null, pip: boolean } | null}
 */
export function focusBefore(active, room) {
  if (!active || !room?.contains(active)) return null;
  if (active.closest('.mu-pips')) return { act: null, pip: true };
  const act = active.closest('[data-act]')?.dataset.act ?? null;
  return act ? { act, pip: false } : null;
}

/**
 * Keep the focus across a redraw of a box (the rail is drawn anew when the ledger or the motion changes): by the control's
 * data-act when it has one, else by its place among the box's controls.
 * @param {Element} box @param {() => void} redraw
 */
export function keepFocus(box, redraw) {
  const active = box.ownerDocument?.activeElement ?? null;
  const inside = Boolean(active && box.contains(active));
  const act = inside ? active.closest('[data-act]')?.dataset.act ?? null : null;
  const at = inside ? [...box.querySelectorAll(FIRST)].indexOf(active) : -1;
  redraw();
  if (!inside || box.contains(box.ownerDocument.activeElement)) return;
  const target = (act ? box.querySelector(`[data-act="${act}"]`) : null) ?? (at >= 0 ? box.querySelectorAll(FIRST)[at] : null) ?? box.querySelector(FIRST);
  target?.focus({ preventScroll: true });
}

/**
 * Put the focus back after the step has been drawn.
 * @param {{ selector: string, fallback: string|string[]|null } | null} plan @param {Element} rail the step's box @param {Element} room
 */
export function applyFocus(plan, rail, room) {
  if (!plan) return;
  const scope = plan.selector.startsWith('.mu-pips') ? room : rail;
  const fallbacks = [plan.fallback ?? []].flat();
  const target = scope.querySelector(plan.selector) ?? fallbacks.reduce((found, sel) => found ?? rail.querySelector(sel), null);
  target?.focus({ preventScroll: true });
}

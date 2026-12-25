// Dragging a part from the tray to the board. The hit test is screen-space proximity to the
// projected slot centres with a forgiving radius (wider on touch), not a ray through a mesh. A
// press that does not travel stays a click, so click-then-click and the keyboard keep working.

import { nearestSlot, SNAP_RADIUS } from './bench-logic.js';

const TRAVEL = 6; // pixels before a press becomes a drag

/**
 * @param {object} cfg
 * @param {HTMLElement} cfg.tray the element holding [data-part] buttons
 * @param {HTMLElement} cfg.stage the board's element (slot points are relative to it)
 * @param {() => { id: string, x: number, y: number }[]} cfg.points projected centres of the open slots
 * @param {(partId: string) => HTMLElement} cfg.chip a floating element to carry under the pointer
 * @param {(partId: string) => void} cfg.onStart
 * @param {(slotId: string|null) => void} cfg.onHover the slot the part would snap to, or null
 * @param {(partId: string, slotId: string|null) => void} cfg.onDrop slotId is null when released away from every slot
 * @returns {{ destroy: () => void, readonly justDragged: boolean }}
 */
export function trayDrag(cfg) {
  let press = null;
  let justDragged = false;

  const slotUnder = (ev) => {
    const r = cfg.stage.getBoundingClientRect();
    const hit = nearestSlot(cfg.points(), ev.clientX - r.left, ev.clientY - r.top, SNAP_RADIUS[ev.pointerType] ?? SNAP_RADIUS.mouse);
    return hit ? hit.id : null;
  };

  const onDown = (ev) => {
    const btn = ev.target.closest?.('[data-part]');
    if (!btn || ev.button > 0 || btn.dataset.state === 'placed') return;
    press = { id: btn.dataset.part, x: ev.clientX, y: ev.clientY, chip: null, pointer: ev.pointerId };
    justDragged = false;
  };

  const onMove = (ev) => {
    if (!press || ev.pointerId !== press.pointer) return;
    if (!press.chip) {
      if (Math.hypot(ev.clientX - press.x, ev.clientY - press.y) < TRAVEL) return;
      press.chip = cfg.chip(press.id);
      document.body.append(press.chip);
      cfg.onStart(press.id);
    }
    ev.preventDefault();
    press.chip.style.transform = `translate3d(${ev.clientX}px, ${ev.clientY}px, 0)`;
    const over = slotUnder(ev);
    press.chip.dataset.over = over ? 'true' : 'false';
    cfg.onHover(over);
  };

  const finish = (ev, cancelled) => {
    if (!press || ev.pointerId !== press.pointer) return;
    const { id, chip } = press;
    press = null;
    if (!chip) return;
    chip.remove();
    // swallow only the click this release may produce: it is dispatched before any timer runs
    justDragged = true;
    setTimeout(() => { justDragged = false; }, 0);
    cfg.onHover(null);
    cfg.onDrop(id, cancelled ? null : slotUnder(ev));
  };
  const onUp = (ev) => finish(ev, false);
  const onCancel = (ev) => finish(ev, true);

  cfg.tray.addEventListener('pointerdown', onDown);
  window.addEventListener('pointermove', onMove, { passive: false });
  window.addEventListener('pointerup', onUp);
  window.addEventListener('pointercancel', onCancel);

  return {
    get justDragged() { return justDragged; },
    destroy() {
      cfg.tray.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onCancel);
      press?.chip?.remove();
    },
  };
}

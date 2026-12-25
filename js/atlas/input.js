/**
 * Pointer, wheel and keys on the atlas map. This module only reads the input and says what was asked for;
 * js/atlas/main.js decides what it means. A drag moves the map, a press without a drag chooses what is
 * under it, two fingers or the wheel zoom about where they are.
 */

const DRAG_PX = 5;
const KEY_PAN_PX = 80;
const ARROWS = Object.freeze({ ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down' });

/**
 * @param {SVGSVGElement} svg
 * @param {{ pan: (dx: number, dy: number) => void, zoom: (factor: number, px: number, py: number) => void,
 *   pick: (what: { node?: string, edge?: string, slot?: string }|null) => void, move: (dir: string) => void,
 *   act: () => void, edges: () => void, escape: () => void, fit: () => void, whole: () => void, level: (step: number) => void }} on
 * @returns {() => void} removes every listener
 */
export function wireInput(svg, on) {
  const pointers = new Map();
  let dragged = false;
  let spread = 0;
  const local = (ev) => { const r = svg.getBoundingClientRect(); return { x: ev.clientX - r.left, y: ev.clientY - r.top }; };
  const whatAt = (target) => {
    const el = target instanceof Element ? target.closest('.aslot, .anode, .aedge') : null;
    if (!el) return null;
    return el.classList.contains('aslot') ? { slot: el.dataset.slot } : el.classList.contains('anode') ? { node: el.dataset.id } : { edge: el.dataset.id };
  };

  const down = (ev) => {
    if (ev.button !== undefined && ev.button > 0) return;
    pointers.set(ev.pointerId, { ...local(ev), target: ev.target });
    if (pointers.size === 1) dragged = false;
    if (pointers.size === 2) { const [a, b] = [...pointers.values()]; spread = Math.hypot(a.x - b.x, a.y - b.y); dragged = true; }
  };
  const move = (ev) => {
    const was = pointers.get(ev.pointerId);
    if (!was) return;
    const now = local(ev);
    if (pointers.size === 1) {
      if (!dragged && Math.hypot(now.x - was.x, now.y - was.y) < DRAG_PX) return;
      if (!dragged) { dragged = true; svg.classList.add('is-dragging'); try { svg.setPointerCapture(ev.pointerId); } catch { /* the pointer is already gone */ } }
      on.pan(now.x - was.x, now.y - was.y);
    }
    pointers.set(ev.pointerId, { ...was, ...now });
    if (pointers.size === 2) {
      const [a, b] = [...pointers.values()];
      const next = Math.hypot(a.x - b.x, a.y - b.y);
      if (spread > 0 && next > 0) on.zoom(next / spread, (a.x + b.x) / 2, (a.y + b.y) / 2);
      spread = next;
    }
  };
  const up = (ev) => {
    const was = pointers.get(ev.pointerId);
    pointers.delete(ev.pointerId);
    svg.classList.remove('is-dragging');
    if (was && !dragged && pointers.size === 0) on.pick(whatAt(was.target));
  };
  const wheel = (ev) => {
    ev.preventDefault();
    const p = local(ev);
    on.zoom(Math.exp(-ev.deltaY * (ev.deltaMode === 1 ? 0.05 : 0.0015)), p.x, p.y);
  };
  const key = (ev) => {
    if (ev.altKey || ev.ctrlKey || ev.metaKey) return;
    const centre = () => { const r = svg.getBoundingClientRect(); return [r.width / 2, r.height / 2]; };
    const pans = { left: [KEY_PAN_PX, 0], right: [-KEY_PAN_PX, 0], up: [0, KEY_PAN_PX], down: [0, -KEY_PAN_PX] };
    const keys = {
      Enter: on.act, ' ': on.act, Escape: on.escape, e: on.edges, E: on.edges, 0: on.fit, Home: on.whole,
      '+': () => on.zoom(1.25, ...centre()), '=': () => on.zoom(1.25, ...centre()), '-': () => on.zoom(0.8, ...centre()),
      PageDown: () => on.level(1), PageUp: () => on.level(-1), ']': () => on.level(1), '[': () => on.level(-1),
    };
    if (Object.hasOwn(ARROWS, ev.key)) {
      if (ev.shiftKey) on.pan(...pans[ARROWS[ev.key]]); else on.move(ARROWS[ev.key]);
    } else if (Object.hasOwn(keys, ev.key)) keys[ev.key]();
    else return;
    ev.preventDefault();
  };

  svg.addEventListener('pointerdown', down);
  svg.addEventListener('pointermove', move);
  svg.addEventListener('pointerup', up);
  svg.addEventListener('pointercancel', up);
  svg.addEventListener('wheel', wheel, { passive: false });
  svg.addEventListener('keydown', key);
  return () => {
    svg.removeEventListener('pointerdown', down);
    svg.removeEventListener('pointermove', move);
    svg.removeEventListener('pointerup', up);
    svg.removeEventListener('pointercancel', up);
    svg.removeEventListener('wheel', wheel);
    svg.removeEventListener('keydown', key);
  };
}

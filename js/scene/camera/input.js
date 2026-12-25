// Pointer, wheel and keyboard for a director (note 18, D.4). The only DOM code of the camera package.
//
//   bindInput(director, element, { onPick?, onChange? }) -> unbind()
//     drag            orbit (an offset on the shot; in a point of view: look around)
//     shift or right  pan
//     two fingers     pinch: dolly toward the point between them, within the director's zoom limits
//                     (round 5, platform defect 5: input tracked one pointer, so a pinch read as an orbit)
//     wheel           zoom toward the cursor
//     double click    onPick({ x, y }) in element pixels (the caller knows what is under it)
//     keys            director.key(event), while the element or its page has focus
//     onChange()      called after anything the learner does, so the caller can ask for a frame

const ORBIT_PER_PX = 0.006;
const WHEEL = 0.0016;
/** A pinch smaller than this many pixels between the fingers is not measured (a finger lifting). */
const PINCH_MIN = 8;

/**
 * @param {ReturnType<import('./index.js').createDirector>} director
 * @param {HTMLElement} element the stage surface that receives the pointer
 * @param {{ onPick?: (at: {x:number,y:number}) => void, onChange?: () => void, keyTarget?: EventTarget }} [opts]
 * @returns {() => void} unbind
 */
export function bindInput(director, element, opts = {}) {
  const changed = () => opts.onChange?.();
  const keyTarget = opts.keyTarget ?? element.ownerDocument.defaultView;
  const down = new Map();    // pointerId -> { x, y, pan } every pointer pressed on the element
  let pinch = null;          // { gap } the distance between two fingers at the last move

  const local = (p) => { const r = element.getBoundingClientRect(); return { x: p.x - r.left, y: p.y - r.top }; };
  const pair = () => [...down.values()].slice(0, 2);
  const gapOf = ([a, b]) => Math.hypot(a.x - b.x, a.y - b.y);
  const press = (e) => {
    if (e.button !== 0 && e.button !== 2) return;
    // the first finger of a gesture (or any mouse press): whatever was held before has been let go, even if its
    // pointerup never reached this element (a host's own pinch may keep the events of a gesture to itself)
    if (e.isPrimary !== false) { down.clear(); pinch = null; }
    down.set(e.pointerId, { x: e.clientX, y: e.clientY, pan: e.button === 2 || e.shiftKey });
    element.setPointerCapture?.(e.pointerId);
    // a second finger turns the drag into a pinch; a third is ignored
    pinch = down.size >= 2 ? { gap: gapOf(pair()) } : null;
  };
  const move = (e) => {
    const p = down.get(e.pointerId);
    if (!p) return;
    const dx = e.clientX - p.x;
    const dy = e.clientY - p.y;
    p.x = e.clientX; p.y = e.clientY;
    if (pinch) {
      const two = pair();
      if (!two.some((q) => q === p)) return;
      const gap = gapOf(two);
      if (gap >= PINCH_MIN && pinch.gap >= PINCH_MIN) director.zoomBy(pinch.gap / gap, local({ x: (two[0].x + two[1].x) / 2, y: (two[0].y + two[1].y) / 2 }));
      pinch.gap = gap;
    } else if (p.pan) director.panBy(dx, dy);
    else director.orbitBy(-dx * ORBIT_PER_PX, dy * ORBIT_PER_PX);
    changed();
  };
  const up = (e) => {
    if (!down.has(e.pointerId)) return;
    element.releasePointerCapture?.(e.pointerId);
    down.delete(e.pointerId);
    // from a pinch back to one finger: that finger goes on orbiting from where it is, with no jump
    pinch = down.size >= 2 ? { gap: gapOf(pair()) } : null;
  };
  const wheel = (e) => { e.preventDefault(); director.zoomBy(Math.exp(e.deltaY * WHEEL), local({ x: e.clientX, y: e.clientY })); changed(); };
  const dbl = (e) => { opts.onPick?.(local({ x: e.clientX, y: e.clientY })); changed(); };
  const menu = (e) => e.preventDefault();
  const key = (e) => {
    const t = e.target;
    if (t && (t.tagName === 'INPUT' || t.tagName === 'SELECT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) return;
    if (director.key(e)) { e.preventDefault(); changed(); }
  };

  element.addEventListener('pointerdown', press);
  element.addEventListener('pointermove', move);
  element.addEventListener('pointerup', up);
  element.addEventListener('pointercancel', up);
  element.addEventListener('wheel', wheel, { passive: false });
  element.addEventListener('dblclick', dbl);
  element.addEventListener('contextmenu', menu);
  keyTarget.addEventListener('keydown', key);
  return () => {
    element.removeEventListener('pointerdown', press);
    element.removeEventListener('pointermove', move);
    element.removeEventListener('pointerup', up);
    element.removeEventListener('pointercancel', up);
    element.removeEventListener('wheel', wheel);
    element.removeEventListener('dblclick', dbl);
    element.removeEventListener('contextmenu', menu);
    keyTarget.removeEventListener('keydown', key);
  };
}

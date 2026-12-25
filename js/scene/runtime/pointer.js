// Pointer and keys of a scene: click selects, the pointer resting on a standing actor names it
// (its pin), drag and wheel go to the director (js/scene/camera/input.js when it is loaded).
// Two fingers pinch: their spread zooms the director. The camera's input follows one pointer, so while
// two are down their events are kept from it (it would read the second finger as an orbit).
//
//   bindPointer({ stage, el, input, director, pick, select, hover, kick }) -> { pin(id | null), unbind() }
//     pick(x, y) -> { actor } | null    what is under a stage pixel
//     hover(id | null, point?)          the actor under a resting pointer changed; point: where on it, in the world
//   bindKeys(el, keys, ready) -> unbind()      keys: { [key]: () => void }

const CLICK_SLOP = 5;

/**
 * The zoom factor for a pinch: the director's zoomBy takes a factor on its distance (under 1 is nearer), so fingers moving
 * apart give the ratio of the old spread to the new one. Pure.
 * @param {number} before spread in pixels @param {number} after @returns {number} 1 when either spread is too small to read
 */
export function pinchFactor(before, after) {
  if (!(before > 8) || !(after > 8)) return 1;
  return Math.min(1.5, Math.max(0.67, before / after));
}

/** Two-finger pinch on an element: returns the listeners' teardown. */
function bindPinch(stage, director, kick) {
  const touches = new Map();
  let spread = 0;
  let pinching = false;
  const gap = () => { const [a, b] = [...touches.values()]; return Math.hypot(a.x - b.x, a.y - b.y); };
  const keep = (e) => { if (pinching) e.stopImmediatePropagation(); };
  const down = (e) => {
    if (e.pointerType !== 'touch') return;
    touches.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (touches.size === 2) { pinching = true; spread = gap(); }
    keep(e);
  };
  const move = (e) => {
    if (!touches.has(e.pointerId)) return;
    touches.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pinching && touches.size >= 2) {
      const now = gap();
      const k = pinchFactor(spread, now);
      if (k !== 1) { director.zoomBy(k); spread = now; kick(false); }
    }
    keep(e);
  };
  const up = (e) => {
    if (!touches.has(e.pointerId)) return;
    touches.delete(e.pointerId);
    keep(e);
    if (touches.size === 0) pinching = false; // the pinch ends when every finger is up: a finger left behind does not orbit with a jump
  };
  const opts = { capture: true };
  stage.addEventListener('pointerdown', down, opts);
  stage.addEventListener('pointermove', move, opts);
  stage.addEventListener('pointerup', up, opts);
  stage.addEventListener('pointercancel', up, opts);
  return () => {
    stage.removeEventListener('pointerdown', down, opts);
    stage.removeEventListener('pointermove', move, opts);
    stage.removeEventListener('pointerup', up, opts);
    stage.removeEventListener('pointercancel', up, opts);
  };
}
const HOVER_GRACE_MS = 320; // the pointer may cross the gap between an actor and its pin

export function bindPointer({ stage, el, input, director, pick, select, hover, kick }) {
  let press = null;
  let over = null;
  let pending = null;
  let raf = 0;
  let grace = 0;
  const local = (e) => { const r = stage.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
  const setHover = (id, point = null) => {
    clearTimeout(grace);
    if (id === over) return;
    if (id === null) { grace = setTimeout(() => { over = null; hover(null); }, HOVER_GRACE_MS); return; }
    over = id;
    hover(id, point);
  };
  const unbindPinch = bindPinch(stage, director, kick);
  const down = (e) => { press = { x: e.clientX, y: e.clientY, id: e.pointerId, moved: false }; if (!input) stage.setPointerCapture?.(e.pointerId); };
  const move = (e) => {
    if (!press || press.id !== e.pointerId) {
      // resting or passing: one pick per frame at most
      if (e.pointerType === 'touch') return;
      pending = local(e);
      if (!raf) raf = requestAnimationFrame(() => { raf = 0; if (!pending) return; const hit = pick(pending.x, pending.y); setHover(hit?.actor ?? null, hit?.point ?? null); });
      return;
    }
    if (Math.hypot(e.clientX - press.x, e.clientY - press.y) > CLICK_SLOP) press.moved = true;
    if (!input && press.moved) { director.orbitBy(-e.movementX * 0.006, e.movementY * 0.006); kick(false); }
  };
  const up = (e) => {
    if (!press || press.id !== e.pointerId) return;
    const was = press;
    press = null;
    if (was.moved || e.button !== 0) return;
    const at = local(e);
    select(pick(at.x, at.y)?.actor ?? null);
  };
  const leave = (e) => { pending = null; if (!(e.relatedTarget instanceof Element && e.relatedTarget.closest('.mu-pin'))) setHover(null); };
  const wheel = (e) => { if (input) return; e.preventDefault(); director.zoomBy(Math.exp(e.deltaY * 0.0016)); kick(false); };
  stage.addEventListener('pointerdown', down);
  stage.addEventListener('pointermove', move);
  stage.addEventListener('pointerup', up);
  stage.addEventListener('pointerleave', leave);
  stage.addEventListener('wheel', wheel, { passive: false });
  const unbindDirector = input?.bindInput?.(director, stage, {
    keyTarget: el,
    onChange: () => kick(false),
    onPick: (at) => { const hit = pick(at.x, at.y); if (hit) select(hit.actor); },
  });
  return {
    /** The pin itself reports the pointer (labels/labels.js): entering keeps the actor, leaving lets it go after the grace. */
    pin(id) { setHover(id); },
    unbind() {
      clearTimeout(grace);
      cancelAnimationFrame(raf);
      stage.removeEventListener('pointerdown', down);
      stage.removeEventListener('pointermove', move);
      stage.removeEventListener('pointerup', up);
      stage.removeEventListener('pointerleave', leave);
      stage.removeEventListener('wheel', wheel);
      unbindDirector?.();
      unbindPinch();
    },
  };
}

/** @param {HTMLElement} el @param {Record<string, () => void>} keys @param {() => boolean} ready */
export function bindKeys(el, keys, ready) {
  const onKey = (e) => {
    if (e.target instanceof HTMLButtonElement && (e.key === ' ' || e.key === 'Enter')) return;
    const act = keys[e.key];
    if (!act || !ready()) return;
    e.preventDefault();
    e.stopPropagation();
    act();
  };
  el.addEventListener('keydown', onKey);
  return () => el.removeEventListener('keydown', onKey);
}

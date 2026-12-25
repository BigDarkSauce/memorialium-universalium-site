/**
 * Free view (owner, 2026-12-26): at any moment of any film the viewer may leave the film's camera, turn around the scene
 * and move in or out, then return to the film's view. The film's time is untouched: it can keep playing or stay paused
 * while the viewer looks around. Free view starts exactly from the film's camera (no jump) and the way back is a short
 * glide to wherever the film's camera is by then.
 *
 *   createFreeCam(el, { onChange }) -> { on, enter(cam), leave(now), camera(filmCam, now), toggle(cam, now), dispose() }
 *   Drag: turn around the point in view · Shift or right drag: slide that point · wheel or pinch: in and out ·
 *   arrow keys turn, + and - zoom (while free).
 *   orbit(target, yaw, pitch, dist) -> [x, y, z] (pure)
 */
const RETURN = 0.8;
const MIN_D = 0.6; const MAX_D = 90;

export const orbit = (t, yaw, pitch, d) => [t[0] + d * Math.cos(pitch) * Math.sin(yaw), t[1] + d * Math.sin(pitch), t[2] + d * Math.cos(pitch) * Math.cos(yaw)];

const lerp = (a, b, u) => a.map((x, i) => x + (b[i] - x) * u);
const ease = (u) => u * u * (3 - 2 * u);

export function createFreeCam(el, { onChange = () => {} } = {}) {
  let on = false; let back = null; // back: { from: cam, start } while gliding home
  let target = [0, 0, 0]; let yaw = 0; let pitch = 0.2; let dist = 10; let fov = 42;
  const pointers = new Map(); let pinch = null;

  function enter(cam) {
    const dx = cam.pos[0] - cam.look[0]; const dy = cam.pos[1] - cam.look[1]; const dz = cam.pos[2] - cam.look[2];
    dist = Math.max(MIN_D, Math.hypot(dx, dy, dz)); yaw = Math.atan2(dx, dz); pitch = Math.asin(Math.max(-1, Math.min(1, dy / dist)));
    target = [...cam.look]; fov = cam.fov ?? 42; on = true; back = null; onChange();
  }
  const freeCam = () => ({ pos: orbit(target, yaw, pitch, dist), look: [...target], fov, span: 0 });
  function leave(now) { if (!on) return; back = { from: freeCam(), start: now }; on = false; onChange(); }

  /** The camera to draw with: the free one, the glide home, or the film's own. */
  function camera(film, now) {
    if (on) return freeCam();
    if (back) {
      const u = Math.min(1, (now - back.start) / RETURN);
      if (u >= 1) { back = null; return film; }
      const e = ease(u);
      return { ...film, pos: lerp(back.from.pos, film.pos, e), look: lerp(back.from.look, film.look, e) };
    }
    return film;
  }

  const ignore = (t) => t instanceof Element && t.closest('button, a, input, select, textarea, .cine-panel, .cine-hold, .cine-bar, .cine-station, .cine-list');
  const turn = (dx, dy) => { yaw -= dx * 0.008; pitch = Math.max(-1.45, Math.min(1.45, pitch + dy * 0.006)); onChange(); };
  const zoom = (k) => { dist = Math.max(MIN_D, Math.min(MAX_D, dist * k)); onChange(); };
  function slide(dx, dy) {
    const s = dist * 0.0018; const right = [Math.cos(yaw), 0, -Math.sin(yaw)]; const up = [-Math.sin(pitch) * Math.sin(yaw), Math.cos(pitch), -Math.sin(pitch) * Math.cos(yaw)];
    target = target.map((x, i) => x - right[i] * dx * s + up[i] * dy * s); onChange();
  }

  const down = (e) => { if (!on || ignore(e.target)) return; pointers.set(e.pointerId, { x: e.clientX, y: e.clientY, pan: e.shiftKey || e.button === 2 }); el.setPointerCapture?.(e.pointerId); e.preventDefault(); };
  const move = (e) => {
    const p = pointers.get(e.pointerId); if (!on || !p) return;
    if (pointers.size === 2) {
      const [a, b] = [...pointers.values()]; const d0 = Math.hypot(a.x - b.x, a.y - b.y);
      p.x = e.clientX; p.y = e.clientY;
      const [c, d] = [...pointers.values()]; const d1 = Math.hypot(c.x - d.x, c.y - d.y);
      if (pinch !== null && d0 > 0) zoom(d0 / Math.max(1, d1));
      pinch = d1; return;
    }
    const dx = e.clientX - p.x; const dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY;
    if (p.pan) slide(dx, dy); else turn(dx, dy);
  };
  const up = (e) => { pointers.delete(e.pointerId); if (pointers.size < 2) pinch = null; };
  const wheel = (e) => { if (!on || ignore(e.target)) return; e.preventDefault(); zoom(Math.exp(e.deltaY * 0.0012)); };
  const key = (e) => {
    if (!on || (e.target instanceof HTMLElement && /^(INPUT|TEXTAREA)$/.test(e.target.tagName))) return;
    const k = e.key; let done = true;
    if (k === 'ArrowLeft') turn(-24, 0); else if (k === 'ArrowRight') turn(24, 0);
    else if (k === 'ArrowUp') turn(0, 18); else if (k === 'ArrowDown') turn(0, -18);
    else if (k === '+' || k === '=') zoom(0.88); else if (k === '-' || k === '_') zoom(1.14);
    else done = false;
    if (done) { e.preventDefault(); e.stopImmediatePropagation(); }
  };
  const menu = (e) => { if (on && !ignore(e.target)) e.preventDefault(); };
  el.addEventListener('pointerdown', down); el.addEventListener('pointermove', move);
  el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
  el.addEventListener('wheel', wheel, { passive: false }); el.addEventListener('contextmenu', menu);
  document.addEventListener('keydown', key, true);

  return {
    get on() { return on; },
    get gliding() { return back !== null; },
    enter, leave, camera,
    toggle(cam, now) { if (on) leave(now); else enter(cam); return on; },
    dispose() {
      el.removeEventListener('pointerdown', down); el.removeEventListener('pointermove', move); el.removeEventListener('pointerup', up);
      el.removeEventListener('pointercancel', up); el.removeEventListener('wheel', wheel); el.removeEventListener('contextmenu', menu);
      document.removeEventListener('keydown', key, true);
    },
  };
}

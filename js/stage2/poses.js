/**
 * Poses. Pure: no three.js, no DOM.
 *
 * A pose is a view of the one drawn state (plan law 3): it returns where the camera stands and how much
 * the bodies are shaded. It receives no bodies and can add none.
 *
 *   poseAt(u, view) -> { dir, up, fov, shade, lift }
 *   u = 0 is the diagram (flat fill, line, near-orthographic); u = 1 the object (lit, perspective).
 *
 * The camera moves over the whole of u. Shade and line change LATE, after LATE_FROM, so a mid-lift
 * frame is a tilted diagram and not a muddy half-lit object.
 */

export const LATE_FROM = 0.6;

export const DEFAULT_VIEW = Object.freeze({
  diagramDir: [0, 1, 0],
  diagramUp: [0, 0, -1],
  objectDir: [0.44, 0.55, 0.71],
  objectUp: [0, 1, 0],
  fov: 30,
  flatFov: 3,
  section: null,
  ground: true,
});

const clamp01 = (x) => Math.max(0, Math.min(1, x));
const smooth = (x) => { const t = clamp01(x); return t * t * (3 - 2 * t); };
const length = (v) => Math.hypot(v[0], v[1], v[2]);
const unit = (v) => { const l = length(v) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const mixed = (a, b, wa, wb) => [a[0] * wa + b[0] * wb, a[1] * wa + b[1] * wb, a[2] * wa + b[2] * wb];

/** Great-arc interpolation between two unit vectors. Opposite vectors are refused: the arc is undefined. */
export function slerp(a, b, t) {
  const from = unit(a);
  const to = unit(b);
  const cos = Math.max(-1, Math.min(1, dot(from, to)));
  if (cos > 1 - 1e-9) return from;
  if (cos < -1 + 1e-6) throw new RangeError('cannot interpolate between opposite directions');
  const angle = Math.acos(cos);
  const s = Math.sin(angle);
  return unit(mixed(from, to, Math.sin((1 - t) * angle) / s, Math.sin(t * angle) / s));
}

/** The lift a named pose stands for when no number is given. */
export function liftOf(name, u) {
  if (name !== 'object' && name !== 'diagram') throw new RangeError(`unknown pose "${name}"; use "object" or "diagram"`);
  if (u === undefined || u === null) return name === 'object' ? 1 : 0;
  if (!Number.isFinite(u)) throw new TypeError('lift must be a number from 0 to 1');
  return clamp01(u);
}

export function poseAt(u, view = DEFAULT_VIEW) {
  const lift = clamp01(u);
  const e = smooth(lift);
  const dir = slerp(view.diagramDir, view.objectDir, e);
  const roughUp = slerp(view.diagramUp, view.objectUp, e);
  const right = unit(cross(roughUp, dir));
  return {
    dir,
    up: unit(cross(dir, right)),
    fov: view.flatFov + (view.fov - view.flatFov) * e,
    shade: smooth((lift - LATE_FROM) / (1 - LATE_FROM)),
    lift,
  };
}

/**
 * How a body that has a schematic symbol stands at lift u. Three phases overlap so that no frame shows
 * neither picture: wires bend from their straight runs towards their real path (`morph`), the body rises
 * out of the paper (`rise`), and only then does the symbol's ink fade (`ink`).
 */
export function phasesAt(u) {
  const lift = clamp01(u);
  return {
    morph: smooth((lift - 0.25) / 0.35),
    rise: smooth((lift - LATE_FROM) / 0.3),
    ink: 1 - smooth((lift - 0.72) / 0.25),
  };
}

const PARALLEL = 1 - 1e-6;
const parallel = (a, b) => Math.abs(dot(unit(a), unit(b))) >= PARALLEL;

/**
 * Merge a spec's view over the defaults and check that a camera can be built from it at every lift:
 * finite non-zero vectors, a viewing direction that is not along its own up, a lift that moves, a real fov.
 */
export function viewOf(specView = {}) {
  const view = { ...DEFAULT_VIEW, ...specView };
  for (const key of ['diagramDir', 'diagramUp', 'objectDir', 'objectUp']) {
    const v = view[key];
    if (!Array.isArray(v) || v.length !== 3 || !v.every(Number.isFinite) || !(length(v) > 0)) throw new TypeError(`view.${key} must be a finite non-zero [x, y, z]`);
  }
  for (const key of ['fov', 'flatFov']) {
    if (!Number.isFinite(view[key]) || !(view[key] > 0 && view[key] < 180)) throw new RangeError(`view.${key} must be a number of degrees above 0 and below 180`);
  }
  if (parallel(view.diagramDir, view.diagramUp)) throw new RangeError('view.diagramUp is parallel to view.diagramDir: the camera has no up');
  if (parallel(view.objectDir, view.objectUp)) throw new RangeError('view.objectUp is parallel to view.objectDir: the camera has no up');
  if (parallel(view.diagramDir, view.objectDir)) throw new RangeError('view.diagramDir and view.objectDir are parallel: the lift would not move or has no arc');
  if (dot(unit(view.diagramUp), unit(view.objectUp)) <= -PARALLEL) throw new RangeError('view.diagramUp and view.objectUp are opposite: the lift has no arc');
  return view;
}

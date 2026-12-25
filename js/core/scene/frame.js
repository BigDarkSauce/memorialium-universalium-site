// What a shot would hold, worked out without a GPU: the subjects' boxes (from the layout solver)
// seen through a pinhole camera at the shot's nominal angle, fitted to the frame. The checker uses
// it for `shot-empty` by projected bounds: a subject that would be a speck, or one hidden behind
// another subject of the same shot. Pure. The director (js/scene/camera) remains the judge of the
// real frame; this is the part of its arithmetic that needs no canvas.
//
// Frame of js/core/scene/places.js: x right, y up, z towards the viewer.
//
//   SHOT_VIEWS[shot] = { az, el, fov }                       degrees
//   projectShot(shot, boxes, aspect?) -> { fill, items: [{ id, share, covered }] }
//     boxes  [{ id, min: [x, y, z], max: [x, y, z] }]
//     share  the subject's longer projected side over the frame's shorter side, 0..1
//     covered  the part of its projected rectangle that lies inside the rectangle of a subject
//              whose middle is nearer the camera, 0..1
//   A `two` shot has no fixed side: it is taken square to the line between its two subjects, as
//   the director takes it.

const DEG = Math.PI / 180;

/** Nominal angles of the fifteen shots (design note 18, D.2). A point of view is solved from its own eye, not here. */
export const SHOT_VIEWS = Object.freeze({
  plate: { az: 0, el: 90, fov: 20 }, establish: { az: 40, el: 34, fov: 30 }, handover: { az: -38, el: 30, fov: 30 }, wide: { az: 20, el: 30, fov: 30 },
  medium: { az: 32, el: 24, fov: 26 }, close: { az: -18, el: 19, fov: 22 }, push: { az: 32, el: 24, fov: 26 }, two: { az: 0, el: 22, fov: 30 },
  top: { az: 0, el: 88, fov: 30 }, side: { az: 0, el: 6, fov: 30 }, cutaway: { az: -18, el: 19, fov: 22 }, follow: { az: 28, el: 26, fov: 30 },
  track: { az: 32, el: 22, fov: 26 }, orbit: { az: 30, el: 24, fov: 30 },
});
/** A subject whose longer side is under this share of the frame's shorter side cannot be read. */
export const MIN_SHARE = 0.06;
/** A subject with more than this much of its rectangle behind another subject is not shown by the shot. */
export const MAX_COVERED = 0.85;

const corners = (b) => [0, 1, 2, 3, 4, 5, 6, 7].map((k) => [k & 1 ? b.max[0] : b.min[0], k & 2 ? b.max[1] : b.min[1], k & 4 ? b.max[2] : b.min[2]]);
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

/**
 * @param {string} shot @param {{ id: string, min: number[], max: number[] }[]} boxes
 * @param {number} [aspect] width over height of the frame
 * @returns {{ fill: number, items: { id: string, share: number, covered: number, depth: number }[] } | null} null for a shot with no nominal view
 */
export function projectShot(shot, boxes, aspect = 1.6) {
  const view = SHOT_VIEWS[shot];
  if (!view || boxes.length === 0) return null;
  const mid = (b) => [(b.min[0] + b.max[0]) / 2, (b.min[1] + b.max[1]) / 2, (b.min[2] + b.max[2]) / 2];
  let az = view.az * DEG;
  if (shot === 'two' && boxes.length === 2) {
    const [p, q] = [mid(boxes[0]), mid(boxes[1])];
    const [dx, dz] = [q[0] - p[0], q[2] - p[2]];
    if (Math.hypot(dx, dz) > 1e-9) { az = Math.atan2(-dz, dx); if (Math.cos(az) < 0) az += Math.PI; }
  }
  const el = view.el * DEG;
  // the camera looks along -back; back points from the scene to the eye
  const back = [Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)];
  const right = [Math.cos(az), 0, -Math.sin(az)];
  const up = [-Math.sin(az) * Math.sin(el), Math.cos(el), -Math.cos(az) * Math.sin(el)];
  const all = boxes.flatMap(corners);
  const centre = [0, 1, 2].map((k) => (Math.min(...all.map((p) => p[k])) + Math.max(...all.map((p) => p[k]))) / 2);
  const rel = (p) => { const d = [p[0] - centre[0], p[1] - centre[1], p[2] - centre[2]]; return [dot(d, right), dot(d, up), dot(d, back)]; };
  const t = Math.tan((view.fov * DEG) / 2);
  // the nearest distance at which every corner is inside the frame
  let dist = 1e-6;
  for (const p of all.map(rel)) dist = Math.max(dist, p[2] + Math.abs(p[1]) / t, p[2] + Math.abs(p[0]) / (t * aspect));
  const rects = boxes.map((b) => {
    let x0 = Infinity; let x1 = -Infinity; let y0 = Infinity; let y1 = -Infinity;
    for (const p of corners(b).map(rel)) {
      const z = Math.max(1e-6, dist - p[2]);
      const [x, y] = [p[0] / (z * t), p[1] / (z * t)]; // in half frame heights
      x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
    }
    return { id: b.id, x0, x1, y0, y1, depth: dist - rel(mid(b))[2] };
  });
  const shorter = 2 * Math.min(1, aspect);
  const items = rects.map((r) => {
    const area = Math.max(1e-12, (r.x1 - r.x0) * (r.y1 - r.y0));
    let covered = 0;
    for (const o of rects) {
      if (o === r || o.depth >= r.depth) continue;
      const w = Math.min(r.x1, o.x1) - Math.max(r.x0, o.x0);
      const h = Math.min(r.y1, o.y1) - Math.max(r.y0, o.y0);
      if (w > 0 && h > 0) covered = Math.max(covered, (w * h) / area);
    }
    return { id: r.id, share: Math.max(r.x1 - r.x0, r.y1 - r.y0) / shorter, covered, depth: r.depth };
  });
  const [X0, X1, Y0, Y1] = [Math.min(...rects.map((r) => r.x0)), Math.max(...rects.map((r) => r.x1)), Math.min(...rects.map((r) => r.y0)), Math.max(...rects.map((r) => r.y1))];
  return { fill: Math.max((X1 - X0) / (2 * aspect), (Y1 - Y0) / 2), items };
}

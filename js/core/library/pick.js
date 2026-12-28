/**
 * Picking a niche on the screen (pure): the theatre's niches are pinned buttons, but on a small screen a finger is wider
 * than a far niche, so a touch goes to the niche whose centre on the screen is nearest, within reach. The same camera
 * model as the stage's (a pinhole looking from pos at look, vertical field of view fov, y up) lets the tests check that
 * every view leaves room for a finger.
 *
 *   screenOf(camera, point, width, height) -> [x, y, inFront]
 *   nearest(centres: [{ key, x, y }], x, y, reach) -> key | null      (the nearest centre no further than reach)
 *   spacing(centres) -> the least distance between two centres (each niche's touch target is at least this wide)
 */
export function screenOf(cam, p, width, height) {
  const f = [cam.look[0] - cam.pos[0], cam.look[1] - cam.pos[1], cam.look[2] - cam.pos[2]];
  const fl = Math.hypot(...f); const F = f.map((x) => x / fl);
  const rl = Math.hypot(F[2], F[0]); const R = [-F[2] / rl, 0, F[0] / rl];
  const U = [R[1] * F[2] - R[2] * F[1], R[2] * F[0] - R[0] * F[2], R[0] * F[1] - R[1] * F[0]];
  const d = [p[0] - cam.pos[0], p[1] - cam.pos[1], p[2] - cam.pos[2]];
  const z = d[0] * F[0] + d[1] * F[1] + d[2] * F[2];
  const x = d[0] * R[0] + d[1] * R[1] + d[2] * R[2]; const y = d[0] * U[0] + d[1] * U[1] + d[2] * U[2];
  const t = Math.tan((cam.fov * Math.PI) / 360); const a = width / height;
  if (z <= 1e-6) return [NaN, NaN, false];
  return [((x / (z * t * a)) * 0.5 + 0.5) * width, (-(y / (z * t)) * 0.5 + 0.5) * height, true];
}

export function nearest(centres, x, y, reach = Infinity) {
  let best = null; let bd = reach;
  for (const c of centres) { const d = Math.hypot(c.x - x, c.y - y); if (d <= bd) { bd = d; best = c.key; } }
  return best;
}

export function spacing(centres) {
  let m = Infinity;
  for (let i = 0; i < centres.length; i += 1) for (let j = i + 1; j < centres.length; j += 1) m = Math.min(m, Math.hypot(centres[i].x - centres[j].x, centres[i].y - centres[j].y));
  return m;
}

/**
 * Which names may show at once. Each label is { key, x (its middle), y (its top), w, h, rank }; the highest rank is seated
 * first, and a label that would cover one already seated is left out (it still shows when its own niche is pointed at).
 */
export function seatLabels(labels, slack = 4) {
  const seated = [];
  for (const l of [...labels].sort((a, b) => b.rank - a.rank || a.x - b.x)) {
    if (!seated.some((s) => Math.abs(s.x - l.x) < (s.w + l.w) / 2 - slack && s.y < l.y + l.h - slack && l.y < s.y + s.h - slack)) seated.push(l);
  }
  return new Set(seated.map((l) => l.key));
}

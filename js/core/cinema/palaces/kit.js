/**
 * Shapes of the memory palaces (pure). Every book has its own base shape, taken from its central idea, and every section
 * (board) of the book its own variation, taken from the section's subject. docs/rebuild/cinema/05-PALACE-SHAPES.md.
 *
 *   A palace: { base, says, boards: { [boardId]: (count) -> shape } }
 *   A shape:  { form, says, stations: [{ a, p }] (count of them, in order), draw(pen), floor? }
 *     a is the turn that brings the station to the front; draw puts the shape's grains, always the same ones.
 *   A pen:    { put(p, role, k), r(salt) in 0..1, room() grains left }; roles are step, strand0, strand1, strand2, core, or a tone.
 */
export const TAU = Math.PI * 2;
export const lerp = (a, b, u) => a + (b - a) * u;
export const mix3 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)];
const minus = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];

/** A station at a point: the turn that brings it to the front follows from where it stands. */
export const station = (p) => ({ a: Math.hypot(p[0], p[2]) < 1e-6 ? 0 : Math.atan2(p[0], p[2]), p });

/** A point on a curve given by its points, at u in 0..1 of its length. */
export function along(points) {
  const at = [0]; for (let i = 1; i < points.length; i += 1) at.push(at[i - 1] + Math.hypot(...minus(points[i], points[i - 1])));
  const total = at.at(-1);
  const f = (u) => {
    const s = Math.min(1, Math.max(0, u)) * total; let i = 1; while (i < at.length - 1 && at[i] < s) i += 1;
    return mix3(points[i - 1], points[i], (s - at[i - 1]) / (at[i] - at[i - 1] || 1));
  };
  return Object.assign(f, { size: total });
}

/** Grains along a curve: count of them, scattered by up to spread to each side. */
export function trace(pen, curve, count, role, k, spread = 0.03) {
  for (let j = 0; j < count; j += 1) {
    const p = curve((j + 0.5) / count);
    pen.put([p[0] + (pen.r(81) - 0.5) * 2 * spread, p[1] + (pen.r(82) - 0.5) * 2 * spread, p[2] + (pen.r(83) - 0.5) * 2 * spread], role, typeof k === 'function' ? k((j + 0.5) / count) : k);
  }
}

/** The way from station to station, in order: a finer, brighter thread, so the order can be walked with the eye. */
export function way(pen, stations, over = null, count = 90) {
  for (let i = 1; i < stations.length; i += 1) {
    const a = stations[i - 1].p; const b = stations[i].p;
    trace(pen, (u) => { const p = mix3(a, b, u); return over ? over(p, u) : p; }, count, 'strand2', 0.5, 0.025);
  }
}

/**
 * Does it stand? (pure): the two faults the eye forgives least in a built scene, found by arithmetic instead of by looking.
 *   floating(pieces, { sample, floorY }) -> [id]          pieces with no chain of touching parts down to the floor
 *   clashes(pieces, { sample, groupOf }) -> [{ a, b }]    two different objects whose parts run into each other
 * Surfaces are compared as points taken from each piece's own shape (the kit's `sample`, js/cinema/dive-kit.js). Words,
 * liquids and grain clouds are left out; a piece that hangs in the air on purpose says why with `float: '...'`.
 */
const SKIP = new Set(['text', 'water', 'cloud']);
const HUNG = /slate|board-words/; // derivation slates hang before the scene by convention
const N = 220; const TOUCH = 0.09;
const cell = (p, h) => `${Math.floor(p[0] / h)},${Math.floor(p[1] / h)},${Math.floor(p[2] / h)}`;

function clouds(pieces, sample) {
  return pieces.filter((p) => p && p.body !== false && p.channel && !SKIP.has(p.kind) && (p.alpha ?? 1) > 0.02).map((p, i) => {
    const pts = Array.from({ length: p.kind === 'slab' || p.kind === 'tubes' || p.kind === 'grid' ? N * 3 : p.kind === 'spheres' ? Math.max(N, p.points.length * 12) : N }, (_, j) => sample(p, j, N, i * 7919));
    const lo = [0, 1, 2].map((d) => Math.min(...pts.map((q) => q[d]))); const hi = [0, 1, 2].map((d) => Math.max(...pts.map((q) => q[d])));
    // a big flat piece is sampled thinly: its touching distance grows with the gap between its points
    const size = hi.map((x, d) => x - lo[d]).sort((a, b) => b - a); const gap = Math.max(TOUCH, Math.sqrt((size[0] * size[1]) / pts.length) * 1.1);
    return { p, id: p.id ?? `#${i}`, pts, lo, hi, gap };
  });
}
const boxesNear = (a, b, g) => [0, 1, 2].every((d) => a.lo[d] - g <= b.hi[d] && b.lo[d] - g <= a.hi[d]);
/** How far a point is from a rod's surface. A long rod is sampled too thinly to find what stands on it, so it is measured. */
function offRod(q, { a, b, thick = 0.05 }) {
  const d = b.map((x, i) => x - a[i]); const L2 = d.reduce((s, x) => s + x * x, 0) || 1e-9;
  const u = Math.min(1, Math.max(0, d.reduce((s, x, i) => s + x * (q[i] - a[i]), 0) / L2));
  return Math.hypot(...q.map((x, i) => x - a[i] - u * d[i])) - thick;
}
/** A point in a slab's own frame: its turns undone in reverse order. */
function inFrame(q, { pos = [0, 0, 0], rot = [0, 0, 0] }) {
  const [a, b, c] = rot.map((r) => -r); const [x, y, z] = q.map((v, d) => v - pos[d]);
  const y1 = y * Math.cos(a) - z * Math.sin(a); const z1 = y * Math.sin(a) + z * Math.cos(a);
  const x2 = x * Math.cos(b) + z1 * Math.sin(b); const z2 = -x * Math.sin(b) + z1 * Math.cos(b);
  return [x2 * Math.cos(c) - y1 * Math.sin(c), x2 * Math.sin(c) + y1 * Math.cos(c), z2];
}
/** How far a point is from a slab (0 inside it): a big slab is sampled too thinly to tell resting on it from hovering over it. */
const offSlab = (q, p) => Math.hypot(...inFrame(q, p).map((v, d) => Math.max(0, Math.abs(v) - p.size[d] / 2)));
const endsOf = (k) => (k.p.kind === 'bar' ? [k.p.a, k.p.b, ...k.pts] : k.pts);
/** Inside a box-like or round piece: exact for the kinds that hold other things' ends (a slab's body, a ball, a bar). */
function near(a, b, exact = false) {
  const g = Math.min(0.35, Math.max(a.gap, b.gap)); if (!boxesNear(a, b, g)) return false;
  if ([[a, b], [b, a]].some(([rod, k]) => rod.p.kind === 'bar' && k.pts.some((q) => offRod(q, rod.p) <= TOUCH))) return true;
  if ([[a, b], [b, a]].some(([slab, k]) => slab.p.kind === 'slab' && endsOf(k).some((q) => offSlab(q, slab.p) <= TOUCH))) return true;
  if (exact && [a, b].some((k) => k.p.kind === 'slab' && k.gap > TOUCH) && ![a, b].every((k) => k.p.kind === 'slab')) return false;
  const grid = new Set(); for (const q of a.pts) for (const dx of [-1, 0, 1]) for (const dy of [-1, 0, 1]) for (const dz of [-1, 0, 1]) grid.add(cell([q[0] + dx * g, q[1] + dy * g, q[2] + dz * g], g));
  for (const q of b.pts) if (grid.has(cell(q, g)) && a.pts.some((r) => Math.hypot(r[0] - q[0], r[1] - q[1], r[2] - q[2]) <= g)) return true;
  return false;
}

/** `exact` also names what only hovers over a big slab, closer than the thin sampling can tell (up to 0.35): for looking at. */
export function floating(pieces, { sample, floorY = -1.9, exact = false }) {
  const c = clouds(pieces, sample); const up = new Set(); const queue = [];
  c.forEach((k, i) => { if (k.lo[1] <= floorY + 0.12) { up.add(i); queue.push(i); } });
  while (queue.length) { const i = queue.pop(); c.forEach((k, j) => { if (!up.has(j) && near(c[i], k, exact)) { up.add(j); queue.push(j); } }); }
  // Excused pieces are not faults themselves; they hold others up only when they stand on something (a slate on its easel).
  return c.filter((k, i) => !up.has(i) && !k.p.float && !HUNG.test(k.id)).map((k) => k.id);
}

/** Is a point inside a rod from a to b of radius r? A sloped rod fills a thin line of its box, not the box.
 *  Parts that only meet (a tube resting on its post) are allowed the same small overlap at the ends as at the sides. */
const MEET = 0.015;
function inRod(q, { a, b, thick = 0.05 }) {
  const d = b.map((x, i) => x - a[i]); const L2 = d.reduce((s, x) => s + x * x, 0) || 1e-9;
  const u = d.reduce((s, x, i) => s + x * (q[i] - a[i]), 0) / L2;
  const end = MEET / Math.sqrt(L2);
  return u > end && u < 1 - end && Math.hypot(...q.map((x, i) => x - a[i] - u * d[i])) < thick - MEET;
}

/** Is a point in the hollow of a turned vessel? Going outward from it, its wall is met twice (inner face, outer face) or not at all;
 *  from inside solid material the profile is met once. An upright turned part only. */
function inHollow(q, { pos = [0, 0, 0], profile }) {
  const r = Math.hypot(q[0] - pos[0], q[2] - pos[2]); const y = q[1] - pos[1];
  const met = profile.slice(1).filter(([r2, y2], i) => { const [r1, y1] = profile[i]; return (y1 > y) !== (y2 > y) && r1 + ((y - y1) * (r2 - r1)) / (y2 - y1) > r; });
  return met.length % 2 === 0;
}

/** Is a point inside a turned slab? Asked in the slab's own frame (its turns undone in reverse order), so a slope is a slope. */
function inTurned(q, { pos = [0, 0, 0], size, rot }) {
  return inFrame(q, { pos, rot }).every((v, d) => Math.abs(v) < size[d] / 2 - MEET);
}

/** Built objects are named `${object}-${part}`; two objects clash when points of one lie inside a solid part of the other. */
const objectOf = (id) => id.replace(/-[^-]*$/, '');
/** Ids of two parts (`sm-desk`, `sm-lamp`) all fall into one object, `sm`, which hides what runs into what: here each is its own. */
export const fineObject = (id) => (id.split('-').length <= 2 ? id : objectOf(id));
/** `share` is how much of the piece `a` lies inside `b`: a joint is a few hundredths, a collision much more. */
/** `steep` also tests slabs turned by more than LEVEL. Those are mostly joints (tiles in a pane, the stones of an arch), so they are for looking at. */
const LEVEL = 0.05;
export function clashes(pieces, { sample, groupOf = objectOf, ignore = /floor|slate/, steep = false }) {
  const c = clouds(pieces, sample).filter((k) => !ignore.test(k.id) && k.p.kind !== 'spheres'); const out = new Map();
  for (const a of c) for (const b of c) {
    if (groupOf(a.id) === groupOf(b.id) || !boxesNear(a, b, 0)) continue;
    const mid = b.lo.map((x, d) => (x + b.hi[d]) / 2); const half = b.lo.map((x, d) => (b.hi[d] - x) / 2 - 0.015);
    const turned = b.p.kind === 'slab' && b.p.rot?.some((r) => r !== 0);
    if ((!(turned && steep) && b.p.rot?.some((r) => Math.abs(r) > LEVEL)) || !['slab', 'lathe', 'bar', 'disc'].includes(b.p.kind)) continue;
    const round = b.p.kind === 'lathe'; const inside = a.pts.filter((q) => (turned ? inTurned(q, b.p) : (b.p.kind !== 'bar' || inRod(q, b.p)) && (round ? Math.hypot(q[0] - mid[0], q[2] - mid[2]) < half[0] * 0.6 && Math.abs(q[1] - mid[1]) < half[1] && !inHollow(q, b.p) : [0, 1, 2].every((d) => Math.abs(q[d] - mid[d]) < half[d])))).length;
    const key = [groupOf(a.id), groupOf(b.id)].sort().join(' × '); const share = inside / a.pts.length;
    if (inside > 2 && share > (out.get(key)?.share ?? 0)) out.set(key, { a: a.id, b: b.id, share });
  }
  return [...out.values()];
}

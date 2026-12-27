/**
 * The rigor of episode 4, "Consistency and geometry" (docs/rebuild/cinema/02-MATTER.md): each cast part's mapping, computed
 * over many cases with js/core/geb/geometry.js and js/core/geb/geometry-cinema.js. The film draws with the same functions
 * (ep04-forms.js, ep04-film.js): triangles and their angle sums, lines through a point, geodesics on the saddle and the
 * angles measured from them, the readings of the modified pq-system and the spirit level's bubble.
 *
 *   PROOFS · TRIANGLES · TRIO · SADDLE_TRI (and its computed geodesic triangle) · flatMeets · greatCircleMeets
 *   bubbleAt(falseTheorems) · READING_ORDER · PQ_GRID (the cells the film shows)
 */
import { geometry } from '../../core/geb/index.js';
import { geodesic, geodesicTriangle, chainLength, saddleY, READINGS, verdict, pq2Theorems, satisfiable, amplitude, BREAK, countedArea, inTriangle, inLune } from '../../core/geb/geometry-cinema.js';
import { grain } from './ep01-forms.js';

export const TRIANGLES = Object.freeze({
  oct: Object.freeze([[90, 0], [0, 0], [0, 90]]),
  tilt: Object.freeze([[50, 0], [0, -40], [0, 40]]),
  small: Object.freeze([[20, 0], [0, -15], [0, 15]]),
});
export const TRIO = Object.freeze({ flat: Object.freeze([50, 60, 70]) });
/** The saddle's triangle: vertices [x, z]; its sides are computed geodesics and its angles are measured from them. */
export const SADDLE_TRI = Object.freeze([[-1.7, -1.1], [1.8, -0.8], [0.1, 1.9]]);
export const SADDLE_GEO = Object.freeze(geodesicTriangle(SADDLE_TRI));

/** Spherical triangles from a fixed sequence (no two vertices the same or opposite, not on one great circle). */
export const CHECKED = Object.freeze((() => {
  const out = []; let k = 0;
  while (out.length < 400) {
    const v = [0, 1, 2].map((j) => [-80 + 160 * grain(k * 3 + j, 91), -180 + 360 * grain(k * 3 + j, 92)]); k += 1;
    if (!geometry.checkSphere(v).length) out.push(Object.freeze(v));
  }
  return out;
})());

/** The modified pq-system on screen: x + y from 2 to 9 across, z from 1 to 9 up. */
export const PQ_GRID = Object.freeze({ sums: [2, 3, 4, 5, 6, 7, 8, 9], zs: [1, 2, 3, 4, 5, 6, 7, 8, 9] });
export const READING_ORDER = Object.freeze(['equals', 'lessThan', 'atLeast', 'equalsOrOne']);
/** A cell (x + y = s, z) holds a theorem when some x, y with that sum give a theorem (by the system's own rules). */
const PQ2 = pq2Theorems({ max: 8, zMax: 10 });
export const cellIsTheorem = (s, z) => { for (let x = 1; x < s; x += 1) if (PQ2.has(`${x},${s - x},${z}`)) return true; return false; };
/** The spirit level's bubble: as far off centre as the reading's false theorems push it (none: at rest in the middle). */
export const bubbleAt = (falseTheorems) => Math.min(1.7, 0.6 * falseTheorems);

export const flatMeets = (slope, yLine, yPoint) => (Math.abs(slope) < 1e-12 ? null : (yLine - yPoint) / slope);
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = (a) => { const l = Math.hypot(...a); return a.map((x) => x / l); };
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export function greatCircleMeets(n1, n2) {
  const c = cross(n1, n2); const l = Math.hypot(...c);
  if (l < 1e-9) return null;
  const p = c.map((x) => x / l); return [p, p.map((x) => -x)];
}

const every = (cases, test) => {
  for (const c of cases) { const r = test(c); if (r !== true) return { ok: false, cases: cases.length, fault: `${JSON.stringify(c)}: ${r}` }; }
  return { ok: true, cases: cases.length };
};
const P = (says, run, exhaustive = null) => Object.freeze({ says, run, ...(exhaustive ? { exhaustive: Object.freeze(exhaustive) } : {}) });
const PAIRS = Array.from({ length: 300 }, (_, k) => [[-4 + 8 * grain(k, 81), -3 + 6 * grain(k, 82)], [-4 + 8 * grain(k, 83), -3 + 6 * grain(k, 84)]]).filter(([a, b]) => Math.hypot(a[0] - b[0], a[1] - b[1]) > 0.05);
function lineThrough(p, q) {
  let a = q[1] - p[1]; let b = p[0] - q[0]; const l = Math.hypot(a, b); a /= l; b /= l;
  if (a < 0 || (a === 0 && b < 0)) { a = -a; b = -b; }
  return [a, b, a * p[0] + b * p[1]];
}
const NORMALS = Array.from({ length: 300 }, (_, k) => norm([grain(k, 71) - 0.5, grain(k, 72) - 0.5, grain(k, 73) - 0.5]));
const SPHERE_PAIRS = Array.from({ length: 300 }, (_, k) => [geometry.point(-80 + 160 * grain(k, 61), -180 + 360 * grain(k, 62)), geometry.point(-80 + 160 * grain(k, 63), -180 + 360 * grain(k, 64))]);
const near = (a, b, e = 1e-9) => Math.abs(a - b) < e;
const SADDLE_CASES = Array.from({ length: 24 }, (_, k) => [0, 1, 2].map((j) => { const a = ((k * 3 + j) / 3) * 2.1 + grain(k * 3 + j, 51); const r = 1.2 + 0.9 * grain(k * 3 + j, 52); return [r * Math.cos(a + (j * 2 * Math.PI) / 3), r * Math.sin(a + (j * 2 * Math.PI) / 3)]; }));

/** The hyperbolic plane drawn in a disk with straight chords as lines (Beltrami, 1868): where two chords' lines cross. */
const CHORD_CASES = Array.from({ length: 60 }, (_, k) => [0, 1, 2].map((j) => { const r = 0.85 * Math.sqrt(grain(k * 3 + j, 81)); const t = 2 * Math.PI * grain(k * 3 + j, 82); return [r * Math.cos(t), r * Math.sin(t)]; }));
function missesInDisk(l, p, t) {
  const m = lineThrough(p, [p[0] + Math.cos(t), p[1] + Math.sin(t)]); const d = l[0] * m[1] - l[1] * m[0];
  return Math.abs(d) < 1e-12 || Math.hypot((l[2] * m[1] - l[1] * m[2]) / d, (l[0] * m[2] - l[2] * m[0]) / d) >= 1;
}

const BASE = {
  'geometry.ruler': P('through two distinct points of the page passes exactly one straight line, whichever end the ruler starts from', () => every(PAIRS, ([p, q]) => {
    const l1 = lineThrough(p, q); const l2 = lineThrough(q, p);
    return (l1.every((x, i) => near(x, l2[i])) && near(l1[0] * p[0] + l1[1] * p[1], l1[2]) && near(l1[0] * q[0] + l1[1] * q[1], l1[2])) || 'two lines';
  })),
  'geometry.keystone': P('on the page exactly one line through a point misses a line; in the hyperbolic plane two points still fix one line, yet many lines through a point miss a line; on the sphere every two lines meet, and opposite points share many lines', () => {
    const flat = every(Array.from({ length: 180 }, (_, k) => k), (k) => ((flatMeets(Math.tan((k * Math.PI) / 180), -1.2, 1.0) === null) === (k === 0)) || 'a second parallel');
    if (!flat.ok) return flat;
    const sphere = every(NORMALS.slice(1).map((n, i) => [NORMALS[i], n]), ([a, b]) => {
      const m = greatCircleMeets(a, b); if (!m) return 'parallel great circles';
      return m.every((p) => near(dot(p, a), 0) && near(dot(p, b), 0)) || 'not on both';
    });
    if (!sphere.ok) return sphere;
    const opposite = every(NORMALS, (p) => { // great circles through p and -p: every plane that holds the axis
      const u = norm([p[1] - p[2], p[2] - p[0], p[0] - p[1]]); const w = [p[1] * u[2] - p[2] * u[1], p[2] * u[0] - p[0] * u[2], p[0] * u[1] - p[1] * u[0]];
      const ns = [0, 0.5, 1, 1.5].map((t) => u.map((x, i) => x * Math.cos(t) + w[i] * Math.sin(t)));
      return ns.every((n, i) => near(dot(n, p), 0) && ns.every((q, j) => i === j || Math.abs(dot(n, q)) < 0.99)) || 'not many lines';
    });
    if (!opposite.ok) return opposite;
    const hyper = every(CHORD_CASES, ([a, b, p]) => {
      const l = lineThrough(a, b); const back = lineThrough(b, a);
      if (!l.every((x, i) => near(x, back[i]))) return 'two lines';
      const missed = Array.from({ length: 1800 }, (_, k) => k).filter((k) => missesInDisk(l, p, (k * Math.PI) / 1800)).length;
      return missed > 1 || `only ${missed} parallels`;
    });
    return hyper.ok ? { ok: true, cases: flat.cases + sphere.cases + opposite.cases + hyper.cases } : hyper;
  }),
  'geometry.globe': P('every triangle on the sphere has angles adding to more than 180 degrees, and its excess times R² is its area', () => every([...Object.values(TRIANGLES), ...CHECKED], (v) => {
    const a = geometry.sphericalAngles(v); const s = geometry.angleSum(a);
    return (s > 180 && near(geometry.sphereArea(a, 10), ((s - 180) * Math.PI / 180) * 100, 1e-6)) || `sum ${s}`;
  })),
  'geometry.saddle': P('on the saddle every triangle of geodesics, its angles measured from its sides, adds to less than 180 degrees, and each side is the shortest path', () => every([SADDLE_TRI, ...SADDLE_CASES], (v) => {
    const t = geodesicTriangle(v, { rounds: 900 });
    if (!(t.sum < 180)) return `sum ${t.sum}`;
    for (const side of t.sides) {
      const L = chainLength(side);
      const bent = side.map((p, i) => (i === 0 || i === side.length - 1 ? p : [p[0] + 0.05 * Math.sin((Math.PI * i) / (side.length - 1)), 0, p[2]]).map((x, d, q) => (d === 1 ? saddleY(q[0], q[2]) : x)));
      if (!(chainLength(bent) > L)) return 'a shorter path exists';
    }
    return true;
  })),
  'geometry.level': P('read q as equals or as less than and the modified pq-system makes false theorems, so the bubble tips; read it as at least, or equals or exceeds by 1, and none are false, so it rests', () => every(Object.keys(READINGS), (r) => {
    const v = verdict(r); return ((bubbleAt(v.falseTheorems) === 0) === v.consistent && v.consistent === (r === 'atLeast' || r === 'equalsOrOne')) || JSON.stringify(v);
  }), { cases: 4, domain: 'every reading of q the film and the hold offer, each checked over all 1014 strings x p y q z with x, y up to 6 and z up to 13' }),
  'geometry.complete': P('read as at least, true statements go unproved; read as equals or exceeds by 1, every true statement is a theorem and every theorem true', () => {
    const a = verdict('atLeast'); const b = verdict('equalsOrOne');
    return a.consistent && !a.complete && b.consistent && b.complete ? { ok: true, cases: 2 * 6 * 6 * 13 } : { ok: false, cases: 2, fault: JSON.stringify({ a, b }) };
  }),
  'geometry.cycle': P('read b as beats, a ring of three players is a world where all three theorems hold; read it as bigger than, no numbers make all three true', () => {
    const players = satisfiable((a, b) => (a === 'T' && b === 'Z') || (a === 'Z' && b === 'E') || (a === 'E' && b === 'T'), ['T']) + satisfiable((a, b) => [['T', 'Z'], ['Z', 'E'], ['E', 'T']].some(([x, y]) => x === a && y === b), ['T', 'Z', 'E']);
    const numbers = satisfiable((a, b) => a > b, Array.from({ length: 21 }, (_, i) => i));
    return players > 0 && numbers === 0 ? { ok: true, cases: 21 ** 3 + 27 } : { ok: false, cases: 1, fault: `${players} ${numbers}` };
  }),
  'geometry.terms': P('read point as a pair of opposite points and line as great circle: two lines meet in exactly one point, two points fix exactly one line', () => every(NORMALS.slice(1).map((n, i) => [NORMALS[i], n, SPHERE_PAIRS[i]]), ([a, b, [p, q]]) => {
    const m = greatCircleMeets(a, b); if (!m) return 'no meeting';
    if (!near(dot(m[0], m[1]), -1)) return 'the meetings are not one opposite pair';
    const c = cross(p, q); const l = Math.hypot(...c); if (l < 1e-6) return true;
    const n1 = c.map((x) => x / l); const c2 = cross(q, p); const n2 = c2.map((x) => -x / Math.hypot(...c2));
    return (n1.every((x, i) => near(x, n2[i])) && near(dot(n1, p), 0) && near(dot(n1, q), 0)) || 'two great circles';
  })),
};
export { geodesic, READINGS, verdict };

// ---- deep dive 1: area from angles (ep04-d1.js) ------------------------------------------------------------------------
export const LUNE = Math.PI / 3;
/** The area of the film's triangle and of a lune, counted on a lattice of points, beside what the angles say. */
export const triangleCounted = (v) => { const P3 = v.map(([la, lo]) => geometry.point(la, lo)); return countedArea((p) => inTriangle(p, ...P3)); };
// ---- deep dive 2: a record for every player (ep04-d2.js) ---------------------------------------------------------------
export const SHELF = Object.freeze([420, 510, 600, 690]);
export const OMEGA = Object.freeze([600, 640, 690]);
const TRI_CASES = CHECKED.slice(0, 20);

export const PROOFS = Object.freeze({
  ...BASE,
  'geometry.lune': P('a lune between two half great circles at angle θ has area 2θR², counted on 60000 points of the sphere', () => every(Array.from({ length: 24 }, (_, k) => 7.5 * (k + 1)).map((d) => (d * Math.PI) / 180), (t) => Math.abs(countedArea((p) => inLune(p, t)) - 2 * t) < 0.01 || `lune ${t}`)),
  'geometry.girard': P('a triangle\'s counted area equals its angle sum minus π, times R² (Girard), for every triangle tried', () => every([...Object.values(TRIANGLES), ...TRI_CASES], (v) => {
    const counted = triangleCounted(v); const e = geometry.excessRad(geometry.sphericalAngles(v));
    return Math.abs(counted - e) < 0.004 + 0.01 * e || `counted ${counted} excess ${e}`;
  })),
  'geometry.records': P('each record is cut at one glass\'s own note: it breaks that glass and no other on the shelf', () => every(SHELF.flatMap((f, k) => SHELF.map((g, j) => [k, j])), ([k, j]) => ((amplitude(SHELF[k], SHELF[j]) > BREAK) === (k === j)) || 'wrong glass'), { cases: 16, domain: 'every record against every glass of the four-glass shelf the film shows' }),
  'geometry.resonance': P('a glass swings hardest at its own note and breaks only within four per cent of it', () => every(Array.from({ length: 101 }, (_, i) => 200 + 10 * i), (f0) => {
    for (let r = 0.5; r <= 1.5; r += 0.01) { const A = amplitude(f0 * r, f0); if (A > amplitude(f0, f0) + 1e-9) return 'a higher peak'; if (A > BREAK && Math.abs(r - 1) > 0.04) return `breaks at ${r}`; }
    return true;
  })),
  'geometry.omega': P('however the glass retunes itself, the record cut for its new note breaks it, and the old record no longer does', () => every([...OMEGA.slice(1).map((f, i) => [OMEGA[i], f]), ...Array.from({ length: 24 }, (_, k) => [300 * 1.06 ** k, 300 * 1.06 ** (k + 1)])], ([old, now]) => (amplitude(now, now) > BREAK && amplitude(old, now) < BREAK) || 'escaped')),
});

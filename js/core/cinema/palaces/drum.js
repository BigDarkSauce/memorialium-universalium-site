/**
 * Conscious Mind, Resonant Brain: the drum. One skin stretched on a hoop, and each section is one way the skin can move:
 * the height of the skin is computed (Bessel's modes of a round membrane, a wave that runs, three crossed waves), never
 * sketched. Where it rises the lines are lit, where it falls they burn low.
 */
import { TAU, along, station, trace, way } from './kit.js';

const R = 6.4; const LINE = 22;     // the skin's radius, and grains per unit of a drawn line

/** Bessel's function J_m(x), by its integral (exact to about 1e-12 for the small x used here). */
export function besselJ(m, x) {
  const N = 64; let s = 0;
  for (let i = 0; i < N; i += 1) { const t = (Math.PI * (i + 0.5)) / N; s += Math.cos(m * t - x * Math.sin(t)); }
  return s / N;
}
/** The n-th positive zero of J_m, where the skin meets its hoop. */
export function besselZero(m, n) {
  let found = 0; let a = 0.5; const h = 0.05;
  for (;;) {
    const b = a + h;
    if (besselJ(m, a) * besselJ(m, b) < 0) {
      found += 1;
      if (found === n) { let lo = a; let hi = b; for (let i = 0; i < 60; i += 1) { const c = (lo + hi) / 2; if (besselJ(m, lo) * besselJ(m, c) <= 0) hi = c; else lo = c; } return (lo + hi) / 2; }
    }
    a = b;
  }
}

/** The six ways the skin moves: height(r in 0..1, angle), at most 1 in size. */
const mode = (m, n) => {
  const z = besselZero(m, n); let top = 0;
  for (let i = 0; i <= 400; i += 1) top = Math.max(top, Math.abs(besselJ(m, (z * i) / 400)));
  const radial = Array.from({ length: 201 }, (_, i) => besselJ(m, (z * i) / 200) / top);
  const J = (r) => { const s = Math.min(1, r) * 200; const i = Math.min(199, Math.floor(s)); return radial[i] + (radial[i + 1] - radial[i]) * (s - i); };
  return (r, a) => J(r) * Math.cos(m * a);
};
const peakOf = (m, n) => { const h = mode(m, n); let best = 0; for (let i = 0; i <= 1000; i += 1) if (Math.abs(h(i / 1000, 0)) > Math.abs(h(best, 0))) best = i / 1000; return best; };
export const HEX = 0.56;     // the spacing of the grid's peaks, as a share of the skin's radius
const hex = (r, a) => {
  const k = (4 * Math.PI) / (Math.sqrt(3) * HEX); const x = r * Math.sin(a); const z = r * Math.cos(a);
  let s = 0; for (let i = 0; i < 3; i += 1) { const t = (i * Math.PI) / 3 + Math.PI / 6; s += Math.cos(k * (x * Math.sin(t) + z * Math.cos(t))); }
  return (s / 3) * (1 - r ** 8);
};
const TWIST = 2.4;           // how far the rim of the running wave lags behind its centre, radians

const at = (h, amp, y0) => (r, a) => [R * r * Math.sin(a), y0 + amp * h(r, a), R * r * Math.cos(a)];

/** The lines a skin is drawn with: rings, and spokes that bend with the wave. Few and bold, so the movement can be read. */
const net = ({ rings = 6, spokes = 12, bend = 0 } = {}) => [
  ...Array.from({ length: rings }, (_, i) => { const r = (i + 0.7) / rings; return (u) => [r, u * TAU]; }),
  ...Array.from({ length: spokes }, (_, i) => (u) => [u, (i / spokes) * TAU + bend * u]),
];
/** The hexagon grid's lines: rings round each peak, and the ways between neighbouring peaks. */
function comb() {
  const peaks = [[0, 0], ...Array.from({ length: 6 }, (_, i) => [HEX * Math.sin((i * TAU) / 6), HEX * Math.cos((i * TAU) / 6)])];
  const polar = (x, z) => [Math.hypot(x, z), Math.atan2(x, z)];
  const links = []; peaks.forEach((p, i) => peaks.forEach((q, j) => { if (j > i && Math.hypot(p[0] - q[0], p[1] - q[1]) < HEX * 1.01) links.push([p, q]); }));
  return [
    ...peaks.flatMap(([x, z]) => [0.07, 0.15, 0.23].map((r) => (u) => polar(x + r * Math.sin(u * TAU), z + r * Math.cos(u * TAU)))),
    ...links.map(([p, q]) => (u) => polar(p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u)),
    (u) => [0.9, u * TAU],
  ];
}

function skin(pen, h, amp, y0, lines, line = LINE) {
  const P = at(h, amp, y0); const tint = (v) => (v > 0.1 ? 'strand0' : v < -0.1 ? 'strand2' : 'step');
  for (const l of lines) {
    let size = 0; let q = P(...l(0)); for (let i = 1; i <= 48; i += 1) { const p = P(...l(i / 48)); size += Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]); q = p; }
    const n = Math.max(6, Math.round(size * line));
    for (let j = 0; j < n; j += 1) {
      const [r, a] = l((j + 0.5) / n); const v = h(r, a); const p = P(r, a);
      pen.put([p[0] + (pen.r(81) - 0.5) * 0.05, p[1] + (pen.r(82) - 0.5) * 0.05, p[2] + (pen.r(83) - 0.5) * 0.05], tint(v), 0.4 + 0.75 * Math.abs(v));
    }
  }
}
function hoop(pen, y0, depth = 1.0) {
  for (const y of [0, -depth]) trace(pen, (u) => [R * 1.02 * Math.sin(u * TAU), y0 + y, R * 1.02 * Math.cos(u * TAU)], 420, 'step', 0.8, 0.045);
  for (let s = 0; s < 24; s += 1) {   // the cords that keep the skin tight, zigzag between the two hoops
    const a = (s / 24) * TAU; const b = ((s + 0.5) / 24) * TAU; const c = ((s + 1) / 24) * TAU;
    const p = (q, y) => [R * 1.02 * Math.sin(q), y0 + y, R * 1.02 * Math.cos(q)];
    trace(pen, along([p(a, 0), p(b, -depth), p(c, 0)]), 34, 'strand1', 0.42, 0.015);
  }
}
const round = (count, r, a0 = 0.3) => Array.from({ length: count }, (_, i) => [r, a0 + (i / count) * TAU]);

const drum = ({ form, says, h, amp, y0 = 0, places, twin = false, lines = net() }) => (count) => {
  const P = at(h, amp, y0); const stations = places(count).map(([r, a]) => station(P(r, a)).p).map((p) => station([p[0], p[1] + 0.35, p[2]]));
  const over = (p) => { const r = Math.min(1, Math.hypot(p[0], p[2]) / R); return [p[0], y0 + amp * h(r, Math.atan2(p[0], p[2])) + 0.1, p[2]]; };
  function draw(pen) {
    skin(pen, h, amp, y0, lines); hoop(pen, y0, twin ? 0.6 : 1.0);
    if (twin) {
      const up = y0 + 4.6; const flip = (r, a) => -h(r, a);
      skin(pen, flip, amp, up, net({ rings: 3, spokes: 6 }), 16); trace(pen, (u) => [R * 1.02 * Math.sin(u * TAU), up, R * 1.02 * Math.cos(u * TAU)], 380, 'step', 0.8, 0.045);
      // where the two skins bulge toward each other, light runs between them
      for (const s of stations) for (let k = 0; k < 9; k += 1) {
        const q = [s.p[0] + (pen.r(84) - 0.5) * 1.1, 0, s.p[2] + (pen.r(85) - 0.5) * 1.1]; const lo = over(q)[1]; const hi = up - (lo - y0);
        trace(pen, (u) => [q[0], lo + (hi - lo) * u, q[2]], 52, 'core', 0.75, 0.03);
      }
    }
    way(pen, stations, over);
  }
  return { form, says, stations, draw };
};

const CREST = 0.811;
export const PALACE = Object.freeze({
  base: 'drum', says: 'One skin that rings: every section is another way the same drum resonates.',
  boards: Object.freeze({
    laws: drum({ form: 'the fundamental', says: 'The whole skin rises together: the deepest tone, on which the others stand.', h: mode(0, 1), amp: 3.1, y0: -0.6,
      places: (n) => Array.from({ length: n }, (_, i) => [i === n - 1 && n > 1 ? 0 : 0.8, 0.45 + (i * TAU) / Math.max(1, n - 1)]) }),
    seeing: drum({ form: 'centre and surround', says: 'A lit centre, a dark ring, a lit rim: the eye, and the on-centre off-surround law.', h: mode(0, 3), amp: 3.4, lines: net({ rings: 9, spokes: 8 }),
      places: (n) => round(n, CREST) }),
    resonance: drum({ form: 'two skins in step', says: 'Expectation from above meets the senses from below, and where they agree the light runs.', h: mode(3, 1), amp: 1.35, y0: -1.7, twin: true, lines: net({ rings: 5, spokes: 6 }),
      places: (n) => round(n, peakOf(3, 1), 0) }),
    motion: drum({ form: 'the running wave', says: 'Each ring lags behind the next, so the crests sweep round: a pattern that travels.', amp: 2.3, lines: net({ rings: 3, spokes: 20, bend: TWIST }),
      h: (() => { const m = mode(5, 1); return (r, a) => m(r, a - TWIST * r); })(), places: (n) => { const r = peakOf(5, 1); return Array.from({ length: n }, (_, i) => [r, TWIST * r + (i / n) * TAU]); } }),
    action: drum({ form: 'push and pull', says: 'One half rises as the other falls: a reach, and two opponents on one balance.', h: (() => { const m = mode(1, 1); return (r, a) => m(r, a - Math.PI / 2); })(), amp: 3.0, lines: net({ rings: 7, spokes: 10 }),
      places: (n) => Array.from({ length: n }, (_, i) => { const x = n > 1 ? -1 + (2 * i) / (n - 1) : 1; return [Math.abs(x) * peakOf(1, 1) * 1.15, x < 0 ? -Math.PI / 2 : Math.PI / 2]; }) }),
    code: drum({ form: 'the hexagon grid', says: 'Three waves crossed at sixty degrees make the grid by which a brain maps space.', h: hex, amp: 2.6, lines: comb(),
      places: (n) => [...Array.from({ length: n - 1 }, (_, i) => [HEX, (i * TAU) / Math.max(1, n - 1)]), [0, 0]] }),
  }),
});

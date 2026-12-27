/**
 * Foundations of Conscious Mind, Resonant Brain: the flow. A state is a grain on a landscape and an equation is the slope
 * that carries it; each section is another landscape, and its lines are the equation's own paths, stepped by RK4.
 */
import { TAU, along, station, trace } from './kit.js';

const SIZE = 6.2;

/** The path of a state from (x, z) under f, n steps of h, until it leaves the disc of radius reach. */
export function path(f, start, { h = 0.04, steps = 160, reach = 1.02 } = {}) {
  const out = [start]; let s = start;
  for (let i = 0; i < steps; i += 1) {
    const add = (k, c) => [s[0] + k[0] * c, s[1] + k[1] * c];
    const a = f(s); const b = f(add(a, h / 2)); const c = f(add(b, h / 2)); const d = f(add(c, h));
    s = [0, 1].map((j) => s[j] + (h * (a[j] + 2 * b[j] + 2 * c[j] + d[j])) / 6);
    if (!(Math.hypot(...s) <= reach)) break; out.push(s);
  }
  return out;
}

const field = ({ form, says, f, height, starts, places, opts, lines = 105, extra = null, scale = SIZE }) => (count) => {
  const P = ([x, z]) => [scale * x, height(x, z), scale * z];
  const stations = places(count).map((s) => { const p = P(s); return station([p[0], p[1] + 0.35, p[2]]); });
  return { form, says, stations, draw(pen) {
    const all = starts();
    all.forEach((s, i) => {
      const pts = path(f, s, opts); if (pts.length < 3) return; const line = along(pts.map(P));
      trace(pen, line, Math.min(lines, Math.max(12, Math.round(line.size * 15))), i % 3 === 0 ? 'strand0' : i % 3 === 1 ? 'step' : 'strand1', (u) => 0.28 + 0.5 * u, 0.02);
    });
    extra?.(pen, P);
  } };
};
const ring = (n, r, a0 = 0) => Array.from({ length: n }, (_, i) => { const a = a0 + (i / n) * TAU; return [r * Math.sin(a), r * Math.cos(a)]; });
const rim = (r = 1, n = 420) => (pen, P) => trace(pen, (u) => P([r * Math.sin(u * TAU), r * Math.cos(u * TAU)]), n, 'gold', 0.55, 0.025);
const evenly = (n, a, b) => Array.from({ length: n }, (_, i) => (n > 1 ? a + ((b - a) * i) / (n - 1) : (a + b) / 2));

// x runs with time and the height is the state: y' = -y from many starts, above and below, all settling to one level.
const rates = field({ form: 'the settling', says: 'From above or below, every start closes the same share of its gap: one level waits for all.',
  f: () => [1, 0], opts: { steps: 60, h: 1 / 30, reach: 1.5 }, lines: 120,
  height: (x, z) => 0.2 + 4.1 * (z / 0.62) * Math.exp(-1.7 * (x + 1)),
  starts: () => evenly(45, -0.62, 0.62).map((z) => [-1, z]),
  places: (n) => evenly(n, -0.86, 0.9).map((x) => [x, 0.62]),
  extra: (pen, P) => { for (const x of evenly(9, -1, 1)) trace(pen, (u) => P([x, -0.62 + 1.24 * u]), 70, 'strand2', 0.45, 0.02); trace(pen, (u) => { const p = P([-1 + 2 * u, 0]); return [p[0], 0.2, p[2]]; }, 260, 'gold', 0.8, 0.025); } });

const dynamics = field({ form: 'the saddle', says: 'In along one direction, out along the other: the two eigenvectors of a system.',
  f: ([x, z]) => [x, -z], opts: { h: 0.03, steps: 200, reach: 1.001 }, height: (x, z) => 0.7 + 2.9 * (z * z - x * x),
  starts: () => evenly(17, -0.62, 0.62).flatMap((x) => [1, -1].map((s) => [x === 0 ? 1e-9 : x * 0.75, s * Math.sqrt(1 - (x * 0.75) ** 2) * 0.999])),
  places: (n) => ring(n, 0.74, 0),
  extra: (pen, P) => { rim()(pen, P); for (const d of [[1, 0], [0, 1]]) trace(pen, (u) => P([d[0] * (2 * u - 1), d[1] * (2 * u - 1)]), 240, 'core', 0.8, 0.025); } });

const WELL = 0.58;
const nonlinear = field({ form: 'two valleys', says: 'Two valleys and a ridge: a push short of the ridge is forgotten, one past it is kept.',
  f: ([x, z]) => [x - x ** 3 / WELL ** 2, -1.1 * z], opts: { h: 0.05, steps: 150 },
  height: (x, z) => { const q = (x / WELL) ** 2; return -0.6 + 2.1 * (1 - q) ** 2 * (q > 1 ? 0.62 : 1) + 1.9 * z * z; },
  starts: () => [...ring(44, 0.98, 0.03), ...evenly(10, -0.8, 0.8).flatMap((z) => [[0.012, z], [-0.012, z]])],
  places: (n) => [[-0.93, 0], [-WELL, 0], [0, 0], [WELL, 0], [0.93, 0]].slice(0, n),
  extra: (pen, P) => { rim(0.985)(pen, P); trace(pen, (u) => P([0, 1.8 * u - 0.9]), 240, 'core', 0.8, 0.025); } });

const SIGMA = 0.36;
const signals = field({ form: 'the bell', says: 'Many small chances add up to one hill: likely in the middle, rare far out.',
  f: ([x, z]) => [x, z], opts: { h: 0.05, steps: 120 }, height: (x, z) => -1.9 + 6.2 * Math.exp(-(x * x + z * z) / (2 * SIGMA * SIGMA)),
  starts: () => ring(44, 0.03), places: (n) => [...ring(Math.max(0, n - 1), SIGMA * 1.55, 0.4), [0, 0]].slice(-n),
  extra: (pen, P) => {
    for (const s of [1, 2]) rim(SIGMA * s, 300 * s)(pen, P);
    for (let i = 0; i < 900; i += 1) { const r = SIGMA * Math.sqrt(-2 * Math.log(1 - pen.r(91) * 0.985)); const a = pen.r(92) * TAU; if (r < 1.05) { const p = P([r * Math.sin(a), r * Math.cos(a)]); pen.put([p[0], p[1] + 0.12 + 0.35 * pen.r(93), p[2]], 'core', 0.5); } }
  } });

const LOOP = 0.72;
const neuron = field({ form: 'the closed circuit', says: 'However it is kicked, the state comes back to the same loop: one spike, then the next.',
  f: ([x, z]) => { const g = 1.1 * (1 - (x * x + z * z) / LOOP ** 2); return [g * x + 1.5 * z, g * z - 1.5 * x]; }, opts: { h: 0.03, steps: 95 },
  height: (x, z) => { const q = (x * x + z * z) / LOOP ** 2; return -1.3 + 3.4 * (1 - q) ** 2 * (q > 1 ? 1.7 : 1); },
  starts: () => [...ring(30, 0.995), ...ring(22, 0.05)], places: (n) => ring(n, LOOP, 0.35),
  extra: (pen, P) => { for (const d of [-0.02, 0, 0.02]) rim(LOOP + d, 330)(pen, P); rim(0.99)(pen, P); } });

const brain = field({ form: 'the whirlpool', says: 'A wide world drawn into a small map, the middle kept largest: how every sense folds onto the cortex.',
  f: ([x, z]) => [-0.55 * x + 1.0 * z, -0.55 * z - 1.0 * x], opts: { h: 0.05, steps: 120 }, height: (x, z) => 2.6 + 1.75 * Math.log(Math.hypot(x, z) + 0.045),
  starts: () => ring(40, 0.999), places: (n) => ring(n, 0.8, 0.3), lines: 170,
  extra: (pen, P) => { for (const r of [0.99, 0.5, 0.25, 0.125]) rim(r, Math.round(160 + 320 * r))(pen, P); } });

export const PALACE = Object.freeze({
  base: 'flow', says: 'A state on a landscape, carried by its equation: every section is another landscape.',
  boards: Object.freeze({ rates, dynamics, nonlinear, signals, neuron, brain }),
});

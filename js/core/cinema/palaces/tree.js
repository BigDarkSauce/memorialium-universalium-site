/**
 * Foundations of Gödel, Escher, Bach: the tree. Everything proved grows from a few axioms by fixed rules of branching;
 * each section is another way a tree can grow.
 */
import { TAU, along, mix3, station, trace } from './kit.js';

const twig = (pen, a, b, k, role, wide = 0.03, per = 30) => { const c = along([a, b]); trace(pen, c, Math.max(3, Math.round(c.size * per)), role, k, wide); };
const ROLE = ['step', 'strand1', 'strand0', 'strand0', 'core', 'core'];
const polar = (r, a, y) => [r * Math.sin(a), y, r * Math.cos(a)];

/** A binary crown: each branch ends in two, shorter by the same share, in a plane turned a right angle. */
function crown(pen, base, dir, len, turn, depth, max, share = 0.72, open = 0.62) {
  const tip = [base[0] + dir[0] * len, base[1] + dir[1] * len, base[2] + dir[2] * len];
  const level = max - depth; twig(pen, base, tip, 0.4 + 0.1 * level, ROLE[level], 0.09 * share ** level, 44);
  if (depth === 0) { for (let i = 0; i < 6; i += 1) pen.put([tip[0] + (pen.r(86) - 0.5) * 0.2, tip[1] + (pen.r(87) - 0.5) * 0.2, tip[2] + (pen.r(88) - 0.5) * 0.2], 'core', 1); return; }
  const side = [Math.sin(turn), 0, Math.cos(turn)];
  for (const s of [-1, 1]) {
    const d = [0, 1, 2].map((i) => dir[i] * Math.cos(open) + s * side[i] * Math.sin(open)); const L = Math.hypot(...d);
    crown(pen, tip, d.map((x) => x / L), len * share, turn + Math.PI / 2, depth - 1, max, share, open);
  }
}
const ground = (pen, y, r = 1.6) => trace(pen, (u) => polar(r * (0.6 + 0.4 * u), u * TAU * 5, y), 260, 'step', 0.4, 0.06);

const strings = (count) => {
  const root = [0, -2.6, 0]; const fork = [0, 0.1, 0]; const n = Math.max(1, count);
  const arms = Array.from({ length: n }, (_, i) => polar(4.4, 0.35 + (i / n) * TAU, 1.5 + 0.35 * i));
  return { form: 'the derivation', says: 'One axiom, and rules that branch: every string stands on the ones below it.', stations: arms.map(station), draw(pen) {
    ground(pen, -2.6); for (let i = 0; i < 4; i += 1) twig(pen, root, fork, 0.55, 'step', 0.13, 60);
    arms.forEach((p, i) => {
      const a = Math.atan2(p[0], p[2]); twig(pen, fork, p, 0.6, 'strand1', 0.07, 60);
      crown(pen, p, [Math.sin(a) * 0.5, 0.86, Math.cos(a) * 0.5], 1.25, a + Math.PI / 2 + i * 0.3, 4, 4);
    });
  } };
};

const infinite = (count) => {
  const n = Math.max(1, count); const RIM = 6.6; const radius = (k) => RIM * (1 - 0.5 ** k); const y = (r) => 1.9 - 3.1 * (r / RIM) ** 2;
  const node = (k, a) => polar(radius(k), a, y(radius(k)));
  return { form: 'the endless branching', says: 'Each step goes half the way that is left: branches without end, never past the rim.',
    stations: Array.from({ length: n }, (_, i) => station(node(1, 0.3 + (i / n) * TAU)).p).map((p) => station([p[0], p[1] + 0.3, p[2]])), draw(pen) {
      for (let i = 0; i < 90; i += 1) pen.put([(pen.r(86) - 0.5) * 0.5, 1.9 + (pen.r(87) - 0.5) * 0.5, (pen.r(88) - 0.5) * 0.5], 'core', 1);
      const grow = (k, a, wide) => {
        const from = node(k, a); if (k === 7) return; const kids = k === 0 ? n : 2;
        for (let i = 0; i < kids; i += 1) {
          const b = k === 0 ? 0.3 + (i / n) * TAU : a + (i ? 1 : -1) * wide; const to = node(k + 1, b);
          const curve = (u) => { const r = radius(k) + (radius(k + 1) - radius(k)) * u; const t = k === 0 ? b : a + (b - a) * u; return polar(r, t, y(r)); };
          trace(pen, curve, Math.max(4, Math.round(Math.hypot(...to.map((x, d) => x - from[d])) * 56)), ROLE[Math.min(5, k)], 0.7 + 0.05 * k, 0.06 * 0.7 ** k);
          grow(k + 1, b, k === 0 ? TAU / n / 4 : wide / 2);
        }
      };
      grow(0, 0, TAU / n / 4);
      trace(pen, (u) => polar(RIM, u * TAU, y(RIM)), 520, 'gold', 0.7, 0.03);
    } };
};

const models = (count) => {
  const n = Math.max(1, count); const spots = Array.from({ length: n }, (_, i) => polar(4.7, 0.5 + (i / n) * TAU, -2.3));
  const tall = (i) => 1.7 + 0.65 * i;
  return { form: 'the grove', says: 'One root, several trees: the same axioms hold in worlds that look nothing alike.', stations: spots.map((p, i) => station([p[0], p[1] + tall(i) + 0.3, p[2]])), draw(pen) {
    ground(pen, -2.6, 1.1);
    spots.forEach((p, i) => {
      const a = Math.atan2(p[0], p[2]);
      for (const s of [-1, 0, 1]) trace(pen, (u) => { const q = mix3([0, -2.6, 0], p, u); const w = Math.sin(u * Math.PI) * (0.5 * s + 0.25 * Math.sin(u * 9 + s)); return [q[0] + Math.cos(a) * w, q[1] - 0.25 * Math.sin(u * Math.PI), q[2] - Math.sin(a) * w]; }, 130, 'step', 0.55, 0.05);
      twig(pen, p, [p[0], p[1] + tall(i), p[2]], 0.7, 'strand1', 0.09, 90);
      crown(pen, [p[0], p[1] + tall(i), p[2]], [0, 1, 0], 0.95 + 0.1 * i, i * 0.9, 4, 4, 0.74, 0.35 + 0.17 * i);
    });
  } };
};

const machines = (count) => {
  const n = Math.max(1, count); const A0 = -2.1; const A1 = 2.1; const tape = (u) => polar(5.3, A0 + (A1 - A0) * u, -0.6 + 0.5 * Math.sin(u * Math.PI));
  const spots = Array.from({ length: n }, (_, i) => tape(n > 1 ? 0.06 + (0.88 * i) / (n - 1) : 0.5));
  return { form: 'the tape', says: 'One path taken step by step, and at each cell the branches a machine did not take.', stations: spots.map((p) => station([p[0], p[1] + 0.35, p[2]])), draw(pen) {
    for (const [dy, dr] of [[-0.35, -0.55], [-0.35, 0.55]]) trace(pen, (u) => { const p = tape(u); const f = 1 + dr / 5.3; return [p[0] * f, p[1] + dy, p[2] * f]; }, 620, 'strand1', 0.6, 0.03);
    for (let i = 0; i <= 44; i += 1) { const p = tape(i / 44); twig(pen, [p[0] * 0.896, p[1] - 0.35, p[2] * 0.896], [p[0] * 1.104, p[1] - 0.35, p[2] * 1.104], 0.5, 'step', 0.02, 26); }
    for (let i = 0; i < 11; i += 1) {   // the paths that stopped, shorter as the machine goes on
      const p = tape((i + 0.5) / 11); const a = Math.atan2(p[0], p[2]); const out = i % 2 === 0;
      crown(pen, [p[0], p[1] - 0.3, p[2]], out ? [Math.sin(a) * 0.55, 0.835, Math.cos(a) * 0.55] : [-Math.sin(a) * 0.6, 0.8, -Math.cos(a) * 0.6], 1.45 - 0.05 * i, a + Math.PI / 2, 3, 3, 0.7, 0.5);
    }
  } };
};

const self = (count) => {
  const n = Math.max(1, count);
  // a branch leaves the crown, arches out, and comes back in at the root it grew from
  const arch = (a, big = 1) => (u) => { const t = Math.PI * (0.5 - u) * 1.96; const r = 0.35 + 2.55 * big * (1 + Math.cos(t * 1.0 + 0) ) / 1; const y = 0.9 + 3.3 * big * Math.sin(t); return polar(Math.min(r, 0.35 + 5.1 * big), a, y); };
  const angle = (i) => 0.3 + (i / n) * TAU;
  return { form: 'the tree that returns', says: 'Every branch arches back into the root it grew from: a sentence that speaks of itself.', stations: Array.from({ length: n }, (_, i) => station(arch(angle(i))(0.5))), draw(pen) {
    for (let i = 0; i < 5; i += 1) twig(pen, [0, -2.4, 0], [0, 4.2, 0], 0.6, 'step', 0.16, 34);
    for (let i = 0; i < n; i += 1) {
      for (const s of [-1, 0, 1]) trace(pen, arch(angle(i) + s * 0.05), 260, 'strand0', (u) => 0.45 + 0.35 * u, 0.03);
      for (const [d, big] of [[0.33, 0.78], [0.66, 0.58]]) trace(pen, arch(angle(i) + (d * TAU) / n, big), 190, d < 0.5 ? 'strand1' : 'strand2', 0.5, 0.03);
    }
  } };
};

const pattern = (count) => {
  const n = Math.max(3, count); const y = (r) => -0.9 + 0.045 * r * r;
  const P = (x, z, a) => { const c = Math.cos(a); const s = Math.sin(a); const r = Math.hypot(x, z); return [x * c + z * s, y(r), z * c - x * s]; };
  return { form: 'the snowflake', says: 'One arm, turned and mirrored: a single rule repeated until the whole is a pattern.', stations: Array.from({ length: count }, (_, i) => station(P(0, 4.6, 0.3 + (i / n) * TAU))).map((s) => station([s.p[0], s.p[1] + 0.35, s.p[2]])), draw(pen) {
    for (let i = 0; i < n; i += 1) {
      const a = 0.3 + (i / n) * TAU; const line = (x0, z0, x1, z1, k, role, w) => twig(pen, P(x0, z0, a), P(x1, z1, a), k, role, w, 38);
      for (const s of [-0.04, 0.04]) line(s, 0, s, 6.6, 0.65, 'strand0', 0.03);
      for (const [z, L] of [[1.5, 0.9], [2.6, 1.5], [3.7, 1.75], [5.5, 0.85]]) for (const s of [-1, 1]) {
        const dx = s * Math.sin(Math.PI / 3); const dz = Math.cos(Math.PI / 3); line(0, z, dx * L, z + dz * L, 0.6, 'strand1', 0.03);
        for (const q of [0.45, 0.75]) for (const side of [0, 1]) { const l = L * 0.3; const x = dx * L * q; const w = z + dz * L * q; line(x, w, side ? x : x + s * Math.sin((2 * Math.PI) / 3) * l, side ? w + l : w + Math.cos((2 * Math.PI) / 3) * l, 0.7, 'core', 0.015); }
      }
    }
    for (const r of [0.8, 3.1]) trace(pen, along(Array.from({ length: n + 1 }, (_, i) => P(0, r, 0.3 + (i / n) * TAU))), 60 * n, 'gold', 0.6, 0.02);
  } };
};

export const PALACE = Object.freeze({
  base: 'tree', says: 'Everything proved grows from a few axioms: every section is another way the tree branches.',
  boards: Object.freeze({ strings, infinite, models, machines, self, pattern }),
});

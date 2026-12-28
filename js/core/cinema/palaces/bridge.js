/**
 * Grossberg's works: the bridge. Links join places, are laid by use and kept up by use; each section is another bridge.
 * Where the likeness ends: a rope rots whether it is used or not, while under a gated law a silent link does not; and a
 * bridge is walked both ways, while a link has a direction.
 */
import { lerp, mix3, station, trace } from './kit.js';

const DEG = Math.PI / 180;
const FOOT = -2.9;
/** A point at radius r, turned by phi from +z toward +x, at height y. */
const polar = (r, phi, y) => [r * Math.sin(phi), y, r * Math.cos(phi)];
/** A hanging rope from a to b with sag s: the parabola of a cable that carries a level deck. */
const rope = (a, b, s) => (u) => { const p = mix3(a, b, u); return [p[0], p[1] - 4 * s * u * (1 - u), p[2]]; };
const span = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
const sum = (n, f) => Array.from({ length: Math.max(0, n) }, (_, i) => f(i + 1)).reduce((s, x) => s + x, 0);

const Q = 0.55; const SAG = Object.freeze({ least: 0.2, more: 0.75 });
/** The strength of link k of the list (k = 1..n-1) among its rivals: the later ones, and the earlier ones a little weaker. */
export const strength = (k, n) => 1 / (1 + sum(n - 1 - k, (m) => Q ** m) + sum(k - 1, (m) => Q ** (m + 0.5)));
/**
 * How far each footbridge of a list of n posts hangs. This is our own rule for a form, not a formula of the papers: g
 * stretches the small differences of strength over the whole range, so that the eye can see which span is weakest, and the
 * root is there because the sag of a rope goes with the square root of its spare length.
 */
export function sags(n) {
  const y = Array.from({ length: n - 1 }, (_, i) => strength(i + 1, n)); const lo = Math.min(...y); const wide = Math.max(...y) - lo;
  return y.map((v) => SAG.least + SAG.more * Math.sqrt(1 - (wide > 0 ? (v - lo) / wide : 1)));
}

const POSTS = Object.freeze({ radius: 5.6, top: 0.7, from: 30, turn: 300 });
const MAST = [0, 4.7, 0];
/** The walkway: two cables under the hand ropes, and the planks laid across them. */
const DECK = Object.freeze({ below: 0.6, planks: 12, grains: 11 });

function fields(count) {
  const n = Math.max(3, count); const sag = sags(n);
  const phi = Array.from({ length: n }, (_, i) => (POSTS.from + (POSTS.turn * i) / (n - 1)) * DEG);
  const tops = phi.map((f) => polar(POSTS.radius, f, POSTS.top));
  const stations = phi.slice(0, Math.max(1, count)).map((f) => station(polar(POSTS.radius, f, POSTS.top + 0.55)));
  const line = (pen, f, size, density, role, k, spread = 0.025) => trace(pen, f, Math.round(size * density), role, k, spread);
  return {
    form: 'the star and the list', says: 'One post reaches many, and the many are joined in a row: the two ways a link was asked to remember.', stations,
    draw(pen) {
      // the posts, each a pair of lines, and the mast with the lamp of the sender
      phi.forEach((f, i) => {
        const side = [Math.cos(f) * 0.1, -Math.sin(f) * 0.1];
        for (const s of [1, -1]) { const x = tops[i][0] + s * side[0]; const z = tops[i][2] + s * side[1]; line(pen, (u) => [x, lerp(FOOT, POSTS.top, u), z], POSTS.top - FOOT, 24, 'strand0', 0.95); }
      });
      line(pen, (u) => [0, lerp(FOOT, MAST[1], u), 0], MAST[1] - FOOT, 26, 'core', 0.8);
      trace(pen, (u) => polar(0.35, u * 2 * Math.PI, MAST[1]), 90, 'gold', 0.9, 0.025);
      // the star: one rope from the mast to every post
      tops.forEach((t, i) => line(pen, rope(MAST, t, 0.55), span(MAST, t), 13, i % 2 ? 'strand1' : 'gold', (u) => lerp(0.6, 0.25, u)));
      // the list: a footbridge from each post to the next, hanging as low as its link is weak
      for (let i = 0; i < n - 1; i += 1) {
        const a = tops[i]; const b = tops[i + 1]; const size = span(a, b); const s = sag[i];
        const out = [(b[2] - a[2]) / size * 0.3, -(b[0] - a[0]) / size * 0.3];
        const hands = [1, -1].map((e) => rope([a[0] + e * out[0], a[1], a[2] + e * out[1]], [b[0] + e * out[0], b[1], b[2] + e * out[1]], s));
        const cables = hands.map((hand) => (u) => { const p = hand(u); return [p[0], p[1] - DECK.below, p[2]]; });
        for (const hand of hands) line(pen, hand, size, 32, 'gold', 0.85);
        for (const cable of cables) line(pen, cable, size, 16, 'step', 0.85);
        for (let h = 1; h <= DECK.planks; h += 1) { const [p, q] = cables.map((cable) => cable(h / (DECK.planks + 1))); trace(pen, (u) => mix3(p, q, u), DECK.grains, 'core', 0.85, 0.02); }
        for (let h = 1; h <= 4; h += 1) hands.forEach((hand, e) => { const p = hand(h / 5); const q = cables[e](h / 5); trace(pen, (u) => mix3(p, q, u), 6, 'strand1', 0.4, 0.02); });
      }
    },
  };
}

export const PALACE = Object.freeze({
  base: 'bridge', says: 'Links between places, laid by use and kept up by use: every section is another bridge.',
  boards: Object.freeze({ fields }),
});

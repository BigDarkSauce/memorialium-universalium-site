/**
 * Episode 5, deep dive 8: "Ferns, marriages and chaos" (plan s2.dv9; docs/rebuild/geb-study/02-DIVE-BRIEF.md). It branches
 * from the scene "diagramG". Diagram G grows leaf by leaf, each n hung from G(n), its rows counting 1, 1, 2, 3, 5, … and a
 * chalk tablet sets FIBO computed forwards against its call tree; H grows beside it as ice, and G's mirror image is
 * renumbered (no closed rule claimed); the Q-sequence is carved on a stone tally stick with two brass pointers reaching back;
 * last, snowballs: the Fibonacci numbers and the numbers not among them together cover every number, so membership can be
 * decided. Every node, row, value and set on screen is computed (ep05-rigor.js, js/core/geb/recursion-cinema.js).
 */
import { build } from '../../core/cinema/timeline.js';
import { solidity } from '../../core/cinema/bodies.js';
import { makeFilm } from '../film.js';
import { makeForms, on, fade, cam, grain, indexOf, part, P, every } from './ep05-kit.js';
import { G, fiboForward } from './ep05-rigor.js';
import { legs, opened } from './ep05-legs.js';
import { phonedAt } from '../books/cmrb/episodes/c04-parts.js'; // a phone frame per caption on every camera key

/** The Q-sequence to 1000 (ep05-rigor.js keeps 400). */
export const Q = Object.freeze((() => { const q = [0, 1, 1]; for (let n = 3; n <= 1000; n += 1) q[n] = q[n - q[n - 1]] + q[n - q[n - 2]]; return q; })());

// ---- trees by nested recursion -------------------------------------------------------------------------------------------
const H_TABLE = (() => { const h = [0]; for (let n = 1; n <= 5000; n += 1) h[n] = n - h[h[h[n - 1]]]; return h; })();
export const H = (n) => H_TABLE[n];
/** The rows of the tree in which n hangs from parent(n): row of 1 is 0. */
export function rowsOf(parent, N) { const row = [0, 0]; for (let n = 2; n <= N; n += 1) row[n] = row[parent(n)] + 1; const rows = []; for (let n = 1; n <= N; n += 1) (rows[row[n]] ??= []).push(n); return { row, rows }; }
/** A tree laid out: rows bottom up, each row left to right in order of number (as the book draws Diagram G). */
function layout(parent, N, { x0 = 0, w = 7.6, y0 = -2.2, dy = 0.72, mirror = false } = {}) {
  const { rows } = rowsOf(parent, N); const pos = {};
  rows.forEach((ns, d) => ns.forEach((n, i) => { const s = Math.min(1.05, w / Math.max(1, ns.length)); const x = (i - (ns.length - 1) / 2) * s; pos[n] = [x0 + (mirror ? -x : x), y0 + d * dy, 0]; }));
  const edges = []; for (let n = 2; n <= N; n += 1) { const a = pos[parent(n)]; const b = pos[n]; edges.push([a, [(a[0] * 0.6 + b[0] * 0.4), (a[1] + b[1]) / 2 + 0.06, 0], b]); }
  return { pos, edges, rows };
}
/** G's tree mirrored and renumbered in reading order (bottom row first, each row left to right): the flipped parent table. */
export function flipped(N) {
  const { rows } = rowsOf(G, N); const newNo = {}; let k = 0;
  rows.forEach((ns) => [...ns].reverse().forEach((n) => { k += 1; newNo[n] = k; }));
  const par = {}; for (let n = 2; n <= N; n += 1) par[newNo[n]] = newNo[G(n)];
  return (m) => par[m];
}
/** FIBO by calls: how many calls and how deep; forwards: how many additions. */
export const fiboCalls = (n) => (n <= 2 ? { calls: 1, depth: 1 } : (() => { const a = fiboCalls(n - 1); const b = fiboCalls(n - 2); return { calls: 1 + a.calls + b.calls, depth: 1 + Math.max(a.depth, b.depth) }; })());
export const fiboAdds = (n) => Math.max(0, n - 2);

// ---- scenery -----------------------------------------------------------------------------------------------------------------
const GROW = [8, 13, 21, 34];
const GL = Object.freeze(layout(G, 34, { x0: -0.8, w: 7.0 }));
const fern = (N) => Object.freeze({ id: `fern${N}`, kind: 'tubes', material: 'leaf', channel: 3, paths: GL.edges.slice(0, N - 1), thick: 0.03 });
const TABLET = Object.freeze({ id: 'tablet', kind: 'slab', material: 'stone', channel: 1, tint: '#3c3a36', pos: [3.9, 1.6, -0.2], size: [2.4, 1.7, 0.16] });
const TABLET_LEGS = legs('tablet', TABLET, { back: true }); // the tablet stands on two rods behind it
const TAB_TEXT = [`FIBO(15) = ${fiboForward(15)[14]}`, `forwards: ${fiboAdds(15)} additions`, `FIBO(6) by calls:`, `${fiboCalls(6).calls} calls, ${fiboCalls(6).depth} deep`].map((t, i) => Object.freeze({ id: `tab${i}`, kind: 'text', text: t, pos: [3.9, 2.2 - i * 0.38, 0.0], height: 0.22, font: 'mono', material: 'chalk', channel: 2 }));

const HL = Object.freeze(layout(H, 30, { x0: 0.0, w: 3.0, dy: 0.44, y0: -2.0 }));
const GS = Object.freeze(layout(G, 30, { x0: -3.6, w: 3.0, dy: 0.62, y0: -2.0 }));
const FL = Object.freeze(layout(flipped(30), 30, { x0: 3.6, w: 3.0, dy: 0.62, y0: -2.0 }));
const tree = (L, id, material, channel) => Object.freeze({ id, kind: 'tubes', material, channel, paths: L.edges, thick: 0.022 });
const H_NODES = Object.freeze({ id: 'hnodes', kind: 'spheres', material: 'ice', channel: 2, radius: 0.07, points: Object.values(HL.pos) });

const STICK = Object.freeze({ id: 'stick', kind: 'slab', material: 'stone', channel: 1, tint: '#8a7a62', pos: [0, -1.75, 0], size: [10.2, 0.34, 0.4] });
const NX = (n) => -4.85 + (n - 1) * 0.4;
const NOTCHES = Object.freeze({ id: 'notches', kind: 'grid', material: 'iron', channel: 1, xs: Array.from({ length: 25 }, (_, n) => NX(n + 1)), ys: [-1.6, -1.56], z: 0.21, thick: 0.02 });
const Q_T0 = 4.0; const Q_DT = 0.75;
const qAt = (local) => Math.max(3, Math.min(24, 3 + Math.floor((local - Q_T0) / Q_DT)));
// the two pointers lie on the stick's top, side by side, from n back to the notches they read
const POINTER = (n, back, i) => ({ id: `ptr${i}`, kind: 'bar', material: 'brass', channel: 2, a: [NX(n), -1.555, 0.04 + 0.08 * i], b: [NX(n - back), -1.555, 0.04 + 0.08 * i], thick: 0.025 });
const SX = (n) => -4.6 + (n / 1000) * 9.2; const SY = (q) => 0.1 + (q / 560) * 2.9;
const TREND = Object.freeze({ id: 'trend', kind: 'bar', material: 'gold', channel: 3, a: [SX(1), SY(0.5), 0], b: [SX(1000), SY(500), 0], thick: 0.018, float: 'a diagram: the line n/2 drawn through the plotted tally' });

const SLOPE = Object.freeze({ id: 'slope', kind: 'slab', material: 'stone', channel: 1, tint: '#6a6660', pos: [0, -1.2, -0.4], size: [10.4, 0.4, 2.6], rot: [0, 0, -0.12] });
const ICE = Object.freeze({ id: 'ice', kind: 'slab', material: 'ice', channel: 2, pos: [0, -0.98, -0.4], size: [10.2, 0.06, 2.4], rot: [0, 0, -0.12] });
const FIB = new Set(fiboForward(30)); const LUC = new Set(fiboForward(20, [1, 3]));
const BALLS = [{ c: [-3.0, 0.2, 0.2], r: 0.9, name: 'Fibonacci' }, { c: [0.4, -0.15, 0.2], r: 0.8, name: 'Lucas' }, { c: [3.4, -0.55, 0.2], r: 1.05, name: 'the rest' }];
const ballGrains = (count, c, r, wobble = 0) => Array.from({ length: count }, (_, j) => { const z = grain(j, 141) * 2 - 1; const a = grain(j, 142) * Math.PI * 2; const q = Math.sqrt(1 - z * z); const rr = r * (0.55 + 0.45 * Math.cbrt(grain(j, 143))) * (1 + wobble * Math.sin(a * 5 + z * 3)); return [c[0] + rr * q * Math.cos(a), c[1] + rr * z, c[2] + rr * q * Math.sin(a)]; });

// ---- forms ----------------------------------------------------------------------------------------------------------------------
const SETS = {
  ...Object.fromEntries(GROW.map((N) => [`g:${N}`, (b) => {
    for (let n = 1; n <= N; n += 1) b.grains(Array.from({ length: 60 }, (_, j) => { const a = grain(j + n * 60, 151) * Math.PI * 2; const r = 0.09 * Math.sqrt(grain(j + n * 60, 152)); return [GL.pos[n][0] + r * Math.cos(a), GL.pos[n][1] + r * Math.sin(a), 0.02]; }), 'light', { k: 1.2 });
    b.prop(fern(N), 1800, { k: 0.8 }); b.prop(TABLET, 500, { k: 0.5 }); if (N === 34) for (const t of TAB_TEXT) b.text(t, 70);
  }])),
  flip: (b) => { b.prop(tree(GS, 'gtree', 'leaf', 3), 1600, { k: 0.8 }); b.prop(tree(HL, 'htree', 'leaf', 3), 1600, { k: 0.8 }); b.prop(tree(FL, 'ftree', 'root', 1), 1600, { k: 0.8 }); b.prop(H_NODES, 900, { k: 0.8 }); },
  tally: (b) => {
    b.prop(STICK, 1200, { k: 0.6 }); b.prop(NOTCHES, 300, { k: 0.8 }); b.prop(POINTER(24, Q[23], 0), 120); b.prop(POINTER(24, Q[22], 1), 120); b.prop(TREND, 300, { k: 1 });
    b.grains(Array.from({ length: 999 }, (_, i) => [SX(i + 1), SY(Q[i + 1]), 0]).concat(Array.from({ length: 3000 }, (_, j) => { const n = 1 + Math.floor(grain(j, 153) * 999); return [SX(n) + (grain(j, 154) - 0.5) * 0.02, SY(Q[n]) + (grain(j, 155) - 0.5) * 0.03, 0]; })), 'light', { k: 1.0 });
  },
  snow: (b) => {
    b.prop(SLOPE, 1000, { k: 0.5 }); b.prop(ICE, 500, { k: 0.5 });
    BALLS.forEach((ball, i) => b.grains(ballGrains(1700, ball.c, ball.r), 'snow', { k: 1.2 }));
    b.grains(ballGrains(900, [5.0, 1.6, 0], 0.55, 0.35), 'ash', { k: 1.0 });
  },
};

// ---- the screenplay ----------------------------------------------------------------------------------------------------------
export const PLAY = Object.freeze(opened({
  id: 'ep05d8',
  title: 'Ferns, marriages and chaos',
  scenes: [
    {
      id: 'frond', dur: 28, title: 'Diagram G grows',
      beats: [
        { at: 0.4, say: 'Each number n grows from the leaf numbered G(n).' },
        { at: 4.8, say: 'G(n) = n − G(G(n − 1)): a rule nested inside itself.' },
        { at: 9.4, say: 'Count the leaves on each row: 1, 1, 2, 3, 5, 8.' },
        { at: 14.0, say: 'The whole tree can never be drawn; every finite part can.' },
        { at: 18.6, say: 'Forwards, FIBO needs two numbers in hand; backwards, a stack of calls.', concept: 'stack' },
        { at: 23.4, say: 'A leaf matches the whole only rescaled, and only as a diagram.' },
      ],
      camera: phonedAt([{ at: 0, ...cam(0.4, -0.2, 10.6, 0.4, -0.8, 9.0) }, { at: 14, ...cam(0.6, 0.6, 11.2, 0.6, 0.2, 10.0) }, { at: 28, ...cam(0.8, 0.8, 11.0, 0.8, 0.4, 10.0) }],
        [[0, [-0.8, -0.6, 0], 6.4], [10.2, [-0.6, 0.6, 0], 8.4], [19.4, [3.9, 1.6, 0], 5.0], [24.2, [-0.6, 0.6, 0], 8.4]]),
      shots: [{ at: 0.4, key: 'g:8', dur: 2.6, stagger: 0.5, lift: 0.5 }, { at: 4.6, key: 'g:13', dur: 2.0, stagger: 0.3 }, { at: 8.2, key: 'g:21', dur: 2.0, stagger: 0.3 }, { at: 11.8, key: 'g:34', dur: 2.4, stagger: 0.3 }],
    },
    {
      id: 'flip', dur: 26, title: 'H, and G mirrored',
      beats: [
        { at: 0.4, say: 'Nest the rule one level deeper: H(n) = n − H(H(H(n − 1))).' },
        { at: 5.0, say: 'H grows like G, with one more node on its trunk.' },
        { at: 9.6, say: 'Mirror G and number it again, left to right.' },
        { at: 14.2, say: 'What rule grows the mirrored tree? The book leaves it open.' },
        { at: 18.8, say: 'F and M, defined through each other, pose the same riddle.' },
        { at: 22.6, say: 'Here we compute their trees; we claim no rule.' },
      ],
      camera: phonedAt([{ at: 4, ...cam(0, 0.0, 10.8, 0, -0.6, 10.0) }, { at: 26, ...cam(0.3, 0.2, 10.4, 0, -0.5, 10.0) }],
        [[0, [0, 0.2, 0], 10.6]]),
      shots: [{ at: 0.4, key: 'flip', dur: 3.0, stagger: 0.5, lift: 0.5 }],
    },
    {
      id: 'tally', dur: 28, title: 'The Q tally',
      beats: [
        { at: 0.4, say: 'Q(1) = Q(2) = 1; then each looks back by its last two values.' },
        { at: 5.0, say: 'Two brass pointers reach back that far, and their notches are added.' },
        { at: 10.0, say: 'Unlike FIBO, how far it looks changes at every step.' },
        { at: 14.6, say: 'Every look-back lands on a notch already carved.' },
        { at: 19.2, say: 'A thousand values: a rising band, jittering without a visible law.' },
        { at: 23.8, say: 'Orderly by definition, chaotic to the eye.' },
      ],
      camera: phonedAt([{ at: 4, ...cam(0, 0.4, 10.6, 0, 0.3, 10.4) }, { at: 28, ...cam(0.3, 0.6, 10.2, 0, 0.4, 10.4) }],
        [[0, [0, 0.6, 0], 10.4]]),
      shots: [{ at: 0.4, key: 'tally', dur: 3.0, stagger: 0.5, lift: 0.5 }],
    },
    {
      id: 'snowball', dur: 22, title: 'Snowballs',
      beats: [
        { at: 0.4, say: 'A core of 1 and 1; each layer adds the last two: a snowball.' },
        { at: 5.0, say: 'A set made this way is recursively enumerable.' },
        { at: 9.4, say: 'If the numbers left out also snowball, membership can be decided.' },
        { at: 14.0, say: 'Then the set is called recursive: the two balls cover everything.', concept: 'recursion' },
        { at: 18.4, say: 'A ball that rewrites its own rule: the author\'s guess.' },
      ],
      camera: phonedAt([{ at: 4, ...cam(0, 0.8, 10.6, 0.2, 0.2, 10.4) }, { at: 22, ...cam(0.4, 1.0, 10.2, 0.4, 0.2, 10.4) }],
        [[0, [0.4, 0.6, 0], 10.6]]),
      shots: [{ at: 0.4, key: 'snow', dur: 3.0, stagger: 0.5, lift: 0.5 }],
    },
  ],
}));

const BUILT = build(PLAY);
export const INDEX = indexOf(BUILT);
export const CREDIT = Object.freeze({
  text: 'Hofstadter sequence, Fibonacci number, Lucas number and Recursively enumerable set, Wikipedia, CC BY-SA 4.0',
  href: 'https://en.wikipedia.org/wiki/Hofstadter_sequence',
  note: 'A deep dive of episode 5. Captions are original; every node, row, value and set on screen is computed.',
});

// ---- the cast and its proofs ------------------------------------------------------------------------------------------------
const fib = fiboForward(14);
export const PROOFS = Object.freeze({
  'recursion.diagramG': P('the 12 rows above the root of Diagram G hold 1, 1, 2, 3, 5, … nodes, every n up to 200 hangs from the smaller G(n), FIBO(15) takes 13 additions and FIBO(6) 15 calls 5 deep', () => {
    const { rows } = rowsOf(G, 400); const a = every(Array.from({ length: 12 }, (_, d) => d + 1), (d) => rows[d].length === fib[d - 1] || `row ${d}: ${rows[d].length}`); if (!a.ok) return a;
    const b = every(Array.from({ length: 199 }, (_, i) => i + 2), (n) => (G(n) >= 1 && G(n) < n) || `n = ${n}`); if (!b.ok) return b;
    return fiboAdds(15) === 13 && fiboForward(15)[14] === 610 && fiboCalls(6).calls === 15 && fiboCalls(6).depth === 5 ? { ok: true, cases: a.cases + b.cases } : { ok: false, cases: 1, fault: 'FIBO counts' };
  }),
  'recursion.hflip': P('H hangs every n up to 100 from a smaller H(n) and its rows grow like G\'s with one more node on the trunk; mirrored G renumbered is again a tree with the same rows', () => {
    const a = every(Array.from({ length: 99 }, (_, i) => i + 2), (n) => (H(n) >= 1 && H(n) < n) || `H(${n})`); if (!a.ok) return a;
    const fp = flipped(100); const b = every(Array.from({ length: 99 }, (_, i) => i + 2), (m) => (fp(m) >= 1 && fp(m) < m) || `flip ${m}`); if (!b.ok) return b;
    const g = rowsOf(G, 100).rows.map((r) => r.length); const f = rowsOf(fp, 100).rows.map((r) => r.length);
    const trunk = (p) => { let n = 1; let k = 0; for (let m = 2; m <= 100; m += 1) if (p(m) === n) { n = m; k += 1; } return k; };
    return JSON.stringify(g) === JSON.stringify(f) && trunk(H) > trunk(G) ? { ok: true, cases: a.cases + b.cases } : { ok: false, cases: 1, fault: 'rows or trunk' };
  }),
  'recursion.q': P('every look-back of Q from 3 to 1000 lands on a value already carved, and the first 17 values are the chapter\'s', () => {
    const first = [1, 1, 2, 3, 3, 4, 5, 5, 6, 6, 6, 8, 8, 8, 10, 9, 10]; if (Q.slice(1, 18).join() !== first.join()) return { ok: false, cases: 1, fault: 'first values' };
    return every(Array.from({ length: 998 }, (_, i) => i + 3), (n) => (n - Q[n - 1] >= 1 && n - Q[n - 2] >= 1 && n - Q[n - 1] < n) || `n = ${n}`);
  }),
  'recursion.snowball': P('for 1 to 200, the Fibonacci snowball and the snowball of numbers left out cover each number exactly once', () => {
    const rest = []; for (let n = 1; n <= 200; n += 1) if (!FIB.has(n)) rest.push(n);
    return every(Array.from({ length: 200 }, (_, i) => i + 1), (n) => (FIB.has(n) !== rest.includes(n)) || `n = ${n}`);
  }, { cases: 200, domain: 'the numbers 1 to 200' }),
});
export const CAST = Object.freeze([
  part('Diagram G', 'fern frond', 'leaf', 'frond', 'each node grows from a smaller node by the same rule', 'each leaflet of a frond is a smaller frond',
    'recursion.diagramG', 'a leaf matches the whole only rescaled and on the diagram\'s level, not as a botanical fern'),
  part('H, one level deeper', 'snowflake', 'ice', 'flip', 'nesting the rule deeper grows a tree of the same kind with a longer trunk', 'a snowflake whose arms carry arms like themselves',
    'recursion.hflip', 'a snowflake is symmetric six ways; H\'s tree is lopsided and grows only up'),
  part('the Q tally', 'staircase', 'stone', 'tally', 'each value is found by stepping back by earlier values', 'each step of a stair is reached from the steps below it',
    'recursion.q', 'a stair goes back one step at a time; Q jumps back by amounts it keeps changing'),
  part('a set and what it leaves out', 'onion', 'snow', 'snowball', 'a set grown layer by layer from a core by a rule', 'an onion grown layer over layer',
    'recursion.snowball', 'an onion stops growing; the snowball of numbers never ends, it only never misses one'),
]);

// ---- labels and bodies -----------------------------------------------------------------------------------------------------
const current = (scene, local) => scene.shots.filter((s) => s.at <= local).at(-1) ?? null;
function labelsAt(scene, local) {
  const out = []; const L = (id, text, at, o = {}) => out.push({ id, text, at, tone: 'light', size: 'xs', alpha: 1, ...o });
  const end = (a, b) => fade(local, a, b, scene.dur - 0.8, scene.dur);
  if (scene.id === 'frond') {
    const N = Number(current(scene, local)?.key.split(':')[1] ?? 8);
    // while the tablet speaks (18.6 to 24.2) the tree's words rest, so a phone can frame the tablet alone
    const rest = 1 - fade(local, 18.0, 18.5, 24.0, 24.5);
    for (let n = 1; n <= N; n += 1) L(`n${n}`, String(n), [GL.pos[n][0] + 0.16, GL.pos[n][1] + 0.1, 0], { fixed: n === 33, tone: FIB.has(n) ? 'gold' : 'dim', alpha: end(2.4, 3.2) * rest });
    const { rows } = rowsOf(G, 34);
    L('rows', `rows above the root: ${rows.slice(1, 8).map((r) => r.length).join(', ')} …`, [-0.6, 3.5, 0], { tone: 'gold', size: 'sm', alpha: end(9.6, 10.4) * rest });
    L('rule', `G(13) = 13 − G(G(12)) = 13 − G(${G(12)}) = ${G(13)}`, [-0.6, 3.1, 0], { lang: 'zxx', alpha: fade(local, 5.0, 5.8, 11.6, 12.2) }); // gone before the top row grows under it
  }
  if (scene.id === 'flip') {
    L('g', 'G', [-3.6, -2.4, 0], { size: 'md', tone: 'gold', alpha: end(1.0, 1.8), lang: 'zxx' }); L('h', 'H', [0, -2.4, 0], { size: 'md', tone: 'gold', alpha: end(1.0, 1.8), lang: 'zxx' }); L('f', 'G mirrored, renumbered', [3.6, -2.4, 0], { size: 'sm', alpha: end(9.8, 10.6) });
    L('hv', `H(1..12): ${Array.from({ length: 12 }, (_, i) => H(i + 1)).join(' ')}`, [0, 3.0, 0], { lang: 'zxx', alpha: end(1.6, 2.4) });
    L('open', 'rule for the mirrored tree: open in the book; not claimed here', [3.2, 3.5, 0], { tone: 'ember', alpha: end(14.4, 15.2) });
  }
  if (scene.id === 'tally') {
    // neighbouring values are written at two heights in turn, so close numbers never touch
    const n = qAt(local); for (let k = 1; k <= Math.min(24, n); k += 1) L(`q${k}`, String(Q[k]), [NX(k), k % 2 ? -1.25 : -0.75, 0.3], { tone: k === n ? 'gold' : 'light', alpha: end(1.6, 2.4), lang: 'zxx' });
    L('now', `Q(${n}) = Q(${n} − ${Q[n - 1]}) + Q(${n} − ${Q[n - 2]}) = ${Q[n - Q[n - 1]]} + ${Q[n - Q[n - 2]]} = ${Q[n]}`, [0, -0.2, 0.3], { tone: 'gold', size: 'sm', alpha: end(Q_T0, Q_T0 + 0.6), lang: 'zxx' });
    L('ratio', `Q(1000) = ${Q[1000]} · gold line: n/2`, [2.6, 3.3, 0], { alpha: end(19.6, 20.4) });
    L('open', 'a description without recursion: open', [-2.6, 3.8, 0], { tone: 'dim', alpha: end(24.2, 25.0) });
  }
  if (scene.id === 'snowball') {
    const show = (s, k) => [...s].filter((x) => x <= 200).slice(0, k).join(' ');
    L('b0', `Fibonacci: ${show(FIB, 12)}`, [BALLS[0].c[0], BALLS[0].c[1] + 1.25, 0], { tone: 'gold', alpha: end(1.6, 2.4), lang: 'zxx' });
    L('b1', `Lucas (floor 1, 3): ${show(LUC, 10)}`, [BALLS[1].c[0], BALLS[1].c[1] + 2.15, 0], { alpha: end(5.4, 6.2), lang: 'zxx' });
    const rest = []; for (let n = 1; n <= 30; n += 1) if (!FIB.has(n)) rest.push(n);
    L('b2', `left out: ${rest.slice(0, 12).join(' ')} …`, [BALLS[2].c[0], BALLS[2].c[1] + 1.4, 0], { tone: 'ember', alpha: end(9.8, 10.6), lang: 'zxx' });
    L('b3', 'rewrites its rule: a conjecture, not a result', [4.6, 2.5, 0], { tone: 'dim', alpha: end(18.8, 19.6) });
  }
  return out;
}
function bodiesAt(scene, local) {
  const key = current(scene, local)?.key;
  if (scene.id === 'frond') {
    const N = Number(key?.split(':')[1] ?? 8); const sh = current(scene, local); const s = solidity(local, (sh?.at ?? 0) + (sh?.dur ?? 0), N === 34 ? scene.dur + 0.05 : (scene.shots.find((x) => x.at > (sh?.at ?? 0))?.at ?? scene.dur) + 0.05);
    return [on(fern(N), s), on(TABLET, solidity(local, 3.0, scene.dur + 0.05)), ...TABLET_LEGS.map((x) => on(x, solidity(local, 3.0, scene.dur + 0.05))), ...(N === 34 ? TAB_TEXT.map((t) => on(t, solidity(local, 18.8, 23.45))) : [])];
  }
  if (scene.id === 'flip') { const s = solidity(local, 3.2, scene.dur + 0.05); return [on(tree(GS, 'gtree', 'leaf', 3), s), on(tree(HL, 'htree', 'leaf', 3), s), on(H_NODES, s), on(tree(FL, 'ftree', 'root', 1), solidity(local, 9.8, scene.dur + 0.05))]; }
  if (scene.id === 'tally') { const s = solidity(local, 3.0, scene.dur + 0.05); const n = qAt(local); return [on(STICK, s), on(NOTCHES, s), on(POINTER(n, Q[n - 1], 0), s), on(POINTER(n, Q[n - 2], 1), s), on(TREND, solidity(local, 19.6, scene.dur + 0.05))]; }
  if (scene.id === 'snowball') { const s = solidity(local, 3.0, scene.dur + 0.05); return [on(SLOPE, s), on(ICE, s)]; }
  return [];
}

export const makeEpisode = ({ glyph, n } = {}) => makeFilm({ play: PLAY, forms: makeForms({ glyph, n, sets: SETS }), labelsAt, bodiesAt, credit: CREDIT, index: INDEX });

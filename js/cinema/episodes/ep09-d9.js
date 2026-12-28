/**
 * Episode 9, deep dive 9: "Twelve boxes" (plan s6.dv7; chapter XIX, sections D to G, the Bongard problems,
 * docs/rebuild/geb-study/phase3/ch19.md). It branches from the "step back" scene: seeing a picture is describing it.
 * Everything runs on a Bongard-style problem of our own (Bongard's drawings are not reproduced):
 *   panes     twelve glass panes, six a side; 21 candidate descriptions are slid over all twelve and scored; only
 *             "a triangle inside a circle" sorts every box (scores computed from the shapes' geometry).
 *   describe  one box admits many true descriptions, and each is useless here because boxes of both classes fit it;
 *             the cycle of describing, comparing and restructuring.
 *   mould     the template rebuilt: two slots, then the concept net's "closed curve has an interior and an exterior"
 *             splits a slot, and Sam, the sameness detector, finds what repeats on the left and never on the right;
 *             the net's links, one of them linking two links.
 *   lamp      slippage and the two ways of discarding: seven rods counted as segments, three as chains (checked on 24
 *             random figures); meta-descriptions where Sam finds three of something on every left box and four on every
 *             right one; focusing (a beam) and filtering (a tinted glass); the starkest boxes compared first.
 *   sandpile  science as restructuring at every scale: a sandpile automaton of 2,000 drops whose slides come in every
 *             size (our model, not a law of solvers).
 */
import { makeDive, P, part, indexOf, fail } from '../dive-kit.js';
import { plate, words, tag, window, fadeIn, VIEW, seeded } from './ep09-parts.js';
import { phonedPlay, stood, holdUp, under, rod, bounds } from './ep09-stand-e.js';
// tubes paths meant to curve (the renderer runs a smooth curve through them): why each is smooth
const SMOOTH_ARROW = 'arrows arc round the cycle';
const SMOOTH_THREAD = 'a thread arcs between two links';

export const ANCHORS = Object.freeze({
  domain: 'Gallery and workshop',
  anchors: Object.freeze([
    Object.freeze({ noun: 'pane', shares: 'a framed glass you look through at one drawing' }),
    Object.freeze({ noun: 'mould', shares: 'slots that every piece must be fitted into' }),
    Object.freeze({ noun: 'web', shares: 'threads between pins, pulled taut where attention goes' }),
    Object.freeze({ noun: 'spotlight', shares: 'a beam that lights one part and darkens the rest' }),
    Object.freeze({ noun: 'filter', shares: 'passes one quality and stops all the others' }),
    Object.freeze({ noun: 'landslide', shares: 'slides small and large that reshape a slope' }),
  ]),
});

// ---- our own problem: shapes in boxes ---------------------------------------------------------------------------------------
const C = (x, y, r) => ({ kind: 'circle', x, y, r }); const T = (x, y, r) => ({ kind: 'triangle', x, y, r }); const S = (x, y, r) => ({ kind: 'square', x, y, r });
/** Twelve boxes (coordinates in -1..1): left (class I) and right (class II). r is the circumradius. */
export const BOXES = Object.freeze([
  [C(0, 0, 0.8), T(0, -0.05, 0.3)],
  [C(-0.25, 0.2, 0.6), T(-0.25, 0.15, 0.25), S(0.6, -0.6, 0.2)],
  [C(0, 0.1, 0.75), T(0.05, 0.05, 0.3), T(-0.7, -0.7, 0.18), T(0.7, -0.7, 0.18)],
  [C(-0.4, 0.4, 0.5), T(-0.4, 0.37, 0.2), S(0.45, -0.45, 0.4)],
  [C(0.15, 0, 0.7), T(0.15, -0.02, 0.28), C(-0.7, 0.7, 0.18)],
  [C(0, 0, 0.62), T(0, -0.03, 0.24), T(0.7, 0.65, 0.2), C(-0.72, -0.7, 0.16)],
  [C(0, 0, 0.8), S(0, 0, 0.32)],
  [T(0, -0.05, 0.85), C(0, -0.15, 0.25)],
  [C(-0.45, 0, 0.42), T(0.5, -0.05, 0.4)],
  [C(0, 0, 0.78), C(0.05, -0.05, 0.28), T(0.72, 0.72, 0.16)],
  [S(0, 0, 0.8), T(0, 0, 0.3), C(-0.72, 0.72, 0.15)],
  [C(-0.5, 0.3, 0.4), C(0.5, 0.3, 0.4), T(0, -0.6, 0.25), T(0.75, -0.75, 0.15)],
].map((b) => Object.freeze(b.map(Object.freeze))));
export const CLASS = Object.freeze(BOXES.map((_, i) => (i < 6 ? 'I' : 'II')));
export const LABEL = (i) => `${i < 6 ? 'I' : 'II'}-${'ABCDEF'[i % 6]}`;
const inradius = (s) => (s.kind === 'circle' ? s.r : s.kind === 'square' ? s.r / Math.SQRT2 : s.r / 2);
/** a lies inside b when a's whole circumcircle fits in b's incircle. */
export const inside = (a, b) => a !== b && Math.hypot(a.x - b.x, a.y - b.y) + a.r <= inradius(b) + 1e-9;
const pairsIn = (box) => box.flatMap((a) => box.filter((b) => inside(a, b)).map((b) => [a, b]));
const count = (box, k) => box.filter((s) => s.kind === k).length;
/** Candidate descriptions, each a test on one box. The last is the rule. */
export const CANDIDATES = Object.freeze([
  ['has a circle', (b) => count(b, 'circle') > 0], ['has a square', (b) => count(b, 'square') > 0], ['exactly two shapes', (b) => b.length === 2],
  ['three shapes or more', (b) => b.length >= 3], ['a shape inside another', (b) => pairsIn(b).length > 0], ['a triangle inside something', (b) => pairsIn(b).some(([a]) => a.kind === 'triangle')],
  ['something inside a circle', (b) => pairsIn(b).some(([, o]) => o.kind === 'circle')], ['a circle inside something', (b) => pairsIn(b).some(([a]) => a.kind === 'circle')],
  ['a big shape', (b) => b.some((s) => s.r >= 0.75)], ['a tiny shape', (b) => b.some((s) => s.r <= 0.2)], ['more triangles than circles', (b) => count(b, 'triangle') > count(b, 'circle')],
  ['two triangles or more', (b) => count(b, 'triangle') >= 2], ['two circles or more', (b) => count(b, 'circle') >= 2], ['exactly one circle', (b) => count(b, 'circle') === 1],
  ['a shape in a corner', (b) => b.some((s) => Math.abs(s.x) > 0.6 && Math.abs(s.y) > 0.6)], ['centred on the middle', (b) => Math.abs(b[0].x) < 0.1 && Math.abs(b[0].y) < 0.1],
  ['biggest shape is a circle', (b) => [...b].sort((p, q) => q.r - p.r)[0].kind === 'circle'], ['a triangle on the left half', (b) => b.some((s) => s.kind === 'triangle' && s.x < 0)],
  ['a shape on the right half', (b) => b.some((s) => s.x > 0.3)], ['shapes of three kinds', (b) => new Set(b.map((s) => s.kind)).size === 3],
  ['a triangle inside a circle', (b) => pairsIn(b).some(([a, o]) => a.kind === 'triangle' && o.kind === 'circle')],
].map(([name, test]) => Object.freeze({ name, test })));
export const score = (c) => BOXES.filter((b, i) => c.test(b) === (CLASS[i] === 'I')).length;
export const SCORES = Object.freeze(CANDIDATES.map(score));
const RULE = CANDIDATES.length - 1;
/** Descriptions true of box I-F that decide nothing: some box of each class also fits them. */
export const FOCUS = 5;
export const useless = (c) => c.test(BOXES[FOCUS]) && BOXES.some((b, i) => CLASS[i] === 'I' && c.test(b)) && BOXES.some((b, i) => CLASS[i] === 'II' && c.test(b));

// ---- the mould: template slots and Sam ----------------------------------------------------------------------------------------
/** Template two: the largest closed curve, the shapes inside it, the shapes outside it. */
export function slots(box) {
  const big = [...box].sort((p, q) => q.r - p.r)[0];
  return { curve: big.kind, inside: box.filter((s) => inside(s, big)).map((s) => s.kind).sort(), outside: box.filter((s) => s !== big && !inside(s, big)).map((s) => s.kind).sort() };
}
export const SLOTS = Object.freeze(BOXES.map(slots));
/** Sam: how many boxes of each class repeat a slot value. */
export const sam = (test) => ({ I: SLOTS.filter((s, i) => CLASS[i] === 'I' && test(s)).length, II: SLOTS.filter((s, i) => CLASS[i] === 'II' && test(s)).length });
export const FINDINGS = Object.freeze([
  Object.freeze({ says: 'inside holds a triangle', ...sam((s) => s.inside.includes('triangle')) }),
  Object.freeze({ says: 'the curve is a circle', ...sam((s) => s.curve === 'circle') }),
  Object.freeze({ says: 'both at once', ...sam((s) => s.inside.includes('triangle') && s.curve === 'circle') }),
]);
/** The concept net: links between concepts, and links between links. */
export const NET = Object.freeze([
  ['l1', 'closed curve', 'has', 'interior'], ['l2', 'closed curve', 'has', 'exterior'], ['l3', 'interior', 'opposite', 'exterior'], ['l4', 'circle', 'is a', 'closed curve'],
  ['l5', 'polygon', 'is a', 'closed curve'], ['l6', 'triangle', 'is a', 'polygon'], ['l7', 'square', 'is a', 'polygon'], ['l8', 'three', 'similar', 'four'],
  ['l9', 'high', 'opposite', 'low'], ['l10', 'right', 'opposite', 'left'], ['l11', 'l10', 'similar', 'l9'], ['l12', 'opposite', 'opposite', 'similar'],
  ['l13', 'pointy', 'similar', 'acute'], ['l14', 'triangle', 'has', 'three'], ['l15', 'square', 'has', 'four'], ['l16', 'l14', 'similar', 'l15'],
].map((l) => Object.freeze(l)));

// ---- the lamp: segments and chains; meta-descriptions; starkness --------------------------------------------------------------
/** A figure of rods: k chains of given lengths, each a walk on a grid kept apart from the others. */
export function rods(seed, lengths) {
  const r = seeded(seed); const out = [];
  lengths.forEach((m, c) => { let p = [c * 4, 0]; for (let k = 0; k < m; k += 1) { const d = [[1, 0], [0, 1], [1, 1], [0, -1]][Math.floor(r() * 4)]; const q = [p[0] + d[0], p[1] + d[1]]; out.push([p, q]); p = q; } });
  return out;
}
export const segments = (fig) => fig.length;
/** Chains: segments joined end to end, found by merging shared endpoints. */
export function chains(fig) {
  const parent = fig.map((_, i) => i); const find = (i) => (parent[i] === i ? i : (parent[i] = find(parent[i])));
  const key = (p) => p.join(); const at = new Map();
  fig.forEach((s, i) => s.forEach((p) => { const k = key(p); if (at.has(k)) parent[find(i)] = find(at.get(k)); else at.set(k, i); }));
  return new Set(fig.map((_, i) => find(i))).size;
}
export const FIGURES = Object.freeze(Array.from({ length: 24 }, (_, k) => { const n = 1 + (k % 4); const lengths = Array.from({ length: n }, (_, j) => 1 + ((k + j) % 3)); return Object.freeze({ lengths, fig: rods(k + 1, lengths) }); }));
export const SHOWN = rods(3, [2, 2, 3]);
/** Plain descriptions of a three-against-four problem; Sam finds the largest repetition in each. */
const MOTIFS = ['a post on a beam', 'a dot by a line', 'a ring', 'an arrow', 'a notch', 'a hook'];
export const META = Object.freeze(Array.from({ length: 12 }, (_, i) => { const r = seeded(i + 200); const n = i < 6 ? 3 : 4; const m = MOTIFS[i % 6]; const extra = MOTIFS.filter((x) => x !== m).slice(0, 1 + Math.floor(r() * 2)); return Object.freeze([...Array(n).fill(m), ...extra]); }));
export const repeats = (d) => Math.max(...[...new Set(d)].map((p) => d.filter((x) => x === p).length));
/** Starkness: how few features a box has (one per shape, one per containment). */
export const features = (b) => b.length + pairsIn(b).length;
export const STARK = Object.freeze({ I: [0, 1, 2, 3, 4, 5].reduce((a, i) => (features(BOXES[i]) < features(BOXES[a]) ? i : a), 0), II: [6, 7, 8, 9, 10, 11].reduce((a, i) => (features(BOXES[i]) < features(BOXES[a]) ? i : a), 6) });

// ---- the sandpile: drops on a 15 x 15 table, topple at four ----------------------------------------------------------------------
export function sandpile(drops = 2000, N = 15, seed = 9) {
  const r = seeded(seed); const h = new Array(N * N).fill(0); const sizes = []; let lost = 0; let added = 0;
  for (let d = 0; d < drops; d += 1) {
    const i = Math.floor(r() * N * N); h[i] += 1; added += 1; let size = 0; const st = [i];
    while (st.length) {
      const k = st.pop(); if (h[k] < 4) continue; h[k] -= 4; size += 1; const x = k % N; const y = Math.floor(k / N);
      for (const [a, b] of [[x - 1, y], [x + 1, y], [x, y - 1], [x, y + 1]]) { if (a < 0 || a >= N || b < 0 || b >= N) { lost += 1; continue; } const j = b * N + a; h[j] += 1; if (h[j] >= 4) st.push(j); }
      if (h[k] >= 4) st.push(k);
    }
    sizes.push(size);
  }
  return { h, sizes, lost, added };
}
const PILE = sandpile();
export const BINS = Object.freeze([[1, 1], [2, 3], [4, 7], [8, 15], [16, 31], [32, 63], [64, 127], [128, 255], [256, Infinity]].map(([a, b]) => Object.freeze({ a, b, n: PILE.sizes.filter((s) => s >= a && s <= b).length })));
const BIGGEST = Math.max(...PILE.sizes);

// ---- drawing the boxes ------------------------------------------------------------------------------------------------------------
const PANE = (i) => { const col = i % 2; const row = Math.floor((i % 6) / 2); return [(i < 6 ? -4.1 : 2.7) + col * 1.4, 1.5 - row * 1.4, 0]; };
const shapePath = (s, c, k = 0.55) => {
  const X = (x) => c[0] + x * k; const Y = (y) => c[1] + y * k; const z = c[2] + 0.07;
  if (s.kind === 'circle') return Array.from({ length: 25 }, (_, j) => { const a = (j / 24) * Math.PI * 2; return [X(s.x + s.r * Math.cos(a)), Y(s.y + s.r * Math.sin(a)), z]; });
  if (s.kind === 'triangle') return [0, 1, 2, 3].map((j) => { const a = Math.PI / 2 + (j * 2 * Math.PI) / 3; return [X(s.x + s.r * Math.cos(a)), Y(s.y + s.r * Math.sin(a)), z]; });
  return [0, 1, 2, 3, 4].map((j) => { const a = Math.PI / 4 + (j * Math.PI) / 2; return [X(s.x + s.r * Math.cos(a)), Y(s.y + s.r * Math.sin(a)), z]; });
};
const drawings = (center = PANE, k = 0.55, only = null) => BOXES.flatMap((b, i) => (only === null || only === i ? b.map((s) => shapePath(s, center(i), k)) : []));
const panes = (alpha = 1) => BOXES.map((_, i) => ({ id: `pane${i}`, kind: 'slab', material: 'glass', channel: 2, pos: [PANE(i)[0], PANE(i)[1], -0.04], size: [1.25, 1.25, 0.06], g: 60, alpha }));
const CYCLE0 = 9.0; const STEP = 0.95;
const candAt = (local) => Math.max(0, Math.min(RULE, Math.floor((local - CYCLE0) / STEP)));
const panesSet = {
  layout: (local) => {
    const c = CANDIDATES[candAt(local)]; const on = local >= CYCLE0;
    return [
      ...tag([
        ...panes(),
        { id: 'chalk', kind: 'tubes', material: 'chalk', channel: 1, straight: true, paths: drawings(), thick: 0.018, g: 1400 },
        { id: 'wall', kind: 'slab', material: 'stone', channel: 3, pos: [0, 0.1, -0.3], size: [10.6, 4.9, 0.12], g: 400 },
        { id: 'green', kind: 'spheres', material: 'glass', channel: 3, tint: '#5fe08a', points: on ? BOXES.map((b, i) => (c.test(b) === (CLASS[i] === 'I') ? [PANE(i)[0] + 0.5, PANE(i)[1] + 0.5, 0.1] : null)).filter(Boolean) : [[0, -3, -2]], radius: 0.08, g: 60 },
        { id: 'red', kind: 'spheres', material: 'glass', channel: 3, tint: '#e0574a', points: on ? BOXES.map((b, i) => (c.test(b) !== (CLASS[i] === 'I') ? [PANE(i)[0] + 0.5, PANE(i)[1] + 0.5, 0.1] : null)).filter(Boolean).concat([[0, -3, -2]]) : [[0, -3, -2]], radius: 0.08, g: 60 },
        { id: 'overlay', kind: 'slab', material: 'glass', channel: 3, tint: ['#e8c06a', '#6ab4e8', '#c86ae8', '#6ae8a8'][candAt(local) % 4], pos: [0, 0.1, 0.16], size: [9.4, 4.3, 0.02], g: 120, alpha: on ? 0.55 : 0 },
        ...['I', 'II'].map((k, j) => words(`cls${k}`, `class ${k}`, [j ? 3.4 : -3.4, 2.62, 0.1], 0.3, 'gold')),
      ], 0, Infinity),
    ];
  },
  labels: (local, end) => {
    const k = candAt(local);
    return [
      { id: 'vocab', text: 'segment · curve · circle · triangle · square · inside · outside · near · far · three', at: [0, -2.35, 0.4], tone: 'light', alpha: window(local, 4.4, 5.2, 8.6, 9.0) },
      ...BOXES.map((_, i) => ({ id: `lb${i}`, text: LABEL(i), at: [PANE(i)[0] - 0.42, PANE(i)[1] + 0.5, 0.2], tone: 'dim', size: 'xs', alpha: window(local, 1.6, 2.4, 33.0, 33.6) })),
      { id: 'cand', text: `${k + 1} of ${CANDIDATES.length}: "${CANDIDATES[k].name}" sorts ${SCORES[k]} of 12`, at: [0, 0.1, 0.5], tone: SCORES[k] === 12 ? 'gold' : 'light', size: 'md', alpha: window(local, CYCLE0, CYCLE0 + 0.3, 33.0, 33.6) },
      { id: 'hand', text: 'here the overlays are supplied; a solver must make its own', at: [0, -2.35, 0.4], tone: 'ember', alpha: end(29.4) },
    ];
  },
};

// describe: box I-F large, its true descriptions, all useless but one; the cycle
const BIGBOX = [-2.6, 0.3, 0];
const TRUE_OF_F = CANDIDATES.filter((c) => c.test(BOXES[FOCUS]));
const CYCLE = Object.freeze(['describe', 'compare', 'restructure', 'repeat']);
const CYC = (k) => { const a = Math.PI / 2 - (k * Math.PI) / 2; return [2.6 + 1.4 * Math.cos(a), 0.2 + 1.2 * Math.sin(a), 0]; };
const describeSet = {
  layout: (local) => [
    ...tag([
      { id: 'bigpane', kind: 'slab', material: 'glass', channel: 2, pos: [BIGBOX[0], BIGBOX[1], -0.04], size: [3.4, 3.4, 0.06], g: 200 },
      { id: 'bigchalk', kind: 'tubes', material: 'chalk', channel: 1, straight: true, paths: drawings(() => BIGBOX, 1.5, FOCUS), thick: 0.035, g: 600 },
      ...TRUE_OF_F.slice(0, 6).map((c, k) => words(`d${k}`, `${useless(c) ? '✗' : '✓'} ${c.name}`, [2.5, 2.2 - k * 0.5, 0.1], 0.24, useless(c) ? 'stone' : 'gold', { alpha: fadeIn(local, 3.0 + k * 0.9, 3.6 + k * 0.9) })),
      ...plate('rule', `✓ ${CANDIDATES[RULE].name}`, [2.5, -1.25, 0.1], { height: 0.28, alpha: fadeIn(local, 9.6, 10.4) }),
    ], 0),
    ...tag([
      { id: 'bigpane2', kind: 'slab', material: 'glass', channel: 2, pos: [BIGBOX[0], BIGBOX[1], -0.04], size: [3.4, 3.4, 0.06], g: 200 },
      { id: 'bigchalk2', kind: 'tubes', material: 'chalk', channel: 1, straight: true, paths: drawings(() => BIGBOX, 1.5, FOCUS), thick: 0.035, g: 600 },
      ...CYCLE.flatMap((w, k) => plate(`c${k}`, w, CYC(k), { height: 0.26, pad: 0.14, alpha: local > 17.0 + k * 0.6 ? 1 : 0.4 })),
      { id: 'arrows', kind: 'tubes', smooth: SMOOTH_ARROW, material: 'brass', channel: 1, paths: [0, 1, 2, 3].map((k) => { const a = CYC(k); const b = CYC((k + 1) % 4); const m = [(a[0] + b[0]) / 2 + (a[0] + b[0] - 5.2) * 0.35, (a[1] + b[1]) / 2 + (a[1] + b[1] - 0.4) * 0.35, 0.1]; return [[a[0] * 0.85 + b[0] * 0.15, a[1] * 0.85 + b[1] * 0.15, 0.1], m, [a[0] * 0.15 + b[0] * 0.85, a[1] * 0.15 + b[1] * 0.85, 0.1]]; }), thick: 0.03, g: 240 },
    ], 1, Infinity),
  ],
  labels: (local, end) => [
    { id: 'u', text: `${TRUE_OF_F.filter(useless).length} of ${TRUE_OF_F.length} true descriptions of I-F also fit a box on the right`, at: [0, -2.35, 0.4], tone: 'light', alpha: window(local, 6.0, 6.8, 13.4, 14.0) },
    { id: 'mozart', text: 'recognising needs a filter; redrawing needs the whole', at: [0, -2.35, 0.4], tone: 'gold', alpha: window(local, 14.4, 15.2, 21.4, 22.0) },
    { id: 'back', text: 'keep the lower descriptions: a discard may be a mistake', at: [0, -2.35, 0.4], tone: 'ember', alpha: end(22.6) },
  ],
};

// mould: three slots in wax, the net of threads above, Sam the brass bead
const NODES = Object.freeze({ 'closed curve': [-1.6, 2.3], interior: [-3.1, 1.6], exterior: [-0.1, 1.6], circle: [-3.6, 2.8], polygon: [0.4, 2.8], triangle: [1.6, 2.3], square: [2.9, 2.6], three: [1.9, 1.4], four: [3.4, 1.6], pointy: [4.2, 2.3], acute: [4.6, 1.3] });
const nodeAt = (n) => [NODES[n][0], NODES[n][1], -0.2];
const SHOWN_LINKS = NET.filter((l) => NODES[l[1]] && NODES[l[3]]);
const mid = (id) => { const l = NET.find((x) => x[0] === id); const a = nodeAt(l[1]); const b = nodeAt(l[3]); return a.map((v, d) => (v + b[d]) / 2); };
const SLOT_X = [-3.0, 0, 3.0];
const boxAt = (local) => Math.max(0, Math.min(11, Math.floor((local - 8.0) / 1.4)));
const mouldSet = {
  layout: (local) => {
    const k = boxAt(local); const s = SLOTS[k]; const three = local > 6.0;
    const tokens = (list, x) => list.map((kind, j) => [x - 0.4 + j * 0.4, -0.85, 0.35]);
    const pull = (id) => (id === 'l1' || id === 'l2' ? fadeIn(local, 5.0, 6.0) : 0);
    const bead = Math.min(1, Math.max(0, (local - 24.0) / 4.0));
    return [
      ...tag([
        { id: 'mould', kind: 'slab', material: 'wax', channel: 2, pos: [0, -1.1, 0], size: [9.0, 0.9, 1.0], g: 400 },
        ...SLOT_X.map((x, j) => ({ id: `slot${j}`, kind: 'slab', material: 'stone', channel: 2, pos: [x, -0.7, 0.32], size: [2.4, 0.16, 0.3], g: 80, alpha: three || j < 2 ? 1 : 0.15 })),
        ...(three ? ['curve', 'inside', 'outside'] : ['curve', 'small shapes', '']).map((w, j) => (w ? words(`sl${j}`, w, [SLOT_X[j], -1.25, 0.62], 0.26, 'iron') : null)).filter(Boolean),
        { id: 'pins', kind: 'spheres', material: 'brass', channel: 3, points: Object.keys(NODES).map(nodeAt), radius: 0.09, g: 160 },
        { id: 'threads', kind: 'tubes', material: 'thread', channel: 1, straight: true, paths: SHOWN_LINKS.map((l) => [nodeAt(l[1]), nodeAt(l[3])]), thick: 0.012, g: 300 },
        { id: 'taut', kind: 'tubes', material: 'thread', channel: 1, tint: '#ffd36b', straight: true, paths: SHOWN_LINKS.filter((l) => pull(l[0]) > 0.5 || (local > 17 && l[0] === 'l14')).map((l) => [nodeAt(l[1]), nodeAt(l[3])]).concat([[[-5, -3, -2], [-5, -3, -2.1]]]), thick: 0.03, g: 100 },
        { id: 'linklink', kind: 'tubes', smooth: SMOOTH_THREAD, material: 'thread', channel: 1, tint: '#7fe0cf', paths: [[mid('l14'), [2.6, 0.95, -0.1], mid('l15')]], thick: 0.014, g: 60 },
        { id: 'tokC', kind: 'spheres', material: 'glass', channel: 3, tint: '#8fc8ff', points: [[SLOT_X[0], -0.85, 0.35]], radius: 0.14, g: 40 },
        { id: 'tokIn', kind: 'spheres', material: 'glass', channel: 3, tint: '#ffd36b', points: (three ? tokens(s.inside, SLOT_X[1]) : tokens([...s.inside, ...s.outside], SLOT_X[1])).concat([[-6, -3, -2]]), radius: 0.11, g: 40 },
        { id: 'tokOut', kind: 'spheres', material: 'glass', channel: 3, tint: '#e0a070', points: (three ? tokens(s.outside, SLOT_X[2]) : []).concat([[-6, -3, -2]]), radius: 0.11, g: 40 },
        { id: 'sam', kind: 'spheres', material: 'brass', channel: 3, points: [[-4.2 + 8.4 * bead, -0.35 + 0.08 * Math.abs(Math.sin(local * 6)), 0.5]], radius: 0.15, g: 40 },
        ...Object.keys(NODES).map((n) => words(`n-${n}`, n, [NODES[n][0], NODES[n][1] + 0.27, -0.1], 0.23, 'chalk')),
      ], 0, Infinity),
    ];
  },
  labels: (local, end) => {
    const k = boxAt(local); const s = SLOTS[k];
    return [
      { id: 'box', text: `box ${LABEL(k)}: ${s.curve} · inside ${s.inside.join(', ') || 'nothing'} · outside ${s.outside.join(', ') || 'nothing'}`, at: [0, 0.35, 0.5], tone: 'light', alpha: window(local, 8.2, 8.8, 25.0, 25.6) },
      ...FINDINGS.map((f, j) => ({ id: `f${j}`, text: `Sam: ${f.says}: ${f.I} of 6 left, ${f.II} of 6 right`, at: [0, 0.5 - j * 0.46, 0.6], tone: j === 2 ? 'gold' : 'light', size: j === 2 ? 'md' : 'sm', alpha: window(local, 26.0 + j * 1.6, 26.8 + j * 1.6, 37.4, 38.0) })),
      { id: 'll', text: 'a link between links', at: [2.6, 0.85, 0.2], tone: 'thread', size: 'xs', alpha: window(local, 19.0, 19.8, 25.0, 25.6) },
    ];
  },
};

// lamp: rods counted two ways, the beam and the tinted glass, the mirror of meta-descriptions
const ROD_SCALE = 0.48; const ROD0 = [-4.3, -0.3];
const rodPt = ([x, y]) => [ROD0[0] + x * ROD_SCALE, ROD0[1] + y * ROD_SCALE, 0.1];
const beam = (cx, cy, w) => (j) => { const r = seeded(j + 300); const u = r(); const a = r() * 6.283; const rad = w * u * Math.sqrt(r()); return [cx + (3.2 - cx) * (1 - u) * 0.2 + rad * Math.cos(a) * 0.4, cy + (3.2 - cy) * (1 - u) + rad * Math.sin(a) * 0.1, 0.3 + (1 - u) * 0.6]; };
const lampSet = {
  layout: (local) => {
    const chainsOn = local > 7.0;
    return [
      ...tag([
        { id: 'table', kind: 'slab', material: 'stone', channel: 2, pos: [0, -1.75, -0.2], size: [10, 0.3, 1.6], g: 300 },
        { id: 'rods', kind: 'bar', material: 'chalk', channel: 1, a: rodPt(SHOWN[0][0]), b: rodPt(SHOWN[0][1]), thick: 0.05, g: 40 },
        ...SHOWN.slice(1).map((s, k) => ({ id: `rod${k + 1}`, kind: 'bar', material: 'chalk', channel: 1, a: rodPt(s[0]), b: rodPt(s[1]), thick: 0.05, g: 40 })),
        { id: 'joints', kind: 'spheres', material: 'gold', channel: 3, points: chainsOn ? SHOWN.flatMap((s) => s).filter((p, i, all) => all.findIndex((q) => q.join() === p.join()) !== i).map(rodPt) : [[0, -3, -2]], radius: 0.09, g: 40 },
        ...plate('count', chainsOn ? `chains: ${chains(SHOWN)}` : `segments: ${segments(SHOWN)}`, [-2.0, 2.2, 0], { height: 0.36 }),
        { id: 'arm', kind: 'bar', material: 'iron', channel: 3, a: [3.4, 3.2, -0.2], b: [1.6, 2.6, 0.4], thick: 0.05, g: 60 },
        { id: 'beam', kind: 'cloud', material: 'light', body: false, g: 500, points: beam(1.4, -0.6, 0.6) },
        { id: 'tinted', kind: 'lens', material: 'glass', channel: 2, tint: '#c86ae8', pos: [1.4, 0.3, 0.6], radius: 0.55, thick: 0.08, g: 120, alpha: fadeIn(local, 13.0, 14.0) },
        { id: 'discs', kind: 'spheres', material: 'glass', channel: 2, tint: '#c86ae8', points: [[1.0, -1.3, 0.2], [1.8, -1.3, 0.2]], radius: 0.25, g: 60, alpha: fadeIn(local, 14.2, 15.0) },
        words('size', 'only size passes', [1.4, -0.65, 0.5], 0.2, 'gold', { alpha: fadeIn(local, 14.2, 15.0) }),
      ], 0),
      ...tag([
        { id: 'mirror', kind: 'slab', material: 'glass', channel: 2, pos: [0, 1.6, -0.2], size: [9.2, 1.5, 0.1], g: 240 },
        ...META.map((d, i) => words(`m${i}`, `${repeats(d)}`, [-4.0 + (i % 6) * 0.55 + (i < 6 ? 0 : 5.0), 1.6, 0.05], 0.44, i < 6 ? 'gold' : 'iron')),
        ...[0, 1].flatMap((c) => plate(`stark${c}`, `starkest ${LABEL(STARK[c ? 'II' : 'I'])}: ${features(BOXES[STARK[c ? 'II' : 'I']])} features`, [c ? 2.4 : -2.4, -0.4, 0], { height: 0.24 })),
        { id: 'starkchalk', kind: 'tubes', material: 'chalk', channel: 1, straight: true, paths: [...drawings(() => [-2.4, -1.25, 0], 0.45, STARK.I), ...drawings(() => [2.4, -1.25, 0], 0.45, STARK.II)], thick: 0.02, g: 300 },
      ], 1, Infinity),
    ];
  },
  labels: (local, end) => [
    { id: 'n24', text: '24 random rod figures: chains found by shared ends, every count right', at: [-2.0, -2.35, 0.4], tone: 'light', alpha: window(local, 8.0, 8.8, 12.4, 13.0) },
    { id: 'focus', text: 'focusing: one part, the rest ignored', at: [1.6, 2.9, 0.3], tone: 'gold', alpha: window(local, 10.4, 11.2, 13.0, 13.6) },
    { id: 'filter', text: 'filtering: one quality of the whole', at: [1.6, 2.9, 0.3], tone: 'gold', alpha: window(local, 14.0, 14.8, 18.6, 19.2) },
    { id: 'meta', text: 'Sam on the descriptions: three of something left, four right', at: [0, 2.75, 0.3], tone: 'gold', alpha: window(local, 21.0, 21.8, 27.2, 27.8) },
    { id: 'hand2', text: 'where to point the lamp is a heuristic no lamp contains', at: [0, -2.4, 0.4], tone: 'ember', alpha: end(28.6) },
  ],
};

// sandpile: the pile, the histogram of slide sizes
const PILE_PT = (j) => { const r = seeded(j + 400); const u = Math.sqrt(r()); const a = r() * 6.283; const R = 1.9 * u; return [-2.4 + R * Math.cos(a), -1.75 + (1.9 - R) * 0.85 * (0.95 + 0.05 * r()), R * Math.sin(a) * 0.7]; };
const HX = (k) => 0.9 + k * 0.48; const HY = (n) => -1.6 + Math.log10(1 + n) * 1.1;
const sandSet = {
  layout: (local) => [
    ...tag([
      { id: 'pile', kind: 'cloud', material: 'sand', body: false, g: 2200, points: PILE_PT },
      { id: 'drip', kind: 'cloud', material: 'sand', body: false, g: 200, points: (j) => { const r = seeded(j + 500); return [-2.4 + (r() - 0.5) * 0.05, 0.4 + r() * 2.0, 0]; } },
      { id: 'funnel', kind: 'bowl', material: 'brass', channel: 3, pos: [-2.4, 2.7, 0], radius: 0.45, depth: 0.35, g: 100 },
      { id: 'stoneTable', kind: 'slab', material: 'stone', channel: 2, pos: [0, -1.9, 0], size: [10, 0.25, 2.2], g: 300 },
      ...BINS.map((b, k) => ({ id: `bar${k}`, kind: 'bar', material: 'gold', channel: 1, a: [HX(k), -1.62, 0.2], b: [HX(k), Math.max(-1.55, HY(b.n)), 0.2], thick: 0.11, g: 50 })),
      ...BINS.map((b, k) => words(`bn${k}`, String(b.n), [HX(k), Math.max(-1.55, HY(b.n)) + 0.25, 0.3], 0.24, 'gold')),
      ...plate('hist', 'slide sizes, 2,000 drops (our model)', [2.8, 2.5, 0], { height: 0.24 }),
    ], 0, Infinity),
  ],
  labels: (local, end) => [
    { id: 'bins', text: 'size 1 · 2-3 · 4-7 · ... · 256 and up', at: [2.8, 1.85, 0.4], tone: 'light', size: 'xs', alpha: window(local, 4.0, 4.8, 30.0, 30.6) },
    { id: 's1', text: 'small slide: a slot moved', at: [-2.4, 1.2, 0.5], tone: 'light', alpha: window(local, 8.0, 8.8, 11.6, 12.2) },
    { id: 's2', text: 'medium: pointy slips to acute', at: [-2.4, 1.2, 0.5], tone: 'light', alpha: window(local, 12.4, 13.2, 16.0, 16.6) },
    { id: 's3', text: `large (up to ${BIGGEST} topples): two problems seen as one`, at: [-2.4, 1.5, 0.5], tone: 'gold', alpha: window(local, 16.8, 17.6, 21.8, 22.4) },
    { id: 's4', text: 'a solver chooses where to look; a pile is right about scale, wrong about cause', at: [0, -2.4, 0.4], tone: 'ember', alpha: end(26.4) },
  ],
};

// ---- screenplay -------------------------------------------------------------------------------------------------------------------
const V = (at, z, y = 0.5, x = 0, ly = 0.3, sp = 10.0) => VIEW(at, [x, y, z], [x * 0.3, ly, 0], sp);
// what a phone shows at each caption: [arrives at, look, span] (js/core/cinema/phone.js; ep07-stand.js phonedPlay)
const PHONE = Object.freeze({
  panes: [[0, [0, -0.12, 0], 9.75]],
  describe: [[0, [0.4, 0.3, 0], 9.8], [18.4, [0.25, 0.25, 0], 9.6]],
  mould: [[0, [0.3, 0.6, 0], 9.6]],
  lamp: [[0, [-0.4, 0.6, 0], 8.6], [20.6, [0, 0.3, 0], 9.6]],
  sandpile: [[0, [0.6, 0.4, 0], 10.2]],
});
export const PLAY = Object.freeze(phonedPlay({
  id: 'ep09d9',
  title: 'Twelve boxes',
  scenes: [
    {
      id: 'panes', dur: 34, title: 'Six boxes against six',
      beats: [
        { at: 0.4, say: 'Twelve boxes: what do the six on the left share?' },
        { at: 4.4, say: 'First, detectors name what they see: segment, curve, circle, triangle.' },
        { at: 9.2, say: 'Then descriptions are tried on every box at once.' },
        { at: 14.0, say: 'Most are true of some boxes, and sort them wrongly.' },
        { at: 19.0, say: 'Inside, near, three, big: each a filter on the box.' },
        { at: 24.2, say: 'Only one sorts all twelve: a triangle inside a circle.' },
        { at: 29.4, say: 'Here the descriptions were handed over. A solver must invent them.' },
      ],
      camera: [V(0, 10.8, 0.6, 0, 0.3, 10.8), V(16, 10.6, 0.5, 0, 0.3, 10.8), V(34, 10.8, 0.5, 0, 0.3, 10.8)],
      shots: [{ at: 0.4, dur: 3.2, lift: 0.6, stagger: 0.5 }],
    },
    {
      id: 'describe', dur: 30, title: 'True, and useless',
      beats: [
        { at: 0.4, say: 'Box I-F can be described truly in many ways.' },
        { at: 5.4, say: 'Each is true, and in this problem each is useless.' },
        { at: 10.0, say: 'The one that decides throws almost everything away.' },
        { at: 14.6, say: 'Like knowing Mozart at once, yet unable to write a bar of his.' },
        { at: 18.4, say: 'So the solver cycles: describe, compare, restructure, again.' },
        { at: 23.0, say: 'It must keep the lower descriptions, in case a discard was wrong.' },
      ],
      camera: [V(0, 10.6, 0.5, 0, 0.3), V(15, 10.4, 0.5, 0, 0.3), V(30, 10.6, 0.5, 0, 0.3)],
      shots: [{ at: 0.4, dur: 2.8, lift: 0.5, stagger: 0.4 }, { at: 16.6, dur: 2.2, lift: 0.4, stagger: 0.3 }],
    },
    {
      id: 'mould', dur: 38, title: 'Templates, Sam and the net',
      beats: [
        { at: 0.4, say: 'A template gives every box the same slots, so they can be compared.' },
        { at: 5.0, say: 'In the net, "closed curve" pulls on "interior" and "exterior".' },
        { at: 9.4, say: 'So one slot splits in two: shapes inside, shapes outside.' },
        { at: 14.6, say: 'Every box is poured into the same three slots.' },
        { at: 19.2, say: 'The net links concepts, and links links: one distinction like another.' },
        { at: 24.2, say: 'Sam, the sameness detector, rolls along looking for repeats.' },
        { at: 29.6, say: 'Triangle inside, and a circle around it: on every left box.' },
        { at: 34.0, say: 'A wax mould is too rigid; a template is only tentative.' },
      ],
      camera: [V(0, 10.6, 0.6, 0, 0.4), V(18, 10.4, 0.7, 0, 0.5), V(38, 10.6, 0.6, 0, 0.4)],
      shots: [{ at: 0.4, dur: 3.2, lift: 0.6, stagger: 0.5 }, { at: 9.0, dur: 1.2, lift: 0.2, stagger: 0.2 }],
    },
    {
      id: 'lamp', dur: 34, title: 'Slipping, focusing, filtering',
      beats: [
        { at: 0.4, say: 'Count line segments: it solved the last problem, so try it again.' },
        { at: 5.0, say: 'Seven segments. But joined end to end, they are three chains.' },
        { at: 9.8, say: 'Focusing keeps one part of the drawing and ignores the rest.' },
        { at: 13.6, say: 'Filtering keeps one quality of the whole, here only size.' },
        { at: 18.8, say: 'Too much variety for a template? Describe the descriptions.' },
        { at: 23.4, say: 'Every left box repeats something three times; every right box, four.' },
        { at: 28.4, say: 'A cheap start: compare the starkest box of each side.' },
      ],
      camera: [V(0, 10.6, 0.6, 0, 0.4), V(17, 10.4, 0.6, 0, 0.4), V(34, 10.6, 0.6, 0, 0.4)],
      shots: [{ at: 0.4, dur: 3.0, lift: 0.6, stagger: 0.5 }, { at: 18.6, dur: 2.4, lift: 0.5, stagger: 0.4 }],
    },
    {
      id: 'sandpile', dur: 34, title: 'Revolutions of every size',
      beats: [
        { at: 0.4, say: 'Solving is science in miniature: templates made, unmade, remade.' },
        { at: 5.2, say: 'Each change shifts what is taken as given: a small paradigm shift.' },
        { at: 10.4, say: 'Not rare revolutions in long calm, but shifts at every scale.' },
        { at: 15.4, say: 'Seeing two problems as one is a larger slide.' },
        { at: 20.4, say: 'The solver leans on all of experience: combs, strings, rubber bands.' },
        { at: 25.4, say: 'Would minds from another star agree on the answers? The author hopes so.' },
        { at: 30.2, say: 'Back to the picture, and the eye that describes it.' },
      ],
      camera: [V(0, 10.4, 0.6, 0, 0.3), V(17, 10.0, 0.8, 0.3, 0.2), V(34, 10.4, 0.6, 0, 0.3)],
      shots: [{ at: 0.4, dur: 3.2, lift: 0.6, stagger: 0.5 }],
    },
  ],
}, PHONE));

// ---- cast and proofs ------------------------------------------------------------------------------------------------------------
export const CAST = Object.freeze([
  part('trying descriptions on all twelve boxes', 'pane', 'glass', 'panes', 'each description sorts the boxes; only one sorts all twelve', 'an overlay slid over every pane, each lighting green or red',
    'levels.bongard-score', 'the overlays are supplied here; a solver must invent its own'),
  part('the template', 'mould', 'wax', 'mould', 'every box fitted into the same slots, then the slots rebuilt', 'a wax mould whose slots receive each box\'s tokens',
    'levels.bongard-template', 'a mould is rigid; a template is tentative and is rebuilt at once'),
  part('the concept net', 'web', 'thread', 'mould', 'concepts linked by opposite and similar, links linked to links', 'threads between pins, pulled taut where attention goes',
    'levels.bongard-net', 'a web of threads can only fake a link that ends on a link'),
  part('focusing', 'spotlight', 'light', 'lamp', 'one part of the drawing described, the rest ignored', 'a beam that lights one part and darkens the rest',
    'levels.bongard-chains', 'a lamp cannot decide where to point; that takes heuristics'),
  part('filtering', 'filter', 'glass', 'lamp', 'one quality of the whole kept, the others discarded', 'a tinted glass that passes only one quality',
    'levels.bongard-meta', 'optics varies smoothly; these choices are jumps'),
  part('shifts at every scale', 'landslide', 'sand', 'sandpile', 'restructurings small and large, all the time', 'slides of every size on a growing pile',
    'levels.bongard-slides', 'slides fall by gravity and chance; restructurings are reasoned'),
]);

export const PROOFS = Object.freeze({
  'levels.bongard-score': P('each of 21 candidate descriptions, run on all twelve boxes, sorts some correctly; only "a triangle inside a circle" sorts all twelve, and no candidate sorts all twelve the wrong way round', () => {
    let cases = 0;
    for (let k = 0; k < CANDIDATES.length; k += 1) { cases += 1; const s = SCORES[k]; if ((s === 12) !== (k === RULE) || s === 0) return fail(cases, `${CANDIDATES[k].name}: ${s}`); }
    return { ok: true, cases };
  }),
  'levels.bongard-template': P('poured into the three slots of the second template, all twelve boxes are read; Sam finds "inside holds a triangle" and "the curve is a circle" on every left box, both together on no right box, and every box\'s slots account for all its shapes', () => {
    let cases = 0;
    for (let i = 0; i < 12; i += 1) { cases += 1; const s = SLOTS[i]; if (1 + s.inside.length + s.outside.length !== BOXES[i].length) return fail(cases, LABEL(i)); }
    const [a, b, both] = FINDINGS;
    if (a.I !== 6 || b.I !== 6 || both.I !== 6 || both.II !== 0) return fail(cases, JSON.stringify(FINDINGS));
    for (let i = 0; i < 12; i += 1) { cases += 1; const s = SLOTS[i]; const mark = s.curve === 'circle' && s.inside.includes('triangle'); if (mark !== (CLASS[i] === 'I')) return fail(cases, LABEL(i)); }
    return { ok: true, cases };
  }),
  'levels.bongard-net': P('every link of the net ends on a concept or on another link, at least two links join links, "closed curve" is one step from both "interior" and "exterior", and "pointy" one step from "acute"; plus the twelve boxes\' containments checked against their drawn geometry', () => {
    let cases = 0; const ids = new Set(NET.map((l) => l[0])); const concepts = new Set(NET.flatMap((l) => [l[1], l[3]]).filter((x) => !ids.has(x)));
    for (const l of NET) { cases += 1; for (const end of [l[1], l[3]]) if (!ids.has(end) && !concepts.has(end)) return fail(cases, l[0]); }
    if (NET.filter((l) => ids.has(l[1]) && ids.has(l[3])).length < 2) return fail(cases, 'links of links');
    const near = (a, b) => NET.some((l) => (l[1] === a && l[3] === b) || (l[1] === b && l[3] === a));
    if (!near('closed curve', 'interior') || !near('closed curve', 'exterior') || !near('pointy', 'acute')) return fail(cases, 'distances');
    for (const b of BOXES) { cases += 1; for (const [a, o] of pairsIn(b)) if (Math.hypot(a.x - o.x, a.y - o.y) + a.r > inradius(o) + 1e-9) return fail(cases, 'geometry'); }
    return { ok: true, cases };
  }),
  'levels.bongard-chains': P('for 24 random rod figures, counting segments gives the number of rods and merging shared ends gives the number of chains it was built from; the shown figure has 7 segments in 3 chains', () => {
    let cases = 0;
    for (const { lengths, fig } of FIGURES) { cases += 1; if (segments(fig) !== lengths.reduce((a, b) => a + b, 0) || chains(fig) !== lengths.length) return fail(cases, lengths.join()); }
    return segments(SHOWN) === 7 && chains(SHOWN) === 3 ? { ok: true, cases } : fail(cases, 'shown figure');
  }),
  'levels.bongard-meta': P('Sam\'s largest repetition is three in each of the six left descriptions and four in each of the six right ones, so the class mark lives above the shapes; and the starkest box of each side has the fewest features', () => {
    let cases = 0;
    for (let i = 0; i < 12; i += 1) { cases += 1; if (repeats(META[i]) !== (i < 6 ? 3 : 4)) return fail(cases, `box ${i}`); }
    for (const [side, from] of [['I', 0], ['II', 6]]) for (let i = from; i < from + 6; i += 1) { cases += 1; if (features(BOXES[i]) < features(BOXES[STARK[side]])) return fail(cases, `stark ${side}`); }
    return { ok: true, cases };
  }),
  'levels.bongard-slides': P('in 2,000 drops on the sandpile every grain is kept or falls off an edge (four per topple at the rim counted), and slides come in sizes from a single topple to more than a hundred', () => {
    let cases = 0; const P2 = sandpile();
    cases = P2.sizes.length; const onTable = P2.h.reduce((a, b) => a + b, 0);
    if (onTable + P2.lost !== P2.added) return fail(cases, `${onTable} + ${P2.lost} != ${P2.added}`);
    return BINS[0].n > 0 && BIGGEST > 100 ? { ok: true, cases } : fail(cases, `largest ${BIGGEST}`);
  }),
});

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'Bongard problem; Abelian sandpile model, Wikipedia, CC BY-SA 4.0',
  href: 'https://en.wikipedia.org/wiki/Bongard_problem',
  note: 'A deep dive of episode 9. Captions are original; the twelve boxes are a problem of our own (Bongard\'s drawings are not reproduced); the scoring, slots, net, rods, meta-descriptions and sandpile are computed by our own code.',
});

// What holds it all up (ep09-stand-e.js): rods behind the panes and plates, legs under the mould, a pin under each rod figure,
// the lamp's arm on a post with the tinted glass hung from it, the funnel on a post, a foot under each bar of the histogram, all
// on the channel of what they hold. The concept net, Sam in his hops, the drawn cycle and drawings hang on purpose. The mould's
// slots are cut into it (one object: mould-tray), and each rod figure's rods are one object (lamp-figK), so their joints are joints.
const describeStood = stood(describeSet, (ps) => holdUp(ps, {
  bigpane: (p) => under('describe-pane', p, { back: true }),
  bigpane2: (p) => under('describe-pane2', p, { back: true }),
  'rule-plate': (p) => under('describe-rule', p, { back: true }),
  ...Object.fromEntries(CYCLE.map((_, k) => [`c${k}-plate`, (p) => under(`describe-cycle${k}`, p, { back: true })])),
  arrows: () => 'the arrows of a drawn cycle of steps',
}));
const NETWORK = 'the concept net: a diagram of links between ideas';
const mouldStood = stood(mouldSet, (ps) => holdUp(ps.map((p) => (p && p.id === 'mould' ? { ...p, id: 'mould-tray-body' } : p && /^slot\d$/.test(p.id) ? { ...p, id: `mould-tray-${p.id}` } : p)), {
  'mould-tray-body': (p) => under('mould-tray', p, { spread: 0.42 }),
  pins: () => NETWORK, threads: () => NETWORK, taut: () => NETWORK, linklink: () => NETWORK,
  sam: () => 'Sam, the brass bead, hopping along the mould',
}));
const LAMP_TABLE = -1.75 + 0.15 + 0.004;
/** A thin iron rail lying on a table top from x0 to x1 at depth z, for feet to stand on (a long rail meets the table for sure). */
const rail = (id, x0, x1, y, z, p) => ({ id, kind: 'bar', material: 'iron', tint: '#4a4440', channel: p.channel, grains: false, a: [x0, y + 0.022, z], b: [x1, y + 0.022, z], thick: 0.022, ...(p.from !== undefined ? { from: p.from, to: p.to } : {}) });
const figureOf = (() => { const ends = SHOWN.map((s) => s.map((q) => q.join())); const fig = SHOWN.map((_, i) => i);
  const root = (i) => (fig[i] === i ? i : root(fig[i]));
  ends.forEach((e, i) => ends.forEach((f, j) => { if (j < i && e.some((q) => f.includes(q))) fig[root(i)] = root(j); }));
  const roots = [...new Set(SHOWN.map((_, i) => root(i)))]; return SHOWN.map((_, i) => roots.indexOf(root(i))); })();
const ROD_IDS = SHOWN.map((_, k) => (k ? `rod${k}` : 'rods'));
const lampStood = stood(lampSet, (ps) => {
  const named = ps.map((p) => { const k = p ? ROD_IDS.indexOf(p.id) : -1; return k < 0 ? p : { ...p, id: `lamp-fig${figureOf[k]}-rod${k}` }; });
  const feet = [...new Set(figureOf)].map((f) => { const k = figureOf.indexOf(f); const p = named.find((q) => q && q.id === `lamp-fig${f}-rod${k}`); if (!p) return [];
    const low = SHOWN.filter((_, i) => figureOf[i] === f).flat().reduce((a, q) => (q[1] < a[1] ? q : a)); const at = rodPt(low);
    return [rod(`lamp-fig${f}-foot`, [at[0], at[1] - 0.05, at[2]], p, { floorY: LAMP_TABLE + 0.044 })]; }).flat();
  const r0 = named.find((q) => q && /^lamp-fig/.test(q.id)); if (r0) feet.push(rail('lamp-figures-rail', -4.7, 1.2, LAMP_TABLE - 0.004, 0.1, r0));
  const arm = named.find((p) => p && p.id === 'arm');
  return [...holdUp(named, {
    'count-plate': (p) => under('lamp-count', p, { back: true, floorY: LAMP_TABLE }),
    arm: (p) => [rod('lamp-arm-post', [p.a[0], p.a[1] + 0.04, p.a[2]], p, { floorY: LAMP_TABLE + 0.044, thick: 0.03 }), rail('lamp-arm-rail', p.a[0] - 0.5, p.a[0] + 0.5, LAMP_TABLE - 0.004, p.a[2], p)],
    tinted: (p) => [{ id: 'lamp-glass-hanger', kind: 'bar', material: 'iron', tint: '#4a4440', channel: p.channel, grains: false, a: arm ? arm.b : [1.6, 2.6, 0.4], b: [p.pos[0], p.pos[1] + 0.55, p.pos[2]], thick: 0.015, from: p.from, to: p.to, alpha: p.alpha }],
    mirror: (p) => under('lamp-mirror', p, { back: true, spread: 0.4 }),
    'stark0-plate': (p) => under('lamp-stark0', p, { back: true }),
    'stark1-plate': (p) => under('lamp-stark1', p, { back: true }),
    starkchalk: () => 'chalk drawings of the two starkest boxes, drawn in the air',
  }), ...feet];
});
const SAND_TABLE = -1.9 + 0.125 + 0.004;
const sandStood = stood(sandSet, (ps) => holdUp(ps, {
  funnel: (p) => { const b = bounds(p); return [rod('sandpile-funnel-post', [b.c[0], b.hi[1] - 0.03, b.lo[2] - 0.026], p, { floorY: SAND_TABLE })]; },
  ...Object.fromEntries(BINS.map((_, k) => [`bar${k}`, (p) => [rod(`sandpile-bar${k}-foot`, [p.a[0], p.a[1], p.a[2]], p, { floorY: SAND_TABLE + 0.044, thick: 0.04 }),
    ...(k ? [] : [rail('sandpile-bars-rail', HX(0) - 0.3, HX(BINS.length - 1) + 0.3, SAND_TABLE - 0.004, p.a[2], p)])]])),
  'hist-plate': (p) => under('sandpile-hist', p, { back: true, spread: 0.3, floorY: SAND_TABLE }),
}));

export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: { panes: panesSet, describe: describeStood, mould: mouldStood, lamp: lampStood, sandpile: sandStood }, credit: CREDIT, index: INDEX, glyph, n });

/**
 * Episode 5, deep dive 3: "Copies inside copies" (plan s2.dv10; docs/rebuild/geb-study/02-DIVE-BRIEF.md). It branches from
 * the scene "diagramG" and follows chapter V into graphs made of copies of themselves and into physics: a skeleton of ice
 * tiles on a glass pane is nested into itself until snow frost converges on a model of INT; the same nesting with a richer
 * skeleton grows Gplot, whose bands at alpha = p/q are computed from Harper's equation; an electron's path sprouts photon
 * loops inside loops; the toy grammar of those loops is network B, and the digits of the electron's anomaly settle order by
 * order; two leaves of different size share one vein skeleton and a look-alike does not. Every curve, band, count and digit
 * is computed (js/core/geb/recursion-cinema.js); our model of INT is labelled as a model.
 */
import { build } from '../../core/cinema/timeline.js';
import { solidity } from '../../core/cinema/bodies.js';
import { rtn } from '../../core/geb/index.js';
import { makeFilm } from '../film.js';
import { phoned } from './ep05-play.js'; // a phone frame per caption on every camera key
import { makeForms, on, fade, cam, grain, indexOf, part, P, every } from './ep05-kit.js';
import { GRAMMAR } from './ep05-rigor.js';
import { cf, intModel, intStage, skeleton, bands, fractions, harperTrace, catalan, arcDiagrams, anomaly, QED_A, treeCode, rng, randomTree } from '../../core/geb/recursion-cinema.js';

// ---- the pane and its graphs -----------------------------------------------------------------------------------------
const X = (x) => -2 + 4 * x; const Y = (y) => -1.7 + 4 * y;
const PANE = Object.freeze({ id: 'pane', kind: 'slab', material: 'glass', tint: '#7fa6b4', channel: 1, pos: [0, 0.3, -0.12], size: [4.6, 4.6, 0.08] });
const TILES = Object.freeze(skeleton(3).map((b) => Object.freeze({ id: `tile${b.k}${b.m}`, kind: 'slab', material: 'ice', channel: 2, pos: [X((b.x[0] + b.x[1]) / 2), Y((b.y[0] + b.y[1]) / 2), -0.02], size: [4 * (b.x[1] - b.x[0]), 4 * (b.y[1] - b.y[0]), 0.05] })));
const [I37p, I37q] = intModel(3, 7);
const INT_TEXT = Object.freeze({ id: 'int37', kind: 'text', text: `INT(3/7) = ${I37p}/${I37q}   INT(${I37p}/${I37q}) = 3/7`, pos: [0, 2.95, 0.05], height: 0.26, font: 'mono', material: 'chalk', channel: 3 });
/** Frost along the level-th nesting: x is spread evenly, every grain a point of the graph at that level. */
const frost = (level, count) => Array.from({ length: count }, (_, j) => { const x = (j + 0.5 + 0.4 * (grain(j, 61) - 0.5)) / count; return [X(x), Y(intStage(x, level)), 0.03 + 0.02 * grain(j, 64)]; });

// Gplot: energy across, alpha up; every reduced p/q with q up to 24.
const E2X = (E) => E * 0.55;
const GPLOT = Object.freeze(fractions(24).flatMap(([p, q]) => bands(p, q, 2400).map(([lo, hi]) => ({ p, q, lo, hi }))));
const THIRD = Object.freeze(bands(1, 3).map(([lo, hi], i) => Object.freeze({ id: `third${i}`, kind: 'bar', material: 'gold', channel: 3, a: [E2X(lo), Y(1 / 3), 0.04], b: [E2X(hi), Y(1 / 3), 0.04], thick: 0.035 })));
function gplotPoints(count) {
  const total = GPLOT.reduce((a, b) => a + Math.max(0.012, b.hi - b.lo), 0); const out = [];
  for (let j = 0; j < count; j += 1) {
    let u = ((j + grain(j, 62)) / count) * total; let k = 0;
    while (k < GPLOT.length - 1 && u > Math.max(0.012, GPLOT[k].hi - GPLOT[k].lo)) { u -= Math.max(0.012, GPLOT[k].hi - GPLOT[k].lo); k += 1; }
    const b = GPLOT[k]; out.push([E2X(b.lo + Math.min(u, b.hi - b.lo)), Y(b.p / b.q) + (grain(j, 63) - 0.5) * 0.012, 0.03]);
  }
  return out;
}

// ---- the electron's path and its loops ----------------------------------------------------------------------------------
const LY = 0.0; const A = [-3.6, LY, 0]; const B = [3.6, LY, 0];
const arc = (x0, x1, h, wig = 0.05, steps = 40) => Array.from({ length: steps + 1 }, (_, i) => { const u = i / steps; const x = x0 + (x1 - x0) * u; return [x, LY + h * Math.sin(Math.PI * u) + wig * Math.sin(u * Math.PI * 2 * Math.max(3, Math.round((x1 - x0) * 5))), 0]; });
const PHOTONS = [arc(-2.8, 2.8, 1.9), arc(-2.0, -0.2, 0.8), arc(-1.55, -0.65, 0.38, 0.03)];
const PAIR = Object.freeze({ c: [1.4, LY + 1.0, 0], r: 0.26 });
const PAIR_PHOTON = [arc(0.6, 1.4 - PAIR.r, 1.0, 0.04).slice(0, 21), arc(1.4 + PAIR.r, 2.2, 1.0, 0.04).slice(20)];
const HEAD = Object.freeze({ id: 'head', kind: 'spheres', material: 'ice', channel: 1, radius: 0.24, points: [B], float: 'a diagram: the end of the electron\'s drawn path' });
const LENS = Object.freeze({ id: 'lens', kind: 'lens', material: 'glass', channel: 2, pos: [-1.1, LY + 0.5, 0.6], radius: 0.95, thick: 0.18 });
/** The lens rides on a thin iron rod down to the floor, and slides with it. */
const lensPost = (x, solid) => ({ id: 'lens-post', kind: 'bar', material: 'iron', channel: 2, tint: '#4a4440', solid, a: [x, LY + 0.5 - 0.95 + 0.02, 0.6], b: [x, -1.9, 0.6], thick: 0.022 });
const lensX = (local) => -1.1 + 2.5 * Math.max(0, Math.min(1, (local - 14) / 6));

// The toy grammar's diagrams, orders 0..3, in rows; each an electron line with arcs that do not cross.
const ROWS = Object.freeze([0, 1, 2, 3].map((n) => arcDiagrams(n)));
const DW = 1.0;
const diagramPaths = (d, n, cx, cy) => {
  const x0 = cx - DW / 2; const pt = (k) => x0 + ((k + 1) / (2 * n + 1)) * DW;
  return { line: [[x0, cy, 0], [x0 + DW, cy, 0]], arcs: d.map(([a, b]) => Array.from({ length: 13 }, (_, i) => { const u = i / 12; return [pt(a) + (pt(b) - pt(a)) * u, cy + (0.12 + 0.11 * (b - a)) * Math.sin(Math.PI * u), 0]; })) };
};
const ROW_Y = [2.5, 1.45, 0.4, -0.65];
const LAYOUT = Object.freeze(ROWS.flatMap((ds, n) => ds.map((d, i) => diagramPaths(d, n, -3.9 + i * 1.18, ROW_Y[n]))));
const TABLET = Object.freeze({ id: 'tablet', kind: 'slab', material: 'stone', channel: 1, pos: [3.0, 2.3, -0.1], size: [2.8, 0.9, 0.18] });
/** The tablet stands on two thin iron rods behind it, down to the floor. */
const tabletRods = (solid) => [-1, 1].map((k) => ({ id: `tablet-rod${k < 0 ? 'L' : 'R'}`, kind: 'bar', material: 'iron', channel: 1, tint: '#4a4440', solid, a: [TABLET.pos[0] + k * TABLET.size[0] * 0.32, TABLET.pos[1] - 0.15, TABLET.pos[2] - TABLET.size[2] / 2 - 0.028], b: [TABLET.pos[0] + k * TABLET.size[0] * 0.32, -1.9, TABLET.pos[2] - TABLET.size[2] / 2 - 0.028], thick: 0.022 }));
const RULE = Object.freeze({ id: 'rule', kind: 'text', text: 'D = ( D ) D | nothing', pos: [3.0, 2.3, 0.05], height: 0.24, font: 'mono', material: 'chalk', channel: 3 });
const BAD = [[[-1.6, -1.75, 0], [-0.6, -1.75, 0]], arc(-1.3, -0.6, 0.3).map(([x, y]) => [x, y - 1.75, 0])];

// ---- leaves: vein trees ---------------------------------------------------------------------------------------------
/** A frond as a tree: a midrib of nodes, each holding the next and one side vein with the given number of tips. */
const frond = (sides) => { let t = { kids: [] }; for (let i = sides.length - 1; i >= 0; i -= 1) { const c = sides[i]; t = { kids: [t, c === 1 ? { kids: [] } : { kids: Array.from({ length: c }, () => ({ kids: [] })) }] }; } return t; };
const SIDES = Object.freeze([2, 1, 3, 1, 2]); const SIDES_D = Object.freeze([1, 3, 2, 2, 1]);
/** Vein paths and tip points of a frond drawn from base at angle ang, scale s; mirror flips the side the first vein takes. */
function veins(sides, base, ang, s, mirror = 1) {
  const paths = []; const tipsAt = []; const dir = [Math.cos(ang), Math.sin(ang)]; const nrm = [-dir[1], dir[0]];
  const P2 = (u, v) => [base[0] + s * (u * dir[0] + v * nrm[0]), base[1] + s * (u * dir[1] + v * nrm[1]), base[2]];
  paths.push(Array.from({ length: 9 }, (_, i) => P2((i / 8) * 3.0, 0.05 * Math.sin(i))));
  sides.forEach((c, k) => {
    const u0 = 0.35 + k * 0.5; const side = mirror * (k % 2 ? -1 : 1); const reach = 0.95 - 0.1 * k;
    const end = [u0 + 0.55 * reach, side * reach]; paths.push([P2(u0, 0), P2(u0 + 0.2, side * reach * 0.5), P2(end[0], end[1])]);
    if (c === 1) tipsAt.push(P2(end[0], end[1]));
    else for (let j = 0; j < c; j += 1) { const a = (j / (c - 1) - 0.5) * 0.9; const q = [end[0] + 0.32 * Math.cos(0.6 + a), end[1] + side * 0.32 * Math.sin(0.9 + a)]; paths.push([P2(end[0], end[1]), P2(q[0], q[1])]); tipsAt.push(P2(q[0], q[1])); }
  });
  tipsAt.push(P2(3.0, 0));
  const outline = Array.from({ length: 41 }, (_, i) => { const t = (i / 40) * Math.PI * 2; const u = 1.55 - 1.6 * Math.cos(t); const w = 0.95 * Math.sin(t) * (1 - 0.3 * Math.cos(t)); return P2(u, mirror * w); });
  return { paths, tipsAt, outline };
}
const tips = (t) => (t.kids.length ? t.kids.reduce((a, k) => a + tips(k), 0) : 1);
const size = (t) => 1 + t.kids.reduce((a, k) => a + size(k), 0);
const shuffled = (t, r) => { const kids = t.kids.map((k) => shuffled(k, r)); for (let i = kids.length - 1; i > 0; i -= 1) { const j = Math.floor(r() * (i + 1)); [kids[i], kids[j]] = [kids[j], kids[i]]; } return { kids }; };
/** Brute-force isomorphism of unordered rooted trees (tries every pairing of children), to check the canonical code. */
function iso(a, b) {
  if (a.kids.length !== b.kids.length) return false;
  const used = new Array(b.kids.length).fill(false);
  const match = (i) => { if (i === a.kids.length) return true; for (let j = 0; j < b.kids.length; j += 1) if (!used[j] && iso(a.kids[i], b.kids[j])) { used[j] = true; if (match(i + 1)) return true; used[j] = false; } return false; };
  return match(0);
}
const LEAF_T = frond(SIDES); const LEAF_C = shuffled(LEAF_T, rng(3)); const LOOKALIKE = frond(SIDES_D);
const VA = veins(SIDES, [-4.1, -1.3, 0], Math.PI / 2 - 0.12, 1.0); const VB = veins(SIDES, [-0.7, -0.9, 0], Math.PI / 2 + 0.55, 0.62, -1); const VD = veins(SIDES_D, [2.9, -1.3, 0], Math.PI / 2 + 0.12, 1.0);
const LEAF_A = Object.freeze({ id: 'leafA', float: 'a frond held up before the board to show its branching: a figure, not a thing at rest', kind: 'tubes', material: 'leaf', tint: '#9fdc7c', channel: 2, paths: [...VA.paths, VA.outline], thick: 0.03 });
const LEAF_B = Object.freeze({ id: 'leafB', float: 'a frond held up before the board to show its branching: a figure, not a thing at rest', kind: 'tubes', material: 'leaf', tint: '#9fdc7c', channel: 2, paths: [...VB.paths, VB.outline], thick: 0.022 });
const LEAF_D = Object.freeze({ id: 'leafD', float: 'a frond held up before the board to show its branching: a figure, not a thing at rest', kind: 'tubes', material: 'leaf', tint: '#9fdc7c', channel: 3, paths: [...VD.paths, VD.outline], thick: 0.03 });
const TABLE = Object.freeze({ id: 'board', kind: 'slab', material: 'stone', channel: 1, tint: '#4a4640', pos: [0, 0.4, -0.35], size: [10.4, 4.8, 0.16] });
/** Lines of light from each tip of A to the same tip of B: the matching that the tree code finds. */
const LINKS = VA.tipsAt.map((p, i) => [[p[0], p[1], 0.05], [VB.tipsAt[i][0], VB.tipsAt[i][1], 0.05]]);

// ---- forms -----------------------------------------------------------------------------------------------------------
const SETS = {
  ...Object.fromEntries([0, 1, 2, 6].map((L) => [`int:${L}`, (b) => {
    b.prop(PANE, 1200, { k: 0.3 }); if (L <= 1) for (const t of TILES) b.prop(t, 90, { k: 0.8 });
    b.grains(frost(L, L === 6 ? 6000 : 5000), 'ice', { k: 1.1 });
    if (L === 6) b.text(INT_TEXT, 110);
  }])),
  gplot: (b) => { b.prop(PANE, 1200, { k: 0.3 }); b.grains(gplotPoints(7400), 'light', { k: 1.0 }); for (const t of THIRD) b.prop(t, 120, { k: 1.2 }); },
  comet: (b) => {
    b.grains(Array.from({ length: 1400 }, (_, j) => [(grain(j, 71) - 0.5) * 16, -3.2 + grain(j, 72) * 8, -3 - grain(j, 73) * 4]), 'starlight', { k: 0.6 });
    b.along([[A, [PAIR.c[0] - 0.8, LY, 0]], [[PAIR.c[0] - 0.8, LY, 0], B]], 1400, 'starlight', { k: 1.3, thick: 0.03 });
    b.along(PHOTONS, 2600, 'light', { k: 1.1, thick: 0.025 }); b.along(PAIR_PHOTON, 600, 'light', { k: 1.1, thick: 0.025 });
    b.along([Array.from({ length: 33 }, (_, i) => [PAIR.c[0] + PAIR.r * Math.cos((i / 32) * Math.PI * 2), PAIR.c[1] + PAIR.r * Math.sin((i / 32) * Math.PI * 2), 0])], 500, 'ember', { k: 1.3, thick: 0.03 });
    b.prop(HEAD, 400, { k: 0.9 }); b.prop(LENS, 700, { k: 0.4 });
  },
  rows: (b) => {
    b.along(LAYOUT.map((l) => l.line), 1800, 'starlight', { k: 1.2, thick: 0.02 }); b.along(LAYOUT.flatMap((l) => l.arcs), 2600, 'light', { k: 1.1, thick: 0.02 });
    b.prop(TABLET, 900, { k: 0.6 }); b.text(RULE, 120); b.along(BAD, 400, 'ember', { k: 1.2, thick: 0.03 });
  },
  'leaves:link': (b) => { SETS.leaves(b); b.along(LINKS, 1400, 'light', { k: 1.3, thick: 0.015 }); },
  leaves: (b) => { b.prop(TABLE, 1400, { k: 0.4 }); b.prop(LEAF_A, 2000, { k: 1 }); b.prop(LEAF_B, 1600, { k: 1 }); b.prop(LEAF_D, 2000, { k: 1 }); },
};

// ---- the screenplay ----------------------------------------------------------------------------------------------------
const PANECAM = (x = 0, z = 10.2, y = 0.5) => cam(x, y, z, 0, 0.35, 5.6);
export const PLAY = Object.freeze(phoned({
  id: 'ep05d3',
  title: 'Copies inside copies',
  scenes: [
    {
      id: 'frost', dur: 28, title: 'Nesting a skeleton',
      beats: [
        { at: 0.4, say: 'On a glass pane, a picture of ice tiles: the skeleton.' },
        { at: 4.6, say: 'Into each tile goes a small curved copy of the whole picture.' },
        { at: 9.2, say: 'Then the tiles go, and every copy is treated the same way.' },
        { at: 13.6, say: 'Level after level, the frost closes in on one graph: INT.' },
        { at: 18.0, say: 'Any piece, however small, holds whole curved copies of it.' },
        { at: 22.4, say: 'Copies alone say nothing: the skeleton decides, like FIBO\'s floor.', concept: 'bottoming out' },
      ],
      camera: [{ at: 0, ...PANECAM(0.6, 11.2, 0.9) }, { at: 12, ...PANECAM(0.2, 10.0, 0.5) }, { at: 28, ...PANECAM(-0.2, 10.4, 0.6) }],
      phone: [[0, [0, 0.4, 0], 5.6], [13.6, [0, 0.6, 0], 6.8]],
      shots: [{ at: 0.4, key: 'int:0', dur: 3.0, stagger: 0.5, lift: 0.6, size: 4.2 }, { at: 5.0, key: 'int:1', dur: 2.6, stagger: 0.3 }, { at: 9.6, key: 'int:2', dur: 2.4, stagger: 0.3 }, { at: 13.8, key: 'int:6', dur: 3.0, stagger: 0.3 }],
    },
    {
      id: 'butterfly', dur: 27, title: 'Gplot',
      beats: [
        { at: 0.4, say: 'Same nesting, a richer skeleton: Gplot, from the author\'s thesis.' },
        { at: 4.8, say: 'An electron in a crystal, in a magnetic field: which energies are allowed?' },
        { at: 9.4, say: 'Up the side runs alpha, the ratio of two periods of motion.' },
        { at: 14.0, say: 'At alpha 1/3, exactly three bands; at any p/q, q bands.' },
        { at: 18.6, say: 'At irrational alpha the bands thin to dust: a Cantor set.' },
        { at: 23.0, say: 'The book expected no experiment; graphene showed it in 2013.' },
      ],
      camera: [{ at: 4, ...PANECAM(0, 10.4, 0.6) }, { at: 27, ...PANECAM(0.4, 10.0, 0.4) }],
      phone: [[0, [0, 0.3, 0], 6.4], [23.0, [0, 0.2, 0], 7.2]],
      shots: [{ at: 0.4, key: 'gplot', dur: 3.4, stagger: 0.6, lift: 0.4 }],
    },
    {
      id: 'comet', dur: 24, title: 'Loops in loops',
      beats: [
        { at: 0.4, say: 'At the bottom of matter, recursion again: an electron from A to B.' },
        { at: 5.0, say: 'A bare electron, alone, is a fiction: it always meets the field.' },
        { at: 9.6, say: 'It sends out a photon and takes it back: a loop.' },
        { at: 13.8, say: 'Loops nest inside loops, to any depth, under the lens.', concept: 'recursion' },
        { at: 18.0, say: 'From outside, one electron sails from A to B.' },
        { at: 21.0, say: 'Summing all of it is Zeno with a vengeance.' },
      ],
      camera: [{ at: 4, ...cam(0, 0.8, 11.4, 0, 0.6, 8.4) }, { at: 24, ...cam(0.6, 0.9, 10.6, 0.4, 0.6, 8.0) }],
      phone: [[0, [0, 0.3, 0], 7.8]],
      shots: [{ at: 0.4, key: 'comet', dur: 3.2, stagger: 0.6, lift: 0.6, size: 5 }],
    },
    {
      id: 'grammar', dur: 25, title: 'A grammar of diagrams',
      beats: [
        { at: 0.4, say: 'Diagrams obey a grammar: charge in equals charge out at every vertex.' },
        { at: 5.2, say: 'Our toy rule: D is nothing, or ( D ) followed by D.' },
        { at: 10.0, say: 'That is network B of the episode: these diagrams are brackets.', concept: 'recursive transition network' },
        { at: 14.6, say: 'Each loop costs a factor alpha, about 1/137, so deep loops fade.' },
        { at: 19.6, say: 'Add order by order, and the digits settle onto the measurement.' },
      ],
      camera: [{ at: 4, ...cam(0, 0.9, 11.8, 0, 0.7, 9.8) }, { at: 25, ...cam(0.3, 0.8, 11.4, 0, 0.7, 9.8) }],
      phone: [[0, [0, 0.9, 0], 9.4]],
      shots: [{ at: 0.4, key: 'rows', dur: 3.2, stagger: 0.5, lift: 0.5 }],
    },
    {
      id: 'leaves', dur: 25, title: 'When are two things the same?',
      beats: [
        { at: 0.4, say: 'Gplot\'s copies are bent, flipped and skewed, yet one skeleton survives.' },
        { at: 5.0, say: 'Two leaves: different sizes, angles and sides, one pattern of veins.' },
        { at: 9.6, say: 'Lay one over the other, branch to branch: they match.' },
        { at: 14.0, say: 'A look-alike fails: the same outline, different veins.' },
        { at: 18.6, say: 'Sameness lives on an abstract plane: skeleton, function, style.' },
      ],
      camera: [{ at: 4, ...cam(0, 0.9, 11.2, 0, 0.6, 10.2) }, { at: 25, ...cam(0.3, 1.0, 10.8, 0, 0.6, 10.2) }],
      phone: [[0, [0, 0.4, 0], 10.8]],
      shots: [{ at: 0.4, key: 'leaves', dur: 3.0, stagger: 0.5, lift: 0.5 }, { at: 9.8, key: 'leaves:link', dur: 2.0, stagger: 0.4 }],
    },
  ],
}));

const BUILT = build(PLAY);
export const INDEX = indexOf(BUILT);
export const CREDIT = Object.freeze({
  text: 'Hofstadter\'s butterfly, Feynman diagram and Anomalous magnetic dipole moment, Wikipedia, CC BY-SA 4.0',
  href: 'https://en.wikipedia.org/wiki/Hofstadter%27s_butterfly',
  note: 'A deep dive of episode 5. Captions are original; the INT shown is our model (neighbouring continued-fraction digits swapped), labelled as such; bands, counts and digits are computed.',
});

// ---- the cast and its proofs ------------------------------------------------------------------------------------------
const SQRTS = Array.from({ length: 29 }, (_, i) => i + 2).filter((n) => Math.sqrt(n) % 1 !== 0);
const FRACS = fractions(12).filter(([p, q]) => p > 0 && p < q);
const countBands = (p, q) => { const bs = bands(p, q); return bs.reduce((a, [lo, hi]) => a + (q % 2 === 0 && lo < 0 && hi > 0 ? 2 : 1), 0); };
export const PROOFS = Object.freeze({
  'recursion.int': P('the model INT undoes itself on every fraction with denominator up to 12, jumps at each of them, and its nesting converges at the square-root numbers', () => {
    const a = every(FRACS, ([p, q]) => { const [x, y] = intModel(p, q); const [u, v] = intModel(x, y); return (u === p && v === q && x > 0 && x < y) || `INT(INT(${p}/${q})) = ${u}/${v}`; });
    if (!a.ok) return a;
    const b = every(FRACS, ([p, q]) => Math.abs(intStage(p / q + 1e-9, 12) - intStage(p / q - 1e-9, 12)) > 1e-3 || `no jump at ${p}/${q}`);
    if (!b.ok) return b;
    const c = every(SQRTS, (n) => { const x = Math.sqrt(n) % 1; return Math.abs(intStage(x, 7) - intStage(x, 8)) < 1e-6 || `sqrt ${n}`; });
    return c.ok ? { ok: true, cases: a.cases + b.cases + c.cases } : c;
  }),
  'recursion.harper': P('at alpha = p/q Harper\'s equation allows exactly q bands, the middle two touching when q is even, for every p/q with q up to 8', () => every(fractions(8).filter(([p, q]) => p > 0 && p < q), ([p, q]) => (countBands(p, q) === q && (q % 2 === 1 || Math.abs(Math.abs(harperTrace(0, p, q)) - 4) < 1e-9)) || `${countBands(p, q)} bands`)),
  'recursion.diagrams': P('the toy grammar has 1, 1, 2, 5, 14 … diagrams of each order (Catalan numbers), each one a bracket string network B accepts', () => every(Array.from({ length: 7 }, (_, i) => i + 1).flatMap((n) => arcDiagrams(n).map((d) => [n, d])), ([n, d]) => {
    const s = Array(2 * n).fill(''); for (const [a, c] of d) { s[a] = '('; s[c] = ')'; }
    return (arcDiagrams(n).length === catalan(n) && rtn.accepts(GRAMMAR, rtn.tokens(s.join('')))) || s.join('');
  })),
  'recursion.veins': P('vein trees match exactly when their branching is the same: 24 turned, mirrored and reordered copies match, 24 look-alikes with as many tips do not', () => {
    const cases = [];
    for (let s = 0; s < 24; s += 1) { const t = randomTree(6 + (s % 4), rng(500 + s)); cases.push([t, shuffled(t, rng(s)), true]); }
    for (let s = 0; cases.length < 48 && s < 2000; s += 1) { const a = randomTree(8, rng(900 + s)); const b = randomTree(8, rng(1900 + s)); if (tips(a) === tips(b) && size(a) === size(b) && !iso(a, b)) cases.push([a, b, false]); }
    return every(cases, ([a, b, same]) => (iso(a, b) === same && (treeCode(a) === treeCode(b)) === same) || 'code and matching disagree');
  }),
});
export const CAST = Object.freeze([
  part('INT, made of curved copies of itself', 'snowflake', 'ice', 'frost', 'every box of the skeleton gets a curved copy of the whole, at every level', 'every arm of a snowflake carries smaller arms like it',
    'recursion.int', 'a snowflake stops after a few levels; INT nests without end and exists only in the limit'),
  part('Gplot\'s bands, repeating at every scale', 'echo', 'light', 'butterfly', 'the band pattern answers itself in smaller copies inside', 'an echo answers a call with smaller copies of it',
    'recursion.harper', 'an echo repeats one call unchanged; each copy in Gplot is also skewed and stretched'),
  part('loops inside loops', 'nesting dolls', 'glass', 'comet', 'a photon loop can hold another loop, to any depth', 'each doll opens onto a smaller doll',
    'recursion.diagrams', 'dolls are things you can hold; virtual loops are terms in a sum, not small particles'),
  part('the grammar of diagrams', 'labyrinth', 'stone', 'grammar', 'the rule for a diagram calls the rule for a smaller diagram', 'a room that opens onto smaller rooms of the same plan',
    'recursion.diagrams', 'our toy grammar forbids crossing loops; the real rules of the field allow them'),
  part('sameness of skeleton', 'fern frond', 'leaf', 'leaves', 'two things are the same on the level of their branching, not their cells', 'two fronds of different size share one pattern of veins',
    'recursion.veins', 'real leaves differ in every cell and vein length; only the abstract branching matches'),
]);

// ---- labels and bodies -------------------------------------------------------------------------------------------------
const current = (scene, local) => scene.shots.filter((s) => s.at <= local).at(-1) ?? null;
const fmt = (x, d) => x.toFixed(d);
function labelsAt(scene, local) {
  const out = []; const L = (id, text, at, o = {}) => out.push({ id, text, at, tone: 'light', size: 'sm', alpha: 1, ...o });
  const end = (a, b) => fade(local, a, b, scene.dur - 0.8, scene.dur);
  if (scene.id === 'frost') {
    L('axes', 'x from 0 to 1 · INT(x) up', [0, -2.15, 0], { tone: 'dim', size: 'xs', alpha: end(2.0, 2.8) });
    L('lv', `nesting level ${[0, 1, 2, 6][Math.max(0, PLAY.scenes[0].shots.filter((s) => s.at <= local).length - 1)]}`, [-1.0, 2.25, 0.05], { tone: 'gold', size: 'xs', alpha: end(1.0, 1.8) });
    L('tile', 'a tile: x starting [0; k, m] goes to [0; m, k]', [X(0.58), Y(0.75), 0], { size: 'xs', alpha: fade(local, 5.4, 6.2, 9.2, 9.8) });
    L('jump', 'a jump at every fraction, smooth between', [0, 3.75, 0], { tone: 'gold', size: 'xs', alpha: fade(local, 17.0, 17.8, 22.0, 22.6) });
    L('ext', 'from n to n + 1: INT(x) = n + INT(x − n)', [0, 3.75, 0], { size: 'xs', alpha: end(22.6, 23.4), lang: 'zxx' });
    L('model', 'our model: neighbouring digits swapped (the book swaps signs, its own way)', [0, 3.35, 0], { tone: 'dim', size: 'xs', alpha: fade(local, 14.6, 15.4, 18.2, 18.8) });
    L('props', 'fractions go to fractions, square roots to square roots', [0, 3.35, 0], { size: 'xs', alpha: end(19.0, 19.8) });
  }
  if (scene.id === 'butterfly') {
    L('E', 'energy →', [E2X(3.2), -2.05, 0], { tone: 'dim', size: 'xs', alpha: end(2.4, 3.2) });
    L('al', 'alpha 0 → 1', [-2.75, Y(0.5), 0], { tone: 'dim', size: 'xs', alpha: end(9.6, 10.4) });
    L('third', `alpha = 1/3: ${bands(1, 3).length} bands`, [E2X(2.9), Y(1 / 3) + 0.18, 0], { tone: 'gold', size: 'xs', alpha: end(14.4, 15.2) });
    L('half', `alpha = 1/2: ${countBands(1, 2)} bands that kiss at 0`, [E2X(2.9), Y(0.5) + 0.18, 0], { size: 'xs', alpha: end(16.0, 16.8) });
    L('skew', 'the true Gplot also skews every copy: nesting is the basic idea', [0, 2.75, 0], { tone: 'dim', size: 'xs', alpha: end(3.0, 3.8) });
    L('seen', 'since seen: graphene on boron nitride, 2013 (Dean; Ponomarenko; Hunt)', [0, -2.45, 0], { tone: 'ember', size: 'xs', alpha: end(23.4, 24.2) });
  }
  if (scene.id === 'comet') {
    L('A', 'A', [A[0], LY - 0.4, 0], { size: 'md', alpha: end(1.6, 2.4), lang: 'zxx' }); L('B', 'B', [B[0], LY - 0.45, 0], { size: 'md', alpha: end(1.6, 2.4), lang: 'zxx' });
    L('ph', 'photon out, photon back', [0, LY + 2.45, 0], { size: 'xs', alpha: end(9.8, 10.6) });
    L('pair', 'a photon is briefly a pair: a backward arrow, a positron going forward in time', [PAIR.c[0], PAIR.c[1] + 0.95, 0], { tone: 'ember', size: 'xs', alpha: fade(local, 11.6, 12.4, 17.4, 18.0) });
    L('fam', 'bare particles, alone, are hypothetical; as with F and M, each is defined with the others', [0, -1.3, 0], { tone: 'dim', size: 'xs', alpha: fade(local, 5.4, 6.2, 12.8, 13.4) });
    L('terms', 'virtual loops are terms in a calculation, not little particles', [0, -1.3, 0], { tone: 'dim', size: 'xs', alpha: end(18.4, 19.2) });
  }
  if (scene.id === 'grammar') {
    ROWS.forEach((ds, n) => L(`n${n}`, `${n} loop${n === 1 ? '' : 's'}: ${ds.length}`, [-3.9, ROW_Y[n] + 0.42, 0], { tone: 'gold', size: 'xs', alpha: end(3.0 + n * 0.5, 3.8 + n * 0.5) }));
    L('cat', `orders 0 to 10: ${Array.from({ length: 11 }, (_, n) => catalan(n)).join(', ')}`, [-1.6, -1.25, 0], { size: 'xs', alpha: fade(local, 7.0, 7.8, 14.0, 14.6), lang: 'zxx' });
    L('bad', 'charge lost at a vertex: not a diagram', [0.4, -2.2, 0], { tone: 'ember', size: 'xs', alpha: fade(local, 1.6, 2.4, 8.6, 9.2) });
    const digits = [[1, 7], [2, 8], [3, 10], [4, 11], [5, 11]];
    digits.forEach(([k, d], i) => L(`a${k}`, `${k} order${k > 1 ? 's' : ''}: ${fmt(anomaly(k), d)}`, [3.0, 1.35 - i * 0.45, 0], { size: 'xs', alpha: end(15.0 + i * 1.0, 15.8 + i * 1.0), lang: 'zxx' }));
    L('meas', `measured: ${QED_A.measured}`, [3.0, 1.35 - 5 * 0.45, 0], { tone: 'gold', size: 'xs', alpha: end(20.4, 21.2), lang: 'zxx' });
    L('src', 'right: real QED digits · left: our toy', [0, 3.35, 0], { tone: 'dim', size: 'xs', alpha: end(15.0, 15.8) });
  }
  if (scene.id === 'leaves') {
    const same = treeCode(LEAF_T) === treeCode(LEAF_C); const look = treeCode(LEAF_T) === treeCode(LOOKALIKE);
    L('m1', same ? 'same branching: a match' : 'no match', [-2.4, 3.2, 0], { tone: 'gold', size: 'xs', alpha: end(11.2, 12.0) });
    L('m2', look ? 'match' : `same ${tips(LOOKALIKE)} tips, other veins: no match`, [2.6, 2.55, 0], { tone: 'ember', size: 'xs', alpha: end(14.6, 15.4) });
    L('fish', 'a fish\'s scales are not small fish; its DNA is a coded copy of the whole', [0, 3.75, 0], { size: 'xs', alpha: fade(local, 18.8, 19.6, 22.0, 22.6) });
    L('style', 'style: a mark in every fragment, still a word with no formula', [0, 3.75, 0], { tone: 'dim', size: 'xs', alpha: end(22.6, 23.4) });
  }
  return out;
}
function bodiesAt(scene, local) {
  const sh = current(scene, local);
  switch (scene.id) {
    case 'frost': {
      const out = [on(PANE, solidity(local, 2.6))];
      const tiles = solidity(local, 3.2, 9.6); if (tiles > 0) for (const t of TILES) out.push(on(t, tiles));
      if (sh?.key === 'int:6') out.push(on(INT_TEXT, solidity(local, 17.2, scene.dur + 0.05)));
      return out;
    }
    case 'butterfly': return [on(PANE, solidity(local, -2, scene.dur + 0.05)), ...THIRD.map((t) => on(t, solidity(local, 14.4, scene.dur + 0.05)))];
    case 'comet': { const s = solidity(local, 3.6, scene.dur + 0.05); return [on(HEAD, s), on(LENS, solidity(local, 13.6, scene.dur + 0.05), { pos: [lensX(local), LY + 0.5, 0.6] }), lensPost(lensX(local), solidity(local, 13.6, scene.dur + 0.05))]; }
    case 'grammar': { const s = solidity(local, 3.6, scene.dur + 0.05); return [on(TABLET, s), ...tabletRods(s), on(RULE, solidity(local, 5.6, scene.dur + 0.05))]; }
    case 'leaves': {
      const s = solidity(local, 3.4, scene.dur + 0.05);
      return [on(TABLE, s), on(LEAF_A, s), on(LEAF_B, s), on(LEAF_D, solidity(local, 13.8, scene.dur + 0.05))];
    }
    default: return [];
  }
}

export const makeEpisode = ({ glyph, n } = {}) => makeFilm({ play: PLAY, forms: makeForms({ glyph, n, sets: SETS }), labelsAt, bodiesAt, credit: CREDIT, index: INDEX });
/** Shared with tests/cinema-ep05.test.mjs: what the film draws is what the proofs check. */
export const GEOMETRY = Object.freeze({ frost, GPLOT, LAYOUT, LEAF_T, LEAF_C, LOOKALIKE, iso, cf });

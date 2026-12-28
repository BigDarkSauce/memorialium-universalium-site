/**
 * Deep dive rf26d2 of the CMRB foundations (book cmrbf), "Gears of space" (plan section 4, rf26 dive 2; coverage/s6.json ch26.E.1-
 * E.3), branching from rf26's scene `space`. A brass ball walks an arena and leaves firing marks where a place cell or a grid cell
 * fires (place); chalk stripes 20 cm apart at 0°, 60° and 120° are drawn one family at a time and their crossings measured
 * (stripes); a square and a hexagonal lattice in two 100 cm boxes, their beads counted (hexagons); gears on one rack realign
 * after the least common multiple of their teeth (gears). Species and sources are labelled; the narration is ours.
 */
import { makeDive, indexOf, part } from '../../../dive-kit.js';
import { set, lab, win, floor, TOP, range, clamp01, slate, say, stripes, gearOn, rack, node, GR, slab } from './rf26-kit.js';
import { AR, arena, walk, marks, walker } from './rf26-kit2.js';
import { sc, B, T5, T6 } from './rf26-play.js';
import { beatOf } from './rf25-sets.js';
import * as DV from './rf26-dvalues.js';

export { PROOFS } from './rf26-rigor.js';
const fmt = DV.fmt; const F = DV.F; const G = DV.G;
const fr = (look, span) => Object.freeze({ look, span });
const E45 = (45 * Math.PI) / 180;
const VIEWS = Object.freeze({
  place: { o: fr([-1.6, -1.6, 0.05], 4.6), ow: 5.6, elev: E45 },
  stripes: { o: fr([-1.6, -1.6, 0.05], 4.8), ow: 5.8, elev: E45, sLook: [0.4, -1.2, 0], sw: 9.6 },
  hexagons: { o: fr([-1.55, -1.6, 0.1], 5.4), ow: 6.0, elev: E45 },
  gears: { o: fr([-1.6, -0.95, 0], 5.6), ow: 6.4, sLook: [0.2, -0.85, 0], sw: 10.0 },
});
const brk = (text, pos, l, a = 1.2) => lab('brk', text, pos, { tone: 'light', size: 'xs', alpha: win(l, a, a + 0.8) });
const ink = (on) => (on ? 'gold' : 'chalk');

export const PLAY = Object.freeze({
  id: 'rf26d2',
  title: 'Gears of space',
  scenes: [
    sc({ id: 'place', title: 'Marks on an arena floor', view: VIEWS.place, pat: 'ooooo', model: 'our walk and fields; the cells are rats\'', beats: [
      B('O\'Keefe found rat hippocampal cells that fire in one region: place fields.', 'place cell'),
      B('In 2005 the Mosers\' lab found entorhinal cells firing on a triangular grid.', 'grid cell'),
      B('In rats a grid fills the whole box; scale grows from dorsal to ventral.'),
      B('One proposal: a place field is where grids of several scales all peak.'),
      B('In rat pups place fields come before clear grids: not the whole story.'),
    ] }),
    sc({ id: 'stripes', title: 'Three families of stripes', view: VIEWS.stripes, pat: 'oossoo', model: 'our drawing: 20 cm as 0.5 units', beats: [
      B('Three families of stripes, 20 cm apart, at 0°, 60° and 120°.', 'hexagonal lattice'),
      B('0° stripes: x = k s; 60° stripes: x/2 + (√3/2)y = m s.'),
      B('Solved: crossings (k s, (2m − k)s/√3), each on a 120° stripe too.'),
      B('Nearest: (0, 2s/√3) and (s, s/√3), both 2s/√3 away: a hexagon.'),
      B(`For s = 20 cm: ${DV.DISTS[0]} cm; then ${DV.DISTS[1]} and ${DV.DISTS[2]} cm.`),
      B(`Two families at 90° give squares instead: ${DV.SQUARE_D[0]} cm, then ${DV.SQUARE_D[1]}.`),
    ] }),
    sc({ id: 'hexagons', title: 'Two boxes of crossings', view: VIEWS.hexagons, pat: 'ooooo', model: 'our boxes: 100 cm, stripes 20 cm apart', beats: [
      B('A learning cell sums the stripes active together at each place.'),
      B(`A 100 cm box, stripes 20 cm apart: ${DV.EN.square} square crossings, ${DV.EN.hex} hexagonal.`),
      B(`But a square point joins 2 inputs, a hexagon point 3: ${DV.EN.energySquare} against ${DV.EN.energyHex}.`),
      B(`Edges included: ${DV.ENC.square} and ${DV.ENC.hex} points, ${DV.ENC.energySquare} against ${DV.ENC.energyHex}: hexagons still win.`),
      B('Other accounts: attractor networks, interfering oscillations; how grids form is open.'),
    ] }),
    sc({ id: 'gears', title: 'Gears on one rack', view: VIEWS.gears, pat: 'oossoo', model: 'our periods, whole teeth, one dimension', beats: [
      B('A place cell reads several grid scales; in one dimension, periods p₁, p₂, p₃.', 'least common multiple'),
      B('All fire together at common multiples of the periods: first at the least, L.'),
      B('Divide any common multiple by L: the remainder is a smaller one, so 0.'),
      B(`40, 50, 60 cm share factors: L = ${DV.LCM.small}, far below their product ${DV.LCM.product}.`),
      B(`41, 53, 59 are prime: L is their product, ${DV.LCM.big} cm, about ${DV.LCM.km} km.`),
      B(`Rats: successive grid modules differ by about ${DV.RATIO} (Stensola et al. 2012).`),
    ] }),
  ],
});
export const INDEX = indexOf(PLAY);

// ---- the sets -------------------------------------------------------------------------------------------------------------------------
const FIELD = Object.freeze({ c: [AR.c[0] + 0.35, AR.c[1] - 0.3], r: 0.28 });
const GS = 0.92; // 46.19 cm drawn 0.92 units (0.02 a cm): the grid of stripes 40 cm apart
const LAT = F.stripeCrossings(GS * (Math.sqrt(3) / 2), [0, 60, 120], 3).map(([x, z]) => [AR.c[0] - 0.2 + x, AR.c[1] + 0.1 + z]);
const LAT2 = F.stripeCrossings(GS * DV.RATIO * (Math.sqrt(3) / 2), [0, 60, 120], 3).map(([x, z]) => [AR.c[0] - 0.2 + x, AR.c[1] + 0.1 + z]);
const inBox = ([x, z]) => Math.abs(x - AR.c[0]) < AR.R - 0.05 && Math.abs(z - AR.c[1]) < AR.R - 0.05;
const near = (pts, r) => (x, z) => pts.some(([a, c]) => Math.hypot(x - a, z - c) < r);
const placeSet = set('pl', (l) => {
  const b = beatOf(l, T5); const u = 4 * (l - T5[b]) + 40 * b;
  return [
    floor('pl-floor'), ...arena('pl-ar'), walker('pl-w', u),
    ...(b === 0 ? marks('pl-pc', u, near([FIELD.c], FIELD.r)) : []),
    ...(b === 1 || b === 2 ? marks('pl-gc', u, near(LAT, 0.12)) : []),
    ...(b >= 3 ? [{ id: 'pl-l1', kind: 'spheres', material: 'brass', channel: 3, points: LAT.filter(inBox).map(([x, z]) => [x, TOP + 0.06, z]), radius: 0.045, g: 80, float: 'chalked firing marks on the floor' },
      { id: 'pl-l2', kind: 'spheres', material: 'stone', channel: 3, points: LAT2.filter(inBox).map(([x, z]) => [x, TOP + 0.1, z]), radius: 0.07, g: 60, float: 'chalked firing marks on the floor' },
      { id: 'pl-both', kind: 'spheres', material: 'gold', channel: 2, points: [[AR.c[0] - 0.2, TOP + 0.2, AR.c[1] + 0.1]], radius: 0.11, g: 30, float: 'where both grids peak' }] : []),
    say('pl-r0', ['a place cell: one field', 'a grid cell: a lattice', 'one lattice everywhere', 'two scales: both peak here', 'pups: place fields first'][b], [AR.c[0], TOP + 0.55, AR.c[1] - AR.R - 0.15], { h: 0.23 }),
  ];
}, (l) => [brk('real fields are noisy; our walk and fields are drawn', [-1.6, TOP + 2.45, -1.8], l)]);

const PS = 0.5; const PC = Object.freeze([-1.6, 0.05]); const PR = 1.25;
const CR = F.stripeCrossings(PS, [0, 60, 120], PR * 0.97);
const SQ = F.stripeCrossings(PS, [0, 90], PR * 0.97);
const stripesSet = set('sr', (l) => {
  const b = beatOf(l, T6); const sq = b === 5; const fam = b === 0 ? 1 + Math.min(2, Math.floor(Math.max(0, l - T6[0] - 0.5) / 0.9)) : b === 1 ? 2 : 3;
  const ang = sq ? [0, 90] : [0, 60, 120].slice(0, fam); const pts = sq ? SQ : fam === 3 ? CR : [];
  const near3 = sq ? [[PS, 0], [PS, PS]] : [[0, (2 * PS) / Math.sqrt(3)], [PS, PS / Math.sqrt(3)], [2 * PS, 0]];
  const z0 = PC[1]; const P = (x, y) => [PC[0] + x, TOP + 0.12, z0 - y];
  return [
    floor('sr-floor'), slab('sr-patch', 'stone', [PC[0], TOP + 0.02, PC[1]], [2 * PR, 0.02, 2 * PR], { tint: '#4a4640', g: 60 }),
    { ...stripes('sr-st', PC, PS, ang, PR), id: 'sr-st' },
    ...(pts.length ? [{ id: 'sr-x', kind: 'spheres', material: 'gold', channel: 3, points: pts.map(([x, y]) => [P(x, y)[0], TOP + 0.13, P(x, y)[2]]), radius: 0.05, g: 8 * pts.length, float: 'crossings marked on the floor' }] : []),
    ...(b >= 3 ? [{ id: 'sr-d', kind: 'tubes', material: 'brass', channel: 1, straight: true, paths: near3.slice(0, b >= 4 ? 3 : 2).map(([x, y]) => [P(0, 0), P(x, y)]), thick: 0.022, g: 40, float: 'brass rods laid on the floor from one crossing to its neighbours' }] : []),
    ...(b >= 4 ? (sq ? DV.SQUARE_D : DV.DISTS).map((d, k) => say(`sr-t${k}`, `${d} cm`, (([x, y]) => [PC[0] + x * 0.55 + 0.1, TOP + 0.2, z0 - y * 0.55])(near3[k] ?? near3[0]), { h: 0.2, ink: k === 0 ? 'gold' : 'chalk' })) : []),
    ...(b < 2 || b > 3 ? [say('sr-r0', ['0°, then 60°, then 120°', 'two families cross', '', '', `nearest ${DV.DISTS[0]} cm`, 'at 90°: squares'][b], [PC[0], TOP + 0.5, PC[1] - PR - 0.15], { h: 0.24 })] : []),
    ...slate('sr-pf', l, T6, [[2, 'x = k s'], [2, 'x/2 + (√3/2) y = m s'], [2, '⇒ y = (2m − k) s/√3'], [3, '(0, 2s/√3): 2s/√3'], [3, '(s, s/√3): √(s² + s²/3) = 2s/√3']]),
  ];
}, (l) => [brk('real grids are learned and noisy; ours are exact', [-1.6, TOP + 2.45, -1.8], l)]);

const BOX = 2.0; const KCM = BOX / 100; const BXS = Object.freeze([[-3.9, -0.95], [-1.3, -0.95]]); // two boxes: left squares, right hexagons (corner x, z)
const latPts = (pts, c) => pts.map(([px, py]) => [c[0] + KCM * px, TOP + 0.12, c[1] + KCM * py]);
const SQP = G.squareLattice(20, 100); const HXP = G.hexLattice(20, 100); const SQC = G.squareLattice(20, 100, { closed: true }); const HXC = G.hexLattice(20, 100, { closed: true });
const hexSet = set('hx', (l) => {
  const b = beatOf(l, T5); const closed = b === 3; const s = 20 * KCM; const mk = (c) => [c[0], c[1]];
  return [
    floor('hx-floor'),
    ...BXS.map((c, k) => slab(`hx-box${k}`, 'stone', [c[0] + BOX / 2, TOP + 0.02, c[1] + BOX / 2], [BOX + 0.1, 0.02, BOX + 0.1], { tint: '#4a4640', g: 60 })),
    { ...stripes('hx-sq', mk(BXS[0]), s, [0, 90], BOX, { box: [0, 0, BOX, BOX] }), id: 'hx-sq' },
    { ...stripes('hx-hx', mk(BXS[1]), s, [0, 60, 120], BOX, { box: [0, 0, BOX, BOX] }), id: 'hx-hx' },
    ...(b >= 1 ? [{ id: 'hx-ps', kind: 'spheres', material: 'brass', channel: 3, points: latPts(closed ? SQC : SQP, BXS[0]), radius: 0.05, g: 200, float: 'crossings marked on the floor' },
      { id: 'hx-ph', kind: 'spheres', material: 'gold', channel: 3, points: latPts(closed ? HXC : HXP, BXS[1]), radius: 0.065, g: 200, float: 'crossings marked on the floor' }] : []),
    say('hx-l', b === 0 ? 'two families at 90°' : b === 1 ? `${(closed ? SQC : SQP).length} points` : `${(closed ? SQC : SQP).length} × 2 = ${2 * (closed ? SQC : SQP).length}`, [BXS[0][0] + BOX / 2, TOP + 0.45, BXS[0][1] - 0.2], { h: 0.17, ink: 'chalk' }),
    say('hx-r', b === 0 ? 'three families at 60°' : b === 1 ? `${(closed ? HXC : HXP).length} points` : `${(closed ? HXC : HXP).length} × 3 = ${3 * (closed ? HXC : HXP).length}`, [BXS[1][0] + BOX / 2, TOP + 0.45, BXS[1][1] - 0.2], { h: 0.17, ink: ink(b >= 2) }),
  ];
}, (l) => [brk('this shows why hexagons win, not how grids form', [-1.6, TOP + 3.6, -1.8], l)]);

const SETSG = Object.freeze([[40, 50, 60], [41, 53, 59]]);
/** The rack's travel at moment l of the gears scene (cm = teeth). */
export function travel(l) {
  const b = beatOf(l, T6);
  if (b <= 2) return Math.floor(Math.max(0, l - T6[0] - 0.8) * 3) % 120;
  if (b === 3) return Math.min(600, Math.floor(Math.max(0, l - T6[3] - 0.6) * 300));
  if (b === 4) return Math.min(3000, Math.floor(Math.max(0, l - T6[4] - 0.6) * 1200));
  return 0;
}
const gearsSet = set('gr', (l) => {
  const b = beatOf(l, T6); const ns = b >= 4 ? SETSG[1] : SETSG[0]; const d = travel(l);
  const up = ns.every((n) => d % n === 0) && d > 0;
  return [
    floor('gr-floor'), ...rack('gr-rk', -4.2, 1.0, d),
    ...ns.flatMap((n, i) => gearOn(`gr-g${i}`, GR.x[i], n, d)),
    ...ns.map((n, i) => say(`gr-n${i}`, `${n} teeth`, [GR.x[i], TOP + 0.36, 0.45], { h: 0.16, ink: 'chalk' })),
    ...(b === 5 ? DV.MODULES.map((m, k) => say(`gr-m${k}`, `${m} cm`, [-3.6 + 1.25 * k, TOP + 2.0, -0.3], { h: 0.17, ink: ink(k === 0) })) : [say('gr-r0', b >= 3 ? `rack moved ${d} cm${up ? ': every mark up' : b === 4 ? `; all marks up only at ${DV.LCM.big}` : ''}` : `rack moved ${d} cm`, [-1.6, TOP + 2.0, -0.3], { h: 0.17, ink: ink(up) })]),
    ...slate('gr-pf', l, T6, [[2, 'x common multiple of p₁, p₂, p₃'], [2, 'x = q L + ρ, 0 ≤ ρ < L'], [2, 'each pᵢ | x and pᵢ | qL ⇒ pᵢ | ρ'], [2, 'ρ < L, the least ⇒ ρ = 0 ∎'], [3, `gcd 10, 10, 20: L = ${DV.LCM.small}`]]),
  ];
}, (l) => [brk('real periods are not whole: marks meet only nearly', [-1.6, TOP + 2.45, -1.8], l)]);

export const SETS = Object.freeze({ place: placeSet, stripes: stripesSet, hexagons: hexSet, gears: gearsSet });

export const CREDIT = Object.freeze({
  text: 'Place and grid cells, the hexagonal lattice of three stripe families, coactivation counts and least common multiples in our own words, worked from our synthesis and the cmrb core grid.js (c21); M.-B. Moser, D. Rowland and E. Moser (2015), Place cells, grid cells, and memory, Cold Spring Harbor Perspectives in Biology (open on PubMed Central), for O\'Keefe and Dostrovsky\'s cells firing at the animal\'s current location, Hafting et al.\'s (2005) entorhinal cells whose fields form a triangular or hexagonal grid repeating over the whole space, grid scale growing from dorsal to ventral, modules of distinct scale, place fields proposed as the common peak of grids of several scales, and rat pups showing sharp place fields before strongly periodic grids; J. Kerdels and G. Peters (2018), A survey of entorhinal grid cell properties (arXiv, open), for Stensola et al.\'s (2012) 968 grid cells in 15 rats, modules in every animal, a fixed scale factor of about 1.42 (√2) between successive modules within an animal, and at most five modules per animal; Wikipedia (CC BY-SA 4.0), Grid cell, Place cell, Least common multiple; how the shown thing is built: Wikipedia (CC BY-SA 4.0), Gear train (meshing gears turn in the ratio of their teeth; with tooth counts sharing no factor, a hunting set, every tooth meets every other before a pairing repeats).',
  href: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4315928/',
  note: 'No text or figure of Conscious Mind, Resonant Brain is reproduced. Every number is computed by the cmrb core grid.js and the foundations core rf26-film.js. Measured, not ours: place and grid cells in rats, the module ratio of about 1.42 (Stensola et al. 2012, rats, within animals). Ours: the 20 cm stripes, the 100 cm boxes, the 40 cm first module, the gears\' teeth, the walk and the fields. The brain has physical structure, but no approved three-dimensional probe of it exists (js/core/reason/structure.js lists rubisco, rh and kcsa), so the dive opens none.',
});

export const CAST = Object.freeze([
  part('space', 'chalk', 'chalk', 'stripes',
    'chalk stripes 20 cm apart at 0°, 60° and 120° cross only where all three pass, at points 2s/√3 = 23.09 cm apart', 'chalk lines on a stone floor, gold beads at their crossings',
    'rf26d2.stripes', 'Real grid cells are learned and noisy; these stripes are exact and drawn by hand.'),
  part('modules', 'gear', 'iron', 'gears',
    'three iron gears on one rack are three grid periods; their marks stand up together only when the rack has moved a common multiple of their teeth', 'three iron gears on wooden stands over a brass rack',
    'rf26d2.gears', 'The gears line up exactly only because their teeth are whole numbers; real periods are not.'),
  part('coactivation', 'tile', 'gold', 'hexagons',
    'each gold bead is a point where three stripes meet, each brass bead one where two meet: 23 × 3 = 69 against 25 × 2 = 50', 'two stone boxes of chalk stripes with beads at the crossings',
    'rf26d2.hexagons', 'A learning network sums activity over time and space, not beads at points.'),
  part('a place', 'milestone', 'brass', 'place',
    'the brass ball walks the arena and leaves a mark wherever the cell would fire: one field for a place cell, a lattice for a grid cell', 'a stone arena in low walls, a brass ball, marks on the floor',
    'rf26d2.stripes', 'A rat explores at will; our ball follows a fixed loop.'),
]);

export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
void range; void clamp01; void node; void walk;

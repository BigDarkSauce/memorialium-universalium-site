/**
 * Deep dive gf23d1 of the GEB foundations (book gebf), "Tiles that interlock, and tiles no machine can judge" (plan section 4,
 * gf23 dive 1; coverage/s6.json scenes `wax` and `wang`): a wax tile pressed on a stone wall, its bottom edge bumped and the bump
 * copied by the slide onto the top edge (cement tiles are pressed in a metal mould the same way, one colour layer at a time); a
 * square cut by a half-turn curve, figure and ground in two waxes; our own four Wang tiles on the wall, and the history of the
 * domino problem (stated). Every area and every fit is computed (./gf23-values.js, wallpaper.js, js/core/geb/tiling.js).
 */
import { makeDive, indexOf, part } from '../../../dive-kit.js';
import { A as Anchor, G as Group } from '../palettes/kit.js';
import { set, lab, win, floor, txt, GROUND, clamp01, ease, range, proof, inksFor, SLATE, RED } from './gf23-kit.js';
import { keyed, T6, beats as B, fr, staged, T5 } from './gf23-play.js';
import { posted } from './gf23-sets.js';
import { turnSets } from './gf17.js';
import * as V from './gf23-values.js';
import { area } from '../../../../core/geb/tiling.js';
import { PROOFS as ALL } from './gf23-rigor.js';

export const PAT = Object.freeze({ wax: 'oooooo', colours: 'ooooo', wang: 'oooooo' });
export const MARK = Object.freeze({ wax: 'tttttt', colours: 'ttttt', wang: 'tttttt' });
const WALLV = [[-2.4, -0.45, -0.5], 6.0, fr([-2.4, -0.4, -0.3], 5.2)];
const stage = (o) => staged(o, PAT[o.id], MARK[o.id], WALLV);
export const PLAY = Object.freeze(keyed({
  id: 'gf23d1',
  title: 'Tiles that interlock, and tiles no machine can judge',
  scenes: [
    stage({
      id: 'wax', dur: 24, title: 'A bump and its copy',
      beats: B(T6, [
        { say: 'Start from a square tile and let only slides carry it to its neighbours.', concept: 'interlocking tile' },
        'Push bumps into the bottom edge: the slide up copies them on top.',
        `What one edge loses the other gains: area ${V.TILE_AREA}, as the square's.`,
        `Our run: 20 random bumpings, area 1 in ${V.DEFORM20_OK} of 20.`,
        `Without the copy the area drifts to ${V.NO_COPY_AREA}, and copies no longer fit.`,
        'Pressed again and again, the tile covers the wall without a gap.',
      ]),
    }),
    stage({
      id: 'colours', dur: 20, title: 'A figure whose ground is a figure',
      beats: B(T5, [
        { say: 'Cut a square by a curve that a half turn about its centre keeps.', concept: 'figure and ground' },
        `Figure and ground are one shape: each ${V.FG_HALF} of the cell.`,
        { say: 'In two colours, the half turn swaps figure and ground: colour-reversing.', concept: 'colour-reversing symmetry' },
        'When a move swaps colours, colour-keeping moves form a subgroup of index 2.',
        'Stated: 46 two-colour groups, as index-2 pairs; Heesch and Kienzle: 28 tile types.',
      ]),
    }),
    {
      ...stage({
        id: 'wang', dur: 24, title: 'Tiles that compute',
        beats: B(T6, [
          { say: 'Wang tiles: squares with coloured edges; neighbours must match; no turning.', concept: 'Wang tiles' },
          'Our four tiles fit in a two-by-two block that repeats.',
          'Wang, 1961, guessed: tiles that tile at all can tile periodically.',
          'Berger, 1966: a machine\'s tiles cover the plane exactly when it never halts.',
          { say: 'So whether tiles tile is undecidable, like halting (episode 16); aperiodic sets exist.', concept: 'aperiodic tiling' },
          '2023: one shape, the hat with its mirror image, tiles only aperiodically.',
        ]),
      }),
      model: 'our own four tiles, not Berger\'s',
    },
  ],
}));
export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'Standard mathematics in our own words; read before the design: D. Smith, J. S. Myers, C. S. Kaplan and C. Goodman-Strauss, "An aperiodic monotile" (arXiv 2303.10798, 2023: the hat, a polykite, tiles only non-periodically; proofs by substitution of metatiles and by a computer-assisted combinatorial argument); C. S. Kaplan, "Isohedral tiles, tilings and notations" (isohedral.ca: the 28 Heesch-Kienzle types of asymmetric tiles, 1963, against Grünbaum and Shephard\'s 93 isohedral types); Wikipedia, "Wang tile" (edges must match, no turning; Wang\'s 1961 conjecture would make tiling decidable; Berger 1966 encodes Turing machines, an aperiodic set of 20,426 tiles; Jeandel and Rao: 11 tiles in 4 colours) and "Einstein problem" (the hat tiles aperiodically only together with its mirror image; the spectre needs no mirror image); the York colour-symmetry notes (46 black-and-white plane groups); on how the thing shown is built: Wikipedia, "Cement tile" (made by hand one at a time in a metal mould, a colour layer pressed into the surface)',
  href: 'https://arxiv.org/abs/2303.10798',
  note: 'No text or figure of Gödel, Escher, Bach is reproduced, and no tiling of Escher\'s: our tiles show the principle, not the print. Areas are computed by the shoelace formula (js/core/geb/tiling.js, wallpaper.js); our run of 20 random bumpings tests the slide-and-copy rule, which is proved on paper (the copy adds above what the bump removes below). Our four Wang tiles are our own model; Berger\'s theorem, the counts 46 and 28, and the hat are stated with their sources, not demonstrated.',
});
export const ANCHORS = Group('Tile workshop', Anchor('mould', 'a metal frame that gives each tile its shape'));
export const CAST = Object.freeze([
  part('the interlocking tile', 'wax', 'wax', 'wax',
    'the wax tile\'s bump below is copied by the slide on the edge above, so the tile keeps its area and its copies fit', 'a wax tile pressed on a stone wall, its bumps growing, the counters of its area beside it',
    'gf23d1.wax', 'Wax would bulge wherever it was pushed; the tile keeps its area only because the copy above is exact.'),
  part('figure and ground', 'stencil', 'wax', 'colours',
    'the dark wax figure turned half round lands on the pale ground: the colour-reversing half turn', 'a square of two waxes, figure and ground, in a stone frame',
    'gf23d1.colours', 'Our tile, not Escher\'s: the principle, not the print; a drawing has a style the group does not record.'),
  part('Wang tiles', 'stone', 'stone', 'wang',
    'stone tiles with coloured edges are set on the wall only where every edge meets its own colour', 'square stone tiles made of four coloured triangles, set on a wall',
    'gf23d1.wang', 'A wall of tiles is finite; the theorem is about the whole plane, where no finite search can settle every set.'),
  part('the slide that copies', 'mould', 'brass', 'wax',
    'the brass mould frames the unit square the tile must keep: one slide up of the frame lands its bottom edge on its top edge', 'a brass frame round the wax tile on the wall',
    'gf23d1.wax', 'A real mould is rigid and its edges straight; the bumps here leave the frame, and only the slide keeps them in step.'),
]);
export const PROOFS = Object.freeze({ 'gf23d1.wax': ALL['gf23d1.wax'], 'gf23d1.colours': ALL['gf23d1.colours'], 'gf23d1.wang': ALL['gf23d1.wang'] });

// ================================================ sets ===================================================================
const slateAt = (id, lines, l, times, froms, lights) => proof(`${id}-pf`, SLATE, lines, { h: 0.15, froms, inks: inksFor(l, times, lights) });
const shotAt = (l, times = T6) => Math.max(0, times.filter((t) => l >= t).length - 1);
export const WALL = Object.freeze({ x: -2.6, y: GROUND + 1.45, z: -0.8, w: 4.6, h: 2.7 });
const FACE = WALL.z + 0.05 + 0.05;
const wall = (id) => [
  { id: `${id}-wall`, kind: 'slab', material: 'stone', channel: 1, tint: '#3a3632', pos: [WALL.x, WALL.y, WALL.z], size: [WALL.w, WALL.h, 0.1], g: 160, float: 'a wall slab on its footing' },
  { id: `${id}-footing`, kind: 'slab', material: 'stone', channel: 1, tint: '#4a4540', pos: [WALL.x, (GROUND + WALL.y - WALL.h / 2) / 2, WALL.z], size: [WALL.w + 0.2, WALL.y - WALL.h / 2 - GROUND, 0.4], g: 40 },
];
/** A wax tile (outline in tile units, 0..1) on the wall at [cx, cy], s world units per tile unit. */
const waxTile = (id, pts, cx, cy, s, tint, o = {}) => ({ id: `${id}-tile`, kind: 'extrude', material: 'wax', channel: 2, tint, pos: [cx, cy, FACE + (o.dz ?? 0)], outline: V.C.ccw(pts.map(([x, y]) => [(x - 0.5) * s, (y - 0.5) * s])), depth: 0.04, bevel: 0.004, g: 60, ...(o.alpha !== undefined ? { alpha: o.alpha } : {}) });
const mould = (id, cx, cy, s) => { const h = s / 2 + 0.06; return { id: `${id}-mould`, kind: 'tubes', material: 'brass', channel: 1, straight: true, paths: [[[cx - h, cy - h, FACE + 0.06], [cx + h, cy - h, FACE + 0.06], [cx + h, cy + h, FACE + 0.06], [cx - h, cy + h, FACE + 0.06], [cx - h, cy - h, FACE + 0.06]]], thick: 0.02, g: 40, float: 'the mould\'s frame held on the wall' }; };
const TX = -3.5; const TY = WALL.y + 0.05; const TS = 1.25;
const COUNT_X = -1.4;
const waxSet = set('wx', (l) => { const k = shotAt(l); const u = k === 0 ? 0 : ease(clamp01((l - 4.9) / 2.4));
  const pts = k === 4 ? V.W.deformTile(V.bumped(1), { copy: false }) : V.TILE(u);
  const a = area(pts);
  return [
    floor('wx-floor'), ...wall('wxw'),
    ...(k < 5 ? [waxTile('wxt', pts, TX, TY, TS, k === 4 ? '#b07a4a' : '#d8b878'), mould('wxm', TX, TY, TS),
      ...posted('wxc', COUNT_X, [`tile area ${V.fmt(a, 3)}`, `square    ${V.SQUARE_AREA}`], { y: GROUND + 1.3, z: 0.1, h: 0.16, inks: [Math.abs(a - 1) < 1e-9 ? 'gold' : 'rust', 'chalk'] })] : []),
    ...(k === 5 ? range(9).map((i) => { const m = i % 3; const n = Math.floor(i / 3); return waxTile(`wxf${i}`, V.TILE(1), -3.0 + (m - 1) * 0.8, WALL.y + 0.1 + (n - 1) * 0.8, 0.8, (m + n) % 2 ? '#d8b878' : '#a8783e', { alpha: win(l, 20.6 + 0.12 * i, 21.0 + 0.12 * i) }); }) : []),
  ];
}, (l) => { const k = shotAt(l); return [
  lab('cp', 'the slide up copies the bumps', [TX, TY + TS / 2 + 0.35, FACE + 0.2], { tone: 'gold', size: 'xs', alpha: k >= 1 && k <= 3 ? 1 : 0 }),
  lab('nc', 'no copy on top', [TX, TY + TS / 2 + 0.35, FACE + 0.2], { tone: 'ember', size: 'xs', alpha: k === 4 ? 1 : 0 }),
]; });

const FGX = -3.4; const FGY = WALL.y; const FGS = 1.3;
const fgPts = (pts, s, turn) => pts.map(([x, y]) => { const u = (x - 0.5) * s; const v = (y - 0.5) * s; const t = Math.PI * turn; return [u * Math.cos(t) - v * Math.sin(t), u * Math.sin(t) + v * Math.cos(t)]; });
const cellPieces = (id, cx, cy, s, turn = 0, o = {}) => [
  { id: `${id}-ground`, kind: 'extrude', material: 'wax', channel: 2, tint: '#e8dcc0', pos: [cx, cy, FACE], outline: V.C.ccw(fgPts(V.FG_SHAPES.ground, s, 0)), depth: 0.03, bevel: 0, g: 50, ...o },
  { id: `${id}-figure`, kind: 'extrude', material: 'wax', channel: 2, tint: '#8a4a26', pos: [cx, cy, FACE + 0.04 + 0.12 * Math.sin(Math.PI * clamp01(turn))], outline: V.C.ccw(fgPts(V.FG_SHAPES.figure, s, ease(clamp01(turn)))), depth: 0.03, bevel: 0, g: 50, ...(turn > 0.001 && turn < 0.999 ? { float: 'the figure lifted and turned over its ground' } : {}), ...o },
];
const coloursSet = set('co', (l) => { const k = shotAt(l, T5); const turn = k === 2 ? clamp01((l - 9.0) / 1.8) : 0;
  return [
    floor('co-floor'), ...wall('cow'), ...cellPieces('coc', FGX, FGY, FGS, turn),
    ...(k >= 3 ? range(9).flatMap((i) => { const m = i % 3; const n = Math.floor(i / 3); return cellPieces(`cot${i}`, -1.6 + (m - 1) * 0.62, WALL.y + (n - 1) * 0.62, 0.62); }) : []),
    ...(k === 1 ? posted('coa', -1.4, [`figure ${V.FG_HALF} of the cell`, `ground ${V.fmt(V.FG.groundArea / V.FG.cellArea, 3)} of the cell`], { y: GROUND + 1.3, z: 0.1, h: 0.16, inks: ['gold', 'chalk'] }) : []),
  ];
}, (l) => { const k = shotAt(l, T5); return [
  lab('h', 'half turn about the centre', [FGX, FGY + FGS / 2 + 0.35, FACE + 0.2], { tone: 'gold', size: 'xs', alpha: k === 2 ? 1 : 0 }),
  lab('brk', 'our tile, not Escher\'s: the principle, not the print', [WALL.x, WALL.y + WALL.h / 2 + 0.3, FACE], { tone: 'ember', size: 'xs', alpha: k >= 3 ? 1 : 0 }),
]; });

const WC = ['#a8402a', '#3f6aa8', '#3f8a5a'];
/** One Wang tile at [cx, cy], side s: four triangles meeting at its centre, coloured N, E, S, W. */
const wangTile = (id, t, cx, cy, s, o = {}) => { const h = s / 2 - 0.01; const corner = [[-h, h], [h, h], [h, -h], [-h, -h]];
  return [0, 1, 2, 3].map((e) => ({ id: `${id}-e${e}`, kind: 'extrude', material: 'stone', channel: 2, tint: WC[V.C.WANG[t][e]], pos: [cx, cy, FACE + (o.dz ?? 0)], outline: V.C.ccw([[0, 0], corner[e], corner[(e + 1) % 4]].map(([x, y]) => [x * 0.97, y * 0.97])), depth: 0.03, bevel: 0.003, g: 10, ...(o.alpha !== undefined ? { alpha: o.alpha } : {}) })); };
const WX = -3.5; const WS = 0.48;
const HISTORY = [['Wang, 1961:', 'tiling would be decidable', 'if tiles tile periodically'], ['Berger, 1966: undecidable;', 'an aperiodic set', 'of 20,426 tiles'], ['Berger, 1966: undecidable;', 'Jeandel and Rao, 2015:', '11 tiles, 4 colours'], ['2023: the hat', '(with its mirror image);', 'the spectre needs none']];
const wangSet = set('wg', (l) => { const k = shotAt(l);
  return [
    floor('wg-floor'), ...wall('wgw'),
    ...(k === 0 ? range(4).flatMap((t) => wangTile(`wgs${t}`, t, WX - 0.9 + t * 0.62, WALL.y, WS)) : range(16).flatMap((i) => { const r = Math.floor(i / 4); const c = i % 4; return wangTile(`wgp${i}`, V.WANG_PATCH[r][c], WX - 0.75 + c * WS, WALL.y + 0.75 - r * WS, WS, { alpha: k === 1 ? win(l, 4.9 + 0.15 * i, 5.3 + 0.15 * i) : 1 }); })),
    ...(k >= 2 ? posted(`wgh${Math.min(3, k - 2)}`, -1.1, HISTORY[Math.min(3, k - 2)], { y: GROUND + 1.35, z: 0.1, h: 0.12, inks: ['gold', 'chalk', 'chalk'] }) : []),
  ];
}, (l) => { const k = shotAt(l); return [
  lab('four', 'our four tiles', [WX, WALL.y + 0.55, FACE + 0.2], { tone: 'light', size: 'xs', alpha: k === 0 ? 1 : 0 }),
  lab('blk', 'the 2-by-2 block repeats', [WX, WALL.y + 1.2, FACE + 0.2], { tone: 'gold', size: 'xs', alpha: k === 1 ? win(l, 7.4, 7.8) : 0 }),
]; });

export const SETS = turnSets(PLAY, { wax: waxSet, colours: coloursSet, wang: wangSet }, PAT);
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
export { txt, RED };

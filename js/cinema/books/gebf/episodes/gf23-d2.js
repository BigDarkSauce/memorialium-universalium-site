/**
 * Deep dive gf23d2 of the GEB foundations (book gebf), "Friezes, crystals and the limits of classification" (plan section 4,
 * gf23 dive 2; coverage/s6.json scenes `penrose` and `ribbons`): Penrose kites and darts set as a stone mosaic (tesserae bedded in
 * a stone panel), their inflation counts; seven ribbons hung from a brass rail, one for each frieze group, their marks made by the
 * group and read back from the marks alone; a cube of salt under a glass lens, the crystallographic restriction in space and what
 * classification leaves out. Every count is computed (./gf23-values.js, gf23-cinema.js).
 */
import { makeDive, indexOf, part } from '../../../dive-kit.js';
import { A as Anchor, G as Group } from '../palettes/kit.js';
import { set, lab, win, floor, txt, GROUND, clamp01, ease, range, kerb, RED } from './gf23-kit.js';
import { keyed, T6, T5, beats as B, fr, staged } from './gf23-play.js';
import { posted, KITES } from './gf23-sets.js';
import { turnSets } from './gf17.js';
import * as V from './gf23-values.js';
import { PROOFS as ALL } from './gf23-rigor.js';

const C = V.C;
export const PAT = Object.freeze({ penrose: 'oooooo', ribbons: 'oooooo', crystals: 'ooooo' });
export const MARK = Object.freeze({ penrose: 'tttttt', ribbons: 'tttttt', crystals: 'ttttt' });
const PENV = [[-2.0, -0.5, -0.5], 6.4, [fr([-3.0, -0.4, -0.5], 4.2), fr([-3.0, -0.4, -0.5], 4.2), fr([-3.0, -0.4, -0.5], 4.2), fr([-1.9, -0.4, -0.3], 5.4)]];
const RIBV = [[-2.3, -0.95, -0.3], 7.6, [fr([-2.9, -0.3, -0.3], 5.0), fr([-4.1, -0.3, -0.3], 2.4), fr([-1.3, -0.3, -0.3], 2.4), fr([-2.95, -0.6, 0.0], 4.8), fr([-2.95, -0.6, 0.0], 4.8), fr([-2.45, -0.3, -0.3], 6.0)]];
const CRYV = [[-2.0, -0.6, 0], 6.2, [fr([-2.6, -0.5, 0], 4.2), fr([-0.5, -0.5, 0], 3.0), fr([-1.85, -0.5, 0], 5.8), fr([-0.5, -0.5, 0], 3.2), fr([-1.85, -0.5, 0], 5.8)]];
const st = (o, spec) => staged(o, PAT[o.id], MARK[o.id], spec);
export const PLAY = Object.freeze(keyed({
  id: 'gf23d2',
  title: 'Friezes, crystals and the limits of classification',
  scenes: [
    st({
      id: 'penrose', dur: 24, title: 'Kites and darts',
      beats: B(T6, [
        { say: 'Penrose\'s kites and darts: matching rules forbid every repeating arrangement.', concept: 'Penrose tiling' },
        'No slides means no lattice, so the restriction does not apply.',
        'Five kites meet in a sun: 5 × 72° = 360°, fivefold order.',
        'Inflation: a kite yields 2 kites and a dart; a dart, one of each.',
        `From one kite, 10 steps give ${V.PEN10.kites} kites, ${V.PEN10.darts} darts: ratio ${V.PEN_RATIO}, nearing φ.`,
        'Shechtman, 1982: tenfold electron diffraction from a real alloy; Nobel Prize 2011.',
      ]),
    }, PENV),
    st({
      id: 'ribbons', dur: 24, title: 'Seven ribbons',
      beats: B(T6, [
        { say: 'A frieze repeats along one line; its group is one of seven.', concept: 'frieze groups' },
        'Moves: slides, half turns, mirrors across, the mirror along, glides along.',
        'Mirrors across and along together force a half turn: the choices are not free.',
        `Conway's names: ${V.FRIEZES.join(', ')}.`,
        '∞ costs 1 off mirrors, ½ on them: every frieze sums to 2.',
        'Our check reads each ribbon\'s group back from its marks: 7 of 7.',
      ]),
    }, RIBV),
    st({
      id: 'crystals', dur: 20, title: 'Salt and what it does not say',
      beats: B(T5, [
        'In space the trace is 1 + 2cos θ: the same five orders survive.',
        { say: 'Stated: 230 space groups (219 if mirror pairs merge); 32 point groups.', concept: 'space groups' },
        'X-rays scattered by a crystal make a pattern of spots: a lattice too.',
        'Noether, 1918: each continuous symmetry of a system\'s action gives a conserved quantity.',
        'Same group, different picture: a classification forgets motif, style and making.',
      ]),
    }, CRYV),
  ],
}));
export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'Standard mathematics and physics in our own words; read before the design: T. W. Judson, "Abstract Algebra: Theory and Applications" (open textbook, GFDL, LibreTexts), section 12.2 and its historical note (point groups of wallpaper groups of order 1, 2, 3, 4, 6; 230 space groups in three dimensions, 4783 in four); Wikipedia, "Penrose tiling" (kite 72, 72, 72, 144 degrees and dart 36, 72, 36, 216; matching rules; the substitution matrix (2 1; 1 1), Fibonacci counts, the kite-to-dart ratio near the golden ratio; no translational symmetry, local fivefold symmetry), "Frieze group" (the seven groups, their orbifold names, why there are seven), "Quasicrystal" (Shechtman 1982, tenfold diffraction in a rapidly cooled aluminium-manganese alloy, doubted at first, Nobel Prize in Chemistry 2011) and "Crystallographic restriction theorem" (the trace in three dimensions, 1 + 2cos θ); checked in the review of the captions: Wikipedia, "Space group" (219 types, or 230 if chiral copies count apart; Fedorov and Schoenflies 1891; 32 point groups); on how the thing shown is built: Wikipedia, "Mosaic" (tesserae of stone or glass set into a bed of mortar)',
  href: 'https://en.wikipedia.org/wiki/Frieze_group',
  note: 'No text or figure of Gödel, Escher, Bach is reproduced. The inflation counts are computed (wallpaper.penroseCounts) and shown as a ratio of counts, rounded half up, nearing the golden ratio; the ribbons are made by our rules and read back by our own check (gf23-cinema.friezeOf); that there are exactly seven frieze groups and 230 space groups, Shechtman\'s observation and Noether\'s theorem are stated with their sources. The tenfold spots are our sketch, not a measured pattern.',
});
export const ANCHORS = Group('Crystal cabinet', Anchor('salt', 'a cube of salt whose atoms stand in a lattice'), Anchor('lens', 'a glass that shows the small order of a crystal'));
export const CAST = Object.freeze([
  part('friezes', 'ribbon', 'thread', 'ribbons',
    'each ribbon carries marks made by one frieze group; the group is read back from the marks alone', 'seven thread ribbons hung from a brass rail, gold marks stitched on them',
    'gf23d2.ribbons', 'Two ribbons with the same signature but different motifs: same group, different picture.'),
  part('aperiodic order', 'mosaic', 'stone', 'penrose',
    'stone kites and darts bedded in a panel: fivefold order round a point, with no slide that maps the mosaic onto itself', 'a stone mosaic of kites and darts in a panel on its foot',
    'gf23d2.penrose', 'A mosaic is a finite patch; the claim that no arrangement repeats is about the whole infinite tiling.'),
  part('crystals in space', 'salt', 'stone', 'crystals',
    'the stone balls of the salt cube stand in a lattice; a quarter turn about its axis keeps it, an eighth turn does not', 'a cube of stone balls in two colours on a plinth, under a glass lens',
    'gf23d2.crystals', 'Real salt has flaws and edges; the lattice is the ideal crystal, infinite in every direction.'),
  part('looking at a lattice', 'lens', 'glass', 'crystals',
    'the glass lens stands for looking closely: what it shows of the salt is its lattice and the turns that keep it', 'a glass lens on a brass stand in front of the salt cube',
    'gf23d2.crystals', 'No lens shows atoms; X-rays see the lattice only through the spots it scatters, never as a picture.'),
]);
export const PROOFS = Object.freeze({ 'gf23d2.ribbons': ALL['gf23d2.ribbons'], 'gf23d2.penrose': ALL['gf23d2.penrose'], 'gf23d2.crystals': ALL['gf23d2.crystals'] });

// ================================================ sets ===================================================================
const shotAt = (l, times = T6) => Math.max(0, times.filter((t) => l >= t).length - 1);
const PAN = Object.freeze({ x: -3.0, y: GROUND + 1.45, z: -0.6, w: 3.6, h: 2.2 });
const PFACE = PAN.z + 0.04 + 0.05;
const pan = (id) => [
  { id: `${id}-bed`, kind: 'slab', material: 'stone', channel: 1, tint: '#34302c', pos: [PAN.x, PAN.y, PAN.z], size: [PAN.w, PAN.h, 0.08], g: 120, float: 'a mosaic bed on its footing' },
  { id: `${id}-footing`, kind: 'slab', material: 'stone', channel: 1, tint: '#4a4540', pos: [PAN.x, (GROUND + PAN.y - PAN.h / 2) / 2, PAN.z], size: [PAN.w + 0.2, PAN.y - PAN.h / 2 - GROUND, 0.4], g: 40 },
];
const DART = [[0, 0], [C.PHI * Math.cos(Math.PI / 5), C.PHI * Math.sin(Math.PI / 5)], [1, 0], [C.PHI * Math.cos(Math.PI / 5), -C.PHI * Math.sin(Math.PI / 5)]];
const DARTS = range(5).map((i) => { const t = (2 * Math.PI * i) / 5 + Math.PI / 2; return DART.map(([x, y]) => [x * Math.cos(t) - y * Math.sin(t), x * Math.sin(t) + y * Math.cos(t)]); });
const tess = (id, polys, c, s, tints, o = {}) => polys.map((p, i) => ({ id: `${id}-t${i}`, kind: 'extrude', material: 'stone', channel: 2, tint: tints[i % tints.length], pos: [c[0], c[1], PFACE], outline: C.ccw(p.map(([x, y]) => [x * s * 0.9, y * s * 0.9])), depth: 0.03, bevel: 0.004, g: 24, ...(o.alpha !== undefined ? { alpha: o.alpha } : {}) }));
const SUN_C = [-3.9, PAN.y + 0.05]; const STAR_C = [-2.1, PAN.y + 0.05]; const PS = 0.5;
const KT = ['#e0a868', '#6a3a1e']; const DT = ['#9ac0e8', '#2a4472'];
/** Ten spots on two rings: our sketch of a tenfold diffraction pattern. */
const SPOTS = [...range(10).map((i) => [0.35 * Math.cos((Math.PI * i) / 5), 0.35 * Math.sin((Math.PI * i) / 5)]), ...range(10).map((i) => [0.62 * Math.cos((Math.PI * (i + 0.5)) / 5), 0.62 * Math.sin((Math.PI * (i + 0.5)) / 5)]), [0, 0]];
const penSet = set('pe', (l) => { const k = shotAt(l); const step = k === 4 ? Math.min(10, Math.floor(clamp01((l - 16.9) / 2.6) * 10.999)) : 10; const row = V.PEN[step];
  return [
    floor('pe-floor'), ...pan('pep'),
    ...tess('pek', KITES, SUN_C, PS, KT), ...tess('ped', DARTS, STAR_C, PS, DT),
    ...(k === 3 ? posted('pei', -0.8, ['kite → 2 kites + 1 dart', 'dart → 1 kite + 1 dart', 'matrix (2 1 | 1 1)'], { y: GROUND + 1.3, z: 0.1, h: 0.15, inks: ['gold', 'gold', 'chalk'] }) : []),
    ...(k === 4 ? posted('pec', -0.8, [`step ${step}`, `kites ${row.kites}`, `darts ${row.darts}`, `ratio ${row.ratio === null ? '-' : V.fmt(row.ratio, 3)}`], { y: GROUND + 1.35, z: 0.1, h: 0.15, inks: ['chalk', 'gold', 'gold', 'gold'] }) : []),
    ...(k === 5 ? [{ id: 'pes-plate', kind: 'disc', material: 'stone', channel: 1, tint: '#141414', pos: [-0.4, GROUND + 1.25, 0.1], radius: 0.8, thick: 0.05, g: 80, float: 'a dark plate on its stand' },
      { id: 'pes-stand', kind: 'bar', material: 'iron', channel: 1, tint: '#4a4f57', a: [-0.4, GROUND, 0.02], b: [-0.4, GROUND + 0.46, 0.02], thick: 0.05, g: 14 },
      { id: 'pes-spots', kind: 'spheres', material: 'glass', channel: 2, tint: '#eaf6ff', points: SPOTS.map(([x, y]) => [-0.4 + x, GROUND + 1.25 + y, 0.17]), radius: 0.045, g: 6 * SPOTS.length, float: 'spots on the plate' }] : []),
  ];
}, (l) => { const k = shotAt(l); return [
  lab('sun', 'sun: five kites', [SUN_C[0], PAN.y + PAN.h / 2 + 0.2, PAN.z], { tone: k === 2 ? 'gold' : 'light', size: 'xs' }),
  lab('star', 'star: five darts', [STAR_C[0], PAN.y + PAN.h / 2 + 0.2, PAN.z], { tone: 'light', size: 'xs' }),
  lab('brk', 'no slides here: the theorem does not apply', [PAN.x, PAN.y + PAN.h / 2 + 0.5, PAN.z], { tone: 'ember', size: 'xs', alpha: k === 1 ? 1 : 0 }),
  lab('sk', 'tenfold spots: our sketch', [-0.4, GROUND + 2.25, 0.1], { tone: 'light', size: 'xs', alpha: k === 5 ? 1 : 0 }),
]; });

// ---- ribbons ----
export const RIB = Object.freeze({ top: GROUND + 2.55, len: 1.9, w: 0.38, P: 0.44, A: 0.95, xs: Object.freeze(range(7).map((i) => -4.7 + 0.62 * i)), pair: Object.freeze([-0.75, -0.15]) });
const FLAG = [[0.04, 0.03], [0.3, 0.03], [0.3, 0.075], [0.12, 0.075], [0.12, 0.16], [0.04, 0.16]];
const HOOK = [[0.05, 0.03], [0.24, 0.03], [0.24, 0.16], [0.18, 0.16], [0.18, 0.08], [0.05, 0.08]];
/** The marks of a ribbon at x: the motif copied by the group's rules over four periods, in world points. */
export const ribbonMarks = (x, sig, motif) => C.friezeCopies(sig, motif, 4).map((poly) => poly.map(([u, v]) => [x + v * RIB.A, RIB.top - 0.12 - u * RIB.P, 0.02]));
const ribbon = (id, x, sig, motif, o = {}) => [
  { id: `${id}-band`, kind: 'band', material: 'thread', channel: 1, tint: o.tint ?? '#2f4a6a', path: [[x, RIB.top, 0], [x, RIB.top - RIB.len, 0]], width: RIB.w, flat: true, g: 60, float: 'a ribbon hung from the rail' },
  { id: `${id}-marks`, kind: 'tubes', material: 'brass', channel: 2, tint: '#e8c060', straight: true, paths: ribbonMarks(x, sig, motif).map((p) => [...p, p[0]]).map((p) => p.map(([a, b, c]) => [a, b, c + 0.012])), thick: 0.012, g: 40, float: 'marks stitched on the ribbon' },
];
const rail = (id) => [
  { id: `${id}-rail`, kind: 'bar', material: 'brass', channel: 1, a: [-5.15, RIB.top + 0.03, 0], b: [0.25, RIB.top + 0.03, 0], thick: 0.04, g: 40 },
  ...[-5.15, 0.25].map((x, i) => ({ id: `${id}-post${i}`, kind: 'bar', material: 'iron', channel: 1, tint: '#4a4f57', a: [x, GROUND, 0], b: [x, RIB.top + 0.03, 0], thick: 0.05, g: 16 })),
];
const ribSet = set('rb', (l) => { const k = shotAt(l);
  return [
    floor('rb-floor'), ...rail('rbr'),
    ...V.FRIEZES.flatMap((sig, i) => ribbon(`rb${i}`, RIB.xs[i], sig, FLAG)),
    ...(k >= 3 ? kerb('rbk', -5.0, -0.95, 0.5, V.FRIEZES.map((sig, i) => [RIB.xs[i], sig, k >= 4 ? 'gold' : 'chalk']), { h: 0.15 }) : []),
    ...(k === 5 ? [...ribbon('rbp0', RIB.pair[0], '22∞', FLAG, { tint: '#6a2f2f' }), ...ribbon('rbp1', RIB.pair[1], '22∞', HOOK, { tint: '#6a2f2f' })] : []),
  ];
}, (l) => { const k = shotAt(l); return [
  lab('h', 'hop: slides only', [RIB.xs[0], RIB.top + 0.25, 0], { tone: 'gold', size: 'xs', alpha: k === 1 ? 1 : 0 }),
  lab('g', 'step: a glide', [RIB.xs[1], RIB.top - RIB.len - 0.2, 0.2], { tone: 'gold', size: 'xs', alpha: k === 1 ? 1 : 0 }),
  lab('f', 'mirrors both ways force half turns', [RIB.xs[6], RIB.top + 0.25, 0], { tone: 'gold', size: 'xs', alpha: k === 2 ? 1 : 0 }),
  lab('brk', 'same group, different picture', [-1.1, RIB.top + 0.25, 0], { tone: 'ember', size: 'xs', alpha: k === 5 ? 1 : 0 }),
]; });

// ---- crystals ----
const CUBE = Object.freeze({ x: -3.3, y: GROUND + 1.25, z: 0.0, a: 0.34 });
const salt = (id, turn) => { const pts = [[], []]; for (const i of [-1, 0, 1]) for (const j of [-1, 0, 1]) for (const k of [-1, 0, 1]) { const t = turn; const x = i * Math.cos(t) - k * Math.sin(t); const z = i * Math.sin(t) + k * Math.cos(t); pts[(i + j + k + 3) % 2].push([CUBE.x + x * CUBE.a, CUBE.y + j * CUBE.a, CUBE.z + z * CUBE.a]); }
  return [
    { id: `${id}-plinth`, kind: 'slab', material: 'stone', channel: 1, tint: '#4a4540', pos: [CUBE.x, (GROUND + CUBE.y - 1.6 * CUBE.a) / 2, CUBE.z], size: [0.7, CUBE.y - 1.6 * CUBE.a - GROUND, 0.7], g: 40 },
    { id: `${id}-na`, kind: 'spheres', material: 'stone', channel: 2, tint: '#e8e4dc', points: pts[0], radius: 0.11, g: 6 * pts[0].length, float: 'balls held in the lattice' },
    { id: `${id}-cl`, kind: 'spheres', material: 'stone', channel: 2, tint: '#4e7a52', points: pts[1], radius: 0.15, g: 6 * pts[1].length, float: 'balls held in the lattice' },
    { id: `${id}-hold`, kind: 'bar', material: 'brass', channel: 1, a: [CUBE.x, CUBE.y - 1.6 * CUBE.a, CUBE.z], b: [CUBE.x, CUBE.y - CUBE.a - 0.15, CUBE.z], thick: 0.03, g: 8 },
  ]; };
const lens = (id) => [
  { id: `${id}-stand`, kind: 'bar', material: 'brass', channel: 1, a: [-2.25, GROUND, 0.6], b: [-2.25, GROUND + 1.05, 0.6], thick: 0.035, g: 14 },
  { id: `${id}-glass`, kind: 'lens', material: 'glass', channel: 2, tint: '#dff2f8', pos: [-2.25, GROUND + 1.35, 0.6], rot: [0, -0.6, 0], radius: 0.3, thick: 0.05, g: 40, float: 'the lens held in its brass stand' },
];
const crySet = set('cr', (l) => { const k = shotAt(l, T5); const turn = k === 0 ? (Math.PI / 2) * ease(clamp01((l - 1.8) / 1.6)) : 0;
  return [
    floor('cr-floor'), ...salt('crs', turn), ...lens('crl'),
    ...(k === 1 ? posted('cra', -0.5, ['230 space groups (Fedorov,', 'Schoenflies, 1891), stated;', '219 if mirror pairs merge;', '32 point groups'], { y: GROUND + 1.3, z: 0.0, h: 0.14, inks: ['gold', 'chalk', 'chalk', 'gold'] }) : []),
    ...(k === 2 ? [{ id: 'crx-plate', kind: 'slab', material: 'stone', channel: 1, tint: '#141414', pos: [-1.0, GROUND + 1.25, -0.2], size: [1.1, 1.1, 0.05], g: 60, float: 'a dark plate on its stand' },
      { id: 'crx-stand', kind: 'bar', material: 'iron', channel: 1, tint: '#4a4f57', a: [-1.0, GROUND, -0.25], b: [-1.0, GROUND + 0.7, -0.25], thick: 0.05, g: 14 },
      { id: 'crx-spots', kind: 'spheres', material: 'glass', channel: 2, tint: '#eaf6ff', points: range(25).map((i) => [-1.0 + ((i % 5) - 2) * 0.2, GROUND + 1.25 + (Math.floor(i / 5) - 2) * 0.2, -0.13]), radius: 0.035, g: 150, float: 'spots on the plate' }] : []),
    ...(k === 3 ? posted('crn', -0.5, ['time shift: energy', 'space shift: momentum', 'turning: angular momentum'], { y: GROUND + 1.3, z: 0.0, h: 0.14, inks: ['gold', 'gold', 'gold'] }) : []),
    ...(k === 4 ? [...ribbon('crp0', -1.3, '22∞', FLAG, { tint: '#6a2f2f' }), ...ribbon('crp1', -0.6, '22∞', HOOK, { tint: '#6a2f2f' }), { id: 'crq-rail', kind: 'bar', material: 'brass', channel: 1, a: [-1.7, RIB.top + 0.03, 0], b: [-0.2, RIB.top + 0.03, 0], thick: 0.04, g: 20 }, ...[-1.7, -0.2].map((x, i) => ({ id: `crq-post${i}`, kind: 'bar', material: 'iron', channel: 1, tint: '#4a4f57', a: [x, GROUND, 0], b: [x, RIB.top + 0.03, 0], thick: 0.05, g: 16 }))] : []),
  ];
}, (l) => { const k = shotAt(l, T5); return [
  lab('q', 'a quarter turn keeps the lattice', [-2.7, CUBE.y + 0.75, CUBE.z], { tone: 'gold', size: 'xs', alpha: k === 0 ? 1 : 0 }),
  lab('x', 'a lattice of spots (sketch)', [-1.0, GROUND + 2.0, -0.2], { tone: 'light', size: 'xs', alpha: k === 2 ? 1 : 0 }),
  lab('brk', 'both 22∞: one group, two motifs', [-1.5, RIB.top + 0.25, 0], { tone: 'ember', size: 'xs', alpha: k === 4 ? 1 : 0 }),
]; });

export const SETS = turnSets(PLAY, { penrose: penSet, ribbons: ribSet, crystals: crySet }, PAT);
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
export { txt, RED, win };

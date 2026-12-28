/**
 * Deep dive rf24d2 of the CMRB foundations (book cmrbf), "Fusing, hiding and rivalling" (plan section 4, rf24 dive 2;
 * coverage/s6.json ch24.E.1-E.3), branching from rf24's scene `merge`. Two Gaussian dunes of sand stand for the two eyes'
 * filtered images of one feature: close, they make one hill (fusion); past twice their width, two summits (double vision).
 * Scenes: dunes (the fusion limit D = 2σ derived from the midpoint's curvature), panum (measured fusion ranges for blurred edges,
 * Georgeson and Wallis 2014, against our dunes), fence (the strip one eye sees alone, ray traced, and da Vinci stereopsis run by
 * the cmrb model), bells (rivalry by competition and fatigue, our toy). The narration is ours.
 */
import { makeDive, indexOf, part } from '../../../dive-kit.js';
import { set, floor, txt, TOP, range, plotBoard, curve, bars, baseLine, bP, planMapZ, wallZ, beam, post, dune, bell, fenceX, EYE_TINT } from './rf24-kit.js';
import { slate } from './rf07-sets.js';
import { keyed as kd } from './rf06-play.js';
import { fr } from './rf01-play.js';
import { gateLabelsBy as gl } from './rf20-play.js';
import { beatOf } from './rf14-sets.js';
import { T5, T6, deskCam, staged, phonePat, SLATEP } from './rf24-play.js';
import { sayT, gold, boardLab, objLab, SL } from './rf24-sets.js';
import * as V from './rf24-values.js';

export { PROOFS } from './rf24-rigor.js';
const fmt = V.fmt; const I = V.I; const F = V.F; const S = V.S;
const cl = (x, a, b) => Math.min(b, Math.max(a, x));
const ease = (u) => { const v = cl(u, 0, 1); return v * v * (3 - 2 * v); };

// ---- the screenplay ---------------------------------------------------------------------------------------------------------------
const SANDF = fr([-3.85, -1.55, 0.1], 4.5); const WALLD = fr([-3.8, -1.4, 0.2], 4.4); const BELLS = fr([-3.8, -1.2, 0.1], 4.0); const BOARD = fr([-0.75, -0.40, -0.1], 2.7);
export const OBJ = Object.freeze({ dunes: { o: SANDF, p: BOARD, w: SLATEP }, panum: { o: SANDF, p: BOARD, w: SLATEP }, fence: { o: WALLD, p: BOARD, w: SLATEP }, bells: { o: BELLS, p: BOARD, w: SLATEP } });
/** One letter a beat: o close on the thing (no board, no slate), w the whole set while a slate line is spoken, p while the board is read. */
export const DPAT = Object.freeze({ dunes: 'owwopo', panum: 'oppppo', fence: 'oowoop', bells: 'oovpo' });
export const PAT = phonePat(DPAT);
const first = { dur: 3.0, stagger: 0.6, lift: 0.8 };
const stepS = (t) => ({ at: t, dur: 1.0, stagger: 0.2 });
const shotsOf = (beats) => beats.map((b, i) => (i ? stepS(b.at) : { at: b.at, ...first }));
const sc = (o) => { const n = o.beats.length; const T = n === 6 ? T6 : T5; const beats = o.beats.map((b, i) => ({ ...b, at: T[i] })); const dur = n === 6 ? 21 : 17.6; const s1 = { ...o, beats, dur }; return { ...s1, shots: shotsOf(beats), camera: deskCam(s1, DPAT[o.id], OBJ[o.id].o.look, 6.2) }; };
const B = (s, concept) => (concept ? { at: 0, say: s, concept } : { at: 0, say: s });
const FU = V.FUSE; const PN = V.PANUM; const G = V.GATE; const RV = V.RIVAL; const DV = V.DAVINCI;

export const PLAY = Object.freeze(kd({
  id: 'rf24d2',
  title: 'Fusing, hiding and rivalling',
  scenes: [
    sc({ id: 'dunes', title: 'Two dunes or one', model: `our dunes: two equal Gaussians of width σ = ${V.SIGMA}`, beats: [
      B('Each eye\'s feature, filtered, is a bump of width σ; a cell adds both.', 'size-disparity'),
      B('Bumps D apart: s(x) = g(x + D/2) + g(x − D/2).'),
      B('At the middle s\'(0) = 0, and s\'\'(0) = 2g(D/2)((D/2)² − σ²)/σ⁴.'),
      B('Negative while D < 2σ: one summit. Positive past it: two.'),
      B(`D 0.5 curves ${FU.curv[0]}, D 1 is flat, D 1.5 splits at ±${FU.peaks}.`),
      B(`So the fusion limit is 2σ = ${FU.limit}: coarse features fuse larger disparities.`),
    ] }),
    sc({ id: 'panum', title: 'Measured fusion', model: 'measured: blurred edges, four observers, 200 ms flashes', beats: [
      B('Panum\'s area: the disparities that still fuse, a few arcminutes at the fovea.', 'Panum\'s area'),
      B(`Sharp edges fused up to ${PN.sharp[0]} to ${PN.sharp[1]}′ in one study of blurred edges.`),
      B(`Blurred by B, the range grew as 2.4B + 3′: ${PN.range[0]}′ at 8′.`),
      B(`At 32′ it was ${PN.range[1]}′: four times the blur, ${PN.ratio} times the range.`),
      B(`Our dunes would give exactly four; measured fusion scales as blur to ${PN.exponent}.`),
      B('Dunes merge along one line; real fusion is two-dimensional, vertical too.'),
    ] }),
    sc({ id: 'fence', title: 'A strip for one eye', model: 'to scale: eyes 6.5 cm apart, fence 25 cm, wall 50 cm', beats: [
      B('Beside a near edge lies a strip of wall that only one eye sees.'),
      B('Rays grazing the edge are I apart at the eyes, Z before the edge.'),
      B(`So they land I(Zb − Z)/Z apart: ${V.STRIP.cm} cm, fence 25 cm, wall 50.`),
      B('Beyond a right edge the strip is the right eye\'s alone, its own side.', 'da Vinci stereopsis'),
      B('A bar only the right eye sees beside a rectangle looks behind it.'),
      B(`The c15 model puts the rectangle at d = ${fmt(DV.near.d, 0)}, the bar at ${fmt(DV.far.d, 0)}.`),
    ] }),
    sc({ id: 'bells', title: 'Two bells in turn', model: 'our rivalry toy: its parameters are ours', beats: [
      B('Stripes to one eye, a grid to the other: they take turns.', 'binocular rivalry'),
      B('Each image\'s cells inhibit the other\'s: the winner holds the view.'),
      B(`Its gate tires: at signal 1 it rests at ${G.z}; recovery takes ${G.rec} s.`),
      B(`Our toy: ${RV.n} switches in 30 s, ${RV.mean} s each; contrast 2, ${RV.mean2} s.`),
      B('People: a few seconds, skewed; seeing changes while the stimulus stays (c10).'),
    ] }),
  ],
}, OBJ, PAT));

// ---- dunes --------------------------------------------------------------------------------------------------------------------------
export const DN = Object.freeze({ X: -3.85, U: 1.0, H: 0.55, Z: 0.0 });
const gauss = (x, m, s) => Math.exp(-((x - m) ** 2) / (2 * s * s));
/** Height of the summed sand at floor x for separation D and width s (model units): the two bumps' sum, halved. */
export const sumH = (X, D, s = V.SIGMA) => { const x = (X - DN.X) / DN.U; return (DN.H * (gauss(x, -D / 2, s) + gauss(x, D / 2, s))) / 2; };
/** The separation the dunes show at moment l: 0.5, then 1, then 1.5. */
export function duneD(l) { const b = beatOf(l, T6); if (b <= 1) return 0.5 + 0.0 * l; if (b <= 3) return 0.5 + 0.5 * ease((l - T6[2] - 0.5) / 2.0); return b === 4 ? [0.5, 1, 1.5][Math.min(2, Math.floor((l - T6[4]) / 1.2))] : 1.5; }
const flags = (id, D) => { const p = S.sizeDisparity({ D, sigma: V.SIGMA }).peaks; return { id, kind: 'spheres', material: 'gold', channel: 3, points: p.map((x) => [DN.X + DN.U * x, TOP + sumH(DN.X + DN.U * x, D) + 0.05, DN.Z]), radius: 0.045, g: 30, float: 'a gold bead set on the summit of the sand' }; };
const KX = (D) => 0.1 + D / 2.0; const KY = (k) => 0.9 + 0.12 * k;
const dunesSet = set('du', (l) => {
  const b = beatOf(l, T6); const D = duneD(l); const sd = S.sizeDisparity({ D, sigma: V.SIGMA });
  return [
    floor('du-floor'), dune('du-sand', (X) => sumH(X, D), DN.X - 1.6, DN.X + 1.6, TOP, { g: 2600, d: 0.9, z: DN.Z }), flags('du-top', D),
    ...plotBoard('du'), baseLine('du-base'),
    curve('du-zero', [[0, 0.9], [1, 0.9]], { straight: true, thick: 0.006 }),
    curve('du-k', range(41).map((k) => { const d = 0.1 + (1.7 * k) / 40; return [KX(d), KY(S.sizeDisparity({ D: d, sigma: V.SIGMA }).curvature)]; }), { material: 'thread', tint: '#e0b04a', thick: 0.012 }),
    gold('du-now', [bP(KX(D), KY(sd.curvature), 1, 0.05)], { r: 0.045 }),
    sayT('du-r0', `D = ${fmt(D, 2)}: ${sd.peaks.length === 1 ? 'one summit' : `two summits at ±${fmt(sd.peaks[1], 3)}`}`, 0),
    sayT('du-r1', `curvature at the middle ${fmt(sd.curvature, 3)}`, 1),
    ...slate('du-pf', l, T6, [[0, 'g(u) = exp(−u²/2σ²)'], [1, 's(x) = g(x + D/2) + g(x − D/2)'], [2, 'g\'\'(u) = g(u)(u² − σ²)/σ⁴'], [2, 's\'\'(0) = 2 g\'\'(D/2)'], [3, 'D/2 < σ: max;  D/2 > σ: min'], [4, `${FU.curv.join(', ')}`], [5, `D_max = 2σ = ${FU.limit}`]], { h: 0.165, pos: SL }),
  ];
}, (l) => [objLab('du', 'the sand: both bumps added', [-3.85, TOP + 0.05, 1.3], l, 1.0, 21.0, 'gold'), boardLab('k', 'gold: curvature at the middle against D, 0.1 to 1.8', l, 7.6, 21.0)]);

// ---- panum: measured against ours ---------------------------------------------------------------------------------------------------
const panumSet = set('pn', (l) => {
  const b = beatOf(l, T6); const wide = b >= 2 ? 2 : 1; const D = 0.9 * wide;
  const meas = [3, ...PN.range.map(Number)]; const ours = [3, meas[1], 4 * meas[1]]; // scale-invariant from the 8′ point, as our dunes would be
  return [
    floor('pn-floor'), dune('pn-sand', (X) => sumH(X, D, V.SIGMA * wide), DN.X - 1.7, DN.X + 1.7, TOP, { g: 2600, d: 0.9, z: DN.Z }),
    ...plotBoard('pn'), baseLine('pn-base'),
    ...(b >= 1 ? [bars('pn-m', meas.slice(0, b >= 3 ? 3 : 2).map((x) => 0.021 * x), { thick: 0.13, g: 60, material: 'thread', tint: '#e0b04a' })] : []),
    ...(b >= 4 ? [curve('pn-o', [[0.833, 0.021 * ours[2]], [0.833, 0.021 * ours[2] + 0.001]], { thick: 0.03, material: 'chalk' })] : []),
    sayT('pn-r0', b >= 3 ? `B 8′: ${PN.range[0]}′;  B 32′: ${PN.range[1]}′ (×${PN.ratio})` : b >= 1 ? `sharp edges: ${PN.sharp[0]} to ${PN.sharp[1]}′` : 'Panum\'s area: a few arcminutes', 0),
    sayT('pn-r1', b >= 2 ? `wider dunes (σ ${fmt(V.SIGMA * wide, 1)}): wider gap` : 'measured: blurred edges, 200 ms', 1),
    ...slate('pn-pf', l, T6, [[0, 'fusion: a range, not a point'], [1, `sharp: ${PN.sharp[0]}–${PN.sharp[1]}′`], [2, 'range ≈ 2.4B + 3 (arcmin)'], [3, `32/8 = 4;  ${PN.range[1]}/${PN.range[0]} = ${PN.ratio}`], [4, `blur^${PN.exponent}, ours blur^1`], [5, 'two dimensions, not one']], { h: 0.165, pos: SL }),
  ];
}, (l) => [boardLab('m', 'gold bars: fusion range at blur 0, 8, 32′ (measured)', l, 4.4, 21.0), objLab('sd', 'chalk dash: four times the 8′ range, as our dunes scale', [-3.85, TOP + 0.05, 1.3], l, 14.0, 21.0)]);

// ---- fence: the monocular strip -------------------------------------------------------------------------------------------------
export const FP = planMapZ(-3.8, 1.45, 6.4); export const FZ = 0.25; export const FZB = 0.5; export const EDGE = 0.02;
const fenceSet = set('fe', (l) => {
  const b = beatOf(l, T6); const face = FP.at(0, FZB)[2]; const s = F.stripLandings(I, FZ, FZB, EDGE);
  const eyes = ['left', 'right'].map((e) => FP.at(e === 'left' ? -I / 2 : I / 2, 0, 0.24)); const edgeW = FP.at(EDGE, FZ, 0.24);
  const pick = range(5).map((k) => FP.at(EDGE - 0.006 - 0.022 * k, FZ)[0]);
  const zL = FP.at(s.left, FZB)[0]; const zR = FP.at(s.right, FZB)[0];
  const strip = { id: 'fe-strip', kind: 'slab', material: 'wax', channel: 3, tint: EYE_TINT.right, pos: [(zL + zR) / 2, TOP + 0.33, face + 0.058], size: [Math.abs(zL - zR), 0.44, 0.004], g: 40, float: 'paint laid on the wall\'s face' };
  const land = (x) => [FP.at(x, FZB)[0], TOP + 0.24, face + 0.12];
  return [
    floor('fe-floor'), wallZ('fe-wall', face, -5.5, -2.1, 0.55), ...fenceX('fe-f', FP.at(0, FZ)[2], pick, 0.5),
    ...['left', 'right'].map((e, k) => post(`fe-eye${e[0]}`, eyes[k][0], eyes[k][2], 0.24, { tint: e === 'left' ? '#e2b8a8' : '#a8d8cc' })),
    ...(b >= 1 ? ['left', 'right'].flatMap((e, k) => beam(`fe-r${e[0]}`, eyes[k], land(k ? s.right : s.left), l, { tint: EYE_TINT[e], n: 50, thick: 0.008 })) : []),
    ...(b >= 2 ? [strip] : []),
    ...plotBoard('fe'), baseLine('fe-base'),
    ...(b >= 4 ? [...[-2, -1, 0, 1, 2].map((d) => curve(`fe-pl${d + 2}`, [[0.05, 0.3 + 0.35 * (d + 2)], [0.95, 0.3 + 0.35 * (d + 2)]], { straight: true, thick: 0.005 })),
      ...DV.d.closed.map((c, k) => curve(`fe-cl${k}`, [[0.1 + (c.from + 1) / 6.5, 0.3 + 0.35 * (c.d + 2)], [0.1 + (c.to + 1) / 6.5, 0.3 + 0.35 * (c.d + 2)]], { straight: true, material: 'thread', tint: '#e0b04a', thick: 0.03 }))] : []),
    sayT('fe-r0', b >= 5 ? `d ${fmt(DV.near.d, 0)}: ${fmt(DV.near.from, 1)}…${fmt(DV.near.to, 1)};  d ${fmt(DV.far.d, 0)}: ${fmt(DV.far.from, 1)}…${fmt(DV.far.to, 1)}` : `strip: ${fmt(100 * s.width, 2)} cm`, 0, { x: -5.9, y: TOP + 1.7, z: -2.15 }),
    sayT('fe-r1', b >= 3 ? 'teal: right eye only' : 'rays past the edge', 1, { x: -5.9, y: TOP + 1.7, z: -2.15 }),
    ...slate('fe-pf', l, T6, [[0, 'a near edge hides wall from one eye'], [1, 'similar triangles at the edge'], [2, `I(Zb − Z)/Z = ${V.STRIP.cm} cm`], [3, 'right edge: the right eye\'s strip'], [4, 'right eye\'s lone bar: behind'], [5, `${DV.matches} matches; planes ${fmt(DV.near.d, 0)} and ${fmt(DV.far.d, 0)}`]], { h: 0.165, pos: SL }),
  ];
}, (l) => [objLab('fe', 'a picket fence before a wall', [-3.8, TOP + 0.05, 1.95], l, 1.0, 13.6, 'gold'), boardLab('dv', 'chalk: planes d = −2 to 2; gold: the closed regions', l, 14.0, 21.0)]);

// ---- bells: rivalry ---------------------------------------------------------------------------------------------------------------
/** Which bell dominates at film moment l (our toy's dominance; its model seconds run at the film's pace). */
export function dominant(l) { let k = 0; for (const t of RV.r1.switches) if (t <= l + 2) k += 1; return k % 2; }
const bellsSet = set('be', (l) => {
  const b = beatOf(l, T5); const r = dominant(l);
  const bells = [0, 1].flatMap((k) => bell(`be-b${k}`, { top: [-4.6 + 1.6 * k, TOP + 1.05, 0.1], height: 0.4, floorY: TOP, swing: (k === r ? 0.3 : 0.02) * Math.sin(l * 4.5) }).pieces);
  const ph = RV.r1.phases.slice(0, 8);
  return [
    floor('be-floor'), ...bells,
    ...plotBoard('be'), baseLine('be-base'),
    ...(b >= 3 ? [bars('be-ph', ph.map((p) => 0.4 * p), { thick: 0.09, g: 60, material: 'thread', tint: '#e0b04a' })] : b >= 2 ? [bars('be-g', [1, Number(G.z)].map((z) => 1.6 * z), { thick: 0.13, g: 60, material: 'thread', tint: '#e0b04a' })] : []),
    sayT('be-r0', `bell ${r + 1} holds the view`, 0),
    sayT('be-r1', b >= 3 ? `${RV.n} switches in 30 s; mean ${RV.mean} s` : b >= 2 ? `gate: 1 → ${G.z}; recovery ${G.rec} s` : 'competition: one wins at a time', 1),
    ...slate('be-pf', l, T5, [[0, 'two eyes, two images, one view'], [1, 'mutual inhibition: a winner'], [2, `ż = A(1 − z) − λSz;  z* = ${G.z}`], [2, `τ = 1/(A + λS) = ${G.tau};  1/A = ${G.rec}`], [3, `contrast 1: ${RV.mean} s;  2: ${RV.mean2} s`], [4, 'percept changes, stimulus fixed']], { h: 0.165, pos: SL }),
  ];
}, (l) => [objLab('bb', 'two bells: the two eyes\' images', [-3.8, TOP + 0.05, 1.2], l, 1.0, 17.6, 'gold'), boardLab('p', 'gold bars: the gate; then eight dominance times (s)', l, 7.6, 17.6)]);

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'Fusion, monocular strips and rivalry in our own words: the fusion limit 2σ from the curvature of two summed Gaussians, the strip one eye sees alone by similar triangles, da Vinci stereopsis run through the cmrb model, rivalry by competition and habituation, worked from our own synthesis; M. Georgeson and S. Wallis (2014), Binocular fusion, suppression and diplopia for blurred edges, Ophthalmic and Physiological Optics (open on PubMed Central), for a fusion range of 5 to 10 arcmin for sharp edges, growing as about 2.4B + 3 arcmin with edge blur B but short of scale invariance (exponent 0.77; four observers, horizontal edges, 200 ms flashes); J. Harris and L. Wilcox (2009), The role of monocularly visible regions in depth and surface perception, Vision Research (open preprint, University of St Andrews), for Nakayama and Shimojo\'s display in which a bar seen only by the right eye beside a rectangle is seen behind it; M.-S. Kang and R. Blake (2011), An integrated framework of spatiotemporal dynamics of binocular rivalry, Frontiers in Human Neuroscience (open), for dominance lasting a few seconds with skewed durations, mutual inhibition plus adaptation, and rivalry\'s use in the study of consciousness; Wikipedia (CC BY-SA 4.0), Panum\'s area, Binocular rivalry, Da Vinci stereopsis; how the shown thing is built: Wikipedia (CC BY-SA 4.0), Dune (a long windward slope, a crest, a steeper lee face)',
  href: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4312971/',
  note: 'No text or figure of Conscious Mind, Resonant Brain is reproduced. Every number on screen is computed by the foundations cores binocular.js and rf24-film.js and the cmrb core stereo.js from the dunes, fence or bells the scene draws, or is the measured value said as such. Measured, not ours: the fusion ranges of the blurred-edge study (its conditions on screen) and the few seconds of human dominance. Ours: σ = 0.5, the dunes (they are symmetric Gaussians, not real dunes with a steep lee face), the fence and wall distances, the rivalry toy\'s parameters and its dominance times, the gate\'s A = 0.5 and λ = 1. Dunes merge along one line; real fusion is two-dimensional, with vertical disparities too.',
});
export const CAST = Object.freeze([
  part('fusion and its limits', 'sand dune', 'sand', 'dunes',
    'two Gaussian bumps of sand of width 0.5 summed into one dune: one summit while the separation is at most 1, two beyond', 'sand heaped as the sum of two bumps, gold beads on the summits',
    'rf24d2.dunes', 'Chalk note: dunes merge in one dimension; real fusion is in two, with vertical disparities ignored.'),
  part('fusion grows with blur', 'sand dune', 'sand', 'panum',
    'wider dunes fuse a wider separation; the gold bars stand at the measured 3, 22.2 and 79.8 arcmin', 'a wider pair of dunes beside the board',
    'rf24d2.dunes', 'Our wider dunes fuse in exact proportion to their width; the measured range grows a little more slowly, as blur to the power 0.77.'),
  part('one eye alone', 'picket fence', 'wood', 'fence',
    'rays from each post graze the fence\'s right edge and land 6.5 cm apart on the wall; the strip between is painted the right eye\'s teal', 'a picket fence before a stone wall, two posts, two beams',
    'rf24d2.fence', 'A fence\'s pickets leave many strips; we follow one edge, and the brain\'s reading of the strip as depth is the model\'s, not geometry\'s.'),
  part('rivalry', 'bell', 'brass', 'bells',
    'two bells swing in turn, the louder one holding the view; the board stands the toy\'s dominance times', 'two brass bells on wooden frames',
    'rf24d2.bells', 'Bells ring by fatigue only in the model; people\'s switches are partly random, and our toy\'s times are its own.'),
]);
export const SETS = Object.freeze(gl(staged({ dunes: dunesSet, panum: panumSet, fence: fenceSet, bells: bellsSet }, PLAY, DPAT), PLAY, OBJ, PAT));
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
void txt;

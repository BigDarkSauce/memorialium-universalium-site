/**
 * Film c13, deep dive 1: "Tuning widths, the model's growth and opponent cells" (plan: coverage/s4.json c13d1, clusters
 * ch09.F, G, H). It branches from the scene "vanes".
 *   space-variance   lanterns of different glass: the 38° and 61° crossing, read off the book's Figure 9.14; our toy fits only there
 *   heading-stars    a ship fitted in dry dock: the heading model, STARS, ViSTARS; an unsegmented obstacle is steered into
 *   double-opponent  an iron balance with sand pans: R = [C(pref) − C(anti)] − [S(pref) − S(anti)] in its cases, clamped at zero
 * Every number is computed (js/core/cmrb/heading) and rounded half up; the book's plotted values are named as read by eye.
 */
import { makeDive, indexOf, part, P } from '../../../dive-kit.js';
import * as V from './c13-values.js';
import * as H from '../../../../core/cmrb/heading.js';
import { floor, slate, FY, set, lab, win, at as cam, every, clamp, clamp01, mix, hash, ease, txt } from './c13-kit.js';

const { f1, f2 } = V;
const grid = (...axes) => axes.reduce((acc, ax) => acc.flatMap((c) => ax.map((v) => [...c, v])), [[]]);
const near = (a, b, tol = 1e-9) => Math.abs(a - b) <= tol;
/** The book's Figure 9.14 (top left), read by eye: model spiral-tuning width against MT σ. Not computed by us. */
const BOOK_CURVE = Object.freeze([[10, 52], [38, 61], [160, 77]]);
const SIGMAS = Object.freeze([10, 20, 38, 60, 100, 160]);
const UNSEG = H.steer({ heading: 0, goal: 20 }); const SEG8 = V.ST_O8;

export const PLAY = Object.freeze({
  id: 'c13d1',
  title: 'Tuning widths, the model\'s growth and opponent cells',
  scenes: [
    {
      id: 'space-variance', dur: 37, title: 'Lanterns of different glass',
      beats: [
        { at: 0.4, say: 'The log-polar map is space-variant: off-centre flows unroll differently.' },
        { at: 4.6, say: 'Two fixations on one picture give two unrecognisable cortical images.' },
        { at: 9.0, say: 'Yet MSTd cells were reported nearly position invariant: a paradox.' },
        { at: 13.4, say: `MT tuning σ = ${V.MT_SIGMA}° (Albright); MSTd spiral tuning about ${V.MSTD_SIGMA}° (Graziano).` },
        { at: 17.8, say: 'The book\'s model curve, against σ, passes 61° just at 38°.' },
        { at: 22.2, say: `Our toy √(σ² + s²) needs a spread s = ${f1(V.SPREAD)}° to cross there.` },
        { at: 26.0, say: `Elsewhere it gives ${f1(V.TOY10)} and ${f1(V.TOY160)}°; the book's curve saturates near 52 and 77.` },
        { at: 29.8, say: 'At that width invariance peaks, while heading sensitivity stays level.' },
        { at: 33.6, say: 'Evolution or development set the glass; nobody holds the lantern.' },
      ],
      camera: [cam(0, [0.0, 1.2, 10.4], [0.0, 0.3, 0], 10), cam(18, [0.6, 1.4, 10.0], [0.3, 0.4, 0], 10), cam(37, [0.0, 1.2, 10.4], [0.0, 0.3, 0], 10)],
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 13.6, dur: 1.2, stagger: 0.3 }, { at: 22.4, dur: 1.2, stagger: 0.3 }, { at: 30.0, dur: 1.2, stagger: 0.3 }],
      model: { text: 'our pooling toy; 52, 61, 77 read off the book\'s Fig 9.14', up: 0.86 },
    },
    {
      id: 'heading-stars', dur: 30, title: 'A ship fitted in dry dock',
      beats: [
        { at: 0.4, say: 'The 1999 heading model found heading, but tracked nothing and chose no route.' },
        { at: 4.6, say: 'STARS (2009) added steering toward goals around obstacles.' },
        { at: 9.0, say: 'It segmented moving objects by relative motion, from constructed vectors.' },
        { at: 13.4, say: `An unsegmented obstacle has no hollow: the walker heads ${f2(UNSEG.direction)}°, straight in.` },
        { at: 17.8, say: 'ViSTARS (2009) fed STARS raw video through 3D FORMOTION: the Vi.' },
        { at: 22.2, say: 'Tested on random dots, OpenGL Yosemite and driving video in Boston.' },
        { at: 26.0, say: 'Later stages rework earlier ones; a hull\'s planks stay put.' },
      ],
      camera: [cam(0, [0.0, 1.4, 10.2], [0.0, 0.2, 0], 10), cam(6, [0.0, 2.6, 9.6], [0.0, -0.3, 0], 10), cam(30, [0.6, 2.2, 9.8], [0.3, -0.3, 0], 10)],
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 4.8, dur: 1.2, stagger: 0.3 }, { at: 17.9, dur: 1.4, stagger: 0.3 }],
    },
    {
      id: 'double-opponent', dur: 33, title: 'An iron balance with two pans',
      beats: [
        { at: 0.4, say: 'In MT−, a rightward centre opposes its surround twice over.' },
        { at: 4.6, say: 'Linear form: R = [C(pref) − C(anti)] − [S(pref) − S(anti)].' },
        { at: 9.0, say: `Uniform rightward field: 1 − 1 = ${V.CASES3[0].r.linear}. The beam stays level.` },
        { at: 13.4, say: `Rightward object on still ground: R = ${V.CASES3[1].r.R}.` },
        { at: 17.8, say: `Against a leftward ground: R = 1 − (0 − 1) = ${V.CASES3[2].r.R}.` },
        { at: 22.2, say: `Single opponency, C(pref) − S(pref), gives ${V.CASES3[1].r.single} both times: blind to the ground.` },
        { at: 26.4, say: 'Kin to double-opponent colour cells: red-green there, right-left here.' },
        { at: 29.6, say: `A leftward object gives ${V.sg(V.R_LEFT.linear, 0)}; a real cell clamps it at ${V.R_LEFT.R}.` },
      ],
      camera: [cam(0, [0.0, 1.0, 10.0], [0.0, 0.3, 0], 9.6), cam(33, [0.5, 1.2, 9.6], [0.2, 0.3, 0], 9.6)],
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 13.6, dur: 1.0, stagger: 0.2 }, { at: 18.0, dur: 1.0, stagger: 0.2 }, { at: 22.4, dur: 1.0, stagger: 0.2 }, { at: 29.8, dur: 1.0, stagger: 0.2 }],
      model: { text: 'our linear form, unit motion energies', up: 0.86 },
    },
  ],
});

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'After Stephen Grossberg, Conscious Mind, Resonant Brain (2021), Chapter 9; on Wikipedia, Middle temporal visual area (CC BY-SA 4.0)',
  href: 'https://en.wikipedia.org/wiki/Middle_temporal_visual_area',
  note: 'Our own words and drawings. The 52, 61 and 77 degree points are read by eye from the book\'s Figure 9.14 and drawn as such; our pooling toy is labelled ours. Every other number is computed by js/core/cmrb/heading.js.',
});

// =============================================== space variance ============================================================
const LX = (i) => -4.0 + i * 0.95; const LY = -0.9;
const WALL = [1.5, 0.75, -1.0]; const WW = 5.6; const WH = 3.0;
const lsx = (sigma) => WALL[0] - WW / 2 + 0.3 + ((Math.log10(sigma) - 1) / (Math.log10(200) - 1)) * (WW - 0.6);
const lsy = (w) => WALL[1] - WH / 2 + 0.3 + ((w - 40) / 140) * (WH - 0.6);
const handAt = (l) => (l < 13.4 ? 0 : clamp(ease((l - 13.6) / 8) * 5, 0, 5));
const svSet = set('sv', (l) => {
  const hand = handAt(l); const sel = Math.round(hand); const sigma = SIGMAS[sel];
  const toy = Array.from({ length: 30 }, (_, i) => { const s = 10 * (16 ** (i / 29)); return [lsx(s), lsy(Math.min(180, V.H.pooledWidth(s, V.SPREAD))), WALL[2] + 0.12]; });
  return [
    floor('sv-floor', { size: [12, 0.06, 5] }),
    ...SIGMAS.flatMap((s, i) => [
      { id: `sv-post${i}`, kind: 'bar', material: 'brass', channel: 1, a: [LX(i) - 1.0, FY, 1.2], b: [LX(i) - 1.0, LY, 1.2], thick: 0.03, g: 20 },
      { id: `sv-gl${i}`, kind: 'lens', material: 'glass', channel: 2, pos: [LX(i) - 1.0, LY + 0.2, 1.2], radius: 0.2, thick: 0.04 + 0.002 * s, g: 40 },
    ]),
    { id: 'sv-hand', kind: 'spheres', material: 'gold', channel: 3, tint: '#ffb04a', radius: 0.09, points: [[LX(0) - 1.0 + hand * 0.95, LY + 0.58, 1.2]], g: 16, from: 1 },
    { id: 'sv-wall', kind: 'slab', material: 'stone', channel: 1, tint: '#2b2a30', pos: WALL, size: [WW, WH, 0.12], g: 200, k: 0.45 },
    { id: 'sv-axes', kind: 'tubes', material: 'chalk', channel: 2, paths: [[[lsx(10), lsy(180), WALL[2] + 0.1], [lsx(10), lsy(40), WALL[2] + 0.1], [lsx(200), lsy(40), WALL[2] + 0.1]], [[lsx(38), lsy(40), WALL[2] + 0.1], [lsx(38), lsy(61), WALL[2] + 0.1], [lsx(10), lsy(61), WALL[2] + 0.1]]], thick: 0.025, straight: true, g: 80 },
    ...[[10, '10'], [38, '38'], [160, '160']].map(([s, t]) => txt(`sv-x${s}`, t, [lsx(s), lsy(40) - 0.2, WALL[2] + 0.14], { h: 0.13, ink: 'chalk' })),
    ...[[61, '61'], [120, '120']].map(([w, t]) => txt(`sv-y${w}`, t, [lsx(10) - 0.28, lsy(w), WALL[2] + 0.14], { h: 0.13, ink: 'chalk' })),
    txt('sv-ax', 'MT σ (log) →   ·   spiral width ↑', [WALL[0] + 0.6, lsy(40) - 0.45, WALL[2] + 0.14], { h: 0.12, ink: 'chalk' }),
    { id: 'sv-book', kind: 'spheres', material: 'stone', channel: 3, tint: '#ff7a45', radius: 0.1, points: BOOK_CURVE.map(([s, w]) => [lsx(s), lsy(w), WALL[2] + 0.14]), g: 40, from: 1 },
    { id: 'sv-toy', kind: 'tubes', material: 'brass', channel: 3, paths: [toy.slice(0, Math.max(2, Math.round(30 * clamp01((l - 22.4) / 3))))], thick: 0.022, g: 80, from: 2 },
    { id: 'sv-beam', kind: 'bar', material: 'glass', channel: 3, a: [LX(sel) - 1.0, LY + 0.2, 1.2], b: [lsx(sigma), lsy(Math.min(180, V.H.pooledWidth(sigma, V.SPREAD))), WALL[2] + 0.12], thick: 0.015, g: 40, from: 1 },
    // two gauges over the wall: invariance (peaks near 38) and heading sensitivity (level), as the book's panels show them
    { id: 'sv-inv', kind: 'bar', material: 'gold', channel: 2, a: [WALL[0] + WW / 2 + 0.4, FY, -0.6], b: [WALL[0] + WW / 2 + 0.4, FY + 0.4 + 1.6 * Math.exp(-((Math.log(sigma / 38)) ** 2) / 0.5), -0.6], thick: 0.08, g: 30, from: 3 },
    { id: 'sv-hdg', kind: 'bar', material: 'brass', channel: 2, a: [WALL[0] + WW / 2 + 0.85, FY, -0.6], b: [WALL[0] + WW / 2 + 0.85, FY + 1.4, -0.6], thick: 0.08, g: 30, from: 3 },
    txt('sv-t', `crossing: σ = 38° → 61°   ·   toy spread s = ${f1(V.SPREAD)}°`, [WALL[0], WALL[1] + WH / 2 + 0.3, WALL[2]], { h: 0.15, from: 1 }),
  ];
}, (l, end) => {
  const sel = Math.round(handAt(l)); const s = SIGMAS[sel];
  return [
    lab('sel', `glass σ = ${s}°: toy width ${f1(V.H.pooledWidth(s, V.SPREAD))}°`, [LX(sel) - 1.0, LY + 0.95, 1.2], { tone: 'gold', size: 'xs', alpha: end(13.8) }),
    lab('bk', 'rust beads: the book\'s curve, read by eye (52, 61, 77)', [WALL[0], WALL[1] - WH / 2 - 0.25, WALL[2] + 0.3], { tone: 'ember', size: 'xs', alpha: end(18.0) }),
    lab('pears', 'Figures 9.12-9.13: one cartoon, two fixations; five fixations on three pears', [-2.4, FY + 2.4, 1.0], { tone: 'dim', size: 'xs', alpha: win(l, 4.8, 5.4, 8.6, 9.0) }),
    lab('para', 'heading is where the focus lies: pure invariance would erase it', [-2.4, FY + 2.4, 1.0], { tone: 'dim', size: 'xs', alpha: win(l, 9.2, 9.8, 13.0, 13.4) }),
    lab('g', 'gold: invariance · brass: heading sensitivity (the book\'s panels)', [WALL[0] + WW / 2 + 0.6, FY + 2.3, -0.4], { tone: 'light', size: 'xs', alpha: end(30.2) }),
    lab('brk', 'the optimum stays; how each brain reaches it is open', [-2.4, FY + 2.4, 1.0], { tone: 'ember', size: 'xs', alpha: end(33.8) }),
  ];
});

// =============================================== heading-stars =============================================================
const DOCK = [-1.6, FY, 0]; const flood = (l) => ease((l - 17.9) / 2.5);
const hsSet = set('hs', (l) => {
  const fl = flood(l); const sail = ease((l - 21.0) / 6) * 3.4;
  const hx = DOCK[0] + sail;
  return [
    floor('hs-floor', { size: [12, 0.06, 5] }),
    { id: 'hs-wl', kind: 'slab', material: 'stone', channel: 1, tint: '#77706a', pos: [DOCK[0], FY + 0.35, -0.9], size: [3.6, 0.7, 0.2], g: 80 },
    { id: 'hs-wr', kind: 'slab', material: 'stone', channel: 1, tint: '#77706a', pos: [DOCK[0], FY + 0.35, 0.9], size: [3.6, 0.7, 0.2], g: 80 },
    { id: 'hs-water', kind: 'water', material: 'water', channel: 2, pos: [DOCK[0] + 0.4, FY + 0.05 + 0.4 * fl, 0], radius: 0.4 + 1.4 * fl, ripples: 2, g: 100, from: 2 },
    // the hull (wax tinted as timber), the compass first, then rudder and lookout
    { id: 'hs-hull', kind: 'slab', material: 'wood', channel: 1, tint: '#9a6a42', pos: [hx, FY + 0.45 + 0.3 * fl, 0], size: [2.2, 0.4, 0.8], g: 120 },
    { id: 'hs-comp', kind: 'disc', material: 'brass', channel: 2, pos: [hx - 0.4, FY + 0.72 + 0.3 * fl, 0], rot: [Math.PI / 2, 0, 0], radius: 0.24, thick: 0.05, g: 40 },
    { id: 'hs-needle', kind: 'bar', material: 'iron', channel: 3, a: [hx - 0.4, FY + 0.76 + 0.3 * fl, 0.0], b: [hx - 0.4 + 0.2 * Math.cos(0.4 * Math.sin(l)), FY + 0.76 + 0.3 * fl, -0.2 * Math.sin(0.4 * Math.sin(l))], thick: 0.02, g: 20 },
    { id: 'hs-rud', kind: 'slab', material: 'iron', channel: 2, pos: [hx - 1.2, FY + 0.45 + 0.3 * fl, 0], size: [0.08, 0.5, 0.4], g: 30, from: 1 },
    { id: 'hs-mast', kind: 'bar', material: 'brass', channel: 2, a: [hx + 0.5, FY + 0.65 + 0.3 * fl, 0], b: [hx + 0.5, FY + 1.7 + 0.3 * fl, 0], thick: 0.04, g: 30, from: 1 },
    ...[0, 1, 2].flatMap((i) => [
      { id: `hs-bowl${i}`, kind: 'bowl', material: 'brass', channel: 1, pos: [2.0 + i * 1.3, FY + 0.22, 0.4 - 0.2 * i], radius: 0.55, depth: 0.2, g: 50, from: 2 },
      { id: `hs-basin${i}`, kind: 'water', material: 'water', channel: 2, pos: [2.0 + i * 1.3, FY + 0.18, 0.4 - 0.2 * i], radius: 0.5, ripples: 1 + i, g: 60, from: 2 },
    ]),
    ...slate('hs-slate', [1.2, 1.7, -1.4], [
      { text: '1999: MT+ → MSTd  (heading, additive)' },
      { text: 'STARS: + MT− → MSTv  (objects, subtractive)', from: 1 },
      { text: `unsegmented obstacle: R = 0 → steer ${f2(UNSEG.direction)}°`, from: 1 },
      { text: `segmented at 8°: R = 1 → steer ${f2(SEG8.direction)}°`, from: 1 },
      { text: 'ViSTARS: 3D FORMOTION front end on video', from: 2 },
    ], { h: 0.15 }),
  ];
}, (l, end) => [
  lab('b0', 'random dots', [2.0, FY - 0.3, 1.0], { tone: 'light', size: 'xs', alpha: end(18.6) }),
  lab('b1', 'Yosemite (OpenGL)', [3.3, FY - 0.3, 0.8], { tone: 'light', size: 'xs', alpha: end(18.8) }),
  lab('b2', 'Boston driving video', [4.6, FY - 0.3, 0.6], { tone: 'light', size: 'xs', alpha: end(19.0) }),
  lab('paint', 'painted water on the dock wall: constructed vectors', [DOCK[0], FY + 1.6, -1.0], { tone: 'dim', size: 'xs', alpha: win(l, 9.2, 9.8, 17.4, 17.8) }),
  lab('clip', 'the clips and the accuracy metric are the authors\' own', [-2.2, FY + 2.3, 0.6], { tone: 'dim', size: 'xs', alpha: win(l, 22.4, 23.0, 25.6, 26.0) }),
  lab('brk', 'the compass is quietly reworked as the ship sails', [-2.2, FY + 2.3, 0.6], { tone: 'ember', size: 'xs', alpha: end(26.2) }),
]);

// =============================================== double opponent ===========================================================
const PIV = [0, 0.3, 0]; const ARM = 1.4;
/** Motion energies by shot: uniform, still ground, counter ground, the surround-anti pan removed, a leftward object. */
const DCASES = [V.CASES3[0].m, V.CASES3[1].m, V.CASES3[2].m, V.CASES3[2].m, { Cpref: 0, Canti: 1, Spref: 0, Santi: 0 }];
const dShot = (l) => (l < 13.6 ? 0 : l < 18.0 ? 1 : l < 22.4 ? 2 : l < 29.8 ? 3 : 4);
const tiltOf = (k) => { const r = H.tracking(DCASES[k]); return k === 3 ? r.single : k === 4 ? r.R : r.R; };
const doSet = set('do', (l) => {
  const k = dShot(l); const u = ease((l - [0.4, 13.6, 18.0, 22.4, 29.8][k]) / 1.0); const tl = mix(tiltOf(Math.max(0, k - 1)), tiltOf(k), k === 0 ? 1 : u);
  // the beam tips toward the left pan (the "excite" pan) by 0.12 rad per unit of R; it never tips past level the other way
  const d = Math.min(0.3, 0.12 * tl); const m = DCASES[k];
  const le = [PIV[0] - ARM * Math.cos(d), PIV[1] - ARM * Math.sin(d), 0]; const re = [PIV[0] + ARM * Math.cos(d), PIV[1] + ARM * Math.sin(d), 0];
  const pile = (id, c, hgt, s, o = {}) => ({ id, kind: 'cloud', material: 'sand', body: false, g: 160, k: 1, from: s, to: s + 1, ...o, points: (j) => { const q = Math.sqrt(hash(j, 3)); const a = hash(j, 5) * Math.PI * 2; return [c[0] + 0.24 * q * Math.cos(a), c[1] + Math.max(0.01, hgt) * (1 - q), c[2] + 0.24 * q * Math.sin(a) * 0.5]; } });
  const leftLoad = (s) => DCASES[s].Cpref + (s === 3 ? 0 : DCASES[s].Santi); const rightLoad = (s) => DCASES[s].Canti + DCASES[s].Spref;
  const lp = [le[0], le[1] - 0.4, 0]; const rp = [re[0], re[1] - 0.4, 0];
  return [
    floor('do-floor', { size: [12, 0.06, 5] }),
    { id: 'do-post', kind: 'bar', material: 'iron', channel: 1, a: [PIV[0], FY, 0], b: [PIV[0], PIV[1] - 0.1, 0], thick: 0.05, g: 30 },
    { id: 'do-beam', kind: 'bar', material: 'iron', channel: 1, a: le, b: re, thick: 0.04, g: 40 },
    { id: 'do-pl', kind: 'bowl', material: 'iron', channel: 2, pos: lp, radius: 0.32, depth: 0.1, g: 40 },
    { id: 'do-pr', kind: 'bowl', material: 'iron', channel: 2, pos: rp, radius: 0.32, depth: 0.1, g: 40, alpha: 1 },
    { id: 'do-stop', kind: 'slab', material: 'iron', channel: 2, pos: [PIV[0] + ARM, PIV[1] - 0.22, 0], size: [0.12, 0.1, 0.12], g: 16, from: 4 },
    ...DCASES.map((_, s) => pile(`do-sl${s}`, [PIV[0] - ARM, PIV[1] - 0.38, 0], 0.2 * leftLoad(s), s)),
    ...DCASES.map((_, s) => pile(`do-sr${s}`, [PIV[0] + ARM, PIV[1] - 0.38, 0], 0.2 * rightLoad(s), s)),
    // the receptive field overhead: centre disc and surround ring, iron, with chalk arrows of the motion in each
    { id: 'do-c', kind: 'disc', material: 'iron', channel: 1, pos: [0, 2.0, -0.4], radius: 0.32, thick: 0.03, g: 40 },
    { id: 'do-ring', kind: 'tubes', material: 'iron', channel: 1, paths: [Array.from({ length: 33 }, (_, i) => [0.75 * Math.cos((i / 32) * Math.PI * 2), 2.0 + 0.75 * Math.sin((i / 32) * Math.PI * 2), -0.4])], thick: 0.02, g: 40 },
    { id: 'do-arr', kind: 'tubes', material: 'chalk', channel: 3, straight: true, thick: 0.02, g: 60, paths: [
      ...(m.Cpref ? [[[-0.18, 2.0, -0.3], [0.18, 2.0, -0.3]]] : []), ...(m.Canti ? [[[0.18, 2.0, -0.3], [-0.18, 2.0, -0.3]]] : []),
      ...(m.Spref ? [[[-1.0, 2.45, -0.3], [-0.6, 2.45, -0.3]], [[0.6, 1.55, -0.3], [1.0, 1.55, -0.3]]] : []),
      ...(m.Santi ? [[[-0.6, 2.45, -0.3], [-1.0, 2.45, -0.3]], [[1.0, 1.55, -0.3], [0.6, 1.55, -0.3]]] : []),
      [[-0.05, 2.0, -0.3], [0.05, 2.0, -0.3]],
    ] },
    ...slate('do-slate', [3.6, 1.85, -0.6], [
      { text: 'R = [C(pref) − C(anti)] − [S(pref) − S(anti)]' },
      { text: `uniform: ${V.CASES3[0].r.R} · still: ${V.CASES3[1].r.R} · counter: ${V.CASES3[2].r.R}`, from: 2 },
      { text: `single C(pref) − S(pref): ${V.CASES3[1].r.single} and ${V.CASES3[2].r.single}`, from: 3 },
      { text: `additive H = C + S: ${V.CASES3[0].r.navigation} and ${V.CASES3[1].r.navigation}`, from: 3 },
      { text: `leftward object: R = ${V.sg(V.R_LEFT.linear, 0)} → [R]+ = ${V.R_LEFT.R}`, from: 4 },
    ], { h: 0.14 }),
  ];
}, (l, end) => {
  const k = dShot(l);
  const names = ['uniform rightward field', 'rightward object, still ground', 'rightward object, leftward ground', 'surround-anti pan removed: single opponency', 'leftward object: clamped at zero'];
  return [
    lab('case', `${names[k]}: tilt ${f2(tiltOf(k))}`, [0, -1.2, 0.8], { tone: 'gold', size: 'sm', alpha: end(9.2) }),
    lab('lp', 'left pan: C(pref) + S(anti)', [PIV[0] - ARM, PIV[1] + 0.45, 0.4], { tone: 'light', size: 'xs', alpha: end(4.8) }),
    lab('rp', 'right pan: C(anti) + S(pref)', [PIV[0] + ARM, PIV[1] + 0.45, 0.4], { tone: 'light', size: 'xs', alpha: end(5.0) }),
    lab('col', 'colour: (R − G) centre against (R − G) surround marks feature contours', [-3.0, FY + 1.2, 0.8], { tone: 'dim', size: 'xs', alpha: win(l, 26.6, 27.2, 29.2, 29.6) }),
    lab('brk', 'a balance tips both ways; a cell fires only above zero', [-3.0, FY + 1.2, 0.8], { tone: 'ember', size: 'xs', alpha: end(30.0) }),
  ];
});

export const CAST = Object.freeze([
  part('space-variance against invariance', 'lantern', 'glass', 'space-variance',
    'pooled tuning widens with the spread of local directions: √(σ² + s²) in our toy, 38° to 61° at s = 47.7°', 'lanterns whose glass thickness widens their beam on a wall, one thickness keeping its shape yet still pointing',
    'c13d1.space-variance', 'The real curve saturates where our toy runs away, and the optimum is set by evolution or development, not by a hand.'),
  part('the model\'s growth: heading, STARS, ViSTARS', 'compass', 'brass', 'heading-stars',
    'steering needs segmented objects: an obstacle the subtractive stream cannot segment gets no inverted Gaussian and is steered into', 'a compass fitted first in dry dock, then rudder and lookout, then the flood and real water',
    'c13d1.heading-stars', 'Model stages revise one another\'s mechanisms; a ship\'s fitted parts stay as they were.'),
  part('double-opponent directional cells', 'balance', 'iron', 'double-opponent',
    'R = [C(pref) − C(anti)] − [S(pref) − S(anti)], output [R]+', 'an iron balance with a pan for centre-preferred and surround-opposite motion and a pan for the rest',
    'c13d1.double-opponent', 'The balance tips negatively; a cell is clamped at zero, and real cells also normalise.'),
  part('motion energy into the pans', 'sand', 'sand', 'double-opponent',
    'the additive cell H = C(pref) + S(pref) answers most where the subtractive one is silent', 'sand poured into the pans in proportion to the motion in centre and surround',
    'c13d1.sand-pans', 'Sand is conserved and weighed; motion energy is a rate that grows with speed and saturates.'),
]);

export const PROOFS = Object.freeze({
  'c13d1.space-variance': P('Pooling only widens: the toy width √(σ² + s²) is at least σ (equal only without spread), grows with the spread, is inverted exactly by spreadFor, and turns 38° into 61° at s = 47.7°; at 160° it runs far past the book\'s saturating 77°.',
    () => every(grid([5, 10, 20, 38, 60, 100, 160], [0, 10, 30, V.SPREAD]), ([sigma, s]) => {
      const w = H.pooledWidth(sigma, s);
      if (w < sigma - 1e-12 || (s === 0) !== near(w, sigma, 1e-12)) return 'pooling narrowed or failed to widen';
      if (!(H.pooledWidth(sigma, s + 5) > w)) return 'not increasing in spread';
      if (!near(H.spreadFor(sigma, w), s, 1e-9)) return 'spreadFor does not invert';
      if (!near(H.pooledWidth(38, V.SPREAD), 61, 1e-9)) return 'the crossing';
      if (!(H.pooledWidth(160, V.SPREAD) > 77 + 50)) return 'the toy saturates after all';
      return true;
    })),
  'c13d1.heading-stars': P('Steering needs the tracking stream: an obstacle moving with the background has R = 0, so its inverted Gaussian has amplitude 0 and the walker steers exactly as if it were absent, even straight at it; once segmented (R = 1, amplitude 0.6) an obstacle within 4° of that course pushes the course at least 5° away from it.',
    () => every(grid([16, 20, 24], [-4, -2, 0, 2, 4], [0, 1]), ([goal, off, seg]) => {
      const obstacle = goal / 2 + off + (off === 0 ? 0.5 : 0); const R = H.tracking({ Cpref: 1, Canti: 0, Spref: seg ? 0 : 1, Santi: 0 }).R;
      const free = H.steer({ heading: 0, goal }).direction; const st = H.steer({ heading: 0, goal, obstacle, obstacleAmp: 0.6 * R });
      if (!seg) return near(st.direction, free, 1e-9) ? true : 'an unsegmented obstacle moved the course';
      return Math.abs(st.direction - obstacle) >= 5 ? true : `the course stayed ${Math.abs(st.direction - obstacle)}° from the obstacle`;
    })),
  'c13d1.double-opponent': P('The balance tips only when centre and surround disagree: over every on/off pattern of the four motion energies, R is zero whenever centre and surround carry the same motion, the output is the linear value clamped at zero, the single-opponent form ignores the anti channels, and the double form exceeds it by exactly S(anti) − C(anti).',
    () => every(grid([0, 1], [0, 1], [0, 1], [0, 1]), ([Cp, Ca, Sp, Sa]) => {
      const r = H.tracking({ Cpref: Cp, Canti: Ca, Spref: Sp, Santi: Sa });
      if (Cp === Sp && Ca === Sa && r.linear !== 0) return 'agreement fired the cell';
      if (r.R !== Math.max(0, r.linear)) return 'not rectified';
      if (r.single !== Cp - Sp) return 'single opponency saw the anti channels';
      if (r.linear - r.single !== Sa - Ca) return 'double minus single';
      return true;
    }), { cases: 16, domain: 'C(pref), C(anti), S(pref), S(anti) each 0 or 1' }),
  'c13d1.sand-pans': P('The two streams answer oppositely with the same pans: for motion in the preferred direction only, the additive cell gives C + S and the subtractive one [C − S]+, so the additive answer is never smaller, they differ by twice the surround (or more when clamped), and a full uniform field gives 2 against 0.',
    () => every(grid([0, 0.25, 0.5, 0.75, 1], [0, 0.25, 0.5, 0.75, 1]), ([C, S]) => {
      const r = H.tracking({ Cpref: C, Canti: 0, Spref: S, Santi: 0 });
      if (r.navigation < r.R - 1e-12) return 'the additive answer was smaller';
      if (C >= S && !near(r.navigation - r.R, 2 * S, 1e-12)) return 'difference';
      if (C === 1 && S === 1 && !(r.navigation === 2 && r.R === 0)) return 'uniform field';
      return true;
    })),
});

const SETS = Object.freeze({ 'space-variance': svSet, 'heading-stars': hsSet, 'double-opponent': doSet });
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });

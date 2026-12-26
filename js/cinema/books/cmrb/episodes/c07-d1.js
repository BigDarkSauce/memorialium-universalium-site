/**
 * Film c07, deep dive 1: "Two kinds of cooperation, textures and spatial impenetrability" (plan: coverage/s2.json c07d1,
 * clusters ch04.J, P, Q). It branches from the scene "double-filter".
 *   glass-patterns           salt on a slate disk and a copy turned 6°: pairs a same-sign lobe catches trace circles; with
 *                            the copy in dark ash the lobe sums to zero and the circles vanish
 *   texture-segregation      two quilts of stitches; iron filings settle on the bipole links between them: across the border
 *                            in one quilt, along it in the other
 *   spatial-impenetrability  ropes strung between posts fall slack where a fence crosses; a smooth wall and a brick wall
 *                            with the same corners: the edge completes only on the smooth one
 * Every number is computed (js/core/cmrb/boundary.js, c07-boundary.js) and rounded half up; the quilts, the fence and the
 * parameters are ours, labelled so on screen.
 */
import { makeDive, indexOf, part, P } from '../../../dive-kit.js';
import { set, lab, win, at as cam, every } from '../../../episodes/ep01-parts.js';
import * as K from '../../../../core/cmrb/boundary.js';
import * as C from '../../../../core/cmrb/c07-boundary.js';
import { floor, slate, FLOOR_Y } from './c04-parts.js';
import { f2, GAMMA, GLASS, QUILT_G, QUILT_I, LINKS_G, LINKS_I, LINK_P, TEXTURE, ROPE } from './c07-values.js';

const hash = (j, s) => { const x = Math.sin(j * 127.1 + s * 311.7) * 43758.5453; return x - Math.floor(x); };
const grid = (...axes) => axes.reduce((acc, ax) => acc.flatMap((c) => ax.map((v) => [...c, v])), [[]]);

export const PLAY = Object.freeze({
  id: 'c07d1',
  title: 'Two kinds of cooperation, textures and spatial impenetrability',
  scenes: [
    {
      id: 'glass-patterns', dur: 34, title: 'Salt on a turning slate',
      beats: [
        { at: 0.4, say: 'Scatter dots, add a copy turned a little: circles appear.', concept: 'Glass patterns' },
        { at: 5.0, say: 'Each dot and its copy make a pair tangent to a circle.' },
        { at: 9.6, say: 'A simple cell whose lobe covers a pair gets two same-sign inputs.' },
        { at: 14.2, say: `Same polarity: 1 + 1 = ${GLASS.sameSum}, the cell fires ${f2(GLASS.same)}.` },
        { at: 18.8, say: `Make the copy dark: 1 + (−1) = ${GLASS.oppSum}. Output ${f2(GLASS.opposite)}; the circles vanish.` },
        { at: 23.6, say: 'Short-range cooperation is polarity-specific; bipoles later ignore polarity.' },
        { at: 28.6, say: 'So a reverse-contrast Kanizsa square still forms: long edges, pooled later.' },
      ],
      camera: [cam(0, [0.6, 0.5, 9.4], [0.6, 0.3, 0], 9.5), cam(34, [0.9, 0.6, 9.0], [0.7, 0.3, 0], 9.5)],
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 9.8, dur: 1.4, stagger: 0.3 }, { at: 19.0, dur: 1.6, stagger: 0.3 }],
      model: { text: 'our dots: 200 grains, the copy turned 6°, Γ = 0.1', up: 0.86 },
    },
    {
      id: 'texture-segregation', dur: 34, title: 'Iron filings on two quilts',
      beats: [
        { at: 0.4, say: 'Identical elements, arranged differently: how easily do regions part?', concept: 'texture segregation' },
        { at: 5.0, say: 'Filings settle where bipoles would group: aligned, nearby, relatable stitches.' },
        { at: 9.6, say: `Left quilt: ${TEXTURE.gAcross} groupings cross the border and join the halves.` },
        { at: 14.2, say: `Right quilt: ${TEXTURE.iAcross} cross, ${TEXTURE.iSeam} run along the border: a seam.` },
        { at: 18.8, say: 'People find the left harder to part, the right easier.' },
        { at: 23.4, say: 'Filters alone rank them the other way; bipoles restore the order.' },
        { at: 28.4, say: 'One parameter set, any input, one or two cycles: nonparametric, real time.' },
      ],
      camera: [cam(1.5, [0.0, 0.4, 9.6], [0.0, 0.3, 0], 9.5), cam(34, [0.2, 0.6, 9.2], [0.0, 0.3, 0], 9.5)],
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 5.2, dur: 1.6, stagger: 0.3 }, { at: 19.0, dur: 1.4, stagger: 0.3 }],
      model: { text: 'our quilts and links (range 1.2, band ±10°), after the published ranking', up: 0.86 },
    },
    {
      id: 'spatial-impenetrability', dur: 32, title: 'Ropes and a fence',
      beats: [
        { at: 0.4, say: 'Horizontal end cuts form along line sides too, yet group only at ends.', concept: 'spatial impenetrability' },
        { at: 5.0, say: 'A cell of one orientation inhibits bipoles of other orientations at its place.' },
        { at: 9.6, say: `A fence: ${f2(ROPE.free.sum)} − 1 = ${f2(ROPE.fenced.sum)}, below 1.5, so the rope falls.` },
        { at: 14.4, say: 'So contours never group through an occluder in front of them.' },
        { at: 18.8, say: 'Brick edges cross a figure\'s outline and stop its completion.' },
        { at: 23.4, say: 'Banksy fills stencils on brick, leaves them bare on smooth walls.' },
        { at: 27.6, say: 'Bricks over a Mooney face break its chin-to-cheek contour.' },
      ],
      camera: [cam(1.5, [0.0, 0.8, 9.6], [0.0, 0.2, 0], 9.5), cam(16, [0.4, 0.6, 9.0], [0.2, 0.2, 0], 9.5), cam(32, [0.0, 0.7, 9.4], [0.0, 0.2, 0], 9.5)],
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 9.8, dur: 1.4, stagger: 0.3 }, { at: 19.0, dur: 1.6, stagger: 0.3 }],
      model: { text: 'our toy: cross-oriented inhibition 1 at the bipole', up: 0.86 },
    },
  ],
});

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'After Stephen Grossberg, Conscious Mind, Resonant Brain (2021), Chapter 4; on Wikipedia, Glass patterns and texture segmentation (CC BY-SA 4.0)',
  href: 'https://en.wikipedia.org/wiki/Glass_pattern',
  note: 'Our own drawings of Glass patterns, quilts and a fence; no figure of the book or of Beck\'s, Rubin\'s or Banksy\'s images is reproduced. The orderings of the textures are the published ones; our toy quilts and links only show the kind of grouping.',
});

export const ANCHORS = Object.freeze({
  domain: 'Kitchen and sewing room',
  anchors: Object.freeze([
    Object.freeze({ noun: 'salt', shares: 'pale grains scattered at random on dark stone' }),
    Object.freeze({ noun: 'quilt', shares: 'identical patches stitched in different arrangements' }),
    Object.freeze({ noun: 'iron filings', shares: 'settle into lines along a hidden field' }),
    Object.freeze({ noun: 'fence', shares: 'a cross-running barrier that cuts what meets it' }),
  ]),
});

export const CAST = Object.freeze([
  part('short-range, same-polarity cooperation', 'salt', 'salt', 'glass-patterns',
    'a dot pair inside one simple-cell lobe, summed: 1 + 1 fires, 1 + (−1) is silent', 'salt grains and a turned copy: same-coloured pairs line up into circles, a dark copy breaks them',
    'c07d1.glass-patterns', 'Salt and ash stand for light and dark against gray; cells pool contrast within a lobe, not grains.'),
  part('bipole groupings in textures', 'iron filings', 'iron', 'texture-segregation',
    'links between elements within range whose joining line lies within the band of both orientations', 'iron filings settling into lines along aligned stitches of a quilt',
    'c07d1.texture-segregation', 'Filings stand for invisible groupings and imply no magnetism; the ranking shown is the published one, not new data.'),
  part('spatial impenetrability', 'rope', 'thread', 'spatial-impenetrability',
    'a bipole between two collinear inducers, inhibited by cross-oriented activity at its own place', 'a rope between two posts that falls slack where a fence crosses it',
    'c07d1.spatial-impenetrability', 'Nothing is cut: cross-oriented cells inhibit bipoles only at their own positions, and the effect is invisible.'),
  part('brick edges blocking completion', 'wall', 'stone', 'spatial-impenetrability',
    'many cross-oriented edges along a figure\'s outline, each inhibiting the completing bipoles', 'a brick wall whose mortar lines stop a stencilled outline from closing',
    'c07d1.brick', 'A real wall blocks paint; here the bricks only inhibit an invisible boundary, and the figure is still drawn.'),
]);

export const PROOFS = Object.freeze({
  'c07d1.glass-patterns': P('A lobe sums its pair: a same-polarity pair (both light or both dark, contrast a) drives the cell of that polarity to [2a − Γ]⁺, firing whenever 2a > Γ; an opposite pair sums to 0 and leaves both polarity cells silent, whatever the contrast and threshold.',
    () => every(grid([0.2, 0.5, 1, 2], [0, 0.05, 0.1, 0.3], [1, -1]), ([a, G, sgn]) => {
      const pair = sgn * a + sgn * a; const fires = K.simple(pair, G) > 0 || K.simple(-pair, G) > 0;
      if (fires !== (2 * a > G)) return 'a same-polarity pair and its cell disagree';
      const opp = sgn * a - sgn * a; if (K.simple(opp, G) !== 0 || K.simple(-opp, G) !== 0) return 'an opposite pair fired';
      return true;
    })),
  'c07d1.texture-segregation': P('Filings lie only where a bipole would group: every link joins elements within range whose joining line is within the band of both orientations, the relation is symmetric, and widening the band never removes a link.',
    () => every(grid([QUILT_G, QUILT_I], [0.8, 1.2, 1.6], [5, 10, 20], [0, 1]), ([els, range, band, flip]) => {
      const set0 = flip ? els.map((e) => ({ ...e, x: -e.x })) : els;
      const links = C.groupLinks(set0, { range, band }); const wider = new Set(C.groupLinks(set0, { range, band: band + 10 }).map(String));
      const ang = (a, b) => { const d = Math.abs(((a - b) % 180) + 180) % 180; return Math.min(d, 180 - d); };
      for (const [i, j] of links) {
        const a = set0[i]; const b = set0[j]; const d = Math.hypot(b.x - a.x, b.y - a.y);
        const line = (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI;
        if (d > range || ang(line, a.theta) > band || ang(line, b.theta) > band) return 'a link a bipole would not make';
        if (!wider.has(String([i, j]))) return 'widening the band removed a link';
      }
      return true;
    })),
  'c07d1.spatial-impenetrability': P('The rope holds only without a fence: g(L) + g(R) − X > 1.5 with poles capped at 1, so any cross-oriented activity X ≥ 0.5 drops even two full poles, and with X = 0 it is the AND rule.',
    () => every(grid([0, 0.5, 0.8, 1, 3], [0.5, 0.8, 1, 3], [0, 0.25, 0.5, 1]), ([L, R, X]) => {
      const r = C.impenetrable({ L, R, X }); const and = K.bipoleAnd(L, R);
      if (X === 0 && r.fires !== and.fires) return 'not the AND rule';
      if (X >= 0.5 && r.fires) return 'grouped through a fence';
      if (Math.abs(r.sum - (and.sum - X)) > 1e-12) return 'sum';
      return true;
    })),
  'c07d1.brick': P('An outline completes on a smooth wall and not on brick: for each brick crossing count (one edge inhibiting 1 each, shared bipole) the completion fires only when no brick edge crosses it.',
    () => every(grid([0, 1, 2, 3], [0.8, 0.9, 1, 2, 5]), ([crossings, pole]) => {
      const r = C.impenetrable({ L: pole, R: pole, X: crossings });
      if (crossings === 0 && !r.fires) return 'the smooth wall failed';
      if (crossings > 0 && r.fires) return 'completed across brick';
      return true;
    })),
});

// =============================================== glass patterns ============================================================
const DISK = [0, 0.25, 0]; const R = 1.95; const TURN = (6 * Math.PI) / 180;
const DOTS = Array.from({ length: 200 }, (_, j) => { const r = R * 0.95 * Math.sqrt(hash(j, 1)); const a = hash(j, 2) * Math.PI * 2; return [r * Math.cos(a), r * Math.sin(a)]; });
const turned = DOTS.map(([x, y]) => [x * Math.cos(TURN) - y * Math.sin(TURN), x * Math.sin(TURN) + y * Math.cos(TURN)]);
const W = ([x, y], z = 0.16) => [DISK[0] + x, DISK[1] + y, z];
const pairs = DOTS.filter(([x, y]) => Math.hypot(x, y) > 0.35).map((d, i) => [W(d, 0.2), W(turned[DOTS.indexOf(d)], 0.2), i]);

const glassSet = set('gp', () => [
  floor('gp-floor'),
  { id: 'gp-disk', kind: 'disc', material: 'stone', channel: 1, tint: '#55565c', pos: DISK, radius: R, thick: 0.12, g: 260 },
  { id: 'gp-salt', kind: 'cloud', material: 'salt', body: false, g: 400, k: 1.3, points: (j) => W(DOTS[j % 200], 0.14) },
  { id: 'gp-copy', kind: 'cloud', material: 'salt', body: false, g: 400, k: 1.3, to: 2, points: (j) => W(turned[j % 200], 0.14) },
  { id: 'gp-ash', kind: 'cloud', material: 'ash', body: false, g: 400, k: 0.5, from: 2, points: (j) => W(turned[j % 200], 0.14) },
  { id: 'gp-pairs', kind: 'tubes', material: 'chalk', channel: 2, paths: pairs.map(([a, b]) => [a, b]), thick: 0.016, straight: true, g: 160, from: 1, to: 2 },
  ...slate('gp-slate', [3.3, 1.55, -0.2], [
    { text: `lobe: 1 + 1 = ${GLASS.sameSum}`, from: 1 },
    { text: `f = max(2 − ${GAMMA}, 0) = ${f2(GLASS.same)}`, from: 1 },
    { text: `lobe: 1 + (−1) = ${GLASS.oppSum}`, from: 2 },
    { text: `f = ${f2(GLASS.opposite)}`, from: 2 },
  ], { h: 0.2, from: 1 }),
], (l, end) => [
  lab('pair', 'chalk joins each pair a same-sign lobe catches', [0, 2.55, 0.2], { tone: 'light', size: 'xs', alpha: win(l, 10.4, 11.0, 18.6, 19.0) }),
  lab('ash', 'copy in dark ash on gray: no pair is caught', [0, 2.55, 0.2], { tone: 'ember', size: 'xs', alpha: win(l, 20.2, 20.8, 23.2, 23.6) }),
  lab('two', 'short range: one polarity, one orientation · long range: bipoles, both polarities', [0, 2.55, 0.2], { tone: 'gold', size: 'xs', alpha: win(l, 24.0, 24.6, 28.2, 28.6) }),
  lab('brk', 'salt and ash stand for light and dark: cells pool contrast, not grains', [0, 2.55, 0.2], { tone: 'dim', size: 'xs', alpha: end(29.0) }),
]);

// =============================================== texture segregation =======================================================
const QS = 0.4; const QG = [-3.35, -0.75, 0]; const QI = [0.95, -0.75, 0];
const qW = (o, e, z = 0.1) => [o[0] + e.x * QS, o[1] + (5 - e.y) * QS, z];
const stitch = (o, e) => { const p = qW(o, e, 0.12); const h = 0.12; const t = (e.theta * Math.PI) / 180; return [[p[0] - h * Math.cos(t), p[1] - h * Math.sin(t), p[2]], [p[0] + h * Math.cos(t), p[1] + h * Math.sin(t), p[2]]]; };
const linkPaths = (o, els, links) => links.map(([i, j]) => [qW(o, els[i], 0.16), qW(o, els[j], 0.16)]);
const BORDER_Y = (o) => o[1] + (5 - 2.5) * QS;

const textureSet = set('tx', () => [
  floor('tx-floor'),
  ...[['g', QG], ['i', QI]].flatMap(([k, o]) => [
    { id: `tx-cloth-${k}`, kind: 'slab', material: 'chalk', channel: 1, tint: k === 'g' ? '#cbb89a' : '#b9c0b0', pos: [o[0] + 3 * QS, o[1] + 2.5 * QS, 0], size: [7 * QS + 0.3, 6 * QS + 0.3, 0.06], g: 120 },
    { id: `tx-border-${k}`, kind: 'bar', material: 'rust', channel: 1, a: [o[0] - 0.2, BORDER_Y(o), 0.08], b: [o[0] + 6 * QS + 0.2, BORDER_Y(o), 0.08], thick: 0.01, g: 20 },
  ]),
  { id: 'tx-st-g', kind: 'tubes', material: 'thread', channel: 2, paths: QUILT_G.map((e) => stitch(QG, e)), thick: 0.02, straight: true, g: 200 },
  { id: 'tx-st-i', kind: 'tubes', material: 'thread', channel: 2, paths: QUILT_I.map((e) => stitch(QI, e)), thick: 0.02, straight: true, g: 200 },
  { id: 'tx-fil-g', kind: 'tubes', material: 'iron', channel: 3, paths: linkPaths(QG, QUILT_G, LINKS_G), thick: 0.012, straight: true, g: 220, from: 1 },
  { id: 'tx-fil-i', kind: 'tubes', material: 'iron', channel: 3, paths: linkPaths(QI, QUILT_I, LINKS_I), thick: 0.012, straight: true, g: 220, from: 1 },
  ...slate('tx-rank', [0, 2.05, -0.2], [
    { text: 'people:      right easier than left', from: 2 },
    { text: 'filters:     left easier than right', from: 2 },
    { text: '+ bipoles:   right easier than left', from: 2 },
  ], { h: 0.18, from: 2 }),
], (l, end) => [
  lab('g', `left: ${TEXTURE.gAcross} links cross the border`, [QG[0] + 3 * QS, QG[1] - 0.45, 0.2], { tone: 'gold', size: 'sm', alpha: end(9.8) }),
  lab('i', `right: ${TEXTURE.iAcross} cross · ${TEXTURE.iSeam} along it`, [QI[0] + 3 * QS, QI[1] - 0.45, 0.2], { tone: 'gold', size: 'sm', alpha: end(14.4) }),
  lab('bd', 'border', [QG[0] - 0.6, BORDER_Y(QG), 0.2], { tone: 'ember', size: 'xs', alpha: end(2.0) }),
  lab('bm', 'the Boltzmann Machine needs set biases and a cooling schedule', [0, -1.65, 0.6], { tone: 'dim', size: 'xs', alpha: win(l, 28.8, 29.4, 33.2, 33.6) }),
  lab('cc', 'complex channels: oriented filter, full-wave, larger filter; no bipoles', [0, -1.65, 0.6], { tone: 'dim', size: 'xs', alpha: win(l, 23.8, 24.4, 28.2, 28.6) }),
  lab('brk', 'filings stand for invisible groupings; the ranking is the published one', [0, -1.65, 0.6], { tone: 'dim', size: 'xs', alpha: win(l, 6.0, 6.6, 9.2, 9.6) }),
]);

// =============================================== spatial impenetrability ===================================================
const POSTS = [-3.6, -2.4, -1.2, 0, 1.2]; const PY = 0.9; const FENCE = 1; // the fence crosses the gap after post index 1
const ropeTaut = (a, b) => [[a, PY + 0.4, 0], [(a + b) / 2, PY + 0.32, 0], [b, PY + 0.4, 0]];
const ropeSlack = (a, b) => [[a, PY + 0.4, 0], [a + 0.3, PY - 0.2, 0.1], [b - 0.3, PY - 0.2, 0.1], [b, PY + 0.4, 0]];
const WALLS = { smooth: [-1.6, -1.05, 0], brick: [1.9, -1.05, 0] };
const corner = (c, sx, sy) => { const x = c[0] + sx * 0.75; const y = c[1] + sy * 0.55; return [[x, y + sy * -0.3, 0.12], [x, y, 0.12], [x + sx * -0.3, y, 0.12]]; };

const fenceSet = set('sp', () => [
  floor('sp-floor'),
  ...POSTS.map((x, i) => ({ id: `sp-post${i}`, kind: 'bar', material: 'stone', channel: 1, tint: '#8a8070', a: [x, FLOOR_Y + 2.4, 0], b: [x, PY + 0.55, 0], thick: 0.06, g: 20 })),
  { id: 'sp-ropes', kind: 'tubes', material: 'thread', channel: 2, paths: POSTS.slice(0, -1).filter((_, i) => i !== FENCE).map((x, i) => ropeTaut(x, POSTS[POSTS.indexOf(x) + 1])), thick: 0.03, g: 160 },
  { id: 'sp-ropeA', kind: 'tubes', material: 'thread', channel: 2, paths: [ropeTaut(POSTS[FENCE], POSTS[FENCE + 1])], thick: 0.03, g: 50, to: 1 },
  { id: 'sp-ropeB', kind: 'tubes', material: 'thread', channel: 2, paths: [ropeSlack(POSTS[FENCE], POSTS[FENCE + 1])], thick: 0.03, g: 50, from: 1 },
  { id: 'sp-fence', kind: 'bar', material: 'stone', channel: 1, tint: '#6d5a48', a: [(POSTS[FENCE] + POSTS[FENCE + 1]) / 2, PY - 0.3, 0.1], b: [(POSTS[FENCE] + POSTS[FENCE + 1]) / 2, PY + 1.0, 0.1], thick: 0.07, g: 30, from: 1 },
  // two walls with the same four corner inducers: the completed outline (thread) closes only on the smooth one
  ...Object.entries(WALLS).map(([k, c]) => ({ id: `sp-wall-${k}`, kind: 'slab', material: 'stone', channel: 1, tint: k === 'brick' ? '#9a4c36' : '#a8a196', pos: c, size: [2.6, 1.7, 0.08], g: 120, from: 2 })),
  { id: 'sp-mortar', kind: 'grid', material: 'iron', channel: 1, tint: '#d8d0c0', pos: [WALLS.brick[0], WALLS.brick[1], 0.1], xs: [-1.3, -0.65, 0, 0.65, 1.3], ys: [-0.85, -0.5, -0.15, 0.2, 0.55, 0.85], z: 0, thick: 0.015, g: 80, from: 2 },
  ...Object.entries(WALLS).map(([k, c]) => ({ id: `sp-corners-${k}`, kind: 'tubes', material: 'iron', channel: 3, tint: '#18181c', paths: [[1, 1], [-1, 1], [1, -1], [-1, -1]].map(([sx, sy]) => corner(c, sx, sy)), thick: 0.035, straight: true, g: 80, from: 2 })),
  { id: 'sp-outline', kind: 'tubes', material: 'thread', channel: 2, paths: [[[WALLS.smooth[0] - 0.75, WALLS.smooth[1] - 0.55, 0.14], [WALLS.smooth[0] + 0.75, WALLS.smooth[1] - 0.55, 0.14], [WALLS.smooth[0] + 0.75, WALLS.smooth[1] + 0.55, 0.14], [WALLS.smooth[0] - 0.75, WALLS.smooth[1] + 0.55, 0.14], [WALLS.smooth[0] - 0.75, WALLS.smooth[1] - 0.55, 0.14]]], thick: 0.014, straight: true, g: 80, from: 2 },
], (l, end) => [
  lab('free', `no fence: ${f2(ROPE.free.sum)} > 1.5, taut`, [POSTS[3] + 0.6, PY + 1.15, 0.2], { tone: 'thread', size: 'xs', alpha: end(5.4) }),
  lab('fenced', `fence: ${f2(ROPE.fenced.sum)} < 1.5, slack`, [(POSTS[FENCE] + POSTS[FENCE + 1]) / 2, PY + 1.35, 0.2], { tone: 'ember', size: 'xs', alpha: end(10.2) }),
  lab('wire', 'a k-cell excites k-bipoles, inhibits other bipoles at its place', [2.6, PY + 1.6, 0], { tone: 'light', size: 'xs', alpha: win(l, 5.4, 6.0, 9.2, 9.6) }),
  lab('sm', 'smooth wall: the outline completes', [WALLS.smooth[0], WALLS.smooth[1] + 1.1, 0.3], { tone: 'thread', size: 'xs', alpha: end(19.8) }),
  lab('br', 'brick: mortar edges block it', [WALLS.brick[0], WALLS.brick[1] + 1.1, 0.3], { tone: 'ember', size: 'xs', alpha: end(20.2) }),
  lab('tj', 'the same blocking starts figure-ground at T-junctions', [2.6, PY + 1.6, 0], { tone: 'dim', size: 'xs', alpha: win(l, 14.8, 15.4, 18.4, 18.8) }),
  lab('brk', 'nothing is cut: inhibition acts only at the crossing place', [2.6, PY + 1.6, 0], { tone: 'dim', size: 'xs', alpha: end(24.0) }),
]);

const SETS = Object.freeze({ 'glass-patterns': glassSet, 'texture-segregation': textureSet, 'spatial-impenetrability': fenceSet });
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
export { LINK_P };

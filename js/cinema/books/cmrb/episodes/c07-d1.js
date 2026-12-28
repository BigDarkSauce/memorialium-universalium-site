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
import { floor, slate, FLOOR_Y, phonedAt } from './c04-parts.js';
import { easel } from './c09-kit.js';
import { standSlate } from './c03-kit.js';
import { f2, GAMMA, GLASS, QUILT_G, QUILT_I, LINKS_G, LINKS_I, LINK_P, TEXTURE, ROPE } from './c07-values.js';
// tubes paths meant to curve (the renderer runs a smooth curve through them): why each is smooth
const SMOOTH_ROPE = 'a slack rope sags';

const FT = FLOOR_Y + 0.03; // the floor slab's upper face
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
      camera: phonedAt([cam(0, [0.6, 0.5, 9.4], [0.6, 0.3, 0], 9.5), cam(34, [0.9, 0.6, 9.0], [0.7, 0.3, 0], 9.5)], [[0, [0, 0.25, 0], 4.6], [9.6, [1.6, 0.6, 0], 7.4]]),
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
      camera: phonedAt([cam(1.5, [0.0, 0.4, 9.6], [0.0, 0.3, 0], 9.5), cam(34, [0.2, 0.6, 9.2], [0.0, 0.3, 0], 9.5)], [[0, [0.2, 0.2, 0], 8], [9.6, [-1.95, 0.1, 0], 3.6], [14.2, [2.35, 0.1, 0], 3.6], [18.8, [0, 1.9, -0.2], 4.8], [28.4, [0.2, 0.2, 0], 8]]),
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
      camera: phonedAt([cam(1.5, [0.0, 0.8, 9.6], [0.0, 0.2, 0], 9.5), cam(16, [0.4, 0.6, 9.0], [0.2, 0.2, 0], 9.5), cam(32, [0.0, 0.7, 9.4], [0.0, 0.2, 0], 9.5)], [[0, [-1.2, 0.8, -0.4], 5.4], [9.6, [-1.8, 1, -0.4], 3.4], [14.4, [-1.2, 0.8, -0.4], 5.4], [18.8, [0.15, -0.9, 0], 6.4]]),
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

/** Appends one negative control to a run: `rejects()` is true when the same check refuses a deliberately wrong case. */
const control = (r, rejects, what) => {
  if (!r.ok) return r;
  let ok = false; try { ok = rejects() === true; } catch { ok = false; }
  return ok ? { ok: true, cases: r.cases + 1 } : { ok: false, cases: r.cases + 1, fault: `negative control accepted: ${what}` };
};
/**
 * A simple cell's lobe laid along one drawn Glass pair (a dot p and its turned copy q, each a Gaussian of contrast 1 and
 * width σ = |q − p|/8): the light it gathers, sampled at 40 × 16 midpoints of a box covering both dots (or, `half`, only the
 * copy's half), in units of one dot. `copy` is +1 for a copy in salt (same sign) and −1 in ash.
 */
function lobeOnPair(p, q, copy, half = false) {
  const dx = q[0] - p[0]; const dy = q[1] - p[1]; const d = Math.hypot(dx, dy); const sg = d / 8;
  const ux = dx / d; const uy = dy / d; const mx = (p[0] + q[0]) / 2; const my = (p[1] + q[1]) / 2;
  const dot = (x, y, c) => Math.exp(-((x - c[0]) ** 2 + (y - c[1]) ** 2) / (2 * sg * sg));
  const nu = 40; const nv = 16; const u0 = half ? 0 : -d; const len = half ? d : 2 * d; const wid = 8 * sg;
  let s = 0;
  for (let a = 0; a < nu; a++) for (let b = 0; b < nv; b++) {
    const u = u0 + ((a + 0.5) * len) / nu; const v = -wid / 2 + ((b + 0.5) * wid) / nv;
    const x = mx + ux * u - uy * v; const y = my + uy * u + ux * v;
    s += dot(x, y, p) + copy * dot(x, y, q);
  }
  return (s * (len / nu) * (wid / nv)) / (2 * Math.PI * sg * sg);
}
/** Glass pairs as the film draws them (dots farther than 0.35 from the centre): the checks of one pair at contrast a and threshold G. */
function glassCheck(lobe, p, q, a, G) {
  const mid = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]; const v = [q[0] - p[0], q[1] - p[1]];
  if (Math.abs(mid[0] * v[0] + mid[1] * v[1]) > 1e-12) return 'the pair is not tangent to a circle round the centre';
  const same = a * lobe(p, q, 1); const opp = a * lobe(p, q, -1);
  if (Math.abs(same - 2 * a) > 2e-3 * a) return `same-sign lobe gathered ${same}, not 2a`;
  if ((K.simple(same, G) > 0) !== (2 * a > G) || Math.abs(K.simple(same, G) - Math.max(2 * a - G, 0)) > 2e-3 * a) return 'the same-polarity cell';
  if (K.simple(opp, G) > 0 || K.simple(-opp, G) > 0) return 'an opposite pair fired a cell';
  return true;
}
/** Bipole links by a second algorithm: unit vectors, |cos| of the angle to each element's axis at least cos(band); pairs within 1e-9 of a bound are left out. */
function vectorLinks(els, { range, band }) {
  const out = []; const borderline = new Set(); const cb = Math.cos((band * Math.PI) / 180);
  for (let i = 0; i < els.length; i++) for (let j = i + 1; j < els.length; j++) {
    const dx = els[j].x - els[i].x; const dy = els[j].y - els[i].y; const d = Math.hypot(dx, dy);
    if (d === 0) continue;
    const c = (e) => Math.abs((dx * Math.cos((e.theta * Math.PI) / 180) + dy * Math.sin((e.theta * Math.PI) / 180)) / d);
    const ci = c(els[i]); const cj = c(els[j]);
    if (Math.abs(d - range) < 1e-9 || Math.abs(ci - cb) < 1e-9 || Math.abs(cj - cb) < 1e-9) { borderline.add(`${i},${j}`); continue; }
    if (d < range && ci > cb && cj > cb) out.push(`${i},${j}`);
  }
  return { out, borderline };
}
const sameLinks = (links, { out, borderline }) => {
  const a = links.map(String).filter((k) => !borderline.has(k)).sort(); const b = [...out].sort();
  return JSON.stringify(a) === JSON.stringify(b);
};
const across = (els, links) => links.filter((k) => { const [i, j] = String(k).split(',').map(Number); return (els[i].y < 2.5) !== (els[j].y < 2.5); }).length;
const alongSeam = (els, links) => links.filter((k) => { const [i, j] = String(k).split(',').map(Number); return els[i].y === 2 && els[j].y === 2; }).length;
/** The checks of the fence on a pair of poles L, R with fence X, for a bipole rule `rope({ L, R, X })`. */
function fenceCheck(rope, L, R, X) {
  const r = rope({ L, R, X });
  if (X === 0 && (L === 0 || R === 0) && r.fires) return 'one post held the rope';
  if (X === 0 && L >= 0.8 && R >= 0.8 && !r.fires) return 'two posts failed without a fence';
  if (X >= 0.5 && r.fires) return 'grouped through a fence';
  if (!r.fires && rope({ L, R, X: X + 0.25 }).fires) return 'more fence helped';
  if (r.fires && !rope({ L: L + 0.5, R, X }).fires) return 'more pole input broke the rope';
  return true;
}
/** The open stretch of each side of the outline (between the corner inducers, relative to the wall's centre) and its orientation. */
const SIDES = [{ fixed: 0.55, from: -0.45, to: 0.45, horizontal: true }, { fixed: -0.55, from: -0.45, to: 0.45, horizontal: true },
  { fixed: 0.75, from: -0.25, to: 0.25, horizontal: false }, { fixed: -0.75, from: -0.25, to: 0.25, horizontal: false }];
/** Completing bipoles along every side every 0.05: X at a cell is the number of cross-oriented mortar lines within 0.025 of it. */
function outline(mortar, pole, inh = 1) {
  const cells = [];
  for (const s of SIDES) for (let k = 0; k < Math.round((s.to - s.from) / 0.05); k++) {
    const t = s.from + (k + 0.5) * 0.05;
    const cross = (s.horizontal ? mortar.xs : mortar.ys).filter((m) => Math.abs(m - t) <= 0.025 + 1e-9).length;
    cells.push({ side: s, crossed: cross > 0, fires: C.impenetrable({ L: pole, R: pole, X: cross, inh }).fires });
  }
  return cells;
}

export const PROOFS = Object.freeze({
  'c07d1.glass-patterns': P('A lobe sums its pair, measured on the drawn pattern: for every drawn pair (a dot and its copy turned 6°, farther than 0.35 from the centre), at three contrasts and three thresholds, the pair is tangent to a circle round the centre; a lobe laid along it, gathering two Gaussian dots sampled at 640 points, collects 2a (to 0.1%) when the copy is salt, so the cell of that polarity outputs [2a − Γ]⁺ and fires whenever 2a > Γ; with the copy in ash it collects 0 and neither polarity cell fires. Negative control: a lobe covering only the copy\'s half gathers −a from an ash pair and fires the dark cell, which the check catches.',
    () => {
      const ps = DOTS.map((d, j) => [d, turned[j]]).filter(([d]) => Math.hypot(d[0], d[1]) > 0.35);
      return control(every(grid(ps, [0.2, 0.5, 1], [0.05, 0.1, 0.3]), ([[p, q], a, G]) => glassCheck(lobeOnPair, p, q, a, G)),
        () => glassCheck((p, q, c) => lobeOnPair(p, q, c, true), ps[0][0], ps[0][1], 0.5, 0.1) !== true, 'a half lobe fired on an ash pair');
    }),
  'c07d1.texture-segregation': P('Filings lie only where a bipole would group, found by two algorithms: for both quilts and their mirror images, ranges 1.2, 1.5 and 2.5 and bands 10°, 30° and 50° (36 cases, 32 to 304 links each), groupLinks (angles mod 180°) gives exactly the links of a second test on unit vectors (|cos| of the angle to both elements\' axes ≥ cos band, distance < range; pairs within 1e-9 of a bound left out), and recounted by the second test the film\'s quilts have 7 links across the left border, none across the right one and 6 along its seam, as printed. Negative control: a test that looks at only one element\'s orientation links the right quilt across its border, which the comparison catches.',
    () => {
      const mirror = (els) => els.map((e) => ({ ...e, x: -e.x, theta: (180 - e.theta) % 180 }));
      const r = every(grid([QUILT_G, QUILT_I, mirror(QUILT_G), mirror(QUILT_I)], [1.2, 1.5, 2.5], [10, 30, 50]), ([els, range, band]) => (sameLinks(C.groupLinks(els, { range, band }), vectorLinks(els, { range, band })) ? true : 'the two algorithms disagree'));
      if (!r.ok) return r;
      const g = vectorLinks(QUILT_G, LINK_P).out; const i = vectorLinks(QUILT_I, LINK_P).out;
      if (!(across(QUILT_G, g) === 7 && TEXTURE.gAcross === 7 && across(QUILT_I, i) === 0 && TEXTURE.iAcross === 0 && alongSeam(QUILT_I, i) === 6 && TEXTURE.iSeam === 6)) return { ok: false, cases: r.cases, fault: 'the printed counts' };
      const oneEnded = (els, { range, band }) => { const out = []; const cb = Math.cos((band * Math.PI) / 180); for (let a = 0; a < els.length; a++) for (let b = a + 1; b < els.length; b++) { const dx = els[b].x - els[a].x; const dy = els[b].y - els[a].y; const d = Math.hypot(dx, dy); if (d && d < range && Math.abs((dx * Math.cos((els[b].theta * Math.PI) / 180) + dy * Math.sin((els[b].theta * Math.PI) / 180)) / d) > cb) out.push(`${a},${b}`); } return { out, borderline: new Set() }; };
      return control(r, () => !sameLinks(C.groupLinks(QUILT_I, LINK_P), oneEnded(QUILT_I, LINK_P)), 'a one-ended test matched the bipole links');
    }),
  'c07d1.spatial-impenetrability': P('The rope holds only without a fence: for five and four pole inputs (0 to 3) and four fence strengths (80 cases), with no fence one post never holds the rope and two posts of 0.8 or more always do; any cross-oriented activity X ≥ 0.5 drops even two full poles; more fence never helps and more pole input never breaks it; and the film\'s rope reads 1.6 free and 0.6 fenced, either side of 1.5. Negative control: a fence inhibiting at 0.4 per unit lets two full poles through X = 0.5, which the check catches.',
    () => {
      const r = every(grid([0, 0.5, 0.8, 1, 3], [0.5, 0.8, 1, 3], [0, 0.25, 0.5, 1]), ([L, R, X]) => fenceCheck(C.impenetrable, L, R, X));
      if (r.ok && !(Math.abs(ROPE.free.sum - 1.6) < 1e-12 && ROPE.free.fires && Math.abs(ROPE.fenced.sum - 0.6) < 1e-12 && !ROPE.fenced.fires)) return { ok: false, cases: r.cases, fault: 'the film\'s ropes' };
      return control(r, () => fenceCheck((o) => C.impenetrable({ ...o, inh: 0.4 }), 3, 3, 0.5) !== true, 'a weak fence let the rope hold');
    }),
  'c07d1.brick': P('An outline completes on a smooth wall and not on brick, read off the drawn walls: completing bipoles every 0.05 along the open stretch of each side of the outline (between its corner inducers), for pole inputs 0.8 to 5 on both walls (each cell a case), fire everywhere on the smooth wall; on the brick wall a cell fails exactly where a cross-oriented line of the drawn mortar grid crosses its place (lines parallel to a side do not count), so the top and bottom break at the vertical joint, the left and right at the two bed joints, and no side of the brick outline completes. Negative control: mortar that inhibits at only 0.3 lets every brick side complete, which the check catches.',
    () => {
      const run = (inh) => {
        const cases = grid([0.8, 1, 2, 5], ['smooth', 'brick']).flatMap(([pole, wall]) => outline(wall === 'brick' ? MORTAR : { xs: [], ys: [] }, pole, inh).map((c) => [pole, wall, c]));
        const r = every(cases, ([, wall, c]) => (wall === 'smooth' ? (c.fires ? true : 'the smooth wall failed') : (c.fires !== c.crossed ? true : 'a cell disagrees with the mortar at its place')));
        if (!r.ok) return r;
        for (const pole of [0.8, 1, 2, 5]) { const cells = outline(MORTAR, pole, inh); if (!SIDES.every((sd) => cells.some((c) => c.side === sd && !c.fires))) return { ok: false, cases: r.cases, fault: 'a brick side completed' }; }
        return r;
      };
      return control(run(1), () => run(0.3).ok === false, 'weak mortar let the brick outline close');
    }),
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
    ...easel(`tx-ez${k}`, { x: [o[0] + 3 * QS - (7 * QS + 0.3) / 2, o[0] + 3 * QS + (7 * QS + 0.3) / 2], y: [o[1] + 2.5 * QS - (6 * QS + 0.3) / 2, o[1] + 2.5 * QS + (6 * QS + 0.3) / 2], z: 0, d: 0.06, floorY: FT }),
    { id: `tx-border-${k}`, kind: 'bar', material: 'rust', channel: 1, a: [o[0] - 0.2, BORDER_Y(o), 0.08], b: [o[0] + 6 * QS + 0.2, BORDER_Y(o), 0.08], thick: 0.01, g: 20 },
  ]),
  { id: 'tx-st-g', kind: 'tubes', material: 'thread', channel: 2, paths: QUILT_G.map((e) => stitch(QG, e)), thick: 0.02, straight: true, g: 200 },
  { id: 'tx-st-i', kind: 'tubes', material: 'thread', channel: 2, paths: QUILT_I.map((e) => stitch(QI, e)), thick: 0.02, straight: true, g: 200 },
  { id: 'tx-fil-g', kind: 'tubes', material: 'iron', channel: 3, paths: linkPaths(QG, QUILT_G, LINKS_G), thick: 0.012, straight: true, g: 220, from: 1 },
  { id: 'tx-fil-i', kind: 'tubes', material: 'iron', channel: 3, paths: linkPaths(QI, QUILT_I, LINKS_I), thick: 0.012, straight: true, g: 220, from: 1 },
  ...standSlate('tx-rank', [0, 2.05, -0.2], [
    'people:      right easier than left',
    'filters:     left easier than right',
    '+ bipoles:   right easier than left',
  ], { h: 0.18, gap: 1.55, from: 2 }),
], (l, end) => [
  lab('g', `left: ${TEXTURE.gAcross} links cross the border`, [QG[0] + 3 * QS, QG[1] - 0.45, 0.2], { tone: 'gold', size: 'sm', alpha: end(9.8) }),
  lab('i', `right: ${TEXTURE.iAcross} cross · ${TEXTURE.iSeam} along it`, [QI[0] + 3 * QS, QI[1] - 0.45, 0.2], { tone: 'gold', size: 'sm', alpha: end(14.4) }),
  lab('bd', 'border', [QG[0] + 6 * QS + 0.75, BORDER_Y(QG), 0.2], { tone: 'ember', size: 'xs', alpha: end(2.0) }),
  lab('bm', 'the Boltzmann Machine needs set biases and a cooling schedule', [0, -1.65, 0.6], { tone: 'dim', size: 'xs', alpha: win(l, 28.8, 29.4, 33.2, 33.6) }),
  lab('cc', 'complex channels: oriented filter, full-wave, larger filter; no bipoles', [0, -1.65, 0.6], { tone: 'dim', size: 'xs', alpha: win(l, 23.8, 24.4, 28.2, 28.6) }),
  lab('brk', 'filings stand for invisible groupings; the ranking is the published one', [0, -1.65, 0.6], { tone: 'dim', size: 'xs', alpha: win(l, 6.0, 6.6, 9.2, 9.6) }),
]);

// =============================================== spatial impenetrability ===================================================
const POSTS = [-3.6, -2.4, -1.2, 0, 1.2]; const PY = 0.9; const FENCE = 1; // the fence crosses the gap after post index 1
const RZ = -0.4; // the posts, ropes and fence stand behind the two walls
const ropeTaut = (a, b) => [[a, PY + 0.4, RZ], [(a + b) / 2, PY + 0.32, RZ], [b, PY + 0.4, RZ]];
const ropeSlack = (a, b) => [[a, PY + 0.4, RZ], [a + 0.3, PY - 0.2, RZ + 0.1], [b - 0.3, PY - 0.2, RZ + 0.1], [b, PY + 0.4, RZ]];
const WALLS = { smooth: [-1.6, -1.05, 0], brick: [1.9, -1.05, 0] };
/** The brick wall's mortar joints, relative to its centre: vertical joints at xs, bed joints at ys (drawn and read by the proof). */
const MORTAR = Object.freeze({ xs: Object.freeze([-1.3, -0.65, 0, 0.65, 1.3]), ys: Object.freeze([-0.85, -0.5, -0.15, 0.2, 0.55, 0.85]) });
const corner = (c, sx, sy) => { const x = c[0] + sx * 0.75; const y = c[1] + sy * 0.55; return [[x, y + sy * -0.3, 0.12], [x, y, 0.12], [x + sx * -0.3, y, 0.12]]; };

const fenceSet = set('sp', () => [
  floor('sp-floor'),
  ...POSTS.map((x, i) => ({ id: `sp-post${i}`, kind: 'bar', material: 'stone', channel: 1, tint: '#8a8070', a: [x, FT, RZ], b: [x, PY + 0.55, RZ], thick: 0.06, g: 30 })),
  { id: 'sp-ropes', kind: 'tubes', material: 'thread', channel: 2, paths: POSTS.slice(0, -1).filter((_, i) => i !== FENCE).map((x, i) => ropeTaut(x, POSTS[POSTS.indexOf(x) + 1])), thick: 0.03, g: 160 },
  { id: 'sp-ropeA', kind: 'tubes', material: 'thread', channel: 2, paths: [ropeTaut(POSTS[FENCE], POSTS[FENCE + 1])], thick: 0.03, g: 50, to: 1 },
  { id: 'sp-ropeB', kind: 'tubes', smooth: SMOOTH_ROPE, material: 'thread', channel: 2, paths: [ropeSlack(POSTS[FENCE], POSTS[FENCE + 1])], thick: 0.03, g: 50, from: 1 },
  { id: 'sp-fence', kind: 'bar', material: 'wood', channel: 1, a: [(POSTS[FENCE] + POSTS[FENCE + 1]) / 2, FT, RZ + 0.1], b: [(POSTS[FENCE] + POSTS[FENCE + 1]) / 2, PY + 1.0, RZ + 0.1], thick: 0.07, g: 30, from: 1 },
  // two walls with the same four corner inducers: the completed outline (thread) closes only on the smooth one
  ...Object.entries(WALLS).map(([k, c]) => ({ id: `sp-wall-${k}`, kind: 'slab', material: 'stone', channel: 1, tint: k === 'brick' ? '#9a4c36' : '#a8a196', pos: c, size: [2.6, 1.7, 0.08], g: 120, from: 2 })),
  { id: 'sp-mortar', kind: 'grid', material: 'iron', channel: 1, tint: '#d8d0c0', pos: [WALLS.brick[0], WALLS.brick[1], 0.1], xs: MORTAR.xs, ys: MORTAR.ys, z: 0, thick: 0.015, g: 80, from: 2 },
  ...Object.entries(WALLS).map(([k, c]) => ({ id: `sp-corners-${k}`, kind: 'tubes', material: 'iron', channel: 3, tint: '#18181c', paths: [[1, 1], [-1, 1], [1, -1], [-1, -1]].map(([sx, sy]) => corner(c, sx, sy)), thick: 0.035, straight: true, g: 80, from: 2 })),
  { id: 'sp-outline', kind: 'tubes', material: 'thread', channel: 2, paths: [[[WALLS.smooth[0] - 0.75, WALLS.smooth[1] - 0.55, 0.14], [WALLS.smooth[0] + 0.75, WALLS.smooth[1] - 0.55, 0.14], [WALLS.smooth[0] + 0.75, WALLS.smooth[1] + 0.55, 0.14], [WALLS.smooth[0] - 0.75, WALLS.smooth[1] + 0.55, 0.14], [WALLS.smooth[0] - 0.75, WALLS.smooth[1] - 0.55, 0.14]]], thick: 0.014, straight: true, g: 80, from: 2 },
], (l, end) => [
  lab('free', `no fence: ${f2(ROPE.free.sum)} > 1.5, taut`, [POSTS[3] + 0.6, PY + 0.9, 0.2], { tone: 'thread', size: 'xs', alpha: Math.max(win(l, 5.4, 6.0, 9.2, 9.6), win(l, 14.6, 15.2, 32, 33)) }),
  lab('fenced', `fence: ${f2(ROPE.fenced.sum)} < 1.5, slack`, [(POSTS[FENCE] + POSTS[FENCE + 1]) / 2, PY + 1.35, 0.2], { tone: 'ember', size: 'xs', alpha: end(10.2) }),
  lab('wire', 'a k-cell excites k-bipoles, inhibits other bipoles at its place', [-1.2, PY + 1.9, 0], { tone: 'light', size: 'xs', alpha: win(l, 5.4, 6.0, 9.2, 9.6) }),
  lab('sm', 'smooth wall: the outline completes', [WALLS.smooth[0], WALLS.smooth[1] + 1.1, 0.3], { tone: 'thread', size: 'xs', alpha: end(19.8) }),
  lab('br', 'brick: mortar edges block it', [WALLS.brick[0], WALLS.brick[1] + 1.1, 0.3], { tone: 'ember', size: 'xs', alpha: end(20.2) }),
  lab('tj', 'the same blocking starts figure-ground at T-junctions', [-1.2, PY + 1.9, 0], { tone: 'dim', size: 'xs', alpha: win(l, 14.8, 15.4, 18.4, 18.8) }),
  lab('brk', 'nothing is cut: inhibition acts only at the crossing place', [0.15, PY + 1.9, 0], { tone: 'dim', size: 'xs', alpha: end(24.0) }),
]);

const SETS = Object.freeze({ 'glass-patterns': glassSet, 'texture-segregation': textureSet, 'spatial-impenetrability': fenceSet });
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
export { LINK_P };

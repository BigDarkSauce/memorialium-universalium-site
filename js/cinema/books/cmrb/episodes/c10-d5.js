/**
 * Film c10, deep dive 5: "Two kinds of learning: What and Where" (plan: coverage/s1.json c10d5, cluster ch01.P). It branches
 * from the scene "seal-map". The plan's single scene is told in three: the library (What), the tailor (Where), the two
 * hemispheres (cerebral dominance and the split brain).
 *   library      shelves that never discard a book: ART 1 adds a category and keeps the old ones (ch01.P.2)
 *   tailor       the gap T − P chalked closed; a gain re-chalked every year as the arm grows (ch01.P.1-2)
 *   hemispheres  two halves joined by a bridge; cut it, and a left-field flash cannot be named (ch01.P.3)
 * Every number is computed (js/core/cmrb/art.js, c10-seeing.js) and rounded half up; the letters and the arm are ours.
 */
import { makeDive, indexOf, part, P } from '../../../dive-kit.js';
import { every } from '../../../episodes/ep01-parts.js';
import { art1, grid as bitsOf, LETTERS, and } from '../../../../core/cmrb/art.js';
import { differenceVector, recalibrate, splitBrain } from '../../../../core/cmrb/c10-seeing.js';
import { set, lab, win, slate, txt, cloud, table, cam, clamp01, FY } from './c10-kit.js';
import * as V from './c10-values.js';

const { f3, f1 } = V;
const grid = (...axes) => axes.reduce((acc, ax) => acc.flatMap((c) => ax.map((v) => [...c, v])), [[]]);
const S3 = { at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 };
const R = V.REACH;

export const PLAY = Object.freeze({
  id: 'c10d5',
  title: 'Two kinds of learning: What and Where',
  scenes: [
    {
      id: 'library', dur: 28, title: 'A library that keeps every book',
      beats: [
        { at: 0.4, say: 'Two kinds of learning live in two streams: What and Where.' },
        { at: 4.8, say: 'The library keeps every book it learns: no catastrophic forgetting.' },
        { at: 9.2, say: `Our letters A to D: ${V.LIB.before} categories; one new book, H, makes ${V.LIB.after}.` },
        { at: 13.6, say: 'The old prototypes are untouched: learning only where expectation and input agree.' },
        { at: 18.0, say: 'Excitatory matching, match learning: categories that ignore view, size and place.' },
        { at: 22.4, say: 'Being invariant, the library cannot point to where anything is.' },
        { at: 25.4, say: 'It still refines: a book may move to a finer shelf.' },
      ],
      camera: [cam(0, [0.0, 1.4, 9.0], [0, 0.3, 0], 9.5), cam(14, [0.4, 1.2, 8.6], [0.3, 0.3, 0], 9.5), cam(28, [0.0, 1.4, 9.2], [0, 0.3, 0], 9.5)],
      shots: [S3, { at: 5.0, dur: 1.0, stagger: 0.2 }, { at: 9.4, dur: 1.0, stagger: 0.2 }, { at: 13.8, dur: 1.0, stagger: 0.2 }, { at: 25.6, dur: 1.0, stagger: 0.2 }],
      model: { text: 'our 5 × 5 letters; ART 1, vigilance 0.9', up: 0.86 },
    },
    {
      id: 'tailor', dur: 30, title: 'A tailor who wipes last year\'s chalk',
      beats: [
        { at: 0.4, say: 'The tailor measures the gap between where the hand is and should be.' },
        { at: 4.8, say: `The difference vector T − P: ${f1(R[0].length)}, then ${f1(R[1].length)} halfway, then ${f1(R[2].length)}.` },
        { at: 9.2, say: 'Inhibitory matching: the signal falls silent exactly at success.' },
        { at: 13.6, say: `Each year the gain is re-chalked to the arm: ${V.CALIB.w.map(f3).join(', ')}.` },
        { at: 18.0, say: `Keeping the infant's chalk would miss the adult arm by ${f3(V.STALE.infantOnAdult)}.` },
        { at: 22.4, say: 'Here forgetting is good: maps for small limbs must be wiped.' },
        { at: 26.4, say: 'A match that is zero cannot resonate: motor commands are never conscious.' },
      ],
      camera: [cam(1.6, [0.0, 1.4, 9.0], [0, 0.2, 0], 9.5), cam(15, [0.4, 1.2, 8.6], [0.3, 0.2, 0], 9.5), cam(30, [0.0, 1.4, 9.2], [0, 0.3, 0], 9.5)],
      shots: [S3, { at: 5.0, dur: 1.0, stagger: 0.2 }, { at: 13.8, dur: 1.0, stagger: 0.2 }, { at: 18.2, dur: 1.0, stagger: 0.2 }, { at: 22.6, dur: 1.0, stagger: 0.2 }],
      model: { text: 'our arm: lengths 1, 1.4, 1.8, 2.2; six trials a year, rate 0.5', up: 0.86 },
    },
    {
      id: 'hemispheres', dur: 26, title: 'Two halves joined by a bridge',
      beats: [
        { at: 0.4, say: 'A body with two of everything, run by a brain in two halves.' },
        { at: 4.8, say: 'Symmetry is broken: left analytic and temporal, right holistic and spatial.' },
        { at: 9.2, say: 'Spatial and temporal resets differ; keeping them apart avoids interference.' },
        { at: 13.6, say: `Cut the bridge: a left-field flash reaches the ${V.SPLIT.cutLeft.reaches} half, unnamed.` },
        { at: 18.0, say: `A right-field flash reaches the ${V.SPLIT.cutRight.reaches} half, where speech is: named.` },
        { at: 22.4, say: 'Sperry and Gazzaniga\'s patients behaved almost as if with two brains.' },
      ],
      camera: [cam(1.6, [0.0, 1.8, 8.8], [0, 0.2, 0], 9), cam(13, [0.0, 2.0, 8.4], [0, 0.2, 0], 9), cam(26, [0.3, 1.8, 9.0], [0.2, 0.2, 0], 9)],
      shots: [S3, { at: 5.0, dur: 1.0, stagger: 0.2 }, { at: 13.8, dur: 1.0, stagger: 0.2 }, { at: 18.2, dur: 1.0, stagger: 0.2 }],
      model: { text: 'our logic: crossed fields, speech on the left', up: 0.86 },
    },
  ],
});

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'After Stephen Grossberg, Conscious Mind, Resonant Brain (2021), Chapter 1; on Wikipedia, two-streams hypothesis and split-brain (CC BY-SA 4.0)',
  href: 'https://en.wikipedia.org/wiki/Split-brain',
  note: 'Our own words and drawings; no text or figure of the book is reproduced. The letters, the reach and the arm\'s growth are ours, computed by js/core/cmrb/art.js and c10-seeing.js.',
});

export const ANCHORS = Object.freeze({
  domain: 'Library and tailor',
  anchors: Object.freeze([
    Object.freeze({ noun: 'scroll', shares: 'kept on its shelf and never thrown out' }),
    Object.freeze({ noun: 'chalk', shares: 'marks that are wiped and drawn again' }),
    Object.freeze({ noun: 'ruler', shares: 'measures the gap left to close' }),
    Object.freeze({ noun: 'bridge', shares: 'joins two halves that can be cut apart' }),
  ]),
});

export const CAST = Object.freeze([
  part('match learning in the What stream', 'scroll', 'chalk', 'library', 'a new category learned while every old prototype is kept (ART 1, fast learning)', 'scrolls added to a library\'s shelves without removing any',
    'c10d5.library', 'The library still learns; one book is re-shelved to a refined category without removing others.'),
  part('mismatch learning in the Where stream', 'chalk', 'chalk', 'tailor', 'a gain that moves by the error each trial and keeps no trace of the old body', 'a tailor\'s chalk lines wiped and redrawn as the child grows',
    'c10d5.tailor', 'Real motor maps adapt many parameters at many rates; one gain tracking one length is our toy.'),
  part('inhibitory matching', 'ruler', 'brass', 'tailor', 'the difference vector T − P that shrinks to zero at arrival', 'a brass ruler laid from the hand to the target, shortening as the hand moves',
    'c10d5.reach', 'Arms do not move in straight lines at constant speed; the vector is computed by neurons, not read off a ruler.'),
  part('cerebral dominance', 'bridge', 'stone', 'hemispheres', 'crossed visual fields, speech on the left, the corpus callosum carrying signals across', 'a stone bridge joining two halves, cut so a left-field signal cannot reach speech',
    'c10d5.hemispheres', 'Dominance is a graded specialization of higher areas, and both halves see perfectly well.'),
]);

const KS = Object.keys(LETTERS);
const SETS4 = []; for (let a = 0; a < 8; a += 1) for (let b = a + 1; b < 8; b += 1) for (let c = b + 1; c < 8; c += 1) for (let d = c + 1; d < 8; d += 1) SETS4.push([KS[a], KS[b], KS[c], KS[d]]);
const sameW = (x, y) => x.length === y.length && x.every((w, j) => JSON.stringify(w) === JSON.stringify(y[j]));
export const PROOFS = Object.freeze({
  'c10d5.library': P('For twenty-four sets of four of our letters shown three times, then a fifth letter once (ART 1, vigilance 0.9): the new letter is learned in that one trial (its category\'s prototype becomes its overlap), and whenever it founds a new category every older prototype stays exactly as it was.',
    () => every(SETS4.filter((_, i) => i % 3 === 0).slice(0, 24), (S) => {
      const seq = []; for (let r = 0; r < 3; r += 1) for (const k of S) seq.push({ id: `${k}${r}`, v: bitsOf(LETTERS[k]) });
      const p = KS.find((k) => !S.includes(k)); const before = art1(seq, { rho: 0.9 }).categories.map((c) => c.w);
      const run = art1([...seq, { id: 'p', v: bitsOf(LETTERS[p]) }], { rho: 0.9 }); const t = run.trace.at(-1);
      if (JSON.stringify(t.w) !== JSON.stringify(and(bitsOf(LETTERS[p]), t.w))) return 'not learned';
      return !t.isNew || sameW(before, run.categories.slice(0, before.length).map((c) => c.w)) ? true : 'an old prototype changed';
    })),
  'c10d5.tailor': P('For learning rates 0.3 to 0.7, four growth patterns and four or eight trials a year: the gain after each year equals its closed form L − (L − w_before)(1 − r)^trials, so the error left shrinks geometrically, and the old year-one gain would be wrong for the grown arm by exactly its growth.',
    () => every(grid([0.3, 0.5, 0.7], [[1, 1.4, 1.8, 2.2], [1, 1.2, 1.3, 1.35], [0.5, 1, 1.5, 2], [2, 2, 2.5, 3]], [4, 8]), ([r, Ls, n]) => {
      const c = recalibrate({ lengths: Ls, r, trials: n }); let w = Ls[0];
      for (let y = 0; y < Ls.length; y += 1) { const want = Ls[y] - (Ls[y] - w) * (1 - r) ** n; if (Math.abs(c.w[y] - want) > 1e-12) return `year ${y}`; w = want; }
      return Math.abs((Ls.at(-1) - c.w[0]) - (Ls.at(-1) - Ls[0])) < 1e-12 ? true : 'stale';
    })),
  'c10d5.reach': P('Along a straight reach from the origin to targets in four directions, the difference vector T − P has length |T|(1 − u) at each fraction u of the way, and is zero exactly at arrival.',
    () => every(grid([[3, 4], [-6, 8], [5, -12], [1, 1]], [0, 0.25, 0.5, 0.75, 1]), ([T, u]) => {
      const Pp = T.map((x) => x * u); const d = differenceVector(T, Pp); const L = Math.hypot(...T) * (1 - u);
      if (Math.abs(d.length - L) > 1e-12) return `length ${d.length}`;
      return (d.length === 0) === (u === 1) ? true : 'zero away from arrival';
    })),
  'c10d5.hemispheres': P('Every flash and callosum: a flash reaches the hemisphere opposite its half-field, and it is named exactly when it reaches the left (speech) hemisphere or the callosum can carry it there.',
    () => every(grid(['left', 'right'], [true, false]), ([field, callosum]) => {
      const s = splitBrain({ field, callosum });
      if (s.reaches === field) return 'not crossed';
      return s.named === (field === 'right' || callosum) ? true : `${field}, callosum ${callosum}`;
    }), { cases: 4, domain: 'half-field left or right × callosum intact or cut' }),
});

// ---- sets ------------------------------------------------------------------------------------------------------------------
const SHELF = (r) => -0.9 + 0.75 * r;
const library = set('lb', (l) => {
  const out = [
    table('lb-floor', [0, 0], 8.0, 2.0, { tint: '#2a241f' }),
    ...[0, 1, 2, 3].map((r) => ({ id: `lb-sh${r}`, kind: 'slab', material: 'stone', channel: 1, tint: '#5c4b3a', pos: [-1.6, SHELF(r), -0.6], size: [4.2, 0.08, 0.6], g: 40 })),
  ];
  const n = l < 9.4 ? 2 + Math.floor(clamp01((l - 1) / 8) * 2) : V.LIB.after;
  for (let k = 0; k < V.LIB.after; k += 1) {
    const isNew = k === V.LIB.after - 1;
    out.push({ id: `lb-s${k}`, kind: 'bar', material: 'chalk', channel: 2, tint: isNew ? '#f3d98a' : '#efe6d2', a: [-3.2 + 0.8 * k, SHELF(1) + 0.18, -0.5], b: [-3.2 + 0.8 * k, SHELF(1) + 0.18, -0.1], thick: 0.11, g: 30, alpha: k < n ? 1 : 0 });
    out.push({ ...txt('ABCDH'[k], [-3.2 + 0.8 * k, SHELF(1) + 0.48, -0.25], { h: 0.24, ink: isNew ? 'gold' : 'chalk', font: 'serif' }), id: `lb-t${k}`, alpha: k < n ? 1 : 0 });
  }
  out.push(...slate([2.6, 1.2, -0.8], [`A-D thrice: ${V.LIB.before} categories`, `H once: ${V.LIB.after}; old kept: ${V.LIB.kept ? 'yes' : 'no'}`, 'What: invariant, excitatory, match learning'], { h: 0.15, from: 2, froms: [2, 2, 3], ink: 'gold' }).map((p, i) => ({ ...p, id: `lb-sl${i}` })));
  out.push({ id: 'lb-move', kind: 'bar', material: 'chalk', channel: 2, tint: '#efe6d2', a: [-1.6 + 0.6 * win(l, 25.8, 26.8), SHELF(2) + 0.18, -0.5], b: [-1.6 + 0.6 * win(l, 25.8, 26.8), SHELF(2) + 0.18, -0.1], thick: 0.11, g: 20, from: 4 });
  return out;
}, (l, end) => [
  lab('k', 'nothing discarded', [-1.6, SHELF(3) + 0.4, -0.6], { tone: 'gold', size: 'xs', alpha: win(l, 5.4, 6.0, 12.8, 13.2) }),
  lab('n', 'a new scroll, H: the four old prototypes unchanged', [0.0, SHELF(1) + 0.9, -0.3], { tone: 'gold', size: 'xs', alpha: win(l, 10.0, 10.6, 17.6, 18.0) }),
  lab('w', 'no shelf says where in the world a thing is', [-1.6, FY - 0.25, 0.8], { tone: 'light', size: 'xs', alpha: win(l, 22.8, 23.4, 25.0, 25.4) }),
  lab('brk', 'the analogy breaks: the library still learns; a book is re-shelved to a finer category, none removed', [0, FY - 0.25, 0.8], { tone: 'dim', size: 'xs', alpha: end(25.6) }),
]);

const S = 0.45; const HAND0 = [-3.2, -0.8, 0.2];
const tailor = set('tl', (l) => {
  const u = win(l, 5.0, 9.0); const T = [3, 4]; const Pp = T.map((x) => x * u); const hand = [HAND0[0] + S * Pp[0], HAND0[1] + S * Pp[1], 0.2];
  const year = l < 13.6 ? 0 : Math.min(3, Math.floor((l - 13.6) / 1.1));
  const out = [
    table('tl-floor', [0, 0], 8.0, 2.2, { tint: '#2a2622' }),
    { id: 'tl-tgt', kind: 'spheres', material: 'gold', channel: 3, radius: 0.1, points: [[HAND0[0] + S * 3, HAND0[1] + S * 4, 0.2]], g: 20 },
    { id: 'tl-hand', kind: 'spheres', material: 'stone', channel: 2, tint: '#c79a6a', radius: 0.12, points: [hand], g: 20 },
    { id: 'tl-ruler', kind: 'bar', material: 'brass', channel: 2, a: hand, b: [HAND0[0] + S * 3, HAND0[1] + S * 4, 0.2], thick: 0.035, g: 30, alpha: 1 - u * 0.999 },
    { ...txt(`|T − P| = ${f1(Math.hypot(T[0] - Pp[0], T[1] - Pp[1]))}`, [-2.2, 1.55, 0.25], { h: 0.18, ink: 'gold', from: 1 }), id: 'tl-len' },
    // the growing arm: a mannequin column whose height is the year's arm length, chalk lines at the gain
    { id: 'tl-arm', kind: 'slab', material: 'stone', channel: 1, tint: '#8a7b68', pos: [2.2, FY + (0.7 * V.ARM[year]) / 2, -0.2], size: [0.4, 0.7 * V.ARM[year], 0.4], g: 60, from: 2 },
    { id: 'tl-chalk', kind: 'bar', material: 'chalk', channel: 2, a: [1.8, FY + 0.7 * V.CALIB.w[year], 0.05], b: [2.6, FY + 0.7 * V.CALIB.w[year], 0.05], thick: 0.02, g: 20, from: 2 },
    { id: 'tl-old', kind: 'bar', material: 'chalk', channel: 2, tint: '#9a8f7c', a: [1.8, FY + 0.7 * V.ARM[0], 0.05], b: [2.6, FY + 0.7 * V.ARM[0], 0.05], thick: 0.015, g: 16, from: 3, alpha: 1 - win(l, 22.8, 23.8) },
    { ...cloud('chalk', [2.2, FY + 0.7 * V.ARM[0], 0.1], [0.8, 0.08, 0.2], { g: 80, k: 0.7, from: 4 }), id: 'tl-dust' },
    ...slate([2.4, 1.75, -1.0], [`gain by year: ${V.CALIB.w.map(f3).join(' ')}`, `old chalk on the grown arm: off by ${f3(V.STALE.infantOnAdult)}`], { h: 0.15, from: 2, froms: [2, 3], ink: 'gold' }).map((p, i) => ({ ...p, id: `tl-sl${i}` })),
  ];
  return out;
}, (l, end) => [
  lab('zero', 'zero at arrival: the bell stops', [HAND0[0] + S * 3, HAND0[1] + S * 4 + 0.5, 0.2], { tone: 'gold', size: 'xs', alpha: win(l, 9.4, 10.0, 13.2, 13.6) }),
  lab('yr', `year ${l < 13.6 ? 1 : Math.min(4, 1 + Math.floor((l - 13.6) / 1.1))}`, [2.2, FY - 0.25, 0.4], { tone: 'light', size: 'xs', alpha: win(l, 13.8, 14.2, 21.8, 22.2) }),
  lab('wipe', 'last year\'s chalk wiped: forgetting that helps', [2.2, FY + 1.0, 0.4], { tone: 'gold', size: 'xs', alpha: win(l, 23.0, 23.6, 26.0, 26.4) }),
  lab('brk', 'the analogy breaks: real motor maps adapt many parameters; one gain tracking one length is our toy', [0, FY - 0.55, 0.9], { tone: 'dim', size: 'xs', alpha: end(26.6) }),
]);

const HEM = [-1.3, 1.3];
const hemispheres = set('hm', (l) => {
  const cut = win(l, 13.8, 14.6); const flashL = win(l, 14.6, 15.0, 17.2, 17.8); const flashR = win(l, 18.4, 18.8, 21.6, 22.2);
  return [
    table('hm-floor', [0, 0], 7.0, 2.2, { tint: '#28232a' }),
    ...HEM.map((x, i) => ({ id: `hm-h${i}`, kind: 'slab', material: 'stone', channel: 1, tint: i ? '#5a6470' : '#6d5a62', pos: [x, 0.2, -0.3], size: [2.0, 1.8, 1.2], g: 220, k: 0.45 })),
    { id: 'hm-bridge0', kind: 'slab', material: 'stone', channel: 1, tint: '#a39887', pos: [-0.15 - 0.25 * cut, 0.3, 0.1], size: [0.3, 0.2, 0.5], g: 30 },
    { id: 'hm-bridge1', kind: 'slab', material: 'stone', channel: 1, tint: '#a39887', pos: [0.15 + 0.25 * cut, 0.3, 0.1], size: [0.3, 0.2, 0.5], g: 30 },
    { ...txt('speech, lists, sums', [HEM[0], 0.75, 0.42], { h: 0.12, ink: 'gold', from: 1 }), id: 'hm-tl' },
    { ...txt('mazes, scenes, tones', [HEM[1], 0.75, 0.42], { h: 0.12, ink: 'gold', from: 1 }), id: 'hm-tr' },
    { ...cloud('light', [HEM[1], 0.0, 0.5], [1.4, 0.8, 0.3], { g: Math.round(20 + 260 * flashL), k: 1.3, from: 2 }), id: 'hm-fl' },
    { ...cloud('light', [HEM[0], 0.0, 0.5], [1.4, 0.8, 0.3], { g: Math.round(20 + 260 * flashR), k: 1.3, from: 3 }), id: 'hm-fr' },
    ...slate([0, 1.85, -1.0], [`left field, cut: reaches ${V.SPLIT.cutLeft.reaches}, named ${V.SPLIT.cutLeft.named ? 'yes' : 'no'}`, `right field, cut: reaches ${V.SPLIT.cutRight.reaches}, named ${V.SPLIT.cutRight.named ? 'yes' : 'no'}`], { h: 0.15, from: 2, froms: [2, 3], ink: 'gold' }).map((p, i) => ({ ...p, id: `hm-sl${i}` })),
  ];
}, (l, end) => [
  lab('l', 'left: analytic, temporal', [HEM[0], -0.95, 0.5], { tone: 'light', size: 'xs', alpha: win(l, 5.4, 6.0, 12.8, 13.2) }),
  lab('r', 'right: holistic, spatial', [HEM[1], -0.95, 0.5], { tone: 'light', size: 'xs', alpha: win(l, 5.4, 6.0, 12.8, 13.2) }),
  lab('cut', 'the corpus callosum cut', [0, -0.15, 0.6], { tone: 'ember', size: 'xs', alpha: win(l, 14.2, 14.8, 21.8, 22.2) }),
  lab('brk', 'the analogy breaks: dominance is a graded specialization; both halves see perfectly well', [0, FY - 0.25, 0.9], { tone: 'dim', size: 'xs', alpha: end(22.6) }),
]);

export function makeEpisode({ glyph, n } = {}) {
  return makeDive({ play: PLAY, sets: { library, tailor, hemispheres }, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
}

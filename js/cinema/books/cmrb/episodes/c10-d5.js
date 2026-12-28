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
import { set, lab, win, slate, txt, cloud, table, cam, clamp01, FY, phonedAt } from './c10-kit.js';
import { shelf } from './c09-kit.js';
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
      camera: phonedAt([cam(0, [0.0, 1.4, 9.0], [0, 0.3, 0], 9.5), cam(14, [0.4, 1.2, 8.6], [0.3, 0.3, 0], 9.5), cam(28, [0.0, 1.4, 9.2], [0, 0.3, 0], 9.5)], [[0.0, [-1.6, 0.0, -0.4], 4.8], [13.6, [2.9, 1.1, -1.4], 4.6], [22.4, [-1.6, 0.0, -0.4], 4.8]]),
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
      camera: phonedAt([cam(1.6, [0.0, 1.4, 9.0], [0, 0.2, 0], 9.5), cam(15, [0.4, 1.2, 8.6], [0.3, 0.2, 0], 9.5), cam(30, [0.0, 1.4, 9.2], [0, 0.3, 0], 9.5)], [[0.0, [-2.4, 0.2, 0.2], 3.6], [14.6, [2.3, 0.6, -0.8], 4.6]]),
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
      camera: phonedAt([cam(1.6, [0.0, 1.8, 8.8], [0, 0.2, 0], 9), cam(13, [0.0, 2.0, 8.4], [0, 0.2, 0], 9), cam(26, [0.3, 1.8, 9.0], [0.2, 0.2, 0], 9)], [[0.0, [0.0, 0.4, -0.4], 5.6]]),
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
/** Appends one negative control to a run: `rejects()` is true when the same check refuses a deliberately wrong case. */
const control = (r, rejects, what) => {
  if (!r.ok) return r;
  let ok = false; try { ok = rejects() === true; } catch { ok = false; }
  return ok ? { ok: true, cases: r.cases + 1 } : { ok: false, cases: r.cases + 1, fault: `negative control accepted: ${what}` };
};
/**
 * A reach driven by its difference vector [ours, VITE-like]: dP/dt = D(T, P) from the origin, RK4 with step 0.01 for 20 units;
 * `dv` computes D (differenceVector, or a deliberately wrong one). Returns the samples { P, D } every step.
 */
const REACHES = new Map();
function reachRun(T, dv) {
  if (!dv && REACHES.has(String(T))) return REACHES.get(String(T));
  const own = !dv; dv = dv ?? ((t, p) => differenceVector(t, p).D);
  const dt = 0.01; let p = [0, 0]; const out = [{ P: p, D: dv(T, p) }];
  const add = (a, b, h) => [a[0] + h * b[0], a[1] + h * b[1]];
  for (let s = 0; s < 2000; s += 1) {
    const k1 = dv(T, p); const k2 = dv(T, add(p, k1, dt / 2)); const k3 = dv(T, add(p, k2, dt / 2)); const k4 = dv(T, add(p, k3, dt));
    p = [p[0] + (dt / 6) * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0]), p[1] + (dt / 6) * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1])]; out.push({ P: p, D: dv(T, p) });
  }
  if (own) REACHES.set(String(T), out);
  return out;
}
/** Is a sampled reach straight toward T with |T - P| = |T|(1 - u), u = |P|/|T|, at the sample nearest each fraction? '' when so. */
function reachFault(T, run, fractions) {
  const L = Math.hypot(...T);
  for (const f of fractions) {
    const k = run.reduce((b, s, i) => (Math.abs(Math.hypot(...s.P) / L - f) < Math.abs(Math.hypot(...run[b].P) / L - f) ? i : b), 0);
    const { P: p } = run[k]; const u = Math.hypot(...p) / L; const len = Math.hypot(T[0] - p[0], T[1] - p[1]);
    if (Math.abs(T[0] * p[1] - T[1] * p[0]) > 1e-9 * L * L || Math.abs(len - L * (1 - u)) > 1e-9 * L) return `off the straight path at ${f}: P ${p}`;
  }
  return '';
}
/** The visual wiring as a graph [ours]: each half-field projects to the opposite hemisphere (its own with `uncrossed`); the callosum joins the two when intact. */
function wiredReach(field, callosum, { uncrossed = false } = {}) {
  const edges = { 'field:left': [uncrossed ? 'hemi:left' : 'hemi:right'], 'field:right': [uncrossed ? 'hemi:right' : 'hemi:left'], 'hemi:left': callosum ? ['hemi:right'] : [], 'hemi:right': callosum ? ['hemi:left'] : [] };
  const first = edges[`field:${field}`][0]; const seen = new Set([first]); const queue = [first];
  while (queue.length) for (const n of edges[queue.shift()]) if (!seen.has(n)) { seen.add(n); queue.push(n); }
  return { reaches: first.slice(5), named: seen.has('hemi:left') };
}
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
  'c10d5.reach': P('The ruler shortens to zero exactly at arrival: a reach driven by its own difference vector (dP/dt = T − P from differenceVector, our VITE-like toy, RK4) toward targets in four directions stays on the straight path, so at a quarter, half and three quarters of the way the vector\'s length is |T|(1 − u) (u = |P|/|T|, to 1e-9), it shrinks every step and is never 0 before arrival, falls below 1e-6·|T| by t = 20, and is exactly 0 at the target; the film\'s printed lengths (5, 2.5, 0 at P = 0, halfway, T for T = (3, 4)) are re-derived. Negative control: a vector with its components swapped drives a reach off the straight path, which the same check rejects.',
    () => control(every(grid([[3, 4], [-6, 8], [5, -12], [1, 1]], [0.25, 0.5, 0.75, 'shrink', 'arrival']), ([T, what]) => {
      const run = reachRun(T); const L = Math.hypot(...T);
      if (typeof what === 'number') { const f = reachFault(T, run, [what]); return f || true; }
      if (what === 'shrink') return run.every((s, i) => i === 0 || Math.hypot(...s.D) < Math.hypot(...run[i - 1].D)) ? true : 'the vector grew';
      if (run.some((s) => Math.hypot(...s.D) === 0)) return 'zero before arrival';
      if (!(Math.hypot(...run.at(-1).D) < 1e-6 * L)) return 'did not arrive';
      if (differenceVector(T, T).length !== 0) return 'not zero at the target';
      return [[0, 0], [1.5, 2], [3, 4]].every((p, i) => Math.abs(differenceVector([3, 4], p).length - V.REACH[i].length) < 1e-12 && Math.abs(V.REACH[i].length - 5 * (1 - i / 2)) < 1e-12) ? true : 'printed lengths';
    }), () => reachFault([3, 4], reachRun([3, 4], (t, p) => { const d = differenceVector(t, p).D; return [d[1], d[0]]; }), [0.25, 0.5, 0.75]) !== '', 'a swapped vector'),
  ),
  'c10d5.hemispheres': P('Every flash and callosum: splitBrain agrees with a search over our own wiring graph (each half-field projects to the opposite hemisphere, the callosum joins the two when intact, speech sits in the left): the flash reaches the hemisphere opposite its half-field and is named exactly when the search can get it to the left hemisphere; the film\'s printed cut cases are the graph\'s. Negative control: an uncrossed wiring (each field to its own side) gives a different answer, which the same comparison rejects.',
    () => control(every(grid(['left', 'right'], [true, false]), ([field, callosum]) => {
      const s = splitBrain({ field, callosum }); const g = wiredReach(field, callosum);
      if (s.reaches !== g.reaches || s.named !== g.named) return `${field}, callosum ${callosum}: model ${JSON.stringify(s)}, graph ${JSON.stringify(g)}`;
      if (!callosum && JSON.stringify(field === 'left' ? V.SPLIT.cutLeft : V.SPLIT.cutRight) !== JSON.stringify(g)) return 'printed cut case';
      return true;
    }), () => { const s = splitBrain({ field: 'left', callosum: false }); const g = wiredReach('left', false, { uncrossed: true }); return s.reaches !== g.reaches || s.named !== g.named; }, 'an uncrossed wiring'), { cases: 5, domain: 'half-field left or right × callosum intact or cut (4), plus one negative control' }),
});

// ---- sets ------------------------------------------------------------------------------------------------------------------
const SHELF = (r) => -0.9 + 0.75 * r;
const library = set('lb', (l) => {
  const out = [
    table('lb-floor', [0, 0], 8.0, 2.0, { tint: '#2a241f' }),
    // a bookcase: four ledges on two posts standing on the table
    ...shelf('lb-case', { x: [-3.7, 0.5], ys: [0, 1, 2, 3].map((r) => SHELF(r) + 0.04), z: -0.6, d: 0.45, top: SHELF(3) + 0.3, floorY: FY }),
  ];
  const n = l < 9.4 ? 2 + Math.floor(clamp01((l - 1) / 8) * 2) : V.LIB.after;
  for (let k = 0; k < V.LIB.after; k += 1) {
    const isNew = k === V.LIB.after - 1;
    out.push({ id: `lb-s${k}`, kind: 'bar', material: 'chalk', channel: 2, tint: isNew ? '#f3d98a' : '#efe6d2', a: [-3.2 + 0.8 * k, SHELF(1) + 0.18, -0.5], b: [-3.2 + 0.8 * k, SHELF(1) + 0.18, -0.1], thick: 0.11, g: 30, alpha: k < n ? 1 : 0 });
    out.push({ ...txt('ABCDH'[k], [-3.2 + 0.8 * k, SHELF(1) + 0.48, -0.25], { h: 0.24, ink: isNew ? 'gold' : 'chalk', font: 'serif' }), id: `lb-t${k}`, alpha: k < n ? 1 : 0 });
  }
  out.push(...slate('lb-sl', [2.9, 1.2, -1.6], [`A-D thrice: ${V.LIB.before} categories`, `H once: ${V.LIB.after}; old kept: ${V.LIB.kept ? 'yes' : 'no'}`, 'What: invariant, excitatory, match learning'], { h: 0.15, from: 2, froms: [2, 2, 3], ink: 'gold' }));
  out.push({ id: 'lb-move', kind: 'bar', material: 'chalk', channel: 2, tint: '#efe6d2', a: [-1.6 + 0.6 * win(l, 25.8, 26.8), SHELF(2) + 0.18, -0.5], b: [-1.6 + 0.6 * win(l, 25.8, 26.8), SHELF(2) + 0.18, -0.1], thick: 0.11, g: 20, from: 4 });
  return out;
}, (l, end) => [
  lab('k', 'nothing discarded', [-1.6, SHELF(3) + 0.4, -0.6], { tone: 'gold', size: 'xs', alpha: win(l, 5.4, 6.0, 12.8, 13.2) }),
  lab('n', 'a new scroll, H: the four old prototypes unchanged', [0.0, SHELF(1) + 0.9, -0.3], { tone: 'gold', size: 'xs', alpha: win(l, 10.0, 10.6, 13.2, 13.6) }),
  lab('w', 'no shelf says where in the world a thing is', [-1.6, FY - 0.25, 0.8], { tone: 'light', size: 'xs', alpha: win(l, 22.8, 23.4, 25.0, 25.4) }),
  lab('brk', 'the analogy breaks: the library still learns; a book is re-shelved to a finer category, none removed', [0, FY - 0.25, 0.8], { tone: 'dim', size: 'xs', alpha: end(25.6) }),
]);

const S = 0.45; const HAND0 = [-3.2, -0.8, 0.2];
const tailor = set('tl', (l) => {
  const u = win(l, 5.0, 9.0); const T = [3, 4]; const Pp = T.map((x) => x * u); const hand = [HAND0[0] + S * Pp[0], HAND0[1] + S * Pp[1], 0.2];
  const year = l < 13.6 ? 0 : Math.min(3, Math.floor((l - 13.6) / 1.1));
  const out = [
    table('tl-floor', [0, 0], 8.0, 2.2, { tint: '#2a2622' }),
    { id: 'tl-tgt', kind: 'spheres', material: 'gold', channel: 3, radius: 0.1, points: [[HAND0[0] + S * 3, HAND0[1] + S * 4, 0.2]], g: 20, float: 'a diagram of the reach: hand, target and the difference vector between them' },
    { id: 'tl-hand', kind: 'spheres', material: 'stone', channel: 2, tint: '#c79a6a', radius: 0.12, points: [hand], g: 20, float: 'a diagram of the reach: hand, target and the difference vector between them' },
    { id: 'tl-ruler', kind: 'bar', material: 'brass', channel: 2, a: hand, b: [HAND0[0] + S * 3, HAND0[1] + S * 4, 0.2], thick: 0.035, g: 30, alpha: 1 - u * 0.999, float: 'a diagram of the reach: hand, target and the difference vector between them' },
    { ...txt(`|T − P| = ${f1(Math.hypot(T[0] - Pp[0], T[1] - Pp[1]))}`, [-2.2, 1.55, 0.25], { h: 0.18, ink: 'gold', from: 1 }), id: 'tl-len' },
    // the growing arm: a mannequin column whose height is the year's arm length, chalk lines at the gain
    { id: 'tl-arm', kind: 'slab', material: 'stone', channel: 1, tint: '#8a7b68', pos: [2.2, FY + (0.7 * V.ARM[year]) / 2, -0.2], size: [0.4, 0.7 * V.ARM[year], 0.4], g: 60, from: 2 },
    { id: 'tl-chalk', kind: 'bar', material: 'chalk', channel: 2, a: [1.8, FY + 0.7 * V.CALIB.w[year], 0.05], b: [2.6, FY + 0.7 * V.CALIB.w[year], 0.05], thick: 0.02, g: 20, from: 2 },
    { id: 'tl-old', kind: 'bar', material: 'chalk', channel: 2, tint: '#9a8f7c', a: [1.8, FY + 0.7 * V.ARM[0], 0.05], b: [2.6, FY + 0.7 * V.ARM[0], 0.05], thick: 0.015, g: 16, from: 3, alpha: 1 - win(l, 22.8, 23.8) },
    { ...cloud('chalk', [2.2, FY + 0.7 * V.ARM[0], 0.1], [0.8, 0.08, 0.2], { g: 80, k: 0.7, from: 4 }), id: 'tl-dust' },
    ...slate('tl-sl', [2.4, 1.75, -1.6], [`gain by year: ${V.CALIB.w.map(f3).join(' ')}`, `old chalk on the grown arm: off by ${f3(V.STALE.infantOnAdult)}`], { h: 0.15, from: 2, froms: [2, 3], ink: 'gold' }),
  ];
  return out;
}, (l, end) => [
  lab('zero', 'zero at arrival: the bell stops', ([HAND0[0] + S * 3, HAND0[1] + S * 4 + 0.5, 0.2]).map((v, i) => v + [0, 0.3, 0][i]), { tone: 'gold', size: 'xs', alpha: win(l, 9.4, 10.0, 13.2, 13.6) }),
  lab('yr', `year ${l < 13.6 ? 1 : Math.min(4, 1 + Math.floor((l - 13.6) / 1.1))}`, [2.2, FY - 0.25, 0.4], { tone: 'light', size: 'xs', alpha: win(l, 13.8, 14.2, 21.8, 22.2) }),
  lab('wipe', 'last year\'s chalk wiped: forgetting that helps', [2.2, FY + 1.0, 0.4], { tone: 'gold', size: 'xs', alpha: win(l, 23.0, 23.6, 26.0, 26.4) }),
  lab('brk', 'the analogy breaks: real motor maps adapt many parameters; one gain tracking one length is our toy', [0, FY - 0.55, 0.9], { tone: 'dim', size: 'xs', alpha: end(26.6) }),
]);

const HEM = [-1.3, 1.3];
const hemispheres = set('hm', (l) => {
  const cut = win(l, 13.8, 14.6); const flashL = win(l, 14.6, 15.0, 17.2, 17.8); const flashR = win(l, 18.4, 18.8, 21.6, 22.2);
  return [
    table('hm-floor', [0, 0], 7.0, 2.2, { tint: '#28232a' }),
    ...HEM.map((x, i) => ({ id: `hm-h${i}`, kind: 'slab', material: 'stone', channel: 1, tint: i ? '#5a6470' : '#6d5a62', pos: [x, (1.1 + FY) / 2, -0.3], size: [2.0, 1.1 - FY, 1.2], g: 220, k: 0.45 })),
    // the corpus callosum: two halves meeting in the middle; cut, each draws back toward its own hemisphere
    { id: 'hm-bridge0', kind: 'slab', material: 'stone', channel: 1, tint: '#a39887', pos: [-0.3 + (0.3 - 0.22 * cut) / 2, 0.3, 0.1], size: [0.3 - 0.22 * cut, 0.2, 0.5], g: 30 },
    { id: 'hm-bridge1', kind: 'slab', material: 'stone', channel: 1, tint: '#a39887', pos: [0.3 - (0.3 - 0.22 * cut) / 2, 0.3, 0.1], size: [0.3 - 0.22 * cut, 0.2, 0.5], g: 30 },
    { ...txt('speech, lists, sums', [HEM[0], 0.75, 0.42], { h: 0.12, ink: 'gold', from: 1 }), id: 'hm-tl' },
    { ...txt('mazes, scenes, tones', [HEM[1], 0.75, 0.42], { h: 0.12, ink: 'gold', from: 1 }), id: 'hm-tr' },
    { ...cloud('light', [HEM[1], 0.0, 0.5], [1.4, 0.8, 0.3], { g: Math.round(20 + 260 * flashL), k: 1.3, from: 2 }), id: 'hm-fl' },
    { ...cloud('light', [HEM[0], 0.0, 0.5], [1.4, 0.8, 0.3], { g: Math.round(20 + 260 * flashR), k: 1.3, from: 3 }), id: 'hm-fr' },
    ...slate('hm-sl', [0, 1.85, -1.6], [`left field, cut: reaches ${V.SPLIT.cutLeft.reaches}, named ${V.SPLIT.cutLeft.named ? 'yes' : 'no'}`, `right field, cut: reaches ${V.SPLIT.cutRight.reaches}, named ${V.SPLIT.cutRight.named ? 'yes' : 'no'}`], { h: 0.15, from: 2, froms: [2, 3], ink: 'gold' }),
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

/**
 * Film c09, deep dive 2: "Competitive learning fails; ART 1 learns the alphabet" (plan: coverage/s3.json c09d2, clusters
 * ch05.N, X). It branches from the scene "mercury-cups".
 *   competitive-learning  a dune walks downwind in 20° steps until its first marker stands bare and a rival takes it
 *   art-1-1               brass stencils trimmed by our chalk letters at ρ 0.5: 3 categories (the book's twenty letters: 4)
 *   art-1-2               the same letters at ρ 0.8: searches, new stencils, 5 categories (the book: 9)
 *   art-1-3               superset recoding: A B C A D forever without the matching rule, settled with it
 * Every number is computed (js/core/cmrb/art, c09-art) and rounded half up; the letters and the circle are ours.
 */
import { makeDive, indexOf, part, P } from '../../../dive-kit.js';
import * as V from './c09-values.js';
import { RIG } from './c09-rigor.js';
import { floor, slate, FLOOR_Y, set, lab, win, at as cam, every, grid, clamp01, mix, beads, board, txt, shelf, FLOOR_TOP } from './c09-kit.js';
import { phoned, cuts, fr } from './c09-play.js';

const { f2, f3 } = V;
const FY = FLOOR_Y + 0.04;
const DR = V.DRIFT; const ST = DR.steps;
const memb = (run) => run.categories.map((c) => c.members.join('')).join(' | ');
const tr05 = (id) => V.RUN05.trace.find((s) => s.id === id); const tr08 = (id) => V.RUN08.trace.find((s) => s.id === id);

export const PLAY = Object.freeze({
  id: 'c09d2',
  title: 'Competitive learning fails; ART 1 learns the alphabet',
  scenes: [
    {
      id: 'competitive-learning', dur: 31, title: 'A dune walking downwind',
      beats: [
        { at: 0.4, say: 'Instar learning plus competition: competitive learning, a self-organising map.' },
        { at: 4.6, say: 'With sparse inputs, a 1976 theorem: categories settle and track their inputs.' },
        { at: 9.0, say: 'With dense or drifting inputs, learning can turn catastrophic.' },
        { at: 13.4, say: `Each 20° step, the dune wins with ${f2(ST[0].T[0])} and moves on.` },
        { at: 17.8, say: `Back at 0°: the old dune gives ${V.sg(DR.recall.T[0])}, the rival ${f2(DR.recall.T[1])}. Recoded.` },
        { at: 22.2, say: 'Switching plasticity off fails a lifelong learner: too early, or too late.' },
        { at: 26.6, say: 'Learning and competition are both needed; ART adds what stabilises them.' },
      ],
      camera: phoned([cam(0, [0.0, 0.8, 10.0], [0.0, 0.1, 0], 9.5), cam(31, [0.6, 1.0, 9.6], [0.2, 0.1, 0], 9.5)], cuts([[0, fr([1.9, -0.6, 0], 7.6)]])),
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, ...ST.map((_, k) => ({ at: 13.6 + k, dur: 0.8, stagger: 0.2 })), { at: 19.0, dur: 1.0, stagger: 0.2 }],
      model: { text: 'our circle: rival at −60°, inputs 20° to 100°, fast learning', up: 0.86 },
    },
    {
      id: 'art-1-1', dur: 34, title: 'Stencils trimmed by letters',
      beats: [
        { at: 0.4, say: 'ART 1 with fast learning: letters go straight to the classifier.' },
        { at: 4.6, say: 'Choice T_j = |I∧w_j|/(α+|w_j|); match |I∧w_j|/|I|.' },
        { at: 8.8, say: `At ρ 0.5, B joins A at ${f3(tr05('B').match)}; C joins at ${f3(tr05('C').match)}, pruning.` },
        { at: 13.0, say: `D fails A's stencil (${f3(tr05('D').resets[0].match)}): a fresh stencil, category 2.` },
        { at: 17.4, say: 'Each refinement keeps only the holes both share: w ← I ∧ w.' },
        { at: 21.8, say: `Our eight letters end in ${V.RUN05.categories.length} stencils: ${memb(V.RUN05)}.` },
        { at: 26.2, say: 'The book\'s twenty letters at ρ 0.5 end in 4 categories.' },
        { at: 30.4, say: 'Prototypes grow more abstract as members join.' },
      ],
      camera: phoned([cam(0, [0.0, 1.0, 10.0], [0.0, 0.3, 0], 9.5), cam(34, [0.0, 1.2, 9.8], [0.0, 0.3, 0], 9.5)], cuts([[0, fr([0, 0.6, 0], 9.8)], [5.3, fr([0, 0.6, 0], 6.6)]])),
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 9.0, dur: 1.2, stagger: 0.3 }, { at: 22.0, dur: 1.2, stagger: 0.3 }],
      model: { text: 'our 8 letters A to H on 5 × 5, α = 0.5', up: 0.86 },
    },
    {
      id: 'art-1-2', dur: 30, title: 'A stricter test',
      beats: [
        { at: 0.4, say: 'Raise vigilance to 0.8: the same letters, a stricter test.' },
        { at: 4.6, say: `B fails A at ${f3(tr08('B').resets[0].match)} and founds its own category.` },
        { at: 8.8, say: `C now joins B at ${f3(tr08('C').match)}, not A; the book's C stands alone.` },
        { at: 13.0, say: `E tries three stencils (${tr08('E').resets.map((r) => f3(r.match)).join(', ')}), all reset, then a new one.` },
        { at: 17.4, say: `Our letters end in ${V.RUN08.categories.length} categories; the book's twenty in 9.` },
        { at: 21.8, say: 'Search ends in a refined familiar category, or an uncommitted one begins.' },
        { at: 26.2, say: 'These runs had no teacher; the ARTMAP benchmarks used match tracking.' },
      ],
      camera: phoned([cam(0, [0.0, 1.0, 10.0], [0.0, 0.3, 0], 9.5), cam(30, [0.4, 1.2, 9.8], [0.0, 0.3, 0], 9.5)], cuts([[0, fr([0, 0.6, 0], 6.9)], [18.1, fr([0, 0.6, 0], 7.6)]])),
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 13.2, dur: 1.2, stagger: 0.3 }, { at: 17.6, dur: 1.2, stagger: 0.3 }],
      model: { text: 'our 8 letters at ρ = 0.8, α = 0.5', up: 0.86 },
    },
    {
      id: 'art-1-3', dur: 32, title: 'A rack that never settles',
      beats: [
        { at: 0.4, say: 'Remove the matching rule and some four-pattern sequences are never stably learned.' },
        { at: 4.6, say: 'D in C in A; B in A; B, C disjoint; |D|<|B|<|C|.' },
        { at: 9.0, say: 'Present A B C A D again and again; the winner copies its input.' },
        { at: 13.4, say: `Without matching: nodes ${V.SUPER_OFF.cycles[1].nodes.join('')}, ${V.SUPER_OFF.cycles[1].recodes} recodes every cycle.` },
        { at: 17.8, say: 'A lands on node 1, then on node 2: its category never settles.' },
        { at: 22.2, say: `With w ← I∧w: nodes ${V.SUPER_ON.cycles[1].nodes.join('')}, ${V.SUPER_ON.cycles[1].recodes} recodes.` },
        { at: 26.6, say: 'Top-down matching stops superset recoding after one cycle.' },
      ],
      camera: phoned([cam(0, [0.0, 1.0, 10.0], [0.0, 0.2, 0], 9.5), cam(32, [0.4, 1.2, 9.8], [0.0, 0.2, 0], 9.5)], cuts([[0, fr([0, 0.3, 0], 9.0)], [9.7, fr([-1.1, -0.3, 0], 6.6)], [22.9, fr([1.1, -0.3, 0], 6.6)]])),
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 9.2, dur: 1.2, stagger: 0.3 }, { at: 22.4, dur: 1.2, stagger: 0.3 }],
      model: { text: 'our chain A 11111, B 00011, C 11100, D 10000', up: 0.86 },
    },
  ],
});

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'After Stephen Grossberg, Conscious Mind, Resonant Brain (2021), Chapter 5, and Carpenter and Grossberg\'s ART 1 (1987); on Wikipedia, Adaptive resonance theory (CC BY-SA 4.0)',
  href: 'https://en.wikipedia.org/wiki/Adaptive_resonance_theory',
  note: 'Our own letters, stencils and dune; the book\'s letter grids and figures are not reproduced, and its counts (4 and 9 categories for twenty letters) are quoted in words beside ours.',
});

export const ANCHORS = Object.freeze({
  domain: 'Workshop and desert',
  anchors: Object.freeze([
    Object.freeze({ noun: 'stencil', shares: 'a brass sheet whose holes can only be trimmed away' }),
    Object.freeze({ noun: 'chalk', shares: 'pale marks drawn letter by letter on a dark board' }),
    Object.freeze({ noun: 'carousel', shares: 'goes round and round, returning to the same places forever' }),
  ]),
});

export const CAST = Object.freeze([
  part('competitive learning drifting', 'sand', 'sand', 'competitive-learning',
    'the winning weight vector copies each input, so near inputs walk it away until its first input goes to a rival', 'a dune blown step by step downwind until its first marker stands bare',
    'c09d2.sand', 'Dunes move by wind, not by winning a competition; only one dune moves because the others lose.'),
  part('prototypes pruned by I ∧ w', 'stencil', 'brass', 'art-1-1',
    'a resonating category learns w ← I ∧ w and never gains a feature; a new one starts at w = I', 'brass stencils whose holes are trimmed to those both the stencil and the letter share',
    'c09d2.stencil', 'The book inputs letters directly for clarity; real recognition acts on boundaries and surfaces.'),
  part('categories and their members', 'chalk', 'chalk', 'art-1-2',
    'every letter that last resonated with a category contains that category\'s prototype', 'chalk letters laid over the stencil they were sorted to: every hole falls on chalk',
    'c09d2.chalk', 'Chalk letters are fixed drawings; ART inputs can be any binary or analog pattern.'),
  part('superset recoding', 'carousel', 'iron', 'art-1-3',
    'without matching, A B C A D recodes some prototype in every cycle; with w ← I ∧ w it settles from cycle 2', 'a carousel bringing the same letter back to a different stand each turn',
    'c09d2.carousel', 'A carousel turns on purpose; recoding is a failure of the learning law, and our chain is one of infinitely many.'),
]);

const { control, listOf } = RIG;
/** Angular distance in degrees on the circle (an independent measure of nearness to the cosine the drift compares). */
const apart = (a, b) => { const d = Math.abs((((a - b) % 360) + 540) % 360 - 180); return d; };
/**
 * The dune walk replayed here by angular distance: the nearer category wins (ties to the first) and moves `copy` of the way
 * onto the input (1: it copies it); then the first input returns to whichever category is now nearer.
 */
const walk = (start, rival, inputs, copy = 1) => {
  let z = [start, rival]; const winners = [];
  for (const x of inputs) { const w = apart(x, z[1]) < apart(x, z[0]) ? 1 : 0; winners.push(w); z = z.map((v, j) => (j === w ? v + copy * (x - v) : v)); }
  return { winners, z, recall: apart(start, z[1]) < apart(start, z[0]) ? 1 : 0 };
};
export const PROOFS = Object.freeze({
  'c09d2.sand': P('The dune walks because the winner copies: for 36 walks (two starts, three rivals, three step sizes, four or five steps) c09-art.drift agrees, step by step, with a walk replayed here by angular distance on the circle (the nearer category wins and lands exactly on the input), and the first input returns to whichever category the replay finds nearer; on the film\'s walk (20° steps to 100°, rival at −60°) that is the rival. Negative control: on the film\'s inputs a winner that moves only a quarter of the way keeps the first input, which the rival-takes-it check rejects.',
    () => {
      const r = every(grid([0, 10], [-60, -90, -120], [10, 20, 25], [4, 5]), ([start, rival, step, n]) => {
        const inputs = Array.from({ length: n }, (_, k) => start + step * (k + 1)); const d = V.C.drift({ start, rival, inputs }); const mine = walk(start, rival, inputs);
        for (let k = 0; k < n; k++) {
          if (d.steps[k].winner !== mine.winners[k]) return `step ${k}: not the nearer category`;
          if (d.steps[k].z[mine.winners[k]] !== inputs[k]) return 'the winner did not copy the input';
        }
        if (d.steps[n - 1].z.some((v, j) => Math.abs(v - mine.z[j]) > 1e-12)) return 'the walks ended apart';
        return d.recall.winner === mine.recall ? true : 'recall is not the nearer category';
      });
      const film = V.C.drift();
      if (r.ok && film.recall.winner !== 1) return { ok: false, cases: r.cases, fault: 'the film\'s walk kept its first input' };
      return control(r, () => walk(0, -60, [20, 40, 60, 80, 100], 0.25).recall !== 1, 'a winner that moves a quarter of the way still lost its first input');
    }),
  'c09d2.stencil': P('A stencil only loses holes: in 20 ART 1 runs of our letters (five vigilances, four orders), replaying each category\'s prototype here, a refined prototype is a subset of the one before and equals I ∧ w, and a new category starts exactly at the input. Negative control: learning without matching (rule replace) gains holes, which the same check rejects.',
    () => {
      const check = (list, rho, rule) => {
        const W = [];
        for (const s of V.A.art1(list, { rho, rule }).trace) {
          const I = list.find((x) => x.id === s.id).v;
          if (s.isNew) { if (s.w.some((x, i) => x !== I[i])) return 'a new stencil is not the letter'; W[s.chosen] = s.w; continue; }
          const before = W[s.chosen]; if (s.w.some((x, i) => x && !before[i])) return 'a stencil gained a hole';
          if (s.w.some((x, i) => x !== (I[i] && before[i] ? 1 : 0))) return 'not I ∧ w';
          W[s.chosen] = s.w;
        }
        return true;
      };
      const r = every(grid([0.3, 0.5, 0.65, 0.8, 0.95], [0, 1, 2, 3]), ([rho, o]) => check(listOf(o), rho));
      return control(r, () => check(V.LETTERS, 0, 'replace') !== true, 'replacing prototypes never gained a hole');
    }),
  'c09d2.chalk': P('Every hole falls on chalk: at every vigilance and order, each letter whose last presentation resonated with a category contains that category\'s final prototype.',
    () => every(grid([0.3, 0.4, 0.5, 0.55, 0.6, 0.7, 0.8, 0.9, 1], [0, 1, 2, 3]), ([rho, o]) => {
      const list = o === 0 ? V.LETTERS : o === 1 ? [...V.LETTERS].reverse() : [...V.LETTERS.slice(o * 2), ...V.LETTERS.slice(0, o * 2)];
      for (const c of V.A.art1(list, { rho }).categories) for (const id of c.members) { const I = list.find((x) => x.id === id).v; if (c.w.some((x, i) => x && !I[i])) return `${id} lacks a feature of its prototype`; }
      return true;
    })),
  'c09d2.carousel': P('Without matching the carousel never stops: for every choice parameter tried, the A B C A D chain (whose subset conditions hold) recodes prototypes in every cycle, while with w ← I ∧ w it settles by cycle 2.',
    () => every(grid([2, 3, 4, 5, 6], [0.5, 0.1, 1], [0.05, 0.02]), ([cycles, alpha, fresh]) => {
      const off = V.A.supersetRecoding({ match: false, cycles, alpha, fresh }); const on = V.A.supersetRecoding({ match: true, cycles, alpha, fresh });
      if (!Object.values(off.conditions).every(Boolean)) return 'the chain breaks Figure 5.35\'s conditions';
      if (off.settled || off.cycles.some((c) => c.recodes === 0)) return 'without matching it settled';
      if (!on.settled || on.settledAt > 2) return 'with matching it did not settle';
      return true;
    })),
});

// =============================================== competitive learning =====================================================
const CC = [-0.8, -1.35, 0]; const R = 2.4;
const onArc = (deg, r = R, z = 0) => [CC[0] + r * Math.cos((deg * Math.PI) / 180), CC[1] + r * Math.sin((deg * Math.PI) / 180), z];
const dunes = (k) => (k === 0 ? [0, -60] : k <= ST.length ? ST[k - 1].z : [ST.at(-1).z[0], 0]);
const duneCloud = (id, deg, from, to) => ({ id, kind: 'cloud', material: 'sand', body: false, g: 420, k: 1, from, to, points: (j) => { const u = ((j * 0.618034) % 1) - 0.5; const v = (j * 0.7548777) % 1; const p = onArc(deg + u * 22, R + (v - 0.5) * 0.3); return [p[0], p[1] + (0.5 - Math.abs(u)) * 0.5 * v, p[2] + ((j * 0.5698) % 1 - 0.5) * 0.5]; } });
const compSet = set('cl', (l) => [
  floor('cl-floor', { size: [12, 0.06, 5] }),
  { id: 'cl-arc', kind: 'tubes', material: 'chalk', channel: 1, paths: [Array.from({ length: 41 }, (_, i) => onArc(-80 + i * 5, R - 0.35, -0.1))], thick: 0.012, g: 60 },
  { id: 'cl-marks', kind: 'spheres', material: 'stone', channel: 2, tint: '#8a8070', radius: 0.09, points: [0, 20, 40, 60, 80, 100].map((d) => onArc(d, R - 0.35, 0.05)), g: 60 },
  ...Array.from({ length: ST.length + 2 }, (_, k) => [duneCloud(`cl-d1${k}`, dunes(k)[0], k, k + 1), duneCloud(`cl-d2${k}`, dunes(k)[1], k, k + 1)]).flat(),
  ...slate('cl-slate', [2.9, 1.5, -0.5], [
    { text: 'Tⱼ = cos(θ − zⱼ)', from: 0 },
    { text: 'the winner copies θ:  z ← θ', from: 1 },
    { text: `θ(1) = 0°:  cos 100° = ${V.sg(DR.recall.T[0])} < cos 60° = ${f2(DR.recall.T[1])}`, from: ST.length + 1 },
  ], { h: 0.18 }),
], (l, end) => [
  lab('m', 'markers: inputs at 0°, 20°, … 100°', [CC[0] + 0.6, CC[1] + R + 0.4, 0.3], { tone: 'light', size: 'xs', alpha: win(l, 1.0, 1.6, 12.8, 13.2) }),
  lab('r', 'the rival dune at −60°', [onArc(-60)[0] + 0.6, onArc(-60)[1], 0.4], { tone: 'dim', size: 'xs', alpha: end(1.4) }),
  lab('sp', 'sparse: few clusters per category; stable, error-minimising', [0, 2.75, 0], { tone: 'dim', size: 'xs', alpha: win(l, 5.0, 5.6, 8.6, 9.0) }),
  lab('rc', 'marker 0° now belongs to the rival', [onArc(0)[0] + 0.4, onArc(0)[1] - 0.5, 0.5], { tone: 'ember', size: 'sm', alpha: end(19.4) }),
  lab('brk', 'dunes move by wind; only one moves here because the others lose', [0, 2.75, 0], { tone: 'dim', size: 'xs', alpha: end(22.6) }),
]);

// =============================================== ART 1 on letters (shared) ================================================
const LX = (k) => -3.85 + k * 1.1; const LY = 1.65; const CY = -0.55;
/** k letters presented by local time l (one every 2.6 s from t0). */
const fed = (l, t0) => Math.max(1, Math.min(8, 1 + Math.floor((l - t0) / 2.6)));
function lettersRow(id, n) { return V.LETTERS.flatMap((L, k) => [board(`${id}-b${k}`, [LX(k), LY, 0], { cell: 0.15, tint: '#ece6da', mat: 'chalk' }), beads(`${id}-x${k}`, L.v, [LX(k), LY, 0.02], { cell: 0.15, mat: 'stone', tint: '#2a2622', alpha: k < n ? 1 : 0.25 })]); }
function stencils(id, run, { x0 = 0 } = {}) {
  const n = run.categories.length; const dx = Math.min(1.5, 7.4 / Math.max(1, n));
  return run.categories.flatMap((c, j) => { const x = x0 + (j - (n - 1) / 2) * dx; return [
    { id: `${id}-s${j}`, kind: 'slab', material: 'brass', channel: 1, pos: [x, CY, -0.06], size: [1.0, 1.0, 0.05], g: 60 },
    beads(`${id}-w${j}`, c.w, [x, CY, 0.0], { cell: 0.17, mat: 'stone', tint: '#1e1c22' }),
    txt(`${id}-m${j}`, c.members.join(''), [x, CY - 0.75, 0.05], { h: 0.2 }),
  ]; });
}
/** The wall shelf both rows stand on: letters on the upper ledge, stencils on the lower. */
const rowsShelf = (id) => shelf(id, { x: [-4.5, 4.5], ys: [LY - 0.435, CY - 0.5], z: -0.06, top: LY + 0.4 });
const art11 = set('a1', (l) => { const n = fed(l, 6.0); return [floor('a1-floor', { size: [12, 0.06, 5] }), ...rowsShelf('a1-sh'), ...lettersRow('a1-L', n), ...stencils('a1-st', V.artRun(0.5, n)),
  ...slate('a1-slate', [0, 2.75, -0.6], [{ text: 'Tⱼ = |I ∧ wⱼ|/(α + |wⱼ|) · match = |I ∧ wⱼ|/|I| · w ← I ∧ w', from: 0 }], { h: 0.16 })]; },
(l, end) => { const n = fed(l, 6.0); const s = V.RUN05.trace[n - 1]; return [
  lab('now', `${s.id}: ${s.resets.length ? `reset at ${s.resets.map((r) => f3(r.match)).join(', ')}, ` : ''}${s.isNew ? 'new stencil' : `joins at ${f3(s.match)}`}`, [0, 0.55, 0.4], { tone: 'gold', size: 'sm', alpha: win(l, 6.4, 7.0, 29.8, 30.2) }),
  lab('book', 'book: 20 letters, ρ 0.5 → 4 categories; ρ 0.8 → 9', [0, -2.15, 0.6], { tone: 'light', size: 'xs', alpha: end(26.4) }),
  lab('brk', 'letters go in raw for clarity; a brain would feed boundaries and surfaces', [0, -2.15, 0.6], { tone: 'dim', size: 'xs', alpha: win(l, 1.0, 1.6, 8.4, 8.8) }),
]; });
const art12 = set('a2', (l) => { const n = fed(l, 3.0); return [floor('a2-floor', { size: [12, 0.06, 5] }), ...rowsShelf('a2-sh'), ...lettersRow('a2-L', n), ...stencils('a2-st', V.artRun(0.8, n)),
  ...slate('a2-slate', [0, 2.75, -0.6], [{ text: 'search: reset while |I ∧ w|/|I| < ρ = 0.8', from: 0 }], { h: 0.16 })]; },
(l, end) => { const n = fed(l, 3.0); const s = V.RUN08.trace[n - 1]; return [
  lab('now', `${s.id}: ${s.resets.length ? `reset at ${s.resets.map((r) => f3(r.match)).join(', ')}, ` : ''}${s.isNew ? 'new stencil' : `joins at ${f3(s.match)}`}`, [0, 0.55, 0.4], { tone: 'gold', size: 'sm', alpha: win(l, 3.4, 4.0, 25.8, 26.2) }),
  lab('cnt', `ρ 0.8: ${V.RUN08.categories.length} categories (ours) · 9 (the book's twenty letters)`, [0, -2.15, 0.6], { tone: 'light', size: 'xs', alpha: end(17.8) }),
]; });

// =============================================== superset recoding ========================================================
const SUP = ['A', 'B', 'C', 'D'].map((k) => V.A.SUPERSET[k]);
/** Prototypes of the two nodes after step s (0-based over all cycles) of a superset run. */
function protosAt(run, s) { const W = []; let i = 0; for (const c of run.cycles) for (const st of c.steps) { if (i > s) return W; W[st.chosen] = st.w; i += 1; } return W; }
const stepAt = (l) => Math.max(0, Math.min(19, Math.floor((l - 9.4) / 0.6)));
const ORDER = V.A.SUPERSET.order.split('');
const rack = (id, run, s, x0, tone) => { const W = protosAt(run, s); const st = run.cycles[Math.floor(s / 5)].steps[s % 5]; return [
  { id: `${id}-car`, kind: 'gear', material: 'iron', channel: 2, pos: [x0, -1.15, -0.3], radius: 0.6, teeth: 10, angle: s * 0.4, thick: 0.2, g: 160 },
  { id: `${id}-car-axle`, kind: 'bar', material: 'iron', channel: 1, a: [x0, -1.15, -0.5], b: [x0, -1.15, -0.15], thick: 0.05, g: 8 },
  { id: `${id}-car-post`, kind: 'bar', material: 'iron', channel: 1, a: [x0, FLOOR_TOP, -0.5], b: [x0, -1.1, -0.5], thick: 0.06, g: 12 },
  ...[0, 1].map((j) => beads(`${id}-w${j}`, W[j] ?? [0, 0, 0, 0, 0], [x0 + (j ? 1.0 : -1.0), 0.45, 0.05], { cols: 5, cell: 0.3, mat: st.chosen === j ? 'gold' : 'brass' })),
  ...[0, 1].map((j) => board(`${id}-b${j}`, [x0 + (j ? 1.0 : -1.0), 0.45, 0], { cols: 5, rows: 1, cell: 0.3, mat: 'brass', tint: '#8a6a3a' })),
  txt(`${id}-in`, `${ORDER[s % 5]} → node ${st.chosen + 1}`, [x0, 1.15, 0.05], { h: 0.24, ink: tone }),
]; };
const art13 = set('a3', (l) => { const s = stepAt(l); return [floor('a3-floor', { size: [12, 0.06, 5] }),
  ...shelf('a3-sh', { x: [-4.4, 4.4], ys: [0.45 - 0.21, 2.2 - 0.16], z: -0.05, top: 2.5 }),
  ...SUP.flatMap((v, k) => [board(`a3-inb${k}`, [-2.1 + k * 1.4, 2.2, 0], { cols: 5, rows: 1, cell: 0.2 }), beads(`a3-in${k}`, v, [-2.1 + k * 1.4, 2.2, 0.02], { cols: 5, cell: 0.2, mat: 'stone', tint: '#ece6da' })]),
  ...rack('a3-off', V.SUPER_OFF, s, -2.4, 'rust'), ...rack('a3-on', V.SUPER_ON, s, 2.4, 'gold'),
  ...slate('a3-slate', [0, -1.55, 0.4], [{ text: 'without: w ← I   ·   with: w ← I ∧ w', from: 1 }], { h: 0.16 })]; },
(l, end) => { const s = stepAt(l); return [
  lab('ins', 'A 11111 · B 00011 · C 11100 · D 10000', [0.0, 2.75, 0], { tone: 'light', size: 'xs', alpha: end(1.0) }),
  lab('cy', `cycle ${Math.floor(s / 5) + 1}`, [0, 0.45, 0.3], { tone: 'gold', size: 'sm', alpha: end(9.6) }),
  lab('off', 'no matching rule', [-2.4, -2.05, 0.5], { tone: 'ember', size: 'xs', alpha: end(9.8) }),
  lab('on', 'matching rule', [2.4, -2.05, 0.5], { tone: 'gold', size: 'xs', alpha: end(10.0) }),
  lab('brk', 'our chain is one of infinitely many that recode without matching', [0, 3.1, 0], { tone: 'dim', size: 'xs', alpha: end(27.0) }),
]; });

const SETS = Object.freeze({ 'competitive-learning': compSet, 'art-1-1': art11, 'art-1-2': art12, 'art-1-3': art13 });
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });

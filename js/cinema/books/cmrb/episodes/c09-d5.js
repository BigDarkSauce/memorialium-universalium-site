/**
 * Film c09, deep dive 5: "Diseases of vigilance: autism, amnesia and Alzheimer's" (plan: coverage/s3.json c09d5, clusters
 * ch05.AB, AD). It branches from the scene "vigilance".
 *   vigilance-diseases  the door apparatus jammed two ways: a key for every visitor (ρ stuck high), one key for all (no search)
 *   alzheimers-disease  a valve running dry: plaques in layers 3 and 5, the cholinergic loss, remedies (ch05.AD.1-2)
 *   courtyard           torches and guards who restrain each other: one against one, two against one; sleep's Up and Down
 *                       states and the amyloid circle (ch05.AD.3-4; the plan's scene alzheimers-disease continued)
 * Every number is computed (js/core/cmrb/art, c09-art) and rounded half up; the quarter of drive left is our toy.
 */
import { makeDive, indexOf, part, P } from '../../../dive-kit.js';
import * as V from './c09-values.js';
import { RIG } from './c09-rigor.js';
import { floor, slate, FLOOR_Y, set, lab, win, at as cam, every, grid, clamp01, mix, beads, board, key, gauge, txt, flame, standing, FLOOR_TOP } from './c09-kit.js';
import { phoned, cuts, fr } from './c09-play.js';

const { f2 } = V;
const FY = FLOOR_Y + 0.04;
const memb = (run) => run.categories.map((c) => c.members.join('')).join(' | ');

export const PLAY = Object.freeze({
  id: 'c09d5',
  title: 'Diseases of vigilance: autism, amnesia and Alzheimer\'s',
  scenes: [
    {
      id: 'vigilance-diseases', dur: 31, title: 'A door jammed two ways',
      beats: [
        { at: 0.4, say: 'Vigilance can break, alongside many other faults: vigilance diseases.' },
        { at: 4.6, say: 'Autism, in the iSTART model: vigilance stuck high, hyperspecific categories.' },
        { at: 9.0, say: `Our letters at ρ 1: ${V.RUN1.categories.length} keys, nearly one per letter.` },
        { at: 13.4, say: 'Frequent mismatch arousal can make novelty aversive, and sameness a refuge.' },
        { at: 17.8, say: `Amnesia: no orienting system, no search; ρ 0 leaves ${V.RUN0.categories.length} keys.` },
        { at: 22.2, say: 'No new categories, yet old ones still open: unlimited anterograde amnesia.' },
        { at: 26.6, say: 'Priming and familiar events stay normal; the first response sticks.' },
      ],
      camera: phoned([cam(0, [0.0, 1.0, 10.2], [0.0, 0.2, 0], 10), cam(31, [0.4, 1.2, 10.0], [0.0, 0.2, 0], 10)], cuts([[0, fr([-0.1, 0.2, 0], 7.8)], [5.3, fr([0, 2.6, 0], 6.9)], [9.7, fr([-0.1, 0.2, 0], 7.8)]])),
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 9.2, dur: 1.2, stagger: 0.3 }, { at: 18.0, dur: 1.2, stagger: 0.3 }],
      model: { text: 'our 8 letters through ART 1 at ρ 1 and ρ 0', up: 0.86 },
    },
    {
      id: 'alzheimers-disease', dur: 28, title: 'A valve running dry',
      beats: [
        { at: 0.4, say: 'Alzheimer\'s: perhaps a collapse of both tonic and phasic vigilance.' },
        { at: 4.6, say: 'Plaques and tangles gather in layers 3 and 5, where acetylcholine acts.' },
        { at: 9.0, say: 'Cholinergic forebrain cells degenerate; the nucleus basalis loses over 75 percent.' },
        { at: 13.4, say: `Our toy: a quarter of the drive leaves ρ ${f2(V.RHO_AD)}: ${V.RUN_AD.categories.length} coarse categories.` },
        { at: 17.8, say: 'Amyloid beta binds alpha-7 nicotinic receptors and can block acetylcholine release.' },
        { at: 22.2, say: 'Remedies: slow its breakdown; SuperAgers; jujuba in rats; perhaps novelty.' },
      ],
      camera: phoned([cam(0, [0.0, 1.2, 10.0], [0.0, 0.3, 0], 9.5), cam(28, [-0.4, 1.4, 9.8], [0.0, 0.3, 0], 9.5)], cuts([[0, fr([-0.15, 0.2, 0], 8.4)], [14.1, fr([-2.3, -0.3, 0], 3.9)]])),
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 13.6, dur: 1.2, stagger: 0.3 }],
      model: { text: 'our toy: ρ = 0.8 × the quarter of drive left', up: 0.86 },
    },
    {
      id: 'courtyard', dur: 30, title: 'Torches and guards',
      beats: [
        { at: 0.4, say: 'A self-normalising courtyard: torches shadowed by guards who restrain each other.' },
        { at: 4.6, say: `One torch meets one restraint: ${V.IND[0].excitation} − ${f2(V.IND[0].inhibition)} = ${f2(V.IND[0].net)}. Dark.` },
        { at: 9.0, say: `Two torches, yet the guards total ${f2(V.IND[1].inhibition)}: ${V.IND[1].excitation} − ${f2(V.IND[1].inhibition)} = ${f2(V.IND[1].net)}.` },
        { at: 13.4, say: 'The same circuit carries attention between layers 6 and 4.' },
        { at: 17.8, say: 'In slow-wave sleep a layer 5 burst lights torches; then guards silence all.' },
        { at: 22.2, say: 'Less sleep, more amyloid; plaques in layers 3 and 5 break the cycle.' },
        { at: 26.2, say: 'A vicious circle the book proposes, not one it simulates.' },
      ],
      camera: phoned([cam(0, [-0.3, 1.5, 9.8], [0.0, 0.2, 0], 9.5), cam(5, [0.0, 2.8, 9.0], [0.0, -0.6, 0], 9.5), cam(30, [0.6, 3.0, 8.8], [0.2, -0.6, 0], 9.5)], cuts([[0, fr([0.1, -0.2, 0], 7.7)]])),
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 9.2, dur: 1.2, stagger: 0.3 }, { at: 18.0, dur: 1.4, stagger: 0.3 }],
      model: { text: 'our pool: inhibition normalised to a total of 1', up: 0.86 },
    },
  ],
});

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'After Stephen Grossberg, Conscious Mind, Resonant Brain (2021), Chapter 5; on Wikipedia, Alzheimer\'s disease and Anterograde amnesia (CC BY-SA 4.0)',
  href: 'https://en.wikipedia.org/wiki/Alzheimer%27s_disease',
  note: 'Our own drawings; each syndrome has many components beyond vigilance. The Alzheimer\'s chain is the book\'s hypothesis from correlational and animal findings; our quarter-drive toy only shows its direction.',
});

export const ANCHORS = Object.freeze({
  domain: 'Castle courtyard',
  anchors: Object.freeze([
    Object.freeze({ noun: 'valve', shares: 'lets a measured flow through, and runs dry when its source fails' }),
    Object.freeze({ noun: 'torch', shares: 'a flame carried in from a gate to light a path' }),
    Object.freeze({ noun: 'gate', shares: 'an opening through a wall where guards stand' }),
  ]),
});

export const CAST = Object.freeze([
  part('vigilance stuck high or removed', 'key', 'iron', 'vigilance-diseases',
    'with the orienting system gone no letter ever searches; with ρ at 1 every accepted letter lies inside its prototype', 'one door with its balance welded, cutting a key for every visitor; another with no balance, one key for all',
    'c09d5.key', 'Each syndrome has emotional, timing and motor parts too; the jams show only the vigilance part.'),
  part('failing cholinergic drive', 'valve', 'brass', 'alzheimers-disease',
    'our toy: effective vigilance ρ0 × s falls with the surviving drive s, and at small enough s no search remains', 'a brass valve over the springs that runs dry as its source fails',
    'c09d5.valve', 'The disease is not one valve; the chain from plaques to vigilance is a hypothesis built from many findings.'),
  part('one against one, two against one', 'torch', 'fire', 'courtyard',
    'n inducers exciting 1 each against a self-normalising pool of total B: the net is n − B', 'torches carried in through gates, each shadowed by guards who also restrain each other',
    'c09d5.torch', 'Guards choosing to restrain each other is a picture of a property of shunting dynamics.'),
  part('the self-normalising pool', 'gate', 'stone', 'courtyard',
    'a recurrent inhibitory pool totals B whatever the number of sources; a decaying one stays below B and grows with the sources', 'stone gates of a courtyard whose guards never outnumber a fixed watch',
    'c09d5.gate', 'Gates do not count guards; the bound is a theorem about recurrent shunting inhibition.'),
]);

const orders = [0, 1, 2, 3];
const listOf = (o) => (o === 0 ? V.LETTERS : o === 1 ? [...V.LETTERS].reverse() : [...V.LETTERS.slice(o * 2), ...V.LETTERS.slice(0, o * 2)]);
const { near, inside, control, rowsRK4, replay, sameSearch } = RIG;
/** Searches (presentations with at least one reset) in one ART 1 run of our letters in order o at vigilance rho. */
const searches = (o, rho) => V.A.art1(listOf(o), { rho }).trace.filter((t) => t.resets.length).length;
export const PROOFS = Object.freeze({
  'c09d5.key': P('Jammed both ways: in 24 ART 1 runs of our letters (vigilance 0.05 to 0.15, or 1, in four orders) art1\'s trace agrees with the search replayed here; with vigilance at 0.15 or less no letter searches, and at ρ = 1 every letter accepted by an existing key lies inside the replayed key. Negative control: at ρ = 0.8 some letter does search, which the no-search check rejects.',
    () => {
      const quiet = (o, rho) => searches(o, rho) === 0;
      const r = every(grid([0.05, 0.08, 0.1, 0.12, 0.15, 1], orders), ([rho, o]) => {
        const list = listOf(o); const { trace } = V.A.art1(list, { rho }); const mine = replay(list, rho);
        if (!sameSearch(trace, mine)) return 'art1 and the replayed search disagree';
        if (rho <= 0.15 && !quiet(o, rho)) return `a letter searched at ρ ${rho}`;
        const W = [];
        for (let k = 0; k < trace.length; k++) {
          const s = trace[k];
          if (rho === 1 && !s.isNew && !inside(list[k].v, W[s.chosen])) return 'a letter outside its key';
          W[s.chosen] = mine[k].w;
        }
        return true;
      });
      return control(r, () => !orders.every((o) => quiet(o, 0.8)), 'no letter searched at ρ 0.8');
    }),
  'c09d5.valve': P('A drying valve lowers vigilance: for three tonic vigilances and eight surviving drives s from 1 down to 0.05 (24 cases), ART 1 at ρ0 × s searches, summed over four orders, never more often than at the drive before (it can rise in a single order), and not at all once ρ0 × s is 0.15 or less; each run agrees with the search replayed here. Negative control: the undamaged valve (s = 1) does search, which the no-search check rejects.',
    () => {
      const S = [1, 0.75, 0.5, 0.35, 0.25, 0.15, 0.1, 0.05];
      const total = (rho) => orders.reduce((t, o) => t + searches(o, rho), 0);
      const r = every(grid([0.5, 0.8, 0.95], S), ([r0, s]) => {
        const rho = r0 * s;
        if (orders.some((o) => !sameSearch(V.A.art1(listOf(o), { rho }).trace, replay(listOf(o), rho)))) return 'art1 and the replayed search disagree';
        const k = S.indexOf(s); if (k > 0 && total(rho) > total(r0 * S[k - 1])) return 'more damage brought more searches';
        return rho <= 0.15 && total(rho) > 0 ? 'searched with the valve dry' : true;
      });
      return control(r, () => total(0.8) > 0, 'the undamaged valve never searched');
    }),
  'c09d5.torch': P('One torch stays dark, two light the path: for 1 to 5 inducers and four pool sizes B (20 cases), a shunting pool without decay integrated by RK4 totals B, agreeing with c09-art.inducers\' inhibition, so n inducers net n − B: with B = 1 one inducer nets 0 and two net 1. Negative control: a pool with decay (A = 1) leaves one inducer against one alight, which the check rejects.',
    () => {
      const pool = (n, B, a) => rowsRK4(Array(n).fill(1), { A: a, B }).reduce((p, q) => p + q, 0);
      const r = every(grid([1, 2, 3, 4, 5], [0.5, 1, 1.5, 2]), ([n, B]) => {
        const tot = pool(n, B, 0); const ref = V.C.inducers(n, { B });
        if (!near(tot, B, 1e-6) || !near(ref.inhibition, tot, 1e-6) || !near(ref.net, n - tot, 1e-6)) return `pool ${tot} against ${ref.inhibition}`;
        if (B === 1 && n <= 2 && !near(n - tot, n - 1, 1e-6)) return 'one against one lit, or two against one dark';
        return true;
      });
      return control(r, () => !near(1 - pool(1, 1, 1), 0, 1e-6), 'a decaying pool kept one torch dark');
    }),
  'c09d5.gate': P('The watch never grows: for 1 to 5 sources, three decays and three pool sizes (36 cases), the shunting pool integrated by RK4 agrees with shunting.equilibrium, totals exactly B without decay whatever the number of sources, and with decay A > 0 stays below B and grows with one more source. Negative control: sources without the shared pool (shunting.uncoupled) total more than B, which the check rejects.',
    () => {
      const tot = (n, a, B) => rowsRK4(Array(n).fill(1), { A: a, B }).reduce((p, q) => p + q, 0);
      const r = every(grid([1, 2, 3, 5], [0, 0.1, 1], [0.5, 1, 2]), ([n, Ar, B]) => {
        const t = tot(n, Ar, B); const t2 = tot(n + 1, Ar, B);
        if (!near(t, V.Sh.equilibrium(Array(n).fill(1), { A: Ar, B }).total, 1e-6)) return 'RK4 and equilibrium disagree';
        if (Ar === 0) return near(t, B, 1e-6) ? true : 'the pool did not normalise';
        return t < B && t2 > t ? true : 'a decaying pool did not stay below B or grow';
      });
      return control(r, () => V.Sh.uncoupled(Array(5).fill(1), { A: 0.1, B: 1 }).reduce((p, q) => p + q, 0) > 1, 'sources without a pool stayed within B');
    }),
});

// =============================================== vigilance diseases =======================================================
const DOORS = [-2.4, 2.4];
/** The keys of a run hung on a key board standing before its door. */
const keysOf = (id, run, cx, from) => [
  { id: `${id}-panel`, kind: 'slab', material: 'wood', channel: 1, pos: [cx, (FLOOR_TOP - 0.62) / 2, 0.31], size: [2.7, -0.62 - FLOOR_TOP, 0.06], g: 60, from },
  ...run.categories.flatMap((c, j) => key(`${id}${j}`, [cx - 0.9 + (j % 3) * 0.9, -0.9 - Math.floor(j / 3) * 0.35, 0.4], { len: 0.6, from })),
];
const vdSet = set('vd', (l) => [
  floor('vd-floor', { size: [12, 0.06, 5] }),
  ...DOORS.map((x, i) => ({ id: `vd-door${i}`, kind: 'slab', material: 'stone', channel: 1, tint: '#6b4f3a', pos: [x, (FLOOR_TOP + 1.85) / 2, -0.4], size: [1.3, 1.85 - FLOOR_TOP, 0.12], g: 120 })),
  { id: 'vd-jamb', kind: 'slab', material: 'stone', channel: 1, tint: '#7a6a58', pos: [DOORS[0] - 1.25, (FLOOR_TOP + 1.95) / 2, -0.4], size: [0.22, 1.95 - FLOOR_TOP, 0.3], g: 60 },
  { id: 'vd-weld', kind: 'bar', material: 'brass', channel: 1, a: [DOORS[0] - 1.25, 1.6, -0.3], b: [DOORS[0] + 0.1, 1.6, -0.3], thick: 0.035, g: 30 },
  { id: 'vd-blob', kind: 'spheres', material: 'brass', channel: 1, radius: 0.09, points: [[DOORS[0] - 1.15, 1.6, -0.26]], g: 10 },
  ...keysOf('vd-kA', V.RUN1, DOORS[0], 1),
  ...keysOf('vd-kB', V.RUN0, DOORS[1], 2),
  ...V.RUN0.categories.map((c, j) => beads(`vd-w${j}`, c.w, [DOORS[1] - 0.4 + j * 0.9, 1.2, -0.3], { cell: 0.12, mat: 'brass', from: 2 })),
  ...slate('vd-slate', [0, 2.6, -0.6], [{ text: 'ρ → 1: one key per variant  ·  no orienting system: ρ → 0, no search', from: 0 }], { h: 0.16 }),
], (l, end) => [
  lab('a', `welded high (ρ 1): ${memb(V.RUN1)}`, [DOORS[0], -1.85, 0.6], { tone: 'gold', size: 'xs', alpha: end(9.4) }),
  lab('b', `no alarm (ρ 0): ${memb(V.RUN0)}`, [DOORS[1], -1.85, 0.6], { tone: 'gold', size: 'xs', alpha: end(18.2) }),
  lab('data', 'tested by Vladusich and colleagues and Church and colleagues, 2010', [0, 3.15, 0], { tone: 'dim', size: 'xs', alpha: win(l, 5.0, 5.6, 8.6, 9.0) }),
  lab('ks', 'Knowlton and Squire: amnesics sort large categories without item memory', [0, 3.15, 0], { tone: 'dim', size: 'xs', alpha: win(l, 22.4, 23.0, 26.2, 26.6) }),
  lab('brk', 'each syndrome has many parts; the jams show only vigilance', [0, 3.15, 0], { tone: 'dim', size: 'xs', alpha: end(27.0) }),
]);

// =============================================== Alzheimer's ==============================================================
const sAt = (l) => (l < 9.0 ? 1 : mix(1, V.SURVIVE, (l - 9.2) / 3.6));
const adSet = set('ad', (l) => { const s = sAt(l); return [
  floor('ad-floor', { size: [12, 0.06, 5] }),
  { id: 'ad-valve', kind: 'disc', material: 'brass', channel: 1, pos: [-2.4, 2.0, 0], radius: 0.32, thick: 0.2, g: 60 },
  { id: 'ad-pipe', kind: 'tubes', material: 'brass', channel: 1, paths: [[[-4.2, FLOOR_TOP, 0], [-4.2, 2.0, 0]], [[-4.2, 2.0, 0], [-2.7, 2.0, 0]], [[-2.4, 1.7, 0], [-2.4, 1.2, 0]]], thick: 0.06, straight: true, g: 60 },
  { id: 'ad-oil', kind: 'water', material: 'honey', channel: 2, pos: [-2.4, -0.4, 0.2], radius: 0.15 + 0.6 * s, ripples: 2, g: 60 },
  ...[1.15, 0.0].map((y, i) => ({ id: `ad-layer${i}`, kind: 'slab', material: 'stone', channel: 1, tint: '#5a5048', pos: [1.6, y, -0.3], size: [4.2, 0.5, 0.2], g: 80 })),
  // the two layers are courses of a wall between two stone piers
  ...[-0.6, 3.8].map((x, i) => ({ id: `ad-pier${i}`, kind: 'slab', material: 'stone', channel: 1, tint: '#6a6058', pos: [x, (FLOOR_TOP + 1.5) / 2, -0.3], size: [0.2, 1.5 - FLOOR_TOP, 0.3], g: 40 })),
  { id: 'ad-plaque', kind: 'spheres', material: 'stone', channel: 2, tint: '#8a7a55', radius: 0.07, points: Array.from({ length: 14 }, (_, k) => [0.0 + (k % 7) * 0.5, k < 7 ? 1.15 : 0.0, -0.15]), g: 60 },
  ...V.RUN_AD.categories.map((c, j) => [...standing(`ad-b${j}`, [0.9 + j * 1.3, -1.15, 0.4], { cell: 0.14, from: 1 }), beads(`ad-w${j}`, c.w, [0.9 + j * 1.3, -1.15, 0.42], { cell: 0.14, mat: 'brass', from: 1 })]).flat(),
  ...slate('ad-slate', [-2.0, -1.35, 0.5], [{ text: `ρ = 0.8 × s = ${f2(0.8 * s)}`, from: 1 }], { h: 0.18 }),
]; }, (l, end) => [
  lab('l3', 'layer 3', [3.95, 1.15, 0], { tone: 'dim', size: 'xs', alpha: end(4.8) }),
  lab('l5', 'layer 5', [3.95, 0.0, 0], { tone: 'dim', size: 'xs', alpha: end(5.0) }),
  lab('s', `drive left: ${V.pc(sAt(l))}%`, [-2.4, 2.55, 0.2], { tone: 'gold', size: 'xs', alpha: end(9.2) }),
  lab('cat', `ρ ${f2(V.RHO_AD)}: ${memb(V.RUN_AD)}`, [1.55, -1.85, 0.6], { tone: 'gold', size: 'xs', alpha: end(13.8) }),
  lab('st', 'treatments: clinical practice; the others animal or correlational findings', [0, 3.1, 0], { tone: 'dim', size: 'xs', alpha: end(22.6) }),
]);

// =============================================== courtyard ================================================================
const GATES = [[-3.0, FY, 0], [3.0, FY, 0]];
const TARGET = [0, FY, 0];
const cyState = (l) => (l < 9.0 ? 1 : l < 17.8 ? 2 : l < 22.2 ? 'up' : 2);
const cySet = set('yd', (l) => {
  const st = cyState(l); const n = st === 'up' ? 2 : st;
  return [
    { id: 'yd-yard', kind: 'slab', material: 'stone', channel: 1, tint: '#6d6559', pos: [0, FLOOR_Y, 0], size: [8.6, 0.08, 3.6], g: 200, k: 0.4 },
    ...GATES.map((g, i) => ({ id: `yd-gate${i}`, kind: 'slab', material: 'stone', channel: 1, tint: '#8a8070', pos: [g[0], FY + 0.9, g[2] - 0.6], size: [0.9, 1.8, 0.4], g: 80 })),
    flame([GATES[0][0] + 0.6, FY + 0.3, 0.3], { g: 260, h: 0.6, w: 0.16 }),
    ...(n >= 2 ? [flame([GATES[1][0] - 0.6, FY + 0.3, 0.3], { g: 260, h: 0.6, w: 0.16, from: 1 })] : []),
    flame([TARGET[0], FY + 0.3, 0.3], { g: 300, h: 0.7, w: 0.2, from: 1 }),
    { id: 'yd-guards', kind: 'spheres', material: 'stone', channel: 2, tint: '#3a3a44', radius: 0.12, points: [[-1.4, FY + 0.12, 0.8], [-0.7, FY + 0.12, -0.6], [0.7, FY + 0.12, 0.8], [1.4, FY + 0.12, -0.6]], g: 60 },
    gauge('yd-net', [3.8, FY, 1.0], V.IND[n - 1].net, { scale: 1.2, mat: 'gold' }),
    ...slate('yd-slate', [0, 1.5, -1.4], [
      { text: `pool total = B = ${f2(V.IND[0].inhibition)} for any number of torches`, from: 0 },
      { text: `net = n − 1:  ${V.IND.map((r) => `${r.excitation} → ${f2(r.net)}`).join('  ·  ')}`, from: 1 },
      { text: 'Up: torches flare first · Down: guards silence everyone', from: 2 },
    ], { h: 0.18 }),
  ];
}, (l, end) => [
  lab('n', `torches ${cyState(l) === 'up' ? 2 : cyState(l)} · net ${f2(V.IND[(cyState(l) === 'up' ? 2 : cyState(l)) - 1].net)}`, [3.8, FY + 1.6, 1.0], { tone: 'gold', size: 'sm', alpha: end(5.0) }),
  lab('att', 'layer 6 → 4: modulatory on-centre; the LGN needs its direct path', [0, 2.75, -1.4], { tone: 'dim', size: 'xs', alpha: win(l, 13.6, 14.2, 17.4, 17.8) }),
  lab('sleep', 'slow waves under 1 Hz; habituative gates may set how long Down lasts', [0, 2.75, -1.4], { tone: 'dim', size: 'xs', alpha: win(l, 18.2, 18.8, 21.8, 22.2) }),
  lab('brk', 'guards stand for a property of shunting dynamics', [0, 2.75, -1.4], { tone: 'dim', size: 'xs', alpha: end(26.4) }),
]);

const SETS = Object.freeze({ 'vigilance-diseases': vdSet, 'alzheimers-disease': adSet, courtyard: cySet });
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });

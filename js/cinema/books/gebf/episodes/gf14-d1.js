/**
 * Deep dive gf14d1 of the GEB foundations (book gebf), "Searches whose ending is unknown" (plan section 4, gf14 dive 1;
 * coverage/s4.json scene `hail`): the Collatz process as a hailstone on a notched pole in a cloud (7 reaches 1 in 16 steps, 27 in
 * 111, the record below 1000 is 871 with 178); the search for a Goldbach counterexample, which halts only if the guess is false
 * (all 499 even numbers from 4 to 1000 pass); a fenced search always ends; the shapes Π₁ and Σ₁.
 */
import { makeDive, indexOf, part } from '../../../dive-kit.js';
import { G, A } from '../palettes/kit.js';
import { set, lab, win, floor, proof, inksFor, txt, GROUND, SLATE, plaque, kerb, range, bed, BED_TOP, fence, fog, tray, hailPole, cloud, hailstone, poleY, POLE, beadPoints, beads, tortoise, boardFrame, board, clamp01 } from './gf14-kit.js';
import { phoned, cuts, fr, keyed, wide, shots } from './gf14-play.js';
import * as V from './gf14-values.js';

export { PROOFS } from './gf14-rigor.js';

const T = [0.4, 4.4, 8.4, 12.4, 16.4, 20.4];
const L = (xs) => xs.join(', ');
const PH = Object.freeze({ pole: fr([-3.0, -0.6, 0], 4.8), slate: fr([2.95, -0.3, 0], 4.6), row: fr([-2.75, -1.1, 0], 4.6), fogged: fr([-2.6, -0.4, 0], 5.4), board: fr([-2.6, -0.5, 0], 5.2), field: fr([-2.4, -0.9, 0], 5.6) });

export const ANCHORS = G('Fields and fences', A('fence', 'closes a search off at a bound fixed beforehand'), A('ruler', 'marks how high a value climbs on its way'), A('tray', 'collects one bead for each step that was taken'));

export const HAIL_T0 = 4.6; export const HAIL_DT = 0.4;
export const PLAY = Object.freeze(keyed({
  id: 'gf14d1',
  title: 'Searches whose ending is unknown',
  scenes: [
    {
      id: 'hail', dur: 24, title: 'A hailstone in a cloud',
      beats: [
        { at: T[0], say: 'Collatz: if n is even, halve it; if odd, take 3n + 1.' },
        { at: T[1], say: `Start 7: ${L(V.TRAJ7.slice(0, 7))}, …` },
        { at: T[2], say: `${V.STEPS7} steps reach 1; on the way the stone climbs to ${V.PEAK7}.` },
        { at: T[3], say: `Start 27: ${V.STEPS27} steps, climbing as high as ${V.PEAK27}.` },
        { at: T[4], say: 'Steps to 1: c(n) = μs [Colˢ(n) = 1], one unbounded search.' },
        { at: T[5], say: 'Is c total, does every start land? Nobody knows.' },
      ],
      camera: phoned(wide(24), cuts([[0, PH.slate], [5.1, PH.pole], [13.1, PH.slate]])),
      shots: shots(T),
    },
    {
      id: 'record', dur: 22, title: 'Checked starts and the fog above',
      beats: [
        { at: T[0], say: `Below 1000 every start lands; the longest is ${V.RECORD[0]}, with ${V.RECORD[1]} steps.` },
        { at: T[1], say: `Starts 1 to ${V.STEPS12.length}, each a search that ended: their step counts.` },
        { at: T[2], say: 'Computers have checked starts far beyond ours; none has failed.' },
        { at: T[3], say: 'Checked starts prove nothing about all starts: a cycle or runaway could hide.' },
        { at: T[4], say: 'A cousin of this map can run any program: Conway proved it.' },
        { at: 19.4, say: 'Whether Collatz itself is undecidable, nobody knows.' },
      ],
      camera: phoned(wide(22), cuts([[0, PH.slate], [5.1, PH.row], [9.1, PH.fogged], [17.1, PH.slate]])),
      shots: shots([0.4, 4.4, 8.4, 12.4, 16.4, 19.4]),
    },
    {
      id: 'goldbach', dur: 24, title: 'A tortoise looking for a counterexample',
      beats: [
        { at: T[0], say: 'G(n): n is even, at least 4, and no sum of two primes.' },
        { at: T[1], say: 'Each test is bounded: try p = 2, 3, 5, … up to n/2.' },
        { at: T[2], say: 'The search μn G(n) halts exactly when Goldbach\'s guess is false.' },
        { at: T[3], say: `All ${V.GOLD.passes} even numbers from 4 to 1000 pass: a check, no more.` },
        { at: T[4], say: 'A halting tester would settle Goldbach with one question.' },
        { at: T[5], say: 'Our tortoise digs on; nobody knows whether it ever stops.' },
      ],
      camera: phoned(wide(24), cuts([[0, PH.slate], [5.1, PH.board], [13.1, PH.slate], [21.1, PH.row]])),
      shots: shots(T),
    },
    {
      id: 'shape', dur: 20, title: 'Fenced and unfenced',
      beats: [
        { at: T[0], say: 'Up to any fixed N, a fenced search decides the question and ends.' },
        { at: T[1], say: '"For all n, not G(n)" is Π₁: true when the search never halts.' },
        { at: T[2], say: '"Some n has G(n)" is Σ₁: true when a search halts.' },
        { at: T[3], say: 'A known bound on the first counterexample would turn it into a finite check.' },
        { at: T[4], say: 'Gödel\'s sentence has the same Π₁ shape: gf20.' },
      ],
      camera: phoned(wide(20), cuts([[0, PH.field], [9.1, PH.slate]])),
      shots: shots(T.slice(0, 5)),
    },
  ],
}));

export const INDEX = indexOf(PLAY);

export const CREDIT = Object.freeze({
  text: 'Standard mathematics in our own words: the Collatz process, searches for counterexamples, and the shapes Π₁ and Σ₁; read before the design: J. C. Lagarias, "The 3x + 1 problem: an overview" (2010, open on arXiv), T. Oliveira e Silva, "Goldbach conjecture verification" (open project page), and the Stanford Encyclopedia of Philosophy, "Recursive Functions"; on how hail is really formed, the NOAA National Severe Storms Laboratory, "Severe Weather 101: Hail"',
  href: 'https://arxiv.org/abs/2111.02635',
  note: 'No text or figure of Gödel, Escher, Bach is reproduced. Every trajectory, step count, record and Goldbach partition on screen is computed by js/core/gebf/mu.js, induction.js and gf14-cinema.js. That computers have checked far larger starts and even numbers is reported from Lagarias and Oliveira e Silva, not recomputed; Conway\'s theorem on generalized Collatz maps is stated, not proved.',
});

// ================================================ hail ===================================================================
const TR = { x: -2.3, z: 0.55, w: 1.9 };
/** How many steps of 7's run the stone has taken by time l. */
export const hailSteps = (l) => (l < 4.4 ? 0 : Math.min(V.STEPS7, Math.floor(Math.max(0, l - HAIL_T0) / HAIL_DT)));
const HL = ['n even → n/2;  n odd → 3n + 1', `7: ${L(V.TRAJ7.slice(0, 6))},`, `   ${L(V.TRAJ7.slice(6, 12))},`, `   ${L(V.TRAJ7.slice(12))}`, `  ${V.STEPS7} steps, peak ${V.PEAK7}`, `27: ${V.STEPS27} steps, peak ${V.PEAK27}`, 'c(n) = μs [Colˢ(n) = 1]', 'is c total? open'];
const hail = set('ha', (l) => {
  const k = hailSteps(l); const v = V.TRAJ7[k];
  return [
    floor('ha-floor'),
    ...hailPole('hap'),
    cloud('ha-cloud', POLE.x, poleY(54), l, { g: 600 }),
    hailstone('has', POLE.x + 0.2, poleY(v), POLE.z + 0.12),
    ...tray('hat', TR.x, TR.z, TR.w),
    beads('hab', beadPoints(TR.x, TR.z, k, 8, 0.2)),
    ...kerb('hak', -4.6, -1.25, 1.2, [[-3.9, `value ${v}`, 'gold'], [TR.x, `steps ${k}`, 'gold']], { h: 0.15 }),
    ...proof('ha-pf', SLATE, HL, { h: 0.15, froms: [0, 1, 1, 1, 2, 3, 4, 5], inks: inksFor(l, T, [0, 1, 1, 1, 2, 3, 4, 5]) }),
  ];
}, (l) => [
  lab('bead', 'one bead of ice for each step', [-2.3, GROUND + 1.0, 0.6], { tone: 'light', size: 'xs', alpha: win(l, 5.4, 6.0, 8.0, 8.4) }),
  lab('peak', `the top of 7's climb: ${V.PEAK7}`, [-3.0, poleY(V.PEAK7) + 0.25, 0.3], { tone: 'gold', size: 'xs', alpha: win(l, 9.0, 9.6, 12.0, 12.4) }),
]);

// ================================================ record =================================================================
const RN = V.STEPS12.length; const RX = (i) => -4.6 + 0.32 * i;
const REC = V.STEPS12.indexOf(Math.max(...V.STEPS12));
const RL = [`starts below 1000: all land`, `  longest: ${V.RECORD[0]}, ${V.RECORD[1]} steps`, `starts 1 … ${RN}: most ${V.STEPS12[REC]} steps`, 'checked: each run ended', 'all starts: unproved', '  a cycle or a runaway?', 'Conway: a cousin map', '  can run any program', 'this map: unknown'];
const record = set('re', (l) => [
  floor('re-floor'),
  bed('reb', RX(0) - 0.18, RX(RN - 1) + 0.18, 0.1, { d: 0.45 }),
  { id: 'res-ice', kind: 'spheres', material: 'ice', channel: 2, points: range(RN).filter((i) => i !== REC).map((i) => [RX(i), BED_TOP + 0.1, 0.15]), radius: 0.1, g: 240 },
  { id: 'res-gold', kind: 'spheres', material: 'gold', channel: 2, points: [[RX(REC), BED_TOP + 0.1, 0.15]], radius: 0.1, g: 30 },
  ...kerb('rek', RX(0) - 0.18, RX(RN - 1) + 0.18, 0.55, range(RN).map((i) => [RX(i), String(V.STEPS12[i]), i === REC ? 'gold' : 'chalk']), { h: 0.15 }),
  fog('re-fog', -4.7, -0.9, l, { g: 650 }),
  { id: 're-fog2', kind: 'cloud', material: 'smoke', body: false, g: 500, points: (j) => { const h = (s) => { const q = Math.sin(j * 12.9898 + s * 78.233) * 43758.5453; return q - Math.floor(q); }; return [-4.7 + h(1) * 3.8, GROUND + 1.4 + h(2) * 1.4, -0.6 + h(3) * 0.5]; }, from: 2 },
  ...plaque('re-pl', -2.75, [`${V.RECORD[0]}: ${V.RECORD[1]} steps`, 'the longest below 1000'], { z: -0.3, y: GROUND + 1.0, h: 0.14, inks: ['gold', 'chalk'], float: 'a plaque hung on the fog line' }),
  ...proof('re-pf', SLATE, RL, { h: 0.15, froms: [0, 0, 1, 1, 3, 3, 4, 4, 5], inks: inksFor(l, [0.4, 4.4, 8.4, 12.4, 16.4, 19.4], [0, 0, 1, 1, 3, 3, 4, 4, 5]) }),
], (l) => [
  lab('fog', 'fog: starts we never checked', [-2.75, GROUND + 2.6, 0.3], { tone: 'ember', size: 'xs', alpha: win(l, 9.0, 9.6, 16.0, 16.4) }),
  lab('order', `starts 1 to ${RN}, left to right`, [-2.75, GROUND - 0.1, 1.0], { tone: 'light', size: 'xs', alpha: win(l, 5.0, 5.6, 8.0, 8.4) }),
  lab('gold', `gold: start ${REC + 1}, the longest of these`, [-2.8, GROUND + 0.75, 0.6], { tone: 'gold', size: 'xs', alpha: win(l, 5.0, 5.6, 8.0, 8.4) }),
]);

// ================================================ goldbach ===============================================================
const GX = (i) => -4.5 + 0.34 * i; const GT0 = 4.6; const GDT = 0.35;
const GB = boardFrame([-2.75, GROUND + 1.85, -0.5], 3.9, 1.3);
export const goldDone = (l) => (l < 4.4 ? 0 : Math.min(V.EVENS.length, 1 + Math.floor(Math.max(0, l - GT0) / GDT)));
const GL = ['G(n): n even, n ≥ 4,', '  no p ≤ n/2 with p, n − p prime', 'each test: bounded, ends', 'μn G(n) halts ⇔ some n fails', '  ⇔ the guess is false', `4 … 1000: ${V.GOLD.passes} of ${V.GOLD.evens} pass`, 'a halting tester would', '  settle it at once', 'the tortoise: unknown'];
const goldbach = set('gb', (l) => {
  const k = goldDone(l);
  return [
    floor('gb-floor'),
    bed('gbb', GX(0) - 0.2, GX(V.EVENS.length - 1) + 0.6, 0.35, { d: 0.55 }),
    ...(V.EVENS.length - k ? [{ id: 'gbs-plain', kind: 'spheres', material: 'stone', channel: 2, tint: '#cfc6b8', points: range(V.EVENS.length).filter((i) => i >= k).map((i) => [GX(i), BED_TOP + 0.11, 0.5]), radius: 0.11, g: 120 }] : []),
    ...(k ? [{ id: 'gbs-gold', kind: 'spheres', material: 'gold', channel: 2, points: range(k).map((i) => [GX(i), BED_TOP + 0.11, 0.5]), radius: 0.11, g: Math.max(30, 16 * k) }] : []),
    ...tortoise('gbt', Math.min(GX(V.EVENS.length - 1) + 0.3, GX(Math.max(0, k - 1)) + 0.05), 0.24, { y: BED_TOP, s: 1.2 }),
    ...kerb('gbk', GX(0) - 0.2, GX(V.EVENS.length - 1) + 0.6, 1.0, V.EVENS.map((n, i) => [GX(i), String(n), i < k ? 'gold' : 'chalk']), { h: 0.13 }),
    ...board('gbd', GB, { from: 1 }),
    ...V.EVENS.slice(0, 6).map((n, i) => txt(`gbd-l${i}`, `${n} = ${V.PARTS[i]} + ${n - V.PARTS[i]}`, [GB.x - 1.25 + 1.25 * (i % 3), GB.y + 0.25 - 0.5 * Math.floor(i / 3), GB.z + 0.12], { h: 0.15, ink: i < k ? 'gold' : 'chalk', from: 1 })),
    ...proof('gb-pf', SLATE, GL, { h: 0.15, froms: [0, 0, 1, 2, 2, 3, 4, 4, 5], inks: inksFor(l, T, [0, 0, 1, 2, 2, 3, 4, 4, 5]) }),
  ];
}, (l) => [
  lab('least', 'the least prime p that works', [-2.75, GB.y + 0.95, 0.3], { tone: 'gold', size: 'xs', alpha: win(l, 5.4, 6.0, 8.0, 8.4) }),
]);

// ================================================ shape ==================================================================
const SN = 9; const SX = (i) => -4.55 + 0.3 * i;
const SL = ['N fixed: μn ≤ N, it ends', '∀n ¬G(n): Π₁', '  true ⇔ the search never halts', '∃n G(n): Σ₁', '  true ⇔ a search halts', 'a known bound B:', '  a finite check up to B', 'Gödel\'s sentence: Π₁'];
const shape = set('sh', (l) => [
  floor('sh-floor'),
  ...fence('shf', SX(0) - 0.3, SX(SN - 1) + 0.25, -0.2, 0.55),
  { id: 'shs-stones', kind: 'spheres', material: 'gold', channel: 2, points: range(SN).map((i) => [SX(i), GROUND + 0.11, 0.18]), radius: 0.11, g: 150 },
  ...kerb('shk', SX(0) - 0.3, SX(SN - 1) + 0.25, 0.85, range(SN).map((i) => [SX(i), String(4 + 2 * i)]), { h: 0.13 }),
  fog('sh-fog', -1.6, 0.6, l, { g: 650 }),
  ...tortoise('sht', -0.85, 0.45, { s: 1.4 }),
  ...proof('sh-pf', SLATE, SL, { h: 0.15, froms: [0, 1, 1, 2, 2, 3, 3, 4], inks: inksFor(l, T.slice(0, 5), [0, 1, 1, 2, 2, 3, 3, 4]) }),
], (l) => [
  lab('fenced', 'fenced at N = 20: the search ends', [-3.35, GROUND + 1.0, 0.3], { tone: 'gold', size: 'xs', alpha: win(l, 1.0, 1.6, 7.8, 8.2) }),
  lab('open', 'no fence: it may never stop', [-1.0, GROUND + 1.5, 0.3], { tone: 'ember', size: 'xs', alpha: win(l, 1.0, 1.6, 7.8, 8.2) }),
]);

export const SETS = Object.freeze({ hail, record, goldbach, shape });
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });

export const CAST = Object.freeze([
  part('Collatz', 'hail', 'ice', 'hail',
    'the hailstone stands at the current value on a notched pole; each step it falls to n/2 or is carried up to 3n + 1; one bead of ice drops into the tray per step', 'a notched wooden pole on a stone foot, a cloud at its top, a stone of ice beside it and a wooden tray of ice beads',
    'gf14d1.hail', 'Real hail always falls once it grows too heavy for the updraft, and its layers come from drifting through wetter and drier air, not from counted rises; whether every start comes down is exactly what nobody knows.'),
  part('the unchecked starts', 'cloud', 'smoke', 'record',
    'the fog above the row of checked starts is every start nobody has run; the row of ice stones below it is what has been checked', 'a row of ice stones on a stone bed with their step counts on a kerb, fog drifting above',
    'gf14d1.record', 'Fog thins as you walk into it; the unchecked starts never thin out, since infinitely many remain beyond any number checked.'),
  part('the Goldbach search', 'tortoise', 'earth', 'goldbach',
    'the tortoise walks along the even numbers 4, 6, 8, … in order; each stone it passes turns gold when its least two-prime split is found; it stops only at a stone with no split', 'a tortoise of shell, head and legs walking on a stone bed of numbered stones, a board of splits behind',
    'gf14d1.goldbach', 'A tortoise gets tired and stops; the search stops only at a counterexample, and if Goldbach is right it walks forever.'),
  part('a fenced search', 'fence', 'wood', 'shape',
    'the fence closes the field at N: inside it the search must end; beyond it, in the fog, nothing says it will', 'a wooden fence of posts and rails round a row of gold stones, fog to its right',
    'gf14d1.shape', 'A fence can be moved further out at any time; a fixed bound settles only the numbers up to it, never the statement about all numbers.'),
]);

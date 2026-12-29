/**
 * Deep dive gf19d2 of the GEB foundations (book gebf), "What representability does not give" (plan section 4, gf19 dive 2;
 * coverage/s5.json scenes `valve` and `rigor`): truth is not definable (Tarski's theorem from the diagonal lemma); exactly the
 * decidable sets are represented; provability is only weakly represented, and ω-consistency or Σ1-soundness is what rules out a
 * false proof claim; theories that escape incompleteness (Presburger's + alone, real closed fields, true arithmetic); the cases
 * counted. Every value is computed by js/core/gebf/represent.js and gf19-cinema.js (./gf19-values.js). The valve is a swing
 * check valve: a flap hung from a hinge at the top of a seat ring, opened by forward flow, closed by back pressure.
 */
import { makeDive, indexOf, part, P } from '../../../dive-kit.js';
import { A as Anchor, G as Group } from '../palettes/kit.js';
import { set, lab, win, floor, GROUND, kerb, plaque, lamps, abacus, pipe, PIPE, bench, signet, tabletX, BENCH, range } from './gf19-kit.js';
import { keyed, fr, stage as stageBy, T6, beats as B } from './gf18-play.js';
import { shotAt, slate } from './gf18-sets.js';
import { primeMarks } from './gf19-sets.js';
import { turnSets } from './gf17.js';
import * as V from './gf19-values.js';
import * as R from '../../../../core/gebf/represent.js';
import { PROOFS as ALL } from './gf19-rigor.js';

export const PAT = Object.freeze({ valve: 'owwoo', recursive: 'ooo', weak: 'oowwo', abacus: 'ooooo', rigor: 'oo' });
/** What a phone shows at each caption: t the thing the caption speaks of, f the slate (a line that is pure formula, only on w). */
export const MARK = Object.freeze({ valve: 'tfftt', recursive: 'ttt', weak: 'ttfft', abacus: 'ttttt', rigor: 'tt' });
const stage = (o, pat, thing) => stageBy(o, pat, thing, MARK[o.id]);
const T5 = T6.slice(0, 5);
const PIPEP = fr([-2.55, -0.75, 0], 5.4);
const PIPE_THING = [[-2.55, -1.15, 0], 6.4, PIPEP];
export const PLAY = Object.freeze(keyed({
  id: 'gf19d2',
  title: 'What representability does not give',
  scenes: [
    stage({
      id: 'valve', dur: 20, title: 'Truth is not definable',
      beats: B(T5, [
        'Truth is not definable in arithmetic: Tarski, from the diagonal lemma.',
        'Suppose True(x) defined truth. Diagonalize ¬True: L ↔ ¬True(⌜L⌝) is true.',
        'Then L is true exactly when it is not. So no True exists. ∎',
        'Provability is definable, by Prov; truth is not. So the two differ.',
        'The theorems flow one way through the valve, and nothing flows back.',
      ]),
    }, PAT.valve, PIPE_THING),
    stage({
      id: 'recursive', dur: 14, title: 'Only decidable sets are represented',
      beats: B([0.4, 4.4, 8.4], [
        'A consistent, axiomatized theory containing Q represents exactly the decidable sets.',
        'Search all proofs for φ(n̄) and for ¬φ(n̄): one appears, and decides n.',
        'The halting set is definable, by ∃y T(e, e, y), but not represented.',
      ]),
    }, PAT.recursive, [[-2.3, -1.15, 0], 6.8, fr([-2.3, -0.75, 0], 5.6)]),
    stage({
      id: 'weak', dur: 20, title: 'Provability runs one way',
      beats: B(T5, [
        'Prov(y) = ∃x Prf(x, y) holds one way: provable A gives T ⊢ Prov(⌜A⌝).',
        'If T also refuted Prov(⌜A⌝) for every unprovable A, provability would be decidable.',
        'A consistent theory may still prove a false ∃x Prf: it is Σ1-unsound.',
        'Gödel 1931 assumed ω-consistency; Σ1-soundness also rules that out.',
        'If PA is consistent, so is PA + ¬Con(PA), and it is Σ1-unsound.',
      ]),
    }, PAT.weak, PIPE_THING),
    stage({
      id: 'abacus', dur: 20, title: 'Theories that escape',
      beats: B(T5, [
        'Presburger 1929: arithmetic with + alone is complete and decidable.',
        'Without · there is no β, no lists, so no Prf to represent.',
        'With + alone, every definable set repeats in the end; the primes never do.',
        'Real closed fields: complete and decidable too (Tarski); ℕ is not definable there.',
        'True arithmetic is complete, but its axioms form no decidable set.',
      ]),
    }, PAT.abacus, [[-1.9, -1.15, 0], 6.6, fr([-1.9, -0.7, 0], 5.6)]),
    stage({
      id: 'rigor', dur: 12, title: 'The cases, counted',
      beats: B([0.4, 5.6], [
        `Our evaluator on ${V.D0_LIST.length} closed Δ0 sentences: ${V.D0_AGREE} match the truth worked by hand.`,
        'A run tests our evaluator; Δ0-completeness is proved on paper.',
      ]),
    }, PAT.rigor, [[-2.3, -0.8, 0], 7.0, fr([-2.3, -0.4, 0], 6.4)]),
  ],
}));

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'Standard mathematics in our own words; read before the design: the Open Logic Project, "Incompleteness and Provability" (Definition inp.4 of ω-consistency; Definition inp.11 of definability in ℕ; Lemma inp.13, the halting relation is definable; Theorem inp.14, Tarski: the set of true sentences is not definable, by the fixed-point lemma; CC BY); the Stanford Encyclopedia of Philosophy, "Gödel\'s Incompleteness Theorems" (section 2.2: provability weakly but not strongly representable; section 1.2.3: Presburger arithmetic and real closed fields complete and decidable; section 4.1: Tarski\'s theorem); Wikipedia, "Presburger arithmetic" (Presburger 1929; + without ·; consistent, complete, decidable; definable sets of numbers are ultimately periodic); on how the thing shown is built: Wikipedia, "Check valve" (a disc on a hinge closes on its seat when the outlet pressure is higher)',
  href: 'https://builds.openlogicproject.org/content/incompleteness/incompleteness-provability/incompleteness-provability.pdf',
  note: 'No text or figure of Gödel, Escher, Bach is reproduced. Every count is our own computation. Tarski\'s theorem and the decidability of Presburger arithmetic are proved on paper; our runs test samples.',
});

/** This dive's own anchors (the dive kit's mod.ANCHORS): things of a counting house. */
export const ANCHORS = Group('Counting house', Anchor('abacus', 'adds by moving beads, and has no bar to multiply'), Anchor('lamp', 'lights when a case is checked'));
export const CAST = Object.freeze([
  part('the limits of representation', 'valve', 'brass', 'valve',
    'the flap opens for theorems flowing into the theory and shuts against anything pushed back: provability is reached one way', 'a swing check valve, a brass seat ring and a hinged flap, in a brass pipe cut open with water running',
    'gf19d2.valve', 'A valve fails by mechanics, by wear or a jammed flap; this one-way is a theorem about decidability and never wears out.'),
  part('provability, one way', 'pipe', 'brass', 'weak',
    'water reaching the end of the pipe is a proof found; water that never arrives says nothing yet', 'the brass pipe cut open along its length, water running in it as grains',
    'gf19d2.weak', 'A dry pipe end can be seen; that no proof exists can never be seen by waiting at the end of the search.'),
  part('arithmetic without times', 'abacus', 'wood', 'abacus',
    'an abacus adds by sliding beads and has no bar to multiply: arithmetic with + alone', 'a wooden abacus frame, three rods of beads holding two numbers and their sum',
    'gf19d2.abacus', 'An abacus can multiply by adding again and again; Presburger\'s theory cannot write x·y for variables at all.'),
  part('the cases checked', 'lamp', 'gold', 'rigor',
    'each gold lamp is one closed Δ0 sentence whose computed truth matches the hand-worked one', 'a row of brass cups on an iron rail, gold lamps lit',
    'gf19d2.rigor', 'Twenty lamps are twenty sentences; Δ0-completeness covers every one, which no rail can hold.'),
]);

export const PROOFS = Object.freeze({
  'gf19d2.valve': ALL['gf19d2.valve'],
  'gf19d2.weak': P('A search halts only on truths: for n = 0..19 the search for a witness of ∃x (x·x = n) below 20 halts exactly at the squares 0, 1, 4, 9, 16 and finds nothing for the 15 others; a search bounded below the witness of 16 (x < 4) finds nothing either, so finding nothing refutes nothing.',
    () => {
      let cases = 0; const found = [];
      for (let n = 0; n < 20; n += 1) { cases += 1; const w = R.sigma1Witness(R.parse(`∃x (x·x = ${n})`), 19); if (w) found.push(n); if ((w !== null) !== Number.isInteger(Math.sqrt(n))) return { ok: false, cases, fault: `n = ${n}` }; }
      if (found.join() !== '0,1,4,9,16') return { ok: false, cases, fault: found.join() };
      if (R.sigma1Witness(R.parse('∃x (x·x = 16)'), 3) !== null) return { ok: false, cases, fault: 'a short search found 4' };
      return { ok: true, cases };
    }),
  'gf19d2.abacus': ALL['gf19d2.abacus'],
  'gf19d2.rigor': ALL['gf19d2.rigor'],
});

// ================================================ sets ===================================================================
/** The water's way at each caption: forward through the open flap, then pressed back against the shut flap. */
const VALVE_FLOW = [1, 1, 1, -1, -1];
const VLL = ['True(⌜A⌝) ↔ A, every A?', 'diagonal lemma, ¬True:', '  L ↔ ¬True(⌜L⌝)', 'L true ⇔ L not true ∎'];
const flapAt = (l, f) => (f > 0 ? Math.min(1, (l + 0.5) / 1.2) : 0);
const valve = set('vl', (l) => {
  const k = shotAt(l); const f = VALVE_FLOW[k] ?? 1;
  return [
    floor('vl-floor'),
    ...pipe('vlp', flapAt(l, f), f, l),
    ...kerb('vlk', PIPE.x0, PIPE.x1, 0.75, [[PIPE.valve - 1.2, 'provable: flows in'], [PIPE.valve + 1.2, k >= 3 ? 'pushed back: shut' : 'to the theory', k >= 3 ? 'rust' : 'chalk']], { h: 0.15 }),
    ...slate('vl', VLL, l, [1, 1, 1, 2], [1, 1, 1, 2], 5),
  ];
}, (l) => [
  lab('brk', 'a valve fails by mechanics; this one-way is a theorem', [PIPE.valve, PIPE.y + 1.0, 0.3], { tone: 'ember', size: 'xs', alpha: win(l, 16.9, 17.5) }),
]);
const recursive = set('rc', (l) => [
  floor('rc-floor'),
  ...bench('rcb', primeMarks(BENCH.n)),
  ...signet('rcs', 4.5, 0),
  ...kerb('rck', BENCH.x0 - 0.3, tabletX(BENCH.n - 1) + 0.3, BENCH.z + 0.7, [[tabletX(2), 'decided: in or out', 'gold'], [tabletX(7), 'halting: no seal', 'rust']], { h: 0.15 }),
]);
const WKL = ['Prov(y) := ∃x Prf(x, y)', 'A provable ⇒ T ⊢ Prov(⌜A⌝)', 'omega-consistent: never T ⊢ ∃x φ(x)', '  with T ⊢ ¬φ(n̄) for every n'];
const weak = set('wk', (l) => [
  floor('wk-floor'),
  ...pipe('wkp', 1, 1, l),
  ...kerb('wkk', PIPE.x0, PIPE.x1, 0.75, [[-3.7, 'a proof found'], [-1.3, 'nothing yet: no answer', 'rust']], { h: 0.15 }),
  ...slate('wk', WKL, l, [0, 0, 3, 3], [0, 0, 3, 3], 5),
]);
export const AB = Object.freeze({ x: -2.4, y: GROUND + 1.3, z: 0.0, sums: [5, 6] });
const abacusSet = set('ab', (l) => {
  const k = shotAt(l);
  return [
    floor('ab-floor'),
    ...abacus('aba', AB.x, AB.y, AB.z, [AB.sums[0].toString(2), AB.sums[1].toString(2), (AB.sums[0] + AB.sums[1]).toString(2)]),
    ...kerb('abk', -4.6, -0.2, 0.75, [[AB.x - 1.0, `${AB.sums[0]} + ${AB.sums[1]} = ${AB.sums[0] + AB.sums[1]}`, 'gold'], [AB.x + 0.95, 'beads in binary']], { h: 0.15 }),
    ...(k === 2 ? plaque('abp', -0.2, ['even: period 2', 'primes: none ≤ 20'], { z: 0.3, y: GROUND + 1.0, h: 0.15, inks: ['gold', 'rust'], float: 'a plaque on its stand' }) : []),
  ];
}, (l) => [
  lab('brk', 'an abacus repeats +; the theory cannot', [AB.x, GROUND + 2.55, 0.3], { tone: 'ember', size: 'xs', alpha: win(l, 4.9, 5.5) }),
]);
const rigor = set('rq', () => [
  floor('rq-floor'),
  ...lamps('rq', -4.4, 0.21, GROUND + 1.6, -0.1, V.D0_LIST.length, (i) => V.D0_RIGHT[i]),
  ...kerb('rqk', -5.0, 0.4, 0.75, [[-2.4, `${V.D0_AGREE} of ${V.D0_LIST.length} sentences match`, 'gold']], { h: 0.15 }),
], (l) => [
  lab('rows', 'one lamp per sentence', [-2.4, GROUND + 2.1, -0.1], { tone: 'light', size: 'xs', alpha: win(l, 3.8, 4.4) }),
]);

export const SETS = turnSets(PLAY, { valve, recursive, weak, abacus: abacusSet, rigor }, PAT);
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });

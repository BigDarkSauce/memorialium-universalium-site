/**
 * Film c09, deep dive 3: "Symbols, prototypes, match tracking and the 5-4 structure" (plan: coverage/s3.json c09d3, clusters
 * ch05.T, U, W, AC). It branches from the scene "crier".
 *   symbol-grounding      a glass mosaic and the name carved above it light together only in resonance
 *   exemplars-prototypes  coins worn into brass dies: how many dies our letters need at ρ 1, 0.5 and 0
 *   match-tracking        two balances joined by a map field: a wrong name nudges vigilance just past the match
 *   algebraic-exemplar-1  Nosofsky's GCM: two bells pulled through threads by salt crystals
 *   algebraic-exemplar-2  one bell rope: shunting normalisation computes the GCM ratio for every decay
 *   algebraic-exemplar-3  the 5-4 structure: the book's 2.4, 1.6, 1.5 crossed and recomputed (2.39, 1.65, 1.45)
 *   algebraic-exemplar-4  old items short of perfect; rules and exceptions as big and small boxes
 * Every number is computed (js/core/cmrb/art) and rounded half up; our letters, the face mosaic and c values are ours.
 */
import { makeDive, indexOf, part, P } from '../../../dive-kit.js';
import * as V from './c09-values.js';
import { RIG } from './c09-rigor.js';
import { floor, slate, strike, FLOOR_Y, set, lab, win, at as cam, every, grid, clamp01, mix, beads, board, gauge, alarm, stones, txt, hash, standing, shelf, plinth, easel, FLOOR_TOP } from './c09-kit.js';
import { bell as castBell } from '../../../../core/cinema/props.js';
import { phoned, cuts, fr } from './c09-play.js';
// tubes paths meant to curve (the renderer runs a smooth curve through them): why each is smooth
const SMOOTH_ARC = 'drawn threads arc across the map';
const SMOOTH_ROPE = 'a rope bends round its pulley';

const { f2, f3, sg } = V;
const FY = FLOOR_Y + 0.04;
const FF = V.A.FIVE_FOUR;
const RS = V.RATIO_SELF; const RP = V.RATIO_PAIRS;
const minOld = Math.min(...V.OLD.map((o) => o.p)); const maxOld = Math.max(...V.OLD.map((o) => o.p));
const nE = V.A.size(V.EF.E); const nEF = V.A.size(V.A.and(V.EF.E, V.EF.F));

export const PLAY = Object.freeze({
  id: 'c09d3',
  title: 'Symbols, prototypes, match tracking and the 5-4 structure',
  scenes: [
    {
      id: 'symbol-grounding', dur: 26, title: 'A mosaic and its name',
      beats: [
        { at: 0.4, say: 'Harnad asked: how can meaningless tokens be grounded in anything but tokens?' },
        { at: 4.6, say: 'No pixel means anything alone; features gain meaning from their pattern.' },
        { at: 8.8, say: 'A category makes that meaning explicit, but does not hold the contents.' },
        { at: 13.0, say: `Matching rule: a category alone lights no feature (${f2(V.CASES.prime.x)}); features alone fire (${f2(V.CASES.bottomUp.x)}).` },
        { at: 17.4, say: 'Resonance binds both: one state carries which category and which features.' },
        { at: 21.6, say: 'A recasting more than a proof: abstract symbols remain open.' },
      ],
      camera: phoned([cam(0, [0.0, 1.0, 9.6], [0.0, 0.4, 0], 9), cam(26, [0.4, 1.2, 9.2], [0.2, 0.4, 0], 9)], cuts([[0, fr([0.7, 0.3, 0], 7.3)]])),
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 13.2, dur: 1.2, stagger: 0.3 }, { at: 17.6, dur: 1.4, stagger: 0.3 }],
      model: { text: 'our counting cell A = B = C = 1; our mosaic face', up: 0.86 },
    },
    {
      id: 'exemplars-prototypes', dur: 28.4, title: 'Coins worn into dies',
      beats: [
        { at: 0.4, say: 'Exemplar models store every item and cannot explain abstraction.' },
        { at: 4.6, say: 'Prototype models abstract but lose individuals; rules plus exceptions only fit.' },
        { at: 8.8, say: 'None says how its items are learned in real time, or where.' },
        { at: 13.0, say: `Dies for our letters: ρ 1, ${V.RUN1.categories.length}; ρ 0.5, ${V.RUN05.categories.length}; ρ 0, ${V.RUN0.categories.length}.` },
        { at: 17.4, say: 'A prototype is the critical feature pattern of every exemplar that resonated.' },
        { at: 21.6, say: 'Minimax: generalise as far as errors allow, and no further.' },
        { at: 24.8, say: 'Focusing, fast reset and long resonance keep prototypes safe.' },
      ],
      camera: phoned([cam(0, [0.0, 0.8, 10.0], [0.0, 0.1, 0], 9.5), cam(28.4, [0.4, 1.0, 9.8], [0.0, 0.1, 0], 9.5)], cuts([[0, fr([-3.9, -0.6, 0], 3.8)], [13.7, fr([0.55, 0.0, 0], 7.0)], [18.1, fr([3.4, 2.2, 0], 4.0)]])),
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 13.2, dur: 1.4, stagger: 0.3 }],
      model: { text: 'our 8 letters through ART 1', up: 0.86 },
    },
    {
      id: 'match-tracking', dur: 28.4, title: 'A fulcrum nudged past level',
      beats: [
        { at: 0.4, say: 'A prediction needs the match to pass the current vigilance.' },
        { at: 4.6, say: `At baseline ρ 0.5, E resonates with F's category (${f3(V.TRACKED.match)}) and says "eff".` },
        { at: 8.8, say: `Wrong: ρ jumps just past the match, to ${f3(V.TRACKED.rhoAfter)}; ρ|I| − |X*| = ${sg(V.TRACK_NET, 3)}.` },
        { at: 13.0, say: 'F\'s category resets; a new category learns E and links it to "ee".' },
        { at: 17.4, say: 'Then ρ returns to baseline: the least generality given up. Minimax.' },
        { at: 21.6, say: 'ARTMAP: a map field joins ARTa letters to ARTb names; neither knows the other.' },
        { at: 25.4, say: 'Faces are coded by cohorts: expression cells and identity cells.' },
      ],
      camera: phoned([cam(0, [0.0, 1.2, 10.2], [0.0, 0.3, 0], 9.5), cam(28.4, [0.4, 1.4, 10.0], [0.0, 0.3, 0], 9.5)], cuts([[0, fr([0.05, 0.3, 0], 6.9)]])),
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 9.0, dur: 1.2, stagger: 0.3 }, { at: 13.2, dur: 1.2, stagger: 0.3 }],
      model: { text: 'our E and F; ε = 0.001', up: 0.86 },
    },
    {
      id: 'algebraic-exemplar-1', dur: 21.8, title: 'Two bells and their threads',
      beats: [
        { at: 0.4, say: 'Nosofsky\'s GCM: P(A) = Σ_A S / (Σ_A S + Σ_B S).' },
        { at: 4.6, say: 'Similarity decays with distance: S = e^(−c d), c the sensitivity.' },
        { at: 8.8, say: `Test 1110: P(A) = ${f3(V.GCM[0])} at c 2, ${f3(V.GCM[1])} at c 1.` },
        { at: 13.0, say: `At c 0.3, ${f3(V.GCM[2])}; at c 0, exactly 5/9 = ${f3(V.GCM[3])}: no discrimination.` },
        { at: 17.2, say: 'Low sensitivity acts like low vigilance; amnesics fit with lower c.' },
      ],
      camera: phoned([cam(0, [0.0, 1.0, 9.6], [0.0, 0.3, 0], 9), cam(21.8, [0.4, 1.2, 9.4], [0.0, 0.3, 0], 9)], cuts([[0, fr([-0.1, 0.4, 0], 7.0)], [5.3, fr([2.9, 2.5, 0], 4.4)], [9.5, fr([-0.1, 0.4, 0], 7.0)]])),
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 9.0, dur: 1.2, stagger: 0.3 }],
      model: { text: 'city-block distance over the four features', up: 0.86 },
    },
    {
      id: 'algebraic-exemplar-2', dur: 24, title: 'One rope for two bells',
      beats: [
        { at: 0.4, say: 'To compute this locally, category A must learn its exemplars bottom-up.' },
        { at: 4.6, say: 'And read them out top-down: an expectation holding only A\'s exemplars.' },
        { at: 8.8, say: 'Shunting competition then divides: x_A = T_A / (a + T_A + T_B).' },
        { at: 13.0, say: `T_A 2, T_B 1: x_A = ${f2(V.SHARE_A[0].xA)} at a 1, ${f3(V.SHARE_A[1].xA)} at a 0.1.` },
        { at: 17.2, say: `The share x_A / (x_A + x_B) is ${f3(V.SHARE_A[0].share)} for every a.` },
        { at: 21.2, say: 'Normalised filters let a novel item feel all past exemplars.' },
      ],
      camera: phoned([cam(0, [0.0, 1.0, 9.6], [0.0, 0.3, 0], 9), cam(24, [-0.4, 1.2, 9.4], [0.0, 0.3, 0], 9)], cuts([[0, fr([-0.1, 0.4, 0], 7.0)], [5.3, fr([-2.6, 2.4, 0], 5.2)], [13.7, fr([-0.1, 0.4, 0], 7.0)]])),
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 9.0, dur: 1.2, stagger: 0.3 }],
      model: { text: 'our inputs T(A) = 2, T(B) = 1', up: 0.86 },
    },
    {
      id: 'algebraic-exemplar-3', dur: 26, title: 'Nine cards',
      beats: [
        { at: 0.4, say: 'The 5-4 structure: thirty experiments, nine items of four binary features.' },
        { at: 4.6, say: 'Difficulty: shared features within categories over shared features between them.' },
        { at: 8.8, say: 'The book prints within 2.4, between 1.6, ratio 1.5.' },
        { at: 13.0, say: `With self-pairs: within ${f2(RS.within)}, between ${f2(RS.between)}, ratio ${f2(RS.ratio)}.` },
        { at: 17.2, say: `Distinct pairs only: within ${f2(RP.within)}, ratio ${f2(RP.ratio)}.` },
        { at: 21.4, say: '2.4 counts self-pairs; 1.6 rounds 1.65 down; 1.5 divides rounded figures.' },
      ],
      camera: phoned([cam(0, [0.0, 1.0, 9.8], [0.0, 0.3, 0], 9.5), cam(26, [0.2, 1.2, 9.6], [0.0, 0.3, 0], 9.5)], cuts([[0, fr([-1.5, 0.0, 0], 5.6)], [9.5, fr([1.4, 0.5, 0], 6.3)]])),
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 9.0, dur: 1.2, stagger: 0.3 }, { at: 13.2, dur: 1.2, stagger: 0.3 }],
    },
    {
      id: 'algebraic-exemplar-4', dur: 24.6, title: 'Big boxes and small ones',
      beats: [
        { at: 0.4, say: 'Exemplar, prototype and rule models fit these data but learn nothing.' },
        { at: 4.6, say: 'Two distributed ARTMAP variants learn item by item and fit all thirty.' },
        { at: 8.8, say: `Old items fall short of perfect: GCM at c 1 gives ${f2(minOld)} to ${f2(maxOld)}.` },
        { at: 13.0, say: 'ART: slow self-supervised learning during the test shifts category boundaries.' },
        { at: 17.2, say: 'Learned categories read as big boxes and small ones: rules and exceptions.' },
        { at: 21.2, say: 'Self-supervised ARTMAP learns from unlabelled data without erasing its lessons.' },
      ],
      camera: phoned([cam(0, [0.0, 1.0, 9.8], [0.0, 0.2, 0], 9.5), cam(24.6, [0.4, 1.2, 9.6], [0.0, 0.2, 0], 9.5)], cuts([[0, fr([-1.4, -0.8, 0], 5.2)], [17.9, fr([2.7, -0.3, 0], 3.6)]])),
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 17.4, dur: 1.2, stagger: 0.3 }],
      model: { text: 'GCM at c = 1 on the old items; boxes drawn by us', up: 0.86 },
    },
  ],
});

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'After Stephen Grossberg, Conscious Mind, Resonant Brain (2021), Chapter 5; Nosofsky\'s GCM and Smith and Minda\'s 5-4 structure as described there; on Wikipedia, Symbol grounding problem (CC BY-SA 4.0)',
  href: 'https://en.wikipedia.org/wiki/Symbol_grounding_problem',
  note: 'Our own drawings; Figure 5.45\'s items are transcribed as data. The book\'s 2.4, 1.6 and 1.5 are shown crossed beside the values js/core/cmrb/art.js computes. GCM similarity uses city-block distance (Nosofsky 1986), our choice.',
});

export const ANCHORS = Object.freeze({
  domain: 'Chapel, mint and belfry',
  anchors: Object.freeze([
    Object.freeze({ noun: 'mosaic', shares: 'coloured tiles meaningless alone, a face together' }),
    Object.freeze({ noun: 'die', shares: 'a brass stamp worn smooth by many coins, sharp where they agree' }),
    Object.freeze({ noun: 'salt', shares: 'crystals each tied by a thread to a bell' }),
    Object.freeze({ noun: 'rope', shares: 'one fixed length shared over a pulley by two bells' }),
  ]),
});

export const CAST = Object.freeze([
  part('resonance binding features and category', 'mosaic', 'glass', 'symbol-grounding',
    'a top-down prime alone cannot fire a feature, bottom-up input alone can, and the two together fire under the matching rule', 'glass tiles and a carved name that only light together when light runs both ways',
    'c09d3.mosaic', 'A carved name is given, a category is learned; and resonance is a sustained loop, not one beam.'),
  part('exemplar and abstract prototypes', 'die', 'brass', 'exemplars-prototypes',
    'a coin is accepted only if |I ∧ w| ≥ ρ|I|; at ρ = 1 only coins lying inside the die are accepted', 'brass dies that keep detail if they accept only near-identical coins, and wear smooth if they accept many',
    'c09d3.die', 'Wear is erosion; ART pruning is fast intersection during resonance, and dies do not test coins.'),
  part('match tracking', 'fulcrum', 'brass', 'match-tracking',
    'after a wrong prediction ρ rises to the match plus ε, resetting that category; a right one resonates; ρ then returns to baseline', 'a balance whose fulcrum a thread from the map field nudges just past level',
    'c09d3.fulcrum', 'No hand moves the fulcrum; a map-field mismatch raises the orienting system\'s gain.'),
  part('the exemplar model', 'salt', 'salt', 'algebraic-exemplar-1',
    'P(A) = Σ_A e^(−cd)/(Σ_A e^(−cd) + Σ_B e^(−cd)); at c = 0 every item gets the base rate 5/9', 'salt crystals each pulling its bell by a thread, harder the more alike they are',
    'c09d3.salt', 'In ART the threads merge into a learned prototype; exemplars are not stored one by one.'),
  part('normalisation computes the ratio', 'rope', 'thread', 'algebraic-exemplar-2',
    'x_A/(x_A + x_B) = T_A/(T_A + T_B) for every decay a, and x_A approaches it as a → 0', 'one bell rope of fixed length over a pulley: the louder bell takes the larger share',
    'c09d3.rope', 'A rope conserves length exactly; shunting networks only bound the total, and the ratio is exact only for the share.'),
]);

const letterPairs = grid(V.LETTERS.slice(0, 4), V.LETTERS.slice(4));
const { near, count, meet, inside, control, replay, sameSearch, listOf, ALPHA } = RIG;
/** One shunting cell dx/dt = −A x + (B − x) E − (C + x) N integrated by RK4 from rest (an independent route to matchCell). */
const cellRK4 = ({ A: a, B, C, E, N }) => V.L.rk4((_, [x]) => [-a * x + (B - x) * E - (C + x) * N], [0], 0, 40 / (a + E + N), 0.01 / (a + E + N))[0];
/** A shunting pair dx_k/dt = −a x_k + (1 − x_k) T_k − x_k T_other integrated by RK4 from rest: [x_A, x_B]. */
const pairRK4 = (TA, TB, a) => { const r = a + TA + TB; return V.L.rk4((_, [x, y]) => [-a * x + (1 - x) * TA - x * TB, -a * y + (1 - y) * TB - y * TA], [0, 0], 0, 40 / r, 0.05 / r); };
const share = ([x, y]) => x / (x + y);
/** Summed similarity e^(−c d) of an item to a set, with d the city-block distance, counted here. */
const simTo = (item, set, c) => set.reduce((s, e) => s + Math.exp(-c * e.reduce((d, v, i) => d + Math.abs(v - item[i]), 0)), 0);
export const PROOFS = Object.freeze({
  'c09d3.mosaic': P('Tiles and name light only together: for 27 cells (A, B, and C = kB with 1 ≤ k < 2, the matching rule) integrated by RK4 from rest under each input, a top-down prime alone (E = N = 1) never fires, bottom-up alone (E = 1) fires and both together (E = 2, N = 1) fire, and each rest agrees with art.matchCases. Negative control: a cell with C = 2.2B (outside the rule) does not fire when tiles and name meet, which the check rejects.',
    () => {
      const rule = (Ar, B, C) => {
        const c = V.A.matchCases({ A: Ar, B, C }); const x = { prime: cellRK4({ A: Ar, B, C, E: 1, N: 1 }), bottomUp: cellRK4({ A: Ar, B, C, E: 1, N: 0 }), match: cellRK4({ A: Ar, B, C, E: 2, N: 1 }) };
        for (const k of ['prime', 'bottomUp', 'match']) if (!near(x[k], c[k].x, 1e-8)) return `${k}: RK4 ${x[k]} against ${c[k].x}`;
        if (x.prime > 1e-9) return 'a category alone lit a feature';
        return x.bottomUp > 1e-9 && x.match > 1e-9 ? true : 'features did not fire';
      };
      const r = every(grid([0.5, 1, 2], [0.5, 1, 2], [1, 1.5, 1.9]), ([Ar, B, k]) => rule(Ar, B, B * k));
      return control(r, () => rule(1, 1, 2.2) !== true, 'C = 2.2B still matched');
    }),
  'c09d3.die': P('A die accepts a coin only if it fits: in 20 ART 1 runs of our letters (vigilance 0.8 to 1, four orders), art1\'s trace agrees with the search replayed here, each accepted letter matches its die by at least ρ (counted here on the replayed die), and at ρ = 1 every accepted letter lies inside the die it joined. Negative control: art1 without the vigilance test (rule replace) accepts a coin that matches below ρ, which the check rejects.',
    () => {
      const check = (list, rho, rule) => {
        const { trace } = V.A.art1(list, { rho, rule }); const W = [];
        for (let k = 0; k < trace.length; k++) {
          const s = trace[k]; const I = list[k].v;
          if (!s.isNew) {
            if (count(meet(I, W[s.chosen])) / count(I) < rho - 1e-12) return 'accepted below ρ';
            if (rho === 1 && !inside(I, W[s.chosen])) return 'a coin outside its die';
            W[s.chosen] = meet(I, W[s.chosen]);
          } else W[s.chosen] = I.slice();
        }
        return true;
      };
      const r = every(grid([1, 0.95, 0.9, 0.85, 0.8], [0, 1, 2, 3]), ([rho, o]) => {
        const list = listOf(o);
        if (!sameSearch(V.A.art1(list, { rho }).trace, replay(list, rho))) return 'art1 and the replayed search disagree';
        return check(list, rho);
      });
      return control(r, () => check(V.LETTERS, 0.9, 'replace') !== true, 'a die without a vigilance test refused nothing');
    }),
  'c09d3.fulcrum': P('The nudge is just enough: for 32 cases (16 letter pairs, two baselines, each label), when a category resonates with the wrong label matchTracking raises ρ to the match |I ∧ w|/|I| counted here plus ε = 0.001, and ART 1 at that raised ρ no longer takes the letter into that category, while at the match itself (where the category is tried first) it still would; a correctly labelled resonance raises nothing and ρ returns to baseline after every presentation. Negative control: a nudge of ε = 0 leaves the category accepting, which the check rejects.',
    () => {
      const pairs = letterPairs;
      const firstTried = (p, q) => count(meet(q.v, p.v)) / (ALPHA + count(p.v)) > count(q.v) / (ALPHA + q.v.length);
      const joins = (p, q, rho) => V.A.art1([p, q], { rho }).trace[1].chosen === 0;
      const check = (p, q, rho0, target, eps) => {
        const r = V.A.matchTracking({ prototypes: [[...p.v]], labels: ['p'], input: [...q.v], target, rho0, eps });
        if (r.rhoAfter !== rho0) return 'vigilance stayed raised';
        const m = count(meet(q.v, p.v)) / count(q.v);
        for (const s of r.steps) {
          if (s.outcome === 'tracked') {
            if (target === 'p') return 'a correct label was tracked';
            if (!near(s.rhoAfter, m + eps, 1e-12)) return 'the nudge is not the match plus ε';
            if (joins(p, q, s.rhoAfter)) return 'the nudged vigilance still accepts';
            if (firstTried(p, q) && !joins(p, q, m)) return 'the match itself already refused';
          }
          if (s.outcome === 'resonance' && s.predicted !== target) return 'resonated with the wrong name';
        }
        return true;
      };
      const r = every(grid(pairs, [0.3, 0.5]), ([[p, q], rho0]) => { for (const t of ['p', 'q']) { const c = check(p, q, rho0, t, 0.001); if (c !== true) return c; } return true; });
      return control(r, () => pairs.some(([p, q]) => firstTried(p, q) && check(p, q, 0.3, 'q', 0) !== true), 'a zero nudge refused the category');
    }),
  'c09d3.salt': P('The bells share the pull exactly: for all 16 items of the 5-4 structure at four sensitivities c (64 cases), the GCM probability art.gcm agrees with the share x_A/(x_A + x_B) of a shunting pair integrated by RK4, driven by the summed similarities e^(−c d) to the A and B exemplars (city-block d, counted here); it lies strictly between 0 and 1, is the base rate 5/9 at c = 0, and leaves every old item short of its own answer. Negative control: a pair without the off-surround (shunting.uncoupled) does not give the GCM ratio, which the check rejects.',
    () => {
      const FFS = V.A.FIVE_FOUR; const OLD = ['A1', 'A2', 'A3', 'A4', 'A5', 'B1', 'B2', 'B3', 'B4'];
      const r = every(grid(Object.keys(FFS.items), [0, 0.5, 1, 3]), ([k, c]) => {
        const item = FFS.items[k]; const p = V.A.gcm(item, FFS.A, FFS.B, c); const sA = simTo(item, FFS.A, c); const sB = simTo(item, FFS.B, c);
        const sh = share(pairRK4(sA, sB, 1));
        if (!near(p, sh, 1e-6)) return `GCM ${p} against the shunting share ${sh}`;
        if (!(sh > 0 && sh < 1)) return 'not a probability';
        if (c === 0 && !near(sh, 5 / 9, 1e-6)) return 'not the base rate at c = 0';
        if (OLD.includes(k)) { const own = k[0] === 'A' ? sh : 1 - sh; if (!(own < 1 - 1e-9)) return 'an old item is perfect'; }
        return true;
      });
      return control(r, () => { const item = FFS.items.A1; const sA = simTo(item, FFS.A, 1); const sB = simTo(item, FFS.B, 1); return !near(share(V.Sh.uncoupled([sA, sB], { A: 1, B: 1 })), V.A.gcm(item, FFS.A, FFS.B, 1), 1e-6); }, 'an uncoupled pair gave the GCM ratio');
    }),
  'c09d3.rope': P('One rope divides the pull: for 36 shunting pairs (T_A, T_B, decay a) integrated by RK4, the rest agrees with art.shuntingShare, the share x_A/(x_A + x_B) is T_A/(T_A + T_B) whatever a, x_A stays below that share and comes closer to it when a is ten times smaller. Negative control: a pair without the off-surround (shunting.uncoupled) does not divide the pull in proportion, which the check rejects.',
    () => {
      const r = every(grid([0.5, 1, 2, 4], [0.5, 1, 3], [1, 0.1, 0.01]), ([TA, TB, a]) => {
        const x = pairRK4(TA, TB, a); const want = TA / (TA + TB); const ref = V.A.shuntingShare(TA, TB, a);
        if (!near(x[0], ref.xA, 1e-6) || !near(x[1], ref.xB, 1e-6)) return 'RK4 and shuntingShare disagree';
        if (!near(share(x), want, 1e-6)) return 'the share depends on a';
        if (!(x[0] < want)) return 'x_A passed the share';
        return pairRK4(TA, TB, a / 10)[0] > x[0] ? true : 'a smaller decay did not bring x_A closer';
      });
      return control(r, () => !near(share(V.Sh.uncoupled([2, 1], { A: 1, B: 1 })), 2 / 3, 1e-6), 'an uncoupled pair divided in proportion');
    }),
});

// =============================================== symbol grounding =========================================================
const FACE = ['..###..', '.#...#.', '#.#.#.#', '#.....#', '#.#.#.#', '.#.#.#.', '..###..'];
const TINTS = ['#c94f3c', '#d9a441', '#4f8fc0', '#5aa36a', '#b06ab3', '#e2c27a'];
const MOS = [-1.6, 0.05, 0]; const TS = 0.27;
const tiles = FACE.flatMap((row, r) => [...row].map((ch, c) => ({ r, c, on: ch === '#' }))).filter((t) => t.on);
const sgSet = set('sg', (l) => {
  const bound = clamp01((l - 17.8) / 1.5); const pulse = 0.55 + 0.45 * Math.sin(l * 5) * (1 - bound) + 0.45 * bound;
  return [
    floor('sg-floor', { size: [12, 0.06, 5] }),
    { id: 'sg-wall', kind: 'slab', material: 'stone', channel: 1, tint: '#4a4440', pos: [MOS[0], (FLOOR_TOP + 2.35) / 2, -0.25], size: [2.6, 2.35 - FLOOR_TOP, 0.1], g: 140 }, // the wall stands on the floor
    ...tiles.map((t, i) => ({ id: `sg-t${i}`, kind: 'slab', material: 'glass', channel: 2, tint: TINTS[(t.r * 7 + t.c) % TINTS.length], pos: [MOS[0] + (t.c - 3) * TS, MOS[1] + (3 - t.r) * TS, -0.12], size: [TS * 0.9, TS * 0.9, 0.05], g: 14 })),
    { id: 'sg-lintel', kind: 'slab', material: 'stone', channel: 1, tint: '#9a9284', pos: [MOS[0], 1.95, -0.1], size: [2.4, 0.42, 0.25], g: 80 },
    txt('sg-name', 'GRANDMOTHER', [MOS[0], 1.88, 0.16], { h: 0.2, ink: 'gold' }),
    { id: 'sg-beam', kind: 'tubes', material: 'thread', channel: 3, paths: [[[MOS[0] - 0.15, 1.0, 0.05], [MOS[0] - 0.15, 1.72, 0.05]], [[MOS[0] + 0.15, 1.72, 0.05], [MOS[0] + 0.15, 1.0, 0.05]]], thick: 0.02, g: 60, from: 2, alpha: pulse },
    gauge('sg-g0', [1.6, FY, 0.3], V.CASES.prime.x, { scale: 2.4, from: 1 }),
    gauge('sg-g1', [2.3, FY, 0.3], V.CASES.bottomUp.x, { scale: 2.4, from: 1 }),
    gauge('sg-g2', [3.0, FY, 0.3], V.CASES.match.x, { scale: 2.4, from: 1 }),
    ...slate('sg-slate', [2.3, 1.75, -0.4], [{ text: 'x = (B E − C N) / (A + E + N)', from: 1 }, { text: 'prime 1−1 · input 1−0 · match 2−1', from: 1 }], { h: 0.17 }),
  ];
}, (l, end) => [
  lab('g', `prime ${f2(V.CASES.prime.x)} · input ${f2(V.CASES.bottomUp.x)} · match ${f2(V.CASES.match.x)}`, [2.3, FY - 0.25, 0.6], { tone: 'gold', size: 'xs', alpha: end(13.4) }),
  lab('gm', 'a grandmother cell: grandmother or house?', [MOS[0], 2.55, 0], { tone: 'dim', size: 'xs', alpha: win(l, 9.0, 9.6, 12.6, 13.0) }),
  lab('bs', 'the bound state: what and which together', [MOS[0], 2.55, 0], { tone: 'gold', size: 'xs', alpha: win(l, 18.0, 18.6, 21.2, 21.6) }),
  lab('brk', 'the name was carved by learning, the search', [MOS[0], 2.55, 0], { tone: 'dim', size: 'xs', alpha: end(22.0) }),
]);

// =============================================== exemplars and prototypes ==================================================
const DIE_ROWS = [[V.RUN1, 'ρ 1', 1.35], [V.RUN05, 'ρ 0.5', 0.05], [V.RUN0, 'ρ 0', -1.25]];
const DIE_MAX = Math.max(...DIE_ROWS.map(([run]) => run.categories.length)); const DRAWER_TOP = -0.38;
const exSet = set('ex', (l) => [
  floor('ex-floor', { size: [12, 0.06, 5] }),
  { id: 'ex-drawer', kind: 'slab', material: 'stone', channel: 1, tint: '#6b4f3a', pos: [-3.9, (FLOOR_TOP + DRAWER_TOP) / 2, 0], size: [1.2, DRAWER_TOP - FLOOR_TOP, 0.9], g: 60 },
  // the coins stand in a row of slots in a card propped on the drawer
  { id: 'ex-card', kind: 'slab', material: 'wood', channel: 1, pos: [-3.88, (DRAWER_TOP + 0.22) / 2, 0.255], size: [1.2, 0.22 - DRAWER_TOP, 0.03], g: 30 },
  ...shelf('ex-sh', { x: [-2.85, -2.3 + (DIE_MAX - 1) * 0.95 + 0.55], ys: DIE_ROWS.map(([, , y]) => y - 0.42), z: -0.05, d: 0.08, top: 1.85, from: 1 }),
  ...V.LETTERS.map((L, k) => beads(`ex-c${k}`, L.v, [-4.3 + (k % 4) * 0.28, -0.25 + Math.floor(k / 4) * 0.3, 0.3], { cell: 0.05, mat: 'gold' })),
  ...DIE_ROWS.flatMap(([run, , y], r) => run.categories.flatMap((c, j) => [
    { id: `ex-d${r}${j}`, kind: 'disc', material: 'brass', channel: 1, pos: [-2.3 + j * 0.95, y, -0.05], radius: 0.42, thick: 0.08, g: 40, from: 1 },
    beads(`ex-w${r}${j}`, c.w, [-2.3 + j * 0.95, y, 0.02], { cell: 0.12, mat: 'stone', tint: '#3a2e20', from: 1 }),
  ])),
  ...slate('ex-slate', [3.4, 2.2, -0.5], [{ text: 'accept iff |I ∧ w| ≥ ρ |I|', from: 1 }, { text: 'learn: w ← I ∧ w', from: 1 }], { h: 0.16 }),
], (l, end) => [
  ...DIE_ROWS.map(([run, name, y], r) => lab(`r${r}`, `${name}: ${run.categories.length} dies`, [-3.1, y + 0.5, 0.3], { tone: 'gold', size: 'xs', alpha: end(13.6 + 0.3 * r) })),
  lab('drawer', 'exemplars: a drawer that only grows', [-3.9, -1.55, 0.6], { tone: 'dim', size: 'xs', alpha: win(l, 1.0, 1.6, 8.4, 8.8) }),
  lab('world', 'one die for all: a world category, face = word', [0.6, -2.0, 0.6], { tone: 'dim', size: 'xs', alpha: win(l, 21.8, 22.4, 24.4, 24.8) }),
  lab('brk', 'dies erode; ART prunes fast, only in resonance', [0.6, -2.0, 0.6], { tone: 'dim', size: 'xs', alpha: win(l, 17.6, 18.2, 21.2, 21.6) }),
]);

// =============================================== match tracking ===========================================================
const rhoMT = (l) => (l < 9.0 ? 0.5 : l < 17.4 ? mix(0.5, V.TRACKED.rhoAfter, (l - 9.0) / 0.8) : mix(V.TRACKED.rhoAfter, 0.5, (l - 17.4) / 1.4));
const mtSet = set('mt', (l) => {
  const rho = rhoMT(l); const net = V.A.vigilance(rho, nE, nEF).net;
  const a = alarm('mt-a', [-2.1, 0.7, 0], net, { L: 1.0, k: 0.6, post: 1.4 }); const b = alarm('mt-b', [2.1, 0.7, 0], 0, { L: 1.0, post: 1.4 });
  return [
    floor('mt-floor', { size: [12, 0.06, 5] }), ...a.pieces, ...b.pieces,
    stones('mt-sa', a.left, nE, { tint: '#e9c58f' }), stones('mt-sb', a.right, nEF),
    ...standing('mt-Eb', [-2.1, 2.05, -0.8], { cols: 3, rows: 5, cell: 0.13 }), beads('mt-E', V.EF.E, [-2.1, 2.05, -0.78], { cols: 3, cell: 0.13 }),
    txt('mt-name', l < 13.2 ? '"eff"' : '"ee"', [2.1, 1.95, 0.05], { h: 0.3, ink: l < 13.2 ? 'rust' : 'gold' }),
    { id: 'mt-map', kind: 'tubes', smooth: SMOOTH_ARC, material: 'thread', channel: 2, paths: [0, 1, 2, 3].map((i) => [[-1.0, 0.2 + i * 0.25, 0.1], [0, 0.4 + i * 0.12, 0.3], [1.0, 0.2 + i * 0.25, 0.1]]), thick: 0.012, g: 80 },
    ...slate('mt-slate', [0, -0.9, 0.5], [
      { text: `ρ ← match + ε = ${f3(V.TRACKED.match)} + 0.001`, from: 1 },
      { text: `${f3(V.TRACKED.rhoAfter)} × ${nE} − ${nEF} = ${sg(V.TRACK_NET, 3)} > 0: reset`, from: 1 },
      { text: 'new category = E, linked to "ee"; ρ → 0.5', from: 2 },
    ], { h: 0.16 }),
  ];
}, (l, end) => [
  lab('a', `ARTa (letters) · ρ = ${f3(rhoMT(l))}`, [-2.1, -0.05, 0.4], { tone: 'gold', size: 'sm', alpha: end(1.0) }),
  lab('b', 'ARTb (names)', [2.1, -0.05, 0.4], { tone: 'light', size: 'sm', alpha: end(1.2) }),
  lab('m', 'map field', [0, 1.25, 0.4], { tone: 'thread', size: 'xs', alpha: end(1.6) }),
  lab('kid', 'low baseline ρ: children\'s overgeneralisation', [0, 2.75, 0], { tone: 'dim', size: 'xs', alpha: win(l, 17.6, 18.2, 21.2, 21.6) }),
  lab('brk', 'no hand: the map field raises the orienting gain', [0, 2.75, 0], { tone: 'dim', size: 'xs', alpha: end(22.0) }),
]);

// =============================================== GCM: bells, threads and one rope =========================================
const BA = [-1.2, 1.5, 0]; const BB = [1.2, 1.5, 0]; const PUL = [0, 2.5, -0.1];
const cAt = (l) => (l < 9.0 ? 1 : l < 13.0 ? mix(2, 1, (l - 10.4) / 1.6) : mix(0.3, 0, (l - 14.4) / 1.4));
const crystal = (id, c, n, from) => ({ id, kind: 'cloud', material: 'salt', body: false, g: n, k: 1.3, ...(from !== undefined ? { from } : {}), points: (j) => [c[0] + (hash(j, 1) - 0.5) * 0.18, c[1] + hash(j, 2) * 0.18, c[2] + (hash(j, 3) - 0.5) * 0.18] });
const EXA = FF.A.map((_, k) => [-3.4 + k * 0.42, FY + 0.05, 0.6]); const EXB = FF.B.map((_, k) => [1.9 + k * 0.42, FY + 0.05, 0.6]);
function bellsAt(id, pA) {
  const drop = (pA - 0.5) * 1.2;
  return [
    // a gallows frame carries the pulley: two posts on the floor, a beam, a hanger
    ...[-1.9, 1.9].map((x, i) => ({ id: `${id}-fr-post${'LR'[i]}`, kind: 'bar', material: 'wood', channel: 1, a: [x, FLOOR_TOP, PUL[2]], b: [x, PUL[1] + 0.5, PUL[2]], thick: 0.07, g: 24 })),
    { id: `${id}-fr-beam`, kind: 'bar', material: 'wood', channel: 1, a: [-1.95, PUL[1] + 0.5, PUL[2]], b: [1.95, PUL[1] + 0.5, PUL[2]], thick: 0.08, g: 30 },
    { id: `${id}-pulhang`, kind: 'bar', material: 'iron', channel: 1, a: [PUL[0], PUL[1] + 0.47, PUL[2] - 0.13], b: [PUL[0], PUL[1], PUL[2] - 0.13], thick: 0.03, g: 10 },
    { id: `${id}-pulaxle`, kind: 'bar', material: 'iron', channel: 1, a: [PUL[0], PUL[1], PUL[2] - 0.13], b: [PUL[0], PUL[1], PUL[2] + 0.08], thick: 0.035, g: 8 },
    { id: `${id}-pul`, kind: 'gear', material: 'iron', channel: 1, pos: PUL, radius: 0.32, teeth: 12, angle: drop * 3, thick: 0.12, g: 60 },
    { id: `${id}-rope`, kind: 'tubes', smooth: SMOOTH_ROPE, material: 'thread', channel: 2, paths: [[[BA[0], BA[1] - drop + 0.3, 0], [-0.3, PUL[1], 0], [0.3, PUL[1], 0], [BB[0], BB[1] + drop + 0.3, 0]]], thick: 0.025, g: 90 },
    ...castBell(`${id}-A`, { top: [BA[0], BA[1] - drop + 0.3, 0], height: 0.5, frame: false }).pieces, ...castBell(`${id}-B`, { top: [BB[0], BB[1] + drop + 0.3, 0], height: 0.5, frame: false }).pieces,
  ];
}
const g1Set = set('g1', (l) => { const c = cAt(l); const pA = V.A.gcm(V.TEST_ITEM, FF.A, FF.B, c); return [
  floor('g1-floor', { size: [12, 0.06, 5] }), ...bellsAt('g1', pA),
  ...EXA.map((p, k) => crystal(`g1-a${k}`, p, 60)), ...EXB.map((p, k) => crystal(`g1-b${k}`, p, 60)), crystal('g1-test', [0, FY + 0.05, 1.0], 80),
  { id: 'g1-th', kind: 'tubes', material: 'thread', channel: 2, paths: [...EXA.map((p) => [[p[0], p[1] + 0.2, p[2]], [BA[0], BA[1] - (pA - 0.5) * 1.2 - 0.28, 0]]), ...EXB.map((p) => [[p[0], p[1] + 0.2, p[2]], [BB[0], BB[1] + (pA - 0.5) * 1.2 - 0.28, 0]])], thick: 0.008, g: 60 },
  ...slate('g1-slate', [2.9, 2.55, -0.6], [{ text: 'P(A) = Σ(A) S / (Σ(A) S + Σ(B) S)' }, { text: 'S = e⁻ᶜᵈ', from: 0 }], { h: 0.16 }),
]; }, (l, end) => { const c = cAt(l); const pA = V.A.gcm(V.TEST_ITEM, FF.A, FF.B, c); return [
  lab('p', `c = ${f2(c)}: P(A) = ${f3(pA)}`, [0, 0.35, 0.6], { tone: 'gold', size: 'sm', alpha: end(1.0) }),
  lab('A', 'A: 1110 1010 1011 1101 0111', [-2.6, FY - 0.25, 0.7], { tone: 'light', size: 'xs', alpha: end(1.4) }),
  lab('B', 'B: 1100 0110 0001 0000', [2.5, FY - 0.25, 0.7], { tone: 'light', size: 'xs', alpha: end(1.6) }),
  lab('t', 'test 1110', [0, FY - 0.25, 1.1], { tone: 'gold', size: 'xs', alpha: end(1.8) }),
  lab('brk', 'in ART threads merge into one learned prototype', [0, 3.1, 0], { tone: 'dim', size: 'xs', alpha: end(17.6) }),
]; });

const aAt = (l) => (l < 13.0 ? 1 : l < 15.4 ? mix(1, 0.1, (l - 13.4) / 1.4) : mix(0.1, 0.001, (l - 15.6) / 1.2));
const g2Set = set('g2', (l) => { const a = aAt(l); const r = V.A.shuntingShare(2, 1, a); return [
  floor('g2-floor', { size: [12, 0.06, 5] }), ...bellsAt('g2', r.share),
  gauge('g2-xa', [2.6, FY, 0.4], r.xA, { scale: 2.4, from: 1 }), gauge('g2-xb', [3.1, FY, 0.4], r.xB, { scale: 2.4, from: 1 }),
  gauge('g2-sh', [3.6, FY, 0.4], r.share, { scale: 2.4, mat: 'gold', from: 1 }),
  ...slate('g2-slate', [-2.6, 2.4, -0.5], [{ text: 'bottom-up: items → A;  top-down: A → items' }, { text: 'x(A) = T(A) / (a + T(A) + T(B))', from: 1 }, { text: 'x(A) / (x(A) + x(B)) = T(A) / (T(A) + T(B))', from: 1 }], { h: 0.16 }),
]; }, (l, end) => { const a = aAt(l); const r = V.A.shuntingShare(2, 1, a); return [
  lab('v', `a = ${f3(a)}: x(A) ${f3(r.xA)} · x(B) ${f3(r.xB)} · share ${f3(r.share)}`, [3.1, FY + 1.95, 0.4], { tone: 'gold', size: 'xs', alpha: end(9.2) }),
  lab('brk', 'a rope keeps its length; shunting bounds a total', [0, 3.15, 0], { tone: 'dim', size: 'xs', alpha: end(21.4) }),
]; });

// =============================================== the 5-4 structure ========================================================
const CARD = (k, i) => [-3.4 + (i % 5) * 0.95, (k === 'A' ? 1.0 : 0.05), 0];
const g3Set = set('g3', (l) => [
  floor('g3-floor', { size: [12, 0.06, 5] }),
  ...shelf('g3-sh', { x: [-3.95, 0.95], ys: [1.0 - 0.29, 0.05 - 0.29], z: 0, top: 1.45 }),
  ...['A1', 'A2', 'A3', 'A4', 'A5', 'B1', 'B2', 'B3', 'B4'].flatMap((k, n) => { const p = CARD(k[0], n % 5); return [
    { id: `g3-c${n}`, kind: 'slab', material: 'chalk', channel: 1, pos: p, size: [0.82, 0.58, 0.05], g: 30 },
    txt(`g3-t${n}`, FF.items[k].join(''), [p[0], p[1] - 0.06, 0.08], { h: 0.2, ink: 'stone' }),
  ]; }),
  ...slate('g3-book-slate', [2.0, 2.15, -0.3], [{ text: 'book: within 2.4 · between 1.6 · ratio 1.5', from: 1 }], { h: 0.16 }),
  strike('g3-book-slate-x', [2.0, 2.15, -0.3 + 0.06 + 0.12], 'book: within 2.4 · between 1.6 · ratio 1.5', 0.16, { from: 2 }),
  ...slate('g3-calc-slate', [1.4, -1.0, 0.3], [
    { text: `self-pairs: (${RS.counts.withinA[0]} + ${RS.counts.withinB[0]})/(${RS.counts.withinA[1]} + ${RS.counts.withinB[1]}) = ${f2(RS.within)}; between ${RS.counts.between[0]}/${RS.counts.between[1]} = ${f2(RS.between)}`, from: 2 },
    { text: `ratio ${f2(RS.within)} / ${f2(RS.between)} = ${f2(RS.ratio)}`, from: 2 },
    { text: `distinct pairs: ${f2(RP.within)} / ${f2(RP.between)} = ${f2(RP.ratio)}`, from: 2 },
  ], { h: 0.15 }),
], (l, end) => [
  lab('a', 'category A', [-4.2, 1.5, 0.2], { tone: 'gold', size: 'xs', alpha: end(1.0) }),
  lab('b', 'category B', [-4.2, 0.55, 0.2], { tone: 'gold', size: 'xs', alpha: end(1.2) }),
  lab('p', 'prototypes 1111 and 0000: imposed, not learned', [-1.5, -0.75, 0.4], { tone: 'dim', size: 'xs', alpha: win(l, 4.8, 5.4, 8.4, 8.8) }),
  lab('h', 'either way far below 3: a hard task', [-2.6, -0.75, 0.4], { tone: 'light', size: 'xs', alpha: end(21.6) }),
]);

const g4Set = set('g4', (l) => [
  floor('g4-floor', { size: [12, 0.06, 5] }),
  ...V.OLD.map((o, i) => gauge(`g4-o${i}`, [-3.4 + i * 0.5, FY, 0.2], o.p, { scale: 2.2, mat: o.k[0] === 'A' ? 'brass' : 'iron' })),
  { id: 'g4-one', kind: 'bar', material: 'chalk', channel: 1, a: [-3.7, FY + 2.2, 0.2], b: [0.9, FY + 2.2, 0.2], thick: 0.01, g: 20 },
  // the line p = 1 is a cord stretched between two rods
  ...[-3.7, 0.9].map((x, i) => ({ id: `g4-rod${i}`, kind: 'bar', material: 'iron', channel: 1, a: [x, FLOOR_TOP, 0.2], b: [x, FY + 2.25, 0.2], thick: 0.025, g: 14 })),
  { id: 'g4-big', kind: 'slab', material: 'glass', channel: 3, pos: [2.6, 0.2, 0], size: [1.9, 1.6, 0.06], g: 60, from: 1 },
  ...easel('g4-big-ez', { x: [1.65, 3.55], y: [-0.6, 1.0], z: 0, d: 0.06, from: 1 }),
  { id: 'g4-small', kind: 'slab', material: 'glass', channel: 3, pos: [4.0, 1.35, 0.1], size: [0.45, 0.45, 0.06], g: 30, from: 1 },
  ...plinth('g4-small-pl', 4.0, 0.1, 1.35 - 0.225, { radius: 0.1, from: 1 }),
], (l, end) => [
  ...V.OLD.map((o, i) => lab(`k${i}`, o.k, [-3.4 + i * 0.5, FY - 0.2, 0.5], { tone: 'light', size: 'xs', alpha: end(1.0 + 0.1 * i) })),
  lab('one', 'perfect recall: 1', [-1.4, FY + 2.45, 0.3], { tone: 'dim', size: 'xs', alpha: end(9.0) }),
  lab('box', 'IF in this box THEN A · small box: an exception', [2.6, 1.95, 0.3], { tone: 'gold', size: 'xs', alpha: end(17.6) }),
]);

const SETS = Object.freeze({ 'symbol-grounding': sgSet, 'exemplars-prototypes': exSet, 'match-tracking': mtSet, 'algebraic-exemplar-1': g1Set, 'algebraic-exemplar-2': g2Set, 'algebraic-exemplar-3': g3Set, 'algebraic-exemplar-4': g4Set });
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });

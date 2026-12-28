/**
 * Film rf21 of the CMRB foundations (book cmrbf), "Learning rules and why they converge": the screenplay (pure data), its index,
 * credit and cast. Plan: docs/rebuild/cmrbf-study/01-PALACE-PLAN.md section 4 (rf21) and coverage/s5.json; the narration is in our
 * own words from the station's synthesis. Every number in a caption is computed (./rf21-values.js) from the meadow, tablet, lantern,
 * stones, bowl or balance its scene draws. Captions stand 3.4 s apart (rf18's grid).
 *
 *   meadow     Hebb: dz/dt = η x y; local; 0.1, 1.0, 10.0                                                  (ch21.A.1)
 *   runaway    feedback y = z x: 0.27, 14.84, 2202.65; a hard ceiling 0.50, 10.0, 1.00; a soft one 0.6321    (A.2)
 *   regrow     decay 0.9933 then 0.0495; gated decay; Oja's rule and the principal component (preview)        (A.3)
 *   seal       the instar as gated steepest descent; 0.3935 … 0.9502; half-time 0.6931; candle out keeps 0.3  (B.1)
 *   stamps     the stamp learned; alternation 0.4749, 0.5249; recency weights; cosines                         (B.2)
 *   prototype  winner-take-all: prototypes, the dead unit; ART's I AND w                                         (B.3)
 *   lantern    the outstar: (0.8647, 0.5188, 0.3459), shares 0.5, 0.3, 0.2; recall                            (C.1)
 *   flicker    the outstar theorem under a fluctuating intensity and gate; RK4 shares; wrong-time sampling     (C.2)
 *   fade       passive decay 0.8, 0.6550, 0.2943; gated decay keeps 0.8; interference                         (C.3)
 *   tally      rate 1/n: the mean 4.0000; rate 0.25: 3.4954, weights, memory 4.0; noisy runs; Robbins-Monro      (E.1)
 *   bowl       V = Σ(S − z)²/2, dV/dt = −fΣ(S − z)² ≤ 0; 0.2300, −0.4600, 0.0311; candle out; ∫f dt = ∞        (E.2)
 *   balance    the delta rule (1, 1); a teacher; back propagation; our toy forgets 100 → 2                     (E.2)
 *   candle     the hold: Teach a prototype
 *   coda       Figure and Ground; LTP, LTD, spike timing (the second dive); next station; the cmrb stations
 */
import { indexOf, part } from '../../../dive-kit.js';
import { fr } from './rf01-play.js';
import { keyed as kd } from './rf06-play.js';
import { frameWeights as fwBy, gateLabelsBy as glBy } from './rf20-play.js';
import * as V from './rf21-values.js';

const at = (t, pos, look, span = 11.5) => ({ at: t, pos, look, span });
/** The caption grid: four, five or six captions 3.4 s apart. */
export const T5 = Object.freeze([0.4, 3.8, 7.2, 10.6, 14.0]); export const T6 = Object.freeze([...T5, 17.4]); export const T4 = Object.freeze(T5.slice(0, 4));
/** What a phone frames at each caption: o (the objects), p (the board) or s (the slate), one letter per beat. */
const MEAD = fr([-3.88, -0.45, 0.2], 3.95); const TAB = fr([-3.88, -0.4, 0.2], 3.95); const LAMP = fr([-3.88, -0.45, 0.2], 3.95);
const STONES = fr([-3.88, -0.45, 0.25], 3.95); const BOWLF = fr([-4.1, -0.3, 0.2], 3.3); const BAL = fr([-3.88, -0.4, 0.2], 3.95);
const BOARD = fr([-0.6, -0.40, -0.1], 3.0);
export const OBJ = Object.freeze({
  meadow: { o: MEAD, p: BOARD }, runaway: { o: MEAD, p: BOARD }, regrow: { o: MEAD, p: BOARD }, seal: { o: TAB, p: BOARD }, stamps: { o: TAB, p: BOARD },
  prototype: { o: TAB, p: BOARD }, lantern: { o: LAMP, p: BOARD }, flicker: { o: LAMP, p: BOARD }, fade: { o: LAMP, p: BOARD }, tally: { o: STONES, p: BOARD },
  bowl: { o: BOWLF, p: BOARD }, balance: { o: BAL, p: BOARD }, candle: { o: TAB }, coda: { o: TAB },
});
export const PAT = Object.freeze({
  meadow: 'osoop', runaway: 'opoos', regrow: 'oposso', seal: 'ossppo', stamps: 'opospo', prototype: 'ooposs', lantern: 'ospop', flicker: 'ossps',
  fade: 'opoop', tally: 'opopps', bowl: 'ossopo', balance: 'opsop', candle: 'oooo', coda: 'ooooo',
});
export const keyed = (play) => kd(play, OBJ, PAT);
export const frameWeights = (sc) => fwBy(sc, OBJ[sc.id], PAT[sc.id]);
export const gateLabels = (sets, play) => glBy(sets, play, OBJ, PAT);

const first = { dur: 3.0, stagger: 0.6, lift: 0.8 };
const step = (t) => ({ at: t, dur: 1.0, stagger: 0.2 });
const shotsOf = (beats) => beats.map((b, i) => (i ? step(b.at) : { at: b.at, ...first }));
const level = (dur) => [at(0, [0.0, 2.6, 9.9], [0.1, -0.75, 0]), at(dur, [0.3, 2.7, 9.6], [0.2, -0.75, 0])];
const timed = (o) => { const n = o.beats.length; const T = n === 6 ? T6 : n === 5 ? T5 : T4; return { ...o, beats: o.beats.map((b, i) => ({ ...b, at: T[i] ?? b.at })), dur: o.dur ?? (n === 6 ? 21 : n === 5 ? 17.6 : 14.8) }; };
const sc = (o0) => { const o = timed(o0); return { ...o, shots: shotsOf(o.beats), camera: o.camera ?? level(o.dur) }; };
const B = (say, concept) => (concept ? { at: 0, say, concept } : { at: 0, say });
const R = V.RUN; const S = V.SEAL; const ST = V.STAMPS; const P = V.PROTO; const LN = V.LANTERN; const FK = V.FLICKER; const FD = V.FADE; const TL = V.TALLY; const BW = V.BOWL; const D = V.DELTA; const FG = V.FORGET;

export const PLAY = Object.freeze(keyed({
  id: 'rf21',
  title: 'Learning rules and why they converge',
  scenes: [
    sc({ id: 'meadow', title: 'A path across a meadow', model: 'our example: η = 0.1, x = y = 1', beats: [
      B('Hebb: a cell that helps to fire another strengthens their link.', 'Hebb\'s postulate'),
      B('As an equation: dz/dt = η x y, growth by the product.'),
      B('It is local: before, after and the weight meet at the synapse.'),
      B(`With unit activities z reaches ${V.HEBB.z.join(', ')} at times 1, 10, 100.`),
      B('Firing rates are never negative, so z can only rise.'),
    ] }),
    sc({ id: 'runaway', title: 'A path that draws its walkers', model: 'our example: z₀ = 0.1, ηx² = 0.1', beats: [
      B('Let the weight drive the output, y = z x: dz/dt = ηx²z.', 'unbounded growth'),
      B(`Exponential: z = ${R.fb.join(', ')} at t = 10, 50, 100.`),
      B(`A hard floor at depth 1: depth ${R.z5} at time 5, floor at ${R.reach}.`),
      B(`Then ${R.z20} for ever: every used path equally deep, proportions lost.`),
      B(`Soft bound: dz/dt = η(1 − z) slows it, ${R.soft10} at time 10.`),
    ] }),
    sc({ id: 'regrow', title: 'Grass that grows back', model: 'our example: xy = 1, then 0', beats: [
      B('Let grass regrow: dz/dt = −z + xy, a decay term.', 'decay'),
      B(`It settles at xy: ${V.REGROW.on5} by t = 5, a running correlation.`),
      B(`Walkers stop and it fades: ${V.REGROW.off3} three units later.`),
      B('Gate the decay: dz/dt = y(x − z) moves only while the cell fires.', 'gating'),
      B('Or fix the weights\' length: Hebb plus normalisation is Oja\'s rule.', 'Oja\'s rule'),
      B('It turns the weights toward the inputs\' longest axis.', 'principal component'),
    ] }),
    sc({ id: 'seal', title: 'Wax under a candle', model: 'our example: M = f = 1, target h = 1', beats: [
      B('Instar: dz/dt = f(S − z); the gate f is the receiving cell.', 'instar'),
      B('E = Σ(S − z)²/2 has slope −(S − z): the rule runs downhill.', 'gated steepest descent'),
      B('For a constant gate: z(t) = h + (z₀ − h) e^(−Mft).'),
      B(`z = ${S.z.slice(1).join(', ')} at t = 0.5, 1, 2, 3.`),
      B(`Half the way in ln 2/(Mf) = ${S.half} time units.`),
      B(`Candle out, f = 0: from 0.3 it is still ${S.kept} after 10.`),
    ] }),
    sc({ id: 'stamps', title: 'Two stamps in turn', model: 'our example: the stamp (0.6, 0.3, 0.1), f = 1', beats: [
      B(`Stamp (0.6, 0.3, 0.1) from zero: ${ST.t1} at t = 1.`),
      B(`By t = 3: ${ST.t3}, each 1 − e^(−t) of its target.`),
      B(`Stamps (1, 0, 0), (0, 1, 0) alternate: 40 cycles give ${ST.a40}.`),
      B(`Not (0.5, 0.5, 0): in the limit ${ST.exact[0]} and ${ST.exact[1]}; the last counts more.`),
      B(`Time average: inputs 0, 1, 2, 3 units old count ${ST.rec.join(', ')}.`, 'time average'),
      B(`Cosine with the weights: learned ${ST.scores[0]}, (1, 0, 0) ${ST.scores[1]}, flat ${ST.scores[2]}, reversed ${ST.scores[3]}.`),
    ] }),
    sc({ id: 'prototype', title: 'One candle for the winner', model: 'our example: two clusters of three; rate 0.05', beats: [
      B('Category cells compete; only the winner\'s candle is lit.', 'competitive learning'),
      B('So only its weights, its prototype, move toward the input.', 'prototype'),
      B(`Two clusters, 200 passes: prototypes ${P.W[0]} and ${P.W[1]}.`),
      B(`One started at (5, 5) never wins and never moves: a dead unit.`, 'dead unit'),
      B(`ART learns fast toward the match: ${V.AND.I} AND ${V.AND.w} = ${V.AND.out}.`),
      B('A feature the prototype does not expect never enters what it learns.'),
    ] }),
    sc({ id: 'lantern', title: 'A lantern and three moulds', model: 'our example: targets (1.0, 0.6, 0.4), M = 0.5', beats: [
      B('Outstar: one source cell gates the weights fanning out from it.', 'outstar'),
      B('dzⱼᵢ/dt = M f(xⱼ)(xᵢ − zⱼᵢ): each weight tracks its own target.'),
      B(`Targets (1.0, 0.6, 0.4), lantern lit for t = 4: ${LN.z}.`),
      B(`Shares of the total: ${LN.ratios.join(', ')}, the targets' own shares.`),
      B('Lit alone later, the lantern sends z back: the pattern is recalled.'),
    ] }),
    sc({ id: 'flicker', title: 'Candles that flicker together', model: 'our example: c = 1 + 0.8 sin 1.7t, f = 0.6 + 0.5 cos 0.9t, M = 1', beats: [
      B('Now all targets flicker together, c(t)θᵢ, and the gate wavers too.'),
      B('With zᵢ = θᵢ u: du/dt = Mf(c − u), one law for all.'),
      B('From zero, uniqueness keeps zᵢ = θᵢ u: shares stay θ exactly.'),
      B(`RK4 to t = 7: ${FK.z}, shares ${FK.ratios.join(', ')}.`),
      B(`Lit at the wrong time, two units on A then B: ${FK.wrong}.`),
    ] }),
    sc({ id: 'fade', title: 'Moulds in the dark', model: 'our example: M = 0.2, from 0.8', beats: [
      B('Passive decay, dz/dt = −Mz + f h: lantern dark, z fades.'),
      B(`From 0.8 at M = 0.2: ${FD.z[1]} by time 1, ${FD.z[2]} by 5.`),
      B(`Gated decay, dz/dt = M f(h − z): lantern dark, z stays ${FD.kept}.`),
      B('Uniform shrinking keeps shares; a new pattern from the same source overwrites them.'),
      B('Memories outlast long silence: gated decay fits that, passive decay does not.'),
    ] }),
    sc({ id: 'tally', title: 'Stones and a sliding rod', model: 'our example: samples 3, 5, 4, 6, 2, 4, 5, 3', beats: [
      B('Rate 1/n: z += (x − z)/n is the running mean, by induction.', 'learning rate'),
      B(`Eight samples give ${TL.mean}, their mean exactly.`),
      B(`Constant rate 0.25: ${TL.exp}; the newest weighs ${TL.newest}, the oldest ${TL.oldest}.`),
      B(`The start keeps ${TL.start}; memory spans about 1/rate = ${TL.memory} samples.`, 'memory window'),
      B(`Noisy samples, 400 runs: rate 1/n errs ${TL.rms[0]}, 0.25 errs ${TL.rms[1]}, 1/n² ${TL.rms[2]}.`),
      B('Robbins-Monro: steps with Σa = ∞ and Σa² < ∞ reach the true mean.'),
    ] }),
    sc({ id: 'bowl', title: 'A marble in a sand bowl', model: 'our example: S = (0.6, 0.3, 0.1), z from 0, f = 1', beats: [
      B('V = Σ(S − z)²/2: the marble\'s height above the lowest stone.', 'Lyapunov function'),
      B('Chain rule along the instar: dV/dt = Σ(S − z)(−dz/dt).'),
      B('So dV/dt = −f Σ(S − z)² ≤ 0, for a fixed target S.'),
      B(`Here V = ${BW.V0} and dV/dt = ${BW.dV}; V(1) = ${BW.V1exact}, RK4 too.`),
      B('Candle out: dV/dt = 0 and the marble rests; that is memory.'),
      B('z reaches S if the gate\'s total open time grows without limit.'),
    ] }),
    sc({ id: 'balance', title: 'A balance and a teacher', model: 'our example: (1, 0) → 1, (0, 1) → 1, (1, 1) → 2; rate 0.1', beats: [
      B('Delta rule: Δwᵢ = η(t − y)xᵢ, with the target t from outside.', 'delta rule'),
      B(`Three examples: after 3 passes ${D.e3}, after 200 ${D.e200}.`),
      B('Also downhill, on Σ(t − y)²/2, but it needs a teacher.'),
      B('Back propagation sends such errors back through hidden layers.', 'back propagation'),
      B(`Our toy network: task A ${FG.bpA} percent right, after task B only ${FG.bpA2}.`, 'catastrophic forgetting'),
    ] }),
    sc({ id: 'candle', title: 'Teach a prototype', model: 'our hold: stamps in turn, six presses each', hold: { at: 13.6, id: 'candle' }, beats: [
      B('Your turn: one dial says when tablet one\'s candle burns.'),
      B('A second sets the rate; tablet two already holds stamp two.'),
      B('Teach stamp one to within 0.05 while tablet two moves under 0.01.'),
      B('When candle one is out, candle two burns: one winner a press.'),
    ] }),
    sc({ id: 'coda', title: 'Figure and Ground', beats: [
      B('Figure: one rule, a target and a gate. Ground: and real synapses?'),
      B('Strong, fast pairing leaves a lasting gain.', 'long-term potentiation'),
      B('Slow, weak pairing leaves a lasting loss.', 'long-term depression'),
      B('Spike order within tens of milliseconds can pick the sign.', 'spike-timing-dependent plasticity'),
      B('Next: rf22, the eye. Prepares c02, c09, c10, c16, c18 and c21.'),
    ] }),
  ],
}));

export const INDEX = indexOf(PLAY);

export const CREDIT = Object.freeze({
  text: 'Standard mathematics in our own words: Hebb\'s rule and its runaway, ceilings and decay, the instar as gated steepest descent and its closed form, recency weighting, winner-take-all prototypes, ART\'s fast learning toward I AND w, the outstar and its learning theorem under a fluctuating intensity and gate, passive and gated decay, learning rates and memory, the Lyapunov argument with LaSalle\'s principle, and the delta rule, worked from our own synthesis; W. Gerstner, W. M. Kistler, R. Naud and L. Paninski, Neuronal Dynamics (open online), 19.2 Models of Hebbian learning, for the rate-based Hebb term, decay toward zero, hard and soft bounds (a soft bound slows growth near the top) and Oja\'s rule normalising the weights; M. Hagan, H. Demuth and M. Beale, Neural Network Design, chapter 16 slides (open lecture notes), for the instar moving only the active category\'s weights toward the matched pattern and that pattern being the input AND the expectation; Wikipedia (CC BY-SA 4.0), Hebbian theory, Stochastic approximation (the Robbins-Monro conditions, and a rate kept away from zero to track change) and Delta rule; how the shown things are built: Wikipedia (CC BY-SA 4.0), Desire path (some fifteen passages wear a trail, and a trail draws further use) and Wax tablet (a wooden frame holding a layer of dark beeswax)',
  href: 'https://neuronaldynamics.epfl.ch/online/Ch19.S2.html',
  note: 'No text or figure of Conscious Mind, Resonant Brain is reproduced. Every number on screen is computed by the foundations cores learning.js and rf21-film.js and the cmrb core learn.js, from the meadow, tablet, lantern, stones, bowl or balance the scene draws. Ours: every parameter, the stamps, the clusters, the samples, the fluctuating intensity and gate, the noisy runs (a seeded generator) and the small network that forgets. The meadow, wax, lantern, bowl and balance are pictures; their breaks are said on screen.',
});

export const CAST = Object.freeze([
  part('Hebb\'s instability', 'footpath', 'leaf', 'meadow',
    'a footpath across the turf sinks as deep as the weight z: 0.1, 1.0, 10.0 by plain Hebb; when the path itself draws walkers it deepens as z₀ e^(0.1t), to 2202.65 at t = 100; a stone floor stops it at 1', 'a turf bed over earth, cut by one or two trenches, footprints on their floors',
    'rf21.meadow', 'A real meadow regrows everywhere at once, all the time, like passive decay; the gated rules let a weight shrink only while its cell is active, which grass cannot show.'),
  part('the instar', 'wax tablet', 'wax', 'seal',
    'three columns of dark beeswax creep toward the brass stamp\'s teeth only while the candle burns, by 1 − e^(−t) of the gap: 0.3935, 0.6321, 0.8647; with the candle out they keep 0.3', 'a boxwood frame on trestles, beeswax columns, a stamp in a press frame and a candle',
    'rf21.seal', 'Wax flows plastically and locally; the exponential creep is the model\'s law drawn on the wax, not wax\'s own physics.'),
  part('the outstar', 'lantern', 'light', 'lantern',
    'while the lantern burns each mould fills toward its candle\'s height: (0.8647, 0.5188, 0.3459), in the shares 0.5, 0.3, 0.2; when all candles flicker together the shares hold exactly', 'an oil lantern, three pillar candles on a bench and three brass moulds',
    'rf21.lantern', 'Light does not copy heights; and if the lantern is lit while the candles stand differently the moulds learn the wrong row, as the wrong-time sampling shows.'),
  part('convergence', 'marble', 'sand', 'bowl',
    'the marble\'s distance from the lowest stone is the error |S − z|, its height V = Σ(S − z)²/2: 0.2300 at the start, 0.0311 at t = 1; it rolls only while the candle burns', 'a turned bowl with a skin of sand, a glass marble, a stone at the bottom and a candle',
    'rf21.bowl', 'A real marble has momentum and would overshoot the bottom; gradient learning has none and approaches without overshooting.'),
]);

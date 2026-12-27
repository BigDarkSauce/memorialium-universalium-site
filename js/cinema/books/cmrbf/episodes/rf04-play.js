/**
 * Film rf04 of the CMRB foundations (book cmrbf), "First-order differential equations: approach and decay": the screenplay
 * (pure data), its index, credit and cast. Plan: docs/rebuild/cmrbf-study/01-PALACE-PLAN.md section 4 (rf04) and
 * coverage/s1.json; the narration is in our own words from phase3/ch04.md. Every number in a caption is computed
 * (./rf04-values.js).
 *
 *   cistern   the law dx/dt = −A x + I; equilibrium I/A = 2; the solution checked by substitution; 1.2642     (ch04.A.1)
 *   halftime  τ = 0.5, t½ = 0.3466, 3τ: 0.9502; equal factors 0.606531; A < 0 grows to 1.4841              (ch04.A.2)
 *   unique    Picard–Lindelöf; no crossing; never arriving; √|x| has two solutions; Torricelli's hole      (ch04.A.3)
 *   record    separation of variables, step by step, on a stylus and wax strip                             (ch04.B.1)
 *   factor    the integrating factor e^(At); the leaky sum                                                 (ch04.B.2)
 *   switch    on and off: 0.6321, 0.2325; pulses build to 0.2419; A read off the fall                       (ch04.B.3)
 *   theatre   superposition; the shunting law: 0.5000, 0.9091, 0.9901 at measured rates 2, 11, 101          (ch04.C.1, C.2)
 *   crowds    two crowds fill 0.6667, not 1.0000: the sum fails, and why that matters                       (ch04.C.3)
 *   wheel     the transmitter gate: y* = A B/(A + S), T* = A B S/(A + S)                                     (ch04.D.1)
 *   step      S 1 → 3 → 1: 0.5000, 1.5000, 0.7500, 0.2500, 0.5000 at rates 4 and 2                          (ch04.D.2)
 *   dial      the hold: Set the gate (habituated output 0.8 at S₁ = 4)                                       (ch04.D.2)
 *   balance   tap and leak in balance; time scales, quasi-steady states, gated learning; the two dives     (bridge)
 *   coda      Figure and Ground; next station; the cmrb stations this prepares
 */
import { indexOf, part } from '../../../dive-kit.js';
import { fr, keyed as kd } from './rf01-play.js';
import * as V from './rf04-values.js';

const at = (t, pos, look, span = 11.5) => ({ at: t, pos, look, span });
/** What a phone frames per scene: the object (o) or the slate (s), one letter per beat. */
const CI = fr([-3.85, -0.6, 0], 4.3); const RC = fr([-2.6, -0.4, 0], 6.0); const TT = fr([-3.5, -0.9, 0], 4.5);
export const OBJ = Object.freeze({
  cistern: CI, halftime: CI, unique: CI, record: RC, factor: RC, switch: RC, theatre: TT, crowds: fr([-2.67, -0.9, 0], 6.0),
  wheel: fr([-3.85, -0.6, 0], 5.3), step: fr([-3.85, -0.3, 0], 5.3), dial: fr([0.25, -0.35, 0], 3.6),
  balance: fr([-1.9, -0.5, 0], 7.1), coda: fr([-1.9, -0.5, 0], 7.1),
});
export const PAT = Object.freeze({
  cistern: 'sooso', halftime: 'oosss', unique: 'sooso', record: 'ossso', factor: 'ossso', switch: 'oooss',
  theatre: 'sosoo', crowds: 'ooso', wheel: 'sooss', step: 'ooooo', dial: 'oooo', balance: 'ooooo', coda: 'ooo',
});
export const keyed = (play) => kd(play, OBJ, PAT);
const first = { dur: 3.0, stagger: 0.6, lift: 0.8 };
const step = (t) => ({ at: t, dur: 1.0, stagger: 0.2 });
const shotsOf = (beats) => beats.map((b, i) => (i ? step(b.at) : { at: b.at, ...first }));
const level = (dur) => [at(0, [0.0, 0.9, 10.2], [0.1, -0.3, 0]), at(dur, [0.3, 1.0, 9.9], [0.2, -0.3, 0])];
const sc = (o) => ({ ...o, shots: shotsOf(o.beats), camera: o.camera ?? level(o.dur) });
const B = (t, say, concept) => (concept ? { at: t, say, concept } : { at: t, say });
const SH = V.SHUNT; const ST = V.STEP_SHOW;

export const PLAY = Object.freeze(keyed({
  id: 'rf04',
  title: 'First-order differential equations: approach and decay',
  scenes: [
    sc({ id: 'cistern', dur: 21, title: 'A tap and a leak', model: 'our example: A = 2, I = 4, from empty', beats: [
      B(0.4, 'A differential equation states a rate: dx/dt = −A x + I.', 'differential equation'),
      B(4.4, 'The tap pours I; the leak takes A x, faster when fuller.'),
      B(8.4, `Equilibrium: set the rate to zero, so x* = I/A = ${V.EQ_SHOW}.`, 'equilibrium'),
      B(12.6, 'Try x = I/A + (x₀ − I/A)e^(−At): both sides of the law agree.'),
      B(16.8, `A = 2, I = 4, from empty: x(0.5) = ${V.X_HALF}.`, 'exponential approach'),
    ] }),
    sc({ id: 'halftime', dur: 21, title: 'Same factor, equal times', model: 'our example: A = 2, I = 4, from empty', beats: [
      B(0.4, 'The gap to balance shrinks as e^(−At), whatever the start.'),
      B(4.4, `Time constant τ = 1/A = ${V.TAU}: in τ the gap falls to ${V.E1}.`, 'time constant'),
      B(8.4, `Half-time ln 2/A = ${V.HALF}; after 3τ, ${V.THREE_TAU} of the way.`, 'half-time'),
      B(12.6, `Equal times, equal factors: ${V.GAP_RATIO[0]} on every quarter unit.`),
      B(16.8, `A < 0 excites: 0.01 grows to ${V.GROW} by t = 5.`),
    ] }),
    sc({ id: 'unique', dur: 21, title: 'One solution, never arriving', beats: [
      B(0.4, 'Theorem, F continuous and Lipschitz in x: one solution per start.', 'uniqueness'),
      B(4.4, 'So the level cannot cross I/A: two solutions would meet there.'),
      B(8.4, 'It approaches forever and never arrives: e^(−At) is never zero.'),
      B(12.6, 'dx/dt = √|x| from 0 breaks the condition: 0 and t²/4 both solve it.'),
      B(16.8, 'A real hole drains as √depth and empties in finite time.'),
    ] }),
    sc({ id: 'record', dur: 21, title: 'A stylus on wax', model: 'our example: A = 1, I = 1', beats: [
      B(0.4, 'Separation of variables: divide by x − x*, which x never equals.', 'separation of variables'),
      B(4.4, 'The left side is the slope of ln|x − x*|, by the chain rule.'),
      B(8.4, 'Integrate from 0 to t: ln|x − x*| falls by A t.'),
      B(12.6, 'Exponentiate: x − x* = (x₀ − x*)e^(−At), now derived, not guessed.'),
      B(16.8, 'The wax records the answer; the algebra that finds it is not water.'),
    ] }),
    sc({ id: 'factor', dur: 21, title: 'The integrating factor', model: 'our example: A = 1, pours on [0, 1) and [1.5, 2)', beats: [
      B(0.4, 'A changing input I(t): the law is a sum, so it will not separate.'),
      B(4.4, 'Multiply by e^(At): the left side is (e^(At) x)′, by the product rule.', 'integrating factor'),
      B(8.4, 'Integrate: e^(At) x − x₀ = ∫₀ᵗ e^(As) I(s) ds.'),
      B(12.6, 'Multiply back: x(t) = x₀e^(−At) plus a leaky sum of the past.'),
      B(16.8, 'Each pour is weighted by e^(−A·age): old pours fade, recent ones count most.'),
    ] }),
    sc({ id: 'switch', dur: 21, title: 'On, then off', model: 'our example: A = 1, I = 1 on [0, 1)', beats: [
      B(0.4, 'A = 1, I = 1 switched on at 0 and off at 1.'),
      B(4.4, `On: x(1) = 1 − e^(−1) = ${V.SW_SHOW[0]}. Off: x(2) = ${V.SW_SHOW[1]}.`),
      B(8.4, 'Rise and fall share one time constant: the input sets only the target.'),
      B(12.6, `Pulses every 0.5: peaks ${V.PEAKS.slice(0, 3).join(', ')}, settling at ${V.PEAK_LIM}.`),
      B(16.8, `Read A off the fall: ln(x₁/x₂)/(t₂ − t₁) = ${V.RATE_READ}.`),
    ] }),
    sc({ id: 'theatre', dur: 21, title: 'A theatre of B seats', model: 'our model: A = B = 1, B drawn as 20 seats', beats: [
      B(0.4, 'Linear law: add two solutions and their inputs add. Superposition.', 'superposition'),
      B(4.4, 'Shunting law: dx/dt = −Ax + (B−x)I, with a ceiling B.', 'shunting law'),
      B(8.4, 'For constant I it is linear, leak A+I: x* = BI/(A+I).'),
      B(12.6, `A = B = 1: inputs 1, 10, 100 fill ${SH[0].x}, ${SH[1].x}, ${SH[2].x}.`),
      B(16.8, `Measured rates ${SH.map((s) => s.rate).join(', ')}: a stronger input arrives faster.`),
    ] }),
    sc({ id: 'crowds', dur: 17, title: 'Two crowds do not add', model: 'our model: A = B = 1, B drawn as 20 seats', beats: [
      B(0.4, `One crowd fills ${SH[0].x}; two apart would fill ${V.SUPER_SHOW.sum}.`),
      B(4.4, `Both doors at once: 2/3 = ${V.SUPER_SHOW.joint}. Superposition fails.`),
      B(8.4, 'Inputs compete for the same empty seats, so ratios survive any brightness.'),
      B(12.6, 'Seats are counted, activity is continuous: the entry rule is our model.'),
    ] }),
    sc({ id: 'wheel', dur: 21, title: 'A store that drives a wheel', beats: [
      B(0.4, 'The transmitter gate: dy/dt = A(B − y) − S y.', 'transmitter gate'),
      B(4.4, 'The store refills toward B at rate A; the signal S spends it.'),
      B(8.4, 'The output T = S y is the flow that turns the wheel.'),
      B(12.6, `Set the rate to zero: y* = AB/(A+S), ${V.STEADY_SHOW.y} at S = 1.`),
      B(16.8, 'T* = ABS/(A+S): a stronger signal empties the store, yet passes more.'),
    ] }),
    sc({ id: 'step', dur: 21, title: 'Step up, step down', beats: [
      B(0.4, `A = B = 1, S = 1: the store holds ${V.STEADY_SHOW.y}, output ${ST[0]}.`),
      B(4.4, `S jumps to 3 before the store moves: T = 3×0.5 = ${ST[1]}.`, 'overshoot and undershoot'),
      B(8.4, `The store sinks to 1/4: T = ${ST[2]}, approached at rate ${V.RATES[0]}.`),
      B(12.6, `S back to 1 on a tired store: ${ST[3]}, refilling at rate ${V.RATES[1]}.`),
      B(16.8, 'A real wheel coasts on; the model\'s output follows S y at once.'),
    ] }),
    sc({ id: 'dial', dur: 17, title: 'Set the gate', hold: { at: 14.6, id: 'gate' }, beats: [
      B(0.4, 'Your turn: one dial sets the stepped-up signal S₁, from S = 1.'),
      B(4.4, 'Find the S₁ whose habituated output reaches 0.8.'),
      B(8.4, 'Watch the overshoot grow and the undershoot sink as S₁ rises.'),
      B(12.6, 'Habituated output S₁/(1 + S₁) climbs toward 1 and never reaches it.'),
    ] }),
    sc({ id: 'balance', dur: 21, title: 'Tap and leak in balance', beats: [
      B(0.4, 'Every law here: a level relaxing toward the balance of in and out.'),
      B(4.4, 'Separated time scales: fast, middle and slow stores on one tap. Dive one.', 'separated time scales'),
      B(8.4, 'Quasi-steady state: a fast store simply sits at its balance.', 'quasi-steady state'),
      B(12.6, 'Gated steepest descent: a sieve that learns only while it is open.', 'gated steepest descent'),
      B(16.8, 'Dive two: where the one-pool transmitter law stops working.'),
    ] }),
    sc({ id: 'coda', dur: 13, title: 'Figure and Ground', beats: [
      B(0.4, 'Figure: the level never arrives. Is the balance ever reached?'),
      B(4.4, 'Ground: no moment reaches it; it is where every moment heads.'),
      B(8.6, 'Next: rf05, numerics. Prepares c02, c03, c04 and c20.'),
    ] }),
  ],
}));

export const INDEX = indexOf(PLAY);

export const CREDIT = Object.freeze({
  text: 'Standard mathematics in our own words: first-order linear laws, equilibrium and exponential approach, separation of variables and the integrating factor, existence and uniqueness, superposition, and the shunting and transmitter laws of CMRB worked from our own synthesis; OpenStax Calculus Volume 2, sections 4.3 and 4.5 (CC BY-NC-SA 4.0); on Wikipedia, Picard–Lindelöf theorem, Exponential decay, Torricelli\'s law and Water wheel (CC BY-SA 4.0)',
  href: 'https://openstax.org/books/calculus-volume-2/pages/4-5-first-order-linear-equations',
  note: 'No text or figure of Conscious Mind, Resonant Brain is reproduced. Every number on screen is computed by the foundations cores decay.js and rf04-film.js and the cmrb core gate.js; A = 2, I = 4, the switched and pulsed inputs and the twenty seats are our choices, labelled on screen. The water wheel is an undershot wheel fed from a store through a sluice and a flume (Wikipedia, Water wheel); the stylus on a moving wax strip records a level as a kymograph does.',
});

export const CAST = Object.freeze([
  part('the linear law', 'cistern', 'water', 'cistern',
    'the water is x; the tap is I; the leak takes A x; the brass ring marks the balance I/A = 2, where leak equals tap; at t = 0.5 the water stands at 1.2642', 'a cistern fed by a brass tap, leaking through a brass spout, with a gauge post',
    'rf04.cistern', 'A real hole drains as the square root of the depth (Torricelli) and empties in finite time; the model takes the leak proportional.'),
  part('solving and switching', 'stylus', 'wax', 'record',
    'the float lifts a stylus that scratches the level on a wax strip pulled past at constant speed: the scratch is x(t), its rise and fall the same curve', 'a brass float, rod and arm with an iron point on a pale wax strip on two posts',
    'rf04.record', 'The wax shows the solution; the integrating factor that finds it is algebra and has no part in the water.'),
  part('the shunting law', 'theatre seats', 'stone', 'theatre',
    'twenty seats are B; the figures seated are x; the crowd at the door is I; entry slows as seats fill, so x* = B I/(A + I): 10, 18.2 and 19.8 seats', 'stone tiers of five seats with wooden figures, a wooden door and a queue',
    'rf04.theatre', 'Seats are counted one by one while activity is continuous, and the entry rule is our choice of model, not a fact about crowds.'),
  part('the transmitter gate', 'water wheel', 'iron', 'wheel',
    'the store is the transmitter y, the sluice\'s opening the signal S, the flow down the flume the gated output S y that turns the iron wheel', 'a store with a slow tap, an iron sluice, a wooden flume and an iron undershot wheel',
    'rf04.wheel', 'A real wheel coasts for a moment after the flow drops; the model\'s output follows S y at once, with no inertia.'),
  part('the jump that passes straight through', 'drain', 'brass', 'step',
    'when S jumps, the sluice opens at once while the store\'s water cannot jump: the output leaps to 1.5000 and sinks to 0.7500 as the store empties', 'the brass outlet and the iron sluice at the foot of the store',
    'rf04.wheel', 'A real sluice takes time to lift; the model\'s signal steps instantly.'),
]);

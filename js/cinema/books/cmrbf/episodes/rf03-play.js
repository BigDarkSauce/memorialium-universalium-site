/**
 * Film rf03 of the CMRB foundations (book cmrbf), "Accumulation: the integral": the screenplay (pure data), its index, credit
 * and cast. Plan: docs/rebuild/cmrbf-study/01-PALACE-PLAN.md section 4 (rf03) and coverage/s1.json; the narration is in our
 * own words from phase3/ch03.md. Every number in a caption is computed (./rf03-values.js).
 *
 *   cups     a water clock fills four cups: left 0.21875, right 0.46875, midpoint 0.328125              (ch03.A.1, A.2)
 *   thin     sixteen cups; n = 100: 0.32835, 0.33835, 0.333325; errors fall ÷4 and ÷16                  (ch03.A.1)
 *   squeeze  R − L = (f(b) − f(a))Δx telescoped; L ≤ area ≤ R for increasing f; the definite integral    (ch03.A.1, A.2)
 *   laws     linearity, additivity (0.0390625 + 0.2890625), monotonicity; the maximum fails; no negative water (ch03.A.3)
 *   float    a float on a straight vessel: the thin strip, (F(x+h) − F(x))/h → f(x); part one             (ch03.B.1)
 *   anti     antiderivatives, the constant, part two; ∫₀¹ x² = 1/3; a jump makes a corner                 (ch03.B.1, B.2)
 *   tap      the tap closes as e^(−At): 0.6321, 0.9502 → 1/A; 1/t never closes; e^(−x²)                 (ch03.B.2, B.3)
 *   walk     a footpath: P(T) = P(0) + ∫ v; 2.0000; out and back 0.0000 against 1.0000                    (ch03.C.1)
 *   tanks    three tanks, one lever: D = D₀e^(−S), S(2) = 2.0000, 0.0812 and 0.0406: synchrony          (ch03.C.2)
 *   ledger   the cups and the float side by side; the three dives                                         (bridge)
 *   coda     Figure and Ground; next station; the cmrb stations this prepares
 */
import { indexOf, part } from '../../../dive-kit.js';
import { fr, keyed as kd } from './rf01-play.js';
import * as V from './rf03-values.js';

const at = (t, pos, look, span = 11.5) => ({ at: t, pos, look, span });
/** What a phone frames per scene: the object (o) or the slate (s), one letter per beat. */
export const OBJ = Object.freeze({
  cups: fr([-2.95, -0.75, 0], 6.3), thin: fr([-2.95, -0.75, 0], 6.3), squeeze: fr([-2.95, -0.75, 0], 6.3), laws: fr([-3.2, -0.75, 0], 6.4),
  float: fr([-3.5, -0.4, 0], 4.6), anti: fr([-3.5, -0.4, 0], 4.6), tap: fr([-3.5, -0.4, 0], 4.6), walk: fr([-2.9, -1.0, 0], 5.6),
  tanks: fr([-3.5, -0.8, 0], 4.6), ledger: fr([-1.95, -0.7, 0], 7.4), coda: fr([-1.95, -0.7, 0], 7.4),
});
export const PAT = Object.freeze({
  cups: 'oooo', thin: 'ossoo', squeeze: 'ossos', laws: 'sosss', float: 'oosoo', anti: 'ssoos', tap: 'oosso',
  walk: 'osoo', tanks: 'ossoo', ledger: 'ooooo', coda: 'ooo',
});
export const keyed = (play) => kd(play, OBJ, PAT);
const first = { dur: 3.0, stagger: 0.6, lift: 0.8 };
const step = (t) => ({ at: t, dur: 1.0, stagger: 0.2 });
const shotsOf = (beats) => beats.map((b, i) => (i ? step(b.at) : { at: b.at, ...first }));
const level = (dur) => [at(0, [0.0, 0.9, 10.2], [0.1, -0.3, 0]), at(dur, [0.3, 1.0, 9.9], [0.2, -0.3, 0])];
const sc = (o) => ({ ...o, shots: shotsOf(o.beats), camera: o.camera ?? level(o.dur) });
const B = (t, say, concept) => (concept ? { at: t, say, concept } : { at: t, say });
const S4 = V.SUM4_SHOW; const S100 = V.SUM100_SHOW;

export const PLAY = Object.freeze(keyed({
  id: 'rf03',
  title: 'Accumulation: the integral',
  scenes: [
    sc({ id: 'cups', dur: 17, title: 'A water clock fills cups', beats: [
      B(0.4, 'A Riemann sum: cut [a, b] into strips; add height times width.', 'Riemann sum'),
      B(4.4, `x² on [0, 1], four cups filled at left edges: ${S4.left}.`),
      B(8.4, `Filled at right edges: ${S4.right}. At the midpoints: ${S4.mid}.`),
      B(12.6, 'Each cup holds f(xᵢ) Δx; the tall measure takes their sum.'),
    ] }),
    sc({ id: 'thin', dur: 21, title: 'More, thinner cups', beats: [
      B(0.4, 'Thinner strips: sixteen cups, then a hundred on the slate.'),
      B(4.4, `n = 100: left ${S100.left}, right ${S100.right}.`),
      B(8.4, `Midpoints: ${S100.mid}, already within 0.00001 of 1/3.`),
      B(12.6, `Quadruple n: the left error falls ÷${V.RATIO_LEFT[2]}, the midpoint error ÷${V.RATIO_MID[2]}.`),
      B(16.8, 'At a midpoint the water over the curve and under it nearly cancel.'),
    ] }),
    sc({ id: 'squeeze', dur: 21, title: 'The squeeze', beats: [
      B(0.4, 'Each cup gets a ring at its right-edge height above its water.'),
      B(4.4, 'R − L: every middle term appears once with + and once with −.'),
      B(8.4, `R − L = (f(b) − f(a))Δx: ${V.GAP[0]} for four, ${V.GAP[1]} for a hundred.`),
      B(12.6, 'For an increasing f, L ≤ area ≤ R, and the gap closes.'),
      B(16.8, 'The definite integral: the one number all fine sums approach.', 'definite integral'),
    ] }),
    sc({ id: 'laws', dur: 21, title: 'Three laws from sums', beats: [
      B(0.4, 'Linearity: sums split term by term, so ∫(f + g) = ∫f + ∫g.'),
      B(4.4, `Additivity: [0, ½] gives ${V.HALVES_SHOW.a}, [½, 1] ${V.HALVES_SHOW.b}.`),
      B(8.4, `Poured together: ${V.HALVES_SHOW.sum}, the four cups' sum.`),
      B(12.6, 'Monotone: f ≤ g gives ∫f ≤ ∫g; a maximum is not additive.'),
      B(16.8, 'Water cannot be negative: area below the axis is subtracted.'),
    ] }),
    sc({ id: 'float', dur: 21, title: 'A float rides the total', beats: [
      B(0.4, 'Accumulation: F(x) = ∫ from a to x of f, the area so far.'),
      B(4.4, 'The tap pours f = x²; the float rides F, the water collected.'),
      B(8.4, `One thin strip: (F(0.5 + h) − F(0.5))/h = ${V.STRIP.join(', ')}.`),
      B(12.6, 'Theorem, f continuous: F′ = f. The float\'s speed is the flow.', 'fundamental theorem'),
      B(16.8, 'A flared vessel breaks it: the float would rise unevenly.'),
    ] }),
    sc({ id: 'anti', dur: 21, title: 'Area by subtraction', beats: [
      B(0.4, 'An antiderivative is any G with G′ = f: x³/3 for x².', 'antiderivative'),
      B(4.4, 'F and G share a slope, so F = G + C.'),
      B(8.4, 'F(a) = 0 fixes C, so ∫ₐᵇ f = G(b) − G(a).'),
      B(12.6, `∫₀¹ x² = 1/3 − 0 = ${V.ANTI}: the cups' limit, by one subtraction.`),
      B(16.8, `A jump in f leaves a corner in F: slopes ${V.JUMP_SHOW.left} and ${V.JUMP_SHOW.right}.`),
    ] }),
    sc({ id: 'tap', dur: 21, title: 'A tap that closes', beats: [
      B(0.4, 'The tap closes as e^(−At); the area to T is (1 − e^(−AT))/A.'),
      B(4.4, `A = 1: the float reads ${V.EXPI[0]} at T = 1, ${V.EXPI[1]} at 3.`),
      B(8.4, 'Improper integral: as T grows without end, the area tends to 1/A.', 'improper integral'),
      B(12.6, `The tail of 1/t never closes: ${V.LN_TAIL[0].ln} to 10, ${V.LN_TAIL[1].ln} to 100.`),
      B(16.8, 'e^(−x²) has no antiderivative in formulas; its area is still computed.'),
    ] }),
    sc({ id: 'walk', dur: 17, title: 'Where the walker ends', beats: [
      B(0.4, 'Position from velocity: P(T) = P(0) + ∫ from 0 to T of v.', 'position from velocity'),
      B(4.4, `v = t for two seconds: the ball covers 2²/2 = ${V.WALK}.`),
      B(8.4, `v = 1 − t: out and back; displacement ${V.BACK.disp}, path ${V.BACK.path}.`),
      B(12.6, 'P(0) is the constant C: speed alone cannot say where you are.'),
    ] }),
    sc({ id: 'tanks', dur: 21, title: 'One lever, three tanks', model: 'our reach: G = t; depths 0.6, 0.3, 0.45', beats: [
      B(0.4, 'A reach: the distance left drains as dD/dt = −G(t) D.'),
      B(4.4, 'Integrate: D(t) = D(0) e^(−S), with S = ∫ G = t²/2.'),
      B(8.4, `S(2) = ${V.S2}: depths 0.6 and 0.3 become ${V.AT_S2_SHOW[0]} and ${V.AT_S2_SHOW[1]}.`),
      B(12.6, 'Synchrony: one shared S, so every tank keeps the same fraction.', 'synchrony'),
      B(16.8, 'Joints are moved by muscles, not gravity: same fractions, not same force.'),
    ] }),
    sc({ id: 'ledger', dur: 21, title: 'The cups and the float', beats: [
      B(0.4, 'Cups add up slices; the float reads the running total.'),
      B(4.4, 'The average value is total over length: dive two, Leaky memory.', 'average value'),
      B(8.4, 'Leaky integration lets old input fade, in two cisterns.', 'leaky integration'),
      B(12.6, 'Convolution slides one set of weights along a signal: dive three.', 'convolution'),
      B(16.8, 'The kernel is that set of weights. Dive one: the bell of a reach.', 'kernel'),
    ] }),
    sc({ id: 'coda', dur: 13, title: 'Figure and Ground', beats: [
      B(0.4, 'Figure: a hundred cups still miss. Is the integral ever reached?'),
      B(4.4, 'Ground: no cup row is it; it is where every row is heading.'),
      B(8.6, 'Next: rf04, decay. Prepares c06, c12, c16 and c20.'),
    ] }),
  ],
}));

export const INDEX = indexOf(PLAY);

export const CREDIT = Object.freeze({
  text: 'Standard mathematics in our own words: Riemann sums, the definite integral, the fundamental theorem, antiderivatives and improper integrals; OpenStax Calculus Volume 1, sections 5.1 to 5.3 (CC BY-NC-SA 4.0); on Wikipedia, Fundamental theorem of calculus and Water clock (CC BY-SA 4.0); the reach of c16 (Bullock and Grossberg\'s VITE) worked from our own synthesis',
  href: 'https://openstax.org/books/calculus-volume-1/pages/5-1-approximating-areas',
  note: 'No text or figure of Conscious Mind, Resonant Brain is reproduced. Every number on screen is computed by the foundations cores integral.js and rf03-film.js and the cmrb core motor.js; the GO signal G = t and the tank depths are our choices, labelled on screen. The float clock (a float lifting an indicator rod in an inflow vessel) follows Wikipedia\'s Water clock.',
});

export const CAST = Object.freeze([
  part('area as a limit', 'water clock', 'water', 'cups',
    'each cup is a strip: width Δx, water to the height f at its sample point; the measure holds the Riemann sum, 0.21875, 0.46875 or 0.328125', 'a stone supply basin and brass pipe pouring into four glass cups, and a tall measure',
    'rf03.cups', 'A curve that dips below the axis would need negative water: area below the axis is subtracted, which no cup can show.'),
  part('one strip', 'cup', 'glass', 'thin',
    'one glass cup is one rectangle f(xᵢ) Δx; sixteen thinner cups are a finer partition', 'sixteen glass cups under a brass rail bent to y = x²',
    'rf03.cups', 'Real cups have a finite size, while the integral is what infinitely many infinitely thin cups would hold.'),
  part('the fundamental theorem', 'float', 'brass', 'float',
    'the float rides the accumulated water F; its speed is the tap\'s flow f, so F′ = f; the pointer reads 1/3, 0.6321, 0.9502', 'a brass float with an indicator rod and pointer on a straight glass vessel under a tap',
    'rf03.float', 'In a flared vessel the float rises unevenly: its height is the integral only while the sides are straight.'),
  part('synchrony in reaching', 'lever', 'iron', 'tanks',
    'one iron lever lifts all three gates, so every tank drains by the same factor e^(−S): 0.0812 and 0.0406 keep the ratio 2.0', 'three glass tanks whose iron gates hang from one link bar and one lever',
    'rf03.tanks', 'Joints are driven by muscles, not by gravity: the tanks show the arithmetic of equal fractions, not the force.'),
  part('position from velocity', 'milestone', 'stone', 'walk',
    'stone milestones mark positions 0, 1 and 2; the ball\'s place is P(0) plus the area under its speed', 'a footpath of trodden earth with three stone milestones and a brass ball',
    'rf03.walk', 'A ball has mass and friction, while the formula P(0) + ∫ v holds for any motion along a line.'),
]);

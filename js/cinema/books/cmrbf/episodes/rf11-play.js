/**
 * Film rf11 of the CMRB foundations (book cmrbf), "Oscillations, limit cycles and synchrony": the screenplay (pure data), its
 * index, credit and cast. Plan: docs/rebuild/cmrbf-study/01-PALACE-PLAN.md section 4 (rf11) and coverage/s3.json; the narration
 * is in our own words from the station's synthesis. Every number in a caption is computed (./rf11-values.js).
 *
 *   pendulums    x″ + 2ζωx′ + ω²x = 0 as a system; trace, determinant, λ; three pendulums in water and honey     (ch11.A.1)
 *   spiral       why a complex pair swings; −0.10 ± 0.995i, period 6.315, half-life 6.931; the critical node      (A.1)
 *   centre       energy kept at ζ = 0; the fragile centre; Euler 1.3681 against RK4; the wide swing                (A.2)
 *   forcing      R(Ω) derived; peak 5.025 at 0.9899; 10.01 and 1.747; passive, not adaptive, resonance             (A.3)
 *   metronome    no isolated linear orbit; the limit cycle; van der Pol's pump and brake; 2.00 2.01 2.02           (B.1)
 *   annulus      Poincaré-Bendixson; the trapping annulus of r′ = r(1 − r²); the plane matters                     (B.2)
 *   dulac        Dulac's criterion; Lyapunov functions; symmetric competition cannot oscillate                    (B.3)
 *   kettle       the Hopf bifurcation; r′ = μr − r³: 0.200 0.500 1.000; subcritical 0.336, 0.942, hysteresis       (C.1, C.3)
 *   brusselator  J derived; b_c = 2; 0.382 and 1.691; periods 6.32 and 7.16; one loop from two starts             (C.2, C.3)
 *   table        bridge: born, kept, coupled; the two dives
 *   birth        the hold: Birth of a rhythm
 *   coda         Figure and Ground; next station; the cmrb stations this prepares
 */
import { indexOf, part } from '../../../dive-kit.js';
import { fr } from './rf01-play.js';
import { keyed as kd, gateLabels as gl } from './rf06-play.js';
import * as V from './rf11-values.js';

const at = (t, pos, look, span = 11.5) => ({ at: t, pos, look, span });
/** What a phone frames at each caption: o (the object), p (the board) or s (the slate), one letter per beat. */
const TANKS = fr([-3.55, -1.0, 0.35], 4.6); const BOARDF = fr([-0.6, -0.5, -0.1], 3.3); const ONE = fr([-3.35, -0.95, 0.35], 3.2);
const PAIR = fr([-3.75, -1.0, 0.35], 3.6); const KET = fr([-3.35, -1.05, 0.35], 3.0); const TABLE = fr([-3.3, -1.2, 0.35], 5.2);
export const OBJ = Object.freeze({
  pendulums: { o: TANKS, p: BOARDF }, spiral: { o: ONE, p: BOARDF }, centre: { o: fr([-4.0, -1.0, 0.0], 3.8), p: BOARDF }, forcing: { o: ONE, p: BOARDF },
  metronome: { o: PAIR, p: BOARDF }, annulus: { o: ONE, p: BOARDF }, dulac: { o: ONE, p: BOARDF }, kettle: { o: KET, p: BOARDF },
  brusselator: { o: KET, p: BOARDF }, table: { o: TABLE }, birth: { o: fr([-2.1, -0.75, 0.15], 6.0) }, coda: { o: ONE },
});
export const PAT = Object.freeze({
  pendulums: 'ossso', spiral: 'pspso', centre: 'opsps', forcing: 'osspo', metronome: 'ooosp', annulus: 'pspps',
  dulac: 'spsso', kettle: 'opppso', brusselator: 'sspppo', table: 'oooooo', birth: 'oooo', coda: 'ooo',
});
export const keyed = (play) => kd(play, OBJ, PAT);
export const gateLabels = (sets, play) => gl(sets, play, OBJ, PAT);

const first = { dur: 3.0, stagger: 0.6, lift: 0.8 };
const step = (t) => ({ at: t, dur: 1.0, stagger: 0.2 });
const shotsOf = (beats) => beats.map((b, i) => (i ? step(b.at) : { at: b.at, ...first }));
const level = (dur) => [at(0, [0.0, 0.9, 10.2], [0.1, -0.3, 0]), at(dur, [0.3, 1.0, 9.9], [0.2, -0.3, 0])];
const low = (dur) => [at(0, [-0.6, 2.6, 9.8], [-0.3, -0.8, 0]), at(dur, [-0.3, 2.7, 9.5], [-0.2, -0.8, 0])];
const sc = (o) => ({ ...o, shots: shotsOf(o.beats), camera: o.camera ?? (o.floor ? low(o.dur) : level(o.dur)) });
const B = (t, say, concept) => (concept ? { at: t, say, concept } : { at: t, say });
const O = V.OSC; const BR = V.BRUS;

export const PLAY = Object.freeze(keyed({
  id: 'rf11',
  title: 'Oscillations, limit cycles and synchrony',
  scenes: [
    sc({ id: 'pendulums', dur: 21, title: 'Three pendulums in water and honey', model: 'our example: ω = 1, ζ = 0.1, 1 and 1.5', beats: [
      B(0.4, 'A damped swing: x″ + 2ζωx′ + ω²x = 0.', 'damping'),
      B(4.4, 'With speed y = x′: x′ = y and y′ = −ω²x − 2ζωy.'),
      B(8.4, 'Trace −2ζω, determinant ω²: so λ² + 2ζωλ + ω² = 0.'),
      B(12.6, 'λ = −ζω ± ω√(ζ² − 1): imaginary while ζ < 1.'),
      B(16.8, `Thick honey, ζ = 1.5: λ = ${O.over[0]} and ${O.over[1]}, a creep.`),
    ] }),
    sc({ id: 'spiral', dur: 21, title: 'Why a complex pair swings', model: 'our example: ω = 1, ζ = 0.1', beats: [
      B(0.4, 'λ = a ± ib gives real swings eᵃᵗ(c₁cos bt + c₂sin bt).', 'complex eigenvalues'),
      B(4.4, 'b sets the period 2π/b; a sets the envelope eᵃᵗ.'),
      B(8.4, `In water: λ = ${O.eig}, period ${O.period}, half-life ${O.half}.`),
      B(12.6, `Damping slows each swing: ${O.period} against the undamped 2π = ${O.twoPi}.`),
      B(16.8, `Light honey, ζ = 1: double λ = ${O.crit}, the fastest return without overshoot.`),
    ] }),
    sc({ id: 'centre', dur: 21, title: 'A swing with no friction', model: 'our example: ω = 1, ζ = 0', beats: [
      B(0.4, 'No damping, ζ = 0: the energy E = (y² + ω²x²)/2.', 'centre'),
      B(4.4, 'dE/dt = yy′ + ω²xx′ = 0: closed ellipses, a centre.'),
      B(8.4, 'Any damping moves the trace off zero: a centre is fragile.'),
      B(12.6, `Euler, step 0.1, one turn: radius ${V.CENTRE.euler}; RK4: ${V.CENTRE.rk4}.`),
      B(16.8, `Linear only for small swings: from 1.5 rad the period is ${V.WIDE.period}.`),
    ] }),
    sc({ id: 'forcing', dur: 21, title: 'Driving the pendulum in water', model: 'our example: ζ = 0.1, a drive cos Ωt', beats: [
      B(0.4, 'Drive it: x″ + 2ζx′ + x = cos Ωt. Try R cos(Ωt−φ).'),
      B(4.4, 'Cosines and sines balance apart: R = 1/√((1 − Ω²)² + (2ζΩ)²).'),
      B(8.4, `ζ = 0.1: the steady swing peaks at ${V.FORCE.peak} when Ω = ${V.FORCE.at}.`),
      B(12.6, `ζ = 0.05 peaks at ${V.FORCE.p05}; ζ = 0.3 at ${V.FORCE.p3}.`),
      B(16.8, 'This resonance is linear and passive: no match, no learning.'),
    ] }),
    sc({ id: 'metronome', dur: 21, title: 'A metronome that finds its swing', model: 'our example: van der Pol, μ = 1', beats: [
      B(0.4, 'In a linear system, cx(t) is an orbit too: no orbit stands alone.'),
      B(4.4, 'Limit cycle: an isolated closed orbit; nearby paths approach it.', 'limit cycle'),
      B(8.4, 'Van der Pol: x″ − μ(1 − x²)x′ + x = 0.', 'van der Pol'),
      B(12.6, `At rest, μ = 1: λ = ${V.ORIGIN.eig}; small swings grow.`),
      B(16.8, `Amplitude ${V.VDPV.amp.join(', ')}, period ${V.VDPV.per.join(', ')} for μ = 0.1, 1, 5.`),
    ] }),
    sc({ id: 'annulus', dur: 21, title: 'A ring that traps the motion', model: 'our example: r′ = r(1 − r²), θ′ = 1', beats: [
      B(0.4, 'Poincaré-Bendixson: a trapped plane region without rest points holds a cycle.', 'Poincaré-Bendixson'),
      B(4.4, `r′ is ${V.ANN.inner} at r = 0.5 and ${V.ANN.outer} at r = 2: trapped.`),
      B(8.4, 'The only rest point, r = 0, is cut out: a cycle lies inside.'),
      B(12.6, 'Here it is r = 1, where r′ = 0 and θ turns steadily.'),
      B(16.8, 'In three dimensions paths can wander for ever: the theorem needs the plane.'),
    ] }),
    sc({ id: 'dulac', dur: 21, title: 'Why some systems never loop', beats: [
      B(0.4, 'Dulac: div(g f) of one sign on a simply connected region forbids cycles.', 'Dulac\'s criterion'),
      B(4.4, 'Green\'s theorem would make that integral both zero and not zero.'),
      B(8.4, `x′ = −x, y′ = −y + x: divergence ${V.DULAC.div} everywhere, so no cycle.`),
      B(12.6, 'A strictly falling Lyapunov function forbids cycles too: it cannot return.'),
      B(16.8, 'Symmetric competitive networks have one (Cohen-Grossberg): they settle, never oscillate.'),
    ] }),
    sc({ id: 'kettle', dur: 25, title: 'A kettle beginning to whistle', model: 'our example: r′ = μr − r³', beats: [
      B(0.4, 'Hopf: the trace crosses zero while Δ > 0; a complex pair crosses.', 'Hopf bifurcation'),
      B(4.4, 'Normal form r′ = μr − r³: past 0, a cycle of radius √μ.'),
      B(8.4, `μ = 0.04, 0.25, 1: simulated radii ${V.KETTLE.r.join(', ')}, that is √μ.`),
      B(12.6, 'Born with zero size but a definite period 2π/b.'),
      B(16.8, `Subcritical, r′ = μr + r³ − r⁵, μ = −0.1: cycles ${V.KETTLE.sub[0]}, ${V.KETTLE.sub[1]}.`),
      B(20.8, 'It bursts in at μ = 0 and lasts down to −1/4: hysteresis.'),
    ] }),
    sc({ id: 'brusselator', dur: 25, title: 'A chemical clock', model: 'our example: the Brusselator, a = 1', beats: [
      B(0.4, 'Brusselator: x′ = a − (b+1)x + x²y,  y′ = bx − x²y.'),
      B(4.4, 'Rest at (a, b/a), where J = [[b−1, a²], [−b, −a²]].'),
      B(8.4, `Trace b−1−a², determinant a² > 0: Hopf at b = 1+a² = ${BR.bc}.`),
      B(12.6, `b = 1.8 decays; b = 2.1: half-amplitude ${BR.amp[1]}, period ${BR.per[0]}.`),
      B(16.8, `b = 3: ${BR.amp[2]}, period ${BR.per[1]}, ${BR.longer}% longer than 2π.`),
      B(20.8, 'Two different starts, one loop: the rhythm forgets where it began.'),
    ] }),
    sc({ id: 'table', dur: 25, floor: true, title: 'Born, kept, coupled', beats: [
      B(0.4, 'Damped swings die; a centre is fragile; a limit cycle keeps its rhythm.'),
      B(4.4, 'Three fires in a ring pass the blaze round: a heteroclinic cycle.', 'heteroclinic cycle'),
      B(8.4, 'A rhythm reduced to its place on its cycle: a phase oscillator.', 'phase oscillator'),
      B(12.6, 'Two such clocks on one plank can lock at a fixed lag.', 'locking'),
      B(16.8, 'A crowd\'s togetherness is measured by its order parameter r.', 'order parameter'),
      B(20.8, 'Slow tiring turns a switch into a relaxation oscillation. The dives show each.', 'relaxation oscillation'),
    ] }),
    sc({ id: 'birth', dur: 17, title: 'Birth of a rhythm', hold: { at: 14.6, id: 'birth' }, model: 'our example: the Brusselator, a = 1', beats: [
      B(0.4, 'Your turn: one dial sets b in the Brusselator, with a = 1.'),
      B(4.4, 'Find where the rest loses stability: the trace b − 2 crosses zero.'),
      B(8.4, 'Then set b so the half-amplitude lies between 0.2 and 0.5.'),
      B(12.6, 'Last, turn b below 2 and watch the rhythm die.'),
    ] }),
    sc({ id: 'coda', dur: 13, title: 'Figure and Ground', beats: [
      B(0.4, 'Figure: a swing that keeps itself. Ground: a pump and a brake.'),
      B(4.4, 'A rhythm that survives a kick needs nonlinearity, born at a Hopf point.'),
      B(8.6, 'Next: rf12, diffusion. Prepares c03, c10, c15, c16 and c21.'),
    ] }),
  ],
}));

export const INDEX = indexOf(PLAY);

export const CREDIT = Object.freeze({
  text: 'Standard mathematics in our own words: the damped and forced linear oscillator, centres and their fragility, limit cycles and van der Pol\'s equation, the Poincaré-Bendixson theorem, Dulac\'s criterion, the Hopf bifurcation and the Brusselator, worked from our own synthesis; H. Sayama, Introduction to the Modeling and Analysis of Complex Systems (open textbook on LibreTexts), section 8.3 Hopf bifurcations in 2-D continuous-time models; J. Chasnov, Differential Equations (open textbook on LibreTexts), section 8.3 Two-dimensional bifurcations; S. Boda and colleagues, The rhythm of coupled metronomes (arXiv 1210.3175, open): how a metronome is built and kicked; on Wikipedia (CC BY-SA 4.0), Brusselator and Kettle',
  href: 'https://math.libretexts.org/Bookshelves/Scientific_Computing_Simulations_and_Modeling/Introduction_to_the_Modeling_and_Analysis_of_Complex_Systems_(Sayama)/08%3A_Bifurcations/8.03%3A_Hopf_Bifurcations_in_2-D_Continuous-Time_Models',
  note: 'No text or figure of Conscious Mind, Resonant Brain is reproduced. Every number on screen is computed by the foundations cores rhythm.js, ode.js and linalg.js and the station\'s own rf11-film.js; ω = 1 and ζ = 0.1, 1, 1.5, the drive cos Ωt, van der Pol\'s μ, the normal forms and the Brusselator with a = 1 are examples, labelled on screen. Every pendulum, metronome rod, bead and wire stands where a computed run puts it.',
});

export const CAST = Object.freeze([
  part('a damped oscillator', 'pendulum', 'brass', 'pendulums',
    'three brass pendulums released together from the same swing in water, light honey and thick honey, each at the angle of the computed RK4 run of x″ + 2ζx′ + x = 0 for ζ = 0.1, 1, 1.5', 'three glass tanks with their inner walls, water and honey, three brass gallows, rods and bobs',
    'rf11.pendulums', 'A pendulum swung through a large arc keeps a longer period than 2π: shown as a second pendulum from 1.5 rad taking 7.30, marked beyond the linear model.'),
  part('a limit cycle', 'metronome', 'brass', 'metronome',
    'two metronomes started at a small and a large swing whose rods follow the computed van der Pol runs and settle on the same swing, amplitude 2.01 at μ = 1', 'wooden cases, brass scale plates, pivots, rods with a fixed and a sliding weight, winding keys',
    'rf11.metronome', 'A real metronome runs on a wound spring that runs down, while van der Pol\'s equation pumps for ever; a marble in a bowl, beside it later, only ever loses energy.'),
  part('a Hopf onset', 'kettle', 'fire', 'kettle',
    'a kettle over a hearth whose fire is the dial μ and whose steam is as long as the computed cycle radius √μ: 0.200, 0.500, 1.000', 'a hearth, an iron trivet, a brass kettle with its inner wall, a spout and whistle, steam',
    'rf11.kettle', 'A subcritical kettle bursts into full whistle at once and stays loud when the fire is lowered a little: hysteresis, unlike √μ.'),
  part('a gradient system that never loops', 'marble', 'glass', 'dulac',
    'a marble rolling round a glass bowl with friction loses energy each turn, 0.810, 0.316, 0.123, by the computed run, and so can never close a loop', 'a glass bowl turned as a paraboloid and a glass marble',
    'rf11.metronome', 'A rolling marble has inertia and is not itself a gradient flow; its falling energy is what forbids the loop, as a Lyapunov function does.'),
  part('a chemical clock', 'kettle', 'brass', 'brusselator',
    'the hearth\'s fire set to the Brusselator\'s b; two computed runs from different starts drawn as brass wire land on the same loop, half-amplitude 1.691 at b = 3', 'the kettle and hearth, the phase-plane board with brass wire and a gold bead',
    'rf11.kettle', 'A kettle\'s whistle is acoustic and turbulent and its pitch is set by the whistle, while the Brusselator\'s period comes from its chemistry: 7.16 at b = 3.'),
]);

/**
 * Film rf08 of the CMRB foundations (book cmrbf), "Systems of equations and the phase plane": the screenplay (pure data), its
 * index, credit and cast. Plan: docs/rebuild/cmrbf-study/01-PALACE-PLAN.md section 4 (rf08) and coverage/s2.json; the
 * narration is in our own words from phase3/ch08.md. Every number in a caption is computed (./rf08-values.js).
 *
 *   stream    a state is a point; the plane; arrows (f, g); a leaf's path; parabolas; RK4 to (0.4966, 0.2466)   (ch08.A.1)
 *   unique    one path through each point when slopes are continuous; the ninth leaf; 3∛(x²); the gust      (ch08.A.2)
 *   rk4       RK4 on a pair; (0.2088, 0.1590) as exact; Euler's outward spiral 1.368 against RK4's 1.000000  (ch08.A.3)
 *   wheels    two wheels on one river; nullclines; four equilibria; a = 0.5: all to (0.667, 0.667)          (ch08.B.1, B.2)
 *   choose    a = 2: the nullclines swap; winners (1, 0) and (0, 1); the diagonal parts two basins; the break (ch08.B.2)
 *   rest      at rest is not stable: a millionth grows, the gap passes 0.5 at t = 39.8; stability defined   (ch08.B.3)
 *   trays     x = v exp(λt); eigenvalues −1 and −3; the fit to (1, 0); (0.2088, 0.1590) exactly             (ch08.C.1)
 *   regions   the trace-determinant plane derived; saddle, node, focus, centre on four trays                (ch08.C.2, C.3)
 *   fragile   the unstable focus to e² = 7.389; the centre's knife edge; sand in the glass bowl (the break)  (ch08.C.3)
 *   lens      x = x* + u; the Jacobian; a = 0.5 saddle and stable node; a = 2 saddle and degenerate node      (ch08.D.1)
 *   blind     Hartman-Grobman; a centre that is not one: r′ = μ r³, 0.577 and 0.707; local only, error 0.26  (ch08.D.2, D.3)
 *   tomodels  the wheels become a hearth and a pair of channels (bridge to both dives)
 *   share     the hold: Share or choose
 *   coda      Figure and Ground; next station; the cmrb stations this prepares
 */
import { indexOf, part } from '../../../dive-kit.js';
import { fr } from './rf01-play.js';
import { keyed as kd, gateLabels as gl } from './rf06-play.js';
import * as V from './rf08-values.js';

const at = (t, pos, look, span = 11.5) => ({ at: t, pos, look, span });
/** What a phone frames at each caption: o (the object), p (a second object) or s (the slate), one letter per beat. */
const POOLF = fr([-2.75, -1.6, 0.6], 6.0); const MILLF = fr([-4.15, -1.6, 0.1], 3.2); const BOARDF = fr([-1.25, -0.5, 0], 3.3);
const TRAYF = fr([-3.0, -1.5, 0.5], 3.7); const ROWF = fr([-3.1, -1.4, 0.8], 5.6); const TDF = fr([-3.1, -0.85, -0.2], 3.0);
const LENSF = fr([-1.95, -0.55, 0.1], 3.3); const INSETF = fr([-4.75, -0.6, 0], 2.6);
export const OBJ = Object.freeze({
  stream: { o: POOLF }, unique: { o: POOLF }, rk4: { o: POOLF }, wheels: { o: MILLF, p: BOARDF }, choose: { o: MILLF, p: BOARDF }, rest: { o: MILLF, p: BOARDF },
  trays: { o: TRAYF }, regions: { o: ROWF, p: TDF }, fragile: { o: fr([-4.55, -1.5, 0.5], 2.9), p: fr([-1.6, -1.5, 0.5], 2.9) },
  lens: { o: LENSF, p: INSETF }, blind: { o: LENSF, p: INSETF }, tomodels: { o: fr([-3.4, -1.2, 0.2], 5.0), p: fr([-0.9, -1.2, 0.6], 4.6) },
  share: { o: fr([-2.6, -0.75, 0], 5.8) }, coda: { o: fr([-2.6, -0.75, 0], 5.8) },
});
export const PAT = Object.freeze({
  stream: 'oooos', unique: 'ooso', rk4: 'sooo', wheels: 'oppps', choose: 'ppppp', rest: 'ppo',
  trays: 'osoos', regions: 'poooo', fragile: 'oopp', lens: 'ospop', blind: 'spsos', tomodels: 'oop', share: 'oooo', coda: 'ooo',
});
export const keyed = (play) => kd(play, OBJ, PAT);
export const gateLabels = (sets, play) => gl(sets, play, OBJ, PAT);

const first = { dur: 3.0, stagger: 0.6, lift: 0.8 };
const step = (t) => ({ at: t, dur: 1.0, stagger: 0.2 });
const shotsOf = (beats) => beats.map((b, i) => (i ? step(b.at) : { at: b.at, ...first }));
const level = (dur) => [at(0, [0.0, 0.9, 10.2], [0.1, -0.3, 0]), at(dur, [0.3, 1.0, 9.9], [0.2, -0.3, 0])];
/** Looking down on things that lie on the floor: the pool, the trays. */
export const low = (dur) => [at(0, [-0.6, 3.4, 9.4], [-0.3, -0.9, 0]), at(dur, [-0.3, 3.5, 9.1], [-0.2, -0.9, 0])];
const sc = (o) => ({ ...o, shots: shotsOf(o.beats), camera: o.camera ?? (o.floor ? low(o.dur) : level(o.dur)) });
const B = (t, say, concept) => (concept ? { at: t, say, concept } : { at: t, say });

export const PLAY = Object.freeze(keyed({
  id: 'rf08',
  title: 'Systems of equations and the phase plane',
  scenes: [
    sc({ id: 'stream', dur: 21, floor: true, title: 'Leaves on a still pool', model: 'our example: x′ = −x, y′ = −2y', beats: [
      B(0.4, 'A state is one point: two quantities read together, (x, y).', 'state'),
      B(4.4, 'All the states together make the phase plane: here, a still pool.', 'phase plane'),
      B(8.4, 'Each point carries an arrow (f, g): the vector field.', 'vector field'),
      B(12.6, 'A leaf rides the arrows; the curve it traces is a trajectory.', 'trajectory'),
      B(16.8, `From (1, 1), RK4 lands on ${V.STREAM.at07} at t = 0.7.`),
    ] }),
    sc({ id: 'unique', dur: 17, floor: true, title: 'One path through each point', beats: [
      B(0.4, 'If f and g have continuous slopes, one path runs through each point.', 'uniqueness'),
      B(4.4, 'So two paths never cross: a ninth leaf joins another leaf\'s path.'),
      B(8.4, 'x′ = 3∛(x²): infinitely steep at 0, so 0 and t³ both solve it.'),
      B(12.6, 'A gust changes the current with time: then two paths can cross.'),
    ] }),
    sc({ id: 'rk4', dur: 17, floor: true, title: 'Following the arrows by steps', model: 'our example: one turn in steps of 0.1', beats: [
      B(0.4, 'RK4 steps a pair like one number: four arrows, weights 1, 2, 2, 1.'),
      B(4.4, `RK4 under M from (1, 0): ${V.RK.at1} at t = 1, as exact.`),
      B(8.4, `On circling water Euler steps outward: one turn takes radius 1 to ${V.TURN_S.euler}.`),
      B(12.6, `RK4 with the same step keeps ${V.TURN_S.rk4}: the spiral was Euler's error.`),
    ] }),
    sc({ id: 'wheels', dur: 21, title: 'Two mill wheels on one river', beats: [
      B(0.4, 'Two wheels share one river; each slows the other through a sluice, strength a.'),
      B(4.4, 'Nullcline: where x′ = 0, every arrow points straight up or down.', 'nullcline'),
      B(8.4, `Equilibria sit where nullclines cross: ${V.COMP.eqList}.`, 'equilibrium'),
      B(12.6, `Gentle sluices, a = 0.5: three starts all end at ${V.COMP.co}.`),
      B(16.8, 'Each wheel limits itself more than the other, so both keep turning.'),
    ] }),
    sc({ id: 'choose', dur: 21, title: 'Greedy sluices choose a winner', beats: [
      B(0.4, 'Greedy sluices, a = 2: the two nullcline lines swap their order.'),
      B(4.4, `(0.3, 0.2) ends at ${V.COMP.chooseEnds[0]}; (0.2, 0.3) ends at ${V.COMP.chooseEnds[1]}.`),
      B(8.4, `(0.25, 0.25) stays on the diagonal and comes to rest at ${V.COMP.coC}.`),
      B(12.6, 'The diagonal parts two basins: whoever starts ahead takes everything.', 'basin'),
      B(16.8, 'Water is a shared stock; inhibition is a signal and costs its sender nothing.'),
    ] }),
    sc({ id: 'rest', dur: 13, title: 'At rest is not stable', beats: [
      B(0.4, 'At rest is not stable: push (1/3, 1/3) by one millionth.'),
      B(4.4, `The gap x − y passes 0.5 at t = ${V.REST.t}: the push grew.`),
      B(8.6, 'Stable means every small enough push stays small. Here one does not.'),
    ] }),
    sc({ id: 'trays', dur: 21, floor: true, title: 'A marble on raked sand', model: 'our example: M = [[−2, 1], [1, −2]]', beats: [
      B(0.4, 'Try x = v·exp(λt): a solution exactly when M v = λ v.', 'linear system'),
      B(4.4, `M = [[−2, 1], [1, −2]]: eigenvalues ${V.EIGM.l1}, ${V.EIGM.l2}; lines (1, 1), (1, −1).`, 'eigen-solution'),
      B(8.4, 'Fit (1, 0): c₁ = c₂ = 0.5, half along each line.'),
      B(12.6, `t = 1: ${V.FIT.slow} ± ${V.FIT.fast} gives ${V.FIT.at1}, as RK4 found.`),
      B(16.8, 'The (1, −1) part dies three times faster; the state arrives along the diagonal.'),
    ] }),
    sc({ id: 'regions', dur: 21, floor: true, title: 'Four trays, four portraits', camera: [at(0, [-0.9, 3.0, 9.6], [-0.5, -0.9, 0]), at(21, [-0.7, 3.1, 9.4], [-0.4, -0.9, 0])], beats: [
      B(0.4, 'λ₁ + λ₂ = trace and λ₁ λ₂ = det: the regions follow.', 'trace-determinant plane'),
      B(4.4, 'det < 0: real eigenvalues of opposite sign, a saddle of sand.', 'saddle'),
      B(8.4, 'det > 0, trace² > 4 det: a node, stable when trace < 0.', 'node'),
      B(12.6, 'trace² < 4 det: complex, real part trace/2, a focus that spirals.', 'focus'),
      B(16.8, 'trace 0, det > 0: a centre, closed orbits in the glass bowl.', 'centre'),
    ] }),
    sc({ id: 'fragile', dur: 17, floor: true, title: 'A spiral out, a centre undone', model: 'our model: damping 0.08 added to the bowl', beats: [
      B(0.4, `[[0.2, −1], [1, 0.2]]: trace ${V.UF.tr}, det ${V.UF.det}, an unstable focus.`),
      B(4.4, `From radius 1 it reaches e² = ${V.UF.r10} by t = 10; circuits saturate.`),
      B(8.4, 'A centre needs trace exactly 0: a pinch of damping makes a focus.'),
      B(12.6, `Sand falls into the glass bowl: the orbit decays to radius ${V.DAMP.r}.`),
    ] }),
    sc({ id: 'lens', dur: 21, title: 'A lens over the arrows', beats: [
      B(0.4, 'Near a rest point x*, write x = x* + u with u small.'),
      B(4.4, 'Tangent planes give u′ ≈ J u: J holds the partial slopes.', 'Jacobian'),
      B(8.4, `a = 0.5 at (1, 0): J = ${V.JAC.s10}, a saddle.`, 'linearisation'),
      B(12.6, `At ${V.COMP.co}: eigenvalues ${V.JAC.scoE[0]} and ${V.JAC.scoE[1]}, a stable node.`),
      B(16.8, `a = 2: coexistence ${V.JAC.ccoE[0]}, ${V.JAC.ccoE[1]}, a saddle; (1, 0): stable degenerate node.`),
    ] }),
    sc({ id: 'blind', dur: 21, title: 'What the lens cannot see', model: { text: 'our example: x′ = −y + μ x r², y′ = x + μ y r²', up: 0.82 }, beats: [
      B(0.4, 'Hartman–Grobman: with no eigenvalue of zero real part, the linear picture holds nearby.', 'Hartman-Grobman'),
      B(4.4, 'Add a term μ r² to a turn: J at 0 stays a centre.'),
      B(8.4, 'Yet in polar form r′ = μ r³: the cubic term decides.'),
      B(12.6, `r(1) = ${V.POLAR.in} inward for μ = −1, ${V.POLAR.out} outward for μ = +1.`),
      B(16.8, `Linearisation is local: pushed 0.4 from coexistence, its error is ${V.LINERR_S[4]}.`),
    ] }),
    sc({ id: 'tomodels', dur: 13, title: 'From toys to the brain\'s pairs', beats: [
      B(0.4, 'From toys to the brain\'s own pairs: a fire and its ash.'),
      B(4.6, 'First dive: the hearth\'s reaction, a stable focus before any spreading.'),
      B(8.8, 'Second dive: fast cells, slow transmitters, a separation of time scales.', 'separation of time scales'),
    ] }),
    sc({ id: 'share', dur: 17, title: 'Share or choose', hold: { at: 14.6, id: 'share' }, model: 'our model: the two-wheel contest', beats: [
      B(0.4, 'Your turn: one dial sets the inhibition a, from 0 to 3.'),
      B(4.4, 'Another sets how far the two starts sit from the diagonal.'),
      B(8.4, 'Find where sharing turns into choosing, and name that value of a.'),
      B(12.6, 'Below it both starts share one point; above it, different winners.'),
    ] }),
    sc({ id: 'coda', dur: 13, title: 'Figure and Ground', beats: [
      B(0.4, 'Figure: two wheels, one river. What decides what happens?'),
      B(4.4, 'Ground: the arrows; where they vanish, and what a lens reads there.'),
      B(8.6, 'Next: rf09, Lyapunov functions. Prepares c03, c04, c20 and c22.'),
    ] }),
  ],
}));

export const INDEX = indexOf(PLAY);

export const CREDIT = Object.freeze({
  text: 'Standard mathematics of planar systems in our own words: the vector field and trajectories, uniqueness, nullclines and equilibria of a competition model, linear systems and the trace-determinant plane, the Jacobian and linearisation, worked from our own synthesis; J. Lebl, Notes on Diffy Qs (Differential Equations for Engineers on LibreTexts, CC BY-SA 4.0), sections 3.5 Two dimensional systems and their vector fields, 8.1 Linearization, critical points and equilibria, 8.2 Stability and classification of isolated critical points; on Wikipedia (CC BY-SA 4.0), Competitive Lotka–Volterra equations, Hartman–Grobman theorem, Picard–Lindelöf theorem and Water wheel',
  href: 'https://math.libretexts.org/Bookshelves/Differential_Equations/Differential_Equations_for_Engineers_(Lebl)/8%3A_Nonlinear_Systems/8.2%3A_Stability_and_classication_of_isolated_critical_points',
  note: 'No text or figure of Conscious Mind, Resonant Brain is reproduced. Every number on screen is computed by the foundations cores phase.js, linalg.js, ode.js and rf08-film.js; the pool\'s field, M = [[−2, 1], [1, −2]], the four trays, the damping in the bowl and the polar example are our examples, labelled on screen. Every leaf, wheel, marble and bead stands where a computed trajectory puts it.',
});

export const CAST = Object.freeze([
  part('vector field and trajectories', 'leaf', 'leaf', 'stream',
    'leaves dropped on the still pool drift with the current; each traces the computed RK4 trajectory of x′ = −x, y′ = −2y, a parabola into the still point, and pale ripples on the water are the arrows (f, g)', 'a turned stone basin of water, leaves floating on it, ripple arrows, traced paths',
    'rf08.stream', 'A gust stirs the stream and two paths cross: the current changed with time, and the chalk notes that a time-varying field is not covered.'),
  part('nullclines, coexistence and choice', 'mill wheel', 'water', 'wheels',
    'two undershot wheels on one mill pond turn at speeds x and y; each wheel\'s sluice lets less water through as the other runs faster (strength a); the chalk board beside them carries the nullclines, the four rest points and the computed paths', 'a stone mill pond, two flumes with iron sluices, two iron and wooden water wheels, a chalk phase plane on a board',
    'rf08.wheels', 'Water is shown conserved between the wheels, then a note appears: neural inhibition is a signal, not a shared supply; nothing is conserved in the equations.'),
  part('the four portraits', 'marble', 'sand', 'trays',
    'a glass marble on sand raked to the surface ½(x² − x y + y²) moves along the computed solution of x′ = M x: half along (1, 1) shrinking as exp(−t), half along (1, −1) as exp(−3t), so it comes in along the diagonal', 'a wooden tray of raked sand, a glass marble, two eigen-lines drawn in the sand',
    'rf08.trays', 'A pinch of sand falls into the glass bowl and the marble\'s orbit decays: the centre does not survive a small change.'),
  part('linearisation and its blind spot', 'lens', 'glass', 'lens',
    'a brass-rimmed lens moves over each rest point of the chalk plane; a small board beside it shows what the lens sees, the computed linear flow u′ = J u: a saddle at (1, 0), a stable node at coexistence', 'a reading lens on a brass stand before the chalk board, a small board of the linear flow',
    'rf08.lens', 'Under the lens both marbles look identical (circles); pulled back, one shrinks inward, one spreads: the linear view could not tell them apart.'),
]);

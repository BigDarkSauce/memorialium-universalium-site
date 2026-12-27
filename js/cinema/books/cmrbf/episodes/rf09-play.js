/**
 * Film rf09 of the CMRB foundations (book cmrbf), "Energy, Lyapunov functions and the Cohen-Grossberg theorem": the screenplay
 * (pure data), its index, credit and cast. Plan: docs/rebuild/cmrbf-study/01-PALACE-PLAN.md section 4 (rf09) and coverage/s2.json;
 * the narration is in our own words from phase3/ch09.md. Every number in a caption is computed (./rf09-values.js).
 *
 *   bowls      a marble in a sand bowl; E = (v² + x²)/2; dE/dt = −c v² by the chain rule; 0.5000, 0.0437, 0.0038; 0 rises  (ch09.A.1)
 *   honey      the honey tray: x′ = −∇V, dV/dt = −|∇V|²; 2.500 to 0.0683 at (0.3679, 0.0183); no spirals; the bowl misleads (A.2, A.3)
 *   rings      wax rings in a glass bowl: the Lyapunov conditions, level sets, the proof, asymptotic stability; x′ = −x     (ch09.B.1)
 *   silent     x′ = −x³: Jacobian 0, V = x² decides; 0.2182 against 4.540 × 10⁻⁵; the last station's centre, 2μr⁴         (ch09.B.2)
 *   lasalle    dE/dt = 0 on the line v = 0; LaSalle's principle; only the origin stays there                              (ch09.B.3)
 *   siphons    jars of mercury and two-way siphons: the Cohen-Grossberg system, its parts, its cases, its hypotheses      (ch09.D.1)
 *   derive     V and dV/dt step by step; symmetry used once; the term (c − cᵀ)/2 leaves                                    (ch09.D.2)
 *   campfires  three fires in a ring: May-Leonard, peaks 3.8 … 250.8, 919 of 2000 rises; still air: one winner            (ch09.E.1)
 *   rest       falling V means rest; memories as hollows (bridge to both dives)
 *   symmetry   the hold: Break the symmetry
 *   coda       Figure and Ground; next station; the cmrb stations this prepares
 */
import { indexOf, part } from '../../../dive-kit.js';
import { fr } from './rf01-play.js';
import { keyed as kd, gateLabels as gl } from './rf06-play.js';
import * as V from './rf09-values.js';

const at = (t, pos, look, span = 11.5) => ({ at: t, pos, look, span });
/** What a phone frames at each caption: o (the object), p (a second object) or s (the slate), one letter per beat. */
const BOWLF = fr([-2.6, -1.4, 0.3], 4.4); const HONEYF = fr([-3.1, -1.6, 0.4], 3.6); const RINGF = fr([-3.2, -1.5, 0.3], 3.2);
const COLF = fr([-3.15, -0.9, 0.4], 3.6); const JARF = fr([-2.55, -0.85, 0.35], 5.6); const FIREF = fr([-3.2, -1.2, -0.3], 4.6);
export const OBJ = Object.freeze({
  bowls: { o: BOWLF }, honey: { o: HONEYF }, rings: { o: RINGF }, silent: { o: COLF }, lasalle: { o: RINGF }, siphons: { o: JARF },
  derive: { o: JARF }, campfires: { o: FIREF }, rest: { o: fr([-3.0, -1.1, 0.3], 4.8) }, symmetry: { o: fr([-2.3, -0.75, 0.2], 6.0) }, coda: { o: JARF },
});
export const PAT = Object.freeze({
  bowls: 'oosoo', honey: 'osooo', rings: 'sooss', silent: 'osoos', lasalle: 'osso', siphons: 'sosoo', derive: 'ssssso',
  campfires: 'osooo', rest: 'ooooo', symmetry: 'oooo', coda: 'ooo',
});
export const keyed = (play) => kd(play, OBJ, PAT);
export const gateLabels = (sets, play) => gl(sets, play, OBJ, PAT);

const first = { dur: 3.0, stagger: 0.6, lift: 0.8 };
const step = (t) => ({ at: t, dur: 1.0, stagger: 0.2 });
const shotsOf = (beats) => beats.map((b, i) => (i ? step(b.at) : { at: b.at, ...first }));
const level = (dur) => [at(0, [0.0, 0.9, 10.2], [0.1, -0.3, 0]), at(dur, [0.3, 1.0, 9.9], [0.2, -0.3, 0])];
/** Looking down into the bowls and the tray. */
const low = (dur) => [at(0, [-0.6, 3.4, 9.4], [-0.3, -0.9, 0]), at(dur, [-0.3, 3.5, 9.1], [-0.2, -0.9, 0])];
const sc = (o) => ({ ...o, shots: shotsOf(o.beats), camera: o.camera ?? (o.floor ? low(o.dur) : level(o.dur)) });
const B = (t, say, concept) => (concept ? { at: t, say, concept } : { at: t, say });

export const PLAY = Object.freeze(keyed({
  id: 'rf09',
  title: 'Energy, Lyapunov functions and the Cohen-Grossberg theorem',
  scenes: [
    sc({ id: 'bowls', dur: 21, floor: true, title: 'A marble in a sand bowl', model: 'our example: friction c = 0.5, from (1, 0)', beats: [
      B(0.4, 'Sand bowl, friction c: x′ = v, v′ = −x − c v.', 'damping'),
      B(4.4, 'Its energy E = (v² + x²)/2: a speed part and a height part.', 'energy'),
      B(8.4, 'Chain rule: dE/dt = v v′ + x x′ = −c v² ≤ 0.'),
      B(12.6, `E: ${V.ENERGY.e0}, then ${V.ENERGY.e5} at t = 5, ${V.ENERGY.e10} at t = 10.`),
      B(16.8, `${V.ENERGY.rises} rises in ${V.ENERGY.steps} steps; it pauses at each turn, where v = 0.`),
    ] }),
    sc({ id: 'honey', dur: 21, floor: true, title: 'A marble in honey', model: 'our example: V = (x² + 4y²)/2', beats: [
      B(0.4, 'In thick honey there is no swing: the marble creeps straight downhill.'),
      B(4.4, 'A gradient system: x′ = −∇V, so dV/dt = −|∇V|², never above zero.', 'gradient system'),
      B(8.4, `From (1, 1): V = ${V.GRAD.v0}, then ${V.GRAD.v1} at ${V.GRAD.end}, t = 1.`),
      B(12.6, 'Its Jacobian is symmetric, so no spirals and no closed orbits.'),
      B(16.8, `The sand bowl spirals: eigenvalues ${V.OSC_EIG}. Falling is weaker than descending.`),
    ] }),
    sc({ id: 'rings', dur: 21, floor: true, title: 'Wax rings in a glass bowl', beats: [
      B(0.4, 'Lyapunov function: V(x*) = 0, V > 0 elsewhere, dV/dt ≤ 0 nearby.', 'Lyapunov function'),
      B(4.4, 'Each wax ring is a level set: all states with one value of V.', 'level set'),
      B(8.4, 'V never rises, so the marble crosses rings only inward: x* is stable.'),
      B(12.6, 'If dV/dt < 0 away from x*, it reaches x*: asymptotically stable.', 'asymptotic stability'),
      B(16.8, 'x′ = −x, V = x²: dV/dt = −2x². No solution needed.'),
    ] }),
    sc({ id: 'silent', dur: 21, title: 'Where the lens is silent', beats: [
      B(0.4, 'x′ = −x³: the Jacobian at 0 is 0, so the lens sees nothing.'),
      B(4.4, 'V = x² decides it: dV/dt = −2x⁴, negative away from 0.'),
      B(8.4, `t = 10: cube ${V.CUBEV.x10}, against e⁻¹⁰ = ${V.CUBEV.lin}.`),
      B(12.6, 'Stable, but with no rate: it decays like 1/√t, not exponentially.'),
      B(16.8, 'The last station\'s centre: V = r² gives dV/dt = 2μr⁴, decided by μ.'),
    ] }),
    sc({ id: 'lasalle', dur: 17, floor: true, title: 'Resting on a ring line', beats: [
      B(0.4, 'dE/dt = −c v² vanishes on the whole line v = 0.'),
      B(4.4, 'So Lyapunov\'s theorem gives stability, not yet arrival.'),
      B(8.4, 'LaSalle: bounded paths approach the largest invariant set where dV/dt = 0.', 'LaSalle\'s principle'),
      B(12.6, 'Only the origin stays on v = 0: the marble must reach it.'),
    ] }),
    sc({ id: 'siphons', dur: 21, title: 'Jars of mercury, two-way siphons', model: 'our model: I = (0.2, 0.1, 0.3), sigmoid signal', beats: [
      B(0.4, 'Cohen-Grossberg: xᵢ′ = aᵢ(xᵢ)[bᵢ(xᵢ) − Σₖ cᵢₖ dₖ(xₖ)].', 'Cohen-Grossberg system'),
      B(4.4, 'aᵢ ≥ 0: speed; bᵢ: own drive; dₖ: the signal; cᵢₖ: the siphons.'),
      B(8.4, 'Additive network: aᵢ = 1. Shunting: divide by xᵢ, so aᵢ = xᵢ.'),
      B(12.6, 'Hypotheses: cᵢₖ = cₖᵢ ≥ 0, aᵢ ≥ 0, each dₖ never decreasing.', 'symmetric interaction'),
      B(16.8, `Our three jars: V falls from ${V.NETS.v0} to ${V.NETS.v1} and the levels rest.`),
    ] }),
    sc({ id: 'derive', dur: 25, title: 'The gauge of total head', model: 'our model: the three jars', beats: [
      B(0.4, 'V = −Σᵢ ∫₀ˣⁱ bᵢ dᵢ′ ds + ½ Σⱼₖ cⱼₖ dⱼ dₖ.', 'the Cohen-Grossberg function'),
      B(4.4, 'Step 1, the fundamental theorem: the integral changes at bᵢ dᵢ′ xᵢ′.'),
      B(8.4, 'Step 2, the product rule: (dⱼ dₖ)′ = dⱼ′xⱼ′ dₖ + dⱼ dₖ′xₖ′.'),
      B(12.6, 'Step 3: rename j ↔ k; cₖⱼ = cⱼₖ makes both sums equal.'),
      B(16.8, 'Then dV/dt = −Σ aᵢ dᵢ′ [bᵢ − Σₖ cᵢₖ dₖ]² ≤ 0.'),
      B(20.8, `Without symmetry, (c − cᵀ)/2 leaves a term: ${V.GAP} at our start.`),
    ] }),
    sc({ id: 'campfires', dur: 21, title: 'Three fires in a ring', model: 'our example: May-Leonard, 0.8 and 1.3', beats: [
      B(0.4, 'Each fire is smothered by one neighbour at 1.3, the other at 0.8.'),
      B(4.4, 'In Cohen-Grossberg form cᵢₖ ≠ cₖᵢ: 0.8 one way, 1.3 the other.'),
      B(8.4, `Fire one peaks at t = ${V.RING.peaks.join(', ')}: a heteroclinic cycle.`, 'heteroclinic cycle'),
      B(12.6, `The symmetrised V rose in ${V.RING.rises} of ${V.RING.checks} checks: no Lyapunov function.`),
      B(16.8, `In still air, both 1.05: symmetric, and the run ends at ${V.RING.win}.`),
    ] }),
    sc({ id: 'rest', dur: 21, title: 'Embers, jars and hollows', beats: [
      B(0.4, 'Falling V means rest: the jars stop, and stored levels can be read.'),
      B(4.4, 'Memories as hollows: a cue rolls into the nearest one.', 'content-addressable memory'),
      B(8.4, 'Pressing a pattern adds p pᵀ to the weights: outer-product storage.', 'outer-product storage'),
      B(12.6, 'Mirror hollows come free, and mixtures nobody stored.', 'spurious memory'),
      B(16.8, 'Past about 0.14 n patterns (a published estimate) hollows merge.', 'capacity'),
    ] }),
    sc({ id: 'symmetry', dur: 17, title: 'Break the symmetry', hold: { at: 14.6, id: 'symmetry' }, model: 'our model: the three jars', beats: [
      B(0.4, 'Your turn: two dials set c₁₂ and c₂₁; the other links stay symmetric.'),
      B(4.4, `The board counts how often V rose in ${V.HOLDV.checks} checks of the run.`),
      B(8.4, 'Make V rise by setting them apart, then find a run that never rises.'),
      B(12.6, 'Symmetry is the hypothesis; unequal links can, though need not, make V rise.'),
    ] }),
    sc({ id: 'coda', dur: 13, title: 'Figure and Ground', beats: [
      B(0.4, 'Figure: three jars, three fires. Why does one set rest and not the other?'),
      B(4.4, 'Ground: symmetric siphons build a V that only falls; fires in a ring cannot.'),
      B(8.6, 'Next: rf10, bifurcation. Prepares c03, c09, c17 and c01.'),
    ] }),
  ],
}));

export const INDEX = indexOf(PLAY);

export const CREDIT = Object.freeze({
  text: 'Standard mathematics in our own words: energy and damping, gradient systems, Lyapunov\'s direct method, LaSalle\'s invariance principle, the Cohen-Grossberg system and its function, and the May-Leonard cycle, worked from our own synthesis; R. Vilela Mendes, Tools for network dynamics (arXiv cond-mat/0304640, open), section 2.1 Describing dynamics by global functions; on Wikipedia (CC BY-SA 4.0), Lyapunov stability, LaSalle\'s invariance principle, Hopfield network and Siphon',
  href: 'https://arxiv.org/abs/cond-mat/0304640',
  note: 'No text or figure of Conscious Mind, Resonant Brain is reproduced. Every number on screen is computed by the foundations cores lyapunov.js, linalg.js, ode.js and rf09-film.js and by the cmrb core signal.js (May-Leonard); the friction 0.5, V = (x² + 4y²)/2, the three-jar network (I = (0.2, 0.1, 0.3), d = x²/(0.25 + x²)) and May-Leonard\'s 0.8 and 1.3 are examples, labelled on screen. The 0.14 n capacity is a published estimate (Amit, Gutfreund and Sompolinsky), not computed here. Every marble, level and flame stands where a computed run puts it.',
});

export const CAST = Object.freeze([
  part('energy that only falls', 'bowl', 'sand', 'bowls',
    'a glass marble rolls in a turned bowl of packed sand along the computed RK4 swing of x″ + 0.5 x′ + x = 0; the sand\'s friction steals E = (v² + x²)/2, read on a mercury gauge beside it: 0.5000, 0.0437, 0.0038', 'a turned wooden bowl with a skin of sand, a glass marble, a mercury gauge tube',
    'rf09.bowls', 'In the sand bowl the marble briefly climbs between passes: its height rises while its speed falls; a note says the total E never rises, only the parts trade.'),
  part('Lyapunov\'s method', 'bell jar', 'wax', 'rings',
    'wax rings laid inside a glass bowl are the level circles of E in the plane of position and speed; the marble rides the computed (x, v) path and crosses rings only inward', 'a glass bowl turned to a paraboloid, four wax rings, a glass marble',
    'rf09.rings', 'A marble rests on a ring line for a moment without crossing (dV/dt = 0); a note names LaSalle: it is still drawn inward because no ring line can hold it forever.'),
  part('the Cohen-Grossberg theorem', 'siphon', 'mercury', 'siphons',
    'three glass jars of mercury hold the computed activities of the shunting network; each pair is joined by one siphon whose bore grows with c (the same tube either way), and a mercury gauge shows V falling from −0.4761 to −0.5612', 'a wooden bench, three glass jars of mercury, three inverted-U glass siphons, a mercury gauge tube',
    'rf09.siphons', 'With one-way valves the gauge needle rises and falls: no Lyapunov function, as the three campfires show.'),
  part('asymmetry and endless cycling', 'campfire', 'fire', 'campfires',
    'three stone hearths in a ring, each fire as tall as the computed May-Leonard activity; the blaze passes round the ring, lingering longer each lap', 'three stone hearths with logs, fires and ash heaps, a mercury gauge of the symmetrised V',
    'rf09.campfires', 'An ember fades to a speck so faint the camera\'s light meter reads zero and the fire is declared out: a note says that is rounding in the simulation, not the equations.'),
]);

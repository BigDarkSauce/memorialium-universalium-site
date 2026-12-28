/**
 * Film rf26 of the CMRB foundations (book cmrbf), "Brain systems: emotion, reward, timing and space": the screenplay (pure data),
 * its index, credit and cast. Plan: docs/rebuild/cmrbf-study/01-PALACE-PLAN.md section 4 (rf26) and coverage/s6.json; the
 * narration is in our own words from the station's synthesis. Every number in a caption is computed (./rf26-values.js) from the
 * town, trays, cisterns, buckets, sluice or plates its scene draws. Captions stand 3.4 s apart (rf21's grid, rf25's helpers).
 *
 *   town      the systems and their loops through the thalamus                                     (ch26.A.1)
 *   counts    86 billion neurons: 80.2, 18.6 and 1.2 percent, beads counted on trays               (A.2)
 *   bells     the four neuromodulators and their nuclei; acetylcholine and vigilance (c09)          (A.3)
 *   dipole    emotion: fear and relief as a gated dipole, the rebound computed (c04, c18)           (B.1, as cmrb)
 *   buckets   Schultz's finding; δ = r + γV' − V; trials 1 to 3 of our chain                        (B.1, B.2)
 *   transfer  trial 13; V = 1 after 200 trials; the omission −1.00                                  (B.2)
 *   teach     the hold: set α, find the transfer trial                                               (B.2)
 *   clock     the dip needs a clock (c20's timed toy: 0.999 → 0.773, −0.296); blocking (c18)         (B.3)
 *   sluice    disinhibition; the gate's four cases, AND; graded                                      (C.1)
 *   pathways  direct (−)(−) = +, indirect (−)(−)(+)(−) = −; D1 and D2                                (C.2)
 *   sticks    Parkinson's and Huntington's as a gate too shut and too open                           (C.3)
 *   time      the bridge to the clocks of sand: eyeblink, spectral and scalar timing                 (D)
 *   space     the bridge to the gears of space: place and grid cells, hexagons, LCM                  (E)
 *   coda      the path back over the book's twenty-six films; the cmrb stations it prepares
 */
import { indexOf, part } from '../../../dive-kit.js';
import { sc, B, T4, T5, T6, pose } from './rf25-play.js';
import * as V from './rf26-values.js';

export { sc, B, T4, T5, T6, pose };
const fr = (look, span) => Object.freeze({ look, span });
const DEG = Math.PI / 180;
/** The objects' frame (look, span on a phone) and the desktop widths of each set. */
export const VIEW = Object.freeze({
  town: { o: fr([-1.6, -1.4, 0.0], 5.6), ow: 6.6, elev: 38 * DEG },
  counts: { o: fr([-1.7, -1.1, 0], 5.4), ow: 6.0, elev: 30 * DEG, sLook: [-0.1, -1.0, 0], sw: 10.0 },
  bells: { o: fr([-1.6, -0.5, -0.3], 4.4), ow: 6.4 },
  dipole: { o: fr([-1.6, -0.75, 0], 6.2), ow: 6.6, sLook: [0.0, -0.7, 0], sw: 10.0 },
  buckets: { o: fr([-1.7, -1.05, 0.1], 6.0), ow: 7.4, elev: 24 * DEG, sLook: [-0.3, -0.9, 0], sw: 10.2 },
  sluice: { o: fr([-1.7, -0.85, 0], 5.6), ow: 5.8, elev: 26 * DEG, sLook: [0.2, -0.8, 0], sw: 9.6 },
  pathways: { o: fr([-1.55, -0.85, 0], 6.5), ow: 6.6 },
  time: { o: fr([-1.6, -0.95, 0], 5.6), ow: 6.4 },
  space: { o: fr([-1.6, -1.25, 0], 5.6), ow: 6.4, elev: 40 * DEG },
  coda: { o: fr([-1.6, -1.55, 0.1], 6.0), ow: 7.0, elev: 46 * DEG },
});
const DP = V.DIP; const TD = V.TD;


export const PLAY = Object.freeze({
  id: 'rf26',
  title: 'Brain systems: emotion, reward, timing and space',
  scenes: [
    sc({ id: 'town', title: 'A town round one lock', view: VIEW.town, pat: 'oooooo', model: 'a map for memory: one building per system', beats: [
      B('The brain\'s large systems, drawn as a town of workshops round one lock.'),
      B('Cortex builds categories and plans; the thalamus, the lock, relays its input.', 'thalamus'),
      B('Cortex → striatum → GPi → thalamus → cortex: the basal ganglia loop.', 'cortico-basal ganglia loop'),
      B('Cortex → pons → cerebellum → thalamus → cortex: the cerebellar loop.', 'cerebellar loop'),
      B('The hippocampus binds episodes and places; the amygdala values what things mean.'),
      B('Nearly every loop returns through the thalamus: a gated door into cortex.'),
    ] }),
    sc({ id: 'counts', title: 'Where the neurons are', view: VIEW.counts, pat: 'ooso', model: 'one bead a billion neurons: adult male human brains', beats: [
      B(`Counting nuclei in dissolved adult male brains: about ${V.TOTAL} billion neurons.`),
      B(`${V.COUNTS.cerebellum} billion sit in the cerebellum, ${V.COUNTS.cortex} billion in the cerebral cortex.`),
      B(`Shares: ${V.SHARE.cerebellum}%, ${V.SHARE.cortex}%, and the remaining ${V.SHARE.rest}% by subtraction.`),
      B('Cerebellar granule cells are tiny and packed; cortex has fewer, larger cells and wiring.'),
    ] }),
    sc({ id: 'bells', title: 'Bells over the town', view: VIEW.bells, pat: 'oooo', beats: [
      B('Four broadcast systems: a few small nuclei reach vast territories.', 'neuromodulators'),
      B('Dopamine: substantia nigra, ventral tegmental area. Acetylcholine: basal forebrain.'),
      B('Noradrenaline: locus coeruleus. Serotonin: raphe nuclei. One slow signal sets a mode.'),
      B('In c09 acetylcholine raises vigilance: a mismatch then makes finer categories.'),
    ] }),
    sc({ id: 'dipole', title: 'Fear and relief', view: VIEW.dipole, pat: 'oosooo', model: 'our toy, as c18 and rf20: I = 1, J = 2, A = B = 1', beats: [
      B('In Grossberg\'s model fear and relief are opponent channels: a gated dipole.', 'gated dipole'),
      B('Both get arousal I = 1; a shock adds J = 2 to fear.'),
      B('Each signal S passes a store that settles at y = AB/(A + S).'),
      B(`Shock on: stores ${DP.y1} and ${DP.y2}; outputs ${DP.onFear} and ${DP.onRelief}: fear wins.`),
      B(`Shock off: both signals 1, stores not yet refilled: relief wins by ${DP.reb}.`),
      B(`The rebound fades as e^(−${DP.decay}t): ${DP.later[0]} at t = 0.5, ${DP.later[1]} at 1.`),
    ] }),
    sc({ id: 'buckets', title: 'A bucket chain to a fountain', view: VIEW.buckets, pat: 'oosooo', model: 'our toy: five steps, α = 0.2, γ = 1', beats: [
      B('Monkeys learn that a light predicts juice; dopamine cells signal the surprise.', 'reward prediction error'),
      B('Before learning they burst at the juice; after it, at the light.'),
      B('Prediction error: δ = r + γ V(next) − V(now).', 'temporal-difference learning'),
      B('Our chain: a light, five steps, juice; after each step V += α δ.'),
      B(`Trial 1: errors ${TD.t1.join(', ')}, all at the juice.`),
      B(`Trial 3: ${TD.t3.join(', ')}: the splash creeps back.`),
    ] }),
    sc({ id: 'transfer', title: 'The splash reaches the gate', view: VIEW.buckets, pat: 'oooooo', model: 'our toy: five steps, α = 0.2, γ = 1', beats: [
      B(`Trial 12: light ${TD.c12}, juice ${TD.r12}. Trial 13: ${TD.c13} against ${TD.r13}.`),
      B(`Trial ${TD.transfer} is the first where the light's error beats the juice's: transfer.`),
      B(`After 200 trials all V = ${TD.v200[0]}: light ${TD.cue200}, juice ${TD.rew200}.`),
      B(`Trial 201, no juice: δ = 0 − V(s₅) = ${TD.omit}, a dip.`),
      B('So the cells report surprise about reward, a teaching signal, not pleasure.'),
      B('Error-driven learning stops once predictions are right; reward-driven would grow forever.'),
    ] }),
    sc({ id: 'teach', title: 'Teach the cue', view: VIEW.buckets, pat: 'oooo', model: 'our hold: the five-step chain, γ = 1', hold: { at: 10.0, id: 'teach' }, beats: [
      B('Your turn: set the learning rate α and a trial number.'),
      B('Find the first trial where the light out-splashes the juice.'),
      B('Any rate but 0.2: the film waits until your trial is right.'),
      B(`Faster rates move it sooner: α 0.05 takes ${V.TRANSFER[0]} trials, α 1 takes ${V.TRANSFER[6]}.`),
    ] }),
    sc({ id: 'clock', title: 'The buckets have no clock', view: VIEW.buckets, pat: 'oosss', model: 'our toys: c20\'s timed filter, c18\'s shares', beats: [
      B('The dip lands on time only because step s₅ marks that moment.'),
      B('Something must know when juice is due; the buckets have no clock (c20).'),
      B(`A timed toy, 12 trials: the burst at the juice falls ${V.SNCV.b1} → ${V.SNCV.b12}.`),
      B(`Juice omitted afterwards: the signal dips to ${V.SNCV.dip} at the due time.`),
      B(`Blocking (c18): cues of strength 3 and 1 share attention ${V.BLOCK[0]} and ${V.BLOCK[1]}.`),
    ] }),
    sc({ id: 'sluice', title: 'A weighted sluice', view: VIEW.sluice, pat: 'oossoo', model: 'our toy: g = [1 − s]⁺, thalamus = [E − 2g]⁺', beats: [
      B('At rest the output nucleus GPi fires, holding the thalamus shut.'),
      B('The striatum inhibits GPi: it silences the silencer. Disinhibition.', 'disinhibition'),
      B('Our toy: g = [1 − s]⁺; the thalamus fires at [E − 2g]⁺.'),
      B('Cortex E and striatum s, each 0 or 1: (0,0), (0,1), (1,0) give 0.'),
      B(`(1,1) gives ${V.GATE[3]}: water passes only with drive and a lifted weight: AND.`),
      B(`Graded: s = 0.5 still gives ${V.GRADED[0]}; s = 0.75 gives ${V.GRADED[1]}.`),
    ] }),
    sc({ id: 'pathways', title: 'Two routes, two signs', view: VIEW.pathways, pat: 'ooooo', beats: [
      B('Two routes run from striatum to thalamus, pushing opposite ways.', 'direct and indirect pathways'),
      B('Direct: striatum ⊣ GPi ⊣ thalamus. Signs (−)(−) = +: it releases.'),
      B('Indirect: striatum ⊣ GPe ⊣ STN → GPi ⊣ thalamus: (−)(−)(+)(−) = −.'),
      B('Classic model: dopamine excites direct-route D1 cells, inhibits indirect-route D2 cells.'),
      B('More dopamine favours release on both counts; less favours holding back.'),
    ] }),
    sc({ id: 'sticks', title: 'Too shut, too open', view: VIEW.sluice, pat: 'oooo', model: 'our toy: g₀ = 1.5 too shut, 0.4 too open', beats: [
      B('Parkinson\'s: nigral dopamine cells die, and the indirect route dominates.'),
      B(`GPi output rises: with g₀ = 1.5, full selection still gives ${V.STUCKV.pd}.`),
      B(`Huntington's chorea: output falls; g₀ = 0.4 lets ${V.STUCKV.hd} through unselected.`),
      B('One gate, two failures; the same gate admits working memory (c19).'),
    ] }),
    sc({ id: 'time', title: 'Clocks of sand', view: VIEW.time, pat: 'oooo', beats: [
      B('A tone, then a puff of air: the eye learns to blink on time.', 'conditioned eyeblink'),
      B('Cells answering the tone at many rates peak at many delays.', 'spectral timing'),
      B('Timing errors grow with the interval timed: a Weber law for time.', 'scalar timing'),
      B('Dive one: graded hourglasses keep the time.'),
    ] }),
    sc({ id: 'space', title: 'Gears of space', view: VIEW.space, pat: 'ooooo', beats: [
      B('In a rat\'s hippocampus a place cell fires in one region of a room.', 'place cell'),
      B('Entorhinal grid cells fire at many places, at the corners of triangles.', 'grid cell'),
      B('Stripes 20 cm apart at 0°, 60° and 120° cross on a hexagonal lattice.', 'hexagonal lattice'),
      B(`Gears of 41, 53, 59 teeth realign after their least common multiple, ${V.LCM.big}.`, 'least common multiple'),
      B('Dive two: chalk stripes and gears find where you are.'),
    ] }),
    sc({ id: 'coda', title: 'The path back', view: VIEW.coda, pat: 'oooooo', beats: [
      B('Looking back: shapes, slopes, sums, a tank filling, and careful strides.'),
      B('Arrows and maps, paths in a plane, an energy that only falls.'),
      B('A switch that snaps, clocks that agree, ink that spreads, cells that share.'),
      B('Chance and surprise, Bayes, thresholds and Weber, chords of pure tones.'),
      B('A leaky tank that fires, stores that empty, rules that converge.'),
      B('An eye, a cortex, two eyes, an ear, and this town of systems.'),
    ] }),
    sc({ id: 'next', title: 'Into the palace', view: VIEW.coda, pat: 'oooo', beats: [
      B('What came first now works together: rates, dynamics, competition, signals, cells.'),
      B('Next, the CMRB palace: c04 and c18 for reward and emotion.'),
      B('c09 for vigilance, c19 for the gate, c20 for timing, c21 for space.'),
      B('The foundations end here.'),
    ] }),
  ],
});

export const INDEX = indexOf(PLAY);

export const CREDIT = Object.freeze({
  text: 'The brain\'s systems, reward prediction errors and temporal-difference learning, the gated dipole, the basal ganglia gate and its pathways in our own words, worked from our own synthesis; S. Herculano-Houzel (2009), The human brain in numbers: a linearly scaled-up primate brain, Frontiers in Human Neuroscience (open on PubMed Central), for 86 billion neurons in the adult male human brain, 69 billion in the cerebellum and 16 billion in the cerebral cortex, counted by isotropic fractionation (Azevedo et al. 2009); W. Schultz (2016), Dopamine reward prediction error coding, Dialogues in Clinical Neuroscience (open on PubMed Central), for the error as the difference between received and predicted reward, the positive response to more reward than predicted, none to a fully predicted reward, a depression when less arrives, the response transferred to the earliest predictive stimulus, and its correspondence with the teaching term of temporal-difference learning, in monkeys above all; J. Lanciego, N. Luquin and J. Obeso (2012), Functional neuroanatomy of the basal ganglia, Cold Spring Harbor Perspectives in Medicine (open on PubMed Central), for the tonic GABAergic output of GPi and SNr, the direct pathway that pauses it and the indirect one through GPe and STN that excites it, D1 receptors on direct and D2 on indirect cells with dopamine exciting the first and inhibiting the second (a scheme they warn not to take for granted physiologically), and dopamine loss shifting the balance toward the indirect circuit; S. Grossberg and D. Kishnan (2018), Neural dynamics of autistic repetitive behaviors and fragile X syndrome, Frontiers in Psychology (open on PubMed Central), for ON and OFF value cells in amygdala and hypothalamus, a tonic arousal input to both, habituative transmitter gates and the relief rebound when a fearful shock is reduced, and the basal ganglia gating behaviour on and off; Wikipedia (CC BY-SA 4.0), Neuromodulation, Basal ganglia, Huntington\'s disease, Cerebellar granule cell; how the shown things are built: Wikipedia (CC BY-SA 4.0), Sluice (a vertical rising plate in a frame, raised by a chain, a worm or a rack, water passing under it).',
  href: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4826767/',
  note: 'No text or figure of Conscious Mind, Resonant Brain is reproduced. Every number on screen is computed by the foundations cores brainmap.js and rf26-film.js and the cmrb cores dipole.js, timing.js, cogem.js and grid.js. Measured, not ours: the neuron counts (adult male human brains), the dopamine responses (monkeys above all), the anatomy of the loops, nuclei and pathways. Ours: the chain of five steps and its rates, the gate\'s weights and the failure toys, the dipole\'s parameters (those of c18 and rf20), the timed filter\'s parameters (those of c20). The brain has physical structure, but no approved three-dimensional probe of it exists (js/core/reason/structure.js lists rubisco, rh and kcsa), so the film opens none: its town, trays, bells, cisterns, buckets, sluice and plates are analogies and diagrams.',
});

export const CAST = Object.freeze([
  part('the systems', 'tollgate', 'stone', 'town',
    'the lock at the centre of the town is the thalamus; every canal loop from cortex through the mill or the clockmaker returns through it', 'stone workshops round a round stone lock basin, stone canals to each door',
    'rf26.town', 'Real systems share work and overlap; one building each is only an aid to memory.'),
  part('fear and relief', 'cistern', 'stone', 'dipole',
    'each cistern\'s water is a transmitter store at y = AB/(A + S): 0.25 for fear under the shock, 0.50 for relief; the balance tilts by S y on each side', 'two stone cisterns cut open at the front, a header pipe, a beam balance between them',
    'rf26.dipole', 'A real store refills over time and the channels compete again downstream; the cisterns show only the levels at two instants.'),
  part('reward prediction', 'bucket', 'wood', 'buckets',
    'each tub\'s water is the value V of its step; the splash over a tub is the error δ there, creeping back one tub a trial', 'five wooden tubs on stone steps between a lantern gate and a fountain',
    'rf26.buckets', 'Buckets assume fixed steps; real time is continuous, and the brain must itself time the reward.'),
  part('the gate', 'sluice gate', 'iron', 'sluice',
    'the iron gate opens by [E − 2g]⁺: water behind it is the cortex\'s drive E, the stone weight on it is GPi\'s g = [1 − s]⁺, the winch is the striatum', 'an iron plate in a wooden frame, a stone weight, a rope over a pulley to a winch',
    'rf26.sluice', 'Real outputs are graded firing rates in recurrent loops, not a weight that is on or off.'),
  part('two routes', 'pulley', 'brass', 'pathways',
    'each rod between plates passes a change on multiplied by its sign; the product of the signs is the route\'s effect on the thalamus', 'stone plates on posts joined by rods, a sign beside each rod',
    'rf26.pathways', 'Real links are not linear and the routes interact; a product of signs holds only for small changes.'),
]);

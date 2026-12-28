/**
 * Film c18 of Conscious Mind, Resonant Brain (book cmrb), "From knowing to feeling": the screenplay (pure data), its index,
 * credit and cast. Plan: docs/rebuild/cmrb-study/01-PALACE-PLAN.md section 4 (c18) and coverage/s5.json; narration in our own
 * words from phase3/ch13.md. Every number is computed in ./c18-values.js from js/core/cmrb (cogem, dipole, gate, c18-feeling);
 * the circuit toys are ours and their scenes carry a model badge.
 *
 *   hearth-house   a stone house: window, hearth over its cistern, table, door: the CogEM macrocircuit (ch13.A.1-A.3)
 *   two-bridges    two paths worn into stone: conditioned reinforcer and incentive learning (ch13.B.1-B.3)
 *   lantern-back   the table carries a lantern back to the window: resonance and motivated blocking (ch13.C.1-C.3)
 *   village-bell   a bell rung over a sleeping village: unblocking and the disconfirming moment (ch13.F.1-F.3)
 *   fear-relief    a brass balance of fear and relief: rebounds, opponent learning, the heterarchy (ch13.M.1-M.3)
 *   tonic-dial     twin cisterns under one tonic dial: the inverted U and clinical states (ch13.Q.1-Q.3)
 *   four-doorways  the house seen by Damasio, Pessoa, LeDoux and a robot; non-conscious emotion (ch13.V.1-V.3)
 *   your-hearth    the hold (pair, sate, shock, flood) and the coda; Figure and Ground
 */
import { indexOf, part } from '../../../dive-kit.js';
import { cam, shots, phoned } from './c18-kit.js';
import { G, A } from '../palettes/kit.js';
import * as V from './c18-values.js';

const { f3 } = V;

/** What a phone shows, caption by caption (c17-kit phonePlan): 'o' the objects (O), 's' the slate (S), or a named frame; each [look, span]
 *  in world units, the slate letters at least 9 px high at 390 px (height x 390 / span). */
const PHONE = {
  'hearth-house': { O: [[-2.4, 0.6, 0], 5.6], S: [[0, 0.6, 0], 8.2], plan: ['o', 'W', 'H', 'T', 'D', 's', 'K'], W: [[-3.3, 0.6, 0], 3.4], H: [[-1.0, 0.0, 0], 3.1], T: [[1.3, 0.1, 0], 2.6], D: [[3.5, 0.4, 0], 2.4], K: [[-2.2, 0.6, 0], 5.0] },
  'two-bridges': { O: [[0, -1.4, -0.9], 8.2], S: [[0, -1.4, -0.9], 8.2], plan: ['o', 'o', 'o', 'o', 'o', 'o', 'o'] },
  'lantern-back': { O: [[-0.6, 0.8, 0], 7.9], S: [[0.6, 2.35, -0.6], 5.8], plan: ['A', 'A', 's', 's', 'B', 'B', 'B', 'B'], A: [[-2.2, 0.0, 0.3], 5.0], B: [[1.6, 0.8, -0.3], 7.4] },
  'village-bell': { O: [[0, 0.4, 0], 6.8], S: [[0, 3.3, -1.35], 6.4], plan: ['o', 's', 's', 'o', 'o', 's'] },
  'fear-relief': { O: [[0, -0.5, 0], 5.6], S: [[0, 2.0, -0.7], 6.4], plan: ['o', 's', 's', 'o', 'o', 's', 'o'] },
  'tonic-dial': { O: [[-0.3, -0.5, 0], 7.2], S: [[0, 2.05, -0.9], 5.8], plan: ['o', 'B', 'o', 's', 's', 'o', 'o'], B: [[0, 1.85, -0.9], 5.6] },
  'four-doorways': { O: [[-3.4, 0.6, 0.5], 7.2], S: [[-1.0, 0.8, 0], 6.8], plan: ['o', 's', 'P', 'L', 's', 's'], P: [[5.0, 0.2, 0.6], 4.6], L: [[-4.4, 0.2, -0.6], 5.0] },
  'your-hearth': { O: [[-0.6, 0.6, 0], 6.2], S: [[-0.6, 0.6, 0], 6.2], plan: ['o', 'o', 'o', 'o', 'o', 'o', 'o'] },
};
const keyed = (play) => ({ ...play, scenes: play.scenes.map((s) => phoned({ ...s, shots: s.shots.map((sh, k) => ({ ...sh, key: `${s.id}#${k}` })) }, PHONE[s.id])) });

export const PLAY = Object.freeze(keyed({
  id: 'c18',
  title: 'From knowing to feeling',
  scenes: [
    {
      id: 'hearth-house', dur: 30, title: 'A house that must be warm to act',
      beats: [
        { at: 0.4, say: 'A category tells bread from stone, never whether bread matters now.' },
        { at: 4.6, say: 'Window: object categories, temporal cortex. Hearth: value categories, the amygdala.', concept: 'CogEM' },
        { at: 8.8, say: 'Under the hearth, a cistern: the hypothalamus, the body\'s hunger and fear.' },
        { at: 13.0, say: 'The table is set only when loaf and glow both reach it: orbitofrontal.' },
        { at: 17.2, say: 'Then the door opens: motor cortex and cerebellum release a learned act.' },
        { at: 21.4, say: 'Barbas, 1995, traced these very paths: sensory cortex, amygdala, orbitofrontal.' },
        { at: 25.6, say: 'Skinner barred inner states; Chomsky\'s grammar had no feeling. Here both meet.' },
      ],
      camera: [cam(0, [-2.6, 0.6, 7.4], [-2.4, 0.2, 0], 6.5), cam(12, [-0.4, 0.7, 9.6], [-0.2, 0.3, 0], 9), cam(22, [0.9, 0.8, 10.6], [0.6, 0.3, 0], 10.5), cam(30, [0.4, 0.9, 11.2], [0.2, 0.3, 0], 11)],
      shots: shots(7),
    },
    {
      id: 'two-bridges', dur: 29, title: 'Two paths worn into stone',
      beats: [
        { at: 0.4, say: 'Before pairing, the bell lights its window and only primes hearth and table.' },
        { at: 4.6, say: `Primed, the table holds ${f3(V.PAIR0.after.ov[0])}, under its threshold 1.2: no act.` },
        { at: 8.8, say: 'Food lights the hearth; window-to-hearth wears deeper: a conditioned reinforcer.', concept: 'conditioned reinforcer and incentive motivation' },
        { at: 13.0, say: 'Hearth and window together set the table; hearth-to-table deepens: incentive.' },
        { at: 17.2, say: `Six pairings: path ${f3(V.PAIR.w[0])}, incentive ${f3(V.PAIR.z[0])}; an unused table fades to ${f3(V.PAIR.z[1])}.` },
        { at: 21.4, say: `Now the bell alone: hearth ${f3(V.PAIR.after.v)}, table ${f3(V.PAIR.after.ov[0])}. The door opens.` },
        { at: 25.6, say: 'A hungry hearth alone primes all its tables: an emotional set.' },
      ],
      camera: [cam(1.6, [0, 7.6, 5.4], [0, -1.6, 0.2], 10.5), cam(15, [0.4, 7.0, 6.0], [0.3, -1.6, 0.2], 10.5), cam(29, [0, 7.6, 5.6], [0, -1.6, 0.2], 10.5)],
      shots: [{ at: 0.4, dur: 0.8, stagger: 0.1, lift: 0.8 }, ...shots(7).slice(1)],
      model: { text: V.PAIR_MODEL, up: 0.86 },
    },
    {
      id: 'lantern-back', dur: 34, title: 'A lantern carried back to the window',
      beats: [
        { at: 0.4, say: 'The set table carries a lantern back to the window: feedback to objects.' },
        { at: 4.6, say: 'Its on-centre brightens the valued loaf; its off-surround shades every rival cue.' },
        { at: 8.8, say: 'Equal inputs share one capacity. At rest: x₁ = (1 + 4x₁)/(3 + 4x₁).' },
        { at: 13.0, say: `So 4x₁² − x₁ − 1 = 0: x₁ = (1+√17)/8 = ${f3(V.BLOCK.x1)}.` },
        { at: 17.2, say: `The rival falls to ${f3(V.BLOCK.x2)}, under 0.25: too faint to learn. Blocked.`, concept: 'blocking and unblocking' },
        { at: 21.4, say: `Without the loop both would sit at ${f3(V.BLOCK0.x1)}, and both would learn.` },
        { at: 25.6, say: 'Held long enough, the loop is a cognitive-emotional resonance: felt and known.', concept: 'cognitive-emotional resonance' },
        { at: 29.8, say: 'CogEM, 1971: conditioning, extinction, blocking, timing and choices under risk.' },
      ],
      camera: [cam(1.6, [-0.8, 0.7, 9.8], [-0.6, 0.3, 0], 10), cam(17, [0.0, 0.8, 10.4], [0.1, 0.4, 0], 10.5), cam(34, [-0.2, 0.8, 10.6], [0, 0.4, 0], 10.5)],
      shots: shots(8),
      model: { text: V.BLOCK_MODEL, up: 0.86 },
    },
    {
      id: 'village-bell', dur: 26, title: 'A bell over a sleeping village',
      beats: [
        { at: 0.4, say: 'Unblocking: after the trained cue, a different shock arrives. The new cue learns.' },
        { at: 4.6, say: `Stronger shock: net ${f3(V.UNBLOCK.up)}, more fear. Weaker: ${f3(V.UNBLOCK.down)}, a relief rebound.` },
        { at: 8.8, say: 'Equally novel, opposite in sign: novelty and sign are separate processes.' },
        { at: 13.0, say: 'The paradox: the cue is gone, already shaded, when the surprise lands.' },
        { at: 17.2, say: 'So the surprise must wake every recent cue at once: nonspecific arousal.' },
        { at: 21.4, say: 'A mismatched learned expectation rings that bell: CogEM 1975, ART 1976.' },
      ],
      camera: [cam(1.6, [0, 2.2, 11.6], [0, 0.2, 0], 11.5), cam(13, [0.6, 3.2, 11.0], [0.4, 0.2, 0], 11.5), cam(26, [0, 3.6, 11.4], [0, 0.4, 0], 11.5)],
      shots: shots(6),
      model: { text: 'our toy: tonic arousal 2, shock 2 changed to 3 or 1, A = B = 1', right: 0.1, up: 0.5 },
    },
    {
      id: 'fear-relief', dur: 29, title: 'Fear and relief on one balance',
      beats: [
        { at: 0.4, say: 'Shock onset weighs the fear pan down: the fear channel of a dipole.' },
        { at: 4.6, say: `Steady fear ${f3(V.DIP_STEADY.on)}. Lift the shock: relief springs up to ${f3(V.DIP_STEADY.rebound)}.` },
        { at: 8.8, say: `It fades: ${f3(V.DIP_LATER[0])} after half a unit, ${f3(V.DIP_LATER[1])} after one.` },
        { at: 13.0, say: 'A cue before the shock learns fear; a cue after its offset, relief.' },
        { at: 17.2, say: 'Rebounds reset us fast: MacKay rings, the waterfall illusion, green after red.' },
        { at: 21.4, say: `Heterarchy: starving, no food; thirsty, water near. ${f3(V.HETER.product[0])} against ${f3(V.HETER.product[1])}: drink.` },
        { at: 25.6, say: 'A spring returns stored energy; the rebound is transmitter spent on one side.' },
      ],
      camera: [cam(1.6, [0, 0.4, 9.4], [0, -0.2, 0], 9.5), cam(15, [0.4, 0.5, 9.0], [0.3, -0.2, 0], 9.5), cam(29, [0, 0.6, 9.6], [0, -0.1, 0], 9.5)],
      shots: shots(7),
      model: { text: 'our toy: A = B = 1, tonic I = 1, shock J = 2 (the book\'s worked case); drives 1 and 0.6', up: 0.86 },
    },
    {
      id: 'tonic-dial', dur: 29, title: 'One dial of tonic arousal',
      beats: [
        { at: 0.4, say: 'One dial feeds tonic arousal to both cisterns; a threshold sits in each channel.' },
        { at: 4.6, say: `ON at I = 0.5, 1, 1.5, 2, 4: ${V.IU.map(f3).join(', ')}.` },
        { at: 8.8, say: 'Too low: a high threshold, yet hyperexcitable above it. Too high: dulled.', concept: 'Inverted U and mental disorders' },
        { at: 13.0, say: `For J = 4: underaroused ${f3(V.IU_ROWS[0].on[4])}, moderate ${f3(V.IU_ROWS[1].on[4])}, overaroused ${f3(V.IU_ROWS[2].on[4])}.` },
        { at: 17.2, say: 'Underarousal fits autism\'s uneven responses; overarousal, schizophrenia\'s flat affect.' },
        { at: 21.4, say: `ADHD: raising I to 1.5 tames J = 4: ${f3(V.IU_ROWS[0].on[4])} → ${f3(V.IU_ROWS[1].on[4])}.` },
        { at: 25.6, say: 'One dial is not a disorder: arousal is one possible cause among many.' },
      ],
      camera: [cam(1.6, [0, 0.6, 10.4], [0, 0.1, 0], 10.5), cam(15, [0.3, 0.6, 10.0], [0.2, 0.2, 0], 10.5), cam(29, [0, 0.7, 10.4], [0, 0.2, 0], 10.5)],
      shots: shots(7),
      model: { text: 'f(w) = [w − 1]⁺, A = B = 1, J = 1 (the synthesis\'s worked toy)', up: 0.86 },
    },
    {
      id: 'four-doorways', dur: 26, title: 'One house, four doorways',
      beats: [
        { at: 0.4, say: 'Damasio\'s map of object X is the object category; his proto-self, the hearth.' },
        { at: 4.6, say: 'His second-order map is the table; his enhanced map, the lit window.' },
        { at: 8.8, say: 'Pessoa: competition at perception and at execution, the two stages that block.' },
        { at: 13.0, say: 'LeDoux\'s survival circuits; MAVIN, a robot that conditioned like an animal.' },
        { at: 17.2, say: 'A flicker that never sends light back to the window stays non-conscious.' },
        { at: 21.4, say: 'A dull amygdala starves prefrontal cortex: hypofrontal, in autism and schizophrenia.' },
      ],
      camera: [cam(1.6, [-3.0, 1.4, 12.8], [-0.4, 0.2, 0], 13), cam(9, [3.0, 1.6, 12.8], [0.4, 0.2, 0], 13), cam(17, [0, 1.8, 14.0], [0, 0.3, 0], 13.5), cam(26, [0, 2.0, 14.4], [0, 0.3, 0], 14)],
      shots: shots(6),
    },
    {
      id: 'your-hearth', dur: 29, title: 'Your turn at the hearth',
      beats: [
        { at: 0.4, say: 'Your turn: pair the bell with food, sate the hunger, shock, then flood.' },
        { at: 4.6, say: 'Twin cisterns: the gated dipole, derived from the transmitter law in a dive.', concept: 'gated dipole derived' },
        { at: 8.8, say: 'A flood flips the rested side only when ΔI exceeds A: a novelty rebound.', concept: 'novelty rebound' },
        { at: 13.0, say: 'A recurrent dipole, READ, keeps feelings for years and forgets them actively.', concept: 'READ circuit' },
        { at: 17.2, say: 'Recalled, a fear softens like warm wax: reconsolidation, a window for change.', concept: 'reconsolidation' },
        { at: 21.4, say: 'Figure: so a bell is worth only what a hungry hearth lends it?' },
        { at: 25.6, say: 'Ground: and one loop both feels it and knows its cause. Next: c19.' },
      ],
      camera: [cam(1.6, [0.6, 0.8, 11.0], [0.6, 0.3, 0], 11), cam(29, [0.6, 0.9, 11.4], [0.6, 0.3, 0], 11)],
      shots: shots(5),
      model: { text: 'our toys: a pairing net; a gated dipole with I = 1, A = B = 1', up: 0.86 },
      hold: { at: 3.4, id: 'hearth' },
    },
  ],
}));

export const INDEX = indexOf(PLAY);

export const CREDIT = Object.freeze({
  text: 'After Stephen Grossberg, Conscious Mind, Resonant Brain (2021), Chapter 13; on Wikipedia, amygdala, orbitofrontal cortex and classical conditioning (CC BY-SA 4.0)',
  href: 'https://en.wikipedia.org/wiki/Classical_conditioning',
  note: 'Our own words and drawings; no text or figure of the book is reproduced. The outstar, transmitter and dipole laws and their worked cases are the book\'s; every circuit toy (pairing, the blocking loop, the hold) is ours and labelled so; every number is computed by js/core/cmrb (cogem, dipole, gate, c18-feeling).',
});

/** The film's own anchors (concrete nouns in the lexicon), beside the station palette. */
export const ANCHORS = G('Lamps, bells and paths', A('lantern', 'a lamp carried back to light one thing and shade the rest'), A('bell', 'one ring heard by every house at once'), A('path', 'a way worn deeper each time both ends are used'));

export const CAST = Object.freeze([
  part('the CogEM loop', 'hearth', 'fire', 'hearth-house',
    'the value category: its warmth reaches the table only with the window\'s loaf, and the act waits for both', 'a hearth whose glow must meet the loaf at the table before the door opens',
    'c18.hearth-house', 'Additional hearths for thirst and fear appear, competing for the table: a real brain has several drives and learned, not fixed, rooms.'),
  part('conditioned reinforcer and incentive learning', 'path', 'chalk', 'two-bridges',
    'the object-to-value and value-to-object-value weights, growing while both ends are active', 'two paths worn into stone by traffic between glowing rooms',
    'c18.two-bridges', 'Pathways carry weights that also shrink where tables stay dark, unlike worn stone, which only ever deepens.'),
  part('motivated attentional blocking', 'lantern', 'brass', 'lantern-back',
    'object-value feedback to object categories: a modulatory on-centre that amplifies the valued cue and an off-surround that shades rivals', 'a lantern carried from the table back to the window',
    'c18.lantern-back', 'In an empty window the lantern lights nothing: top-down feedback only primes, and shade here is active competition, not missing light.'),
  part('nonspecific arousal at the disconfirming moment', 'bell', 'brass', 'village-bell',
    'an unexpected outcome arousing every recently active cue at once, whatever its sign', 'a bell heard by every house of a sleeping village',
    'c18.village-bell', 'A watchman chooses to ring; arousal follows automatically from a mismatch, as a scale that tips by itself.'),
  part('opponent fear and relief', 'balance', 'brass', 'fear-relief',
    'the gated dipole: shock weighs fear down, its offset springs relief up for a while', 'a brass balance with fear and relief pans',
    'c18.fear-relief', 'Springs store mechanical energy and return it; the rebound comes from transmitter used up more on one side.'),
  part('the inverted U of arousal', 'cistern', 'water', 'tonic-dial',
    'tonic arousal feeding both habituative gates through a threshold signal', 'twin cisterns under one tonic inflow dial',
    'c18.tonic-dial', 'A clinical condition is not one dial; arousal is offered as one cause among many, and water is conserved while transmitter is made and destroyed.'),
]);

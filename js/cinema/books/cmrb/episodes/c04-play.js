/**
 * Film c04 of Conscious Mind, Resonant Brain (book cmrb), "Feeling's first circuits: conditioning and the gated dipole":
 * the screenplay (pure data), its index, credit and cast. Plan: docs/rebuild/cmrb-study/01-PALACE-PLAN.md section 4 (c04)
 * and coverage/s1.json; narration in our own words from phase3/ch01.md (ch01.H-O) and ch13.md. Every number in a caption
 * is computed (./c04-values.js); our own models and parameters are labelled on screen.
 *
 *   bell-meal      a dining room: bell, honey, wallpaper; the CS-US link learned, the wallpaper never (ch01.H)
 *   blocking       lanterns on a shelf and a gust: blocking, unblocking, STM after offset, nonspecific arousal (ch01.I)
 *   relief         a brass balance driven by the dipole's own output: fear, relief, frustration, extinction (ch01.J)
 *   cistern        one habituative gate, derived step by step, then the step response (ch01.M.2 steps 1-2; ch13.N)
 *   twin-cisterns  the gated dipole: ON = A²BJ/(...), rebound = ABIJ/(...), ratio I/A, decay (ch01.M)
 *   arousal        the arousal-step rebound and the slip of Figure 13.33 crossed through beside the truth (ch13.P)
 *   canals         drives and cues: hierarchy against heterarchy, dessert, the multiplication caveat (ch01.N)
 *   inverted-u     the pump organ: threshold before the gate, the Golden Mean and the Inverted U (ch01.O)
 *   coda           Figure and Ground; next station
 */
import { indexOf } from '../../../dive-kit.js';
import { phonedAt } from './c04-parts.js';
import { part } from '../../../dive-kit.js';
import { f3, GATE_STEP, DIP_STEADY, NOVEL_BIG, NOVEL_SMALL, SLIP_TRUE, SLIP_PRINTED, CHANNELS, HETER, DESSERT, DESSERT_HETER, IU, IU_LEVELS } from './c04-values.js';

const at = (t, pos, look, span = 9) => ({ at: t, pos, look, span });
const [u25, u50, u100] = IU_LEVELS;
const n1 = (x) => String(Math.round(x * 10) / 10);

/** Shot keys as the kit names them (scene#k), so the contract can read each shot's formation. */
const keyed = (play) => ({ ...play, scenes: play.scenes.map((s) => ({ ...s, shots: s.shots.map((sh, k) => ({ ...sh, key: `${s.id}#${k}` })) })) });

export const PLAY = Object.freeze(keyed({
  id: 'c04',
  title: 'Feeling\'s first circuits: conditioning and the gated dipole',
  scenes: [
    {
      id: 'bell-meal', dur: 28, title: 'A bell, a meal and the wallpaper',
      beats: [
        { at: 0.4, say: 'Cognition learns what happens; emotion learns what matters for our goals.' },
        { at: 4.6, say: 'A bell rings, then honey comes: the meal brings saliva unlearned.', concept: 'classical conditioning' },
        { at: 9.4, say: 'The meal is the US, saliva its UR; the bell is the CS.' },
        { at: 14.0, say: 'After pairings the bell alone brings a CR: part of the UR, not all.' },
        { at: 18.6, say: 'The wallpaper is there between meals too: it predicts nothing, so stays unlearned.' },
        { at: 23.4, say: 'CogEM\'s resonance binds knowing, feeling, wanting and doing to the bell.' },
      ],
      camera: phonedAt([at(0, [0.2, 1.2, 10.4], [0, 0.2, 0], 9.5), at(14, [0.6, 0.8, 9.6], [0.2, 0.1, 0], 9), at(28, [0.0, 1.0, 9.8], [0.1, 0.4, 0], 9)], [[0, [0.1, 0.6, 0], 7.2]]),
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 14.2, dur: 1.6, stagger: 0.3 }, { at: 23.6, dur: 2.0, stagger: 0.4, lift: 0.5 }],
      model: { text: 'our model of learning: weights move only by surprise', up: 0.86 },
    },
    {
      id: 'blocking', dur: 30, title: 'Lanterns and a gust',
      beats: [
        { at: 0.4, say: 'Pair a buzzer with a shock until the buzzer alone brings fear.' },
        { at: 4.8, say: 'Add a light before the same shock: the light is never learned.', concept: 'blocking and unblocking' },
        { at: 9.6, say: 'It predicts nothing new: it is blocked, like the wallpaper.' },
        { at: 13.6, say: 'Make the shock larger and the light is feared; smaller, it brings relief.' },
        { at: 18.4, say: 'So the light was held in short-term memory after it went out.' },
        { at: 22.6, say: 'At the mismatch nobody knows which cue failed: arousal reaches them all.' },
        { at: 26.6, say: 'The gust only resets and searches; matching the new outcome picks the cue.' },
      ],
      camera: phonedAt([at(2, [-1.8, 1.4, 10.4], [-1.9, 0.8, 0], 9.6), at(16, [-2.0, 1.2, 10.0], [-1.9, 0.8, 0], 9.6), at(30, [-2.1, 1.3, 10.2], [-2.0, 0.8, 0], 9.6)], [[0, [-1.7, 0.8, 0], 6.4]]),
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 5.0, dur: 1.6, stagger: 0.3 }, { at: 13.8, dur: 1.4, stagger: 0.3 }, { at: 16.4, dur: 1.4, stagger: 0.3 }, { at: 22.8, dur: 1.6, stagger: 0.4, lift: 0.4 }],
      model: { text: 'our model: learning only from surprise', up: 0.86 },
    },
    {
      id: 'relief', dur: 26, title: 'Fear, relief and the balance',
      beats: [
        { at: 0.4, say: 'The same surprise, shock up or shock down, teaches fear or relief.' },
        { at: 4.8, say: 'So novelty and feeling differ: cognition and emotion are distinct.' },
        { at: 9.2, say: 'Lift the stone: the beam swings past level into relief, then settles.', concept: 'antagonistic rebound' },
        { at: 13.6, say: 'Withdrawn reward swings it the other way: frustration. Both rebounds are brief.' },
        { at: 18.0, say: 'Repeated relief cancels learned fear: extinction. Then exploring is free again.' },
        { at: 22.0, say: 'Preferences shift too: the peak shift dive goes deeper.', concept: 'peak shift' },
      ],
      camera: phonedAt([at(2, [0.2, 1.3, 9.8], [0.2, 0.7, 0], 9), at(26, [0.6, 1.5, 9.6], [0.3, 0.7, 0], 9)], [[0, [0, 0.8, 0], 5.6], [18.7, [0, 0.8, 0], 7.6]]),
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 18.2, dur: 1.6, stagger: 0.3 }],
    },
    {
      id: 'cistern', dur: 30, title: 'One cistern: the habituative gate',
      beats: [
        { at: 0.4, say: 'One channel\'s transmitter: a cistern a spring refills and use drains.', concept: 'habituative transmitter' },
        { at: 5.0, say: 'Its law: production toward B at rate A, minus use S times y.' },
        { at: 9.0, say: 'Set the change to zero: production balances use.' },
        { at: 12.6, say: 'Solve for the level: y* = AB/(A+S), lower as the signal grows.' },
        { at: 16.4, say: 'Yet the wheel\'s turning, T = S·y*, still rises with S.' },
        { at: 20.2, say: `Step S from 1 to 3: T leaps to ${f3(GATE_STEP.overshoot)}, then sinks to ${f3(GATE_STEP.habituated)}.` },
        { at: 24.6, say: `Back to 1: T dips to ${f3(GATE_STEP.undershoot)}, then recovers. Overshoot, habituation, undershoot.` },
      ],
      camera: phonedAt([at(2, [0.4, 1.6, 10.0], [0.4, 0.2, 0], 9.5), at(18, [0.4, 1.4, 9.6], [0.4, 0.2, 0], 9.5), at(30, [0.1, 1.6, 9.4], [0.3, 0.0, 0], 9)], [[0, [-2.15, 0.3, 0], 4.3], [5.7, [2.45, 1.0, 0], 4.7], [17.1, [-2.15, 0.5, 0], 4.3], [20.9, [2.45, 0.0, 0], 4.7]]),
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 9.2, dur: 1.2, stagger: 0.2 }, { at: 12.8, dur: 1.2, stagger: 0.2 }, { at: 16.6, dur: 1.2, stagger: 0.2 }],
    },
    {
      id: 'twin-cisterns', dur: 38, title: 'Twin cisterns: the gated dipole',
      beats: [
        { at: 0.4, say: 'Two cisterns, two wheels pushing one beam: the gated dipole.', concept: 'gated dipole' },
        { at: 4.6, say: 'Tonic arousal I feeds both channels; the phasic input J feeds ON.' },
        { at: 9.0, say: 'While J flows, ON minus OFF is T(I+J) minus T(I).' },
        { at: 13.0, say: 'Over one denominator the cross terms cancel: A²BJ over the product.' },
        { at: 17.2, say: 'Shut J off: equal inputs now, but the ON cistern is still low.' },
        { at: 21.4, say: 'OFF wins by I times the gap in levels: the rebound.' },
        { at: 25.6, say: `Here ON is ${f3(DIP_STEADY.on)} and the rebound ${f3(DIP_STEADY.rebound)}: their ratio is I/A.` },
        { at: 29.8, say: 'As the ON cistern refills, relief fades by e^−1.5 per unit time.' },
        { at: 34.0, say: 'Water is kept; transmitter is made and destroyed. No wheel has a flywheel.' },
      ],
      camera: phonedAt([at(2, [0.0, 1.2, 10.6], [0.0, 0.3, 0], 10), at(20, [0.0, 1.0, 10.2], [0.0, 0.3, 0], 10), at(38, [0.3, 1.2, 10.4], [0.0, 0.3, 0], 10)], [[0, [-0.28, 0.2, 0], 8.5]]),
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 9.2, dur: 1.2, stagger: 0.2 }, { at: 13.2, dur: 1.2, stagger: 0.2 }, { at: 21.6, dur: 1.2, stagger: 0.2 }, { at: 25.8, dur: 1.2, stagger: 0.2 }],
      hold: { at: 36.0, id: 'dipole' },
    },
    {
      id: 'arousal', dur: 26, title: 'A jump in arousal, and a printed slip',
      beats: [
        { at: 0.4, say: 'A rebound also follows a sudden jump in arousal, J still on.' },
        { at: 5.0, say: 'With f(w) = Cw, a rebound needs CΔI > A.' },
        { at: 9.4, say: `ΔI = 2 gives ${f3(NOVEL_BIG)}; ΔI = 0.5 gives ${f3(NOVEL_SMALL)}: no rebound.` },
        { at: 14.0, say: 'The book\'s general formula, Figure 13.33, swaps a signal and its gate.' },
        { at: 18.4, say: `Its numerator gives ${f3(SLIP_PRINTED)} where the true rebound is ${f3(SLIP_TRUE)}.` },
        { at: 22.4, say: 'Checked case: A=2, B=1, I=1, J=2, ΔI=3.' },
      ],
      camera: phonedAt([at(2, [0.2, 1.1, 10.4], [0.2, 0.3, 0], 10), at(26, [0.6, 1.0, 10.0], [0.6, 0.4, 0], 9.5)], [[0, [-0.28, 0.2, 0], 8.5], [14.7, [-2.6, 1.4, 0], 5.0], [23.1, [2.6, 1.4, 0], 5.0]]),
      shots: [{ at: 0.4, dur: 2.4, stagger: 0.5, lift: 0.6 }, { at: 14.2, dur: 1.4, stagger: 0.3 }, { at: 18.6, dur: 1.2, stagger: 0.2 }],
    },
    {
      id: 'canals', dur: 26, title: 'Two canals and a lock',
      beats: [
        { at: 0.4, say: 'Drives such as hunger and sex are internal inputs; satiety opposes them.', concept: 'drives and satiety' },
        { at: 4.8, say: `Hunger ${n1(CHANNELS[0].drive)} with food in view; sex drive ${n1(CHANNELS[1].drive)} with no partner.` },
        { at: 9.2, say: 'Hierarchy: drives compete first. Sex wins, hunger is silenced, nothing happens.' },
        { at: 13.6, say: `Heterarchy: each drive joins its cue first; ${n1(HETER.scores[0])} beats ${n1(HETER.scores[1])}, so we eat.` },
        { at: 18.0, say: `Dessert: hunger ${n1(DESSERT[0].drive)} plus a fresh cue ${n1(DESSERT[0].cue)} makes ${n1(DESSERT_HETER.scores[0])}, and still wins.` },
        { at: 22.0, say: 'Real circuits may multiply; then a drive of zero lets no cue act.' },
      ],
      camera: [at(2, [0.0, 6.4, 6.6], [0.0, -1.6, 0.2], 9.5), at(26, [0.4, 6.0, 7.0], [0.0, -1.6, 0.3], 9.5)],
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 13.8, dur: 1.6, stagger: 0.3 }, { at: 18.2, dur: 1.4, stagger: 0.3 }],
    },
    {
      id: 'inverted-u', dur: 32, title: 'The pump organ: the Inverted U',
      beats: [
        { at: 0.4, say: 'How strong should arousal be? A pump organ\'s bellows set it.' },
        { at: 4.6, say: 'The threshold sits in each channel, before its gate: f(w) = [w − Γ]⁺.' },
        { at: 9.0, say: 'Underaroused: a key must press past Γ − I, then the note blares.' },
        { at: 13.4, say: 'Overaroused: any key sounds, but faintly; arousal fills the denominator.' },
        { at: 17.8, say: `At J = ${IU.J}: ${f3(u25.on)}, then ${f3(u50.on)} at I = Γ, then ${f3(u100.on)}.` },
        { at: 22.4, say: 'The Golden Mean: an Inverted U, depressed at both ends in different ways.', concept: 'Golden Mean and Inverted U' },
        { at: 26.8, say: 'Underarousal is proposed for ADHD, overarousal for schizophrenia; stimulants raise arousal toward the mean.' },
      ],
      camera: phonedAt([at(2, [0.2, 1.0, 10.4], [0.2, 0.3, 0], 10), at(16, [0.4, 0.9, 10.0], [0.4, 0.3, 0], 10), at(32, [0.6, 1.0, 10.0], [0.6, 0.3, 0], 10)], [[0, [-3.0, -0.2, 0], 4.0], [4.6, [1.78, 0.7, 0], 5.6]]),
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 9.2, dur: 1.4, stagger: 0.3 }, { at: 17.6, dur: 1.4, stagger: 0.3 }],
      model: { text: 'our parameters: A = B = 1, Γ = 0.5', up: 0.86 },
    },
    {
      id: 'coda', dur: 18, title: 'Figure and Ground',
      beats: [
        { at: 0.4, say: 'Figure: so feeling is a tired channel losing to a rested one?' },
        { at: 5.0, say: 'Ground: a change, not a level, tips the beam; arousal does the rest.' },
        { at: 10.0, say: 'Figure: and too little or too much arousal both dull it.' },
        { at: 13.6, say: 'Next: c05, constructing reality: boundaries, surfaces and painters.' },
      ],
      camera: phonedAt([at(2, [0.0, 1.0, 10.0], [0.0, 0.0, 0], 9), at(18, [0.0, 1.4, 11.0], [0.0, 0.2, 0], 9.5)], [[0, [-0.28, 0.0, 0], 8.5]]),
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }],
    },
  ],
}));

export const INDEX = indexOf(PLAY);

export const CREDIT = Object.freeze({
  text: 'After Stephen Grossberg, Conscious Mind, Resonant Brain (2021), Chapters 1 and 13; on Wikipedia, classical conditioning (CC BY-SA 4.0)',
  href: 'https://en.wikipedia.org/wiki/Classical_conditioning',
  note: 'Our own words and drawings; no text or figure of the book is reproduced. Every number is computed by js/core/cmrb (gate, dipole, gauss, c04-learning); the learning rule, the organ\'s Γ and J and the canal sums are labelled as our models.',
});

export const CAST = Object.freeze([
  part('the habituative transmitter gate', 'cistern', 'water', 'twin-cisterns',
    'the transmitter level y, produced toward B at rate A and used up by the signal S', 'the water in a cistern: a spring refills it, the drain to the wheel empties it',
    'c04.twin-cisterns', 'Water is conserved, but transmitter is made and destroyed: the spring is production and the drain inactivation, not a flow that arrives somewhere.'),
  part('opponent ON and OFF channels', 'water wheel', 'iron', 'twin-cisterns',
    'the gated signals T1 = S1·y1 and T2 = S2·y2, subtracted by opponent competition', 'two iron wheels turned by their cisterns, pushing one beam from opposite ends',
    'c04.twin-cisterns-opponent', 'Wheels keep spinning by momentum; the channels have none, so the beam turns back the instant the gated signals cross.'),
  part('an antagonistic rebound', 'balance', 'brass', 'relief',
    'the net output of the dipole: fear while the shock lasts, relief just after it ends', 'a brass balance whose beam tips to fear with the stone and past level to relief when it is lifted',
    'c04.relief', 'A real beam swings past level by inertia; here the swing is the dipole\'s computed output, caused by a tired fear transmitter.'),
  part('blocking and unblocking', 'lantern', 'fire', 'blocking',
    'how strongly each stored cue predicts the outcome', 'how brightly each lantern on the shelf burns',
    'c04.blocking', 'The gust only resets and searches; which lantern ends up blazing is decided by matching against the new outcome, a second step.'),
  part('the Inverted U of arousal', 'bellows', 'brass', 'inverted-u',
    'tonic arousal I, which divides the response twice in the denominator', 'the bellows pressure of a pump organ: too weak needs a hard press, too strong drowns every key',
    'c04.inverted-u', 'Overarousal is not a hiss of noise: it divides the response by depleting transmitter, so the outlet narrows rather than roars.'),
  part('the conditioned stimulus', 'bell', 'brass', 'bell-meal',
    'a cue that reliably precedes the meal, learned as its predictor', 'a brass bell rung before each meal, joined to the table by a rod as it is learned',
    'c04.bell-meal', 'A real bell is just heard; the learned link is not a rod but a weight in a synapse, and the CR is only part of the UR.'),
  part('the sensory-drive heterarchy', 'canal', 'water', 'canals',
    'a drive and its cue combined into one motivational sum, competing at a single gate', 'a reservoir and a side stream joined into one canal before the lock',
    'c04.canals', 'Real drive and cue may combine by multiplying, not adding, so a drive of zero lets no cue act at all.'),
]);

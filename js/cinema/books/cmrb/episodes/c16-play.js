/**
 * Film c16 of Conscious Mind, Resonant Brain (book cmrb), "Reaching, hearing and speaking": the screenplay (pure data), its
 * index, credit and cast. Plan: docs/rebuild/cmrb-study/01-PALACE-PLAN.md section 4 (c16) and coverage/s5.json; narration in
 * our own words from phase3/ch12.md (ch12.A-D, K, L, O). Every number in a caption is computed (./c16-values.js).
 *
 *   delta           one sound splits at a stone: ventral what, dorsal where; the invariants hearing must build (ch12.A)
 *   babble          chalk marks and threads: circular reactions for reaching and for speaking (ch12.B)
 *   bow             target, present position, the difference wire; the population vote (ch12.C)
 *   yoke            sledges on one drum: synergy, synchrony and speed derived step by step; the hold (ch12.D)
 *   continuity      a gold thread through snow: the continuity illusion and our resonance toy (ch12.K)
 *   harmonic-sieve  beads on a log tray and brass sieves: pitch, the missing fundamental, the pitch shift (ch12.L)
 *   tug-of-war      a rope between two ears: ITD, the opponent code, stream-shroud resonance (ch12.O)
 *   coda            Figure and Ground; next station
 */
import { indexOf, part } from '../../../dive-kit.js';
import * as V from './c16-values.js';
import { phonedAt } from './c04-parts.js';

const { f0, f1, f2, f3 } = V;
const at = (t, pos, look, span = 10) => ({ at: t, pos, look, span });
/** Each scene's camera starts where the last one ended and flies to its own first view by 3.5 s (no jumps between scenes). */
const chain = (scenes) => scenes.map((s, i) => {
  if (i === 0) return s; const last = scenes[i - 1].camera.at(-1); const [first, ...rest] = s.camera;
  return { ...s, camera: [{ ...last, at: 0 }, { ...first, at: Math.max(first.at, 3.5) }, ...rest] };
});
const keyed = (play) => ({ ...play, scenes: chain(play.scenes).map((s) => ({ ...s, shots: s.shots.map((sh, k) => ({ ...sh, key: `${s.id}#${k}` })) })) });
const vec = (v) => `(${v.map((x) => V.mn(x, x % 1 === 0 ? 0 : 1)).join(', ')})`;

export const PLAY = Object.freeze(keyed({
  id: 'c16',
  title: 'Reaching, hearing and speaking',
  scenes: [
    {
      id: 'delta', dur: 28, title: 'A river at a stone',
      beats: [
        { at: 0.4, say: 'One sound leaves A1 and splits, like a river at a stone.' },
        { at: 4.6, say: 'Ventral arm: to anterior temporal cortex. What is it? Sound to meaning.' },
        { at: 8.8, say: 'Dorsal arm: to posterior parietal cortex. Where is it? Sound to action.' },
        { at: 13.0, say: 'Meaning must not care who speaks, or how fast: speaker normalisation.', concept: 'speaker normalisation' },
        { at: 17.2, say: 'Yet who spoke, and how fast, are kept in a parallel code.' },
        { at: 21.4, say: 'Each arm gets a full copy; a river would halve its water.' },
        { at: 24.8, say: 'Hearing has fewer data than seeing: sounds never stand still.' },
      ],
      camera: phonedAt([at(0, [0.0, 4.6, 7.4], [0.0, -1.0, -0.4], 10.5), at(12, [-1.2, 3.4, 8.2], [-0.8, -0.6, 0], 10.5), at(28, [1.0, 3.2, 8.4], [0.6, -0.5, 0], 10.5)], [[0, [0, -1.4, -1.0], 6.0], [4.6, [-2.9, -1.2, 0.2], 4.0], [8.8, [2.9, -0.9, 0.0], 4.0], [13.2, [0, -0.6, -3.4], 5.8], [21.4, [0, -1.4, -0.6], 6.4]]),
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 13.2, dur: 1.4, stagger: 0.3 }, { at: 21.6, dur: 1.2, stagger: 0.3 }],
    },
    {
      id: 'babble', dur: 28, title: 'Chalk on a slate',
      beats: [
        { at: 0.4, say: 'A baby\'s arm babbles: random reaches that nobody asked for.', concept: 'circular reactions' },
        { at: 4.6, say: 'The eyes follow the hand: seen and done are active together.' },
        { at: 8.8, say: 'Threads tighten both ways, hand to eye and eye to hand.' },
        { at: 13.0, say: 'Babbled sounds are heard too: commands and sounds learn each other.' },
        { at: 17.2, say: 'Later, a look reads out the reach; a gate releases it.' },
        { at: 21.4, say: 'The frame grows for years: the threads must keep re-tightening.' },
        { at: 24.8, say: 'And sound arrives in head coordinates, not on a slate.' },
      ],
      camera: phonedAt([at(0, [-0.6, 1.4, 9.6], [-0.6, 0.2, 0], 10), at(14, [0.6, 1.8, 9.4], [0.4, 0.2, 0], 10), at(28, [0.0, 1.4, 9.8], [0.0, 0.2, 0], 10)], [[0, [-2.5, 0.6, -0.2], 4.6], [13.0, [2.6, 0.5, 0], 4.4], [17.2, [-2.1, 0.4, -0.2], 4.8], [21.4, [-2.5, 0.6, -0.2], 5.0], [24.8, [2.6, 0.6, 0], 4.6]]),
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 13.2, dur: 1.4, stagger: 0.3 }, { at: 17.4, dur: 1.2, stagger: 0.3 }, { at: 21.6, dur: 1.2, stagger: 0.3 }],
    },
    {
      id: 'bow', dur: 34, title: 'A bow and its wire',
      beats: [
        { at: 0.4, say: 'Three vectors run a reach: target T, present position P, difference D.', concept: 'VITE and difference vectors' },
        { at: 4.6, say: 'D = T − P, muscle by muscle: how far, and which way.' },
        { at: 8.8, say: `${vec(V.BOW_T)} − ${vec(V.BOW_P)} = ${vec(V.BOW_D)}.` },
        { at: 13.0, say: 'Contract, hold, relax. P is read from the outflow: an efference copy.' },
        { at: 17.2, say: 'One motor cell fires for many directions; the population votes.' },
        { at: 21.4, say: `Rates 1, 0.5, 0.5 at 0°, 120°, 240°: length ${f2(V.POP3.length)}, along ${f2(V.POP3.angleDeg)}°.` },
        { at: 25.6, say: `Eight cosine cells, movement ${V.MOVE8}°: the vote says ${f2(V.POP8.angleDeg)}°.` },
        { at: 29.8, say: 'At T = P the wire goes slack: a Where match silences.' },
      ],
      camera: phonedAt([at(0, [0.0, 1.2, 9.8], [0.0, 0.2, 0], 10), at(16, [-0.4, 1.6, 9.6], [-0.2, 0.3, 0], 10), at(34, [0.4, 1.4, 9.8], [0.2, 0.2, 0], 10)], [[0, [-0.6, -0.9, 0.8], 7.2], [4.6, [2.0, 1.25, -1.5], 4.2], [13.0, [-3.0, -0.6, 0.8], 4.4], [18.8, [-1.8, 0.9, -1.2], 3.8], [29.8, [3.0, 0.0, 0.2], 4.4]]),
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 17.4, dur: 1.4, stagger: 0.3 }, { at: 25.8, dur: 1.2, stagger: 0.3 }],
    },
    {
      id: 'yoke', dur: 42, title: 'Sledges on one drum',
      beats: [
        { at: 0.4, say: 'A GO signal G multiplies D; P adds up the product.', concept: 'synergy, synchrony and speed' },
        { at: 4.6, say: 'dP_i/dt = G(t)[T_i − P_i]+: rectified, since cells cannot fire below zero.' },
        { at: 8.8, say: 'Write x_i = T_i − P_i, the distance left; then dx_i/dt = −G x_i.' },
        { at: 13.0, say: 'Divide by x_i: d(ln x_i)/dt = −G, the same for every joint.' },
        { at: 17.2, say: 'Integrate: x_i(t) = x_i(0) e^(−S), S the area under G.' },
        { at: 21.4, say: `With G = 1, at ln 2 tracks 1 and 3 leave ${f2(V.SYNC[0])}, ${f2(V.SYNC[1])}.` },
        { at: 25.6, say: 'Turn the drum faster: kG makes S into kS, same straight path.' },
        { at: 29.8, say: 'G = 0: D primed, nothing moves. G picks the effector: motor equivalence.', concept: 'motor equivalence' },
        { at: 34.0, say: 'No yoke binds the sledges: only the shared drum speed, a signal.' },
        { at: 37.6, say: 'Your turn: set the tracks and the GO signal.' },
      ],
      camera: phonedAt([at(0, [0.4, 2.6, 8.0], [0.4, -0.5, -0.6], 9.5), at(20, [0.0, 2.4, 8.3], [0.2, -0.4, -0.6], 9.5), at(42, [0.4, 2.6, 8.0], [0.4, -0.5, -0.6], 9.5)], [[0, [0.6, -1.6, 0], 6.4], [4.6, [0.5, -1.2, -2.7], 4.6], [21.4, [0.6, -1.6, 0], 6.4]]),
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 4.8, dur: 0.8, stagger: 0.2 }, { at: 9.0, dur: 0.8, stagger: 0.2 }, { at: 13.2, dur: 0.8, stagger: 0.2 }, { at: 17.4, dur: 0.8, stagger: 0.2 }, { at: 21.6, dur: 0.8, stagger: 0.2 }, { at: 25.8, dur: 0.8, stagger: 0.2 }, { at: 34.2, dur: 0.8, stagger: 0.2 }],
      model: { text: `our toy: G = g t, V follows T − P at once; g = ${V.YOKE_G}`, up: 0.86 },
      hold: { at: 40.6, id: 'yoke' },
    },
    {
      id: 'continuity', dur: 34, title: 'A thread through snow',
      beats: [
        { at: 0.4, say: 'Many voices share one room: sorting them is auditory scene analysis.', concept: 'auditory scene analysis' },
        { at: 4.6, say: 'Tone, noise, tone: the tone is heard right through the noise.' },
        { at: 8.8, say: 'Tone, then noise alone: the tone is heard to stop.' },
        { at: 13.0, say: 'Tone, silence, tone: the silence is heard. The noise was needed.' },
        { at: 17.2, say: 'Inputs agree until the second tone: what follows decides what was heard.' },
        { at: 21.4, say: `Our toy reaches 0.8 in ${f2(V.BUILD08)} from scratch, ${f2(V.REBOOST)} when re-lit.` },
        { at: 25.6, say: `Noise holds the resonance ${f2(V.HOLD_N)}; silence only ${f2(V.HOLD_S)}: nothing to select.` },
        { at: 29.8, say: 'In the snow, gold is chosen from flakes: no hidden thread.' },
      ],
      camera: phonedAt([at(0, [0.0, 1.0, 10.2], [0.0, 0.1, 0], 10.5), at(17, [0.4, 1.2, 10.0], [0.2, 0.1, 0], 10.5), at(34, [0.0, 1.0, 10.2], [0.0, 0.1, 0], 10.5)], [[0, [-2.1, 0.4, 0.1], 5.6], [17.2, [2.85, 0.35, -0.4], 4.4], [29.8, [-2.0, 0.9, 0.1], 4.2]]),
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 17.4, dur: 1.2, stagger: 0.3 }, { at: 30.0, dur: 1.2, stagger: 0.3 }],
      model: { text: 'our toy: dr/dt = −4r + b(1 − r)(1 + 30r²), θ = 0.5', up: 0.86 },
    },
    {
      id: 'harmonic-sieve', dur: 34, title: 'Beads and sieves',
      beats: [
        { at: 0.4, say: 'Pitch puts a sound low to high, computed from all its harmonics.', concept: 'pitch (SPINET)' },
        { at: 4.6, say: `220 Hz: harmonics 220, 440, 660 sit at 0, 1, ${f3(V.H220.log2[2])} octaves.` },
        { at: 8.8, say: `Gaps ${V.H220.gaps.map(f3).join(', ')} shrink, yet repeat for every pitch on a log axis.` },
        { at: 13.0, say: 'SPINET: filter bank, log spectrum, then harmonic sieves compete.' },
        { at: 17.2, say: `The 220 sieve catches most: score ${f2(V.SCORES_FULL[2])}, pitch ${f1(V.SIEVE_FULL.pitch)} Hz.` },
        { at: 21.4, say: `Take 220 away: 440, 660, 880 still give ${f1(V.SIEVE_MISS.pitch)} Hz.` },
        { at: 25.6, say: `Shift by 20 Hz: 1020, 1120, 1220 give ${f1(V.DEBOER.pitch)} Hz; our sieve ${f1(V.SIEVE_SHIFT.pitch)}.` },
        { at: 29.8, say: 'Real sieves are fixed; pitch sieves are learned, then held by ART.' },
      ],
      camera: phonedAt([at(0, [0.0, 2.2, 9.6], [0.0, 0.0, 0], 10.5), at(17, [0.4, 2.0, 9.6], [0.2, 0.1, 0], 10.5), at(34, [0.0, 2.2, 9.6], [0.0, 0.0, 0], 10.5)], [[0, [0.2, 0.0, 0], 9.8], [4.6, [0, 2.25, -1.4], 5.4], [8.8, [-0.6, -0.4, 0], 5.4], [17.2, [1.2, 0.1, 0], 7.6], [21.4, [0.4, 0.0, 0], 6.0], [25.6, [1.0, 0.1, 0], 7.0], [29.8, [0.3, 0.3, 0], 9.6]]),
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 21.6, dur: 1.2, stagger: 0.3 }, { at: 25.8, dur: 1.2, stagger: 0.3 }, { at: 30.0, dur: 1.2, stagger: 0.3 }],
      model: { text: 'our sieve: tolerance 0.03 octave, weights n^(−1/2)', up: 0.86 },
    },
    {
      id: 'tug-of-war', dur: 33, title: 'A rope between two ears',
      beats: [
        { at: 0.4, say: 'Where is a sound? It reaches the nearer ear first, and louder.' },
        { at: 4.6, say: `A 0.2 m path at 343 m/s: an ITD of ${f3(V.ITD_MS)} ms.` },
        { at: 8.8, say: `Phase is unambiguous below ${f0(V.PHASE_HZ)} Hz: ITD rules low, ILD high.` },
        { at: 13.0, say: 'No map of auditory space: two opponent populations tuned to ITD.' },
        { at: 17.2, say: 'The knot sits at their balance; a second stream ties its own.' },
        { at: 21.4, say: 'Space and attention resonate: a stream-shroud resonance, heard consciously.', concept: 'stream-shroud resonance' },
        { at: 25.6, say: 'It synchronises with the pitch-and-timbre resonance: heard and recognised together.' },
        { at: 29.6, say: 'Lose the What resonance: heard, not recognised. Auditory agnosia.' },
      ],
      camera: phonedAt([at(0, [0.0, 3.6, 8.6], [0.0, -0.3, -0.6], 10.5), at(16, [0.5, 3.3, 8.8], [0.2, -0.3, -0.6], 10.5), at(33, [0.0, 3.6, 8.6], [0.0, -0.3, -0.6], 10.5)], [[0, [0, -0.9, 0], 6.4], [4.6, [0, 0.2, -2.6], 6.0], [13.0, [0, -1.0, -0.4], 6.4]]),
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 13.2, dur: 1.2, stagger: 0.3 }, { at: 17.4, dur: 1.2, stagger: 0.3 }],
      model: { text: `our opponent code: width ${V.ITD_S} ms; Woodworth's head`, up: 0.86 },
    },
    {
      id: 'coda', dur: 20, title: 'Figure and Ground',
      beats: [
        { at: 0.4, say: 'Figure: so reaching and hearing borrow one design?' },
        { at: 4.6, say: 'Ground: differences that fall silent for action; resonance for what is heard.' },
        { at: 8.8, say: 'Figure: and the voice is reached like a hand?' },
        { at: 13.0, say: 'Ground: babble first, then imitate. The dives go deeper.' },
        { at: 16.6, say: 'Next: c17, working memory, numbers and chunks.' },
      ],
      camera: phonedAt([at(0, [0.0, 1.6, 10.4], [0.0, 0.2, 0], 10), at(20, [0.0, 1.2, 11.0], [0.0, 0.3, 0], 10)], [[0, [0, 0.5, -0.2], 7.4]]),
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }],
    },
  ],
}));

export const INDEX = indexOf(PLAY);

export const CREDIT = Object.freeze({
  text: 'After Stephen Grossberg, Conscious Mind, Resonant Brain (2021), Chapter 12; on Wikipedia, Auditory scene analysis and Missing fundamental (CC BY-SA 4.0)',
  href: 'https://en.wikipedia.org/wiki/Auditory_scene_analysis',
  note: 'Our own words and drawings; no text or figure of the book is reproduced. The book prints only D = T − P and G[D]+; the VITE equations are Bullock and Grossberg (1988), Woodworth\'s ITD is external, and the resonance toy, the sieve tolerance and the opponent width are ours. Every number is computed by js/core/cmrb (motor, audio, c16-toys).',
});

export const CAST = Object.freeze([
  part('the difference vector', 'bow', 'brass', 'bow',
    'D_i = T_i − P_i per muscle; the movement is the population vote Σ r_k (cos φ_k, sin φ_k)', 'a brass wire strung from the arrow tip to the target post, its length the distance left, with iron vanes voting behind',
    'c16.bow', 'At contact the wire drops slack and the scene dims: a Where match silences, while a What match rings louder.'),
  part('synergy, synchrony and speed', 'yoke', 'wood', 'yoke',
    'dP_i/dt = G(t)[T_i − P_i]+ gives x_i(t) = x_i(0) e^(−S(t)): one fraction for every joint, any G only changes when', 'sledges on tracks of different length pulled home together by one drum, a timber yoke across their ropes',
    'c16.yoke', 'A timber yoke appears and is struck out: there is no coupling, only the shared drum speed, a signal.'),
  part('the continuity illusion', 'thread', 'thread', 'continuity',
    'a resonance built by the tone and sustained by noise in its band outlasts a short noise but not silence', 'a gold thread through a snowdrift, felt whole only when its far end is pulled in time',
    'c16.continuity', 'Inside the snow the gold is drawn as selected flakes turning gold: the tone is chosen from the noise, not hidden in it.'),
  part('harmonic sieve for pitch', 'sieve', 'glass', 'harmonic-sieve',
    'the pitch cell whose harmonic template catches most spectral energy on a log axis wins', 'glass beads on a log-spaced glass tray caught by brass sieves with holes at harmonic spacing',
    'c16.harmonic-sieve', 'A lid clamps the winning sieve: pitch templates are learned and stabilised by ART, never fixed like brass.'),
  part('stream-shroud resonance', 'rope', 'thread', 'tug-of-war',
    'two opponent populations tuned to interaural time difference; direction is their balance, not a place on a map', 'a rope between two ear posts whose knot slides toward the side the sound tugs first',
    'c16.tug-of-war', 'A grid map fades in and is crossed out: no map, only the rope\'s balance.'),
]);

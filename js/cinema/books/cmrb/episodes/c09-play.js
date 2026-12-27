/**
 * Film c09 of Conscious Mind, Resonant Brain (book cmrb), "Learning categories: the ART cycle": the screenplay (pure data),
 * its index, credit and cast. Plan: docs/rebuild/cmrb-study/01-PALACE-PLAN.md section 4 (c09) and coverage/s3.json;
 * narration in our own words from phase3/ch05.md (ch05.K-V). Every number in a caption is computed (./c09-values.js).
 *
 *   seals         wax tablets under a candle: the instar and outstar laws, the gate, passive decay, Hebb (ch05.K)
 *   dot-product   iron vanes in a smoke-marked wind: T_j = S·z_j, the winner turns into the wind (ch05.L)
 *   mercury-cups  a fixed measure of mercury in cups: normalisation and the four pump laws (ch05.M)
 *   reseal        a signet ring pressed on a rough impression: expectation, critical features, resonance (ch05.O)
 *   cycle         a locksmith's door with a sand balance alarm: Figure 5.19 a to d, the letter D searching (ch05.P)
 *   crier         a watchman's bell heard by every office: complementary ignorance, Sufficient Reason, ERPs (ch05.Q)
 *   vigilance     the alarm balance with a sliding fulcrum, derived step by step; the hold (ch05.V)
 *   coda          Figure and Ground: friends who change, acetylcholine; next station
 */
import { indexOf, part } from '../../../dive-kit.js';
import * as V from './c09-values.js';

const { f2, f3, sg, vec } = V;
const at = (t, pos, look, span = 9.5) => ({ at: t, pos, look, span });
const lerp3 = (a, b, s) => a.map((x, i) => x + (b[i] - x) * s);
/**
 * Camera keys with a phone framing: frames [[t, { look, span } | null], ...] sorted by t. A key is added at each frame time
 * (on the line between the film's keys), and every key carries the framing of the last frame at or before it (desktop ignores it).
 */
export const phoned = (keys, frames) => [...new Set([...keys.map((k) => k.at), ...frames.map(([t]) => t)])].sort((a, b) => a - b).map((t) => {
  let k = keys.find((x) => x.at === t);
  if (!k) { const i = keys.findIndex((x) => x.at > t); const a = keys[i - 1]; const b = keys[i]; const u = (t - a.at) / (b.at - a.at); k = { at: t, pos: lerp3(a.pos, b.pos, u), look: lerp3(a.look, b.look, u), span: a.span + (b.span - a.span) * u }; }
  const fr = frames.filter(([ft]) => ft <= t).pop(); return fr?.[1] ? { ...k, phone: fr[1] } : k;
});
/** Phone framings that change between captions: [[t, { look, span }], ...] -> frames for phoned, each change eased over the
 *  0.8 s before t (t about 0.7 s after the caption that needs the new framing, so no caption sits halfway). */
export const cuts = (fr) => fr.flatMap(([t, v], i) => (i ? [[Math.round((t - 0.8) * 100) / 100, fr[i - 1][1]], [t, v]] : [[t, v]]));
export const fr = (look, span) => ({ look, span });
const T1 = V.TUNE.map((s) => s.T);
const BALANCE = { look: [-0.4, 0.6, 0], span: 5.0 }; const GONG = { look: [1.2, 0.3, 0], span: 6.0 }; const LETTERS = { look: [-1.0, 0.5, 0], span: 6.4 }; const TOWER = { look: [2.8, -0.1, 0], span: 3.6 };
const VANE1 = { look: [-3.1, 0, 0], span: 3.9 }; const VANES = { look: [0.4, 0.1, 0], span: 7.4 };

const keyed = (play) => ({ ...play, scenes: play.scenes.map((s) => ({ ...s, shots: s.shots.map((sh, k) => ({ ...sh, key: `${s.id}#${k}` })) })) });

export const PLAY = Object.freeze(keyed({
  id: 'c09',
  title: 'Learning categories: the ART cycle',
  scenes: [
    {
      id: 'seals', dur: 34.6, title: 'Wax under a candle',
      beats: [
        { at: 0.4, say: 'Each feature cell fans out to many categories; each category fans in.' },
        { at: 4.6, say: 'Learning sits at the synapse, where a feature\'s signal meets a category.' },
        { at: 8.8, say: 'Instar law: dz/dt = f_j [h_i − z]. The category opens the gate.', concept: 'instar and outstar learning' },
        { at: 13.2, say: `Candle lit for ${V.LIT} units: the wax climbs to ${vec(V.Z_LIT)}.` },
        { at: 17.6, say: 'Candle out: the sand shifts, and the wax keeps its shape.' },
        { at: 21.8, say: `Passive decay would forget while idle: ${vec(V.Z_DECAY)}.` },
        { at: 26.0, say: 'Outstar: one sampling cell learns the pattern across many: an expectation.' },
        { at: 30.2, say: 'Growth alone saturates; matching a pattern needs traces that rise and fall.' },
      ],
      camera: [at(0, [-0.6, 0.9, 9.6], [-0.6, -0.1, 0], 9.5), at(18, [-1.0, 1.2, 9.2], [-0.8, -0.2, 0], 9.5), at(34.6, [0.4, 0.9, 9.6], [0.4, -0.1, 0], 9.5)],
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 9.0, dur: 1.4, stagger: 0.3 }, { at: 17.8, dur: 1.4, stagger: 0.3 }, { at: 26.2, dur: 1.6, stagger: 0.3 }],
      model: { text: 'our signals h = (0.8, 0.6, 0), start 0.2, gate 1 for 3 units', up: 0.86 },
    },
    {
      id: 'dot-product', dur: 32, title: 'Vanes in the wind',
      beats: [
        { at: 0.4, say: 'A category adds its gated inputs: T_j = Σ S_k z_kj.', concept: 'adaptive filter as a dot product' },
        { at: 4.6, say: 'That is a dot product, |S| |z_j| cos θ_j.' },
        { at: 8.8, say: 'Vanes of equal length: the most parallel one catches most wind.' },
        { at: 13.0, say: `S = ${vec(V.S, 1)}: T = ${V.CHOICE.T.map(f2).join(', ')}. Vane 1 rings.` },
        { at: 17.4, say: `Only the winner learns: z₁ swings halfway, T₁ rises to ${f2(T1[1])}.` },
        { at: 21.8, say: `Gust by gust T₁ = ${f3(T1[2])}, ${f3(T1[3])}, ${f3(T1[4])}: z₁ turns into the wind.` },
        { at: 26.0, say: 'Before learning, weights are small and random: early winners are chance.' },
        { at: 29.4, say: 'Competitive learning alone can drift: new inputs may recode old ones.', concept: 'competitive learning and its instability' },
      ],
      // phone: the wind and vane 1 while the caption is about them; all three vanes when it compares them
      camera: phoned([at(0, [0.0, 1.6, 10.0], [0.0, 0.2, 0], 9.5), at(16, [1.2, 2.2, 9.0], [0.2, 0.2, 0], 9.5), at(32, [0.0, 1.6, 10.0], [0.0, 0.2, 0], 9.5)],
        [[0, VANE1], [8.4, VANE1], [9.2, VANES], [12.6, VANES], [13.4, VANE1], [25.6, VANE1], [26.4, VANES]]),
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 13.2, dur: 1.2, stagger: 0.3 }, { at: 17.6, dur: 1.2, stagger: 0.3 }],
      model: { text: 'our vectors and rate 0.5, three dimensions for many', up: 0.86 },
    },
    {
      id: 'mercury-cups', dur: 34, title: 'A fixed measure of mercury',
      beats: [
        { at: 0.4, say: 'Inputs too small to drive learning must first be amplified.' },
        { at: 4.6, say: 'A shunting on-centre off-surround network bounds its total: normalisation.' },
        { at: 9.0, say: `Inputs 1, 2, 3, 4: x = ${f2(V.FF.x[0])} … ${f2(V.FF.x[3])}, total ${f3(V.FF.total)}.` },
        { at: 13.4, say: `Ten times the input: total ${f3(V.FF10.total)}; ratios stay 1:2:3:4.` },
        { at: 17.8, say: 'With feedback each cup pumps itself: the signal function decides what stays.' },
        { at: 22.2, say: 'Linear keeps the ratios; slower flattens them; faster leaves one winner.' },
        { at: 26.6, say: `Sigmoid: three cups stored at ${f2(V.RUNS[3].x[0])}, the faint one quenched.` },
        { at: 31.0, say: 'In spiking cells the sigmoid emerges, shaped by acetylcholine.' },
      ],
      camera: [at(0, [0.0, 2.2, 9.6], [0.0, -0.4, 0], 9.5), at(17, [0.0, 2.6, 9.2], [0.0, -0.5, 0], 10), at(34, [0.0, 2.2, 9.6], [0.0, -0.4, 0], 10)],
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 13.6, dur: 1.2, stagger: 0.3 }, { at: 18.0, dur: 1.6, stagger: 0.3 }],
      model: { text: 'our run: A = 0.1, B = 1, start 0.30, 0.25, 0.20, 0.05', up: 0.86 },
    },
    {
      id: 'reseal', dur: 33, title: 'A ring pressed into wax',
      beats: [
        { at: 0.4, say: 'The winning category is a hypothesis; it reads its expectation back down.' },
        { at: 4.6, say: 'Top-down signals of every active category add up into the expectation.' },
        { at: 8.8, say: 'Matching keeps only features the prototype confirms: the critical features.' },
        { at: 13.0, say: `C meets the A-and-B prototype: ${V.A.size(V.C_STAR)} of ${V.A.size(V.letter('C'))} features match, ${f3(V.C_MATCH)}.` },
        { at: 17.4, say: 'Good enough: features and category excite each other. Resonance, then learning.' },
        { at: 21.8, say: `A 20 ms reset moves a 100 ms trace ${V.pc(V.RESET_SHARE)}%; 300 ms, ${V.pc(V.RESON_SHARE)}%.` },
        { at: 26.2, say: 'A new category starts with every top-down weight on, then is trimmed.' },
        { at: 30.0, say: 'Resonance may hold still or oscillate; each feature keeps its rank.' },
      ],
      camera: [at(0, [0.0, 1.2, 10.0], [0.0, 0.2, 0], 9.5), at(17, [0.8, 1.6, 9.4], [0.4, 0.2, 0], 9.5), at(33, [0.0, 1.2, 10.0], [0.0, 0.2, 0], 9.5)],
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 9.0, dur: 1.4, stagger: 0.3 }, { at: 17.6, dur: 1.2, stagger: 0.3 }, { at: 26.4, dur: 1.4, stagger: 0.3 }],
      model: { text: 'our 5 × 5 letters; ART 1 at ρ = 0.5; τ = 100 ms', up: 0.86 },
    },
    {
      id: 'cycle', dur: 36, title: 'A locksmith\'s door',
      beats: [
        { at: 0.4, say: '(a) Input I sets pattern X at F1 and, in parallel, excites A.', concept: 'the ART cycle' },
        { at: 4.8, say: 'X inhibits A feature for feature, so A stays quiet. X chooses Y.' },
        { at: 9.2, say: '(b) Y reads out prototype V; matching leaves X* where I and V agree.' },
        { at: 13.6, say: '(c) If ρ|I| − |X*| > 0, A fires; Y is reset.' },
        { at: 18.0, say: '(d) X returns, Y stays off, and a new category Y* is chosen.' },
        { at: 22.4, say: `D at ρ 0.8: the B-C key fits ${f3(V.D_STEP.resets[0].match)}, reset; A's ${f3(V.D_STEP.resets[1].match)}, reset.` },
        { at: 26.8, say: 'No key fits, so a blank key is cut: a new category begins.' },
        { at: 31.2, say: 'A self-organising production system: its rules are discovered, not programmed.' },
      ],
      camera: [at(0, [0.0, 1.0, 10.4], [0.0, 0.2, 0], 10), at(18, [-0.8, 1.4, 9.8], [-0.2, 0.2, 0], 10), at(36, [0.4, 1.0, 10.2], [0.0, 0.2, 0], 10)],
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 9.4, dur: 1.2, stagger: 0.3 }, { at: 13.8, dur: 1.2, stagger: 0.3 }, { at: 18.2, dur: 1.2, stagger: 0.3 }, { at: 27.0, dur: 1.2, stagger: 0.3 }],
      model: { text: 'our letters A to D; ART 1 at ρ = 0.8, α = 0.5', up: 0.86 },
    },
    {
      id: 'crier', dur: 30, title: 'The watchman\'s bell',
      beats: [
        { at: 0.4, say: 'The attentional system knows how input is categorised, not whether rightly.', concept: 'attentional and orienting systems' },
        { at: 4.8, say: 'The orienting system knows an error happened, not which category caused it.' },
        { at: 9.2, say: 'Sufficient Reason: with no cause to favour one cell, arousal reaches all.' },
        { at: 13.6, say: `Active dipole: arousal rebounds OFF to ${f2(V.REBOUND_ACTIVE)}; an idle dipole: ${f2(V.REBOUND_IDLE)}.` },
        { at: 18.0, say: 'Nonspecific arousal, selective reset: only the habituated active categories fall.' },
        { at: 22.4, say: 'A processing negativity marks a match; the N200 marks mismatch arousal.' },
        { at: 26.0, say: 'In oddball tasks: P120 for mismatch, N200 arousal, P300 reset.' },
      ],
      // phone: the watchman's tower while the caption is about the orienting system
      camera: phoned([at(0, [0.0, 1.2, 10.0], [0.0, 0.1, 0], 10), at(15, [0.6, 1.4, 9.6], [0.2, 0.0, 0], 10), at(30, [0.0, 1.2, 10.0], [0.0, 0.1, 0], 10)], [[0, null], [4.4, null], [5.0, TOWER], [13.2, TOWER], [13.8, null]]),
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 9.4, dur: 1.4, stagger: 0.3 }, { at: 22.6, dur: 1.2, stagger: 0.3 }],
      model: { text: 'our dipole: I = 1, J = 1, arousal +2, A = B = 1', up: 0.86 },
    },
    {
      id: 'vigilance', dur: 35, title: 'The alarm balance',
      beats: [
        { at: 0.4, say: 'Vigilance lives where all of I excites and all of X* inhibits.', concept: 'vigilance and match tracking' },
        { at: 4.6, say: 'Net input to A: ρ|I| − |X*|. At most zero means resonance.' },
        { at: 8.8, say: 'Divide by |I|: search exactly when ρ exceeds the match ratio.' },
        { at: 13.0, say: `|I| = 10, |X*| = 7: ρ ${V.VIG[0].rho} gives ${sg(V.VIG[0].net)}; ρ ${f2(V.VIG[1].rho)} gives ${f2(V.VIG[1].net)}.` },
        { at: 17.4, say: `ρ ${V.VIG[2].rho} gives ${sg(V.VIG[2].net)}: the beam tips, the gong sounds, search.` },
        { at: 21.8, say: `E against prototype F: 9 of 11, ${f3(V.EF_MATCH)}. ρ 0.80 lumps them; 0.85 splits.` },
        { at: 26.2, say: 'ART 1 learns letters; ARTMAP lifts ρ just past a wrong match.', concept: 'ART 1 and ARTMAP' },
        { at: 30.4, say: 'Your turn: slide the fulcrum and feed our letters.' },
      ],
      // phone: the alarm balance (the slate's formula is read from the captions)
      camera: phoned([at(0, [0.0, 1.2, 10.4], [0.0, 0.2, 0], 10), at(17, [0.6, 1.4, 9.8], [0.2, 0.1, 0], 10), at(35, [0.0, 1.2, 10.4], [0.0, 0.2, 0], 10)], [[0, BALANCE], [17.2, BALANCE], [17.8, GONG], [21.6, GONG], [22.2, LETTERS], [26.0, LETTERS], [26.6, BALANCE]]),
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 4.8, dur: 1.0, stagger: 0.2 }, { at: 9.0, dur: 1.0, stagger: 0.2 }, { at: 13.2, dur: 1.0, stagger: 0.2 }, { at: 22.0, dur: 1.2, stagger: 0.3 }, { at: 30.6, dur: 1.2, stagger: 0.3 }],
      model: { text: 'our counts 10 and 7; our E and F on 5 × 3', up: 0.86 },
      hold: { at: 34.0, id: 'alarm-balance' },
    },
    {
      id: 'coda', dur: 22, title: 'Figure and Ground',
      beats: [
        { at: 0.4, say: 'Figure: so a friend who grows a beard forces a new category?' },
        { at: 4.6, say: 'Ground: only if the match falls below vigilance. Usually we refine him.' },
        { at: 8.8, say: 'Figure: and what sets vigilance in a brain?' },
        { at: 13.0, say: 'Ground: acetylcholine from the nucleus basalis; SMART traces it through layers.', concept: 'SMART and acetylcholine' },
        { at: 17.6, say: 'Next: c10, conscious seeing and invariant recognition.' },
      ],
      camera: [at(0, [0.0, 1.0, 10.0], [0.0, 0.2, 0], 9.5), at(22, [0.0, 1.4, 11.0], [0.0, 0.3, 0], 10)],
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }],
    },
  ],
}));

export const INDEX = indexOf(PLAY);

export const CREDIT = Object.freeze({
  text: 'After Stephen Grossberg, Conscious Mind, Resonant Brain (2021), Chapter 5; on Wikipedia, Adaptive resonance theory (CC BY-SA 4.0)',
  href: 'https://en.wikipedia.org/wiki/Adaptive_resonance_theory',
  note: 'Our own words and drawings; no text or figure of the book is reproduced. Every number is computed by js/core/cmrb (art, learn, shunting, signal, dipole, c09-art); our letters, vectors and parameters are labelled as our models.',
});

export const CAST = Object.freeze([
  part('instar and outstar learning', 'wax seal', 'wax', 'seals',
    'a trace z that moves toward its signal h only while the gate f is open: z(t) = h + (z0 − h)e^(−ft); shut, it stays', 'wax tablets that soften and creep toward the height of their sand piles only while the candle burns',
    'c09.seals', 'Weights are not moved by heat but by correlated activity, and the multiplication by signals happens in transmission, not in the wax.'),
  part('the dot product choice', 'weathervane', 'iron', 'dot-product',
    'T_j = S·z_j = |S||z_j| cos θ_j; the winner tunes z ← z + r(S − z) and its T grows', 'iron vanes catching a smoke-marked wind by how squarely they face it; the one that rings swings halfway in',
    'c09.dot-product', 'In the brain the vector has hundreds of components and a recurrent network, not a bell, picks the winner.'),
  part('contrast enhancement and normalisation', 'mercury', 'mercury', 'mercury-cups',
    'x_i = B I_i/(A + I): ratios kept, total below B; feedback with a signal function f decides what is stored', 'a fixed measure of mercury shared among glass cups, each pumping into itself',
    'c09.mercury-cups', 'In real cells the bound comes from membrane saturation and the off-surround, not from a fixed amount of fluid.'),
  part('critical features and resonance', 'signet ring', 'gold', 'reseal',
    'the prototype read out top-down keeps X* = I ∧ w; a good enough match resonates and the prototype becomes X*', 'a gold signet ring pressed on a rough impression, kept only where ring and impression agree',
    'c09.reseal', 'A real prototype is a learned pattern of weights, not a rigid ring, and resonance is a network state, not a press.'),
  part('the ART search cycle', 'lock', 'iron', 'cycle',
    'categories tried in order of choice T_j, each reset when ρ|I| − |X*| > 0, until one resonates or a new one is made', 'keys tried in a lock, refused ones hung aside, a blank key cut when none fits',
    'c09.cycle', 'Keys are not tried in a queue by a hand: the freed activity flows to the next category, and fit is graded.'),
  part('nonspecific arousal, selective reset', 'bell', 'brass', 'crier',
    'one arousal step reaches every gated dipole; only habituated active ones rebound', 'a watchman\'s bell heard in every office; only offices working on a file drop it',
    'c09.crier', 'No clerk or watchman knows anything; the selective drop is an antagonistic rebound in habituated gated dipoles.'),
  part('vigilance', 'fulcrum', 'brass', 'vigilance',
    'net input ρ|I| − |X*|: resonance iff ≤ 0, search iff ρ > |X*|/|I|', 'an alarm balance with sand on the long arm and stones on the other, its fulcrum slid by ρ',
    'c09.vigilance', 'ρ is a gain on synapses into the orienting system, set chemically, not a moving fulcrum; counts are features only for binary inputs.'),
]);

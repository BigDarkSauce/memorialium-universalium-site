/**
 * Deep dive rf25d1 of the CMRB foundations (book cmrbf), "Where the sound is" (plan section 4, rf25 dive 1; coverage/s6.json
 * ch25.D.1-D.3), branching from rf25's scene `space`. A rope bridge stands for Jeffress's delay lines: two pulses leave the
 * banks, the left one first when the sound comes from the left, and the lantern where they meet burns (bridge); a stone plate cut
 * as a head carries Woodworth's derivation (head); two ears' waves on a slate show where phase stops telling time (phase); the
 * bridge again for the evidence in owls and mammals (evidence). Measured values and their species are labelled; the narration is ours.
 */
import { makeDive, indexOf, part } from '../../../dive-kit.js';
import { set, lab, win, floor, txt, TOP, RB, detX, deckY, pulses, bridge, lanterns, pulseBeads, headPlate, HP, waveStrips, WS } from './rf25-kit2.js';
import { slate } from './rf25-kit.js';
import { sc, B, T5, T6 } from './rf25-play.js';
import { beatOf, say, onSlate } from './rf25-sets.js';
import * as V from './rf25-values.js';

export { PROOFS } from './rf25-rigor.js';
const fmt = V.fmt; const IT = V.ITD;
const fr = (look, span) => Object.freeze({ look, span });
const VIEWS = Object.freeze({
  bridge: { o: fr([-1.65, -0.9, 0], 5.6), ow: 6.6 },
  head: { o: fr([-1.65, -0.5, 0], 4.4), ow: 6.2 },
  phase: { o: fr([-1.6, -0.75, 0], 5.0), ow: 6.4 },
});

export const PLAY = Object.freeze({
  id: 'rf25d1',
  title: 'Where the sound is',
  scenes: [
    sc({ id: 'bridge', title: 'Pulses on a rope bridge', view: VIEWS.bridge, pat: 'oosso', model: 'Jeffress\'s scheme as our toy: seven detectors, 0.1 ms a step', beats: [
      B('A sound from the left reaches the left ear first.', 'interaural time difference'),
      B(`A path 0.2 m longer to the right ear: 0.2/343 = ${IT.path} ms later.`),
      B('Two delay lines run opposite ways past a row of detectors.', 'Jeffress model'),
      B('A detector fires only when both pulses arrive together: [a + b − 1.5]⁺.'),
      B(`Left 0.2 ms early: gaps ${V.JEF.gaps.slice(2, 6).join(', ')} … ms; the fifth fires.`),
    ] }),
    sc({ id: 'head', title: 'A head cut in stone', view: VIEWS.head, pat: 'oooos', model: 'Woodworth\'s rigid sphere, r = 8.75 cm, c = 343 m/s', beats: [
      B('Take the head as a sphere, ears opposite; a far source sends flat wavefronts.'),
      B('The near ear stands r sin θ ahead of the plane through the centre.'),
      B('To the far ear it grazes the head, then creeps an arc r θ.'),
      B(`ITD = r(θ + sin θ)/c: ${IT.w30} ms at 30°, ${IT.w90} ms at 90°.`),
      B(`High tones only; low ones see 3r sin θ/c, ${IT.low90} ms at 90°.`),
    ] }),
    sc({ id: 'phase', title: 'When phase lies', view: VIEWS.phase, pat: 'oooso', model: 'pure tones; the ITD of a 0.2 m path', beats: [
      B('A pure tone gives each ear only a phase; its lead: 2π f ITD.'),
      B('A lead past half a cycle looks just like a lag.'),
      B(`Clear while f < 1/(2 ITD): ${IT.lim} Hz at ${IT.path} ms, ${IT.lim90} at ${IT.w90}.`),
      B('High tones are placed by the head\'s shadow, a level difference: duplex theory.', 'duplex theory'),
      B('In people, fine timing stops helping near 1.45 to 1.5 kHz.'),
    ] }),
    sc({ id: 'evidence', title: 'Owls and mammals', view: VIEWS.bridge, pat: 'ooooo', model: 'the bridge is a model, not a description', beats: [
      B('Barn owls: delay lines and maps of time difference are found.'),
      B('Mammals compare the ears in the medial superior olive, to microseconds.'),
      B('But maps there are disputed; gerbil cells often peak outside the natural range.'),
      B('Fast inhibition may shift them so the steep slope, not the peak, tells direction.'),
      B('c16 turns the difference into a place on a strip map, by competition.'),
    ] }),
  ],
});
export const INDEX = indexOf(PLAY);
const sl = (sid, l) => onSlate(PLAY, sid, l);

// ---- the sets ---------------------------------------------------------------------------------------------------------------------
const CYCLE = 3.4;
/** The time difference the bridge plays at moment l (ms; > 0: from the left) and the cycle phase. */
export const bridgeITD = (l) => (beatOf(l, T5) === 0 ? 0.2 : 0.2);
export function bridgeState(l, itd = bridgeITD(l)) {
  const b = beatOf(l, T5); const tau = (l - T5[b]) % CYCLE; const p = pulses(tau, itd); const lit = p.met ? [V.F.jeffress(itd, RB.n, 0.1).winner] : [];
  return { p, lit };
}
const bridgeSet = set('br', (l) => {
  const b = beatOf(l, T5); const { p, lit } = bridgeState(l);
  return [
    floor('br-floor'), ...bridge('br-bg'), ...lanterns('br-ln', lit), ...pulseBeads('br-pu', p),
    ...(sl('bridge', l) ? [] : [say('br-r0', b >= 4 ? 'the fifth lantern, one step right of centre' : b >= 2 ? 'left pulse leaves 0.2 ms early' : 'left bank: left ear · right bank: right ear', [-1.65, TOP + 1.85, -0.4], { h: 0.16 })]),
    ...(sl('bridge', l) ? [] : [say('br-bl', 'left ear', [RB.x0 + 0.6, TOP + 1.5, 0.2], { h: 0.15, ink: 'chalk' }), say('br-brt', 'right ear', [RB.x1 - 0.6, TOP + 1.5, 0.2], { h: 0.15, ink: 'chalk' })]),
    ...slate('br-pf', l, T5, [[2, 'left delay: 0, 0.1, … 0.6 ms'], [2, 'right delay: 0.6, 0.5, … 0 ms'], [3, 'AND: [a + b − 1.5]⁺'], [3, `0,0 0,1 1,0 1,1 → ${V.JEF.and.join(', ')}`]], { pos: [2.95, -0.55, -0.35] }),
  ];
});

/** The direction θ the head scene shows at moment l (radians from the front toward the right ear). */
export const headTheta = (l) => { const b = beatOf(l, T5); if (b <= 2) return (50 * Math.PI) / 180; if (b === 3) return ((l - T5[3]) < 1.7 ? 30 : 90) * (Math.PI / 180); return Math.PI / 2; };
const headSet = set('hd', (l) => {
  const b = beatOf(l, T5); const th = headTheta(l); const w = V.A.woodworth(th);
  return [
    floor('hd-floor'), ...headPlate('hd-pl', th, b === 0 ? 0 : b === 1 ? 1 : 2),
    ...(sl('head', l) ? [] : [say('hd-r0', b >= 3 ? `θ = ${fmt((th * 180) / Math.PI, 0)}°: ITD = ${fmt(1000 * w, 3)} ms` : b === 2 ? 'gold arc: r θ round to the far ear' : b === 1 ? 'gold: r sin θ, the near ear\'s lead' : 'wavefronts from the upper right', [HP.x, HP.y + HP.r + 0.12, 0.05], { h: 0.16 })]),
    ...slate('hd-pf', l, T5, [[4, 'near r sin θ + far r θ'], [4, 'ITD = r(θ + sin θ)/c'], [4, `straight 2r/c: ${IT.straight} ms`], [4, `low tones: 3r/c = ${IT.low90} ms`]]),
  ];
});

/** The tone the phase scene plays at moment l (Hz), with the 0.583 ms lead. */
export const phaseF = (l) => { const b = beatOf(l, T5); return b === 0 ? 500 : b === 1 ? 1400 : b === 2 ? 857.5 : 500; };
/** A brass tuning fork on a wooden resonance box left of the slate, its tines swinging apart. */
const FK = { x: -4.5, z: 0.1 };
export function fork(id, l) {
  const box = TOP + 0.05 + 0.25; const sw = 0.012 * Math.sin(2 * Math.PI * 1.5 * l); const y0 = box + 0.06 + 0.32;
  return [
    { id: `${id}-box`, kind: 'slab', material: 'wood', channel: 1, tint: '#8a5a30', pos: [FK.x, TOP + 0.15 + 0.05, FK.z], size: [0.5, 0.3, 0.3], g: 30 },
    { id: `${id}-stem`, kind: 'lathe', material: 'brass', channel: 1, pos: [FK.x, box + 0.05, FK.z], profile: [[0, 0], [0.03, 0], [0.025, 0.33], [0, 0.33]], g: 16 },
    { id: `${id}-tines`, kind: 'tubes', material: 'brass', channel: 1, straight: true, paths: [[[FK.x - 0.06 - sw, y0 + 0.7, FK.z], [FK.x - 0.06, y0, FK.z], [FK.x + 0.06, y0, FK.z], [FK.x + 0.06 + sw, y0 + 0.7, FK.z]]], thick: 0.03, g: 50 },
  ];
}
const phaseSet = set('ph', (l) => {
  const b = beatOf(l, T5); const f = phaseF(l); const itd = Number(IT.path); const lead = (360 * f * itd) / 1000;
  return [
    floor('ph-floor'), ...waveStrips('ph-ws', f, itd), ...fork('ph-fk', l),
    ...(sl('phase', l) ? [] : [say('ph-r0', `${fmt(f, 1)} Hz: lead ${fmt(lead, 0)}°${lead > 180 ? `, looks like a ${fmt(360 - lead, 0)}° lag` : ''}`, [WS.x, WS.y + WS.h / 2 + 0.18, 0.05], { h: 0.16 })]),
    ...(sl('phase', l) ? [] : [say('ph-l1', 'near ear', [WS.x - WS.w / 2 + 0.3, WS.y + 0.8, WS.z + 0.2], { h: 0.15, ink: 'chalk', align: 'left' }), say('ph-l2', 'far ear', [WS.x - WS.w / 2 + 0.3, WS.y - 0.05, WS.z + 0.2], { h: 0.15, ink: 'chalk', align: 'left' })]),
    ...slate('ph-pf', l, T5, [[3, 'lead 2π f ITD < π'], [3, '⇔ f < 1/(2 ITD)'], [3, `0.583 ms: ${IT.lim} Hz`], [3, 'high: level differences'], [3, 'low: time differences']]),
  ];
});

const evidenceSet = set('ev', (l) => {
  const b = beatOf(l, T5); const { p, lit } = bridgeState(l, 0.2);
  return [
    floor('ev-floor'), ...bridge('ev-bg'), ...lanterns('ev-ln', lit), ...pulseBeads('ev-pu', p),
    ...(sl('evidence', l) ? [] : [say('ev-r0', ['barn owl: maps of delay are found', 'mammals: the medial superior olive', 'gerbil: peaks outside the natural range', 'inhibition shifts the slope into range', 'later: a strip map and competition'][b], [-1.65, TOP + 1.85, -0.4], { h: 0.16 })]),
    say('ev-r1', 'chalk: in mammals this ladder is disputed', [-1.65, TOP + 1.56, -0.4], { h: 0.17, ink: 'chalk' }),
  ];
});

export const SETS = Object.freeze({ bridge: bridgeSet, head: headSet, phase: phaseSet, evidence: evidenceSet });

export const CREDIT = Object.freeze({
  text: 'Interaural time differences, Woodworth\'s formula, phase ambiguity and Jeffress\'s delay lines in our own words, derived from our synthesis; W. Hartmann and E. Macaulay (2014), Anatomical limits on interaural time differences: an ecological perspective, Frontiers in Neuroscience (open), for Woodworth\'s formula being the high-frequency (creeping-wave) limit of a rigid sphere with the typical head radius 8.75 cm, the low-frequency limit 3a sin θ/c (763 µs at 90° with their speed of sound), Rayleigh\'s doubt about time cues much above 512 Hz, total ambiguity once the phase difference reaches 180°, and fine-structure ITD sensitivity in people vanishing near 1450 to 1500 Hz; G. Ashida and C. Carr (2011), Sound localization: Jeffress and beyond, Current Opinion in Neurobiology (open on PubMed Central), for Jeffress\'s delay lines and coincidence detectors, maps of ITD shown in the barn owl, maps in mammals being controversial, gerbil MSO tuning peaks often outside the physiological range, and fast glycinergic inhibition proposed to move the steepest slope into it; D. Fitzpatrick, S. Kuwada and R. Batra (2000), Neural sensitivity to interaural time differences: beyond the Jeffress model, Journal of Neuroscience (open on PubMed Central), for coincidence detectors acting as cross-correlators and the superior olive as the first binaural site; Wikipedia (CC BY-SA 4.0), Interaural time difference, Duplex theory, Jeffress model; how the shown thing is built: Wikipedia (CC BY-SA 4.0), Simple suspension bridge (two load-bearing ropes anchored at each bank, the deck laid across them in a shallow sag, handrail ropes tied by side ropes).',
  href: 'https://www.frontiersin.org/articles/10.3389/fnins.2014.00034/full',
  note: 'No text or figure of Conscious Mind, Resonant Brain is reproduced. Every number is computed by the cmrb core audio.js and the foundations core rf25-film.js. Measured, not ours: the barn owl\'s maps, the gerbil\'s tuning, the 1.45 to 1.5 kHz limit in people. Ours: the bridge\'s seven detectors and 0.1 ms steps, the 0.2 m path, c = 343 m/s. The low-frequency limit is computed here with c = 343 m/s (0.765 ms); Hartmann and Macaulay\'s 763 µs uses a slightly faster sound. The ear and head have physical structure, but no approved three-dimensional probe of them exists (js/core/reason/structure.js lists rubisco, rh and kcsa), so the dive opens none.',
});

export const CAST = Object.freeze([
  part('locating sound', 'rope bridge', 'thread', 'bridge',
    'pulses leave the banks, the left first when the sound is on the left; where they meet on the rope the lantern burns, the fifth of seven for 0.2 ms', 'a rope bridge with lanterns on its deck and pulses of light on its handrail',
    'rf25d1.bridge', 'A chalk note: in mammals the evidence for such a ladder is disputed; the bridge is a model.'),
  part('the far ear\'s path', 'plate', 'stone', 'head',
    'the gold paths on the stone head: r sin θ from the centre\'s plane to the near ear, the arc r θ round to the far ear; their sum over c is the time difference', 'a stone plate cut as a head seen from above, brass ears, chalk wavefronts',
    'rf25d1.head', 'A head is not a sphere and the outer ears add delays of their own; the sphere\'s formula holds only for high tones.'),
  part('a pure tone', 'tuning fork', 'brass', 'phase',
    'a fork rings one frequency; the two ears\' waves on the slate differ by a lead 2π f ITD, clear below 1/(2 ITD), 857.5 Hz for 0.583 ms', 'a brass tuning fork on its box beside a slate of two waves',
    'rf25d1.phase', 'A fork rings for seconds at one pitch; real sounds are brief and many-toned, and their envelopes carry time too.'),
  part('coincidence', 'lantern', 'brass', 'evidence',
    'a lantern burns only where both pulses arrive together: [a + b − 1.5]⁺ is 0, 0, 0 and 0.5 for the four pairs of pulses, the logical AND', 'brass lanterns standing on the bridge\'s deck',
    'rf25d1.lantern', 'A lantern burns for a while once lit; a coincidence detector answers only within a window of microseconds.'),
]);

export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
void T6; void txt;

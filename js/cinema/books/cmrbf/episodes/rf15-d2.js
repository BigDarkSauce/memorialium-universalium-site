/**
 * Deep dive rf15d2 of the CMRB foundations (book cmrbf), "Detection in the brain" (plan section 4, rf15 dive 2; coverage/s4.json
 * ch15.E.1 to E.3), branching from rf15's scene `wall`. A reading lens over the tinted heap against a hand on the glass wall:
 * sensitivity against criterion, and gain on everything that is not attention (lens); a cueing test that tells them apart
 * (cue); ART's vigilance as a wall on a match ratio, weighed on the balance, and where the analogy fails (vigil); where the
 * likelihoods of Bayes' rule come from (source). Values from detection.js, rf15-film.js, art.vigilance and motion.bayes.
 */
import { makeDive, indexOf, part } from '../../../dive-kit.js';
import { set, lab, win, floor, TOP, range, plotBoard, bars, baseLine, PB, saltTray, heapsPair, glassWall, tx, LANE, readingLens, slideBalance, BA, jar, saltHeap } from './rf15-kit.js';
import { slate } from './rf07-sets.js';
import { keyed as kd, gateLabels as gl } from './rf06-play.js';
import { fr } from './rf01-play.js';
import { T5, T6 } from './rf15-play.js';
import { beatOf } from './rf14-sets.js';
import { say } from './rf15-sets.js';
import * as V from './rf15-values.js';

export { PROOFS } from './rf15-rigor.js';
const F = V.fmt; const D = V.D; const BR = V.BRAIN;

const at3 = (t, pos, look, span = 11.5) => ({ at: t, pos, look, span });
const TRAYF = fr([-3.4, -1.2, 0.2], 4.3); const BALF = fr([-3.4, -0.9, 0.2], 4.7); const BOARD = fr([-0.6, -0.55, -0.1], 3.0); const JARS = fr([-3.3, -1.0, 0.3], 4.3);
export const OBJ = Object.freeze({ lens: { o: TRAYF }, cue: { o: TRAYF, q: fr([-2.2, -0.75, 0.0], 6.4) }, vigil: { o: BALF, p: TRAYF }, source: { o: JARS } });
export const PAT = Object.freeze({ lens: 'oossoo', cue: 'ooqqs', vigil: 'sooops', source: 'ooooo' });
const keyed = (play) => kd(play, OBJ, PAT);
const first = { dur: 3.0, stagger: 0.6, lift: 0.8 };
const step = (t) => ({ at: t, dur: 1.0, stagger: 0.2 });
const shotsOf = (beats) => beats.map((b, i) => (i ? step(b.at) : { at: b.at, ...first }));
const level = (dur) => [at3(0, [0.0, 2.6, 9.9], [0.1, -0.75, 0]), at3(dur, [0.3, 2.7, 9.6], [0.2, -0.75, 0])];
const sc = (o) => { const T = o.beats.length === 6 ? T6 : T5; const beats = o.beats.map((b, i) => ({ ...b, at: T[i] })); const dur = o.beats.length === 6 ? 21 : 17.6; return { ...o, beats, dur, shots: shotsOf(beats), camera: level(dur) }; };
const B = (s) => ({ at: 0, say: s });
/** Our cueing example: uncued d 1 at wall 0.5; cued by sensitivity d 1.5 at the same wall; cued by criterion d 1 at wall 0. */
const CUE = Object.freeze({ un: D.sdt(1, 0.5), sens: D.sdt(1.5, 0.5), crit: D.sdt(1, 0) });
const p4 = (q) => `(${F(q.H, 4)}, ${F(q.F, 4)})`;
const dOf = (q) => F(D.recover(q.H, q.F).d, 4);

export const PLAY = Object.freeze(keyed({
  id: 'rf15d2',
  title: 'Detection in the brain',
  scenes: [
    sc({ id: 'lens', title: 'A lens or a hand', model: 'our model: noise N(0, 1), signal N(1, 1)', beats: [
      B('Two ways to say yes more often: see better, or be bolder.'),
      B(`Move only the wall: (${BR.shift[0].join(', ')}) to (${BR.shift[1].join(', ')}); d′ stays ${BR.dShift[0]}.`),
      B('On the signal a lens gives gΔ plus noise σ: d′ = gΔ/σ.'),
      B(`Gain 2 on the signal: d′ ${BR.gain2}; at wall 1, (${BR.gainH}, ${BR.gainF}).`),
      B(`The lens over both heaps magnifies the noise too: d′ = ${BR.gainAll}.`),
      B('Gain helps only where the noise it amplifies is not what limits the choice.'),
    ] }),
    sc({ id: 'cue', title: 'A cue that points', model: { text: 'our example: uncued d′ 1, wall 0.5', up: 0.8 }, beats: [
      B('A cue points to one of two places; a faint target may appear there.'),
      B(`Measure H and F at each place. Uncued: ${p4(CUE.un)}.`),
      B(`If the cue sharpens: cued ${p4(CUE.sens)}, d′ ${dOf(CUE.sens)}.`),
      B(`If the cue emboldens: cued ${p4(CUE.crit)}, d′ ${dOf(CUE.crit)}. Same hits.`),
      B('A modulatory on-centre predicts the first: no percept from nothing (c08, c14).'),
    ] }),
    sc({ id: 'vigil', title: 'Vigilance weighs a match', model: 'our example: 7 of 10 features confirmed', beats: [
      B('In ART, an input is matched against a learned prototype.'),
      B('The match ratio |I ∧ w|/|I|: confirmed features over the input\'s features.'),
      B(`7 of 10 confirmed: ratio ${BR.ratio}. Vigilance 0.6 resonates; 0.8 resets.`),
      B('Too low lumps a dog with cats; too high splits a familiar kind.'),
      B('After an error, match tracking lifts vigilance just above the match.'),
      B('The break: a detector cuts fixed heaps; ART pours new heaps as it learns.'),
    ] }),
    sc({ id: 'source', title: 'Where likelihoods come from', model: 'our example: equal priors, 0.8 and 0.2', beats: [
      B(`Equal priors and likelihoods 0.8, 0.2 give posteriors ${BR.post.join(' and ')}.`),
      B('The rule combines the numbers it is handed, and does it perfectly.'),
      B('It does not say where 0.8 came from, or why these two hypotheses.'),
      B('ART claims to learn the hypotheses and their templates from experience.'),
      B('Testable: attended blanks raise no false alarms; new learning keeps old categories.'),
    ] }),
  ],
}));

// ---- the sets ---------------------------------------------------------------------------------------------------------------
const BRD = { y: TOP + 2.82 };
const tray = (id, d, c, o = {}) => [floor(`${id}-floor`), ...saltTray(`${id}-tray`), ...heapsPair(`${id}-h`, d, c, o), ...(c === null ? [] : glassWall(`${id}-w`, c))];
const LENS_Y = TOP + 1.05;
const lensSet = set('ln', (l) => {
  const b = beatOf(l, T6);
  const both = b >= 4; const g = b >= 2 ? 2 : 1; const c = b === 1 ? (l < 5.8 ? 0 : 1) : b >= 3 ? 1 : 0.5;
  const sN = both ? 2 : 1; const d = both ? 2 : b >= 2 ? 2 : 1;
  return [
    ...tray('ln', d, c, { sS: sN, sN }),
    ...(b >= 2 ? readingLens('ln-lens', both ? tx(1) : tx(d), both ? TR_Z : LANE.signal, LENS_Y, both ? 0.62 : 0.34) : []),
    say('ln-r0', b === 1 ? `a hand moves the wall: c = ${F(c, 1)}` : both ? 'the lens over both heaps: both spread' : b >= 2 ? `gain ${g} on the signal: d′ = ${BR.gain2}` : 'see better, or be bolder?', 0, { y: TOP + 1.95 }),
    say('ln-r1', b === 1 ? `(H, F) = (${F(D.sdt(1, c).H, 4)}, ${F(D.sdt(1, c).F, 4)}); d′ = 1` : both ? `d′ = 2/2 = ${BR.gainAll}` : 'pale: noise;  tinted: signal', 1, { y: TOP + 1.95 }),
    ...slate('ln-pf', l, T6, [[1, `c = 0: (${BR.shift[0].join(', ')})`], [1, `c = 1: (${BR.shift[1].join(', ')})`], [2, 'X = gΔ + σZ  on signal trials'], [2, 'd′ = gΔ / σ'], [3, `g = 2: d′ = ${BR.gain2}`], [4, 'X = g(Δ + σZ):  d′ = gΔ/(gσ)'], [5, 'help: gain before the limiting noise']], { h: 0.15 }),
  ];
}, (l) => [
  lab('hand', 'a hand on the wall: the criterion alone moves', [tx(0.5), TOP + 0.05, 0.75], { tone: 'light', size: 'xs', alpha: win(l, 4.4, 5.0, 6.8, 7.1) }),
  lab('lens', 'a lens on the tinted heap: its step is magnified', [tx(1.5), TOP + 0.05, 0.75], { tone: 'gold', size: 'xs', alpha: win(l, 7.8, 8.4, 13.6, 13.9) }),
  lab('both', 'gain on everything is not attention', [tx(1), TOP + 0.05, 0.75], { tone: 'gold', size: 'xs', alpha: win(l, 14.4, 15.0, 20.0, 20.3) }),
]);
const TR_Z = (LANE.noise + LANE.signal) / 2;

const cueSet = set('cu', (l) => {
  const b = beatOf(l, T5); const mode = b === 2 ? 'sens' : b >= 3 ? 'crit' : 'un'; const q = CUE[mode];
  const hs = [CUE.un.H, CUE.un.F, q.H, q.F];
  return [
    ...tray('cu', mode === 'sens' ? 1.5 : 1, mode === 'crit' ? 0 : 0.5),
    ...(mode === 'sens' ? readingLens('cu-lens', tx(1.5), LANE.signal, LENS_Y, 0.34) : []),
    ...plotBoard('cu'), baseLine('cu-base'),
    bars('cu-bars', hs.map((h) => 1.8 * h), { thick: 0.11, g: 60 }),
    say('cu-r0', mode === 'un' ? 'uncued place' : mode === 'sens' ? 'cued: sharper (a lens)' : 'cued: bolder (the wall moved)', 0, BRD),
    say('cu-r1', `uncued H, F;  cued H, F: d′ ${dOf(q)}`, 1, BRD),
    ...slate('cu-pf', l, T5, [[1, `uncued: ${p4(CUE.un)}`], [2, `sharper: ${p4(CUE.sens)}`], [3, `bolder:  ${p4(CUE.crit)}`], [3, 'hits alike; false alarms differ'], [4, 'modulation cannot make yes from blanks']], { h: 0.15 }),
  ];
}, (l) => [
  lab('bars', 'bars: uncued H, F, then cued H, F', [PB.x0 + 1.0, TOP + 0.03, 0.45], { tone: 'light', size: 'xs', alpha: win(l, 7.8, 8.4, 13.6, 13.9) }),
]);

const vigilSet = set('vg', (l) => {
  const b = beatOf(l, T6);
  if (b === 5) return [
    floor('vg-floor'), ...saltTray('vg-tray'), ...saltHeap('vg-n', 'noise', 0, 1, null, 420, ['salt', 'salt']), ...saltHeap('vg-s', 'signal', 1, 1, null, 420, ['rust', 'rust']),
    ...saltHeap('vg-new', 'noise', 3.1, 0.35, null, 160, ['ember', 'ember'], { height: 0.45 }),
    say('vg-r0', 'a new heap poured: a category learned', 0, { y: TOP + 1.7 }),
    say('vg-r1', 'the heaps are made by learning', 1, { y: TOP + 1.7 }),
    ...vgSlate(l),
  ];
  const rho = b === 4 ? 0.8 : b >= 2 ? (l < 9.2 ? 0.6 : 0.8) : 0.6; const right = Math.round(rho * 10); const tilt = 7 >= right ? 0.1 : -0.1;
  return [
    floor('vg-floor'), ...slideBalance('vg-bal', 0.5, 7, right, b >= 2 ? tilt : 0),
    say('vg-r0', 'left: 7 confirmed; right: ρ × 10', 0, { y: TOP + 2.4 }),
    say('vg-r1', b >= 2 ? `ρ = ${F(rho, 1)}: ${7 >= right ? 'resonance' : 'reset and search'}` : `match ratio ${BR.ratio}`, 1, { y: TOP + 2.4 }),
    ...vgSlate(l),
  ];
}, (l) => [
  lab('pans', 'the balance tests 7 ≥ ρ × 10', [BA.cx, TOP + 0.05, 0.95], { tone: 'gold', size: 'xs', alpha: win(l, 7.8, 8.4, 10.2, 10.5) }),
]);
const vgSlate = (l) => slate('vg-pf', l, T6, [[0, 'input I, prototype w'], [1, 'match = |I ∧ w| / |I|'], [2, `7/10 = ${BR.ratio}`], [2, `ρ = 0.6: ${BR.res6 ? 'resonate' : 'reset'};  ρ = 0.8: ${BR.res8 ? 'resonate' : 'reset'}`], [3, 'low ρ: broad;  high ρ: narrow'], [4, 'error: ρ ← match + ε'], [5, 'learning reshapes the heaps']], { h: 0.15 });

const J = [-4.2, -2.8];
const sourceSet = set('so', (l) => {
  const b = beatOf(l, T5);
  return [
    floor('so-floor'), ...J.flatMap((x, i) => jar(`so-j${i}`, { foot: [x, TOP, 0.2], height: 0.9, radius: 0.3, level: i ? 0.2 : 0.8, liquid: 'mercury' }).pieces),
    say('so-r0', `likelihoods 0.8, 0.2: ${BR.post.join(', ')}`, 0, { y: TOP + 1.7 }),
    say('so-r1', b >= 2 ? 'who filled the jars?' : 'the rule pours what it is given', 1, { y: TOP + 1.7 }),
  ];
}, (l) => [
  lab('jars', 'each jar filled to a likelihood', [-3.5, TOP + 0.05, 0.9], { tone: 'light', size: 'xs', alpha: win(l, 1.0, 1.6, 6.8, 7.1) }),
  lab('who', 'the jars were filled by someone: learning', [-3.5, TOP + 0.05, 0.9], { tone: 'gold', size: 'xs', alpha: win(l, 7.8, 8.4, 13.6, 13.9) }),
]);

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'Standard mathematics in our own words: a criterion shift against a sensitivity change read from (H, F), gain on the signal against gain on everything, a cueing test, vigilance as a criterion on a match ratio, worked from our own synthesis; M. Carrasco, Visual attention: the past 25 years (Vision Research, 2011, open on PubMed Central); Scholarpedia, Adaptive resonance theory (vigilance, match tracking, the matching rule); Stanford Encyclopedia of Philosophy, Bayes\' Theorem; how a reading lens is built: Wikipedia, Magnifying glass',
  href: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3390154',
  note: 'No text or figure of Conscious Mind, Resonant Brain is reproduced. The gains, the cueing numbers, the 7 of 10 features and the likelihoods 0.8 and 0.2 are examples, labelled on screen; vigilance is computed by art.vigilance and the posteriors by motion.bayes, the cmrb cores. The lens is drawn magnifying the step of the heap it covers: our drawing of a gain, not optics.',
});
export const CAST = Object.freeze([
  part('attention against bias', 'lens', 'glass', 'lens',
    'a reading lens on a brass arm over the tinted heap, whose step from the pale heap doubles under it (gain 2, d′ 2.0); moved over both heaps, both spread and d′ stays 1.0', 'a glass lens in a brass rim on a brass arm and post, a stone foot',
    'rf15d2.lens', 'A real lens magnifies everything under it: covering both heaps, it spreads the noise as much as the signal, and d′ does not change; gain on everything is not attention.'),
  part('the cued and the uncued place', 'salt', 'salt', 'cue',
    'the two heaps of salt read at the cued place, sharpened by the lens (0.8413, 0.3085) or cut by a bolder wall (0.8413, 0.5000), against the uncued (0.6915, 0.3085): the same hits, different false alarms', 'salt grains in the stone tray\'s two lanes',
    'rf15d2.lens', 'One tray stands for two places in turn; a real cueing test interleaves cued and uncued trials so that mood and fatigue fall on both alike.'),
  part('vigilance', 'balance', 'brass', 'vigil',
    'the balance with 7 stones of confirmed features against ρ × 10 stones: it rests on the confirmed side at ρ = 0.6 (resonance) and tips at ρ = 0.8 (reset), as art.vigilance computes', 'the sliding-fulcrum balance of the first dive, its fulcrum at the middle',
    'rf15d2.lens', 'The heaps a detector cuts are fixed; an ART network pours a new heap when the balance tips, so its next judgement is weighed against heaps its own judgements made.'),
  part('where likelihoods come from', 'jar', 'glass', 'source',
    'two glass jars filled to the likelihoods 0.8 and 0.2; Bayes\' rule turns equal priors into the posteriors 0.8000 and 0.2000 (motion.bayes)', 'props.jar twice, mercury to the computed levels',
    'rf15d2.lens', 'A jar is filled by someone we can watch; the likelihoods a brain would need are filled by a learning nobody sees, which is the hard part the rule leaves out.'),
]);

export const SETS = Object.freeze(gl({ lens: lensSet, cue: cueSet, vigil: vigilSet, source: sourceSet }, PLAY, OBJ, PAT));
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
void range; void bars;

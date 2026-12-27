/**
 * Deep dive rf06d2 of the CMRB foundations (book cmrbf), "The fuzzy AND and ART's two tests" (plan section 4, rf06 dive 2;
 * coverage/s2.json ch06.D.3), branching from rf06's scene `tray`. Two brass stencils over a lamp: light passes each window
 * only as far as both are open (stencils); two pairs side by side, the input against each template, with the choice and
 * the match written under them (choice); open mercury columns holding each match, a brass ring at the vigilance (vigilance). Every
 * value is computed (./rf06-values.js: linalg.js fuzzyAnd, art.js vigilance); the narration is ours, from phase3/ch06.md.
 */
import { makeDive, indexOf, part } from '../../../dive-kit.js';
import { set, lab, win, floor, txt, TOP, lantern, stencil, through, ST, colX, mercuryColumn } from './rf06-kit.js';
import { slate as slateRows } from './rf02-sets.js';
/** rf02's derivation slate, its rows solid as their caption starts (the kit would wait about 2.2 s for the shot to settle). */
const slate = (...a) => slateRows(...a).map((p) => (p.kind === 'text' ? { ...p, delay: -1.9 } : p));
import { keyed as kd, gateLabels as gl } from './rf06-play.js';
import { fr } from './rf01-play.js';
import * as V from './rf06-values.js';

export { PROOFS } from './rf06-rigor.js';

const at3 = (t, pos, look, span = 11.5) => ({ at: t, pos, look, span });
export const OBJ = Object.freeze({ stencils: { o: fr([-3.4, -0.75, 0], 4.0) }, choice: { o: fr([-2.6, -0.75, 0], 6.3) }, vigilance: { o: fr([-3.5, -0.75, 0.1], 4.2) } });
export const PAT = Object.freeze({ stencils: 'soooo', choice: 'ooooo', vigilance: 'ooosso' });
const keyed = (play) => kd(play, OBJ, PAT);
const first = { dur: 3.0, stagger: 0.6, lift: 0.8 };
const step = (t) => ({ at: t, dur: 1.0, stagger: 0.2 });
const shotsOf = (beats) => beats.map((b, i) => (i ? step(b.at) : { at: b.at, ...first }));
const level = (dur) => [at3(0, [0.0, 0.9, 10.2], [0.1, -0.3, 0]), at3(dur, [0.3, 1.0, 9.9], [0.2, -0.3, 0])];
const sc = (o) => ({ ...o, shots: shotsOf(o.beats), camera: o.camera ?? level(o.dur) });
const B = (t, say, concept) => (concept ? { at: t, say, concept } : { at: t, say });
const T5 = [0.4, 4.4, 8.4, 12.6, 16.8];
const F = V.fmt;
const lampAt = (id, cx) => lantern(id, { foot: [cx, TOP, -0.75], height: 1.0 }).pieces;
const vals = (id, v, cx, y, ink = 'chalk') => v.map((x, k) => txt(`${id}${k}`, F(x, Number.isInteger(x) ? 0 : 1), [colX(k, cx) - 0.1, y, ST.Z2 + 0.25], { h: 0.14, ink, align: 'left' }));
/** A pair of stencils over a lamp at cx: back plate a, front plate b, the light through both. */
const pair = (id, a, b, cx) => [...lampAt(`${id}-lamp`, cx), ...stencil(`${id}-a`, a, ST.Z1, cx), ...stencil(`${id}-b`, b, ST.Z2, cx), ...through(`${id}-lt`, a, b, cx)];

// ---- stencils: light passes as far as both are open ---------------------------------------------------------------------------
const stencilsSet = set('sn', (l) => {
  const graded = l >= 12.6; const a = graded ? V.GRADED.u : V.IN; const b = graded ? V.GRADED.v : V.W1; const m = V.L.fuzzyAnd(a, b);
  return [
    floor('sn-floor'), ...pair(graded ? 'sn-g' : 'sn-p', a, b, ST.X),
    txt('sn-ta', `back  ${V.vec(a, graded ? 1 : 0)}`, [ST.X - 1.45, TOP + 0.3, ST.Z2 + 0.25], { h: 0.14, align: 'left' }),
    txt('sn-tb', `front ${V.vec(b, graded ? 1 : 0)}`, [ST.X - 1.45, TOP + 0.12, ST.Z2 + 0.25], { h: 0.14, align: 'left' }),
    ...(l >= 4.4 ? [txt('sn-tm', `light ${V.vec(m, graded ? 1 : 0)}`, [ST.X - 1.45, ST.BASE + ST.WH + 0.35, ST.Z2 + 0.25], { h: 0.15, ink: 'gold', align: 'left' })] : []),
    ...slate('sn-pf', l, T5, [[0, '(u ∧ v)ᵢ = min(uᵢ, vᵢ)'], [1, 'light = the lower opening'], [2, `${V.FZ.and1} = I ∧ w₁`], [2, '0/1: min = 1 iff both are 1'], [3, `${V.GR_S.u} ∧`], [3, `${V.GR_S.v} =`], [3, V.GR_S.and], [4, `|u ∧ v|₁ = ${V.GR_S.size}`]], { h: 0.16 }),
  ];
}, (l) => [
  lab('lamp', 'the lamp behind both plates', [ST.X + 1.75, -1.2, -0.75], { tone: 'light', size: 'xs', alpha: win(l, 4.8, 5.4, 8.0, 8.4) }),
]);

// ---- choice: the input against each template ------------------------------------------------------------------------------------
const CA = -4.1; const CB = -1.0;
const choiceSet = set('cc', (l) => [
  floor('cc-floor'), ...pair('cc-1', V.IN, V.W1, CA), ...pair('cc-2', V.IN, V.W2, CB),
  txt('cc-n1', 'I against w₁ = (1, 0, 0, 0)', [CA - 1.4, ST.BASE + ST.WH + 0.6, ST.Z2 + 0.25], { h: 0.16, align: 'left' }),
  txt('cc-n2', 'I against w₂ = (1, 1, 1, 1)', [CB - 1.4, ST.BASE + ST.WH + 0.6, ST.Z2 + 0.25], { h: 0.16, align: 'left' }),
  ...(l >= 4.4 ? [txt('cc-o1', `overlap ${V.FZ.o1}`, [CA - 1.4, ST.BASE + ST.WH + 0.36, ST.Z2 + 0.25], { h: 0.16, ink: 'gold', align: 'left' }), txt('cc-o2', `overlap ${V.FZ.o2}`, [CB - 1.4, ST.BASE + ST.WH + 0.36, ST.Z2 + 0.25], { h: 0.16, ink: 'gold', align: 'left' })] : []),
  ...(l >= 8.4 ? [txt('cc-t1', `choice ${V.FZ.t1}`, [CA - 1.4, TOP + 0.3, ST.Z2 + 0.25], { h: 0.16, ink: l < 12.6 ? 'gold' : 'chalk', align: 'left' }), txt('cc-t2', `choice ${V.FZ.t2}`, [CB - 1.4, TOP + 0.3, ST.Z2 + 0.25], { h: 0.16, ink: l < 12.6 ? 'gold' : 'chalk', align: 'left' })] : []),
  ...(l >= 12.6 ? [txt('cc-m1', `match ${V.FZ.m1}`, [CA - 1.4, TOP + 0.1, ST.Z2 + 0.25], { h: 0.16, ink: 'gold', align: 'left' }), txt('cc-m2', `match ${V.FZ.m2}`, [CB - 1.4, TOP + 0.1, ST.Z2 + 0.25], { h: 0.16, ink: 'gold', align: 'left' })] : []),
  ...slate('cc-pf', l, T5, [[0, 'I  = (1, 1, 0, 0)'], [0, 'w₁ = (1, 0, 0, 0),  w₂ = (1, 1, 1, 1)'], [1, `|I ∧ w₁| = ${V.FZ.o1},  |I ∧ w₂| = ${V.FZ.o2}`], [2, 'Tⱼ = |I ∧ wⱼ|/(α + |wⱼ|), α = 0.5'], [2, `T₁ = 1/1.5 = ${V.FZ.t1}`], [2, `T₂ = 2/4.5 = ${V.FZ.t2}`], [3, 'match |I ∧ wⱼ|/|I|'], [3, `${V.FZ.m1} against ${V.FZ.m2}`]], { h: 0.15 }),
]);

// ---- vigilance: the match against the ring ---------------------------------------------------------------------------------------
const JX = [-4.7, -3.2]; const JH = 1.5; const JR = 0.2; const JY = TOP + 0.04;
const vigilanceSet = set('vg', (l) => {
  const rho = l >= 8.4 && l < 12.6 ? 0.4 : 0.8;
  const res = rho === 0.8 ? V.RHO_HI : V.RHO_LO; const tested = l >= 4.4 ? res.tried.length : 0;
  const matches = [V.fuzzyMatch(V.IN, V.W1), V.fuzzyMatch(V.IN, V.W2)];
  return [
    floor('vg-floor'),
    { id: 'vg-plinth', kind: 'slab', material: 'stone', channel: 1, tint: '#77706a', pos: [-3.95, TOP + 0.02, 0.1], size: [2.4, 0.04, 0.7], g: 40 },
    ...JX.flatMap((x, j) => [...mercuryColumn(`vg-j${j}`, [x, JY, 0.1], matches[j], { h: JH, r: JR, ringAt: rho }),
      txt(`vg-n${j}`, `w${'₁₂'[j]}: ${V.fmt(matches[j], 3)}`, [x - 0.35, TOP + JH + 0.42, 0.45], { h: 0.13, align: 'left' }),
      ...(j < tested ? [txt(`vg-v${j}`, res.tried[j].ok ? 'resonates' : 'reset', [x - 0.35, TOP + JH + 0.2, 0.45], { h: 0.14, ink: 'gold', align: 'left' })] : [])]),
    txt('vg-rho', `ring at ρ = ${V.fmt(rho, 1)}`, [-4.8, TOP + JH + 0.68, 0.45], { h: 0.15, ink: 'gold', align: 'left' }),
    ...(l >= 12.6 && l < 16.8 ? [txt('vg-a', `α = 0.001: T₁ ${V.FZ.a0.t1}, T₂ ${V.FZ.a0.t2}`, [-4.8, TOP + 0.25, 0.75], { h: 0.14, align: 'left' })] : []),
    ...slate('vg-pf', l, [...T5, 20.8], [[0, 'choice picks w₁ (0.667 > 0.444)'], [1, `ρ = 0.8: w₁ match ${V.FZ.m1} < ρ: reset`], [2, `w₂ match ${V.FZ.m2} ≥ ρ: resonates`], [2, 'ρ = 0.4: w₁ accepted'], [3, 'α → 0: Tⱼ → |I ∧ wⱼ|/|wⱼ|'], [3, `α = 0.001: ${V.FZ.a0.t1}, ${V.FZ.a0.t2}`], [4, 'α > 0: no 0/0 when |w| = 0'], [5, 'complement coding: absences too']], { h: 0.16 }),
  ];
}, (l) => [
  lab('ring', 'the brass ring: the vigilance', [JX[1] + 0.55, -0.3, 0.3], { tone: 'gold', size: 'xs', alpha: win(l, 0.8, 1.4, 4.0, 4.4) }),
]);

export const PLAY = Object.freeze(keyed({
  id: 'rf06d2',
  title: 'The fuzzy AND and ART\'s two tests',
  scenes: [
    sc({ id: 'stencils', dur: 21, title: 'Two stencils over a lamp', model: 'our example: I = (1, 1, 0, 0) and w₁ = (1, 0, 0, 0), then graded plates', beats: [
      B(0.4, 'Fuzzy AND: (u ∧ v)ᵢ = min(uᵢ, vᵢ), component by component.'),
      B(4.4, 'Light passes a window only as far as both stencils are open.'),
      B(8.4, 'For 0s and 1s the minimum is 1 only where both are 1: intersection.'),
      B(12.6, `Graded plates: their AND is ${V.GR_S.and}, the smaller entries.`),
      B(16.8, `|u ∧ v|₁ = ${V.GR_S.size}: how much the two plates share.`),
    ] }),
    sc({ id: 'choice', dur: 21, title: 'Choice against match', model: 'our example: I = (1, 1, 0, 0), α = 0.5', beats: [
      B(0.4, 'One input and two templates: w₁ inside it, w₂ containing it.'),
      B(4.4, `Overlaps: |I ∧ w₁| = ${V.FZ.o1}, |I ∧ w₂| = ${V.FZ.o2}.`),
      B(8.4, `Choice |I ∧ w|/(α + |w|), α = 0.5: ${V.FZ.t1} against ${V.FZ.t2}.`),
      B(12.6, `Match |I ∧ w|/|I|: ${V.FZ.m1} against ${V.FZ.m2}. The order flips.`),
      B(16.8, 'Choice prefers little the input lacks; match, keeping all the input has.'),
    ] }),
    sc({ id: 'vigilance', dur: 25, title: 'Vigilance settles it', model: 'our example: vigilance 0.8, then 0.4', beats: [
      B(0.4, 'ART lets the choice pick a winner, then tests its match against vigilance ρ.'),
      B(4.4, `ρ = 0.8: w₁'s match ${V.FZ.m1} fails; it is reset, and w₂ is tried.`),
      B(8.4, `w₂'s match ${V.FZ.m2} passes: it resonates. At ρ = 0.4, w₁ is accepted.`),
      B(12.6, `α = 0.001: T₁ = ${V.FZ.a0.t1}, T₂ = ${V.FZ.a0.t2}; subsets of I tie.`),
      B(16.8, 'α > 0 keeps an empty template from giving 0/0.'),
      B(20.8, 'Fuzzy ART also codes what is absent: complement coding, met in c09.'),
    ] }),
  ],
}));

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'Standard fuzzy set arithmetic and adaptive resonance in our own words: the fuzzy AND as a componentwise minimum, the choice and match functions and the vigilance test, worked from our own synthesis; on Wikipedia, Adaptive resonance theory (CC BY-SA 4.0), whose reset-and-search and complement coding confirmed the scene; K. Kuttler, A First Course in Linear Algebra, on LibreTexts (CC BY 4.0)',
  href: 'https://en.wikipedia.org/wiki/Adaptive_resonance_theory',
  note: 'No text or figure of Conscious Mind, Resonant Brain is reproduced. Every value is computed by the foundations core linalg.js (fuzzyAnd, norm) and the cmrb core art.js (vigilance); the input, the templates, α = 0.5 and the vigilances 0.8 and 0.4 are our examples, labelled on screen. Stencil windows are as tall as the components; the light in each window is as tall as the smaller one.',
});
export const CAST = Object.freeze([
  part('the fuzzy AND', 'stencil', 'light', 'stencils',
    'light from one lamp passes each window only as high as the lower of the two plates\' openings: (1, 1, 0, 0) ∧ (1, 0, 0, 0) lets through (1, 0, 0, 0), graded plates (0.5, 0.4, 0.7, 0.1)', 'two brass stencil plates cut with four windows each, a lamp behind them, light in the windows',
    'rf06d2.stencils', 'Stencils show graded transmission but not the constant α of the choice function, which is written beside them.'),
  part('the input', 'lamp', 'brass', 'stencils',
    'one lamp behind both plates is the input\'s light: what reaches the front is what both the input and the template let through', 'a brass oil lamp standing behind the plates',
    'rf06d2.stencils', 'A lamp shines whether or not anything is there to match; an input of all zeros has no light to share at all.'),
  part('choice against match', 'slate', 'chalk', 'choice',
    'the slate chalks T = 0.667 against 0.444 and the match 0.500 against 1.000 beneath the two stencil pairs: the two tests rank w₁ and w₂ in opposite orders', 'a slate on an easel beside two stencil pairs',
    'rf06d2.stencils', 'The slate records the numbers; it cannot show why each division favours a different template, which the captions say.'),
  part('the vigilance test', 'jar', 'mercury', 'vigilance',
    'each open column of mercury holds a template\'s match; a brass ring at ρ = 0.8 stands above w₁\'s 0.500, so w₁ is reset, and below w₂\'s 1.000, so w₂ resonates', 'two open columns of mercury in stone cups on a plinth, a brass ring at the vigilance',
    'rf06d2.stencils', 'Mercury rises smoothly, while ART\'s test is a hard yes or no; the ring only marks where the answer changes.'),
]);

export const SETS = Object.freeze(gl({ stencils: stencilsSet, choice: choiceSet, vigilance: vigilanceSet }, PLAY, OBJ, PAT));
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });

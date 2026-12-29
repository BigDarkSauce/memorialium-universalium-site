/**
 * Deep dive gf21d1 of the GEB foundations (book gebf), "The logic of provability: GL on terraces" (plan section 4, gf21 dive 1;
 * coverage/s5.json scenes `terraces` and `rigor`): GL's axioms and rules; Kripke frames as terraces with one-way stairs going
 * down (□p at a terrace: p on every terrace it sees); Segerberg 1971 (finite strict orders) and, separately, Solovay 1976
 * (arithmetical completeness for PA); Löb's axiom on all 3670 models up to four terraces and the proof by induction on height;
 * loops, cycles and missing shortcuts break it; fixed points ¬□⊥ and ⊤; de Jongh and Sambin 1975 (stated). The station's hold,
 * "Break Löb", plays here (dial panel). Every count is computed by js/core/gebf/gl.js and gf21-cinema.js (./gf21-values.js).
 */
import { makeDive, indexOf, part } from '../../../dive-kit.js';
import { A as Anchor, G as Group } from '../palettes/kit.js';
import { postedPlaque, set, lab, win, floor, GROUND, plaque, kerb, lamps, clamp01, terraces, stair, loopStair, TER, terraceTop, proof, inksFor, SLATE, RUST } from './gf21-kit.js';
import { keyed, fr, stage as stageBy, T6, beats as B, close } from './gf18-play.js';
import { shotAt } from './gf18-sets.js';
import { turnSets } from './gf17.js';
import * as V from './gf21-values.js';
import { PROOFS as ALL } from './gf21-rigor.js';

const T5 = T6.slice(0, 5);
export const PAT = Object.freeze({ terraces: 'owwwwo', count: 'oooooo', proof: 'owwwwo', loops: 'ooooo', fixed: 'oooooo', hold: 'ooo', rigor: 'oo' });
const TP = fr([-3.0, -0.35, 0], 4.8); const TL = [[-3.0, -0.45, 0], 7.4, TP];
const PP = fr([0.75, -0.3, 0], 3.6); const TW = [[-1.7, -0.55, 0], 7.8, PP];
/**
 * Fixed points: the phone is on the terraces while a caption says which lamps light (with the plaque beside them when the caption
 * names its words too, as gf21d2's Goodstein frame), and on the plaque alone for the counts.
 */
const TPP = fr([-1.5, -0.3, 0], 7.3); const TWF = [[-1.7, -0.55, 0], 7.8, [TP, PP, TPP, TPP, PP, PP]];
/** What a phone shows at each caption: t the thing the caption speaks of, f the slate (a line that is pure formula, only on w). */
export const MARK = Object.freeze({ terraces: 'tfffft', count: 'tttttt', proof: 'tfffft', loops: 'ttttt', fixed: 'tttttt', hold: 'ttt', rigor: 'tt' });
const stage = (o, pat, thing) => stageBy(o, pat, thing, MARK[o.id]);
export const PLAY = Object.freeze(keyed({
  id: 'gf21d1',
  title: 'The logic of provability: GL on terraces',
  scenes: [
    stage({
      id: 'terraces', dur: 24, title: 'Terraces and one-way stairs',
      beats: B(T6, [
        { say: 'Terraces with one-way stairs going down: a Kripke frame. w sees v.', concept: 'Kripke frames' },
        { say: 'GL: all tautologies, K: □(p→q) → (□p→□q), and Löb\'s axiom.', concept: 'provability logic GL' },
        'Rules: modus ponens, and necessitation: from A, infer □A.',
        '□p → □□p is not an axiom: GL proves it from Löb\'s axiom.',
        'Segerberg 1971: GL proves exactly what holds on all finite strict orders.',
        '□p holds on a terrace when p holds on every terrace it sees.',
      ]),
    }, PAT.terraces, TL),
    stage({
      id: 'count', dur: 24, title: 'Every small hillside',
      beats: B(T6, [
        `Strict orders on 1, 2, 3, 4 labelled terraces: ${V.FRAME_COUNTS.join(', ').replace(/, (\d+)$/, ' and $1')}.`,
        `With p lit or dark on each terrace: ${V.LOB_ALL.models} models in all.`,
        `Löb's axiom holds at every terrace of every one: ${V.LOB_ALL.failures} failures.`,
        `□p → □□p holds too; □p → p fails in ${V.REFLECT.failures} of ${V.REFLECT.models}.`,
        'A finite run only tests; this one covers every model up to four terraces.',
        'Solovay 1976, separately: GL ⊢ A iff PA proves A\'s every arithmetical reading.',
      ]),
    }, PAT.count, TW),
    stage({
      id: 'proof', dur: 24, title: 'Why the descent always ends',
      beats: B(T6, [
        'Why Löb holds on every finite strict order: argue from the bottom up.',
        'Assume □(□p → p) at w; show p at each v that w sees.',
        'Induct on height: the longest way down from v, finite without loops.',
        'What v sees, w sees too, by transitivity; those lie lower: p there.',
        'So □p at v; with □p→p at v, p holds at v. ∎',
        'Height is finite only without loops; transitivity carries p down.',
      ]),
    }, PAT.proof, TL),
    stage({
      id: 'loops', dur: 20, title: 'A stair that climbs back',
      beats: B(T5, [
        `A stair back to its own terrace, p dark: □(□p→p) ${V.REFLEXIVE.ante ? 'holds' : 'fails'}, □p ${V.REFLEXIVE.boxP ? 'holds' : 'fails'}.`,
        `A two-terrace cycle breaks Löb in ${V.CYCLE.failing} of ${V.CYCLE.valuations} valuations.`,
        `A chain 0, 1, 2 without its shortcut breaks it in ${V.CHAIN.failing} of ${V.CHAIN.valuations}.`,
        `Strict orders: ${V.LOB_ALL.failures} of ${V.LOB_ALL.models}. Any loop, cycle or missing shortcut breaks it.`,
        'A loop back breaks Löb; terraces are only diagrams of relations.',
      ]),
    }, PAT.loops, TL),
    stage({
      id: 'fixed', dur: 24, title: 'Lamps that answer for themselves',
      beats: B(T6, [
        { say: 'Fixed points: on each frame, the lamps p with p ↔ ¬□p everywhere.', concept: 'fixed points' },
        `On all ${V.GODEL_FIX.frames} frames there is exactly one such p: ¬□⊥.`,
        '¬□⊥ lights each terrace that sees another. For T: G ↔ Con(T).',
        `For p ↔ □p: one solution, ⊤, on all ${V.HENKIN_FIX.matches}. Henkin's H is provable.`,
        'de Jongh, Sambin 1975: with p only under □, a fixed point exists, unique.',
        `¬□⊥ → ¬□¬□⊥, the second theorem, holds on all ${V.SECOND_GL.valid} frames.`,
      ]),
    }, PAT.fixed, TWF),
    {
      ...stage({
        id: 'hold', dur: 16, title: 'Break Löb',
        beats: B([0.4, 4.4, 8.4], [
          'Your turn: change the stairs, and light the lamps of p.',
          'Released when Löb\'s axiom fails at some terrace.',
          'Try a loop, a stair back up, or a missing shortcut.',
        ]),
      }, PAT.hold, TL),
      hold: { at: 11.0, id: 'break' },
    },
    stage({
      id: 'rigor', dur: 12, title: 'Every model, counted',
      beats: B([0.4, 5.6], [
        `All ${V.LOB_ALL.models} models up to four terraces: Löb fails in ${V.LOB_ALL.failures}.`,
        'This run covers its finite domain; the general proof is on paper.',
      ]),
    }, PAT.rigor, [[-2.9, -0.2, 0], 6.6, fr([-2.9, -0.1, 0], 5.6)]),
  ],
}));

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'Standard mathematics in our own words; read before the design: the Stanford Encyclopedia of Philosophy, "Provability Logic" by Rineke Verbrugge (section 2: GL is K plus □(□A → A) → □A, with modus ponens and generalization, and □A → □□A is derivable; section 2.2: the de Jongh–Sambin fixed-point theorem and ¬□⊥ as the fixed point of ¬□p; section 3: Segerberg 1971, completeness for transitive conversely well-founded frames and for finite transitive irreflexive trees; section 4: Solovay 1976, arithmetical completeness for PA); Wikipedia, "Provability logic" (the axioms and rules); M. Maggesi and C. Perini Brogi, "A formal proof of modal completeness for provability logic" (2021, arXiv, HOL Light: completeness of GL checked by machine); on how the thing shown is built: Wikipedia, "Terrace (earthworks)" (flat platforms cut into a slope, one below another, held by stone walls with stairs between levels)',
  href: 'https://plato.stanford.edu/entries/logic-provability/',
  note: 'No text or figure of Gödel, Escher, Bach is reproduced. Every count is our own computation. Löb\'s axiom on finite strict orders is proved on paper, step by step on screen; our run covers the declared finite domain (all strict orders on up to four points, every valuation of p: 3670 models). Segerberg\'s and Solovay\'s theorems and the de Jongh–Sambin theorem are stated, not proved here.',
});

/** This dive's own anchors (the dive kit's mod.ANCHORS): things of a hillside. */
export const ANCHORS = Group('Hillside', Anchor('post', 'holds a lamp up at one terrace, as a valuation sets p at one world'));
export const CAST = Object.freeze([
  part('frames for provability logic', 'terrace', 'stone', 'terraces',
    'each terrace is a world; a stair going down is "sees"; a lit lamp is p true there; □p is p on every terrace below by a stair', 'three stone terraces stepped down a hillside, stone stairs between them, a lamp on each',
    'gf21d1.terraces', 'Terraces are only diagrams of a relation: heights and distances mean nothing, only which stairs exist.'),
  part('what breaks Löb', 'stair', 'stone', 'loops',
    'a stair back to its own terrace is a reflexive point; a stair back up is a cycle; a missing shortcut breaks transitivity', 'a rust loop on the middle terrace, a rust stair climbing back, the long flight taken away',
    'gf21d1.stairs', 'A real stair can be climbed both ways; here a stair is a one-way relation, and climbing back is a new stair.'),
  part('fixed points on frames', 'lamp', 'gold', 'fixed',
    'the lamps lit are the fixed point: lit exactly where ¬□⊥ holds, at each terrace that sees another', 'gold lamps on iron posts on the terraces',
    'gf21d1.fixed', 'A lamp is lit by hand; the fixed point is forced: no other lighting makes p ↔ ¬□p hold at every terrace.'),
  part('a valuation', 'post', 'iron', 'hold',
    'the iron post on each terrace holds that terrace\'s lamp: setting the lamps is choosing a valuation of p', 'an iron lamp post on each stone terrace',
    'gf21d1.break', 'A post holds a lamp whatever the stairs; whether Löb holds depends on lamps and stairs together.'),
]);
export const PROOFS = Object.freeze({
  'gf21d1.terraces': ALL['gf21d1.terraces'], 'gf21d1.stairs': ALL['gf21d1.stairs'], 'gf21d1.fixed': ALL['gf21d1.fixed'], 'gf21d1.break': ALL['gf21d1.break'],
});

// ================================================ sets ===================================================================
const STRICT = V.C.HOLD_PLANS[0];
/** The terraces for a plan of stairs and lamps; the long flight runs in front, a stair back up in its own lane, a loop on its terrace. */
export function hillside(id, plan, lit, o = {}) {
  const has = (i, j) => plan.some(([a, b]) => a === i && b === j);
  return [
    ...terraces(`${id}t`, lit, o),
    ...(has(0, 1) ? [stair(`${id}01`, 0, 1, TER.down, o)] : []),
    ...(has(1, 2) ? [stair(`${id}12`, 1, 2, TER.down, o)] : []),
    ...(has(0, 2) ? [stair(`${id}02`, 0, 2, TER.short, { tint: '#b3a68e', float: 'a long flight carried on its two terraces behind the middle one', ...o })] : []),
    ...(has(1, 0) ? [stair(`${id}10`, 1, 0, TER.back, { tint: RUST, ...o })] : []),
    ...(has(1, 1) ? [loopStair(`${id}11`, 1, o)] : []),
  ];
}
const LIT = (bits) => (i) => bits[i];
/** □p at each terrace of a plan, for the labels (computed by gl.js). */
const boxAt3 = (plan, bits) => { const R = V.C.frameOf(3, plan); return V.GL.evaluate(V.GL.parse('□p'), R, { p: bits }); };
const tags = (plan, bits, text, alpha = 1) => [0, 1, 2].map((i) => { const [x, y] = terraceTop(i); return lab(`t${i}`, text(i), [x + 0.25, y + 1.05, 0.3], { tone: bits[i] ? 'gold' : 'light', size: 'xs', alpha }); });
const slateAt = (id, lines, l, times, froms, lights) => proof(`${id}-pf`, SLATE, lines, { h: 0.15, froms, inks: inksFor(l, times, lights) });

const P0 = [false, true, true];
const GL_LINES = ['GL: all tautologies, and', 'K    □(p→q) → (□p→□q)', 'Löb  □(□p→p) → □p', 'rules: MP; A gives □A', '□p → □□p: a theorem', 'finite strict orders'];
const terracesSet = set('tr', (l) => [
  floor('tr-floor'), ...hillside('tr', STRICT, LIT(P0)),
  ...slateAt('tr', GL_LINES, l, T6, [1, 1, 1, 2, 3, 4], [1, 1, 1, 2, 3, 4]),
], (l) => { const bx = boxAt3(STRICT, P0); return [
  ...tags(STRICT, P0, (i) => `□p ${bx[i] ? 'true' : 'false'}`, win(l, 20.9, 21.5)),
  lab('brk', 'terraces are only diagrams of a relation', [TER.xs[1], TER.tops[0] + 1.55, 0.3], { tone: 'ember', size: 'xs', alpha: win(l, 1.0, 1.6, 4.0, 4.4) }),
]; });

const COUNT_PLAQUES = [
  [`1 terrace: ${V.FRAME_COUNTS[0]}, 2: ${V.FRAME_COUNTS[1]}`, `3: ${V.FRAME_COUNTS[2]}, 4: ${V.FRAME_COUNTS[3]}`],
  [`${V.FRAMES} frames`, `${V.LOB_ALL.models} models`],
  ['Löb fails in', `${V.LOB_ALL.failures} of ${V.LOB_ALL.models}`],
  [`□p → □□p fails in ${V.FOUR.failures}`, `□p → p fails in ${V.REFLECT.failures}`],
  ['every model up to', 'four terraces'],
  ['Solovay 1976: arithmetic', 'readings, for PA'],
];
const PLX = 0.75; const PLY = GROUND + 1.55;
const count = set('ct', (l) => { const k = shotAt(l); return [
  floor('ct-floor'), ...hillside('ct', STRICT, LIT(P0)),
  ...postedPlaque(`ctp${k}`, PLX, COUNT_PLAQUES[k], { z: 0.0, y: PLY, h: 0.17, inks: ['gold', 'chalk'] }),
]; });

const PROOF_LINES = ['1. assume □(□p→p) at w', '2. induct on height of v,', '   each v that w sees', '3. v sees u: then w sees u,', '   and u lies lower', '4. so □p at v; □p→p at v', '5. so p at v: □p at w  ∎'];
/** In `proof`, the lamps light from the lowest terrace up (the induction from the bottom). */
const upLit = (l) => (i) => l >= 1.2 + (2 - i) * 0.9;
const proofSet = set('pf', (l) => [
  floor('pf-floor'), ...hillside('pf', STRICT, shotAt(l) === 0 || shotAt(l) === 5 ? upLit(shotAt(l) === 5 ? l - 20.4 : l) : LIT([true, true, true])),
  ...slateAt('pf', PROOF_LINES, l, T6, [1, 2, 2, 3, 3, 4, 4], [1, 2, 2, 3, 3, 4, 4]),
]);

/** The plan shown at each caption of `loops`: a loop, a cycle, the shortcut gone, the strict order, the loop again. */
export const LOOP_PLAN = [V.C.HOLD_PLANS[1], V.C.HOLD_PLANS[2], V.C.HOLD_PLANS[3], V.C.HOLD_PLANS[3], V.C.HOLD_PLANS[1]];
export const LOOP_LIT = [[true, false, true], [false, false, true], [true, false, false], [false, false, false], [true, false, true]];
const loops = set('lo', (l) => { const k = shotAt(l, T5); return [
  floor('lo-floor'), ...hillside(`lo${k}`, LOOP_PLAN[k], LIT(LOOP_LIT[k])),
]; }, (l) => [
  lab('kind', `${['a loop on terrace 1', 'a stair back up, 1 to 0', 'no shortcut 0 to 2', 'no shortcut, lamps dark', 'a loop on terrace 1'][shotAt(l, T5)]}: Löb fails at ${V.C.holdState(3, LOOP_PLAN[shotAt(l, T5)], LOOP_LIT[shotAt(l, T5)]).broken.join(' and ')}`, [TER.xs[1] + 0.3, TER.tops[0] + 0.5, 0.6], { tone: 'ember', size: 'xs' }),
  lab('brk', 'a loop back breaks Löb', [TER.xs[1] + 0.3, TER.tops[0] + 0.95, 0.3], { tone: 'ember', size: 'xs', alpha: win(l, 16.9, 17.5) }),
]);

const GOD = V.C.frameOf(3, STRICT).map((row) => row.some(Boolean));
const FIXED_PLAQUES = [
  ['p ↔ ¬□p', 'at every terrace'], [`one solution on ${V.GODEL_FIX.unique}`, `of ${V.GODEL_FIX.frames} frames: ¬□⊥`], ['¬□⊥: sees another', 'G ↔ Con(T)'],
  ['p ↔ □p: one solution,', `⊤, on ${V.HENKIN_FIX.matches} of ${V.HENKIN_FIX.frames}`], ['de Jongh, Sambin 1975:', 'p only under □'], ['¬□⊥ → ¬□¬□⊥', `${V.SECOND_GL.valid} of ${V.SECOND_GL.frames} frames`],
];
const fixed = set('fx', (l) => { const k = shotAt(l); const bits = k === 3 ? [true, true, true] : GOD; return [
  floor('fx-floor'), ...hillside(`fx${k === 3 ? 'h' : 'g'}`, STRICT, LIT(bits)),
  ...postedPlaque(`fxp${k}`, PLX, FIXED_PLAQUES[k], { z: 0.0, y: PLY, h: 0.17, inks: ['gold', 'chalk'] }),
]; });

// ---- the hold: break Löb ---------------------------------------------------------------------------------------------------
const PLAN_NAMES = Object.freeze(['a strict order', 'a loop in the middle', 'a stair back up', 'no shortcut']);
export const START = Object.freeze({ plan: 1, lamps: 8 });
export const DIALS = Object.freeze([
  Object.freeze({ id: 'plan', label: 'stairs: 1 to 4', min: 1, max: 4, step: 1 }),
  Object.freeze({ id: 'lamps', label: 'lamps of p: 1 to 8', min: 1, max: 8, step: 1 }),
]);
const pick = (v, hi) => Math.max(1, Math.min(hi, Math.round(v ?? 1)));
export function holdOf(s) {
  const k = pick(s.plan, 4) - 1; const v = pick(s.lamps, 8) - 1; const bits = [0, 1, 2].map((i) => ((v >> i) & 1) === 1);
  return { k, bits, ...V.C.holdState(3, V.C.HOLD_PLANS[k], bits) };
}
export function judge(s) {
  const h = holdOf(s);
  if (h.broken.length) return { won: true, say: `Löb fails at terrace ${h.broken.join(' and ')}: □(□p→p) holds there and □p does not.` };
  return { won: false, say: h.kind === 'strict' ? 'A strict order: no lighting breaks Löb here.' : 'Not yet: with these lamps Löb still holds. Try other lamps.' };
}
export const readout = (s) => { const h = holdOf(s); return `${PLAN_NAMES[h.k]} · p lit at ${h.bits.map((b, i) => (b ? i : null)).filter((x) => x !== null).join(', ') || 'none'} · Löb fails at: ${h.broken.join(', ') || 'none'}`; };
export const layout = (s) => { const h = holdOf(s); return [floor('ho-floor'), ...hillside(`ho${h.k}`, V.C.HOLD_PLANS[h.k], LIT(h.bits))]; };
export const labels = (s) => { const h = holdOf(s); return [0, 1, 2].map((i) => { const [x, y] = terraceTop(i); return lab(`h${i}`, h.lob[i] ? `${i}: Löb holds` : `${i}: Löb fails`, [x + 0.45, y + 0.8, 0.3], { tone: h.lob[i] ? 'light' : 'ember', size: 'xs' }); }); };
export const HOLD = Object.freeze({
  id: 'break', start: START, dials: DIALS, layout, labels, judge, readout, title: 'Break Löb', grains: true,
  goal: 'Change the stairs and light the lamps of p until Löb\'s axiom fails at some terrace.',
  camera: Object.freeze({ ...close([-1.5, -0.3, 0], 8.2), phone: Object.freeze({ look: [-3.0, -0.15, 0], span: 4.8 }) }),
});
const holdSet = set('hs', () => [floor('hs-floor'), ...hillside('hs', STRICT, LIT([true, true, true]))],
  (l) => [lab('q', 'can any stairs and lamps break it?', [TER.xs[1], TER.tops[0] + 1.55, 0.3], { tone: 'gold', size: 'xs', alpha: win(l, 0.8, 1.4) })]);

const rigorSet = set('rq', () => [
  floor('rq-floor'),
  ...lamps('rq', -4.6, 0.36, GROUND + 1.5, -0.1, 4, () => true),
  ...postedPlaque('rqp', -1.6, [`Löb holds: ${V.LOB_ALL.models - V.LOB_ALL.failures} of ${V.LOB_ALL.models}`, ...V.FRAME_COUNTS.map((c, i) => `${i + 1}: ${c} frame${c > 1 ? 's' : ''}, ${c * 2 ** (i + 1)} models`)], { z: -0.3, y: GROUND + 1.45, h: 0.15, inks: ['gold'] }),
], () => [lab('rows', 'one lamp per size of hillside', [-4.06, GROUND + 2.0, -0.1], { tone: 'light', size: 'xs' })]);

export const SETS = turnSets(PLAY, { terraces: terracesSet, count, proof: proofSet, loops, fixed, hold: holdSet, rigor: rigorSet }, PAT);
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, hold: HOLD, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });

/**
 * Deep dive rf01d2 of the CMRB foundations (book cmrbf), "Which curve may be a signal" (plan section 4, rf01 dive 2;
 * coverage/s1.json ch01.C.3), branching from rf01's scene `weir`. The four rejected signals, one at a time, on the jar
 * shelf of the main film: a linear signal keeps a uniform background and blows a faint pattern up to the full total
 * (linear); a faster-than-linear one keeps one item (faster); a threshold without a ceiling passes more than any bound
 * (ceiling); a decreasing one pulls the largest activity down to a middle value (falling). What is left: never decreasing
 * and bounded. Every level is c03's loop run by signal.recurrent (our run, labelled); the narration is ours.
 */
import { makeDive, indexOf, part } from '../../../dive-kit.js';
import { set, lab, win, ease, floor, txt, proof, inksFor, jarRow, jarShelf, cistern, graph, range, TOP } from './rf01-kit.js';
import { rectify, hill } from '../../../../core/cmrbf/functions.js';
import { power } from '../../../../core/cmrb/signal.js';
import { fr, keyed as kd, gateLabels } from './rf01-play.js';
import * as V from './rf01-values.js';

export { PROOFS } from './rf01-rigor.js';

const at = (t, pos, look, span = 11.5) => ({ at: t, pos, look, span });
const SLATE = [3.5, -0.35, -0.2]; const SL = fr([3.5, -0.35, 0], 4.6);
const OBJ = Object.freeze({ linear: fr([-3.35, -0.9, 0], 4.2), faster: fr([-3.35, -0.9, 0], 4.2), ceiling: fr([-2.0, -0.7, 0], 5.0), falling: fr([-3.35, -0.9, 0], 4.2) });
const PAT = Object.freeze({ linear: 'osoos', faster: 'ooso', ceiling: 'osso', falling: 'ooos' });
const keyed = (play) => kd(play, OBJ, PAT);
const first = { dur: 3.0, stagger: 0.6, lift: 0.8 };
const step = (t) => ({ at: t, dur: 1.0, stagger: 0.2 });
const cam = (dur) => [at(0, [0.0, 0.9, 10.2], [0.1, -0.3, 0]), at(dur, [0.3, 1.0, 9.9], [0.2, -0.3, 0])];
const F = V.fmt;

// Two rows of five jars on a two-ledge shelf: the upper row on a ledge, the lower on the floor.
const JX = -4.1; const UP = TOP + 1.0; const JZ = -0.1;
const shelf = (id) => jarShelf(`${id}-shelf`, JX - 0.32, JX + 4 * 0.42 + 0.32, [UP], JZ, UP + 0.85);
const tau = (l, a = 2.5, b = 9) => 400 * ease((l - a) / b);
const names = (id, a, b) => [txt(`${id}-na`, a, [JX - 0.42, UP + 0.32, JZ + 0.25], { h: 0.16, align: 'right', ink: 'gold' }), txt(`${id}-nb`, b, [JX - 0.42, TOP + 0.32, JZ + 0.25], { h: 0.16, align: 'right', ink: 'gold' })];
const sum = (x) => x.reduce((p, q) => p + q, 0);

// ================================================ linear =================================================================
const bg = V.bgRun(); const tiny = V.tinyRun();
const LIN = ['f(w) = w: shares never change', 'shares at start, + 0.1:', V.X0_BG.map((v) => F(v / sum(V.X0_BG), 3)).join(' '), 'shares at t = 400:', bg.ratios.map((v) => F(v, 3)).join(' '), `pattern ÷ 30: total ${F(sum(V.TINY), 3)}`, `t = 400: total ${F(tiny.total, 3)} = B − A`];
const linear = set('li', (l) => [
  floor('li-floor'), ...shelf('li'),
  ...jarRow('li-a', JX, UP, JZ, V.recurrentAt(bg, tau(l))),
  ...jarRow('li-b', JX, TOP, JZ, V.recurrentAt(tiny, tau(l, 12.8, 3.5)), { from: 2 }),
  ...names('li', '+0.1', '÷30'),
  ...proof('li-pf', SLATE, LIN, { h: 0.16, froms: [0, 0, 0, 1, 1, 2, 2], inks: inksFor(l, [0.4, 4.4, 8.4, 12.6, 16.8], [0, 1, 1, 1, 1, 3, 4]) }),
], (l, end) => [
  lab('noise', 'the added 0.1 is kept', [JX + 0.85, 0.6, 0.4], { tone: 'light', size: 'xs', alpha: win(l, 5.0, 5.6, 12.2, 12.6) }),
]);

// ================================================ faster =================================================================
const sq = V.runOf(power(2)); const thr = V.runOf(V.thrLin);
const FAST = ['w²:', sq.x.map((v) => F(v, 3)).join(' '), '[w − 0.1]⁺:', thr.x.map((v) => F(v, 3)).join(' '), 'one item kept, the largest', 'CMRB episode 17 holds several, in order'];
const faster = set('fs', (l) => [
  floor('fs-floor'), ...shelf('fs'),
  ...jarRow('fs-a', JX, UP, JZ, V.recurrentAt(sq, tau(l))),
  ...jarRow('fs-b', JX, TOP, JZ, V.recurrentAt(thr, tau(l))),
  ...names('fs', 'w²', '[w−0.1]⁺'),
  ...proof('fs-pf', SLATE, FAST, { froms: [0, 0, 0, 0, 1, 2], inks: inksFor(l, [0.4, 4.4, 8.4], [0, 1, 0, 1, 1, 2]) }),
], (l, end) => [
  lab('one', 'every second item is lost', [JX + 0.85, 0.6, 0.4], { tone: 'ember', size: 'xs', alpha: end(12.8) }),
]);

// ================================================ ceiling ================================================================
const wC = (l) => 0.4 + 2.2 * ease((l - 1) / 12);
const CEIL = ['[w − 0.5]⁺ at w = 1, 10, 100:', V.UNBOUNDED.join('   '), 'with a ceiling, s([w − 0.5]⁺):', V.BOUNDED.join('   '), 'threshold: cuts noise', 'ceiling: stops the runaway'];
const ceiling = set('ce', (l) => {
  const w = wC(l);
  const gr = graph('ce-gr', [-0.9, -0.5, -0.2], [2.0, 1.5], [0, 3], [0, 2.6], [{ fn: (x) => rectify(x, 0.5) }, { fn: (x) => hill(rectify(x, 0.5), V.K, V.N), upto: l >= 8.4 ? 3 : 0 }]);
  return [
    floor('ce-floor'),
    ...cistern('ce-c', -3.5, 0, Math.min(w, 1.2), l, { crest: 0.5, scale: 1.4, r: 0.75 }),
    ...gr.pieces,
    ...proof('ce-pf', SLATE, CEIL, { froms: [0, 0, 1, 1, 2, 2], inks: inksFor(l, [0.4, 4.4, 8.4, 12.6], [0, 1, 2, 2, 3, 3]) }),
  ];
}, (l, end) => [
  lab('run', 'the spill keeps growing', [-3.6, -0.1, 0.8], { tone: 'light', size: 'xs', alpha: win(l, 4.6, 5.2, 8.0, 8.4) }),
  lab('flat', 'the bounded curve stops at 1', [-0.9, 0.5, 0.2], { tone: 'gold', size: 'xs', alpha: win(l, 8.8, 9.4, 12.2, 12.6) }),
]);

// ================================================ falling ================================================================
const fall = V.runOf(V.falling);
const FALL = ['f(w) = 1/(1 + 10w): decreasing', `start:  ${V.X0.map((v) => F(v, 2)).join(' ')}`, 't = 400:', fall.x.map((v) => F(v, 3)).join(' '), 'the largest is pulled down', 'keep: never decreasing, bounded'];
const falling = set('fa', (l) => [
  floor('fa-floor'), ...shelf('fa'),
  ...jarRow('fa-a', JX, UP, JZ, V.X0),
  ...jarRow('fa-b', JX, TOP, JZ, V.recurrentAt(fall, tau(l))),
  ...names('fa', 'start', '1/(1+10w)'),
  ...proof('fa-pf', SLATE, FALL, { froms: [0, 0, 0, 0, 1, 2], inks: inksFor(l, [0.4, 4.4, 8.4, 12.6], [0, 1, 1, 1, 2, 3]) }),
], (l, end) => [
  lab('reg', 'a regulator, not a memory', [JX + 0.85, 0.6, 0.4], { tone: 'ember', size: 'xs', alpha: win(l, 8.8, 9.4, 12.2, 12.6) }),
]);

export const PLAY = Object.freeze(keyed({
  id: 'rf01d2',
  title: 'Which curve may be a signal',
  scenes: [
    {
      id: 'linear', dur: 21, title: 'A straight lip keeps everything', model: 'our run: A = 0.1, B = 1, RK4 dt = 0.01',
      beats: [
        { at: 0.4, say: 'A linear signal never changes the shares, so a background stays forever.' },
        { at: 4.4, say: `Add 0.1 to every cell: shares ${F(bg.ratios[0], 3)} … ${F(bg.ratios[4], 3)}, kept to the end.` },
        { at: 8.4, say: 'Noise is amplified exactly as much as the pattern.' },
        { at: 12.6, say: `Shrink the pattern thirty times: the total still climbs to ${F(tiny.total, 3)}.` },
        { at: 16.8, say: 'A faint noise pattern alone would be blown up to B − A.' },
      ],
      camera: cam(21),
      shots: [{ at: 0.4, ...first }, step(8.4), step(12.6)],
    },
    {
      id: 'faster', dur: 17, title: 'A steep lip keeps one', model: 'our run: A = 0.1, B = 1, RK4 dt = 0.01',
      beats: [
        { at: 0.4, say: 'Faster than linear, w² or [w − 0.1]⁺: the largest cell wins.' },
        { at: 4.4, say: `Only one survives, at ${F(sq.x[0], 3)}: the loop holds one item.` },
        { at: 8.4, say: 'A working memory, as in c17, must hold several in order.' },
        { at: 12.6, say: 'Noise is quenched, but so is every second item.' },
      ],
      camera: cam(17),
      shots: [{ at: 0.4, ...first }, step(8.4), step(12.6)],
    },
    {
      id: 'ceiling', dur: 17, title: 'A threshold is not a ceiling',
      beats: [
        { at: 0.4, say: 'A threshold without a ceiling still grows without bound above it.' },
        { at: 4.4, say: `[w − 0.5]⁺ at w = 1, 10, 100: ${V.UNBOUNDED.join(', ')}.` },
        { at: 8.4, say: `Add a ceiling: the threshold-sigmoid gives ${V.BOUNDED.join(', ')}.` },
        { at: 12.6, say: 'The threshold cuts noise; only a ceiling stops the runaway.' },
      ],
      camera: cam(17),
      shots: [{ at: 0.4, ...first }, step(8.4), step(12.6)],
    },
    {
      id: 'falling', dur: 17, title: 'A falling lip pulls down', model: 'our run: A = 0.1, B = 1, RK4 dt = 0.01',
      beats: [
        { at: 0.4, say: 'A decreasing signal gives its strongest push to its weakest cell.' },
        { at: 4.4, say: `With f = 1/(1 + 10w) all five settle at ${F(fall.x[0], 3)}.` },
        { at: 8.4, say: 'The largest is pulled down: a regulator, not a memory.' },
        { at: 12.6, say: 'What may be a signal: never decreasing, and bounded. A sigmoid.' },
      ],
      camera: cam(17),
      shots: [{ at: 0.4, ...first }, step(8.4), step(12.6)],
    },
  ],
}));

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'Standard mathematics in our own words: signal functions in a recurrent shunting loop, what each shape keeps; on Wikipedia, Sigmoid function and Rectifier (neural networks) (CC BY-SA 4.0)',
  href: 'https://en.wikipedia.org/wiki/Sigmoid_function',
  note: 'No text or figure of Conscious Mind, Resonant Brain is reproduced. Every level is run by js/core/cmrb/signal.js recurrent (RK4, dt = 0.01, t = 400: our runs, labelled on screen) and checked in rf01-rigor.js.',
});
export const CAST = Object.freeze([
  part('a linear signal keeps noise', 'ledge', 'wood', 'linear',
    'a ledge of five jars run with f = w: every starting share, the added background too, is kept', 'a wooden shelf of glass jars whose levels keep their ratios',
    'rf01d2.linear', 'A jar spills what overflows, while a cell signals without losing its activity; the runs are numerical.'),
  part('a steep signal keeps one', 'shelf', 'wood', 'faster',
    'two rows of jars run with w² and [w − 0.1]⁺: one jar stays full, the others drain', 'a wooden shelf where every jar but the fullest empties',
    'rf01d2.faster', 'Draining jars lose water to the floor, while losing cells are inhibited by the winner.'),
  part('a threshold without a ceiling', 'weir', 'stone', 'ceiling',
    'the spill over the crest grows with every rise of the water, without limit', 'a stone overflow cistern spilling ever faster',
    'rf01d2.ceiling', 'A real cistern overflows its walls at last; the line [w − Γ]⁺ never stops rising.'),
  part('a falling signal regulates', 'float', 'glass', 'falling',
    'with f = 1/(1 + 10w) the fullest jar is drained toward the others until all five match', 'the lower row of jars levelling at 0.189',
    'rf01d2.falling', 'Jars level by sharing water, while here each cell is pushed toward the middle by its own signal.'),
]);

export const SETS = Object.freeze(gateLabels({ linear, faster, ceiling, falling }, PLAY, OBJ, PAT));
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
export { range };

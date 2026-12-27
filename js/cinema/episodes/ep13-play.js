/**
 * Episode 13 of the GEB cinema, "The incompleteness theorem": the screenplay (pure data), its index, credit and cast.
 *
 * The argument, in order:
 *   1. The liar: a candle whose flame burns only while its image is dark. Gödel trades "false" for "has no proof".
 *   2. Quine's trick: a stamp prints a phrase after its own quotation, so the sentence speaks of itself (quining).
 *   3. The arithmetic twin: a formula with a free variable is given its own Gödel number (arithmoquining). a=S0 becomes
 *      "1 209 600 = 1", false; its negation would come out true.
 *   4. The uncle: "no number forms a proof-pair with the arithmoquinification of a″". Arithmoquine the uncle with its own
 *      number u: G. G names exactly G's number, and says that string is no theorem (the Gödel sentence).
 *   5. If arithmetic proves only truths, G has no proof and is true (incompleteness: an iceberg below the sea line).
 *      Not-G is false, so it has no proof either (an undecidable sentence), though "G or not-G" is a theorem. Nor can
 *      TNT prove its own consistency.
 *   6. "0 proves G" fails, "1 proves G" fails, each by a bounded check, yet "no number proves G" is no theorem (a well
 *      whose every depth is checked and whose bottom never answers: omega-incompleteness).
 *   7. Two ways to plug the hole: add G, or add not-G with supernatural numbers; each extension splits again.
 *   8. The diagonal: any list of proofs misses its flipped diagonal (the learner builds it). Patch the list and a new one
 *      escapes, as each TNT+G has its own G′ (essential incompleteness).
 * Words are original; every claim on screen is computed (js/core/geb/quine.js, godel.js, diagonal.js, logic via truth
 * tables in incompleteness-cinema.js, godelnum-cinema.js; tests/cinema-ep13.test.mjs).
 *
 * Shot keys (ep13-forms.js): dust, liar:on|off, stamp:0|h|1|2, subst:0|1, mirror, ice, lock, well, fork:1|2, table:k.
 */
import { build } from '../../core/cinema/timeline.js';
import { phonedPlay } from './ep13-stand.js';
import { construction } from '../../core/geb/quine.js';

const FRONT = (z = 10, y = 0.8, x = 0, ly = 0.2) => ({ pos: [x, y, z], look: [0, ly, 0] });
/** The quined sentence the stamp prints (js/core/geb/quine.js construction, stage four). */
export const QUINED = construction('has no proof')[3];
/** The hold: build the row that differs from row n at place n. */
export const HOLD = Object.freeze({ id: 'diagonal', start: '', table: 0 });
const flicker = (from, to, every) => { const out = []; for (let t = from, k = 0; t < to; t += every, k += 1) out.push({ at: t, key: k % 2 ? 'liar:off' : 'liar:on', dur: 0.5, stagger: 0.1 }); return out; };

/** The screenplay before its phone keys are added. */
export const RAW = Object.freeze({
  id: 'ep13',
  title: 'The incompleteness theorem',
  scenes: [
    {
      id: 'liar', dur: 16, title: 'The liar',
      beats: [
        { at: 0.8, say: 'Here is a sentence: "This sentence is false."' },
        { at: 5.4, say: 'If it is true, it is false. If false, true.' },
        { at: 10.4, say: 'No truth value fits. The flame burns only when its image is dark.' },
      ],
      math: { at: 2.6, text: 'This sentence is false.' },
      camera: [{ at: 0, pos: [2.5, 3.5, 13], look: [0, -0.4, -0.6], span: 8 }, { at: 16, pos: [3.0, 1.0, 9.6], look: [0, -0.4, -0.6], span: 7.5 }],
      shots: [{ at: 0, key: 'dust', dur: 0 }, { at: 0.4, key: 'liar:on', dur: 4.0, lift: 1.2, stagger: 0.6, size: 6 }, ...flicker(6.0, 15.4, 1.4)],
    },
    {
      id: 'swap', dur: 14, title: 'One word changed',
      beats: [
        { at: 0.4, say: 'Gödel kept the shape and changed one word: not false, but unprovable.' },
        { at: 6.4, say: 'To say it of itself, a sentence needs its own name.' },
      ],
      math: { at: 4.0, text: 'This sentence has no proof.' },
      camera: [{ at: 3, pos: [3.0, 1.0, 9.8], look: [0, -0.4, -0.6], span: 7.5 }, { at: 14, pos: [1.6, 0.9, 10.2], look: [0, -0.4, -0.6], span: 7.5 }],
      shots: [{ at: 0.4, key: 'liar:on', dur: 1.2, stagger: 0.2 }],
    },
    {
      id: 'quote', dur: 18, title: 'The stamp',
      beats: [
        { at: 0.4, say: 'Quining: write a phrase after its own quotation.', concept: 'quining' },
        { at: 5.4, say: 'Stamp the phrase in quotes, then stamp it bare.' },
        { at: 11.6, say: 'The sentence speaks of exactly the sentence.' },
      ],
      math: { at: 12.6, text: QUINED },
      camera: [{ at: 3, ...FRONT(10.6, 0.4, -0.4, -1.0), span: 9.5 }, { at: 11.0, ...FRONT(10.4, 0.6, 0.2, -1.0), span: 9.5 }, { at: 14.6, pos: [1.0, 0.4, 6.6], look: [1.0, 0.1, 0], span: 5.2 }, { at: 18, pos: [1.1, 0.5, 6.4], look: [1.0, 0.1, 0], span: 5.2 }],
      shots: [{ at: 0.4, key: 'stamp:0', dur: 4.0, lift: 1.0, stagger: 0.6 }, { at: 5.0, key: 'stamp:h', dur: 0.2, stagger: 0 }, { at: 9.6, key: 'stamp:1', dur: 0.8, stagger: 0.2 }, { at: 12.0, key: 'stamp:2', dur: 0.8, stagger: 0.2 }],
    },
    {
      id: 'subst', dur: 20, title: 'Its own number',
      beats: [
        { at: 0.4, say: 'Gödel\'s twin of quining works on formulas with a free variable.' },
        { at: 5.4, say: 'a=S0 has the Gödel number 1 209 600.' },
        { at: 10.2, say: 'Put that number\'s numeral where a stood: arithmoquining.' },
        { at: 15.0, say: 'It now says 1 209 600 = 1. False. Its negation would be true.' },
      ],
      math: { at: 5.0, text: 'a=S0  →  2⁸ · 3³ · 5² · 7¹ = 1 209 600' },
      camera: [{ at: 3, ...FRONT(10.4, 1.2, 0.6, 0.6), span: 8 }, { at: 20, pos: [2.6, 1.8, 9.6], look: [-0.6, 0.8, -2], span: 8.5 }],
      shots: [{ at: 0.4, key: 'subst:0', dur: 4.0, lift: 1.0, stagger: 0.6 }, { at: 10.6, key: 'subst:1', dur: 3.0, lift: 0.8, stagger: 0.4 }],
    },
    {
      id: 'mirror', dur: 22, title: 'The uncle',
      beats: [
        { at: 0.4, say: 'The uncle: no number forms a proof-pair with the arithmoquinification of a″.' },
        { at: 6.0, say: 'Its Gödel number is u. Arithmoquine the uncle with u.' },
        { at: 11.0, say: 'The result names the number of itself, and says: that string has no proof.' },
        { at: 17.0, say: 'This is the Gödel sentence, G.', concept: 'the Gödel sentence' },
      ],
      camera: [{ at: 3, pos: [-2.4, 1.0, 9.6], look: [0, 0.2, -0.6], span: 7.5 }, { at: 22, pos: [2.4, 1.4, 9.4], look: [0, 0.2, -0.6], span: 7.5 }],
      shots: [{ at: 0.4, key: 'mirror', dur: 4.2, lift: 1.0, stagger: 0.6 }],
    },
    {
      id: 'iceberg', dur: 20, title: 'The iceberg',
      beats: [
        { at: 0.4, say: 'Suppose arithmetic proves only true sentences.' },
        { at: 5.2, say: 'If it proved G, G would be false. So it cannot.' },
        { at: 10.2, say: 'Then G is true, and has no proof.' },
        { at: 15.0, say: 'Truth reaches deeper than proof: incompleteness.', concept: 'incompleteness' },
      ],
      camera: [{ at: 3, pos: [0, 2.2, 11], look: [0, -0.9, 0], span: 8.5 }, { at: 20, pos: [1.4, 1.6, 10.6], look: [0, -1.0, 0], span: 8.5 }],
      shots: [{ at: 0.4, key: 'ice', dur: 4.4, lift: 0.8, stagger: 0.6 }],
    },
    {
      id: 'lock', dur: 22, title: 'The lock',
      beats: [
        { at: 0.4, say: 'Not-G is false, so a truthful system cannot prove it either.' },
        { at: 5.6, say: 'Neither G nor not-G: an undecidable sentence.', concept: 'undecidable sentence' },
        { at: 11.0, say: 'Yet "G or not-G" is a theorem, true by its form alone.' },
        { at: 16.4, say: 'And "TNT is consistent" has no proof in TNT, if it is.' },
      ],
      camera: [{ at: 3, ...FRONT(10.4, 0.6, 0, -0.3), span: 7 }, { at: 22, ...FRONT(10, 1.0, -0.5, -0.3), span: 7 }],
      shots: [{ at: 0.4, key: 'lock', dur: 4.0, lift: 0.8, stagger: 0.6 }],
    },
    {
      id: 'well', dur: 20, title: 'The well',
      beats: [
        { at: 0.4, say: '"0 is no proof of G." "1 is no proof of G." And on.' },
        { at: 5.6, say: 'Each is a check that ends, so each is a theorem.' },
        { at: 11.0, say: 'But "no number proves G" is not. The well has no bottom.' },
        { at: 16.0, say: 'All instances, and not the whole: omega-incompleteness.' },
      ],
      camera: [{ at: 3, ...FRONT(10.6, 0.6, 0, -0.4), span: 7 }, { at: 20, ...FRONT(10.2, 1.4, 0.5, -0.6), span: 7 }],
      shots: [{ at: 0.4, key: 'well', dur: 4.0, lift: 0.8, stagger: 0.6 }],
    },
    {
      id: 'fork', dur: 20, title: 'Two arithmetics',
      beats: [
        { at: 0.4, say: 'Plug the hole two ways: add G, or add not-G.' },
        { at: 5.6, say: 'With not-G, some number proves G: a supernatural, beyond every numeral.' },
        { at: 11.4, say: 'Like Euclid\'s fifth postulate, arithmetic branches.' },
        { at: 15.6, say: 'And each branch has its own G′, and branches again.' },
      ],
      camera: [{ at: 3, ...FRONT(10.6, 0.4, 0, 0), span: 8 }, { at: 20, ...FRONT(10.6, 0.8, 0.4, 0.2), span: 8.5 }],
      shots: [{ at: 0.4, key: 'fork:1', dur: 4.0, lift: 0.8, stagger: 0.6 }, { at: 16.0, key: 'fork:2', dur: 2.0, lift: 0.4, stagger: 0.4 }],
    },
    {
      id: 'table', dur: 20, title: 'The diagonal',
      beats: [
        { at: 0.4, say: 'Why can no list of proofs ever catch up?' },
        { at: 5.0, say: 'Write the proofs as rows of a table.' },
        { at: 9.6, say: 'Flip the diagonal: it differs from row n at place n.' },
        { at: 14.4, say: 'Now you: build that row yourself.' },
      ],
      hold: { at: 17.6, id: 'diagonal' },
      camera: [{ at: 3, ...FRONT(10.6, 0.4, 0, -0.2), span: 7 }, { at: 20, ...FRONT(10.2, 0.7, 0.4, -0.2), span: 7 }],
      shots: [{ at: 0.4, key: 'table:0', dur: 4.4, lift: 0.8, stagger: 0.6 }],
    },
    {
      id: 'patch', dur: 20, title: 'Patching',
      beats: [
        { at: 0.4, say: 'Add the escaped row, as TNT+G adds G. The gap closes.' },
        { at: 5.4, say: 'The bigger table has a new diagonal: TNT+G has its own G′.' },
        { at: 10.4, say: 'Add them all at once by a schema: Gödel\'s trick still works.' },
        { at: 15.2, say: 'No patch makes it whole: essential incompleteness.', concept: 'essential incompleteness' },
      ],
      camera: [{ at: 3, ...FRONT(11.4, 0.2, 0, -0.7), span: 7.5 }, { at: 20, ...FRONT(11.0, 0.5, -0.4, -0.7), span: 7.5 }],
      shots: [{ at: 0.4, key: 'table:1', dur: 2.6, lift: 0.5, stagger: 0.4 }, { at: 10.4, key: 'table:2', dur: 2.6, lift: 0.5, stagger: 0.4 }],
    },
    {
      id: 'coda', dur: 14, title: 'Coda',
      beats: [
        { at: 0.4, who: 'Figure', say: 'So arithmetic is broken?' },
        { at: 4.2, who: 'Ground', say: 'No. It is richer than any list of its proofs.' },
        { at: 9.2, say: 'Next: a program, and a cell, that copy themselves.' },
      ],
      camera: [{ at: 3, pos: [-1.2, 1.0, 10], look: [0, 0.2, -0.6], span: 7.5 }, { at: 14, pos: [0, 4.0, 14], look: [0, 0, 0], span: 10 }],
      shots: [{ at: 0.4, key: 'mirror', dur: 3.4, stagger: 0.5, lift: 0.6 }, { at: 8.6, key: 'dust', dur: 4.6, stagger: 0.7, lift: 1.0 }],
    },
  ],
});

/** What a phone shows at each caption: [arrives at, look, span] per scene (js/core/cinema/phone.js; ep07-stand.js phonedPlay). */
export const FRAMES = Object.freeze({
  liar: [[0, [-0.02, 0.63, -0.89], 7.94], [6.2, [0.04, -0.07, -0.7], 7.73]],
  swap: [[0, [-0.07, -0.06, -0.65], 7.5]],
  quote: [[0, [-0.5, 0.2, -0.12], 9.5], [6.2, [-0.3, -0.4, -0.05], 9.5], [12.4, [1.08, -0.4, 0.02], 5.2]],
  subst: [[0, [-0.1, 1.65, -0.12], 8], [6.2, [-0.36, -0.41, -0.62], 8.11], [11, [-0.51, 1.88, -1.46], 6.6], [15.8, [-0.55, 0.59, -1.89], 6.6]],
  mirror: [[0, [0.09, 1.16, -0.63], 7.5], [6.8, [0.03, 0.02, -0.41], 7.5]],
  iceberg: [[0, [0.05, -0.06, -0.24], 8.5]],
  lock: [[0, [0.2, 0.4, -0.09], 7], [6.4, [1.2, -0.05, 0], 5.6], [17.4, [-0.3, -0.05, 0], 7.4]],
  well: [[0, [-0.03, 0.47, -0.06], 7], [6.4, [-0.04, -0.5, 0], 7]],
  fork: [[0, [0.07, 1.09, -0.07], 8], [6.4, [0.02, -1.2, 0.02], 8.14], [16.4, [-0.07, 1.28, -0.04], 8.48]],
  table: [[0, [-0.04, 0.68, -0.02], 7], [5.8, [0.01, 0, 0.01], 7]],
  patch: [[0, [-0.03, 0.29, -0.1], 7.5]],
  coda: [[0, [0.07, 1.12, -0.65], 7.5], [5, [0.03, 0.05, -0.36], 8.29], [10, [0.02, 1.28, -0.36], 9.79]],
});
export const PLAY = Object.freeze(phonedPlay(RAW, FRAMES));

const BUILT = build(PLAY);

/** Each concept with the moment it is explained (the start of the caption that names it). */
export const INDEX = Object.freeze(BUILT.scenes.flatMap((s) => s.beats.filter((b) => b.concept).map((b) => Object.freeze({ concept: b.concept, t: Math.round((s.start + b.at) * 100) / 100, scene: s.id }))));

export const CREDIT = Object.freeze({
  text: 'Gödel\'s incompleteness theorems, Wikipedia, CC BY-SA 4.0',
  href: 'https://en.wikipedia.org/wiki/G%C3%B6del%27s_incompleteness_theorems',
  note: 'Captions and dialogue are original; the quined sentence, the Gödel numbers, the truth tables, the checks in the well and the diagonal tables on screen are computed.',
});

const part = (stands, anchor, material, scene, idea, thing, proof, breaks) => Object.freeze({ stands, anchor, material, scene, maps: Object.freeze([Object.freeze({ idea, thing })]), proof, breaks });

export const CAST = Object.freeze([
  part('the liar', 'candle', 'wax', 'liar', 'the liar is true exactly when it is false', 'a flame that burns only while its image is dark', 'incompleteness.liar',
    'a real flame and its image burn together; the liar can take neither value at all'),
  part('quining', 'rubber stamp', 'ink', 'quote', 'a phrase written after its own quotation', 'one stamp printed twice, once in quotation marks', 'incompleteness.stamp',
    'a stamp prints only its own face; quining works for any phrase you write'),
  part('the Gödel sentence', 'mirror', 'glass', 'mirror', 'a sentence whose subject is the sentence itself', 'a mirror that holds an image of what stands before it', 'incompleteness.mirror',
    'a mirror shows only what is before it; G says something about itself, that it has no proof'),
  part('incompleteness', 'iceberg', 'ice', 'iceberg', 'G is true but below what can be proved', 'the bulk of an iceberg lies below the waterline', 'incompleteness.iceberg',
    'an iceberg can be seen by diving; no proof inside the system ever reaches G'),
  part('an undecidable sentence', 'lock', 'iron', 'lock', 'neither G nor not-G has a proof, though G or not-G does', 'a lock whose two keyholes no key on the ring opens', 'incompleteness.lock',
    'a lock can be forced; a sound system has no way at all to settle G'),
  part('omega-incompleteness', 'well', 'stone', 'well', 'every instance "k is no proof" is checked, yet the general statement is not a theorem', 'a stone falls past every mark and no bottom answers', 'incompleteness.well',
    'shown here with MU in the MIU game, where the general fact is known from outside; for G it is not provable inside'),
  part('essential incompleteness', 'cage', 'brass', 'patch', 'every list of proofs misses its flipped diagonal, however it is patched', 'a cage where each new bar leaves a gap below', 'incompleteness.cage',
    'a cage can be built ever finer; every patched list of proofs still leaves one out'),
]);

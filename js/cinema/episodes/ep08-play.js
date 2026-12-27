/**
 * Episode 8 of the GEB cinema, "Typographical number theory": the screenplay (pure data). Numbers become strings of S
 * before 0, cut as notches in a wooden tally stick; S turns a brass odometer wheel; a sum lays two sticks end to end; a
 * net of thread is thrown over every number at once; a wooden fence has a post for each instance it can prove, and stone
 * dominoes fall to show induction (the station's palette, js/cinema/palettes.js). Words are original; every string and
 * number is computed by js/core/geb/tnt.js, and the laws are proved in ep08-rigor.js.
 *
 * Shot keys (ep08-forms.js): floor, numeral:0..3, wheel, open, squares, stamp, row, fence, fence:far, dominoes, rope.
 */
import { build } from '../../core/cinema/timeline.js';
import { phonedPlay } from './ep07-stand.js'; // a phone frame per caption, on the film's own camera path

const FRONT = (z = 9.6, y = 1.4, x = 0, look = 0.2) => ({ pos: [x, y, z], look: [0, look, 0] });

/** The screenplay before its phone keys are added (deep dives take their scenes from it through sceneOf). */
export const RAW = Object.freeze({
  id: 'ep08',
  title: 'Typographical number theory',
  scenes: [
    {
      id: 'numerals', dur: 18, title: 'Numerals',
      beats: [
        { at: 0.4, say: 'In this system, zero is written 0.' },
        { at: 4.4, say: 'S means one more: S0 is one, SS0 is two.' },
        { at: 9.2, say: 'SSS0 is three: count the S, like notches on a stick.' },
        { at: 14.0, say: 'A string of S before 0 is a numeral.', concept: 'numeral' },
      ],
      camera: [{ at: 0, pos: [0, 5.5, 12], look: [0, -1, 0], span: 7 }, { at: 5, ...FRONT(8.6, 1.2, 0, 0.4), span: 6 }, { at: 18, ...FRONT(8.2, 1.1, 0.3, 0.4), span: 6 }],
      shots: [{ at: 0, key: 'floor', dur: 0 }, { at: 0.4, key: 'numeral:0', dur: 3.2, stagger: 0.5, lift: 1.0 }, { at: 4.6, key: 'numeral:1', dur: 1.8, stagger: 0.3, lift: 0.5 }, { at: 7.0, key: 'numeral:2', dur: 1.8, stagger: 0.3, lift: 0.5 }, { at: 9.4, key: 'numeral:3', dur: 1.8, stagger: 0.3, lift: 0.5 }],
    },
    {
      id: 'successor', dur: 16, title: 'The successor',
      beats: [
        { at: 0.4, say: 'S is the successor: the number after a number.' },
        { at: 5.0, say: 'Each S clicks a wheel forward by one tooth.' },
        { at: 10.0, say: 'It only turns forward. Every number has a next one.' },
      ],
      camera: [{ at: 3, ...FRONT(9.0, 1.4, 0, 0.5), span: 6.6 }, { at: 16, ...FRONT(8.6, 1.6, -0.4, 0.5), span: 6.6 }],
      shots: [{ at: 0.4, key: 'wheel', dur: 3.6, stagger: 0.5, lift: 0.8 }],
    },
    {
      id: 'open', dur: 22, title: 'Open and closed',
      beats: [
        { at: 0.4, say: 'With a letter in it, (b+S0)=SS0 is neither true nor false.' },
        { at: 6.0, say: 'It waits for a number: an open formula, a property.' },
        { at: 11.0, say: '∃b: makes a sentence of it: some b works, S0. True.' },
        { at: 16.4, say: '∀b: makes another: every b works. False, already at 0.' },
      ],
      math: { at: 2.0, text: '(b+S0)=SS0' },
      camera: [{ at: 3, pos: [0, 1.6, 8.6], look: [0, -0.4, 0], span: 8.4 }, { at: 22, pos: [0.4, 1.9, 8.2], look: [0, -0.4, 0], span: 8.4 }],
      shots: [{ at: 0.4, key: 'open', dur: 3.6, stagger: 0.5, lift: 0.8 }],
    },
    {
      id: 'translate', dur: 20, title: 'Saying more with less',
      beats: [
        { at: 0.4, say: '"Square" is no symbol of TNT; say it with · and a quantifier.' },
        { at: 5.8, say: 'Two is not a square: ~∃b:(b·b)=SS0.' },
        { at: 10.6, say: 'Squares of pebbles hold 1, 4, 9 ... and never 2.' },
        { at: 15.4, say: 'Prime, cube, even: each is spelled out the same way.' },
      ],
      math: { at: 6.0, text: '~∃b:(b·b)=SS0' },
      camera: [{ at: 3, ...FRONT(9.0, 1.2, 0, -0.2), span: 8.4 }, { at: 20, ...FRONT(8.6, 1.4, 0.3, -0.2), span: 8.4 }],
      shots: [{ at: 0.4, key: 'squares', dur: 3.6, stagger: 0.5, lift: 0.8 }],
    },
    {
      id: 'derive', dur: 28, title: 'Axioms as stamps',
      beats: [
        { at: 0.4, say: 'TNT starts from five axioms, such as ∀a:(a+0)=a.' },
        { at: 5.4, say: 'An axiom is a stamp: put any numeral for a, and press.' },
        { at: 10.2, say: 'Your turn: press axioms until (SS0+SSS0) is a numeral.' },
        { at: 14.6, say: 'Stamps, add S and transitivity derive (S0+S0)=SS0 in seven lines.' },
        { at: 19.6, say: 'Arithmetic as strings and rules: typographical number theory.', concept: 'typographical number theory' },
        { at: 24.0, say: 'Follow the rules, never the meaning: no shortcuts.' },
      ],
      hold: { at: 10.8, id: 'press' },
      camera: [{ at: 3, ...FRONT(9.2, 1.0, 0, 0.6), span: 8.2 }, { at: 28, ...FRONT(8.8, 1.2, 0.3, 0.6), span: 8.2 }],
      shots: [{ at: 0.4, key: 'stamp', dur: 3.6, stagger: 0.5, lift: 0.8 }],
    },
    {
      id: 'quantifier', dur: 20, title: 'Quantifiers',
      beats: [
        { at: 0.4, say: '∀a: means "for every number a"; ∃a: means "for some a".' },
        { at: 5.6, say: '∀a:(a+0)=a throws one net over every number at once.' },
        { at: 11.2, say: 'Signs like ∀ and ∃ are quantifiers.', concept: 'quantifier' },
        { at: 15.4, say: 'Each one turns an open formula into a sentence.' },
      ],
      math: { at: 5.6, text: '∀a:(a+0)=a' },
      camera: [{ at: 3, pos: [0.4, 2.4, 10.0], look: [0, -0.2, 0], span: 11 }, { at: 20, pos: [1.0, 2.8, 9.6], look: [0, -0.2, 0], span: 11 }],
      shots: [{ at: 0.4, key: 'row', dur: 4.0, stagger: 0.6, lift: 0.9 }],
    },
    {
      id: 'fence', dur: 26, title: 'Post by post',
      beats: [
        { at: 0.4, say: 'Each case of (0+a)=a can be proved, one from the one above.' },
        { at: 5.8, say: '(0+0)=0, (0+S0)=S0, (0+SS0)=SS0: post after post, all sound.' },
        { at: 11.2, say: 'A rule "if all are theorems" would need infinitely many at once.' },
        { at: 16.4, say: 'Without induction, neither ∀a:(0+a)=a nor its negation follows.' },
        { at: 21.4, say: 'Every case provable, the whole not: omega-incompleteness.', concept: 'omega-incompleteness' },
      ],
      camera: [{ at: 3, pos: [0, 1.6, 10.2], look: [0, -0.3, 0], span: 11.4 }, { at: 26, pos: [-0.8, 1.9, 9.8], look: [0, -0.3, 0], span: 11.4 }],
      shots: [{ at: 0.4, key: 'fence', dur: 4.0, stagger: 0.6, lift: 0.8 }],
    },
    {
      id: 'supernatural', dur: 18, title: 'Supernatural numbers',
      beats: [
        { at: 0.4, say: 'So ~∀a:(0+a)=a could be added as an axiom, with no contradiction.' },
        { at: 6.0, say: 'Picture numbers beyond every numeral, numbers with no name.' },
        { at: 11.6, say: 'Such supernatural numbers show the axioms never pinned numbers down.' },
      ],
      camera: [{ at: 3, pos: [1.6, 1.6, 10.6], look: [1.6, -0.3, 0], span: 12 }, { at: 18, pos: [3.2, 1.9, 10.2], look: [2.6, -0.3, 0], span: 12 }],
      shots: [{ at: 0.4, key: 'fence:far', dur: 3.6, stagger: 0.6, lift: 0.6 }],
    },
    {
      id: 'induction', dur: 24, title: 'Induction',
      beats: [
        { at: 0.4, say: 'Instead, add one more rule. Show the claim for 0 ...' },
        { at: 5.4, say: '... and show: if it holds for a, it holds for Sa.' },
        { at: 10.8, say: 'The first domino falls, and each one fells the next: induction.', concept: 'induction' },
        { at: 16.6, say: 'Now ∀a:(0+a)=a is a theorem, for every number at once.' },
      ],
      math: { at: 16.0, text: '(0+0)=0   ∀a:<(0+a)=a ⊃ (0+Sa)=Sa>   ⟶   ∀a:(0+a)=a' },
      camera: [{ at: 3, pos: [-7.0, 2.0, 9.2], look: [0.8, -0.6, 0], span: 10 }, { at: 24, pos: [-6.2, 2.4, 9.6], look: [1.0, -0.6, 0], span: 10 }],
      shots: [{ at: 0.4, key: 'dominoes', dur: 3.0, stagger: 0.5, lift: 0.7 }],
    },
    {
      id: 'rope', dur: 22, title: 'The thin rope',
      beats: [
        { at: 0.4, say: 'If TNT proved every true sentence, listing theorems would settle arithmetic.' },
        { at: 6.0, say: 'Hilbert hoped a thin rope of simple reasoning could prove TNT consistent.' },
        { at: 11.6, say: 'Gödel showed no thinner rope holds: it takes a system as strong.' },
        { at: 17.0, say: 'And TNT, it turns out, is not complete.' },
      ],
      camera: [{ at: 3, ...FRONT(10.0, 1.2, 0, 0.2), span: 10 }, { at: 22, ...FRONT(9.6, 1.4, 0.3, 0.2), span: 10 }],
      shots: [{ at: 0.4, key: 'rope', dur: 3.6, stagger: 0.5, lift: 0.8 }],
    },
    {
      id: 'beyond', dur: 14, title: 'A fence no rule mends',
      beats: [
        { at: 0.4, say: 'Induction mended this fence.' },
        { at: 4.4, say: 'Gödel will build another: every post provable, the whole not.' },
        { at: 9.6, say: 'No rule we add will ever mend that one.' },
      ],
      camera: [{ at: 3, pos: [1.6, 1.6, 10.8], look: [1.6, -0.3, 0], span: 12 }, { at: 14, pos: [3.2, 1.9, 10.6], look: [2.6, -0.3, 0], span: 12 }],
      shots: [{ at: 0.4, key: 'fence:far', dur: 3.6, stagger: 0.6, lift: 0.6 }],
    },
    {
      id: 'coda', dur: 14, title: 'Coda',
      beats: [
        { at: 0.4, who: 'Figure', say: 'If every post holds, why not just say all of them?' },
        { at: 5.0, who: 'Ground', say: 'Saying is cheap. A proof must reach the whole fence.' },
        { at: 9.6, say: 'Next: one system, told at many levels.' },
      ],
      camera: [{ at: 3, ...FRONT(8.8, 1.2, 0, 0.4), span: 6.6 }, { at: 14, pos: [0, 5.5, 12], look: [0, -1, 0], span: 8 }],
      shots: [{ at: 0.4, key: 'numeral:3', dur: 3.6, stagger: 0.5, lift: 0.8 }, { at: 11.0, key: 'floor', dur: 2.9, stagger: 0.6, lift: -0.4 }],
    },
  ],
});

/**
 * What a phone shows at each caption: [arrives at, look, span] per scene (js/core/cinema/phone.js; ep07-stand.js phonedPlay).
 * Deep dives that borrow a scene (sceneOf) pass their screenplay through phonedPlay with these frames too.
 */
export const FRAMES = Object.freeze({
  numerals: [[0, [0, 0.3, 0], 4.6]],
  successor: [[0, [0.3, 0.4, 0], 4.8]],
  open: [[0, [0, -0.3, 0], 7.7]],
  translate: [[0, [-0.1, -0.5, 0], 8.4]],
  derive: [[0, [0.1, 0.9, 0], 7.4]],
  quantifier: [[0, [-0.2, -0.4, 0], 9.8]],
  fence: [[0, [0, 0.2, 0], 11.0]],
  supernatural: [[0, [1.6, -0.2, 0], 10], [6.8, [5.0, -0.1, 0], 8.6]],
  induction: [[0, [-3.4, 0, 0], 5.6], [6.2, [-2.6, 0, 0], 6.6], [11.4, [-0.4, -0.5, 0], 10.5]],
  rope: [[0, [0, 0.2, 0], 9.4]],
  beyond: [[0, [1.6, -0.2, 0], 10], [5.8, [5.0, -0.1, 0], 8.6]],
  coda: [[0, [0, 0.3, 0], 4.6]],
});
export const PLAY = Object.freeze(phonedPlay(RAW, FRAMES));

/** The interactive beat: the learner presses axioms 2 and 3 to turn (SS0+SSS0) into a numeral (ep08-hold.js). */
export const HOLD = Object.freeze({ id: 'press', start: '(SS0+SSS0)', goal: 'SSSSS0', maxMoves: 10 });

const BUILT = build(PLAY);

/** Each concept with the moment it is explained (the start of the caption that names it). */
export const INDEX = Object.freeze(BUILT.scenes.flatMap((s) => s.beats.filter((b) => b.concept).map((b) => Object.freeze({ concept: b.concept, t: Math.round((s.start + b.at) * 100) / 100, scene: s.id }))));

export const CREDIT = Object.freeze({
  text: 'Typographical Number Theory, Peano axioms and ω-consistent theory, Wikipedia, CC BY-SA 4.0',
  href: 'https://en.wikipedia.org/wiki/Typographical_Number_Theory',
  note: 'Captions and dialogue are original; every numeral, instance, translation and derivation on screen is computed or checked line by line. That ∀a:(0+a)=a needs induction, that supernatural numbers make a consistent model, and Gödel\'s answer to Hilbert are the sources\' claims, not computations.',
});

const C = (stands, anchor, material, scene, idea, thing, proof, breaks) => Object.freeze({ stands, anchor, material, scene, maps: Object.freeze([Object.freeze({ idea, thing })]), proof, breaks });
export const CAST = Object.freeze([
  C('a numeral', 'tally stick', 'wood', 'numerals', 'SSS0 names three: one S for each step from zero', 'a stick with three notches: one cut for each thing counted', 'tnt.numeral',
    'a stick runs out of wood; a numeral can always take one more S'),
  C('the successor', 'odometer', 'brass', 'successor', 'S makes the next number, and only ever goes up', 'a wheel that clicks one tooth forward and never back', 'tnt.successor',
    'a wheel of ten teeth comes round to where it began; the successor never returns to a number'),
  C('an axiom schema, specified', 'rubber stamp', 'brass', 'derive', 'from ∀a:x, any numeral put for a gives a theorem', 'one stamp, pressed anywhere, leaves its mark each time', 'tnt.specify',
    'a stamp leaves the same mark every time; specification changes the mark by the numeral put in'),
  C('a quantifier', 'net', 'thread', 'quantifier', '∀a: speaks of every number at once', 'one net thrown over the whole row, every number under it', 'tnt.net',
    'a net is finite and only the numbers drawn lie under it; ∀ covers infinitely many'),
  C('omega-incompleteness', 'fence', 'wood', 'fence', 'each instance (0+n)=n proved, while ∀a:(0+a)=a is not, without induction', 'every post set and checked, and no sign saying the whole fence is sound', 'tnt.fence',
    'a real fence ends and can be walked; this one has a post for every number and no last one'),
  C('induction', 'domino', 'stone', 'induction', 'the claim for 0, and from a to Sa, give it for every number', 'the first domino knocked, each knocking the next, topples them all', 'tnt.induction',
    'a row of dominoes ends after a dozen; induction reaches every number, and takes no time'),
]);

/**
 * For the deep dives (ep08-dK.js): the episode's scene `id` with new beats. Its picture, camera and timing stay the
 * episode's own, so its bodies and labels do too; a dive never stops for the episode's interactive beat or its formula.
 */
export function sceneOf(id, beats, extra = {}) {
  const s = RAW.scenes.find((x) => x.id === id);
  if (!s) throw new RangeError(`no scene "${id}"`);
  const { hold, math, ...rest } = s; void hold; void math;
  return Object.freeze({ ...rest, beats, ...extra });
}
export const castOf = (...scenes) => CAST.filter((c) => scenes.includes(c.scene));

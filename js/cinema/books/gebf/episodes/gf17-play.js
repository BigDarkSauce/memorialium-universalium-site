/**
 * Film gf17 of the GEB foundations (book gebf), "Fixed points, quines and Kleene's recursion theorem": the screenplay (pure data),
 * its index, credit and cast, and the staging that takes turns. Plan: docs/rebuild/gebf-study/01-PALACE-PLAN.md section 4 (gf17)
 * and coverage/s5.json; the narration is in our own words from phase3/ch17.md. Every number in a caption is computed
 * (./gf17-values.js).
 *
 *   regress   a program that prints itself; print("…") nests for ever: 10, 21, 36, 59, 98 letters        (bridge)  [mirror]
 *   press     the template used twice: quote it (59), fill the first gap: 54 + 59 = 113, equal          (ch17.A.1, A.2)  [press]
 *   markers   every gap filled: 171 letters, no program; bare: no program; quoting exact; no cheating   (A.2, A.3)
 *   sentence  Quine's sentence in four stages; the reader substitutes                                  (A.3)
 *   smn       the s-m-n theorem and its proof; s(e, 3) against e on (3, y): 20 of 20                   (C.1)    [cards]
 *   kleene    Rogers's statement; the proof one line a caption: d, v, e = d(v), the chain               (C.2)    [cards]
 *   toy       our toy language: F = own length; e 308 letters, F(e) 12; 20 of 20 lamps; next: no answer   (C.2)
 *   limits    F computable; the index is not fixed; infinitely many (padding, 5 of 5); Kleene 1938's form  (C.3)
 *   skeleton  six rows: table, diagonal, flip; four contradictions, two fixed points; Lawvere: 512 of 512  (E.1)  [ledger]
 *   code      self-reference only through a code and a substitution: without d, 0 of 20; honest ends     (E.2, E.3)
 *   hold      set the press                                                                              (hold)
 *   fork      the two dives: S, K, I and Θ; programs that use their own code                            (bridge)
 *   return    Figure and Ground; gf18; GEB's ep14 replication, ep16 loops, ep13 incompleteness           (bridge)
 *
 * Staging (taking turns): each caption either shows the thing it speaks of, close, with the slate gone (o), or the whole set with
 * the slate, while a slate line is spoken (w). The slate's pieces (ids with -pf) are in the set only on w captions; a phone frames
 * the thing on o and the slate on w.
 */
import { indexOf, part } from '../../../dive-kit.js';
import { phoned, cuts, fr, keyed, shots } from './gf16-play.js';
import * as V from './gf17-values.js';

export { phoned, cuts, fr, keyed, shots };
const beats = (ts, lines) => lines.map((l, i) => ({ at: ts[i], ...(typeof l === 'string' ? { say: l } : l) }));
export const T6 = Object.freeze([0.4, 4.4, 8.4, 12.4, 16.4, 20.4]);
const r1 = (x) => Math.round(x * 100) / 100;

// ---- the camera that takes turns ----------------------------------------------------------------------------------------
/** The whole set with the slate: the gf15/gf16 wide view. */
export const WIDE = Object.freeze({ pos: [-0.3, 1.0, 8.7], look: [-0.3, -0.45, 0], span: 10.4 });
const DIR = (() => { const d = [0, 1.45, 8.7]; const n = Math.hypot(...d); return d.map((x) => x / n); })();
/** A close view of the thing at `look`, `w` world units across a 16:10 frame (fov 42° high), from the wide view's direction. */
export const close = (look, w) => { const dist = (w / 2) / (Math.tan((21 * Math.PI) / 180) * 1.6); return { pos: look.map((x, i) => r1(x + DIR[i] * dist)), look, span: w }; };
/**
 * Desktop keys for a scene: each caption's view (close on the thing for o, the wide set for w) holds from 0.5 s into its caption
 * to just before the next change; a change flies over 0.8 s.
 */
export function deskCam(beatsOf, dur, pat, look, w) {
  const view = (k) => (pat[k] === 'o' ? close(look, w) : WIDE);
  const keys = [{ at: 0, ...view(0) }];
  for (let k = 1; k < beatsOf.length; k += 1) if (pat[k] !== pat[k - 1]) { const t = beatsOf[k].at; keys.push({ at: r1(t - 0.3), ...view(k - 1) }, { at: r1(t + 0.5), ...view(k) }); }
  keys.push({ at: dur, ...view(beatsOf.length - 1) });
  return keys;
}
/** The phone's frames: the thing on o, the slate on w, each change arriving 0.7 s into its caption. */
export const SLATEP = fr([2.95, -0.3, 0], 4.6);
export const phoneFrames = (beatsOf, pat, thing) => { const of = (k) => (pat[k] !== 'o' ? SLATEP : Array.isArray(thing) ? thing[k] ?? thing.at(-1) : thing); return cuts(beatsOf.map((b, k) => [k ? r1(b.at + 0.7) : 0, of(k)]).filter((x, k) => !k || of(k) !== of(k - 1))); };
/** A scene's camera from its beats, its letters, the thing's place and width, and the phone's frame of the thing. */
export const turns = (sc, pat, look, w, thing) => phoned(deskCam(sc.beats, sc.dur, pat, look, w), phoneFrames(sc.beats, pat, thing));
/** The letter of the caption playing at local time l. */
export const letterAt = (sc, pat, l) => pat[Math.max(0, sc.beats.filter((b) => l >= b.at).length - 1)];

// ---- the letters per scene: o (the thing, close) or w (the whole set with the slate) ----------------------------------------
export const PAT = Object.freeze({
  regress: 'ooow', press: 'oowooo', markers: 'oowo', sentence: 'oooo', smn: 'owwo', kleene: 'wwwwwo', toy: 'ooooo',
  limits: 'wwwow', skeleton: 'oowoww', code: 'owww', hold: 'ooo', fork: 'ooo', return: 'oo',
});
/** Where each scene's thing stands (look) and how wide a close view of it is; the phone's frame of the thing. */
export const THING = Object.freeze({
  regress: [[-2.75, -0.95, 0], 8.4, [fr([-3.3, -0.1, 0], 4.4), fr([-1.5, -0.8, 0], 4.6)]],
  press: [[-2.25, -0.95, 0], 8.4, fr([-1.3, -0.5, 0], 4.6)],
  markers: [[-2.0, -0.95, 0], 8.4, fr([-1.35, -0.55, 0], 4.0)],
  sentence: [[-2.0, -0.95, 0], 8.4, fr([-1.35, -0.25, 0], 4.2)],
  smn: [[-2.4, -0.95, 0], 8.4, fr([-2.3, -0.4, 0], 5.6)],
  kleene: [[-2.4, -0.95, 0], 8.4, fr([-2.4, -0.3, 0], 5.4)],
  toy: [[-2.3, -0.95, 0], 8.4, fr([-2.35, -0.45, 0], 5.3)],
  limits: [[-2.3, -0.95, 0], 8.4, fr([-2.3, -0.4, 0], 5.8)],
  skeleton: [[-2.25, -0.95, 0], 8.4, fr([-2.25, -0.35, 0], 5.0)],
  code: [[-2.3, -0.95, 0], 8.4, fr([-2.35, -0.45, 0], 5.3)],
  hold: [[-2.25, -0.95, 0], 8.4, fr([-1.35, -0.4, 0], 4.2)],
  fork: [[-2.3, -0.95, 0], 8.4, fr([-2.3, -0.45, 0], 5.6)],
  return: [[-2.3, -0.95, 0], 8.4, fr([-2.3, -0.3, 0], 5.6)],
});
/** A scene staged by its letters and its thing: the camera that takes turns, and a shot at every caption. */
export const stage = (o, pat, [look, w, thing]) => ({ ...o, camera: turns(o, pat, look, w, thing), shots: shots(o.beats.map((b) => b.at)) });
const scene = (o) => stage(o, PAT[o.id], THING[o.id]);

const P = V.PARTS;
export const PLAY = Object.freeze(keyed({
  id: 'gf17',
  title: 'Fixed points, quines and Kleene\'s recursion theorem',
  scenes: [
    scene({
      id: 'regress', dur: 16, title: 'A program that prints itself',
      beats: beats(T6, [
        { say: 'A quine: a program whose output is exactly its own text.', concept: 'quine' },
        'First try: print("…"), where the dots must hold the whole program.',
        `Each copy needs a copy inside: ${V.REGRESS.map((r) => r.length).join(', ')} letters; never closed.`,
        'No finite text holds itself as a proper part. Drop the copy.',
      ]),
    }),
    scene({
      id: 'press', dur: 24, title: 'One template, used twice',
      beats: beats(T6, [
        { say: 'The trick: a template t with a gap %, used twice.', concept: 'template and quotation' },
        `Once as code, once as quoted data: t has ${P.template} letters.`,
        `Step 1: quote t. Marks and ${P.escapes} escapes make ${P.quoted} letters.`,
        `Step 2: put the quotation in the first gap: ${P.code} + ${P.quoted} = ${P.total}.`,
        'Step 3: run it. It prints t with t\'s quotation in the gap.',
        `Output against source, letter by letter: ${V.SAME.same} of ${V.SAME.of} equal.`,
      ]),
    }),
    scene({
      id: 'markers', dur: 16, title: 'Why the quoting must be exact',
      beats: beats(T6.slice(0, 4), [
        `Fill every % instead: ${V.ALL.length} letters, and no longer a program.`,
        'Skip the quoting: bare code lands in the gap, and it will not run.',
        'A press copies by force; a quine is equal only because quoting is exact.',
        'Reading its own file is cheating: the text must come from inside.',
      ]),
    }),
    scene({
      id: 'sentence', dur: 16, title: 'Quine\'s sentence',
      beats: beats(T6.slice(0, 4), [
        `The same trick in words. Start with a predicate: "${V.SAID}".`,
        'Add the instruction: "when preceded by its quotation".',
        'Quote that phrase, and set the quotation before it.',
        'The sentence now speaks of itself; the reader does the substitution.',
      ]),
    }),
    scene({
      id: 'smn', dur: 16, title: 'Building an input into a program', model: 'our toy language: programs are texts',
      beats: beats(T6.slice(0, 4), [
        { say: 's-m-n theorem: s(e, x) is program e with input x built in.', concept: 's-m-n theorem' },
        'φₛ₍ₑ,ₓ₎(y) = φₑ(x, y) for every y, and s is total and computable.',
        'Proof: s writes x into e\'s text. It edits e, never runs it.',
        `Our e: 10x + y. s(e, 3) matches it on 0..19: ${V.SMN_SAME} of 20.`,
      ]),
    }),
    scene({
      id: 'kleene', dur: 24, title: 'The recursion theorem, step by step',
      beats: beats(T6, [
        { say: 'Theorem: each total computable F has an e with φₑ = φ of F(e).', concept: 'Kleene\'s second recursion theorem' },
        '1. Let d(x) = s(x, x): program x with its own text built in.',
        '2. Program v, on (x, y), runs F(d(x)) on y. It is computable.',
        '3. Put e = d(v). Then φₑ(y) = φᵥ(v, y), by s-m-n.',
        '4. That is F(d(v)), which is F(e), run on y. ∎',
        'Equal behaviour, not equal text: e and F(e) may look nothing alike.',
      ]),
    }),
    scene({
      id: 'toy', dur: 20, title: 'A program that knows its length', model: 'our toy language: programs are texts',
      beats: beats(T6.slice(0, 5), [
        'In our toy language, F turns p into "answer p\'s length".',
        `The construction gives e, ${V.FP.e.length} letters long. F(e) is ${V.FE}: ${V.FE.length} letters.`,
        `On inputs 0 to 19 both answer ${V.FP_OUT}: ${V.FP_AGREE.equal} of 20 lamps lit.`,
        'Two different texts, one behaviour: a fixed point of behaviour, not of text.',
        `F = next text: e and its successor both answer nothing, ${V.NEXT.same} of 20.`,
      ]),
    }),
    scene({
      id: 'limits', dur: 20, title: 'What the theorem needs',
      beats: beats(T6.slice(0, 5), [
        'Rogers\'s fixed-point theorem (his 1967 book) states it for total computable F.',
        'Not computable? "Loop if φₑ(0) halts, else answer 0" has no fixed point.',
        'The index itself need not be fixed: e + 1 is never e.',
        `Infinitely many fixed points: padding v with spaces gives ${V.PAD_OK} of ${V.PADS.length} here.`,
        'Kleene 1938: each computable Q has a p with φₚ(y) = Q(p, y).',
      ]),
    }),
    scene({
      id: 'skeleton', dur: 24, title: 'One ledger, six stripes',
      beats: beats(T6, [
        { say: 'Each diagonal argument: a table, its diagonal, and a flip.', concept: 'the diagonal skeleton' },
        'Cantor, Russell, the liar, halting: the flip has no fixed point.',
        'So the table cannot hold its flipped diagonal: a contradiction.',
        'Gödel and Kleene: codes and substitution force a fixed point instead.',
        'Lawvere: g onto Yᴬ forces a fixed point for every t: Y → Y.',
        `Checked: all ${V.LAW.maps} maps g on three points miss the flip, ${V.LAW.missed} of ${V.LAW.maps}.`,
      ]),
    }),
    scene({
      id: 'code', dur: 16, title: 'Through a code, never by naming', model: 'our toy language: programs are texts',
      beats: beats(T6.slice(0, 4), [
        `Take the diagonal step out: e′ answers ${V.NOSELF.answer}, F(e′) ${V.NOSELF.length}. ${V.NOSELF.same} of 20.`,
        'Self-reference passes through a code and a substitution, never a bare name.',
        'The ends differ: size, undecidability, unprovability, existence.',
        'Gödel\'s G is no liar: provable is not the same as true.',
      ]),
    }),
    {
      id: 'hold', dur: 14, title: 'Set the press',
      beats: beats([0.4, 4.4, 8.6], [
        'Your turn: set the press until the print equals the source.',
        'Move the gap; fill the first gap or every gap; quote or not.',
        'Only one setting prints itself, letter for letter.',
      ]),
      hold: { at: 9.4, id: 'press' },
    },
    {
      id: 'fork', dur: 14, title: 'Two ways deeper',
      beats: beats(T6.slice(0, 3), [
        { say: 'Combinators S, K and I compute by copying and dropping, with no variables.', concept: 'combinators S, K, I' },
        { say: 'Turing\'s Θ: Θ f becomes f (Θ f) in two steps.', concept: 'fixed-point combinator Θ' },
        'Programs that use their own code prove halting and Rice again.',
      ]),
    },
    {
      id: 'return', dur: 12, title: 'Figure and Ground',
      beats: beats([0.4, 5.6], [
        'Figure: so a program can hold itself? Ground: only through its code.',
        'Next: episode 18, Gödel numbering. In GEB: episodes 14, 16 and 13.',
      ]),
    },
  ].map((o) => (o.camera ? o : scene(o))),
}));

export const INDEX = indexOf(PLAY);

export const CREDIT = Object.freeze({
  text: 'Standard mathematics in our own words: quines, the s-m-n theorem, Kleene\'s recursion theorem and the diagonal skeleton; read before the design: R. Zach and the Open Logic Project, "Computability Theory" (the s-m-n theorem, the fixed-point theorem in its two equivalent forms and its proof through diag; open textbook, CC BY); the Stanford Encyclopedia of Philosophy, "Recursive Functions" (Theorem 3.5, Kleene 1938); Wikipedia, "Kleene\'s recursion theorem" (Rogers\'s fixed-point theorem, Rogers 1967; Kleene\'s second recursion theorem) and "Quine (computing)"; on how a hand press is built: Wikipedia, "Printing press"',
  href: 'https://builds.openlogicproject.org/content/computability/computability-theory/computability-theory.pdf',
  note: 'No text or figure of Gödel, Escher, Bach is reproduced. Every length, count and verdict on screen is computed by js/core/gebf/kleene.js, gf17-cinema.js and diagonal-pattern.js, and js/core/geb/quine.js; the quine was also run in node and compared byte for byte (tests/cinema-gf17.test.mjs). Our toy language and its programs are our own model; the theorems are proved on screen and the samples only picture them.',
});

export const CAST = Object.freeze([
  part('the regress', 'mirror tunnel', 'glass', 'regress',
    'each frame in the glass is one more copy the naive print("…") needs inside itself; the frames shrink and never end, as the attempt never closes', 'a tall mirror in a wooden frame on two feet, a second glass facing it, frames inside frames on the glass',
    'gf17.regress', 'The opening image only: a mirror tunnel never ends, while the constructed fixed point is finite and is built in two steps.'),
  part('the template used twice', 'printing press', 'brass', 'press',
    'the brass forme holds the template once; the press prints it with its own quotation set into the gap; the sheet is the program and the program prints the sheet', 'a hand press: wooden cheeks, head and winter, a stone bed with a brass forme, an iron screw, platen and bar; the setting board and the printed sheet beside it',
    'gf17.press', 'A press copies by force and does not care if a letter is escaped; the quine is equal only because quoting is exact, and one mis-escaped mark breaks it.'),
  part('s-m-n and the fixed point', 'punched card', 'wax', 'kleene',
    'each card is a program text; s writes an input onto a card without running it; v, d(v) and F(e) are three cards, and a lamp row shows where two cards answer alike', 'cream cards in wooden feet with a row of punched holes and the program below, a lamp row on an iron rail',
    'gf17.kleene', 'Two cards of quite different texts light the same lamps: equal behaviour, not equal text, which no copying of cards would give.'),
  part('the diagonal skeleton', 'ledger', 'stone', 'skeleton',
    'each row of the ledger is one diagonal argument; its ink stripe is the diagonal, its flip written beside; a red cross where the flip has no fixed point, a wax seal where a fixed point is forced', 'a dark ledger board on two legs, six rows each with a coloured ink stripe, crosses and seals',
    'gf17.skeleton', 'A ledger suggests tables of digits; in Kleene\'s and Gödel\'s rows the entries are programs and sentences, and their flips are not bit flips.'),
]);

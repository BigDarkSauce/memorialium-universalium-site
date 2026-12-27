/**
 * Film gf04 of the GEB foundations (book gebf), "Propositional logic II: proof, soundness and completeness": the screenplay
 * (pure data), its index, credit and cast. Plan: docs/rebuild/gebf-study/01-PALACE-PLAN.md section 4 (gf04) and
 * coverage/s1.json; the narration is in our own words from phase3/ch04.md. Every number in a caption is computed
 * (./gf04-values.js).
 *
 *   system      the mill returns with three brass templates K, S, N and a press (MP); rows checked     (ch04.A.1)   [templates]
 *   identity    ⊢ p → p in five lines, one line per beat; a hand had to choose B                    (ch04.A.2)   [templates]
 *   checker     three tests per line; MP backwards refused; the hold: find the substitution         (ch04.A.3)   [templates]
 *   bell        the deduction theorem and its proof by induction, case by case                      (ch04.B.1)   [bell]
 *   transform   {p, p → q} ⊢ q re-engraved into 11 lines; a bare p is held back by the glass         (ch04.B.1)   [bell]
 *   fantasy     GEB's fantasy rule as a metatheorem; 5, 17, 53, 161 lines; natural deduction        (ch04.B.2-3) [bell]
 *   funnel      soundness by induction on the lines: clear water stays clear                        (ch04.C.1)   [funnel]
 *   unprovable  (p → q) → q false at F, F, so no derivation; consistency                            (ch04.C.2)   [funnel]
 *   muddy       an unsound rule muddies every bowl; ex falso in seven lines                          (ch04.C.3)   [funnel]
 *   fold        Kalmár's lemma; four boards fold on q, then on p: one strip of 1708 lines            (ch04.D.1)   [fold]
 *   jar         Lindenbaum's jar, the truth lemma; 2570 tautologies; proofs grow as 2^n             (ch04.D.2-3) [fold]
 *   beyond      the mill's door opens onto a chain and a key ring: the two dives                     (bridge)
 *   coda        Figure and Ground; next station; the GEB stations this prepares
 */
import { indexOf, part } from '../../../dive-kit.js';
import * as V from './gf04-values.js';

const at = (t, pos, look, span = 10) => ({ at: t, pos, look, span });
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
// phone framings: the diving bell on its stand, the slate of cases, the tablet of eleven lines
const BELL_BE = { look: [-3.0, 0.4, 0], span: 4.6 }; const CASES_BE = { look: [2.8, 0.6, 0], span: 5.8 };
const BELL_TR = { look: [-4.2, 0.4, 0], span: 3.8 }; const TABLET_TR = { look: [1.6, 0.6, 0], span: 7.3 };
// Camera keys at a scene's very end move 1.6 s earlier, so the path glides into the next scene's first key instead of jumping.
const keyed = (play) => ({ ...play, scenes: play.scenes.map((s) => ({ ...s, camera: s.camera.map((c) => (c.at >= s.dur - 0.01 ? { ...c, at: s.dur - 1.6 } : c)), shots: s.shots.map((sh, k) => ({ ...sh, key: `${s.id}#${k}` })) })) });
const first = { dur: 3.0, stagger: 0.6, lift: 0.8 };
const step = (t) => ({ at: t, dur: 1.0, stagger: 0.2 });
const [L0, L1, L2, L3] = V.HS.lengths;

export const PLAY = Object.freeze(keyed({
  id: 'gf04',
  title: 'Propositional logic II: proof, soundness and completeness',
  scenes: [
    {
      id: 'system', dur: 24, title: 'Three templates and a press',
      beats: [
        { at: 0.4, say: 'The mill returns, with three brass templates and one press.' },
        { at: 4.4, say: 'Formulas use atoms, ¬ and →. A template\'s slots take any formula.', concept: 'axiom schema' },
        { at: 8.6, say: `${V.K_YES.f} fits K with A = p, B = q.` },
        { at: 12.6, say: `${V.K_NO.f} does not: the last slot must repeat A.` },
        { at: 16.6, say: 'The press is modus ponens: from C and C → B, stamp B.', concept: 'modus ponens' },
        { at: 20.6, say: `Every instance is true: K and N on ${V.SCHEMA_ROWS.K} rows, S on ${V.SCHEMA_ROWS.S}.` },
      ],
      camera: [at(0, [0.0, 1.4, 11.4], [0.0, 0.5, 0], 11), at(24, [0.4, 1.3, 11.0], [0.2, 0.5, 0], 11)],
      shots: [{ at: 0.4, ...first }, step(8.6), step(12.6), step(16.6)],
    },
    {
      id: 'identity', dur: 28, title: 'p → p in five lines',
      beats: [
        { at: 0.4, say: 'Theorem: ⊢ p → p. No rule sees it; it must be assembled.', concept: 'derivation' },
        { at: 4.4, say: `Line 1, S: A = ${V.ID_SUB.S.A}, B = ${V.ID_SUB.S.B}, C = ${V.ID_SUB.S.C}.` },
        { at: 8.4, say: `Line 2, K: A = ${V.ID_SUB.K2.A}, B = ${V.ID_SUB.K2.B}.` },
        { at: 12.4, say: 'Line 3: the press joins line 2 to line 1.' },
        { at: 16.4, say: `Line 4, K: A = ${V.ID_SUB.K4.A}, B = ${V.ID_SUB.K4.B}.` },
        { at: 20.0, say: 'Line 5: the press joins 4 to 3, and stamps p → p.' },
        { at: 23.8, say: 'Someone chose B = p → p. Checking is easy; finding is not.' },
      ],
      camera: phoned([at(0, [0.0, 1.2, 11.0], [0.0, 0.4, 0], 10.5), at(28, [0.3, 1.2, 10.6], [0.1, 0.4, 0], 10.5)], cuts([[0, fr([-2.6, 2.05, 0], 4.8)], [9.1, fr([3.3, 2.05, 0], 3.2)], [13.1, fr([0.2, 0.1, 0], 7.9)], [17.1, fr([3.3, 2.05, 0], 3.2)], [20.7, fr([0.2, 0.1, 0], 7.9)]])),
      shots: [{ at: 0.4, ...first }, step(4.4), step(8.4), step(12.4), step(16.4), step(20.0), step(23.8)],
    },
    {
      id: 'checker', dur: 19, title: 'A checker reads every line',
      beats: [
        { at: 0.4, say: 'For each line the checker asks: hypothesis, template instance, or pressed?' },
        { at: 4.6, say: 'Each test is pattern matching, finite: checking a proof is decidable.' },
        { at: 8.8, say: 'A fake proof: from q and p → q, conclude p.' },
        { at: 12.6, say: `Refused: ${V.FAKE_FAULT}.` },
        { at: 16.4, say: 'Your turn: fill the slots so the press accepts p → p.' },
      ],
      camera: [at(0, [0.0, 1.2, 10.6], [0.0, 0.4, 0], 10), at(19, [0.2, 1.2, 10.4], [0.1, 0.4, 0], 10)],
      shots: [{ at: 0.4, ...first }, step(8.8)],
      hold: { at: 18.6, id: 'slots' },
    },
    {
      id: 'bell', dur: 22, title: 'A diving bell carries an assumption',
      beats: [
        { at: 0.4, say: 'Deduction theorem: if Γ, A ⊢ B, then Γ ⊢ A → B.', concept: 'deduction theorem' },
        { at: 4.6, say: 'Proof: show Γ ⊢ A → C for every line C, by induction.' },
        { at: 8.8, say: 'C an axiom or in Γ: write C, then K, then press. Three lines.' },
        { at: 13.0, say: 'C is A itself: A → A, the five-line proof.' },
        { at: 17.2, say: 'C pressed from D and D → C: S, then two presses.' },
      ],
      camera: phoned([at(0, [0.0, 1.6, 11.4], [0.0, 0.3, 0], 11), at(22, [0.4, 1.5, 11.0], [0.2, 0.2, 0], 11)], [[0, BELL_BE], [8.8, BELL_BE], [9.4, CASES_BE]]),
      shots: [{ at: 0.4, ...first }],
    },
    {
      id: 'transform', dur: 24, title: 'Eleven lines come up',
      beats: [
        { at: 0.4, say: 'Run the recipe on p, p → q ⊢ q, discharging p.' },
        { at: 4.6, say: 'The line p was A itself: it rises as p → p, five lines.' },
        { at: 8.8, say: 'p → q stays in Γ; K re-engraves it p → (p → q).' },
        { at: 13.0, say: 'The line q was pressed: S and two presses give p → q.' },
        { at: 17.2, say: `${V.DED_ROWS.length} lines, every one checked: p → q from p → q alone.` },
        { at: 20.8, say: 'A bare p may not leave the bell: p alone is no theorem.' },
      ],
      camera: phoned([at(0, [0.0, 1.4, 11.6], [0.0, 0.4, 0], 11.4), at(24, [0.3, 1.4, 11.2], [0.2, 0.4, 0], 11.4)], [[0, BELL_TR], [4.5, BELL_TR], [5.3, TABLET_TR], [20.7, TABLET_TR], [21.5, BELL_TR]]),
      shots: [{ at: 0.4, ...first }, step(4.6), step(8.8), step(13.0), step(20.8)],
    },
    {
      id: 'fantasy', dur: 20, title: 'The fantasy rule, and the cost of having none',
      beats: [
        { at: 0.4, say: 'GEB\'s fantasy rule is a primitive rule; here it is a metatheorem.', concept: 'fantasy rule' },
        { at: 4.6, say: 'Nested fantasies are discharges, the innermost first.' },
        { at: 8.6, say: `Hypothetical syllogism, three discharges: ${L0}, ${L1}, ${L2}, then ${L3} lines.` },
        { at: 12.8, say: `Natural deduction builds the rule in: ${V.ND_STEPS.length} short steps.` },
        { at: 16.6, say: 'Both prove exactly the same theorems: the tautologies.' },
      ],
      camera: phoned([at(0, [0.4, 1.2, 11.2], [0.4, 0.3, 0], 11), at(20, [0.6, 1.2, 11.0], [0.5, 0.3, 0], 11)], [[0, fr([-2.25, 0.3, 0], 6.1)]]),
      shots: [{ at: 0.4, ...first }, step(8.6), step(12.8)],
    },
    {
      id: 'funnel', dur: 20, title: 'Soundness: clear water stays clear',
      beats: [
        { at: 0.4, say: 'Soundness: if Γ ⊢ A then Γ ⊨ A. Theorems are tautologies.', concept: 'soundness' },
        { at: 4.6, say: 'Fix a valuation making Γ true, and induct on the lines.' },
        { at: 8.6, say: 'An axiom line is true: every instance is a tautology. Hypotheses, by choice.' },
        { at: 12.8, say: 'A pressed line: C and C → B true leave B no false row.' },
        { at: 16.6, say: 'The water stands for truth under every valuation at once.' },
      ],
      camera: [at(0, [0.0, 1.5, 11.0], [0.0, 0.2, 0], 10.5), at(20, [0.3, 1.4, 10.6], [0.1, 0.2, 0], 10.5)],
      shots: [{ at: 0.4, ...first }],
    },
    {
      id: 'unprovable', dur: 14, title: 'One false row, no proof',
      beats: [
        { at: 0.4, say: `${V.UNPROV} is false at p = F, q = F.` },
        { at: 4.4, say: 'So, by soundness, no derivation ends in it, however long.' },
        { at: 8.6, say: 'Consistency: H never proves both A and ¬A; one is false on each row.', concept: 'consistency' },
      ],
      camera: phoned([at(0, [0.0, 1.2, 10.4], [0.0, 0.4, 0], 9.5), at(14, [0.2, 1.2, 10.2], [0.1, 0.4, 0], 9.5)], cuts([[0, fr([1.12, 0.3, 0], 6.75)], [9.3, fr([0, -0.3, 0], 4.85)]])),
      shots: [{ at: 0.4, ...first }],
    },
    {
      id: 'muddy', dur: 24, title: 'A muddy pipe',
      beats: [
        { at: 0.4, say: 'Add a rule: from A → B and B, infer A.' },
        { at: 4.4, say: 'Premises q → p, p hold where p = T, q = F.' },
        { at: 8.4, say: 'Yet the rule yields q, false there: the new rule is unsound.' },
        { at: 12.4, say: `Worse: once A and ¬A are derived, any B follows in ${V.EXPLODE.length} lines.` },
        { at: 16.4, say: '¬A, K, press: ¬B → ¬A. N, press: A → B. A, press: B.' },
        { at: 20.4, say: 'A system that proves everything says nothing.' },
      ],
      camera: [at(0, [0.0, 1.5, 11.2], [0.0, 0.3, 0], 11), at(24, [0.3, 1.5, 11.0], [0.1, 0.3, 0], 11)],
      shots: [{ at: 0.4, ...first }, step(12.4)],
    },
    {
      id: 'fold', dur: 26, title: 'Kalmár: a wall of switchboards folding in pairs',
      beats: [
        { at: 0.4, say: 'Completeness: every tautology is a theorem. Kalmár builds the proof from the table.', concept: 'completeness' },
        { at: 4.6, say: 'Kalmár\'s lemma: a row\'s literals derive A or ¬A, whichever is true.', concept: 'Kalmar\'s lemma' },
        { at: 8.8, say: 'Proved by structure, case by case: K, ex falso, and one more lemma.' },
        { at: 13.0, say: `${V.KAL_F}: ${V.KAL.rows} boards, one derivation under each row.` },
        { at: 17.0, say: 'Fold on q: boards differing only in q merge, by the cases lemma.' },
        { at: 21.0, say: `Fold on p: one strip, from no assumptions, ${V.KAL.lines} lines.` },
      ],
      camera: phoned([at(0, [0.0, 1.3, 11.4], [0.0, 0.4, 0], 11), at(26, [0.2, 1.3, 11.0], [0.0, 0.4, 0], 11)], cuts([[0, fr([0, 0.6, 0], 5.0)], [17.7, fr([0, 0.2, 0], 6.4)]])),
      shots: [{ at: 0.4, ...first }, { at: 17.0, dur: 2.2, stagger: 0.3, lift: 0.4 }, { at: 21.0, dur: 2.0, stagger: 0.3, lift: 0.4 }],
    },
    {
      id: 'jar', dur: 20, title: 'A jar filled to the brim',
      beats: [
        { at: 0.4, say: 'A second proof, the one that lifts to quantifiers: Lindenbaum\'s jar.', concept: 'maximal consistent set' },
        { at: 4.4, say: 'Take each formula in turn if consistency survives; else its negation.' },
        { at: 8.4, say: 'The full jar is maximal consistent; its true atoms are those inside.' },
        { at: 12.4, say: `All ${V.DEPTH3.tautologies} tautologies of depth ≤ 3 in p, q: every derivation checks.` },
        { at: 16.4, say: 'Folding hides the length: 2ⁿ row derivations for n atoms.' },
      ],
      camera: [at(0, [0.0, 1.3, 10.8], [0.0, 0.3, 0], 10), at(20, [0.3, 1.3, 10.6], [0.1, 0.3, 0], 10)],
      shots: [{ at: 0.4, ...first }],
    },
    {
      id: 'beyond', dur: 12, title: 'The mill\'s door opens',
      beats: [
        { at: 0.4, say: 'Compactness: a set is satisfiable if every finite part is.', concept: 'compactness' },
        { at: 4.2, say: 'Drop N, and a strange reading of ¬ shows N was needed.', concept: 'independence' },
        { at: 8.0, say: 'Three keys called complete: logic proves neither p nor ¬p.', concept: 'negation-completeness' },
      ],
      camera: [at(0, [0.0, 1.2, 10.4], [0.0, 0.3, 0], 9.5), at(12, [0.2, 1.2, 10.0], [0.0, 0.3, 0], 9.5)],
      shots: [{ at: 0.4, ...first }],
    },
    {
      id: 'coda', dur: 12, title: 'Figure and Ground',
      beats: [
        { at: 0.4, say: 'Figure: three templates and one press reach every tautology?' },
        { at: 4.2, say: 'Ground: every one, and nothing false. Checking is easy; finding is hard.' },
        { at: 8.0, say: 'Next: gf05, sets. This prepares GEB ep07 propcalc, ep08 TNT, ep04 geometry.' },
      ],
      camera: [at(0, [0.0, 1.0, 10.4], [0.0, 0.2, 0], 10), at(12, [0.0, 1.2, 11.0], [0.0, 0.3, 0], 10.5)],
      shots: [{ at: 0.4, ...first }],
    },
  ],
}));

export const INDEX = indexOf(PLAY);

export const CREDIT = Object.freeze({
  text: 'Standard mathematics in our own words: Hilbert systems, the deduction theorem, soundness and Kalmár\'s completeness proof; on Wikipedia, Hilbert system and Propositional calculus (CC BY-SA 4.0)',
  href: 'https://en.wikipedia.org/wiki/Hilbert_system',
  note: 'No text or figure of Gödel, Escher, Bach is reproduced. Every derivation on screen is built and checked by js/core/gebf/hilbert.js (and gf04-cinema.js); the chain of formulas in dive 1 is our model, labelled on screen.',
});

export const CAST = Object.freeze([
  part('the Hilbert system', 'mill wheel', 'iron', 'system',
    'three axiom schemas K, S, N and one rule MP produce every line; each schema is true on all its rows', 'the iron wheel of the mill turning the press under three template plates',
    'gf04.templates', 'A hesitating hand hovers over line 1 choosing the substitution: the mill checks, but someone had to choose.'),
  part('an axiom schema', 'stencil', 'brass', 'identity',
    'a schema is a template: filling A, B, C with formulas gives one axiom, matched by pattern', 'a brass stencil frame lit over the line it presses',
    'gf04.press', 'A stencil prints one shape; a schema accepts infinitely many fillings, and the checker must test the repeats match.'),
  part('a derivation', 'wax tablet', 'wax', 'checker',
    'each line a hypothesis, an instance, or pressed from two earlier lines; a backwards press is refused', 'a wax tablet with a lamp per line, green when the checker accepts it',
    'gf04.checker', 'Wax keeps any line pressed into it; only the checker\'s lamp says whether the line belongs in a proof.'),
  part('the deduction theorem', 'diving bell', 'glass', 'bell',
    'Γ, A ⊢ B becomes Γ ⊢ A → B: every line is re-engraved with "A →" by K and S', 'a glass bell carrying the plaque A down into the pool and back',
    'gf04.bell', 'A bell is one place, while the theorem rewrites every line; and a line without its arrow is held back by the glass.'),
  part('the cost of having no fantasy rule', 'tally stick', 'wood', 'fantasy',
    'each discharge by the plain recipe turns n lines into 3n + 2: 5, 17, 53, 161', 'tally sticks whose notches count the lines after each discharge',
    'gf04.tally', 'A tally stick counts in time, notch after notch; a derivation\'s length is fixed the moment the recipe is run.'),
  part('soundness', 'funnel', 'water', 'funnel',
    'every line of a derivation is true under every valuation that makes the hypotheses true', 'clear water poured into a glass funnel and brass pipes, every bowl clear',
    'gf04.funnel', 'The water stands for truth under every valuation together; truth is a relation, not a substance.'),
  part('completeness', 'switchboard', 'brass', 'fold',
    'Kalmár: one derivation per row, two rows differing in one atom folded by the cases lemma, until none remain', 'a wall of switchboards folding in pairs until one strip hangs from no switches',
    'gf04.fold', 'Folding is quick and easy, while the real proof is a long discrete chain: 1708 lines for two atoms.'),
]);

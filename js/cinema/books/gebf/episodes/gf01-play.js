/**
 * Station gf01 of the GEB foundations ("Formal systems: strings, rules and derivations"): the screenplay (pure data), its
 * index, credit and cast. Plan: docs/rebuild/gebf-study/01-PALACE-PLAN.md section 4 (gf01) and coverage/s1.json; the words
 * are our own, from docs/rebuild/gebf-study/phase3/ch01.md (clusters A, B, C). Every number in a caption is computed here
 * from js/core/gebf/formal.js and gf01-cinema.js, never typed.
 *
 * The argument, in order (plan scene in brackets):
 *   sorts       alphabet, string, length, concatenation; 3, 9, 27, 81 strings, 120 in all     [sorts]
 *   stencil     rule schemas; xI matched on MIII; the three successors; a vague rule refused   [sorts]
 *   mill        axiom, derivation checked line by line, theorem; a non-derivation             [mill]
 *   layers      layers 1, 2, 3, 5, 14; two paths to one line; a statement about the system    [mill]
 *   cups        each rule's effect on #I and on its remainder mod 3; the twelve cases          [cups]
 *   induction   the invariant proved by induction on derivation length, one step per beat     [cups]
 *   candidates  candidate invariants tested: begins with M, odd, even, U even, #I mod 3        [cups]
 *   fifth       a fifth rule breaks the invariant and MU is derived; the hold                  [cups]
 *   outside     inside versus outside; decision, listing, interpretation, soundness           [outside]
 *   coda        Figure and Ground; next station and the GEB stations prepared
 */
import { indexOf, part } from '../../../dive-kit.js';
import { phonedAt } from '../../cmrb/episodes/c04-parts.js';
import { MIU, layers, countStrings, countStringsBetween } from '../../../../core/gebf/formal.js';
import { ruleEffects, effectText, fifthVerdict, readPq } from '../../../../core/gebf/gf01-cinema.js';

const L = layers(MIU, 4);
const SIZES = L.map((x) => x.length);
const COUNTS = [1, 2, 3, 4].map((n) => countStrings(3, n));
const EFF = ruleEffects(MIU).map(effectText);
const REM1 = fifthVerdict('rem', 1).derivation.map((x) => x.string);
const TRIPLE = fifthVerdict('mul', 3).derivation.map((x) => x.string);
const SUM = readPq('-p--q---');

const SCREENPLAY = {
  id: 'gf01',
  title: 'Formal systems: strings, rules and derivations',
  scenes: [
    {
      id: 'sorts', dur: 28.4, title: 'A case of three letters',
      beats: [
        { at: 0.4, say: 'An alphabet is a finite stock of letters: here just M, I, U.', concept: 'alphabet' },
        { at: 4.2, say: 'Like a type case: three compartments, and nothing else may be set.' },
        { at: 8.0, say: 'A string is a finite row of letters, set side by side.', concept: 'string' },
        { at: 11.8, say: 'Length counts letters: |MIIU| = 4. Concatenation: MI then UU gives MIUU.' },
        { at: 16.0, say: `Three choices per place: ${COUNTS.join(', ')} strings of lengths 1 to 4.` },
        { at: 19.8, say: `${countStringsBetween(3, 1, 4)} in all, and no longest string: a finite case, endless lines.` },
        { at: 22.6, say: 'MAU is no string here: the case has no A.' },
        { at: 25.4, say: 'The empty string ε is real, though no sort can show it.' },
      ],
      camera: phonedAt([{ at: 0, pos: [0, 0.4, 11.4], look: [0, 0.3, 0], span: 10.6 }, { at: 28.4, pos: [0.4, 0.8, 10.8], look: [0.2, 0.2, 0], span: 10.4 }], [[0, [-2.7, 0.3, 0], 4.8], [12.5, [2.6, 0.1, 0], 5.0]]),
      shots: [{ at: 0.4, dur: 3.2, lift: 0.8, stagger: 0.5 }, { at: 8.0, dur: 1.4, stagger: 0.3 }, { at: 16.0, dur: 1.4, stagger: 0.3 }, { at: 22.6, dur: 1.2, stagger: 0.3 }],
    },
    {
      id: 'stencil', dur: 26, title: 'Rules as stencils',
      beats: [
        { at: 0.4, say: 'A rule schema is a pattern with slots: x stands for any string.', concept: 'rule schema' },
        { at: 4.2, say: 'MIU has four: add U, double after M, III to U, drop UU.' },
        { at: 8.0, say: 'Slide the stencil xI along MIII: it fits with x = MII.' },
        { at: 11.8, say: 'Rule 1 gives MIIIU, rule 2 MIIIIII, rule 3 MU.' },
        { at: 15.6, say: 'Rule 4 finds no UU, so it cannot apply.' },
        { at: 19.2, say: '"Double anything that looks long" is refused: no letter test decides it.' },
        { at: 22.6, say: 'Rules see shapes only, never meanings.' },
      ],
      camera: phonedAt([{ at: 0, pos: [-0.3, 0.5, 11.2], look: [-0.2, 0.2, 0], span: 10.4 }, { at: 26, pos: [0.3, 0.7, 10.8], look: [0, 0.1, 0], span: 10.2 }], [[0, [-3.1, 0.3, 0], 4.4], [8.7, [1.4, 0.2, 0], 4.4], [19.9, [-3.1, -0.3, 0], 4.8]]),
      shots: [{ at: 0.4, dur: 2.4, lift: 0.7, stagger: 0.4 }, { at: 8.0, dur: 1.2, stagger: 0.3 }, { at: 11.8, dur: 1.4, stagger: 0.3 }, { at: 19.2, dur: 1.2, stagger: 0.3 }],
    },
    {
      id: 'mill', dur: 28, title: 'The mill presses a derivation',
      beats: [
        { at: 0.4, say: 'An axiom is a string given free: MI is the mill\'s first line.', concept: 'axiom' },
        { at: 4.2, say: 'A derivation lists lines; each is an axiom or follows by a rule.', concept: 'derivation' },
        { at: 7.0, say: 'MI to MII: rule 2, with x = I.' },
        { at: 10.6, say: 'MII to MIIII: rule 2 again, with x = II.' },
        { at: 14.2, say: 'MIIII to MIIIIU: rule 1, x = MIII. The checker accepts all three.' },
        { at: 17.8, say: 'A theorem is the last line of some derivation: MIIIIU is one.', concept: 'theorem' },
        { at: 21.0, say: 'Not a derivation: MI then MIII. No single rule makes that step.' },
        { at: 24.4, say: 'Yes needs one strip; no means ruling out every possible strip.' },
      ],
      camera: phonedAt([{ at: 0, pos: [-0.6, 0.6, 11.0], look: [-0.6, 0.2, 0], span: 10.2 }, { at: 28, pos: [0.0, 0.9, 10.6], look: [-0.2, 0.1, 0], span: 10 }], [[0, [-0.8, 0.2, 0], 7.8]]),
      shots: [{ at: 0.4, dur: 3.0, lift: 0.8, stagger: 0.5 }, { at: 7.0, dur: 1.0, stagger: 0.2 }, { at: 10.6, dur: 1.0, stagger: 0.2 }, { at: 14.2, dur: 1.0, stagger: 0.2 }, { at: 21.0, dur: 1.2, stagger: 0.3 }],
    },
    {
      id: 'layers', dur: 26, title: 'Strips by the dozen',
      beats: [
        { at: 0.4, say: 'Press every rule on every line: theorems grow in layers.' },
        { at: 4.2, say: `Layer 1: ${L[1].join(', ')}. Layer 2: ${L[2].join(', ')}.` },
        { at: 8.0, say: `Sizes ${SIZES.join(', ')}: ${SIZES.reduce((a, b) => a + b, 0)} strings within four steps.` },
        { at: 11.6, say: 'Rule 2 doubles; longer strings give rules 3 and 4 more places.' },
        { at: 14.4, say: 'Two strips can end alike: MIIII by rule 3 also gives MIU.' },
        { at: 17.8, say: 'The mill keeps no clock: a theorem is any strip that could exist.' },
        { at: 20.6, say: '"MU is not a theorem" is no string: it hangs outside the mill.' },
        { at: 23.4, say: 'The search can say yes; alone, it can never say no.' },
      ],
      camera: phonedAt([{ at: 0, pos: [0.2, 0.6, 11.4], look: [0.2, 0.2, 0], span: 10.8 }, { at: 26, pos: [0.4, 0.4, 11.0], look: [0.3, 0.0, 0], span: 10.6 }], [[0, [-1.2, 0.2, 0], 7.0], [8.7, [4.05, 0.2, 0], 3.2], [12.3, [-1.2, 0.2, 0], 7.0], [18.5, [4.05, 0.0, 0], 3.2], [20.4, [-1.2, -0.2, 0], 7.0]]),
      shots: [{ at: 0.4, dur: 3.0, lift: 0.8, stagger: 0.5 }, { at: 8.0, dur: 1.2, stagger: 0.3 }, { at: 14.4, dur: 1.2, stagger: 0.3 }, { at: 20.6, dur: 1.2, stagger: 0.3 }],
    },
    {
      id: 'cups', dur: 28.4, title: 'A pebble in three cups',
      beats: [
        { at: 0.4, say: `Count the I's. Rule 1 changes the count by ${EFF[0]}; rule 2 by ${EFF[1]}.` },
        { at: 4.0, say: `Rule 3 changes it by ${EFF[2]}; rule 4 by ${EFF[3]}.` },
        { at: 7.6, say: 'Keep only the remainder after dividing by 3: a pebble in three cups.' },
        { at: 11.2, say: 'Doubling swaps cups 1 and 2, since 4 leaves remainder 1.' },
        { at: 14.8, say: 'Taking three away, or adding nothing, leaves the pebble where it is.' },
        { at: 18.4, say: 'Twelve cases, three cups by four rules: cup 0 comes only from cup 0.' },
        { at: 22.2, say: 'An invariant: the axiom has it, and every rule preserves it.', concept: 'invariant' },
        { at: 25.4, say: 'The pebble starts in cup 1, since MI has one I.' },
      ],
      camera: phonedAt([{ at: 0, pos: [0.2, 0.8, 11.2], look: [0.2, 0.2, 0], span: 10.4 }, { at: 28.4, pos: [0.6, 1.2, 10.6], look: [0.4, 0.2, 0], span: 10.2 }], [[0, [-2.7, 0.5, 0], 3.4], [8.3, [0.5, 0.2, 0], 3.8], [19.1, [2.1, 0.2, 0], 6.0], [26.1, [0.5, 0.2, 0], 3.8]]),
      shots: [{ at: 0.4, dur: 3.0, lift: 0.8, stagger: 0.5 }, { at: 7.6, dur: 1.4, stagger: 0.3 }, { at: 18.4, dur: 1.2, stagger: 0.3 }],
    },
    {
      id: 'induction', dur: 34, title: 'The proof, line by line',
      beats: [
        { at: 0.4, say: 'Proof by induction on the length of a derivation.' },
        { at: 3.6, say: 'Base: a one-line derivation is the axiom MI, remainder 1.' },
        { at: 7.2, say: 'Step: the new last line is the axiom, or a rule\'s output.' },
        { at: 10.8, say: 'The line it came from ends a shorter derivation: remainder 1 or 2.' },
        { at: 14.4, say: 'The twelve-case table: rules send 1 and 2 only to 1 and 2.' },
        { at: 18.0, say: 'So the new line keeps remainder 1 or 2. The step holds.' },
        { at: 21.6, say: 'Hence no theorem\'s count of I is a multiple of three.' },
        { at: 25.2, say: 'MU has no I: remainder 0. MU is not a theorem.' },
        { at: 28.8, say: 'All 25 strings within four steps agree: an illustration, not the proof.' },
        { at: 31.4, say: 'The proof is about every derivation at once.' },
      ],
      camera: phonedAt([{ at: 0, pos: [0.4, 0.6, 11.4], look: [0.4, 0.3, 0], span: 10.8 }, { at: 34, pos: [0.6, 0.8, 11.0], look: [0.5, 0.2, 0], span: 10.6 }], [[0, [-1.5, 0.3, 0], 7.4], [29.5, [3.7, -0.2, 0], 4.2]]),
      shots: [{ at: 0.4, dur: 2.6, lift: 0.7, stagger: 0.4 }, { at: 3.6, dur: 0.8, stagger: 0.2 }, { at: 7.2, dur: 0.8, stagger: 0.2 }, { at: 10.8, dur: 0.8, stagger: 0.2 },
        { at: 14.4, dur: 0.8, stagger: 0.2 }, { at: 18.0, dur: 0.8, stagger: 0.2 }, { at: 21.6, dur: 0.8, stagger: 0.2 }, { at: 28.8, dur: 1.0, stagger: 0.2 }],
    },
    {
      id: 'candidates', dur: 26, title: 'Candidates on trial',
      beats: [
        { at: 0.4, say: 'Which properties are invariants? Test each against both conditions.' },
        { at: 3.8, say: '"Begins with M" holds and is preserved, but MU begins with M too.' },
        { at: 7.6, say: '"Length is odd" fails at once: the axiom MI has length 2.' },
        { at: 11.4, say: '"Length is even" passes the axiom, then fails at MIU and MII.' },
        { at: 15.2, say: '"Even count of U" fails at MIU: one U.' },
        { at: 18.6, say: 'Only "#I mod 3 is not 0" is kept, and MU lacks it.' },
        { at: 22.2, say: 'A failed candidate settles nothing; it is just not the reason.' },
      ],
      camera: phonedAt([{ at: 0, pos: [0.2, 0.5, 11.4], look: [0.2, 0.2, 0], span: 10.8 }, { at: 26, pos: [0.0, 0.7, 11.0], look: [0.1, 0.1, 0], span: 10.6 }], [[0, [-1.0, 0.1, 0], 7.0]]),
      shots: [{ at: 0.4, dur: 2.4, lift: 0.7, stagger: 0.4 }, { at: 3.8, dur: 0.8, stagger: 0.2 }, { at: 7.6, dur: 0.8, stagger: 0.2 }, { at: 11.4, dur: 0.8, stagger: 0.2 }, { at: 15.2, dur: 0.8, stagger: 0.2 }, { at: 18.6, dur: 0.8, stagger: 0.2 }],
    },
    {
      id: 'fifth', dur: 26, title: 'A fifth stamp',
      beats: [
        { at: 0.4, say: 'Change the rules and the invariant can break.' },
        { at: 3.6, say: 'Add a fifth stamp: remove one I anywhere, xIy → xy.' },
        { at: 7.6, say: `${REM1[0]}, then ${REM1[1]} by rule 1, then ${REM1[2]} by the new rule.` },
        { at: 11.2, say: 'The pebble drops into cup 0: MU is now a theorem.' },
        { at: 15.0, say: `Or a fifth rule that triples: ${TRIPLE.join(', ')}. Again cup 0.` },
        { at: 18.6, say: 'The invariant belongs to the axiom and the rules, not to the string.' },
        { at: 22.2, say: 'Your turn: one fifth rule that keeps MU out, one that lets it in.' },
      ],
      camera: phonedAt([{ at: 0, pos: [0.2, 0.7, 11.2], look: [0.2, 0.2, 0], span: 10.4 }, { at: 26, pos: [0.4, 1.0, 11.0], look: [0.3, 0.2, 0], span: 10.4 }], [[0, [-2.4, 0.7, 0], 4.6], [11.9, [3.55, 0.3, 0], 3.9], [15.7, [-2.4, -0.3, 0], 4.6], [19.3, [3.55, 0.3, 0], 3.9]]),
      shots: [{ at: 0.4, dur: 2.4, lift: 0.7, stagger: 0.4 }, { at: 7.6, dur: 1.0, stagger: 0.3 }, { at: 15.0, dur: 1.0, stagger: 0.3 }],
      hold: { at: 23.8, id: 'fifth' },
      model: { text: 'our fifth rules: not part of MIU', up: 0.82 },
    },
    {
      id: 'outside', dur: 26, title: 'The mill seen from a window',
      beats: [
        { at: 0.4, say: 'Inside the mill, a player only applies rules and writes results.' },
        { at: 4.0, say: 'Outside, we chose a feature and proved a fact about every derivation.' },
        { at: 7.6, say: 'Can a test answer yes or no for any string? A decision procedure.', concept: 'decision procedure' },
        { at: 11.2, say: 'pq has one; MIU has one too, found by thinking, not bounding.' },
        { at: 14.8, say: 'Every system\'s theorems can be listed: an enumerable set.', concept: 'enumerable set' },
        { at: 18.4, say: `An interpretation: p plus, q equals; -p--q--- reads ${SUM.text}.`, concept: 'interpretation' },
        { at: 22.0, say: 'If every theorem then reads true, the reading is sound.', concept: 'soundness' },
      ],
      camera: phonedAt([{ at: 0, pos: [-0.4, 0.6, 11.4], look: [-0.2, 0.2, 0], span: 10.6 }, { at: 26, pos: [0.2, 0.8, 11.0], look: [0.1, 0.2, 0], span: 10.4 }], [[0, [-3.5, 0.2, 0], 3.8], [8.3, [1.9, 0.0, 0], 5.8]]),
      shots: [{ at: 0.4, dur: 2.6, lift: 0.7, stagger: 0.4 }, { at: 7.6, dur: 1.0, stagger: 0.3 }, { at: 14.8, dur: 1.0, stagger: 0.3 }, { at: 18.4, dur: 1.0, stagger: 0.3 }],
    },
    {
      id: 'coda', dur: 12, title: 'Coda',
      beats: [
        { at: 0.4, who: 'Figure', say: 'So the game itself can never tell me MU is impossible?' },
        { at: 3.4, who: 'Ground', say: 'Never from inside. Only a step outside the game can.' },
        { at: 6.4, say: 'Next: induction, the row of dominoes behind every proof here.' },
        { at: 9.2, say: 'In GEB: the MIU game (ep01), meaning (ep02), figure and ground (ep03).' },
      ],
      camera: phonedAt([{ at: 0, pos: [0, 0.8, 11.0], look: [0, 0.2, 0], span: 10 }, { at: 12, pos: [0, 1.8, 12.4], look: [0, 0.2, 0], span: 10.6 }], [[0, [0, 0.3, 0], 4.4]]),
      shots: [{ at: 0.4, dur: 2.4, lift: 0.6, stagger: 0.5 }],
    },
  ],
};

/** The kit names a shot's formation `${scene}#${k}`; the play carries those keys so the contract can look formations up. */
export const PLAY = Object.freeze({ ...SCREENPLAY, scenes: SCREENPLAY.scenes.map((s) => ({ ...s, shots: s.shots.map((sh, k) => ({ ...sh, key: `${s.id}#${k}` })) })) });

export const INDEX = indexOf(PLAY);

export const CREDIT = Object.freeze({
  text: 'Formal system and MU puzzle, Wikipedia, CC BY-SA 4.0',
  href: 'https://en.wikipedia.org/wiki/MU_puzzle',
  note: 'Captions are our own words (docs/rebuild/gebf-study/phase3/ch01.md), standard mathematics; no text or figure of Gödel, Escher, Bach is reproduced. Every number on screen is computed (js/core/gebf/formal.js, gf01-cinema.js). The fifth rules are ours, not MIU\'s.',
});

/** Anchors this film adds to the station's palette (concrete nouns of the shared lexicon). */
export const ANCHORS = Object.freeze({
  domain: 'Workshop, more',
  anchors: Object.freeze([
    Object.freeze({ noun: 'window', shares: 'a place to look at the mill from outside it' }),
    Object.freeze({ noun: 'ladder', shares: 'rungs ordered by length that only climb' }),
  ]),
});

export const CAST = Object.freeze([
  part('the alphabet and its strings', 'type case', 'brass', 'sorts', 'the alphabet {M, I, U} and the strings set from it, 3^n of each length n',
    'a brass-framed type case of three compartments whose sorts set any line in a composing stick', 'gf01.sorts',
    'A sort for the empty string cannot exist, though ε is a string; and rules see only which letter, never the shape of the type.'),
  part('a rule schema', 'stencil', 'brass', 'stencil', 'the pattern xI with a slot x for any string, matched letter by letter',
    'a brass stencil whose open window takes any run of sorts and whose solid part demands an I', 'gf01.stencil',
    'Sliding a stencil looks like a choice; in the mathematics every fitting place simply gives one more allowed step.'),
  part('a derivation', 'wax tablet', 'wax', 'mill', 'a list of lines, each an axiom or one rule applied to an earlier line',
    'a wax tablet pressed line by line by the mill, each line from the one above by one stamp', 'gf01.mill',
    'A mill presses in time and in one order; a derivation is not an event, and a theorem is any strip that could exist.'),
  part('the blind engine of rules', 'water wheel', 'iron', 'layers', 'applying every rule to every line, layer after layer, with no aim',
    'an iron wheel turned by the millrace, pressing whatever its stamps meet', 'gf01.layers',
    'A wheel turns at a speed; layers are counted by steps, and two strips can reach one line by different turns.'),
  part('the push that keeps rules applying', 'millrace', 'water', 'mill', 'rules apply to every line that matches, with no one choosing',
    'the water of the millrace, turning the wheel whatever the stamps meet', 'gf01.millrace',
    'Water runs out and runs in one direction; rules never tire and may be applied to any earlier line.'),
  part('the invariant', 'pebble', 'stone', 'cups', 'the remainder of #I on division by 3, moved by each rule as the table says',
    'a stone pebble hopping between three stone cups numbered 0, 1, 2', 'gf01.cups',
    'The pebble is one number computed from the string, not the string; the reduction works only because each rule\'s effect depends on the remainder alone.'),
  part('the remainder classes', 'cup', 'stone', 'induction', 'the three remainders of #I mod 3, of which every theorem visits only 1 and 2',
    'three stone cups; cup 0 stays dark however long the mill turns', 'gf01.induction',
    'Checking many strings fills no cup for certain; only the induction step closes cup 0 for every derivation.'),
  part('strings tested against a property', 'composing stick', 'brass', 'candidates', 'a candidate property checked on the axiom and on each rule\'s output',
    'a composing stick holding a line, measured and counted before the next sort is set', 'gf01.candidates',
    'A stick shows one line; an invariant must hold for every line every rule could make, which no stick shows.'),
  part('a new rule of production', 'stamp', 'iron', 'fifth', 'a fifth rule schema added to MIU, whose effect on #I decides whether cup 0 opens',
    'one more iron stamp mounted on the mill, pressing a new kind of line', 'gf01.fifth',
    'A stamp only adds; the residue table can say cup 0 is reachable before a string shows it, so the search must confirm.'),
]);

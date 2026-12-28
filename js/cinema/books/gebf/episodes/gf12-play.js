/**
 * Film gf12 of the GEB foundations (book gebf), "Automata, grammars and the stack": the screenplay (pure data), its index,
 * credit and cast. Plan: docs/rebuild/gebf-study/01-PALACE-PLAN.md section 4 (gf12) and coverage/s4.json; the narration is in
 * our own words from phase3/ch12.md. Every number in a caption is computed (./gf12-values.js).
 *
 *   turntable  a DFA's five parts; the divider δ(r, b) = (2r + b) mod 3; runs of 110, 1011, 1001        (ch12.A.1, A.2)  [turntable]
 *   induction  the disc stands at val(w) mod 3, by induction on length; 256 of 256 as a check; finite memory (A.2)  [turntable]
 *   subset     nondeterminism as a path that exists; the subset construction, 3 of 8 subsets for "ends in 01" (A.3)  [turntable]
 *   closure    the product construction (divisible by 6), the complement swap                             (B.1)       [house]
 *   house      the pumping lemma: p rooms, p + 1 visits, a repeated room; 1001 pumped                     (B.2)       [house]
 *   refute     aⁿbⁿ is not regular: every split for p = 1..20 fails, pumped up and down                    (B.3)       [house]
 *   plates     a PDA on a spring stack: aaabbb, aaabb, aabbb; 127 strings                                  (D.1)       [plates]
 *   grammar    S → aSb | ε run as a stack machine: the stack holds what is still to be derived              (D.2)       [plates]
 *   lid        the call stack and its overflow; the glass lid (aⁿbⁿcⁿ); music's open keys                   (D.3)       [plates]
 *   hold       build the divider by 5                                                                       (hold)      [hold]
 *   fork       the two dives: ambiguity and the Chomsky ladder                                              (bridge)
 *   coda       Figure and Ground; gf13; GEB's recursion and levels
 */
import { indexOf, part } from '../../../dive-kit.js';
import { phoned, cuts, fr } from './gf06-play.js';
import * as V from './gf12-values.js';

export { phoned, cuts, fr };
const at = (t, pos, look, span = 10) => ({ at: t, pos, look, span });
const keyed = (play) => ({ ...play, scenes: play.scenes.map((s) => ({ ...s, camera: s.camera.map((c) => (c.at >= s.dur - 0.01 ? { ...c, at: s.dur - 1.6 } : c)), shots: s.shots.map((sh, k) => ({ ...sh, key: `${s.id}#${k}` })) })) });
const first = { dur: 3.0, stagger: 0.6, lift: 0.8 };
const step = (t) => ({ at: t, dur: 1.0, stagger: 0.2 });
const wide = (d, look = [0.0, 0.0, 0], span = 11) => [at(0, [0.0, 0.7, 10.6], look, span), at(d, [0.3, 0.8, 10.2], [look[0] + 0.1, look[1], 0], span)];
const shots = (ts) => [{ at: ts[0], ...first }, ...ts.slice(1).map(step)];
const beats = (ts, lines) => lines.map((l, i) => ({ at: ts[i], ...(typeof l === 'string' ? { say: l } : l) }));
const T4 = (n) => Array.from({ length: n }, (_, k) => 0.4 + 4 * k);
const L = (xs) => xs.join(', ');

// phone framings (look, span): the part each caption names
export const PH = Object.freeze({
  dial: fr([-2.7, -0.5, 0], 4.4), slate: fr([3.3, -0.3, 0], 4.6), dials: fr([-2.6, -0.5, 0], 5.4), nfa: fr([-2.6, -0.4, 0], 4.8),
  rooms: fr([-2.7, -1.2, 0], 4.6), tiles: fr([-2.6, -1.0, 0], 4.6), plates: fr([-2.6, -0.9, 0], 4.2), gram: fr([-2.25, -0.9, 0], 5.0),
  lid: fr([-2.4, -0.9, 0], 4.8), hold: fr([-2.4, -0.3, 0], 4.8), dialWide: fr([-2.3, -0.5, 0], 5.0), roomsWide: fr([-2.1, -1.2, 0], 5.6), tilesWide: fr([-2.55, -1.0, 0], 5.6), fork: fr([-2.6, -1.0, 0], 5.2), coda: fr([-2.6, -0.9, 0], 4.8), next: fr([2.9, -0.3, 0], 4.4),
});

const T = T4(6);
const [R110, R1011, R1001] = V.RUNS;
const P = V.PDA_RUNS;
const stackWord = (m) => m.stack.join('') || 'empty';
export const GRAM_STACKS = V.GRAM_RUN.moves.map(stackWord);
export const PLAY = Object.freeze(keyed({
  id: 'gf12',
  title: 'Automata, grammars and the stack',
  scenes: [
    {
      id: 'turntable', dur: 20, title: 'A disc with three stops',
      beats: beats(T, [
        { say: 'A finite automaton: states, symbols, one arrow per symbol, a start, accepting states.', concept: 'finite automaton' },
        'Its whole memory is the state it stands in: here, one stop.',
        'Divider by 3: δ(r,b) = (2r+b) mod 3, from 0.',
        `It reads ${R110.w}, six: stops ${L(R110.trace)}. It ends at 0: accept.`,
        `${R1011.w}, eleven: ${L(R1011.trace)}, reject. ${R1001.w}, nine: ${L(R1001.trace)}, accept.`,
      ]),
      camera: phoned(wide(20), cuts([[0, PH.dial], [9.1, PH.slate], [13.1, PH.dial]])),
      shots: shots(T.slice(0, 5)),
    },
    {
      id: 'induction', dur: 20, title: 'Why the disc is right',
      beats: beats(T, [
        'A bit b written after a numeral of value v makes 2v + b.',
        'Claim: after reading w, the disc stands at val(w) mod 3.',
        'Base: nothing read, stop 0. Step: (2r + b) mod 3 keeps the remainder.',
        `Checked on 256 numerals: ${V.AGREE3.agree} agree. The proof covers every numeral.`,
        'However long the input, the disc keeps three stops and nothing else.',
      ]),
      camera: phoned(wide(20), cuts([[0, PH.slate], [13.1, PH.dial], [17.1, PH.dialWide]])),
      shots: shots(T.slice(0, 5)),
    },
    {
      id: 'subset', dur: 18, title: 'Every place it could be',
      beats: beats(T, [
        'A nondeterministic automaton may have several arrows for one symbol, or none.',
        'It accepts if some path ends accepting: a maze with a way through.',
        { say: 'Subset construction: one deterministic state for each set it could be in.', concept: 'subset construction' },
        `"Ends in 01": ${V.SUB.states.length} of ${V.ALL_SUBSETS.length} sets reached; ${V.ENDS_CHECK.ok} of ${V.ENDS_CHECK.total} strings agree.`,
      ]),
      camera: phoned(wide(18), cuts([[0, PH.nfa], [5.1, PH.slate], [9.1, PH.nfa]])),
      shots: shots(T.slice(0, 4)),
    },
    {
      id: 'closure', dur: 18, title: 'Two discs side by side',
      model: 'our pair: divisible by 3 and by 2',
      beats: beats(T, [
        'Product construction: run two machines on one input; a state is a pair.',
        `Divisible by 3 and by 2: ${V.SIX.states.length} pairs; ${V.AGREE6.agree} of 256 agree with 6.`,
        `Complement: swap the accepting stops. ${V.NOT3.agree} of 256 agree.`,
        'With a nondeterministic machine the swap can fail: make it deterministic first.',
      ]),
      camera: phoned(wide(18), cuts([[0, PH.dials], [13.1, PH.slate]])),
      shots: shots(T.slice(0, 4)),
    },
    {
      id: 'house', dur: 22, title: 'A room entered twice',
      beats: beats(T, [
        { say: 'Pumping lemma: long words of a regular language hide a loop.', concept: 'pumping lemma' },
        'A machine of p rooms reading p symbols makes p + 1 visits.',
        `Reading ${V.HOUSE_W}: rooms ${L(V.SPLIT.states)}. Room ${V.SPLIT.state} twice: y = ${V.SPLIT.y}.`,
        `Walk y again or not: ${L(V.PUMPED.map((p) => p.n))}, each accepted.`,
        'The walker remembers the route; the machine knows only its room.',
      ]),
      camera: phoned([at(0, [0.0, 2.8, 10.0], [0.0, -0.7, 0], 11), at(22, [0.3, 2.9, 9.7], [0.1, -0.7, 0], 11)], cuts([[0, PH.rooms], [5.1, PH.slate], [9.1, PH.rooms], [17.1, PH.roomsWide]])),
      shots: shots(T.slice(0, 5)),
    },
    {
      id: 'refute', dur: 20, title: 'Counting is out of reach',
      beats: beats(T, [
        'Suppose a machine of p rooms accepts aⁿbⁿ: a\'s, then as many b\'s.',
        'Take aᵖbᵖ. Any split with |xy| ≤ p puts y among the a\'s.',
        'Pump twice: more a\'s than b\'s, out of the language.',
        `All ${V.PUMP.splits} splits for p = 1 to 20 fail; dropping y, ${V.PUMP_DOWN.failures} fail.`,
        'So aⁿbⁿ is not regular: no finite automaton matches brackets.',
      ]),
      camera: phoned(wide(20), cuts([[0, PH.slate], [5.1, PH.tilesWide], [13.1, PH.slate], [17.1, PH.tilesWide]])),
      shots: shots(T.slice(0, 5)),
    },
    {
      id: 'plates', dur: 22, title: 'Plates on a spring',
      beats: beats(T, [
        { say: 'A pushdown automaton: a finite automaton with a stack.', concept: 'pushdown automaton' },
        'Push a plate for each a, lift one for each b.',
        `${P[0].w}: depth ${L(P[0].trace)}, empty at the end: accept.`,
        `${P[1].w} ends at depth ${P[1].trace.at(-1)}: reject. ${P[2].w} lifts from an empty stack.`,
        `On all ${V.PDA_ALL.total} strings up to length 6, ${V.PDA_ALL.ok} agree with aⁿbⁿ.`,
      ]),
      camera: phoned(wide(22), cuts([[0, PH.plates], [17.1, PH.slate]])),
      shots: shots(T.slice(0, 5)),
    },
    {
      id: 'grammar', dur: 20, title: 'The stack holds what is left',
      beats: beats(T, [
        { say: 'A context-free grammar rewrites one symbol anywhere: S → aSb | ε.', concept: 'context-free grammar' },
        'As a stack machine, the stack holds what is still to derive.',
        `${V.GRAM_W}: ${L(GRAM_STACKS)}.`,
        'Context-free means: some pushdown automaton accepts it, and back.',
        'Machine to grammar is the harder half: stated here, not proved.',
      ]),
      camera: phoned(wide(20), cuts([[0, PH.gram], [13.1, PH.slate]])),
      shots: shots(T.slice(0, 5)),
    },
    {
      id: 'lid', dur: 20, title: 'A glass lid',
      model: 'our function: sum(n) = n + sum(n − 1)',
      beats: beats(T, [
        'A program that calls itself pushes a frame for each call.',
        `sum(${V.CALL_N}) runs ${V.CALLS.deepest} frames deep, then pops back to empty.`,
        `With room for ${V.CALL_LIMIT} frames, sum(${V.CALL_N}) overflows the stack.`,
        'Under a glass lid only the top shows: aⁿbⁿcⁿ is out of reach.',
        'Music may leave a key open for good; a finished call leaves nothing open.',
      ]),
      camera: phoned(wide(20), cuts([[0, PH.lid]])),
      shots: shots(T.slice(0, 5)),
    },
    {
      id: 'hold', dur: 14, title: 'Build the divider',
      beats: beats([0.4, 4.4, 8.6], [
        'Your turn: set the gold arrows so the machine divides by 5.',
        'The chalk arrows, for the bit 0, stay at r → 2r mod 5.',
        'A wrong arrow names the first numeral the machine gets wrong.',
      ]),
      hold: { at: 9.4, id: 'divider' },
      camera: phoned(wide(14, [-1.6, -0.3, 0], 9.6), cuts([[0, PH.hold]])),
      shots: shots([0.4]),
    },
    {
      id: 'fork', dur: 18, title: 'Roots and a staircase',
      beats: beats(T.slice(0, 4), [
        'Two paths lead on: grammars as roots, and a ladder of machines.',
        { say: `Ambiguity: one string, two trees. 2 + 2 × 2 reads ${V.READINGS[0]} or ${V.READINGS[1]}.`, concept: 'ambiguity' },
        { say: 'The Chomsky ladder: four kinds of memory, four classes of language.', concept: 'the Chomsky ladder' },
        'Two stacks together already make an endless tape.',
      ]),
      camera: phoned(wide(18), cuts([[0, PH.fork]])),
      shots: shots(T.slice(0, 4)),
    },
    {
      id: 'coda', dur: 11, title: 'Figure and Ground',
      beats: beats([0.4, 5.6], [
        'Figure: so memory decides power? Ground: its kind, more than its size.',
        'Next: gf13, bounded loops. GEB: ep05 recursion, ep09 levels.',
      ]),
      camera: phoned(wide(11), cuts([[0, PH.coda], [6.3, PH.next]])),
      shots: shots([0.4, 5.6]),
    },
  ],
}));

export const INDEX = indexOf(PLAY);

export const CREDIT = Object.freeze({
  text: 'Standard mathematics in our own words: finite automata, the subset and product constructions, the pumping lemma, pushdown automata and context-free grammars; read before the design: J. Erickson, "Models of Computation", lectures on finite-state machines and nondeterminism (open lecture notes), and C. Moore, "Lecture Notes on Automata, Languages, and Grammars" (arXiv 1907.12713); on how a stop is held, Wikipedia, "Detent", and on how a plate dispenser keeps its top level, US patents 4009915 and 4070072',
  href: 'https://arxiv.org/abs/1907.12713',
  note: 'No text or figure of Gödel, Escher, Bach is reproduced. Every run, trace and count on screen is computed by js/core/gebf/automata.js and gf12-cinema.js; the induction and the pumping argument are proved on screen, the checks over 256 numerals and 1540 splits illustrate them; that every pushdown automaton has a grammar, and the music remark, are stated, not proved here.',
});

export const CAST = Object.freeze([
  part('a state', 'turntable', 'brass', 'turntable',
    'the stop the index arm points at is the state; each pebble of the input turns the disc to stop (2r + b) mod 3', 'a brass disc on an axle before a dark board, three detent pins at its rim, a chute of pebbles',
    'gf12.turntable', 'However long the chute of pebbles, the disc still has only three stops: it keeps where it stopped, never the pebbles; and for the nondeterministic machine a board of eight sets shows only three lit.'),
  part('a repeated state', 'chalk', 'chalk', 'house',
    'each room is a state; the walker entering a room is the machine reaching it; the chalk mark on a floor entered twice is the repeat the pigeonhole forces', 'three stone rooms in a row with doorways, a brass walker, a chalk ring and cross on a floor',
    'gf12.house', 'A plaque beside the walker says the walker remembers the route while the machine knows only its room; the chalk is for us, not for the machine.'),
  part('a stack', 'plate', 'stone', 'plates',
    'each stone plate is a symbol pushed; only the top plate can be lifted; the spring keeps the top at one height as plates are added', 'a plate dispenser: iron base and guide rods, a platform on a coiled spring, stone plates',
    'gf12.plates', 'A glass lid goes over the plates: a stack sees only its top, so aⁿbⁿcⁿ is out of reach; and music may leave a key open, which no stack can.'),
  part('the stack as a grammar\'s memory', 'spring', 'iron', 'grammar',
    'the spring under the plates holds the stack up as symbols are pushed and popped; the stack is the part of the derivation not yet done', 'the coiled iron spring under the platform of the plate dispenser',
    'gf12.grammar', 'A spring pushes up by itself; the stack changes only when a rule or a match changes it, and the spring\'s height says nothing of which symbols lie on it.'),
]);

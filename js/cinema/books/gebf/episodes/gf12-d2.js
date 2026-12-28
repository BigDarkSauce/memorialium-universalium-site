/**
 * Deep dive gf12d2 of the GEB foundations (book gebf), "The ladder of machines" (plan section 4, gf12 dive 2; coverage/s4.json
 * scene `ladder`): the four rungs (rules, machines, witnesses aⁿbⁿ and aⁿbⁿcⁿ, the third rung stated); two stacks of plates
 * played as a tape step by step (automata.twoStackTape, checked against a tape moved directly); levels, chunks and what a
 * machine can see.
 */
import { makeDive, indexOf, part } from '../../../dive-kit.js';
import { set, lab, win, floor, proof, inksFor, txt, GROUND, ease, lerp, SLATE, block, dispenser, ledge, tile, tileX, kerb } from './gf12-kit.js';
import { phoned, cuts, fr } from './gf12-play.js';
import * as V from './gf12-values.js';

export { PROOFS } from './gf12-rigor.js';

const at = (t, pos, look, span = 10) => ({ at: t, pos, look, span });
const keyed = (play) => ({ ...play, scenes: play.scenes.map((s) => ({ ...s, camera: s.camera.map((c) => (c.at >= s.dur - 0.01 ? { ...c, at: s.dur - 1.6 } : c)), shots: s.shots.map((sh, k) => ({ ...sh, key: `${s.id}#${k}` })) })) });
const first = { dur: 3.0, stagger: 0.6, lift: 0.8 };
const step = (t) => ({ at: t, dur: 1.0, stagger: 0.2 });
const shots = (ts) => [{ at: ts[0], ...first }, ...ts.slice(1).map(step)];
const wide = (d) => [at(0, [0.0, 0.9, 10.6], [0.0, 0.0, 0], 11), at(d, [0.3, 1.0, 10.2], [0.1, 0.0, 0], 11)];
const T = [0.4, 4.4, 8.4, 12.4, 16.4, 20.4];
const L = (xs) => xs.join(', ');
const range = (n) => Array.from({ length: n }, (_, k) => k);

const PH = Object.freeze({ stairs: fr([-2.45, -0.6, 0], 5.8), slate: fr([3.3, -0.3, 0], 4.6), stacks: fr([-2.65, -0.8, 0], 5.6) });
const READS = V.TAPE.map((s) => s.current);

export const PLAY = Object.freeze(keyed({
  id: 'gf12d2',
  title: 'The ladder of machines',
  scenes: [
    {
      id: 'ladder', dur: 26, title: 'Four landings',
      beats: [
        { at: T[0], say: 'Four landings: four kinds of memory, four classes of language.' },
        { at: T[1], say: 'Type 3, regular: rules A → aB or A → a; a finite automaton.' },
        { at: T[2], say: 'Type 2, context-free: one symbol rewritten anywhere; a pushdown automaton.' },
        { at: T[3], say: 'Type 1: rules never shrink; a tape as long as the input.' },
        { at: T[4], say: 'Type 0: any rules; a Turing machine with an endless tape (gf15).' },
        { at: T[5], say: 'Each class is strictly larger: aⁿbⁿ, then aⁿbⁿcⁿ, mark the steps.' },
      ],
      camera: phoned(wide(26), cuts([[0, PH.stairs], [21.1, PH.slate]])),
      shots: shots(T),
    },
    {
      id: 'tape', dur: 24, title: 'Two stacks fold into a tape',
      beats: [
        { at: T[0], say: 'Two stacks make a tape: the cells left of the head, and the rest.' },
        { at: T[1], say: 'The cell under the head is the top of the right stack.' },
        { at: T[2], say: 'Move right: lift the right top and push it on the left.' },
        { at: T[3], say: `Tape ${V.TAPE_CELLS.join(' ')}, head on the ${V.TAPE_CELLS[V.TAPE_HEAD]}: right, write 0, left, left.` },
        { at: T[4], say: `The head reads ${L(READS)}, as a tape moved directly does.` },
        { at: T[5], say: 'One more stack jumps from the second landing to the top.' },
      ],
      camera: phoned(wide(24), cuts([[0, PH.stacks]])),
      shots: shots(T),
    },
    {
      id: 'levels', dur: 22, title: 'What a machine can see',
      beats: [
        { at: T[0], say: 'A weaker machine never sees a pattern its memory cannot hold.' },
        { at: T[1], say: 'NOUN-PHRASE in a grammar is a chunk: a whole subtree as one unit.' },
        { at: T[2], say: 'One clause nested in another is fine; deeper nesting soon defeats people.' },
        { at: T[3], say: 'Type 1 membership is decidable; some decidable languages are not type 1.' },
        { at: T[4], say: 'GEB: ep05 recursion, ep09 levels. Next: gf13.' },
      ],
      camera: phoned(wide(22), cuts([[0, PH.slate], [13.1, PH.stairs], [17.1, PH.slate]])),
      shots: shots(T.slice(0, 5)),
    },
  ],
}));

export const INDEX = indexOf(PLAY);

export const CREDIT = Object.freeze({
  text: 'Standard mathematics in our own words: the Chomsky hierarchy, its machines and witnesses, two stacks simulating a tape, chunking and centre embedding; read before the design: G. Jäger and J. Rogers, "Formal language theory: refining the Chomsky hierarchy" (Philosophical Transactions of the Royal Society B, 2012, open on PubMed Central), and C. Moore, "Lecture Notes on Automata, Languages, and Grammars" (arXiv 1907.12713); on Wikipedia, "Center embedding"; on how a stair is built, Wikipedia, "Stairs" (CC BY-SA 4.0)',
  href: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3367686/',
  note: 'No text or figure of Gödel, Escher, Bach is reproduced. The tape is automata.twoStackTape, checked against a tape moved directly; that no small machine accepts aⁿbⁿ is checked over every machine of up to 3 states; that aⁿbⁿcⁿ is context-sensitive and not context-free, that type 1 is decidable, and what people do with nested clauses, are stated with their sources, not proved here.',
});

// ================================================ the staircase ================================================================
const SW = 1.25; const SX0 = -5.0; const SH = [0.3, 0.6, 0.9, 1.2];
const landX = (k) => SX0 + SW / 2 + k * SW;
const topY = (k) => GROUND + SH[k];
/** The drawn top of landing k: a slab is drawn 0.05 above its size (its bevel), so things stand there. */
const seatY = (k) => topY(k) + 0.05;
const CELLS = ['1', '0', '1'];
function stairs(id, l, o = {}) {
  const ink = (k) => (o.lit === k ? 'gold' : 'chalk');
  return [
    ...range(4).map((k) => block(`${id}s${k}`, landX(k), 0, SW, SH[k], 1.0, { tint: '#6b655c' })),
    // landing 1: a small brass turntable lying on its landing
    { id: `${id}t-disc`, kind: 'lathe', material: 'brass', channel: 1, pos: [landX(0), seatY(0), 0], profile: [[0.32, 0], [0.32, 0.05], [0, 0.05]], g: 40 },
    { id: `${id}t-arm`, kind: 'bar', material: 'iron', channel: 1, a: [landX(0), seatY(0) + 0.085, 0], b: [landX(0) + 0.26 * Math.cos(l * 0.8), seatY(0) + 0.085, 0.26 * Math.sin(l * 0.8)], thick: 0.04, g: 12, float: 'an arm on the turntable' },
    // landing 2: plates on a spring stack
    ...dispenser(`${id}p`, landX(1), 0, ['#d8d0c2', '#d8d0c2', '#d8d0c2'], { y: seatY(1) }),
    // landing 3: a tape only as long as its input, three cells between two iron end stops
    ...CELLS.flatMap((c, i) => tile(`${id}b${i}`, landX(2) + (i - 1) * 0.36, seatY(2), 0, c, { ink: 'chalk' })),
    ...[-1, 1].map((k) => ({ id: `${id}b-stop${k < 0 ? 'L' : 'R'}`, kind: 'slab', material: 'iron', channel: 1, tint: '#4a4f57', pos: [landX(2) + k * 0.59, seatY(2) + 0.24, 0], size: [0.06, 0.48, 0.3], g: 20 })),
    // landing 4: a paper tape running off the top landing
    { id: `${id}r-tape`, kind: 'band', material: 'thread', channel: 1, tint: '#e6dcc6', path: [[landX(3) - 0.55, seatY(3) + 0.012, 0], [landX(3) + 0.4, seatY(3) + 0.012, 0], [landX(3) + 1.25, seatY(3) + 0.012, 0]], width: 0.34, flat: true, g: 60, float: 'a paper tape laid on the landing and running off it' },
    ...['1', '0', '1', '0'].flatMap((c, i) => tile(`${id}r${i}`, landX(3) - 0.3 + i * 0.36, seatY(3) + 0.024, 0, c, { ink: 'chalk' }).map((p) => ({ ...p, float: 'a cell standing on the paper tape' }))),
    ...kerb(`${id}k`, SX0, SX0 + 4 * SW, 0.75, range(4).map((k) => [landX(k), k === 2 && o.note ? 'type 1: stated' : `type ${3 - k}`, k === 2 && o.note ? 'rust' : ink(k)]), { h: 0.14 }),
  ];
}
const LADL = ['3: A → aB | a; finite automaton', '2: A → anything; a stack', '1: never shrinks; tape = input', '0: any rule; an endless tape', 'each class strictly larger:', '  aⁿbⁿ: type 2, not type 3', '  aⁿbⁿcⁿ: type 1, not type 2', '  (the type 1 facts: stated)'];
const ladder = set('ld', (l) => [
  floor('ld-floor'),
  ...stairs('lds', l, { lit: l < 4.4 ? -1 : Math.min(3, Math.floor((l - 4.4) / 4)), note: l >= 12.4 }),
  ...proof('ld-pf', SLATE, LADL, { h: 0.15, froms: [1, 2, 3, 4, 5, 5, 5, 5], inks: inksFor(l, T, [1, 2, 3, 4, 5, 5, 5, 5]) }),
], (l) => [
  lab('rung', 'each landing adds one kind of memory', [-2.7, GROUND + 2.4, 0.3], { tone: 'light', size: 'xs', alpha: win(l, 1.0, 1.6, 4.0, 4.4) }),
]);

// ================================================ tape =========================================================================
const BIT = ['#3a3734', '#e6dcc6'];
const TT0 = 13.0; const TDT = 1.4;
const TAPEL = ['left stack: cells left of', '  the head, nearest on top', 'right stack: the cell under', '  the head on top, then right', 'R: pop right, push left', 'L: pop left, push right', `reads: ${L(READS)}`, `direct tape: ${L(V.TAPE_DIRECT)}`, 'two stacks = a tape', 'plates: dark 0, light 1'];
const tapeSet = set('tp', (l) => {
  const k = l < TT0 ? 0 : Math.min(V.TAPE.length - 1, Math.floor((l - TT0) / TDT) + 1); const S = V.TAPE[k];
  const cells = [...S.left, ...[...S.right].reverse()]; const head = S.left.length; const x0 = -2.0;
  return [
    floor('tp-floor'),
    ...dispenser('tpl', -4.4, 0, S.left.map((b) => BIT[b])),
    ...dispenser('tpr', -3.0, 0, S.right.map((b) => BIT[b])),
    ...kerb('tpk', -5.0, -2.4, 0.75, [[-4.4, 'left'], [-3.0, 'right']], { h: 0.14 }),
    ledge('tpe', x0 - 0.25, tileX(x0, 4) + 0.25, 0.3),
    { id: 'tpe-ribbon', kind: 'band', material: 'thread', channel: 1, tint: '#e6dcc6', path: [[x0 - 0.2, GROUND + 0.312, 0.3], [tileX(x0, 4) + 0.2, GROUND + 0.312, 0.3]], width: 0.34, flat: true, g: 50 },
    ...cells.flatMap((b, i) => tile(`tpe${i}`, tileX(x0, i), GROUND + 0.324, 0.3, String(b), { ink: i === head ? 'gold' : 'chalk', tint: i === head ? '#5a4a2a' : '#34312e' })),
    ...proof('tp-pf', SLATE, TAPEL, { h: 0.15, froms: [0, 0, 1, 1, 2, 2, 4, 4, 5, 0], inks: inksFor(l, T, [0, 0, 1, 1, 2, 2, 4, 4, 5, 0]) }),
  ];
}, (l) => [
  lab('move', `move ${l < TT0 ? '' : V.TAPE_OPS[Math.min(V.TAPE_OPS.length, Math.floor((l - TT0) / TDT) + 1) - 1] ?? ''}`, [-3.7, GROUND + 1.85, 0.3], { tone: 'gold', size: 'xs', alpha: win(l, TT0 + 0.2, TT0 + 0.6, 18.4, 18.8) }),
]);

// ================================================ levels =======================================================================
const LEVL = ['no time cures missing memory', 'NOUN-PHRASE: a chunk,', '  one symbol for a subtree', 'the rat the cat chased', '  squeaked: one clause inside', 'deeper nesting: hard for people', '  (the reading is debated)', 'type 1: decidable; not every', '  decidable language is type 1'];
const levels = set('lv', (l) => [
  floor('lv-floor'),
  ...stairs('lvs', l, { lit: -1 }),
  ...proof('lv-pf', SLATE, LEVL, { h: 0.15, froms: [0, 1, 1, 2, 2, 2, 2, 3, 3], inks: inksFor(l, T, [0, 1, 1, 2, 2, 2, 2, 3, 3]) }),
]);

export const SETS = Object.freeze({ ladder, tape: tapeSet, levels });
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });

export const CAST = Object.freeze([
  part('the ladder of machines', 'staircase', 'stone', 'ladder',
    'each landing is a class of languages, higher landings strictly larger; the tool on a landing is the memory its machine adds', 'four stone landings rising left to right: a turntable, a plate stack, three tape cells between two end stops, tape cells running on past the landing\'s edge',
    'gf12d2.ladder', 'The third landing\'s tape is shut between two end stops and its kerb turns to "type 1: stated": the bounded tape is shown, not proved here; and the endless tape only runs off a landing, it never really goes on.'),
  part('an unbounded tape', 'ribbon', 'thread', 'tape',
    'the paper ribbon with its cells is the tape; the two plate stacks hold it, left of the head on one, the rest on the other', 'two plate dispensers side by side, a paper ribbon with cells on a ledge beside them',
    'gf12d2.tape', 'Plates must be lifted one by one to reach far cells, so the two stacks are as strong as a tape but much slower; the ribbon hides that cost.'),
  part('the lowest memory', 'turntable', 'brass', 'ladder',
    'the brass turntable on the first landing is a finite automaton: its stop is its whole memory, too little for aⁿbⁿ', 'a small brass turntable lying on the lowest landing, an arm on it',
    'gf12d2.ladder', 'The small turntable has one arm and endless positions round its rim; the machine it stands for has finitely many stops, and no small one decides aⁿbⁿ.'),
  part('a stack holding half a tape', 'plate', 'stone', 'tape',
    'the light and dark plates are the tape\'s 1s and 0s; the left stack holds the cells left of the head, the right stack the cell under it and those to its right', 'two plate dispensers side by side, light and dark stone plates',
    'gf12d2.tape', 'Real plates are all alike; here each carries a colour for its bit, the first place the picture must be patched.'),
]);

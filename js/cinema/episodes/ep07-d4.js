/**
 * Episode 7, deep dive 4: "Green, not green, and the refusal of and" (plan s2.dv17; the dialogue Chromatic Fantasy, And
 * Feud, retold in our words). It branches from the scene where joining is introduced. Glass lanterns marked green and not
 * green hang on stone posts at different times: whatever the timing or the sentence, both are in force, and logic's
 * definition of a contradiction is counted against Achilles' two failed ones. Two iron pipes of true sentences: an "in"
 * coupling turns verbs into nouns and stops the water; the "and" coupling, which the Tortoise refuses, keeps truth in all
 * four rows. A net in a pond, a fish caught, and a watcher on the bank whose own feet are tangled. Every count is computed
 * (js/core/geb/propcalc-cinema.js) and checked below. Built with the shared kit (js/cinema/dive-kit.js).
 */
import { commitmentSets, contradicts, sameInstant, sameSentence, inPairs, worldsOf } from '../../core/geb/propcalc-cinema.js';
import { makeDive, P, every, at, part, indexOf, board, flame, cloud, set } from './ep07-kit.js';
import { truth } from './ep07-rigor.js';
import { logic } from '../../core/geb/index.js';

// ---- the numbers the film shows -------------------------------------------------------------------------------------
const SETS0 = commitmentSets();
const BOTH = SETS0.filter(contradicts).length; const INSTANT = SETS0.filter(sameInstant).length; const SENT = SETS0.filter(sameSentence).length;
const PAIRS = inPairs(); const IN_TRUE = PAIRS.filter((p) => p.in).length;
const TORT = worldsOf(['P', '~P'], ['P']).length; const ACH = worldsOf(['D', 'C', '<D⊃~C>'], ['C', 'D']).length; const ACH_FREE = worldsOf(['C', '<D⊃~C>'], ['C', 'D']).length;
const AND_ROWS = logic.assignments(['x', 'y']).map((e) => `${e.x ? 'T' : 'F'} ${e.y ? 'T' : 'F'}   ${truth('<P∧Q>', { P: e.x, Q: e.y }) ? 'T' : 'F'}`);
const fade2 = (l, a, c) => Math.max(0, Math.min(1, (l - a) / 0.8, (c + 0.5 - l) / 0.5));
const lab = (id, text, pos, o = {}) => ({ id, text, at: pos, ...o });

// ---- scene 1: lanterns on posts ---------------------------------------------------------------------------------------
const POSTS = [-3.4, 0, 3.4];
const shell = (from, to) => ({ kind: 'cloud', material: 'leaf', body: false, g: 700, k: 1.0, from, to, points: (j, n) => { const u = Math.sqrt((j * 0.618034) % 1); const a = ((j * 0.7548777) % 1) * Math.PI * 2; const r = 0.9 * u; return [-4.6 + r * Math.cos(a), -1.75 + 0.55 * Math.sqrt(Math.max(0, 1 - u * u)), 1.2 + 0.6 * r * Math.sin(a)]; } });
function lantern(x, y, word, { from, to } = {}) {
  const sh = { from, to };
  return [
    { kind: 'tubes', material: 'iron', channel: 2, paths: [[[x, y + 0.75, 0.3], [x, y + 0.45, 0.3]], [[x - 0.32, y + 0.45, 0.3], [x + 0.32, y + 0.45, 0.3]], [[x - 0.32, y - 0.45, 0.3], [x + 0.32, y - 0.45, 0.3]]], thick: 0.03, g: 80, ...sh },
    { kind: 'lens', material: 'glass', channel: 2, pos: [x, y, 0.3], radius: 0.42, thick: 0.36, g: 200, ...sh },
    flame([x, y - 0.25, 0.3], { g: 260, h: 0.42, w: 0.1, ...sh }),
    ...board([x, y - 0.95, 0.35], [word], { h: 0.24, font: 'serif', ink: 'gold', pad: 0.35, g: 90, ...sh }),
  ];
}
const posts = POSTS.flatMap((x, i) => [
  { kind: 'bar', material: 'stone', channel: 1, a: [x, -2.0, 0], b: [x, 1.6, 0], thick: 0.16, g: 160 },
  { kind: 'bar', material: 'iron', channel: 2, a: [x, 1.5, 0], b: [x, 1.5, 0.35], thick: 0.04, g: 40 },
  ...board([x, 2.15, 0], [`time ${i + 1}`], { h: 0.24, font: 'serif', ink: 'chalk', pad: 0.4, g: 90 }),
]);
const lanterns = [
  { kind: 'slab', material: 'stone', channel: 1, pos: [0, -2.15, 0.3], size: [10.5, 0.3, 2.4], g: 400 },
  ...posts, shell(0, 2),
  ...lantern(0, 0.75, 'green', { from: 0, to: 1 }), ...lantern(0, -0.35, 'not green', { from: 0, to: 1 }),
  ...lantern(-3.4, 0.75, 'green', { from: 1 }), ...lantern(3.4, 0.75, 'not green', { from: 1 }),
  ...board([0, -0.6, 0.6], ['said: green', 'said: not green', 'both in force'], { h: 0.26, font: 'serif', ink: 'chalk', pad: 0.5, g: 220, from: 1, to: 2 }),
  ...board([0, 0.2, 0.3], [`sets of claims tried: ${SETS0.length}`, `hold green and not green: ${BOTH}`, `said in one instant: ${INSTANT}`, `said in one sentence: ${SENT}`], { h: 0.3, font: 'serif', ink: 'gold', pad: 0.8, g: 360, from: 2 }),
];

// ---- scene 2: couplings ---------------------------------------------------------------------------------------------
const PY = 0.2; const pipe = (x0, x1, y = PY) => ({ kind: 'bar', material: 'iron', channel: 2, a: [x0, y, 0], b: [x1, y, 0], thick: 0.22, g: 200 });
const spout = (x, from, to) => ({ kind: 'cloud', material: 'water', body: false, g: 420, k: 1.0, from, to, points: (j, n) => { const u = (j * 0.618034) % 1; const w = (((j * 0.7548777) % 1) - 0.5) * 0.14; return [x + 0.15 + 0.9 * u, PY - 0.05 - 2.0 * u * u + w, w]; } });
const pool = (x, from, to) => ({ kind: 'water', material: 'water', channel: 2, pos: [x, -1.85, 0], radius: 0.8, g: 260, from, to });
const couplings = [
  { kind: 'slab', material: 'stone', channel: 1, pos: [0, -2.1, 0], size: [10, 0.3, 2.4], g: 400 },
  // two pipes apart, each running clear
  { ...pipe(-4.4, -1.4), to: 1 }, { ...pipe(0.6, 3.4), to: 1 }, { ...pipe(-4.4, -0.62), from: 1 }, { ...pipe(-0.18, 3.4), from: 1 }, { ...spout(-1.4, 0, 1) }, { ...spout(3.4, 0, 1) }, pool(-0.3, 0, 1), pool(4.4, 0, 1),
  ...board([-2.9, 1.25, 0], ['Politicians lie.'], { h: 0.28, font: 'serif', ink: 'chalk', g: 140, to: 1 }),
  ...board([2.0, 1.25, 0], ['Cast iron sinks.'], { h: 0.28, font: 'serif', ink: 'chalk', g: 140, to: 1 }),
  // the "in" coupling: joined, and the water stops
  { kind: 'bar', material: 'iron', channel: 2, a: [-0.72, PY, 0], b: [-0.08, PY, 0], thick: 0.32, g: 160, from: 1, to: 2 },
  ...board([-0.4, 1.0, 0.3], ['in'], { h: 0.34, font: 'serif', ink: 'chalk', pad: 0.4, g: 80, from: 1, to: 2 }),
  ...board([0, 2.1, 0], ['Politicians lie in cast-iron sinks.'], { h: 0.3, font: 'serif', ink: 'chalk', g: 200, from: 1, to: 2 }),
  // the "and" coupling: brass, and the water flows through the joined pipe
  { kind: 'bar', material: 'brass', channel: 2, a: [-0.72, PY, 0], b: [-0.08, PY, 0], thick: 0.32, g: 160, from: 2 },
  ...board([-0.4, 1.0, 0.3], ['and'], { h: 0.34, font: 'serif', ink: 'gold', pad: 0.4, g: 80, from: 2 }),
  spout(3.4, 2), pool(4.4, 2),
  ...board([-3.2, -0.95, 0.6], ['x y   x∧y', ...AND_ROWS], { h: 0.24, ink: 'gold', pad: 0.5, g: 260, from: 2 }),
];

// ---- scene 3: the net in the pond ------------------------------------------------------------------------------------
const NET_X = [-2.6, -1.9, -1.2, -0.5, 0.2]; const NET_Y = [-1.6, -1.0, -0.4, 0.2];
const fish = (l) => { const a = l * 1.3; const cx = -1.2 + 0.45 * Math.cos(a); const cy = -0.7 + 0.3 * Math.sin(a); const d = Math.sin(a) > 0 ? -1 : 1; return Array.from({ length: 13 }, (_, k) => { const u = (k / 12) * Math.PI * 2; return [cx + d * 0.42 * Math.cos(u) + (Math.cos(u) > 0.7 ? 0 : 0), cy + 0.16 * Math.sin(u) * (1 - 0.6 * Math.max(0, Math.cos(u))), 0.25]; }); };
const knot = (x, y, r, turns = 4) => Array.from({ length: turns * 12 + 1 }, (_, k) => { const a = (k / 12) * Math.PI * 2; return [x + r * Math.cos(a) * (1 + 0.2 * Math.sin(3 * a)), y + 0.25 * r * Math.sin(2 * a), r * Math.sin(a)]; });
const net = (l) => [
  { kind: 'water', material: 'water', channel: 2, pos: [-1.2, -1.85, 0], radius: 2.8, g: 500 },
  { kind: 'tubes', material: 'thread', channel: 2, paths: [...NET_X.map((x) => [[x, NET_Y[0], 0.15], [x, NET_Y.at(-1), 0.15]]), ...NET_Y.map((y) => [[NET_X[0], y, 0.15], [NET_X.at(-1), y, 0.15]])], thick: 0.02, g: 320 },
  { kind: 'band', material: 'gold', channel: 2, path: fish(l), width: 0.12, g: 160, to: 1 },
  { kind: 'slab', material: 'stone', channel: 1, pos: [3.4, -1.65, 0], size: [3.0, 0.7, 2.4], g: 400 },
  { kind: 'bar', material: 'stone', channel: 1, a: [3.4, -1.3, 0.2], b: [3.4, 0.7, 0.2], thick: 0.18, g: 120 },
  { kind: 'spheres', material: 'stone', channel: 1, points: [[3.4, 1.0, 0.2]], radius: 0.3, g: 80 },
  ...board([-1.2, 2.2, 0], ['Chromatic Fantasy and Fugue', '→ Fantasy, And Feud'], { h: 0.28, font: 'serif', ink: 'chalk', pad: 0.6, g: 300, to: 1 }),
  { kind: 'tubes', material: 'thread', channel: 2, paths: [knot(3.4, -1.15, 0.38)], thick: 0.02, g: 260, from: 1 },
  ...board([-0.6, 2.2, 0.3], [`Tortoise: green, not green: ${TORT} of 2 rows fit`, `Achilles: his rule, his charge: ${ACH} of 4 rows fit`], { h: 0.26, font: 'serif', ink: 'gold', pad: 0.6, g: 360, from: 1 }),
];

// ---- the screenplay -------------------------------------------------------------------------------------------------
export const PLAY = Object.freeze({
  id: 'ep07d4',
  title: 'Green, not green, and the refusal of "and"',
  scenes: [
    {
      id: 'lanterns', dur: 33, title: 'Two lanterns, three times',
      beats: [
        { at: 0.5, say: 'The Tortoise calls his washed shell green, then says it is not.' },
        { at: 5.6, say: 'He never said both, he says, though he wishes he had.' },
        { at: 11.0, say: 'Achilles: contradiction is saying and denying something at the same time.' },
        { at: 16.2, say: 'No one says two things in one instant: a ventriloquist\'s trick.' },
        { at: 21.4, say: 'Within one sentence, then? But his charge spanned two sentences.' },
        { at: 26.6, say: 'Logic\'s definition: a claim and its denial both held, however spread out.', concept: 'contradiction' },
      ],
      camera: [at(2, [-1.4, 0.8, 9.6], [-1.6, 0, 0], 9), at(10, [0, 0.6, 9.4], [0, 0.1, 0], 8.6), at(12, [0, 1.0, 11.4], [0, 0.2, 0], 11.4), at(23, [0, 0.8, 11.6], [0, 0.1, 0], 11.4), at(25, [0, 0.4, 9.6], [0, 0.2, 0], 9.2), at(33, [0.4, 0.4, 9.4], [0, 0.2, 0], 9.2)],
      shots: [{ at: 0.3, dur: 3.8, lift: 0.8, stagger: 0.5 }, { at: 10.8, dur: 2.0, lift: 0.3, stagger: 0.3 }, { at: 24.6, dur: 1.8, lift: 0.3, stagger: 0.3 }],
    },
    {
      id: 'couplings', dur: 33, title: 'The wrong coupling',
      beats: [
        { at: 0.5, say: 'Two true sentences, two pipes running clear: politicians lie; cast iron sinks.' },
        { at: 5.6, say: 'Couple them with "in", and the verbs turn into nouns.' },
        { at: 10.8, say: 'Lie becomes recline, sinks becomes basins: the new sentence is false.' },
        { at: 16.0, say: 'Couple them with "and": true and true is true, in every row.', concept: 'joining' },
        { at: 21.2, say: 'The Tortoise refuses even that. Why press so hard, he asks.' },
        { at: 26.4, say: 'A spoken rule can be refused; a rule built into symbols just runs.' },
      ],
      camera: [at(2, [0, 0.6, 11.2], [0, 0.1, 0], 11), at(9, [-0.4, 0.6, 9.4], [-0.4, 0.6, 0], 8.4), at(15, [0, 0.8, 10.6], [0, 0.4, 0], 10), at(33, [0.4, 0.4, 10.6], [0, 0, 0], 10.4)],
      shots: [{ at: 0.3, dur: 3.6, lift: 0.8, stagger: 0.5 }, { at: 5.4, dur: 1.6, lift: 0.2, stagger: 0.2 }, { at: 15.6, dur: 1.8, lift: 0.2, stagger: 0.2 }],
    },
    {
      id: 'net', dur: 32, title: 'The net and the watcher',
      beats: [
        { at: 0.5, say: 'The title puns on Bach\'s Chromatic Fantasy and Fugue: a feud for a fugue.' },
        { at: 5.8, say: 'Chromatic: the green shell. Fantasy: the free evasions. Feud: the quarrel.' },
        { at: 11.2, say: 'The Tortoise says Achilles is the tangled one, too caught to see.' },
        { at: 16.4, say: 'From the bank the knot in the net is plain.' },
        { at: 21.4, say: 'Yet the watcher\'s own feet are caught in a line he cannot see.' },
        { at: 26.4, say: 'Achilles apologises; nothing forced the rule. The calculus will build it in.' },
      ],
      camera: [at(2, [-1.0, 0.4, 10.4], [-0.6, -0.4, 0], 10), at(14, [-0.4, 2.4, 9.4], [-0.8, -0.8, 0], 9.6), at(17.4, [1.6, 1.2, 9.4], [0.8, -0.2, 0], 9.2), at(22, [2.8, -0.2, 6.6], [3.2, -1.0, 0], 6), at(32, [2.0, 0.6, 9.4], [1.0, -0.2, 0], 9.6)],
      shots: [{ at: 0.3, dur: 3.6, lift: 0.8, stagger: 0.5 }, { at: 16.8, dur: 1.8, lift: 0.3, stagger: 0.3 }],
    },
  ],
});

const SETS = {
  lanterns: set('lanterns', () => lanterns, (l, end) => [
    lab('wish', 'claimed · retracted · "wished he had said both"', [0, 2.75, 0], { tone: 'dim', alpha: fade2(l, 6.0, 10.4) }),
    lab('vent', 'two sentences, never one instant', [0, 2.75, 0], { alpha: fade2(l, 16.6, 24.2) }),
    lab('brk', 'lanterns can both burn; claims cannot both be true: only the commitments count', [0, 2.75, 0], { tone: 'dim', alpha: end(27.4) }),
  ]),
  couplings: set('couplings', (l) => couplings, (l, end) => [
    lab('false', 'false: lie = recline, sinks = basins', [0, 2.75, 0], { tone: 'ember', alpha: fade2(l, 11.2, 15.4) }),
    lab('toy', `our toy world: ${PAIRS.length} true pairs joined by "in", ${IN_TRUE} come out true`, [0, 2.75, 0], { alpha: fade2(l, 17.0, 25.4) }),
    lab('brk', 'water flows by physics; no law forces a speaker to say "and"', [0, 2.75, 0], { tone: 'dim', alpha: end(26.8) }),
  ]),
  net: set('net', (l) => net(l), (l, end) => [
    lab('nofugue', 'hardly any likeness to the piece except the title', [-1.2, 3.0, 0], { tone: 'dim', alpha: fade2(l, 6.2, 10.8) }),
    lab('free', `drop his own rule, and ${ACH_FREE} row fits again`, [-1.0, 0.55, 0.3], { tone: 'light', alpha: fade2(l, 19.0, 25.6) }),
    lab('brk', 'every view has its own outside', [2.4, 1.9, 0.3], { tone: 'dim', alpha: end(22.4) }),
  ]),
};

// ---- cast and proofs ------------------------------------------------------------------------------------------------
export const ANCHORS = Object.freeze({ domain: 'Couplings and snares', anchors: Object.freeze([
  Object.freeze({ noun: 'link', shares: 'a coupling joins two lengths so what flows in one flows on' }),
  Object.freeze({ noun: 'net', shares: 'whatever swims inside is caught, and cannot see the knot' }),
  Object.freeze({ noun: 'slate', shares: 'a tally of what was said, kept whatever the time' }),
]) });
export const CAST = Object.freeze([
  part('two claims held at once', 'lantern', 'glass', 'lanterns', 'a contradiction is a claim and its denial both among one speaker\'s commitments', 'two lanterns, green and not green, both still hung, whatever the post or hour', 'propcalc.commit',
    'lanterns can both burn at once; a claim and its denial cannot both be true'),
  part('a speaker\'s commitments', 'slate', 'stone', 'lanterns', 'what counts is the set of things held, not instants or sentences', 'a tally kept on stone of everything said', 'propcalc.commit',
    'a tally can be wiped clean; commitments stay until retracted'),
  part('joining with and', 'link', 'iron', 'couplings', 'and keeps both parts as they were, so true and true give true', 'a straight coupling passes water from both pipes on', 'propcalc.coupling',
    'water flows by physics; no physical law forces a speaker to accept "and"'),
  part('tangled from inside', 'net', 'thread', 'net', 'a set of commitments with no row in which all are true', 'a net whose knot the fish inside cannot see', 'propcalc.tangle',
    'a fish can be freed by cutting; a tangle of claims is undone only by giving one up'),
]);
export const PROOFS = Object.freeze({
  'propcalc.commit': P('over all 171 sets of one or two claims (green or not green, at times 1 to 3, in sentences 1 to 3), a set is contradictory exactly when it holds both claims; Achilles\' "same instant" and "same sentence" catch only some of them', () => {
    const r = every(SETS0, (s) => (contradicts(s) === (s.some((a) => a.claim === 'P') && s.some((a) => a.claim === '~P')) && (!sameSentence(s) || sameInstant(s)) && (!sameInstant(s) || contradicts(s))) || 'the definitions');
    return r.ok && BOTH === 81 && INSTANT === 27 && SENT === 9 ? r : { ...r, ok: false, fault: r.fault ?? 'the counts' };
  }, { cases: 171, domain: 'every set of one or two of the 18 single claims' }),
  'propcalc.coupling': P('in our toy world all 24 pairs have two true parts, and joined by "and" all are true, but joined by "in" some are true and some false: "in" is not a function of the parts\' truth', () => {
    const r = every(PAIRS, (p) => (p.a && p.b && p.and) || 'a false part or a false "and"');
    return r.ok && IN_TRUE > 0 && IN_TRUE < PAIRS.length ? r : { ...r, ok: false, fault: r.fault ?? '"in" came out truth-functional' };
  }),
  'propcalc.tangle': P('the Tortoise\'s green and not green fit none of the 2 rows of P; Achilles\' rule, his charge and their clash fit none of the 4 rows of C and D; without his rule one row fits', () => {
    const ok = TORT === 0 && ACH === 0 && ACH_FREE > 0;
    return ok ? { ok: true, cases: 6 } : { ok: false, cases: 6, fault: `${TORT} ${ACH} ${ACH_FREE}` };
  }, { cases: 6, domain: 'the 2 rows of P and the 4 rows of C and D' }),
});

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'Contradiction and Chromatic Fantasia and Fugue, Wikipedia, CC BY-SA 4.0',
  href: 'https://en.wikipedia.org/wiki/Contradiction',
  note: 'A deep dive of episode 7 (the dialogue Chromatic Fantasy, And Feud, retold in our words). The toy world of "in" is our own model; every count on screen is computed.',
});

export const makeEpisode = ({ glyph, n } = {}) => makeDive({ glyph, n, play: PLAY, sets: SETS, credit: CREDIT, index: INDEX });
void cloud;

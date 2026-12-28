/**
 * Episode 13, deep dive 9: "The knot and the Central Dogma" (plan s3.dv13; the dialogue A Mu Offering and chapter IX's
 * Central Dogma of mathematical logic, in our words). A cord with a knot; a second knot is tied and both vanish in smoke,
 * the double negation law. Read as a code, the knots are instructions; followed, they make the same cord with one more
 * knot: the cord describes its knotted twin, as ~G does, not itself. A figure hangs by its teeth from a bare branch over
 * mist; "yes" and "no" fall away and the branch holds; beside it a slate where neither G nor ~G is written. Last, masons'
 * cairn of carved stones built by rule; one stone lies apart and reads twice, as a sum and as a sentence about the cairn;
 * arrows run TNT to numbers to statements about TNT and back; a smaller cairn of addition alone has no such stone.
 */
import { withModels } from '../dive-kit.js';
import { build } from '../../core/cinema/timeline.js';
import { godel } from '../../core/geb/index.js';
import { STRINGS, isNumeralNumber, isNumeralString } from './ep13-d7.js';
import { makeDive, P, every, at, fade, span } from './ep13-kit.js';
import { bar, post, phonedPlay } from './ep13-stand-i.js';
// tubes paths meant to curve (the renderer runs a smooth curve through them): why each is smooth
const SMOOTH_ARROW = 'arrows arc between the stations';

// ---- computed --------------------------------------------------------------------------------------------------
/** Double knotting is double negation: <~~x ⇔ x> in both rows. */
export const doubleNegation = () => [true, false].map((x) => !!x === !!(!(!x)));
/**
 * A cord in a code: each letter of the instructions becomes a group of knots (its alphabet place + 1). The cord D carries
 * "copy this cord, then tie k more knots"; following it on D makes D with k knots added at the end. follow(cord) -> cord.
 */
const ABC = ' abcdefghijklmnopqrstuvwxyz,0123456789';
export const encode = (text) => [...text].map((c) => ABC.indexOf(c) + 1);
export const decode = (cord) => cord.map((g) => ABC[g - 1] ?? '?').join('');
export function follow(cord) {
  const m = /^copy this cord, then tie (\d+) more knots?$/.exec(decode(cord.filter((g) => g !== 0)));
  if (!m) throw new RangeError('the cord does not read as instructions');
  return [...cord, ...Array(Number(m[1])).fill(0)];
}
const cordFor = (k) => encode(`copy this cord, then tie ${k} more knot${k === 1 ? '' : 's'}`);
/** A sound list decides an arithmetic statement as it is; the diagonal sentence D and ~D it leaves open (twenty rows). */
export const STATEMENTS = Object.freeze([
  ...Array.from({ length: 18 }, (_, i) => { const a = i % 5; const b = (i * 3) % 7; const c = a + b + (i % 3 === 0 ? 1 : 0); return { s: `${a}+${b}=${c}`, truth: a + b === c, arith: true }; }),
  { s: 'D', truth: true, arith: false }, { s: '~D', truth: false, arith: false },
]);
export const decide = (st) => (st.arith ? (st.truth ? 'yes' : 'no') : 'neither');
/** Addition alone: "∃a: m·a + b = c" decided by a rule, against a search up to c (thirty sentences). */
export const ADDITION = Object.freeze(Array.from({ length: 30 }, (_, k) => ({ m: 1 + (k % 4), b: (k * 3) % 7, c: (k * 5) % 23 })));
export const byRule = ({ m, b, c }) => c >= b && (c - b) % m === 0;
export const bySearch = ({ m, b, c }) => { for (let a = 0; a <= c; a += 1) if (m * a + b === c) return true; return false; };

// ---- sets --------------------------------------------------------------------------------------------------------
const cordPath = (len, y = 0.4) => Array.from({ length: 30 }, (_, i) => { const u = i / 29; return [-4 + u * len, y + 0.25 * Math.sin(u * 9), 0.3 * Math.cos(u * 7)]; });
const knotAt = (x, y) => Array.from({ length: 13 }, (_, i) => { const a = (i / 12) * Math.PI * 2; return [x + 0.18 * Math.cos(a), y + 0.18 * Math.sin(2 * a), 0.18 * Math.sin(a)]; });
const CORD = cordPath(6.0); const END = CORD.at(-1);
// What holds the knot scene up (ep13-stand-i.js): two thin posts under the cord, clear of its knots.
const cordPosts = [0, 12].map((i, k) => post(`knot-cord-post${k}`, [CORD[i][0], CORD[i][1] - 0.05, CORD[i][2]]));
const cordSet = (knots, twin) => [
  ...cordPosts,
  { id: 'cord', kind: 'tubes', material: 'thread', paths: [CORD], thick: 0.05, n: 600 },
  ...Array.from({ length: knots }, (_, k) => ({ id: `kn${k}`, kind: 'tubes', material: 'thread', paths: [knotAt(END[0] - 0.5 * k, END[1])], thick: 0.06, n: 120, solidAt: twin === 'vanish' && k > 0 ? (l, s) => s * (1 - span(l, 4.0, 6.0)) : undefined })),
  ...(twin === 'vanish' ? [{ id: 'smoke', kind: 'grains', material: 'smoke', n: 500, k: 0.5, pts: (j, g) => [END[0] - 0.3 + (g(70) - 0.5) * 0.8, END[1] + g(71) * 2.4, (g(72) - 0.5) * 0.8] }] : []),
  ...(twin === 'copy' ? [
    { id: 'cord2', kind: 'tubes', material: 'thread', paths: [cordPath(6.0, -1.6)], thick: 0.05, n: 500, tint: '#ffd36b' },
    { id: 'kn2a', kind: 'tubes', material: 'thread', paths: [knotAt(END[0], -1.6 + (END[1] - 0.4))], thick: 0.06, n: 110, tint: '#ffd36b' },
    { id: 'kn2b', kind: 'tubes', material: 'thread', paths: [knotAt(END[0] + 0.5, -1.6 + (END[1] - 0.4))], thick: 0.06, n: 110, tint: '#ff7438' },
    { id: 'instr', kind: 'text', text: '"copy this cord, then tie 1 more knot"', pos: [-0.6, 1.9, 0.2], height: 0.3, font: 'serif', material: 'chalk', channel: 3, n: 700 },
  ] : []),
];
const BR = [[-4.4, 2.6, 0], [-2.2, 2.3, 0.2], [0, 2.4, 0], [1.6, 2.8, -0.2], [3.0, 3.1, 0]];
const branchSet = [
  // one thin iron post from the branch's end down to the ground (no grains of its own), so it holds up the hanging man
  { id: 'branch-tree-post', kind: 'tubes', material: 'iron', tint: '#4a4440', paths: [[BR[0], [BR[0][0], -1.9, BR[0][2]]]], thick: 0.022, n: 0 },
  { id: 'branch', kind: 'tubes', material: 'root', paths: [BR, [[-2.2, 2.3, 0.2], [-2.8, 3.2, 0.3]], [[1.6, 2.8, -0.2], [2.0, 3.6, 0]]], thick: 0.1, n: 700 },
  { id: 'man', kind: 'grains', material: 'ash', n: 700, k: 0.75, pts: (j, g) => (j < 160 ? [0.2 * Math.cos(g(73) * 6.28) * Math.sqrt(g(74)), 2.0 + 0.2 * Math.sin(g(73) * 6.28) * Math.sqrt(g(74)), 0.1] : [(g(75) - 0.5) * 0.45 * (1 - 0.5 * g(76)), 1.75 - 1.9 * g(76), 0.1]) },
  { id: 'mist', kind: 'grains', material: 'smoke', n: 900, k: 0.35, pts: (j, g) => [(g(77) - 0.5) * 10, -2.4 + g(78) * 1.2, (g(79) - 0.5) * 3] },
  ...['yes', 'no'].flatMap((w, i) => [
    { id: `card${i}`, float: 'an answer shown as a card, falling away; not a thing in the room', kind: 'slab', material: 'chalk', pos: [-0.8 + 1.6 * i, 0.4, 0.4], size: [0.9, 0.6, 0.04], n: 160, live: (l) => { const u = span(l, 6 + i * 2, 9 + i * 2); return { pos: [-0.8 + 1.6 * i + 0.4 * Math.sin(u * 5) * u, 0.4 - 3.0 * u * u, 0.4], rot: [0, 0, u * (i ? -2 : 2)] }; } },
    { id: `cardt${i}`, kind: 'text', overlaps: 'the answer cards fall away below the branch, as the caption says', text: w, pos: [-0.8 + 1.6 * i, 0.4, 0.5], height: 0.3, font: 'serif', material: 'rust', channel: 3, n: 120, live: (l) => { const u = span(l, 6 + i * 2, 9 + i * 2); return { pos: [-0.8 + 1.6 * i + 0.4 * Math.sin(u * 5) * u, 0.4 - 3.0 * u * u, 0.5], rot: [0, 0, u * (i ? -2 : 2)] }; } },
  ]),
  { id: 'slate', kind: 'slab', material: 'stone', pos: [3.1, -0.3, 0], size: [2.4, 1.6, 0.12], n: 400 },
  ...[-1, 1].map((sd, k) => post(`branch-slate-leg${k ? 'R' : 'L'}`, [3.1 + 0.816 * sd, -0.8, -0.086])),
  { id: 'sl1', kind: 'text', text: 'G: —', pos: [3.1, 0.1, 0.15], height: 0.36, material: 'chalk', channel: 3, n: 160 },
  { id: 'sl2', kind: 'text', text: '~G: —', pos: [3.1, -0.65, 0.15], height: 0.36, material: 'chalk', channel: 3, n: 180 },
];
/** A cairn: rings of stones, each smaller, as masons lay them by rule. */
const cairn = (c, rings, r0) => { const pts = []; for (let k = 0; k < rings; k += 1) { const n = Math.max(1, Math.round((rings - k) * 3)); const r = r0 * (1 - k / rings); for (let i = 0; i < n; i += 1) { const a = (i / n) * 6.28 + k; pts.push([c[0] + r * Math.cos(a), c[1] + 0.3 * k, c[2] + r * Math.sin(a) * 0.7]); } } return pts; };
const CAIRN = cairn([-2.4, -1.7, 0], 5, 1.4); const SMALL = cairn([3.4, -1.7, -0.6], 3, 0.7);
const dogmaSet = [
  { id: 'ground', kind: 'slab', material: 'stone', channel: 1, pos: [0, -2.05, 0], size: [10, 0.2, 3], n: 600, k: 0.35 },
  { id: 'cairn', kind: 'spheres', material: 'stone', points: CAIRN, radius: 0.24, n: 700 },
  { id: 'small', kind: 'spheres', material: 'stone', points: SMALL, radius: 0.2, n: 300 },
  { id: 'apart', kind: 'slab', material: 'stone', pos: [0.6, -1.3, 0.6], rot: [0, -0.2, 0], size: [1.9, 1.2, 0.3], n: 400, tint: '#c8c0b4' },
  { id: 'apartt', kind: 'text', text: 'G', pos: [0.62, -1.3, 0.98], rot: [0, -0.2, 0], height: 0.7, font: 'serif', material: 'gold', channel: 3, n: 200 },
  { id: 'arrows', float: 'a diagram of the Central Dogma: arrows of reference, not things in the room', kind: 'tubes', smooth: SMOOTH_ARROW, material: 'brass', paths: [[[-2.6, 1.4, 0], [-1.2, 2.3, 0], [0.2, 1.4, 0]], [[0.6, 1.4, 0], [2.0, 2.3, 0], [3.4, 1.4, 0]], [[3.2, 1.0, 0], [0.4, 0.2, 0.6], [-2.4, 1.0, 0]]], thick: 0.05, n: 600 },
  ...[['TNT', -2.9], ['numbers', 0.4], ['meta-TNT', 3.7]].map(([t, x], i) => ({ id: `w${i}`, kind: 'text', text: t, pos: [x, 1.0, 0.1], height: 0.4, font: 'serif', material: 'chalk', channel: 3, n: 300 })),
];

const SETS = { dust: [], 'knot:one': cordSet(1, null), 'knot:two': cordSet(2, 'vanish'), 'knot:copy': cordSet(1, 'copy'), branch: branchSet, dogma: dogmaSet };

// ---- screenplay ---------------------------------------------------------------------------------------------------
// what a phone shows at each caption: [arrives at, look, span] (js/core/cinema/phone.js; ep07-stand.js phonedPlay)
const PHONE = Object.freeze({
  knot: [[0, [-1.0, 0.4, 0], 6.6], [15.6, [-0.6, 0.2, 0], 7.0]],
  branch: [[0, [-0.3, 1.4, 0], 5.0], [17.4, [2.4, 0.3, 0], 4.6], [22.8, [0.5, 0.5, 0], 8.0]],
  dogma: [[0, [-2.2, -0.6, 0], 3.6], [6.6, [0.4, 1.2, 0], 8.4], [17.4, [0.6, -0.9, 0.5], 4.0], [23.4, [2.0, -0.8, 0], 5.4], [28.2, [0.4, 0, 0], 8.6]],
});
export const PLAY = Object.freeze(phonedPlay({
  id: 'ep13d9',
  title: 'The knot and the Central Dogma',
  scenes: [
    {
      id: 'knot', dur: 34, title: 'A cord that describes its twin',
      beats: [
        { at: 0.6, say: 'A cord with one knot. Tie a second, and both vanish.' },
        { at: 6.0, say: 'Two knots cancel as two negations do: not not x is x.' },
        { at: 11.4, say: 'Read the knots as a code: they spell instructions.' },
        { at: 16.6, say: 'Follow them: copy this cord, then tie one more knot.' },
        { at: 22.0, say: 'The copy has the extra knot. The cord speaks of its twin.' },
        { at: 27.6, say: 'So it mirrors ~G, "my negation is a theorem", not G.' },
      ],
      camera: [at(0, [0.4, 1.2, 9], [0, 0.4, 0], 8.6), at(10, [1.6, 1.0, 7.2], [1.2, 0.5, 0], 6), at(14, [0, 0.4, 10], [0, 0, 0], 9), at(34, [0.6, 0.6, 10], [0.2, 0, 0], 9)],
      shots: [{ at: 0, key: 'dust', dur: 0 }, { at: 0.4, key: 'knot:one', dur: 3.0, lift: 0.8, stagger: 0.6 }, { at: 5.6, key: 'knot:two', dur: 1.2, lift: 0.3, stagger: 0.2 }, { at: 13.6, key: 'knot:copy', dur: 2.4, lift: 0.6, stagger: 0.4 }],
    },
    {
      id: 'branch', dur: 28, title: 'Hanging by the teeth',
      beats: [
        { at: 0.4, say: 'A man hangs by his teeth from a branch. Someone asks him a question.' },
        { at: 6.0, say: 'Answer, and he falls. Keep silent, and he fails the asker.' },
        { at: 11.4, say: 'Yes and no both fall away; the branch holds in silence.' },
        { at: 16.6, say: 'TNT is silent on G too: neither yes nor no is a theorem.' },
        { at: 22.0, say: 'But his dilemma is circumstance. G is left open by the rules.' },
      ],
      camera: [at(2.5, [0, 1.4, 10.4], [0, 0.8, 0], 9.4), at(28, [0.6, 1.0, 10], [0.4, 0.6, 0], 9)],
      shots: [{ at: 0.3, key: 'branch', dur: 3.6, lift: 0.8, stagger: 0.6 }],
    },
    {
      id: 'dogma', dur: 32, title: 'The Central Dogma',
      beats: [
        { at: 0.4, say: 'Masons lay carved stones by rule: the theorems of TNT.' },
        { at: 5.8, say: 'Strings become numbers; facts about numbers say facts about TNT.' },
        { at: 11.2, say: 'Any system rich enough in arithmetic carries its own metalanguage.' },
        { at: 16.6, say: 'Apart lies a stone: a true sum, and "I am not in the cairn."' },
        { at: 22.6, say: 'A cairn of addition alone is decidable, and has no such stone.' },
        { at: 27.4, say: 'Building that stone needs arithmoquining: Chapters XIII and XIV.' },
      ],
      camera: [at(2.5, [0, 1.6, 11], [0, 0.2, 0], 9.6), at(16, [0.6, 0.2, 7.6], [0.4, -1.0, 0.4], 6.2), at(22, [1.4, 0.8, 9.6], [1.6, -0.6, 0], 8.6), at(32, [0.4, 1.4, 11], [0, 0.2, 0], 9.6)],
      shots: [{ at: 0.3, key: 'dogma', dur: 3.8, lift: 0.8, stagger: 0.6 }],
    },
  ],
}, PHONE));

// ---- labels ------------------------------------------------------------------------------------------------------
function labelsAt(scene, local, L) {
  const end = (a, b) => fade(local, a, b, scene.dur - 0.8, scene.dur);
  if (scene.id === 'knot') {
    L('dn', `<~~x ⇔ x>: true in ${doubleNegation().filter(Boolean).length} of 2 rows`, [0, 2.0, 0.3], { tone: 'gold', alpha: fade(local, 6.6, 7.4, 13.0, 13.4) });
    const cord = cordFor(1); const made = follow(cord);
    L('code', `knot groups: ${cord.slice(0, 6).join(' ')} … (${cord.length} groups)`, [0, -0.6, 0.3], { tone: 'light', alpha: fade(local, 11.8, 12.6, 13.2, 13.6) });
    L('twin', `followed: the same ${cord.length} groups, then ${made.length - cord.length} more knot`, [0, -0.55, 0.3], { tone: 'gold', alpha: end(22.4, 23.2) });
    L('brk', 'this cord speaks of its knotted twin, not of itself: ~G, not G', [0, 2.6, 0.3], { tone: 'dim', size: 'sm', alpha: end(28.0, 28.8) });
  }
  if (scene.id === 'branch') {
    const d = STATEMENTS.map(decide);
    L('table', `a sound list on ${STATEMENTS.length} statements:\nyes ${d.filter((x) => x === 'yes').length} · no ${d.filter((x) => x === 'no').length} · neither ${d.filter((x) => x === 'neither').length} (D and ~D)`, [3.1, 1.15, 0.3], { tone: 'gold', alpha: end(17.0, 17.8) });
    L('brk', 'a dilemma is unanswerable by circumstance; G is undecided by the rules', [0, -2.85, 0.3], { tone: 'dim', size: 'sm', alpha: end(22.4, 23.2) });
  }
  if (scene.id === 'dogma') {
    const agree = STRINGS.filter((s) => isNumeralString(s) === isNumeralNumber(godel.encode([...s], godel.TNT_CODES))).length;
    L('dogma', `a fact about strings, read off their numbers: ${agree} of ${STRINGS.length} agree`, [0.4, 2.9, 0], { tone: 'gold', alpha: fade(local, 6.2, 7.0, 16.0, 16.4) });
    L('G', 'G: "I am not a theorem"\n~G: "my negation is a theorem"', [0.6, -0.1, 0.8], { tone: 'light', alpha: end(17.2, 18.0) });
    const ok = ADDITION.filter((x) => byRule(x) === bySearch(x)).length;
    L('pres', `addition alone (Presburger): ${ok} of ${ADDITION.length} sentences decided by rule`, [3.4, -0.7, -0.6], { tone: 'gold', alpha: end(23.0, 23.8) });
    L('brk', 'the argument needs masons who never lay a false stone', [0, -2.6, 0.6], { tone: 'dim', size: 'sm', alpha: end(27.8, 28.6) });
  }
}

// ---- cast and proofs ---------------------------------------------------------------------------------------------
const part = (stands, anchor, material, scene, idea, thing, proof, breaks) => Object.freeze({ stands, anchor, material, scene, maps: Object.freeze([Object.freeze({ idea, thing })]), proof, breaks });
export const CAST = Object.freeze([
  part('the knotted koan', 'mirror', 'thread', 'knot', 'a description that, followed, makes its own twin with one knot more', 'a cord that pictures its knotted twin', 'dogma.cord',
    'it describes its twin, not itself: an image of ~G, not of G'),
  part('an undecided question', 'lock', 'root', 'branch', 'neither yes nor no is a theorem about G', 'a branch that holds while both answers fall', 'dogma.decide',
    'his dilemma comes from circumstance; G is left open by the rules'),
  part('true but not proved', 'iceberg', 'stone', 'dogma', 'the cairn holds what is proved; the stone apart is true', 'a stone that lies outside the cairn', 'dogma.presburger',
    'a stone outside is plainly outside; G\'s status needs the soundness assumption'),
  part('the Central Dogma', 'hall of mirrors', 'brass', 'dogma', 'TNT to numbers to statements about TNT, and back', 'arrows that carry each reflection into the next', 'dogma.loop',
    'a record player shakes by physics; TNT refers only through its code'),
]);

export const PROOFS = Object.freeze({
  'dogma.cord': P('double negation holds in both rows, and for 20 cords "copy this cord, then tie k more knots", following the cord makes the same cord with exactly k knots added', () => {
    if (!doubleNegation().every(Boolean)) return { ok: false, cases: 2, fault: 'double negation' };
    const r = every(Array.from({ length: 20 }, (_, k) => k + 1), (k) => { const c = cordFor(k); const m = follow(c); return (m.length === c.length + k && m.slice(0, c.length).join() === c.join() && decode(c).endsWith('knot' + (k === 1 ? '' : 's'))) || 'not the twin'; });
    return r.ok ? { ok: true, cases: r.cases + 2 } : r;
  }),
  'dogma.decide': P('a sound list answers each of 18 arithmetic statements as it is and leaves D and ~D open (20 rows)', () => every(STATEMENTS, (st) => (st.arith ? decide(st) === (st.truth ? 'yes' : 'no') : decide(st) === 'neither') || 'misdecided')),
  'dogma.presburger': P('for 30 addition-only sentences "∃a: m·a + b = c", the rule (c ≥ b and m divides c − b) agrees with a search', () => every(ADDITION, (x) => byRule(x) === bySearch(x) || 'rule and search differ')),
  'dogma.loop': P('for 24 strings, "is a numeral" read off the number alone agrees with reading the string, and the code gives the string back', () => every(STRINGS, (s) => { const n = godel.encode([...s], godel.TNT_CODES); return (isNumeralNumber(n) === isNumeralString(s) && godel.decode(n, godel.TNT_CODES).join('') === s) || 'disagrees'; })),
});

const BUILT = build(PLAY);
export const INDEX = Object.freeze(BUILT.scenes.flatMap((s) => s.beats.filter((b) => b.concept).map((b) => Object.freeze({ concept: b.concept, t: Math.round((s.start + b.at) * 100) / 100, scene: s.id }))));
export const CREDIT = Object.freeze({
  text: 'Presburger arithmetic; Gödel\'s incompleteness theorems, Wikipedia, CC BY-SA 4.0',
  href: 'https://en.wikipedia.org/wiki/Presburger_arithmetic',
  note: 'A deep dive of episode 13. The dialogue and the koan are told in our own words; the double negation, the cord that makes its twin, the decision table and the addition-only sentences are computed.',
});

const filmOf = ({ glyph, n } = {}) => makeDive({ glyph, n, play: PLAY, sets: SETS, labelsAt, credit: CREDIT, index: INDEX });

// Our own models, said in the frame by the kit's model badge (docs/rebuild/geb-study/phase4/audit.md, section 7).
export const MODELS = Object.freeze({
  knot: "our toy: a cord that makes its twin",
  dogma: { text: 'our toy decision table', up: 0.9 },   // on a phone the badge sits above the three words, not on them
});
export const makeEpisode = (o) => withModels(filmOf(o), MODELS);

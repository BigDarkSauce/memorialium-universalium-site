/**
 * Episode 8, deep dive 9: "The net cast for all of arithmetic" (plan s1.dv5, Hilbert's program from the book's opening;
 * docs/rebuild/geb-study/02-DIVE-BRIEF.md). It branches from the rope: ink proofs harden into stone tablets that two
 * independently written checkers judge alike (planted slips caught by both); a net of thread over a lake lands fish (true
 * sentences) and must never land a stone (a false one), shown on four toy systems that realise every combination of
 * consistent and complete; and three wax seals fall on the book, while a ladder of mended toy theories keeps a hole open.
 */
import { tnt } from '../../core/geb/index.js';
import { checkDerivation, cascade } from '../../core/geb/tnt-derive.js';
import { checkTNT, ONE_PLUS_ONE } from './ep08-rigor.js';
import { sceneOf } from './ep08-play.js';
import { makeDive, fade, C, P, every, upto, indexOf } from './ep08-dive.js';
import * as EP8 from './ep08-play.js';
import { phonedPlay } from './ep07-stand.js';
import { rod, foot, floated } from './ep08-stand-c.js';

const FRONT = (z, y, x, look, span, lx = 0) => ({ pos: [x, y, z], look: [lx, look, 0], span });

// ---- two checkers -----------------------------------------------------------------------------------------------------
/** Twenty-four derivations: eighteen sound ones (the cascade for n = 0..16, and 1+1), six with one planted slip each. */
export function tablets() {
  const good = [...upto(16).map((n) => cascade(n)), ONE_PLUS_ONE];
  const slip = (d, k, change) => { const c = d.map((l) => ({ ...l })); c[k] = { ...c[k], ...change }; return c; };
  const bad = [
    slip(cascade(2), 4, { f: '(0+S0)=S(0+S0)' }), slip(cascade(3), 5, { by: 'symmetry' }), slip(cascade(4), 6, { from: [5, 4] }),
    slip(cascade(1), 2, { f: '∀a:(a+0)=0' }), slip(ONE_PLUS_ONE, 6, { f: '(S0+S0)=SSS0' }), slip(cascade(5), 1, { term: 'S0', f: '∀b:(S0+Sb)=S(S0+b)' }),
  ];
  return [...good.map((d) => ({ d, sound: true })), ...bad.map((d) => ({ d, sound: false }))];
}
const verdictA = (d) => checkDerivation(d).length === 0;
const verdictB = (d) => checkTNT(d).length === 0;
let judged = null;
/** The tablets with both verdicts, computed once: the scene reads them every frame (re-deriving them cost ~10 ms a frame). */
const JUDGED = () => { judged ??= Object.freeze(tablets().map(({ d, sound }) => Object.freeze({ len: d.length, sound, a: verdictA(d), b: verdictB(d) }))); return judged; };

// ---- four toy systems over two atoms ------------------------------------------------------------------------------------
const LITS = ['P', '~P', 'Q', '~Q'];
export const SENTENCES = (() => {
  const base = [...LITS]; const comp = [];
  for (const op of ['∧', '∨', '⊃']) for (const x of LITS) for (const y of LITS) if (x !== y) comp.push(`<${x}${op}${y}>`);
  return Object.freeze([...base, ...comp, ...comp.map((c) => `~${c}`)]);
})();
const val = (s, v) => {
  if (s.startsWith('~')) return !val(s.slice(1), v);
  if (s === 'P' || s === 'Q') return v[s];
  const m = /^<(.+?)([∧∨⊃])(.+)>$/.exec(s); const a = val(m[1], v); const b = val(m[3], v);
  return m[2] === '∧' ? a && b : m[2] === '∨' ? a || b : !a || b;
};
const VALUATIONS = [{ P: true, Q: true }, { P: true, Q: false }, { P: false, Q: true }, { P: false, Q: false }];
export const neg = (s) => (s.startsWith('~') ? s.slice(1) : `~${s}`);
/** Theorems of a toy system: with closure, every sentence its axioms entail; without, the axioms alone. */
export function theorems({ axioms, closed }) {
  if (!closed) return new Set(axioms);
  const models = VALUATIONS.filter((v) => axioms.every((a) => val(a, v)));
  return new Set(SENTENCES.filter((s) => models.every((v) => val(s, v))));
}
export const consistent = (T) => SENTENCES.every((s) => !(T.has(s) && T.has(neg(s))));
export const complete = (T) => SENTENCES.every((s) => T.has(s) || T.has(neg(s)));
export const TOYS = Object.freeze([
  Object.freeze({ name: 'P and ~Q, all consequences', axioms: ['P', '~Q'], closed: true }),
  Object.freeze({ name: 'P alone, all consequences', axioms: ['P'], closed: true }),
  Object.freeze({ name: 'P and ~P, all consequences', axioms: ['P', '~P'], closed: true }),
  Object.freeze({ name: 'Q and ~Q, no rules', axioms: ['Q', '~Q'], closed: false }),
]);
/** The intended reading, P true and Q false: fish are the sentences true there, stones the false ones. */
export const TRUE_HERE = (s) => val(s, VALUATIONS[1]);

// ---- mending a toy theory ---------------------------------------------------------------------------------------------
/** Theory k has atoms A1..A(k) as axioms; in the language of A1..A(k+1) the first unsettled atom is A(k+1). */
export function unsettled(k) {
  // Every valuation of A1..A(k+1) is a bit mask (bit j is A(j+1)); a model makes all k axioms true. An atom is settled when
  // it is true in every model or false in every model, so AND and OR of the models decide it: unsettled = AND 0 and OR 1.
  const n = k + 1; const axioms = (1 << k) - 1; let all = (1 << n) - 1; let any = 0;
  for (let m = 0; m < 1 << n; m += 1) if ((m & axioms) === axioms) { all &= m; any |= m; }
  for (let j = 0; j < n; j += 1) if (!(all & (1 << j)) && (any & (1 << j))) return `A${j + 1}`;
  return null;
}

let holes = null;
/** The unsettled sentence of each mended theory, k = 0..20 (computed once). */
export const HOLES = () => { holes ??= upto(20).map(unsettled); return holes; };

// what a phone shows at each caption: [arrives at, look, span] (js/core/cinema/phone.js; ep07-stand.js phonedPlay)
const PHONE = Object.freeze({stone: [[0,[-0.03,1.77,-0.04],10.8], [6.2,[0,-1.19,0.09],10.8], [17.6,[-0.01,0.15,0.03],10.8]],lake: [[0,[-0.05,0.99,-0.34],10.4], [6.4,[0.02,-1.25,0.19],10.4]],seals: [[0,[0.05,1.8,-0.07],9.4], [6.4,[0.04,0.43,-0.01],9.4]]});
export const PLAY = Object.freeze(phonedPlay({
  id: 'ep08d9',
  title: 'The net cast for all of arithmetic',
  scenes: [
    sceneOf('rope', [
      { at: 0.4, say: 'Hilbert wanted arithmetic proved consistent and complete.' },
      { at: 6.0, say: 'Why he asked, what the words mean, and what happened.' },
      { at: 11.6, say: 'It begins with paradoxes, and with ink.' },
      { at: 17.0, say: 'And it ends with three seals.' },
    ]),
    {
      id: 'stone', dur: 30, title: 'From ink to stone',
      beats: [
        { at: 0.4, say: 'Paradoxes in set theory shook trust, even in plain number theory.' },
        { at: 5.4, say: 'If logic and mathematics are one, a flaw in one spreads.' },
        { at: 10.6, say: 'Proofs in words let two readers see different things in them.' },
        { at: 15.8, say: 'So proofs were cut in stone: fixed symbols, fixed rules.' },
        { at: 21.0, say: 'Two checkers, written apart, agree on all 24 tablets.' },
        { at: 25.6, say: 'A check settles the steps, not what the axioms are about.' },
      ],
      camera: [{ at: 3, ...FRONT(10.0, 1.0, 0, 0.5, 10.0) }, { at: 30, ...FRONT(9.6, 1.1, 0.3, 0.5, 10.0) }],
      shots: [{ at: 0.4, key: 'dv:d9:ink', dur: 3.0, stagger: 0.5, lift: 0.8 }, { at: 15.2, key: 'dv:d9:tablets', dur: 1.8, stagger: 0.5, lift: 0.6 }],
    },
    {
      id: 'lake', dur: 38, title: 'Fish, stones and a net',
      beats: [
        { at: 0.4, say: 'Hilbert asked two things of a system: consistency and completeness.' },
        { at: 5.6, say: 'Picture true sentences as fish, false ones as stones; proof is the net.' },
        { at: 10.8, say: 'Consistent: the net never lands a stone. Complete: it lands every fish.', concept: 'consistency' },
        { at: 16.0, say: 'Land one stone, and every stone follows: the net holds everything.' },
        { at: 21.4, say: 'Four toy systems over two atoms: all four combinations, checked.', concept: 'completeness' },
        { at: 27.0, say: 'Proving the net sound with the net itself is circular.' },
        { at: 32.2, say: 'The finitistic hope: a small trusted net certifies the big one.' },
      ],
      camera: [{ at: 3, ...FRONT(10.4, 2.2, 0, -0.3, 10.4) }, { at: 38, ...FRONT(10.0, 2.5, 0.4, -0.3, 10.4) }],
      shots: [{ at: 0.4, key: 'dv:d9:lake', dur: 3.4, stagger: 0.6, lift: 0.8 }],
    },
    {
      id: 'seals', dur: 36, title: 'Three seals',
      beats: [
        { at: 0.4, say: 'In 1931 Gödel\'s paper set three seals on Principia Mathematica.' },
        { at: 5.6, say: 'First: a true sentence it cannot prove. A hole in the net.' },
        { at: 10.8, say: 'Second: mend it with a new axiom, and a new hole opens.' },
        { at: 16.0, say: 'Third: a consistent system cannot prove its own consistency.' },
        { at: 21.2, say: 'Should it prove that from inside, it would be inconsistent.' },
        { at: 26.4, say: 'The liar, shut out by design, was built from the system itself.' },
        { at: 31.4, say: 'The book survives: sound and useful, only not complete.' },
      ],
      camera: [{ at: 3, ...FRONT(9.6, 1.2, 0, 0.6, 9.4) }, { at: 36, ...FRONT(9.0, 1.0, -0.3, 0.5, 9.4) }],
      shots: [{ at: 0.4, key: 'dv:d9:seals', dur: 3.2, stagger: 0.5, lift: 0.8 }],
    },
  ],
}, { ...(EP8.FRAMES ?? {}), ...PHONE }));

// ---- props ---------------------------------------------------------------------------------------------------------
const TAB = (k) => [-3.75 + (k % 8) * 1.07, 1.8 - Math.floor(k / 8) * 1.15, 0];
const stone = {
  props(local, key) {
    const gauges = [{ id: 'gA', kind: 'disc', material: 'brass', ch: 2, pos: [-4.9, -1.0, 0.1], radius: 0.42, thick: 0.25, g: 160 }, { id: 'gB', kind: 'disc', material: 'brass', ch: 2, pos: [4.9, -1.0, 0.1], radius: 0.42, thick: 0.25, g: 160 },
      { id: 'gAt', kind: 'text', text: 'A', pos: [-4.9, -1.0, 0.3], height: 0.42, material: 'iron', ch: 3 }, { id: 'gBt', kind: 'text', text: 'B', pos: [4.9, -1.0, 0.3], height: 0.42, material: 'iron', ch: 3 }];
    const feet = gauges.filter((p) => p.kind === 'disc').flatMap((p) => foot(`stone-foot-${p.id}`, p));
    if (key.endsWith(':ink')) return [{ id: 'ink', kind: 'cloud', material: 'ink', pos: [0, 0.9, 0], size: [7.5, 2.6, 0.6], g: 2600 }, ...gauges, ...feet];
    const out = [...gauges, ...feet];
    // each column of tablets stands on one thin iron post behind it
    upto(7).forEach((c) => { const p = TAB(c); out.push(rod(`stone-post-c${c}`, [p[0], p[1] - 0.15, -0.116], { ch: 1 })); });
    JUDGED().forEach(({ a, b }, k) => {
      const p = TAB(k);
      out.push({ id: `tab${k}`, kind: 'slab', material: 'stone', ch: 1, pos: p, size: [0.9, 0.9, 0.18], g: 110 });
      out.push({ id: `la${k}`, kind: 'spheres', material: a ? 'gold' : 'stone', ch: 2, points: [[p[0] - 0.22, p[1] - 0.25, 0.25]], radius: 0.11, on: 21.2 + k * 0.08, g: 14 });
      out.push({ id: `lb${k}`, kind: 'spheres', material: b ? 'gold' : 'stone', ch: 2, points: [[p[0] + 0.22, p[1] - 0.25, 0.25]], radius: 0.11, on: 21.4 + k * 0.08, g: 14 });
    });
    return out;
  },
  labels(local, L, scene) {
    const end = scene.dur - 0.8;
    JUDGED().forEach(({ len, sound }, k) => { const p = TAB(k); L(`n${k}`, `${len}`, [p[0], p[1] + 0.18, 0.2], { size: 'xs', tone: sound ? 'light' : 'ember', alpha: fade(local, 17.4 + k * 0.05, 17.8 + k * 0.05, end, scene.dur) }); });
    const ts = JUDGED(); const agree = ts.filter(({ a, b }) => a === b).length; const caught = ts.filter(({ a, b, sound }) => !sound && !a && !b).length;
    L('agree', `A and B agree on ${agree} of ${ts.length}; planted slips caught: ${caught} of 6`, [0, -1.42, 0.3], { size: 'sm', tone: 'gold', alpha: fade(local, 22.6, 23.2, end, scene.dur) });
    L('ab', 'two checkers, written separately', [0, -0.86, 0.3], { size: 'xs', tone: 'dim', alpha: fade(local, 21.0, 21.6, end, scene.dur) });
    L('ink', 'ink: a proof in words, read two ways', [0, 2.6, 0], { size: 'xs', tone: 'dim', alpha: fade(local, 10.8, 11.4, 14.8, 15.2) });
  },
};

const WATER_Y = -1.3;
/** A fish's leap: a mercury bead arcing out of the water and back, a pure function of time. */
const leap = (k, local) => { const ph = ((local * 0.45 + k * 0.37) % 1); return [-4.2 + k * 0.62 + ph * 0.5, WATER_Y + 0.05 + 1.0 * Math.sin(Math.PI * ph), 0.2 * Math.sin(k)]; };
const netPath = (local) => { const lift = 0.35 + 0.6 * Math.max(0, Math.sin((local - 6) * 0.35)); const xs = upto(8).map((j) => -3.6 + j * 0.9); return [...[-0.4, 0, 0.4].map((z) => xs.map((x) => [x, WATER_Y + lift - 0.25 * Math.cos(x * 0.45) - 0.1 * z * z, z])), ...xs.map((x) => [-0.4, 0, 0.4].map((z) => [x, WATER_Y + lift - 0.25 * Math.cos(x * 0.45) - 0.1 * z * z, z]))]; };
const FISH = SENTENCES.filter(TRUE_HERE).slice(0, 14); const STONES = SENTENCES.filter((s) => !TRUE_HERE(s)).slice(0, 12);
const lake = {
  props(local) {
    return [
      { id: 'water', kind: 'water', material: 'water', ch: 1, pos: [0, WATER_Y, 0], radius: 7, ripples: 3, g: 1000 },
      { id: 'stones', kind: 'spheres', material: 'stone', ch: 1, points: STONES.map((_, k) => [-4.4 + k * 0.8, WATER_Y + 0.04, 1.6 + 0.3 * Math.sin(k * 2.1)]), radius: 0.16, g: 300 },
      rod('lake-stones-bed', [-4.4, WATER_Y + 0.04 - 0.156, 1.6], { ch: 1 }),
      floated({ id: 'fish', kind: 'spheres', material: 'mercury', ch: 2, points: FISH.map((_, k) => leap(k, local)), radius: 0.09, g: 280 }, 'fish in mid-leap: beads arcing out of the water and back'),
      { id: 'net', kind: 'tubes', material: 'thread', ch: 2, paths: netPath(local), thick: 0.02, g: 700 },
      // the net is drawn up on four thin stakes at its corners (the same height formula as netPath)
      ...[[-3.6, -0.4], [3.6, -0.4], [-3.6, 0.4], [3.6, 0.4]].map(([x, z], j) => { const lift = 0.35 + 0.6 * Math.max(0, Math.sin((local - 6) * 0.35)); return rod(`lake-stake-c${j}`, [x, WATER_Y + lift - 0.25 * Math.cos(x * 0.45) - 0.1 * z * z, z], { ch: 2 }, { thick: 0.018 }); }),
    ];
  },
  labels(local, L, scene) {
    const end = scene.dur - 0.8;
    TOYS.forEach((t, j) => {
      const T = theorems(t); const c = consistent(T); const k = complete(T);
      L(`toy${j}`, `${t.name}: ${c ? 'consistent' : 'inconsistent'}, ${k ? 'complete' : 'incomplete'}`, [0, 2.6 - j * 0.5, 0], { size: 'xs', tone: c ? (k ? 'gold' : 'light') : 'ember', alpha: fade(local, 21.8 + j * 0.6, 22.4 + j * 0.6, end, scene.dur) });
    });
    L('fish', `fish: true sentences (${SENTENCES.filter(TRUE_HERE).length} of ${SENTENCES.length})`, [-3.2, -0.2, 0.3], { size: 'xs', tone: 'light', alpha: fade(local, 6.0, 6.6, 21.0, 21.4) });
    L('st', 'stones: false ones', [-3.2, WATER_Y + 0.5, 1.6], { size: 'xs', tone: 'dim', alpha: fade(local, 6.4, 7.0, 21.0, 21.4) });
    const T3 = theorems(TOYS[2]); L('flood', `one stone, ~P with P: the net lands all ${T3.size} sentences`, [0, 1.2, 0], { size: 'xs', tone: 'ember', alpha: fade(local, 16.4, 17.0, 21.0, 21.4) });
    L('boot', 'a net lifting itself: circular', [0, 0.55, 0], { size: 'xs', tone: 'ember', alpha: fade(local, 27.4, 28.0, 31.8, 32.2) });
  },
};

const SEAL_T = Object.freeze([6.0, 11.2, 16.4]);
const SEALS = Object.freeze(['a hole', 'every mending, a new hole', 'no proof of its own consistency']);
const seals = {
  props(local) {
    const out = [
      { id: 'seals-lectern-stone', kind: 'slab', material: 'stone', ch: 1, pos: [-1.4, -0.85, -0.2], size: [2.6, 1.2, 1.0], g: 300 },
      ...foot('seals-lectern-foot', { kind: 'slab', ch: 1, pos: [-1.4, -0.85, -0.2], size: [2.6, 1.2, 1.0] }),
      { id: 'book', kind: 'slab', material: 'gold', ch: 1, pos: [-1.4, 0.0, 0.0], size: [2.4, 0.5, 1.6], g: 300 },
    ];
    SEAL_T.forEach((t, j) => { const u = Math.min(1, Math.max(0, (local - t) / 0.6)); const seal = { id: `seal${j}`, kind: 'disc', material: 'wax', ch: 2, pos: [-2.1 + j * 0.7, 0.33 + 2.2 * (1 - u * u), 0.5], rot: [-Math.PI / 2, 0, 0], radius: 0.24, thick: 0.08, on: t - 0.2, g: 60 }; out.push(u < 1 ? floated(seal, 'a seal falling onto the book') : seal); });
    out.push({ id: 'seals-ladder-railL', kind: 'bar', material: 'iron', ch: 1, a: [2.0, -1.45, -0.4], b: [2.4, 2.8, -0.4], thick: 0.05, g: 200 });
    out.push({ id: 'seals-ladder-railR', kind: 'bar', material: 'iron', ch: 1, a: [3.2, -1.45, -0.4], b: [3.6, 2.8, -0.4], thick: 0.05, g: 200 });
    out.push(rod('seals-ladder-footL', [2.0, -1.47, -0.4], { ch: 1 }), rod('seals-ladder-footR', [3.2, -1.47, -0.4], { ch: 1 }));
    out.push({ id: 'seals-ladder-rungs', kind: 'tubes', material: 'iron', ch: 1, paths: upto(19).map((k) => { const u = (k + 0.5) / 20; return [[2.0 + 0.4 * u, -1.45 + 4.25 * u, -0.4], [3.2 + 0.4 * u, -1.45 + 4.25 * u, -0.4]]; }), thick: 0.025, g: 400 });
    return out;
  },
  labels(local, L, scene) {
    const end = scene.dur - 0.8;
    SEAL_T.forEach((t, j) => L(`s${j}`, `${j + 1}: ${SEALS[j]}`, [-1.4, 1.7 - j * 0.45, 0.5], { size: 'xs', tone: 'ember', alpha: fade(local, t + 0.6, t + 1.1, end, scene.dur) }));
    const allOpen = HOLES().every((h, k) => h === `A${k + 1}`);
    L('ladder', allOpen ? 'a toy, mended 20 times: each rung leaves the next atom unsettled' : 'mending closed a hole', [2.8, 3.1, -0.4], { size: 'xs', tone: 'light', alpha: fade(local, 11.4, 12.0, end, scene.dur) });
    L('toyNote', 'Gödel\'s hole is not the next atom: it is built from the system\'s own description', [0.6, -1.75, 0.6], { size: 'xs', tone: 'dim', alpha: fade(local, 26.8, 27.4, end, scene.dur) });
    L('pm', 'Principia Mathematica', [-1.4, -0.85, 0.5], { size: 'xs', tone: 'gold', alpha: fade(local, 1.0, 1.6, end, scene.dur) });
  },
};

export const CREDIT = Object.freeze({
  text: 'Hilbert\'s program, Consistency and Gödel\'s incompleteness theorems, Wikipedia, CC BY-SA 4.0',
  href: 'https://en.wikipedia.org/wiki/Hilbert%27s_program',
  note: 'A deep dive of episode 8, on the book\'s introduction. Captions are original. The two checkers are separate code (ep08-rigor.js checkTNT, js/core/geb/tnt-derive.js); the four toy systems and the mended toy theory are ours, decided exhaustively; Gödel\'s three results are stated, not computed.',
});
export const CAST = Object.freeze([
  C('a mechanical check of proofs', 'rubber stamp', 'brass', 'stone', 'a proof in fixed symbols can be checked by rule, the same way by anyone', 'two brass gauges, made apart, stamping the same verdict on every tablet', 'tnt.checkers',
    'gauges measure stone; a checker only says the steps follow, not that the axioms are true'),
  C('consistency and completeness', 'net', 'thread', 'lake', 'consistent: no x with ~x among the theorems; complete: x or ~x for every sentence', 'a net that lands no stone, and lands every fish', 'tnt.toys',
    'truths are not objects in a lake, and the hole Gödel finds is not coarse mesh'),
  C('Gödel\'s three results', 'rubber stamp', 'wax', 'seals', 'a hole, no complete mending, no inside proof of consistency', 'three seals pressed into the book\'s wax', 'tnt.extend',
    'seals close a book; these results left it open, sound and in use'),
  C('mending by new axioms', 'ladder', 'iron', 'seals', 'each extension adds an axiom, and leaves another sentence unsettled', 'a ladder whose every rung, once added, shows the next one missing', 'tnt.extend',
    'in this toy the next hole is simply the next atom; Gödel builds his from the system itself'),
]);
export const PROOFS = Object.freeze({
  'tnt.checkers': P('two checkers written separately give the same verdict on all 24 tablets: the 18 sound ones pass both, and each of the 6 planted slips is refused by both', () => every(tablets(), ({ d, sound }) => (verdictA(d) === sound && verdictB(d) === sound) || 'the checkers disagree')),
  'tnt.toys': P('over all 76 sentences of two atoms, the four toy systems are consistent and complete, consistent and incomplete, inconsistent and complete, inconsistent and incomplete', () => {
    const want = [[true, true], [true, false], [false, true], [false, false]];
    const r = every(TOYS, (t) => { const T = theorems(t); const w = want[TOYS.indexOf(t)]; return (consistent(T) === w[0] && complete(T) === w[1]) || `${t.name}`; });
    return r.ok ? { ok: true, cases: TOYS.length * SENTENCES.length } : r;
  }, { cases: 4 * 76, domain: 'four systems × all 76 sentences of the two-atom language' }),
  'tnt.extend': P('a toy theory mended 20 times (axioms A1..Ak) leaves A(k+1) unsettled each time, decided by every valuation', () => every(upto(20), (k) => HOLES()[k] === `A${k + 1}` || `theory ${k}`)),
});
export const INDEX = indexOf(PLAY);
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ glyph, n, play: PLAY, credit: CREDIT, own: { stone, lake, seals } });

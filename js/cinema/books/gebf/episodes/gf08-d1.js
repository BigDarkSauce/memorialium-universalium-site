/**
 * Deep dive gf08d1 of the GEB foundations (book gebf), "What first-order logic can and cannot say" (plan section 4, gf08
 * dive; coverage/s3.json scene `net`): "infinitely many primes" spelled with 0, S, +, · and its prime clause read on 0..30;
 * a bracket moved one place empties "a is not a square"; the knots "at least n" (n(n − 1)/2 disequalities each) catch every
 * finite school, all together only endless ones, and no net catches only the finite (proved later, by compactness); then
 * second-order logic, what it can say and what it costs, and Lindström's theorem stated.
 */
import { makeDive, indexOf, part } from '../../../dive-kit.js';
import { set, lab, win, ease, clamp01, floor, proof, inksFor, txt, plate, GROUND, stick, bench, net, fish, numberLedge } from './gf08-kit.js';
import { phoned, cuts, fr } from './gf08-play.js';
import * as V from './gf08-values.js';

export { PROOFS } from './gf08-rigor.js';

const at = (t, pos, look, span = 10) => ({ at: t, pos, look, span });
const keyed = (play) => ({ ...play, scenes: play.scenes.map((s) => ({ ...s, camera: s.camera.map((c) => (c.at >= s.dur - 0.01 ? { ...c, at: s.dur - 1.6 } : c)), shots: s.shots.map((sh, k) => ({ ...sh, key: `${s.id}#${k}` })) })) });
const first = { dur: 3.0, stagger: 0.6, lift: 0.8 };
const step = (t) => ({ at: t, dur: 1.0, stagger: 0.2 });
const wide = (d) => [at(0, [0.0, 0.7, 10.4], [0.0, -0.1, 0], 10.8), at(d, [0.3, 0.8, 10.0], [0.1, -0.1, 0], 10.8)];
const range = (n) => Array.from({ length: n }, (_, i) => i);
const L = (xs) => xs.join(', ');

const PH = Object.freeze({
  stick: fr([-4.15, -0.85, 0], 3.4), rack: fr([-0.4, -0.95, 0], 4.6), slate: fr([3.75, -0.3, 0], 4.2),
  net: fr([-2.6, -0.8, 0], 4.8), netSlate: fr([3.6, -0.3, 0], 4.2), beyondL: fr([-2.7, -0.3, 0], 4.4), beyondR: fr([2.7, -0.3, 0], 4.4),
});

export const PLAY = Object.freeze(keyed({
  id: 'gf08d1',
  title: 'What first-order logic can and cannot say',
  scenes: [
    {
      id: 'spell', dur: 24, title: 'Primes spelled in four symbols',
      beats: [
        { at: 0.4, say: `"b exceeds a" in 0, S, +: ${V.GREATER}.` },
        { at: 4.4, say: '"b is prime": not 0, not 1, and no product SSd · SSe.' },
        { at: 8.6, say: `On 0 to 30 the clause lights exactly ${V.PRIMES30.length} stones: the primes.` },
        { at: 12.8, say: `"Infinitely many primes": for every a, some prime b exceeds a. ${V.PRIMES_MANY_SYMBOLS} symbols.` },
        { at: 17.0, say: '"Power of 2": every divisor above 1 is even. Powers of 10: harder (gf18).' },
      ],
      camera: phoned(wide(24), cuts([[0, PH.slate], [9.3, PH.rack], [13.5, PH.stick], [17.7, PH.slate]])),
      shots: [{ at: 0.4, ...first }, step(4.4), step(8.6), step(12.8)],
    },
    {
      id: 'bracket', dur: 18, title: 'One bracket moved',
      beats: [
        { at: 0.4, say: `"a is not a square": ${V.NONSQUARE}.` },
        { at: 4.4, say: `Lit on 0 to 20: all but the squares ${L(V.SQUARES20)}.` },
        { at: 8.6, say: `Move the bracket: ${V.MISPLACED}. Now all ${V.MISPLACED20.length} stones light.` },
        { at: 12.8, say: 'It only says some b misses: true of every a, and empty.' },
      ],
      camera: phoned(wide(18), cuts([[0, PH.slate], [5.1, PH.rack], [13.5, PH.slate]])),
      shots: [{ at: 0.4, ...first }, step(8.6)],
    },
    {
      id: 'net', dur: 28, title: 'A net with a fixed mesh',
      model: 'our schools of one to five fish',
      beats: [
        { at: 0.4, say: '"At least n things" is one sentence: n quantifiers, n(n − 1)/2 disequalities.' },
        { at: 4.4, say: `Knots λ₂, λ₃, λ₄, λ₁₀ need ${L(V.LAMBDA.map((x) => x.ne))} disequalities.` },
        { at: 8.6, say: `A school of 3 fish passes λ₂ and λ₃, and slips through λ₄.` },
        { at: 12.8, say: 'Any finite bundle of knots catches some finite school.' },
        { at: 17.0, say: 'All the knots together catch only endless shoals: "infinite" is said.' },
        { at: 21.0, say: 'No net catches only the finite: compactness proves it (gf10).' },
      ],
      camera: phoned(wide(28), cuts([[0, PH.netSlate], [9.3, PH.net], [21.7, PH.netSlate]])),
      shots: [{ at: 0.4, ...first }, step(4.4), step(8.6), step(17.0)],
    },
    {
      id: 'beyond', dur: 24, title: 'What a stronger logic costs',
      beats: [
        { at: 0.4, say: 'Second-order logic quantifies over sets and properties, not only things.' },
        { at: 4.4, say: 'It says "finite" in one sentence, and full induction pins ℕ down.' },
        { at: 8.6, say: 'The price: no complete proof system, and no compactness.' },
        { at: 12.8, say: 'Lindström, 1969: first-order logic is strongest with compactness and Löwenheim–Skolem.' },
        { at: 17.0, say: 'TNT stays first-order: whatever follows from its axioms has a listable proof.' },
      ],
      camera: phoned(wide(24), cuts([[0, PH.beyondL], [9.3, PH.beyondR]])),
      shots: [{ at: 0.4, ...first }, step(4.4), step(8.6), step(12.8)],
    },
  ],
}));

export const INDEX = indexOf(PLAY);

export const CREDIT = Object.freeze({
  text: 'Standard mathematics in our own words: translating arithmetic claims into first-order sentences, "at least n" sentences, finiteness and compactness, second-order logic and Lindström\'s theorem; read before the design: the Stanford Encyclopedia of Philosophy, "Second-order and Higher-order Logic", and P. Selinger\'s open lecture notes "Consequences of completeness for first-order logic"; on Wikipedia, "Lindström\'s theorem", and on how a fishing net is built, "Fishing net" (CC BY-SA 4.0)',
  href: 'https://plato.stanford.edu/entries/logic-higher-order/',
  note: 'No text or figure of Gödel, Escher, Bach is reproduced. Every verdict, list and count on screen is computed by js/core/gebf/fol.js and gf08-cinema.js; the schools of fish are our examples, labelled on screen. Why no net catches only the finite is proved later in the palace, by compactness.',
});

// ================================================ the number rack ========================================================
/** Three wooden ledges stepping back like seats: 0..10 in front, then 11..21, then 22..30; lit stones gold. */
const ROWS = [[0, 11, GROUND + 0.45, 0.45], [11, 11, GROUND + 1.0, -0.1], [22, 9, GROUND + 1.55, -0.65]];
const RX = -2.1; const DX = 0.34;
function rack(id, upto, lit, o = {}) {
  return ROWS.filter(([a]) => a <= upto).flatMap(([a, n, y, z], k) => {
    const m = Math.min(n, upto - a + 1);
    return numberLedge(`${id}${k}`, RX, y, m, lit.filter((v) => v >= a && v < a + m).map((v) => v - a), { dx: DX, z, ...o }).map((p) => (p.kind === 'text' && /-n\d+$/.test(p.id) ? { ...p, text: String(a + Number(p.text)) } : p));
  });
}

// ================================================ spell ==================================================================
const SPELL = [`b > a:  ${V.GREATER}`, 'prime:  ¬b = 0 ∧ ¬b = S0', '   ∧ ¬∃d ∃e b = (SSd · SSe)', 'lit for b ≤ 30:', `   ${V.PRIMES30.join(' ')}`, '(d, e searched over 0..30)', `${V.PRIMES_MANY_SYMBOLS} symbols in all`, 'power of 2: every divisor > 1 is even', 'powers of 10: usually by coding'];
const STICK = ['∀a ∃b (∃c b = (a + Sc)', '  ∧ ¬b = 0 ∧ ¬b = S0', '  ∧ ¬∃d ∃e b = (SSd · SSe))'];
const BENCH_Y = GROUND + 0.75;
const spell = set('sp', (l) => [
  floor('sp-floor'),
  ...bench('spb', -5.55, -2.95, BENCH_Y, { z: -0.9, d: 0.7 }),
  ...stick('sps', -4.25, BENCH_Y, -0.9, STICK, { h: 0.12, from: 3, inks: STICK.map(() => (l >= 12.8 ? 'gold' : 'chalk')) }),
  ...rack('spr', 30, l >= 8.6 ? V.PRIMES30 : [], {}),
  ...proof('sp-pf', [3.75, -0.3, -0.2], SPELL, { h: 0.15, froms: [0, 1, 1, 2, 2, 2, 3, 3, 3], inks: inksFor(l, [0.4, 4.4, 8.6, 12.8, 17.0], [0, 1, 1, 2, 2, 2, 3, 4, 4]) }),
]);

// ================================================ bracket ================================================================
const BRK = [`not a square: ${V.NONSQUARE}`, `  squares: ${V.SQUARES20.join(' ')}`, `misplaced: ${V.MISPLACED}`, `  true at all ${V.MISPLACED20.length} of 0..20`, 'some b misses: says nothing'];
const bracket = set('bk', (l) => [
  floor('bk-floor'),
  ...rack('bkr', 20, l < 8.6 ? V.NONSQUARES20 : V.MISPLACED20, {}),
  ...plate('bk-fm', -4.4, [l < 8.6 ? V.NONSQUARE : V.MISPLACED], { z: 0.6, h: 0.17, ink: l < 8.6 ? 'gold' : 'rust' }),
  ...proof('bk-pf', [3.75, -0.3, -0.2], BRK, { h: 0.15, froms: [0, 0, 1, 1, 1], inks: inksFor(l, [0.4, 4.4, 8.6, 12.8], [0, 1, 2, 2, 3]) }),
], (l, end) => [
  lab('lit', 'a lit stone: the formula holds for that a', [RX + 1.7, GROUND + 2.25, 0.3], { tone: 'gold', size: 'xs', alpha: win(l, 4.8, 5.4, 12.4, 12.8) }),
]);

// ================================================ net ====================================================================
const NX0 = -4.6; const NX1 = -0.7; const NTOP = GROUND + 2.05; const NBOT = GROUND + 0.45;
const KNOTS = [...V.LAMBDA.map((x) => `λ${['₂', '₃', '₄', '₁₀'][V.LAMBDA.indexOf(x)]}: ${x.ne} disequalit${x.ne === 1 ? 'y' : 'ies'}`), '3 fish: pass λ₂, λ₃; not λ₄', 'finite bundle: finite school', 'all knots: endless only', 'finite only: no net (compactness)'];
/** A school of m fish swimming in front of the net at x. */
const school = (id, x, m, l, o = {}) => range(m).map((k) => fish(`${id}${k}`, [x + 0.62 * k + 0.05 * Math.sin(l * 1.4 + k), NBOT + 0.55 + 0.12 * (k % 2) + 0.03 * Math.cos(l + k), 0.35], 1.7, { right: true, ...o }));
const SHOAL = (j) => { const h = (s) => { const v = Math.sin(j * 12.9898 + s * 78.233) * 43758.5453; return v - Math.floor(v); }; return [NX0 + h(1) * (NX1 - NX0), NBOT + 0.15 + h(2) * (NTOP - NBOT - 0.3), 0.3 + h(3) * 0.4]; };
const netSet = set('nt', (l) => {
  const N = net('ntn', NX0, NX1, NTOP, NBOT, 0, { cols: 10, rows: 5 });
  return [
    floor('nt-floor'),
    ...N.pieces,
    ...(l >= 8.6 && l < 17.0 ? school('nts', -3.4, 3, l, { from: 2, to: 3 }) : []),
    ...(l >= 8.6 && l < 17.0 ? [txt('nt-n', '3 fish', [-2.85, NBOT + 0.05, 0.4], { h: 0.16, ink: 'gold', from: 2, to: 3 })] : []),
    l >= 17.0 ? { id: 'nt-shoal', kind: 'cloud', material: 'mercury', body: false, g: 900, from: 3, points: (j) => { const p = SHOAL(j); return [p[0] + 0.25 * Math.sin(l * 0.7 + j), p[1], p[2]]; } } : null,
    ...(l >= 21.0 ? plate('nt-why', -2.65, ['why: proved later, by compactness'], { z: 1.0, h: 0.14, ink: 'gold', from: 3 }) : []),
    ...proof('nt-pf', [3.6, -0.3, -0.2], KNOTS, { h: 0.15, froms: [0, 1, 1, 1, 2, 2, 3, 3], inks: inksFor(l, [0.4, 4.4, 8.6, 12.8, 17.0, 21.0], [1, 1, 1, 1, 2, 3, 4, 5]) }),
  ];
}, (l, end) => [
  lab('knot', 'each knot: one sentence', [(NX0 + NX1) / 2, NTOP + 0.45, 0.3], { tone: 'light', size: 'xs', alpha: win(l, 9.8, 10.4, 12.2, 12.6) }),
  lab('shoal', 'an endless shoal: every knot holds it', [(NX0 + NX1) / 2, NTOP + 0.45, 0.3], { tone: 'ember', size: 'xs', alpha: win(l, 17.6, 18.2, 20.6, 21.0) }),
]);

// ================================================ beyond =================================================================
const SECOND = ['second-order: ∀ over sets', 'infinite: some proper part', '  is as large as the whole', 'full induction: only ℕ', 'price: no complete proofs,', '  no compactness'];
const FIRST = ['first-order keeps:', '  completeness', '  compactness', '  Löwenheim–Skolem', 'Lindström, 1969: the', '  strongest with both', 'TNT: each consequence has a proof'];
const beyond = set('by', (l) => [
  floor('by-floor'),
  ...proof('by-p2', [-2.7, -0.3, -0.2], SECOND, { h: 0.16, froms: [0, 1, 1, 1, 2, 2], inks: inksFor(l, [0.4, 4.4, 8.6], [0, 1, 1, 1, 2, 2]) }),
  ...proof('by-p1', [2.7, -0.3, -0.2], FIRST, { h: 0.16, froms: [2, 2, 2, 2, 3, 3, 3], inks: inksFor(l, [8.6, 12.8, 17.0], [0, 0, 0, 0, 1, 1, 2]) }),
], (l, end) => [
  lab('trade', 'more to say, less to prove', [2.7, GROUND + 0.3, 0.6], { tone: 'gold', size: 'xs', alpha: win(l, 9.0, 9.6, 16.6, 17.0) }),
]);

export const SETS = Object.freeze({ spell, bracket, net: netSet, beyond });
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });

export const CAST = Object.freeze([
  part('a sentence spelled out', 'composing stick', 'brass', 'spell',
    'the brass stick holds "infinitely many primes" set in 0, S, +, · and = alone, line by line', 'a brass composing stick on a stone bench holding three lines of type',
    'gf08d1.stick', 'A stick holds one line of finished type, while a translation is ours to choose: another wording would say the same.'),
  part('an element of the domain', 'wall', 'stone', 'bracket',
    'each stone on the stepped ledges is a number a; it lights gold where the formula holds for that a', 'stones for 0 to 20 on wooden ledges, lit gold or left dark',
    'gf08d1.wall', 'Stones stop at 20 or 30, while the claims are about every number; the ledges show a finite piece of ℕ only.'),
  part('a set of sentences', 'net', 'thread', 'net',
    'each knot is a sentence "at least n"; a school the net holds is a model of every knot', 'a hanging net with corks on its head rope and stones on its foot rope',
    'gf08d1.net', 'Fish and nets are not sentences; no mesh is fine enough because of compactness, not because of the size of the holes.'),
  part('a model', 'school of fish', 'glass', 'net',
    'a school of m fish is a structure with m elements; it passes the knots "at least n" for n up to m', 'silvered glass fish swimming in front of the net, three of them, then an endless shoal of quicksilver',
    'gf08d1.fish', 'A school is counted by eye, while a model is any set at all; the endless shoal cannot be drawn whole.'),
]);

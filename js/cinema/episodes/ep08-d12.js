/**
 * Episode 8, deep dive 12: "The chapter's exercises, worked" (plan s3.dv4, extended after the Phase 4 audit, gap 9). It
 * branches from the stamps and works on screen what ep08d7 left as exercises, every line checked by
 * js/core/geb/tnt-derive.js: generalization thrown back over posts and refused inside a fantasy, with Euclid's step from
 * an arbitrary N to every N; interchange and existence pressed like a brass stamp anywhere inside a line, ending in
 * ~∀b:∃a:Sa=b; the successor rules on two odometer wheels, Peano's fourth postulate derived with a contrapositive, and add S
 * done as arithmetic on our own codes; and three translations set in type, with the letters each one needs.
 */
import { tnt } from '../../core/geb/index.js';
import { checkDerivation, AXIOMS, NOT_ALL_SUCC, PEANO4 } from '../../core/geb/tnt-derive.js';
import { holds, wellFormed } from '../../core/geb/tnt-cinema.js';
import { codeOf, codonsOf, addSArith, austerize } from '../../core/geb/tnt-codes.js';
import { sceneOf, castOf } from './ep08-play.js';
import { PROOFS as ALL, ONE_PLUS_ONE } from './ep08-rigor.js';
import { makeDive, fade, C, P, every, upto, indexOf } from './ep08-dive.js';
import * as EP8 from './ep08-play.js';
import { phonedPlay } from './ep07-stand.js';
import { rod, legs, foot } from './ep08-stand-c.js';
import { fmt } from '../../core/cmrb/round.js';

const FRONT = (z, y, x, look, span, lx = 0) => ({ pos: [x, y, z], look: [lx, look, 0], span });
const faultLines = (faults) => new Set(faults.map((f) => Number(/line (\d+)/.exec(f)?.[1])).filter(Boolean));
const verdicts = (lines, opts) => { const bad = faultLines(checkDerivation(lines, opts)); const faults = checkDerivation(lines, opts); return lines.map((l, j) => (l.f ? { f: l.f, by: l.by, ok: !bad.has(j + 1), why: faults.find((x) => x.startsWith(`line ${j + 1}:`))?.replace(/^line \d+: /, '') } : null)); };

// ---- generalization ------------------------------------------------------------------------------------------------
export const OPEN_GEN = Object.freeze([
  { f: AXIOMS[0], by: 'axiom' }, { f: '~S(c+SS0)=0', by: 'specification', from: [1], v: 'a', term: '(c+SS0)' }, { f: '∀c:~S(c+SS0)=0', by: 'generalization', from: [2] },
].map(Object.freeze));
export const FENCED_GEN = Object.freeze([{ by: 'push' }, { f: 'a=0', by: 'premise' }, { f: '∀a:a=0', by: 'generalization', from: [2] }, { by: 'pop' }].map(Object.freeze));
export const REFL = Object.freeze([
  { f: AXIOMS[1], by: 'axiom' }, { f: '(a+0)=a', by: 'specification', from: [1], v: 'a', term: 'a' }, { f: 'a=(a+0)', by: 'symmetry', from: [2] },
  { f: 'a=a', by: 'transitivity', from: [3, 2] }, { f: '∀a:a=a', by: 'generalization', from: [4] },
].map(Object.freeze));
const fact = (n) => { let p = 1n; for (let k = 2n; k <= BigInt(n); k += 1n) p *= k; return p; };
/** Euclid's step for one N: no k from 2 to N divides N!+1, so its least prime factor lies above N. */
export function euclid(n) {
  const m = fact(n) + 1n;
  for (let k = 2n; k <= BigInt(n); k += 1n) if (m % k === 0n) return { n, m, ok: false };
  let p = 2n; while (p * p <= m && m % p !== 0n) p += 1n; if (p * p > m) p = m;
  return { n, m, p, ok: p > BigInt(n) };
}
const EUCLID = Object.freeze(upto(7, 1).map(euclid));
const POST_OK = Object.freeze(upto(5).map((c) => holds(`~S(${tnt.numeral(c)}+SS0)=0`)));
const V_OPEN = verdicts(OPEN_GEN); const V_FENCE = verdicts(FENCED_GEN); const V_REFL = verdicts(REFL);

// ---- interchange and existence ---------------------------------------------------------------------------------------
export const EVEN_SOME = Object.freeze([
  ...ONE_PLUS_ONE, { f: '∃b:(b+b)=SS0', by: 'existence', from: [7], term: 'S0' }, { f: '∃a:∃b:(b+b)=a', by: 'existence', from: [8], term: 'SS0' },
].map(Object.freeze));
export const NOT_FRESH = Object.freeze([...EVEN_SOME.slice(0, 8), { f: '∃b:∃b:(b+b)=b', by: 'existence', from: [8], term: 'SS0' }].map(Object.freeze));
export const NAIVE = Object.freeze({ from: '∃a:∃b:(b+b)=a', to: '∃b:(b+b)=SSS0' });
const V_EVEN = verdicts(EVEN_SOME);
const SAME_READ = holds(AXIOMS[0], {}, { base: 40 }) === holds(NOT_ALL_SUCC[1].f, {}, { base: 40 });
const SIX_TRUE = holds(NOT_ALL_SUCC[5].f, {}, { base: 40 }); const NAIVE_TRUE = holds(NAIVE.to, {}, { base: 40 }); const V_FRESH = verdicts(NOT_FRESH); const V_SIX = verdicts(NOT_ALL_SUCC);
/** Twenty open formulas φ(a): ∀a:~φ and ~∃a:φ are exchanged by the checker both ways and agree in truth. */
export const PHIS = Object.freeze(['Sa=0', 'a=S0', '(a+a)=S0', '(a·a)=SS0', '(a+S0)=0', 'a=(a+S0)', '(a·SS0)=SSS0', 'Sa=a', '(a+SS0)=S0', '(a·a)=SSS0',
  'a=a', '(a+0)=a', '(a·0)=0', '(S0·a)=a', '(a+a)=a', 'a=SS0', '(a·a)=a', 'SSa=SS0', '(a+SSS0)=SS0', '(SS0·a)=SSSSS0']);
export const interchangeAgrees = (phi) => {
  const A = `∀a:~${phi}`; const B = `~∃a:${phi}`;
  const there = checkDerivation([{ f: A, by: 'theorem' }, { f: B, by: 'interchange', from: [1] }], { known: [A] });
  const back = checkDerivation([{ f: B, by: 'theorem' }, { f: A, by: 'interchange', from: [1] }], { known: [B] });
  return !there.length && !back.length && holds(A, {}, { base: 40 }) === holds(B, {}, { base: 40 });
};

const AGREE = PHIS.filter(interchangeAgrees).length;

// ---- successor rules ------------------------------------------------------------------------------------------------
/** Closed terms for the instance search: numerals 0..3 and every sum and product of 0, S0, SS0. */
const SMALL = ['0', 'S0', 'SS0'];
export const TERMS = Object.freeze([...upto(3).map(tnt.numeral), ...SMALL.flatMap((x) => SMALL.flatMap((y) => [`(${x}+${y})`, `(${x}·${y})`]))]);
/** Every instance of the five axioms with those terms: the axioms alone only specialize. */
export function axiomInstances() {
  const out = [];
  for (const ax of AXIOMS) {
    const x = tnt.parse(ax);
    if (x.a.f === 'all') for (const s of TERMS) for (const t of TERMS) out.push(tnt.show(tnt.substitute(tnt.substitute(x.a.a, x.v, s), x.a.v, t)));
    else for (const s of TERMS) out.push(tnt.show(tnt.substitute(x.a, x.v, s)));
  }
  return out;
}
const INSTANCES = axiomInstances();
const HITS = INSTANCES.filter((s) => s === '(S0+S0)=SS0').length;
const V_P4 = verdicts(PEANO4);
/** Two odometer wheels show a and a′; every few seconds both click once (S). They differ before and after. */
export const PAIRS = Object.freeze([[2, 5], [3, 7], [0, 4], [6, 1], [4, 9], [8, 3]]);
const PAIR_T = (k) => 2.2 + k * 2.0;
export const ADD_S = Object.freeze({ from: '(S0+S0)=SS0', to: 'S(S0+S0)=SSS0' });
const ADD_S_OK = addSArith(codeOf(ADD_S.from)) === codeOf(ADD_S.to);
const groups = (text) => { const cs = codonsOf(text); const k = cs.indexOf('103'); return `${cs.slice(0, k).join(' ')}  |  103  |  ${cs.slice(k + 1).join(' ')}`; };

// ---- translations -----------------------------------------------------------------------------------------------------
export const TRANSLATIONS = Object.freeze([
  { s: '∀a:a=SSSS0', says: 'all numbers equal 4' },
  { s: '~∃a:a=(a·a)', says: 'no number equals its own square' },
  { s: '<S0=0⊃∀a:∃a′:a=S(SS0·a′)>', says: 'if 1 equals 0, every number is odd' },
  { s: '∀a:∀a′:<~a=a′⊃~Sa=Sa′>', says: 'different numbers, different successors' },
].map(Object.freeze));
export const lettersOf = (s) => { const w = wellFormed(s); return [...new Set([...w.free, ...w.bound])]; };
const TRUTH = Object.freeze(TRANSLATIONS.map((t) => holds(t.s, {}, { base: 40 })));
const WF = Object.freeze(TRANSLATIONS.map((t) => wellFormed(t.s).ok)); const LETTERS = Object.freeze(TRANSLATIONS.map((t) => lettersOf(t.s)));
const AUS = austerize('<S0=0⊃∀a:∃b:a=S(SS0·b)>'); const SQUARES = upto(40).filter((n) => n === n * n).join(' and ');

// what a phone shows at each caption: [arrives at, look, span] (js/core/cinema/phone.js; ep07-stand.js phonedPlay)
const PHONE = Object.freeze({general: [[0,[0,0.4,0],9.0], [13.8,[0.07,0.41,0.04],10.2], [22.8,[-0.07,0.84,-0.04],10.2], [31.4,[-0.69,0.23,0.02],8.77]],exists: [[0,[0.05,1.8,-0.08],10.2], [5.8,[0.05,0.39,0.02],10.2], [11,[0.63,0.18,0.06],8.77], [24.6,[-0.73,0.68,-0.02],8.77], [33.8,[-0.67,0.22,-0.02],8.77]],successor: [[0,[-0.01,1.8,-0.09],9.4], [5.8,[-0.07,-0.34,0.03],9.4], [15.9,[0.63,0.22,0.02],8.77], [20.4,[0.04,-0.33,0.07],9.4], [34.5,[-0.04,0.4,0.01],9.4]],exercises: [[0,[-0.05,1.91,-0.08],10], [5.8,[0,-0.12,0.01],8.45]]});
export const PLAY = Object.freeze(phonedPlay({
  id: 'ep08d12',
  title: 'The chapter\'s exercises, worked',
  scenes: [
    sceneOf('derive', [
      { at: 0.4, say: 'The chapter leaves its readers exercises. Here each is worked.' },
      { at: 5.4, say: 'Generalization, the ∃ rules, the successor rules, three translations.' },
      { at: 10.6, say: 'Every line shown is checked by machine, by shape alone.' },
      { at: 15.8, say: 'Where a rule refuses a line, the refusal is shown too.' },
      { at: 21.0, say: 'Meaning finds the route; the rules must still walk it.' },
    ]),
    {
      id: 'general', dur: 36, title: 'Throwing the net back',
      beats: [
        { at: 0.4, say: 'Generalization puts the net back: ∀c:~S(c+SS0)=0 again.' },
        { at: 4.6, say: 'It undoes a specification, because c was never pinned down.' },
        { at: 8.8, say: 'Outside every fantasy, a free letter is arbitrary: any number.' },
        { at: 13.0, say: 'Inside a fantasy whose premise is a=0, a is not arbitrary.' },
        { at: 17.2, say: 'So generalizing a there is refused: line 3 is stopped.' },
        { at: 21.4, say: 'Euclid made the same move: one arbitrary N, hence every N.' },
        { at: 25.6, say: 'No k from 2 to N divides N!+1: a new prime lies above N.' },
        { at: 30.0, say: 'Usually a letter is freed, worked on, and only then rebound.' },
      ],
      camera: [{ at: 3, ...FRONT(10.2, 1.2, 0, 0.6, 10.2) }, { at: 36, ...FRONT(9.8, 1.3, 0.3, 0.6, 10.2) }],
      shots: [{ at: 0.4, key: 'dv:d12:open', dur: 3.2, stagger: 0.5, lift: 0.8 }, { at: 12.6, key: 'dv:d12:fence', dur: 1.2, stagger: 0.4, lift: 0.5 },
        { at: 21.0, key: 'dv:d12:euclid', dur: 1.2, stagger: 0.4, lift: 0.5 }, { at: 29.6, key: 'dv:d12:route', dur: 1.2, stagger: 0.4, lift: 0.5 }],
    },
    {
      id: 'exists', dur: 40, title: 'A stamp pressed anywhere',
      beats: [
        { at: 0.4, say: '∀u:~ and ~∃u: say one thing: every u fails, no u succeeds.' },
        { at: 5.0, say: 'So axiom 1 reads either way: no number has 0 as successor.' },
        { at: 9.6, say: 'Existence turns a term into a fresh letter under ∃.' },
        { at: 14.0, say: 'Two is even, by 1+1; so some number is even.' },
        { at: 18.6, say: 'The letter must be new, or it would merge with one there.' },
        { at: 23.2, say: 'The exercise: ~∀b:∃a:Sa=b. Not every number is a successor.' },
        { at: 27.8, say: 'Six lines: interchange, existence, double tilde, interchange, double tilde.' },
        { at: 32.4, say: 'No rule drops ∃: some b is even never says which b.' },
        { at: 36.4, say: 'A naive drop could pick SSS0, and three is odd.' },
      ],
      camera: [{ at: 3, ...FRONT(10.2, 1.1, 0, 0.5, 10.2) }, { at: 40, ...FRONT(9.8, 1.2, -0.3, 0.5, 10.2) }],
      shots: [{ at: 0.4, key: 'dv:d12:read', dur: 3.2, stagger: 0.5, lift: 0.8 }, { at: 9.2, key: 'dv:d12:even', dur: 1.2, stagger: 0.4, lift: 0.5 },
        { at: 22.8, key: 'dv:d12:six', dur: 1.2, stagger: 0.4, lift: 0.5 }, { at: 32.0, key: 'dv:d12:naive', dur: 1.2, stagger: 0.4, lift: 0.5 }],
    },
    {
      id: 'successor', dur: 40, title: 'Wheels that click together',
      beats: [
        { at: 0.4, say: 'Four rules join equations: symmetry, transitivity, add S, drop S.' },
        { at: 5.0, say: 'Alone, the axioms only specialize: no instance is (S0+S0)=SS0.' },
        { at: 9.6, say: 'They hold for any terms, open or closed, so open lines can use them.' },
        { at: 14.4, say: 'No rule gives r=r: a=a must be derived, in four lines.' },
        { at: 19.0, say: 'Drop S is Peano\'s fourth postulate: equal successors, equal numbers.' },
        { at: 23.6, say: 'The postulate itself, ∀a:∀a′:<~a=a′⊃~Sa=Sa′>, takes eight lines.' },
        { at: 28.2, say: 'Suppose Sa=Sa′; drop S; leave the fantasy; turn it by contrapositive.' },
        { at: 33.0, say: 'Numbered, add S puts the code of S before each side.' },
        { at: 37.0, say: 'A rule of shapes becomes a rule of arithmetic.' },
      ],
      camera: [{ at: 3, ...FRONT(10.0, 1.0, 0, 0.5, 10.0) }, { at: 40, ...FRONT(9.6, 1.1, 0.3, 0.5, 10.0) }],
      shots: [{ at: 0.4, key: 'dv:d12:join', dur: 3.2, stagger: 0.5, lift: 0.8 }, { at: 14.0, key: 'dv:d12:refl', dur: 1.2, stagger: 0.4, lift: 0.5 },
        { at: 18.6, key: 'dv:d12:peano', dur: 1.2, stagger: 0.4, lift: 0.5 }, { at: 32.6, key: 'dv:d12:codes', dur: 1.2, stagger: 0.4, lift: 0.5 }],
    },
    {
      id: 'exercises', dur: 36, title: 'Three sentences set in type',
      beats: [
        { at: 0.4, say: 'Three translations from the chapter test where ∀, ∃ and ⊃ go.' },
        { at: 5.0, say: 'All numbers equal 4: ∀a:a=SSSS0. Well formed, and false.' },
        { at: 9.6, say: 'No number equals its own square: false, since 0 and 1 do.' },
        { at: 14.2, say: 'If 1 equals 0, every number is odd: true, as 1 is not 0.' },
        { at: 18.8, say: 'Odd says: some a′ makes a=S(SS0·a′). A second letter is needed.' },
        { at: 23.4, say: 'Austere TNT has only a and ticks, so that letter is a′.' },
        { at: 28.0, say: 'Peano 4 needs two letters as well; the first two need one.' },
        { at: 32.4, say: 'Each verdict here is checked over 0 to 40, never more.' },
      ],
      camera: [{ at: 3, ...FRONT(10.0, 1.0, 0, 0.6, 10.0) }, { at: 36, ...FRONT(9.6, 1.1, -0.3, 0.6, 10.0) }],
      shots: [{ at: 0.4, key: 'dv:d12:x0', dur: 3.2, stagger: 0.5, lift: 0.8 }, { at: 9.2, key: 'dv:d12:x1', dur: 1.2, stagger: 0.4, lift: 0.5 },
        { at: 13.8, key: 'dv:d12:x2', dur: 1.2, stagger: 0.4, lift: 0.5 }, { at: 27.6, key: 'dv:d12:x3', dur: 1.2, stagger: 0.4, lift: 0.5 }],
    },
  ],
}, { ...(EP8.FRAMES ?? {}), ...PHONE }));

// ---- shared pieces ----------------------------------------------------------------------------------------------------
const SLAB_Y = (k, n) => 2.1 - k * (n > 5 ? 0.56 : 0.66);
/** Lines of a derivation as stone blocks with chalk (or rust, if refused) letters, the left column of a shot. */
const blocks = (id, rows, x = -1.4, w = 3.6, { dy = 0, sfx = '' } = {}) => { const all = rows.filter(Boolean); return [...all.flatMap((r, k) => [
  { id: `${id}b${k}${sfx}`, kind: 'slab', material: 'stone', ch: 2, pos: [x, SLAB_Y(k, all.length) + dy, -0.1], size: [w, 0.48, 0.28], g: 120 },
  { id: `${id}t${k}${sfx}`, kind: 'text', text: r.f, pos: [x, SLAB_Y(k, all.length) + dy, 0.16], height: 0.27, material: r.ok ? 'chalk' : 'rust', ch: 3 },
]), ...[-1, 1].map((s) => rod(`blocks-${id}${sfx}-rod${s < 0 ? 'L' : 'R'}`, [x + s * w * 0.34, SLAB_Y(0, all.length) + dy - 0.04, -0.266], { ch: 2 }))]; };
const ticks = (L, local, id, rows, t0, dt, stop, x = 1.0) => rows.filter(Boolean).forEach((r, k, all) => {
  const when = t0 + k * dt;
  L(`${id}${k}`, r.ok ? `✓ ${r.by}` : `✗ ${r.why}`, [x, SLAB_Y(k, all.length), 0.3], { size: 'xs', tone: r.ok ? 'gold' : 'ember', alpha: fade(local, when, when + 0.5, stop - 0.4, stop) });
});
const stick = (id, n, x, y0) => [
  { id: `${id}-wood`, kind: 'bar', material: 'wood', ch: 1, a: [x, y0, 0], b: [x, y0 + 0.5 + n * 0.22, 0], thick: 0.07, g: 90 },
  rod(`${id}-foot`, [x, y0 + 0.05, 0], { ch: 1 }),
  ...(n ? [{ id: `${id}-notch`, kind: 'tubes', material: 'iron', ch: 1, paths: upto(n - 1).map((k) => [[x - 0.13, y0 + 0.3 + k * 0.22, 0.05], [x + 0.13, y0 + 0.3 + k * 0.22, 0.05]]), thick: 0.02, g: 30 * n }] : []),
];
const netPaths = (lift, y0, x0, x1, hole = false) => {
  const xs = upto(10).map((j) => x0 + (j * (x1 - x0)) / 10); const zs = upto(4).map((j) => -1.0 + j * 0.5);
  const y = (x, z) => y0 + lift + 0.06 * Math.sin(x * 1.9 + z);
  const cut = (x, z) => hole && Math.abs(x - (x0 + x1) / 2) < 0.6 && Math.abs(z) < 0.4;
  return [...zs.map((z) => xs.filter((x) => !cut(x, z)).map((x) => [x, y(x, z), z])), ...xs.map((x) => zs.filter((z) => !cut(x, z)).map((z) => [x, y(x, z), z]))].filter((p) => p.length > 1);
};

// ---- scene: general ---------------------------------------------------------------------------------------------------
const POST_X = (c) => -3.0 + c * 1.2;
const general = {
  props(local, key) {
    const v = key.split(':').at(-1);
    if (v === 'open') {
      const lift = 1.4 * (1 - Math.min(1, Math.max(0, (local - 1.2) / 2.4)));
      return [
        ...upto(5).flatMap((c) => stick(`general-p${c}`, c, POST_X(c), -1.4)),
        { id: 'net', kind: 'tubes', material: 'thread', ch: 2, paths: netPaths(lift, 0.25, -3.5, 3.5), thick: 0.02, g: 800 },
        ...stakes('general-net', lift, 0.25, -3.5, 3.5),
        { id: 'slate', kind: 'slab', material: 'stone', ch: 2, pos: [0, 2.55, -0.4], size: [5.2, 0.8, 0.14], g: 300 },
        { id: 'line', kind: 'text', text: OPEN_GEN[2].f, pos: [0, 2.55, -0.26], height: 0.42, material: 'chalk', ch: 3 },
      ];
    }
    if (v === 'fence') {
      const box = [[-3.6, -0.3], [1.0, -0.3], [1.0, 2.2], [-3.6, 2.2]];
      return [
        ...box.map((p, j) => { const q = box[(j + 1) % 4]; return { id: `fb${j}`, kind: 'bar', material: 'chalk', ch: 1, a: [p[0], p[1], 0], b: [q[0], q[1], 0], thick: 0.035, g: 150 }; }),
        rod('general-fence-legL', [-3.4, -0.33, -0.04], { ch: 1 }), rod('general-fence-legR', [0.8, -0.33, -0.04], { ch: 1 }),
        ...stakes('general-tear', 0, 3.2, -3.2, 0.6),
        { id: 'prem', kind: 'text', text: 'a=0', pos: [-1.3, 1.6, 0.05], height: 0.4, material: 'chalk', ch: 3 },
        { id: 'gen', kind: 'text', text: '∀a:a=0', pos: [-1.3, 0.5, 0.05], height: 0.4, material: 'rust', ch: 3 },
        { id: 'tear', kind: 'tubes', material: 'thread', ch: 2, paths: netPaths(0, 3.2, -3.2, 0.6, true), thick: 0.02, g: 500 },
      ];
    }
    if (v === 'euclid') {
      return EUCLID.flatMap((e, k) => [
        { id: `general-eu${k}-block`, kind: 'slab', material: 'stone', ch: 1, pos: [-3.6 + k * 1.2, -0.9 + 0.35 * k, 0], size: [1.0, 0.7 + 0.35 * k, 0.4], g: 100 },
        { id: `ep${k}`, kind: 'disc', material: 'gold', ch: 2, pos: [-3.6 + k * 1.2, -0.45 + 0.7 * k, 0.25], radius: 0.16, thick: 0.08, g: 30 },
        ...foot(`general-eu${k}-foot`, { kind: 'slab', ch: 1, pos: [-3.6 + k * 1.2, -0.9 + 0.35 * k, 0], size: [1.0, 0.7 + 0.35 * k, 0.4] }),
        // each gold prime stands on a short pin on its block (the first already rests on its own)
        ...(k ? [rod(`general-eu${k}-pin`, [-3.6 + k * 1.2, -0.45 + 0.7 * k - 0.155, 0.19], { ch: 2 }, { floorY: -0.6 + 0.525 * k })] : []),
      ]);
    }
    return blocks('rt', V_REFL);
  },
  labels(local, L, scene) {
    const end = scene.dur - 0.8;
    upto(5).forEach((c) => L(`pc${c}`, `c=${c}: ${POST_OK[c] ? '✓' : '✗'}`, [POST_X(c), -1.75, 0.2], { size: 'xs', tone: 'gold', alpha: fade(local, 1.0 + 0.2 * c, 1.5 + 0.2 * c, 12.0, 12.6) }));
    V_OPEN.forEach((r, k) => L(`o${k}`, `${k + 1}  ${r.f}   ${r.by} ${r.ok ? '✓' : '✗'}`, [0, 1.85 - k * 0.45, 0.3], { lang: 'zxx', size: 'xs', tone: k === 2 ? 'gold' : 'light', alpha: fade(local, 4.8 + k * 0.5, 5.3 + k * 0.5, 12.0, 12.6) }));
    L('arb', 'c free, no premise about it: arbitrary', [0, -2.2, 0.2], { size: 'xs', tone: 'dim', alpha: fade(local, 9.0, 9.6, 12.0, 12.6) });
    L('fz', 'fantasy: premise a=0', [-1.3, 2.45, 0.1], { size: 'xs', tone: 'light', alpha: fade(local, 13.2, 13.8, 20.6, 21.0) });
    L('fr', `✗ line 3: ${V_FENCE[2].why}`, [2.9, 1.1, 0.1], { size: 'xs', tone: 'ember', alpha: fade(local, 17.4, 18.0, 20.6, 21.0) });
    EUCLID.forEach((e, k) => {
      L(`en${k}`, `${e.n}!+1 = ${e.m}`, [-3.6 + k * 1.2, k % 2 ? -2.1 : -1.6, 0.3], { lang: 'zxx', size: 'xs', tone: 'light', alpha: fade(local, 22.0 + k * 0.3, 22.5 + k * 0.3, 29.2, 29.6) });
      L(`ef${k}`, `prime ${e.p} > ${e.n}`, [-3.6 + k * 1.2, 0.0 + 0.7 * k + (k === 4 ? -0.2 : k === 5 ? 0.1 : 0), 0.3], { lang: 'zxx', size: 'xs', tone: e.ok ? 'gold' : 'ember', alpha: fade(local, 26.0 + k * 0.3, 26.5 + k * 0.3, 29.2, 29.6) });
    });
    L('eu', 'Chapter II: for an arbitrary N, a prime above N; so for every N', [0, 3.1, 0], { size: 'xs', tone: 'dim', alpha: fade(local, 21.6, 22.2, 29.2, 29.6) });
    ticks(L, local, 'rf', V_REFL, 30.4, 0.5, scene.dur);
    ['bound', 'freed', 'worked', 'worked', 'rebound'].forEach((w, k) => L(`rw${k}`, w, [-4.0, SLAB_Y(k, 5), 0.3], { size: 'xs', tone: 'dim', alpha: fade(local, 30.6 + k * 0.5, 31.1 + k * 0.5, end, scene.dur) }));
  },
};

// ---- scene: exists ----------------------------------------------------------------------------------------------------
/** A hand stamp hanging on a thin rod from a short rail above it, the rail on two posts (as the episode's own stamp hangs). */
const stamp = (id, x, y, press, railY) => [
  { id: `${id}-handle`, kind: 'bar', material: 'brass', ch: 1, a: [x, y + 0.55 + press, 0.3], b: [x, y + 1.3 + press, 0.3], thick: 0.06, g: 80 },
  { id: `${id}-face`, kind: 'disc', material: 'brass', ch: 1, pos: [x, y + 0.4 + press, 0.3], radius: 0.32, thick: 0.14, g: 120 },
  { id: `${id}-hanger`, kind: 'bar', material: 'iron', tint: '#4a4440', ch: 1, g: 0, a: [x, railY - 0.02, 0.3], b: [x, y + 1.3 + press - 0.01, 0.3], thick: 0.016 },
  { id: `${id}-hoistrail`, kind: 'bar', material: 'iron', tint: '#4a4440', ch: 1, g: 0, a: [x - 0.55, railY, 0.3], b: [x + 0.55, railY, 0.3], thick: 0.022 },
  rod(`${id}-hoistpostL`, [x - 0.53, railY - 0.02, 0.3], { ch: 1 }), rod(`${id}-hoistpostR`, [x + 0.53, railY - 0.02, 0.3], { ch: 1 }),
];
/** Four thin stakes at the corners of a net made by netPaths (the same height formula). */
const stakes = (id, lift, y0, x0, x1) => [[x0, -1.0], [x1, -1.0], [x0, 1.0], [x1, 1.0]].map(([x, z], j) => rod(`${id}-stake${j}`, [x, y0 + lift + 0.06 * Math.sin(x * 1.9 + z), z], { ch: 2 }, { thick: 0.018 }));
const pressAt = (local, t) => 0.5 * (1 - Math.min(1, Math.max(0, Math.abs(local - t) / 0.6)));
const exists = {
  props(local, key) {
    const v = key.split(':').at(-1);
    if (v === 'read') {
      return [
        { id: 'sa', kind: 'slab', material: 'stone', ch: 2, pos: [-2.4, 1.4, -0.1], size: [3.6, 0.8, 0.28], g: 200 },
        { id: 'sb', kind: 'slab', material: 'stone', ch: 2, pos: [2.4, 1.4, -0.1], size: [3.6, 0.8, 0.28], g: 200 },
        ...[-2.4, 2.4].flatMap((x, j) => legs(`exists-s${j ? 'b' : 'a'}`, { kind: 'slab', ch: 2, pos: [x, 1.4, -0.1], size: [3.6, 0.8, 0.28] }, { back: true })),
        { id: 'ta', kind: 'text', text: AXIOMS[0], pos: [-2.4, 1.4, 0.16], height: 0.4, material: 'chalk', ch: 3 },
        { id: 'tb', kind: 'text', text: NOT_ALL_SUCC[1].f, pos: [2.4, 1.4, 0.16], height: 0.4, material: 'chalk', ch: 3 },
        ...stamp('exists-st', 0, 1.0, -0.5 + 0.5 * (1 - pressAt(local, 3.0) * 2), 2.75),
      ];
    }
    if (v === 'even') return [...blocks('ev', V_EVEN.slice(6), -1.4), ...blocks('nf', [V_FRESH[8]], 3.0, 3.2, { dy: -2.0, sfx: 'x' })];
    if (v === 'six') {
      const k = Math.min(5, Math.max(0, Math.floor((local - 23.4) / 0.8)));
      return [...blocks('sx', V_SIX, -1.0, 3.8), ...stamp('exists-st6', -3.6, SLAB_Y(k, 6) - 0.4, pressAt(local, 23.6 + k * 0.8) * -0.6, 3.3)];
    }
    return [
      ...blocks('nv', [{ f: NAIVE.from, ok: true }, { f: NAIVE.to, ok: false }], -1.0, 3.6),
    ];
  },
  labels(local, L, scene) {
    const end = scene.dur - 0.8;
    L('ra', 'for every a, not', [-2.4, 0.75, 0], { size: 'xs', tone: 'light', alpha: fade(local, 1.0, 1.6, 8.8, 9.2) });
    L('rb', 'there is no a', [2.4, 0.75, 0], { size: 'xs', tone: 'light', alpha: fade(local, 1.4, 2.0, 8.8, 9.2) });
    L('rs', `interchange ✓  ·  same truth: ${SAME_READ ? 'yes' : 'no'}  ·  ${AGREE} of ${PHIS.length} more pairs agree`, [0, -0.2, 0], { size: 'xs', tone: 'gold', alpha: fade(local, 5.4, 6.0, 8.8, 9.2) });
    ticks(L, local, 'ev', V_EVEN.slice(6), 10.0, 1.6, 22.4);
    L('evs', 'from line 7 of the 1+1 derivation: S0 becomes b, then SS0 becomes a', [-1.4, 2.75, 0], { size: 'xs', tone: 'dim', alpha: fade(local, 10.2, 10.8, 22.4, 22.8) });
    L('nf', `✗ ${V_FRESH[8].why}: b is already there`, [3.0, -0.3, 0.3], { size: 'xs', tone: 'ember', alpha: fade(local, 19.0, 19.6, 22.4, 22.8) });
    ticks(L, local, 'sx', V_SIX, 23.6, 0.8, 31.6, 1.6);
    L('sxe', `the end, true over 0..40: ${SIX_TRUE ? 'yes (0 is no successor)' : 'no'}`, [-1.0, -1.45, 0.3], { size: 'xs', tone: 'gold', alpha: fade(local, 28.6, 29.2, 31.6, 32.0) });
    L('nv', `naive rule: put SSS0 for a  ·  true over 0..40: ${NAIVE_TRUE ? 'yes' : 'no'}`, [-1.0, 0.6, 0.3], { size: 'xs', tone: 'ember', alpha: fade(local, 36.6, 37.2, end, scene.dur) });
    L('nn', 'no rule of TNT does this', [-1.0, 0.1, 0.3], { size: 'xs', tone: 'dim', alpha: fade(local, 33.0, 33.6, end, scene.dur) });
  },
};

// ---- scene: successor -------------------------------------------------------------------------------------------------
const WHEEL = Object.freeze({ r: 0.8, teeth: 10, L: Object.freeze([-3.3, 0.4, 0]), R: Object.freeze([-1.0, 0.4, 0]) });
/** The pair shown at a local time, and how far its click (S on both) has gone. */
function pairNow(local) {
  const u = local - 18.6; let k = Math.max(0, Math.min(PAIRS.length - 1, Math.floor((u - 2.2) / 2.0)));
  if (u < 2.2) k = 0;
  const click = Math.min(1, Math.max(0, (u - PAIR_T(k) - 0.8) / 0.5));
  return { k, a: PAIRS[k][0] + click, b: PAIRS[k][1] + click, click };
}
const successor = {
  props(local, key) {
    const v = key.split(':').at(-1); const tooth = (2 * Math.PI) / WHEEL.teeth;
    const wheels = (a, b) => [
      { id: 'wl', kind: 'gear', material: 'brass', ch: 1, pos: WHEEL.L, radius: WHEEL.r, teeth: WHEEL.teeth, thick: 0.28, angle: -a * tooth, g: 600 },
      { id: 'wr', kind: 'gear', material: 'brass', ch: 1, pos: WHEEL.R, radius: WHEEL.r, teeth: WHEEL.teeth, thick: 0.28, angle: -b * tooth, g: 600 },
      ...[['L', WHEEL.L], ['R', WHEEL.R]].map(([s, c]) => rod(`successor-axle-${s}`, [c[0], c[1], -0.172], { ch: 1 })),
    ];
    if (v === 'join') return [...wheels(2, 2), { id: 'eq', kind: 'text', text: '=', pos: [-2.15, 0.4, 0.1], height: 0.7, material: 'chalk', ch: 3 }];
    if (v === 'refl') return blocks('rf', V_REFL.slice(0, 4), 1.2, 3.2);
    if (v === 'peano') { const p = pairNow(local); return [...wheels(p.a, p.b), { id: 'ne', kind: 'text', text: '≠', pos: [-2.15, 0.4, 0.1], height: 0.7, material: 'chalk', ch: 3 }]; }
    return [
      { id: 'c1', kind: 'text', text: ADD_S.from, pos: [0, 2.1, 0.05], height: 0.42, material: 'chalk', ch: 3 },
      { id: 'c2', kind: 'text', text: ADD_S.to, pos: [0, 0.0, 0.05], height: 0.42, material: 'gold', ch: 3 },
      { id: 'cs', kind: 'slab', material: 'stone', ch: 1, pos: [0, 1.05, -0.2], size: [8.6, 3.4, 0.12], g: 500 },
      ...legs('successor-cs', { kind: 'slab', ch: 1, pos: [0, 1.05, -0.2], size: [8.6, 3.4, 0.12] }, { back: true, spread: 0.4 }),
    ];
  },
  labels(local, L, scene) {
    const end = scene.dur - 0.8;
    ['symmetry: r=s gives s=r', 'transitivity: r=s, s=t give r=t', 'add S: r=t gives Sr=St', 'drop S: Sr=St gives r=t'].forEach((r, k) => L(`ru${k}`, r, [2.4, 2.0 - k * 0.45, 0], { size: 'xs', tone: 'light', alpha: fade(local, 1.0 + k * 0.6, 1.6 + k * 0.6, 13.6, 14.0) }));
    L('inst', `${INSTANCES.length} instances of the five axioms: ${HITS ? `${HITS} is` : 'none is'} (S0+S0)=SS0`, [2.4, -0.2, 0], { size: 'xs', tone: 'ember', alpha: fade(local, 5.4, 6.0, 13.6, 14.0) });
    L('open', 'stated for terms r, s, t: (a+0) as well as SS0', [2.4, -0.65, 0], { size: 'xs', tone: 'dim', alpha: fade(local, 10.0, 10.6, 13.6, 14.0) });
    ticks(L, local, 'rf', V_REFL.slice(0, 4), 14.8, 0.6, 18.4, 4.2);
    const p = pairNow(local);
    L('pa', `a=${fmt(p.a, 0)}`, [WHEEL.L[0], WHEEL.L[1] - WHEEL.r - 0.35, 0], { size: 'sm', tone: 'gold', alpha: fade(local, 19.4, 20.0, 32.2, 32.6) });
    L('pb', `a′=${fmt(p.b, 0)}`, [WHEEL.R[0], WHEEL.R[1] - WHEEL.r - 0.8, 0], { size: 'sm', tone: 'gold', alpha: fade(local, 19.4, 20.0, 32.2, 32.6) });
    L('pn', p.click > 0.5 ? 'one click each: still different' : 'different numbers', [-2.15, 1.75, 0], { size: 'xs', tone: 'light', alpha: fade(local, 19.4, 20.0, 32.2, 32.6) });
    V_P4.forEach((r, k) => { if (!r) return; const when = 23.8 + k * 0.6; L(`p4${k}`, `${k + 1}  ${r.f}   ${r.by} ${r.ok ? '✓' : '✗'}`, [2.6, 2.4 - k * 0.45, 0], { lang: 'zxx', size: 'xs', tone: r.by === 'contrapositive' ? 'gold' : 'light', alpha: fade(local, when, when + 0.4, 32.2, 32.6) }); });
    L('box', 'lines 1 to 4: the fantasy', [2.6, -1.75, 0], { size: 'xs', tone: 'dim', alpha: fade(local, 28.4, 29.0, 32.2, 32.6) });
    L('g1', groups(ADD_S.from), [0, 1.55, 0.1], { lang: 'zxx', size: 'xs', tone: 'light', alpha: fade(local, 33.4, 34.0, end, scene.dur) });
    L('g2', groups(ADD_S.to), [0, -0.55, 0.1], { fixed: true, lang: 'zxx', size: 'xs', tone: 'gold', alpha: fade(local, 34.4, 35.0, end, scene.dur) });
    L('g3', `102 is our code for S, put before each side by arithmetic ${ADD_S_OK ? '✓' : '✗'}  (our table, not the book's)`, [0, -1.1, 0.1], { size: 'xs', tone: 'dim', alpha: fade(local, 35.4, 36.0, end, scene.dur) });
  },
};

// ---- scene: exercises -------------------------------------------------------------------------------------------------
const TB = 0.3;
const typeRow = (s, y, id) => { const cs = [...s]; return cs.flatMap((ch, j) => { const x = (j - (cs.length - 1) / 2) * TB; return [
  { id: `${id}${j}`, kind: 'slab', material: 'iron', ch: 1, pos: [x, y, 0], size: [TB * 0.92, 0.4, 0.22], g: 36 },
  { id: `${id}${j}t`, kind: 'text', text: ch, pos: [x, y, 0.22], height: 0.26, material: 'gold', ch: 3, g: 36 }]; }); };
const exercises = {
  props(local, key) {
    const k = Number(key.split(':').at(-1).slice(1));
    const n = [...TRANSLATIONS[k].s].length;
    return [...typeRow(TRANSLATIONS[k].s, 1.2, `x${k}-`), ...[-1, 1].map((s) => rod(`exercises-type${k}-rod${s < 0 ? 'L' : 'R'}`, [s * ((n - 1) / 2) * TB, 1.16, -0.136], { ch: 1 }))];
  },
  labels(local, L, scene) {
    const end = scene.dur - 0.8;
    const k = local < 9.2 ? 0 : local < 13.8 ? 1 : local < 27.6 ? 2 : 3;
    const stop = [9.2, 13.8, 27.6, scene.dur][k]; const start = [0.4, 9.2, 13.8, 27.6][k];
    const t = TRANSLATIONS[k]; const letters = LETTERS[k];
    L('says', `“${t.says}”`, [0, 2.3, 0], { size: 'sm', tone: 'light', alpha: fade(local, start + 1.0, start + 1.6, stop - 0.4, stop) });
    L('wf', `well formed: ${WF[k] ? '✓' : '✗'}   true over 0..40: ${TRUTH[k] ? 'yes' : 'no'}`, [0, 0.45, 0], { size: 'xs', tone: TRUTH[k] ? 'gold' : 'ember', alpha: fade(local, start + 2.0, start + 2.6, stop - 0.4, stop) });
    L('lt', `letters: ${letters.join(', ')}  (${letters.length})${letters.includes('a′') ? '  · needs a′' : ''}`, [0, -0.02, 0], { size: 'xs', tone: 'light', alpha: fade(local, start + 2.6, start + 3.2, stop - 0.4, stop) });
    if (k === 1) L('sq', `a=(a·a) holds for a = ${SQUARES}`, [0, -0.55, 0], { size: 'xs', tone: 'dim', alpha: fade(local, 10.4, 11.0, stop - 0.4, stop) });
    if (k === 2) L('odd', `S0=0 is false, so the whole ⊃ is true; odd: a=S(SS0·a′)`, [0, -0.55, 0], { size: 'xs', tone: 'dim', alpha: fade(local, 15.0, 15.6, stop - 0.4, stop) });
    if (k === 2) L('aus', `with five letters it could be b; austere: ${AUS}`, [0, -1.05, 0], { lang: 'zxx', size: 'xs', tone: 'dim', alpha: fade(local, 23.6, 24.2, stop - 0.4, stop) });
    L('cnt', `letters needed: ${LETTERS.map((x) => x.length).join(', ')}`, [0, -1.3, 0], { size: 'xs', tone: 'gold', alpha: fade(local, 28.4, 29.0, end, scene.dur) });
  },
};

export const CREDIT = Object.freeze({
  text: 'Typographical Number Theory and Peano axioms, Wikipedia, CC BY-SA 4.0',
  href: 'https://en.wikipedia.org/wiki/Typographical_Number_Theory',
  note: 'A deep dive of episode 8. Captions are original. Every derivation is checked line by line by our checker, which lets interchange, double tilde and contrapositive act inside a line as the chapter allows; the translations are ours; the three-digit codes are our own table, not the book\'s; "true" means checked over 0..40.',
});
export const CAST = Object.freeze([
  ...castOf('derive'),
  C('generalization', 'net', 'thread', 'general', 'from a theorem with c free (and no premise about c), ∀c: may be put in front', 'a net thrown back over every post, since none was singled out', 'tnt.general',
    'a net lands on the posts there are; generalization speaks of numbers no one has drawn, and is refused inside a fantasy'),
  C('a rule pressed anywhere inside a line', 'rubber stamp', 'brass', 'exists', 'interchange and double tilde rewrite one part of a line and leave the rest', 'a stamp pressed on one word of a slab', 'tnt.exists',
    'a stamp prints whatever is cut in it; these rules only swap ∀u:~ for ~∃u: or add and take ~~'),
  C('Peano\'s fourth postulate', 'odometer', 'brass', 'successor', 'if a and a′ differ, Sa and Sa′ differ: drop S read backwards, by contrapositive', 'two wheels at different marks, each clicking once, still at different marks', 'tnt.peano4',
    'a ten-tooth wheel comes back to its start; the successor never does (axiom 1)'),
  C('a translation into TNT', 'movable type', 'gold', 'exercises', 'an English sentence about numbers becomes a string whose truth and letters can be checked', 'a sentence set in type, one block per symbol', 'tnt.translate',
    'type can be set for nonsense too; only well-formed strings are translations'),
]);
export const PROOFS = Object.freeze({
  ...Object.fromEntries(Object.entries(ALL).filter(([id]) => CAST.some((c) => c.proof === id))),
  'tnt.general': P('the open theorem is generalized (3 lines pass); inside a fantasy with premise a=0 the generalization is refused; ~S(c+SS0)=0 holds for c to 40; Euclid\'s step holds for N = 1..20', () => {
    if (checkDerivation(OPEN_GEN).length || checkDerivation(REFL).length) return { ok: false, cases: 1, fault: 'a legal derivation refused' };
    const f = checkDerivation(FENCED_GEN); if (!f.length || !f[0].startsWith('line 3')) return { ok: false, cases: 2, fault: 'the fenced generalization passed' };
    const r = every(upto(40), (c) => holds(`~S(${tnt.numeral(c)}+SS0)=0`) || `c=${c}`); if (!r.ok) return r;
    const e = every(upto(20, 1), (n) => euclid(n).ok || `N=${n}`);
    return e.ok ? { ok: true, cases: 3 + 5 + r.cases + e.cases } : e;
  }),
  'tnt.exists': P('the six-line exercise and the two existence steps pass; a non-fresh letter is refused; 20 interchanges are accepted both ways with equal truth; the naive drop gives a false string', () => {
    if (checkDerivation(NOT_ALL_SUCC).length || checkDerivation(EVEN_SOME).length) return { ok: false, cases: 2, fault: 'refused' };
    if (!checkDerivation(NOT_FRESH).length) return { ok: false, cases: 3, fault: 'a non-fresh letter accepted' };
    if (!holds(NOT_ALL_SUCC[5].f, {}, { base: 40 }) || holds(NAIVE.to, {}, { base: 40 }) || !holds(NAIVE.from, {}, { base: 40 })) return { ok: false, cases: 4, fault: 'truth' };
    const r = every(PHIS, (p) => interchangeAgrees(p) || p);
    return r.ok ? { ok: true, cases: r.cases + 6 + 9 + 2 } : r;
  }),
  'tnt.peano4': P('the eight-line derivation passes and fails without its contrapositive line; no axiom instance is 1+1=2; distinct pairs keep distinct successors to 30; add S as arithmetic matches the codes of Sr=St for 30 equations', () => {
    if (checkDerivation(PEANO4).length) return { ok: false, cases: 1, fault: checkDerivation(PEANO4)[0] };
    const skip = [...PEANO4.slice(0, 5), { ...PEANO4[6], from: [5] }];
    if (!checkDerivation(skip).length) return { ok: false, cases: 2, fault: 'no contrapositive needed?' };
    if (INSTANCES.includes('(S0+S0)=SS0')) return { ok: false, cases: 3, fault: 'an instance is 1+1=2' };
    const pairs = upto(30).flatMap((a) => upto(30).map((b) => [a, b])).filter(([a, b]) => a !== b);
    const r = every(pairs, ([a, b]) => holds(`<~${tnt.numeral(a)}=${tnt.numeral(b)}⊃~S${tnt.numeral(a)}=S${tnt.numeral(b)}>`) || `${a},${b}`); if (!r.ok) return r;
    const eqs = upto(29).map((k) => `(${tnt.numeral(k % 6)}+${tnt.numeral(k % 5)})=${tnt.numeral((k % 6) + (k % 5))}`);
    const c = every(eqs, (e) => { const x = tnt.parse(e); return addSArith(codeOf(e)) === codeOf(`S${tnt.show(x.a)}=S${tnt.show(x.b)}`) || e; });
    return c.ok ? { ok: true, cases: 2 + INSTANCES.length + r.cases + c.cases } : c;
  }),
  'tnt.translate': P('the four translations are well formed, true or false as said (over 0..40), need 1, 1, 2, 2 letters, and a=SSSS0 holds only at 4 among 0..40', () => {
    const want = [false, false, true, true]; const letters = [1, 1, 2, 2];
    const r = every(TRANSLATIONS, (t) => { const k = TRANSLATIONS.indexOf(t); return (wellFormed(t.s).ok && TRUTH[k] === want[k] && lettersOf(t.s).length === letters[k] && austerize(t.s) === tnt.show(tnt.parse(t.s))) || t.s; });
    if (!r.ok) return r;
    const s = every(upto(40), (n) => holds(`${tnt.numeral(n)}=SSSS0`) === (n === 4) || `n=${n}`);
    return s.ok ? { ok: true, cases: r.cases + s.cases } : s;
  }),
});
export const INDEX = indexOf(PLAY);
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ glyph, n, play: PLAY, credit: CREDIT, own: { general, exists, successor, exercises } });

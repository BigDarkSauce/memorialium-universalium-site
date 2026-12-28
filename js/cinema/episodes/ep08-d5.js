/**
 * Episode 8, deep dive 5: "Strings first, meanings later" (plan s3.dv1; docs/rebuild/geb-study/02-DIVE-BRIEF.md). It
 * branches from the numerals and says what the chapter sets up before any rule: TNT is strings set like type, N is what we
 * know of numbers, and the dashed line between them (interpretation) is a hope that a second reading can break; numerals
 * are tally sticks, sums must be bracketed one way or the other, variables never run out, and a term says nothing; and
 * well formed, true and theorem are three different tests, the third a chain of checked lines.
 */
import { tnt } from '../../core/geb/index.js';
import { wellFormed, holds } from '../../core/geb/tnt-cinema.js';
import { checkDerivation, AXIOMS } from '../../core/geb/tnt-derive.js';
import { codonsOf, codeOf, isVariableCode, isNumeralCode, austerize, FULL_SYMBOLS, AUSTERE_SYMBOLS } from '../../core/geb/tnt-codes.js';
import * as EP8 from './ep08-play.js';
import { phonedPlay } from './ep07-stand.js';
import { sceneOf, castOf } from './ep08-play.js';
import { PROOFS as ALL, ONE_PLUS_ONE } from './ep08-rigor.js';
import { makeDive, fade, C, P, every, upto, indexOf } from './ep08-dive.js';
import { stand, legs, pin, rod, rail, floated, byId, bounds } from './ep08-stand-b.js';

const FRONT = (z, y, x, look, span, lx = 0) => ({ pos: [x, y, z], look: [lx, look, 0], span });

// ---- form and content ---------------------------------------------------------------------------------------------
export const TNT_SIDE = Object.freeze(['S0=0', '(S0+S0)=SS0', '∀a:~Sa=0']);
export const N_SIDE = Object.freeze(['one is zero', 'one and one make two', 'zero follows no number']);
/** A closed term's value when + is read as plus (the intended reading) or as times (another reading the rules allow so far). */
export function readAs(term, plusIsTimes = false) {
  const go = (x) => (x.t === 'zero' ? 0 : x.t === 'S' ? go(x.a) + 1 : x.t === '+' ? (plusIsTimes ? go(x.a) * go(x.b) : go(x.a) + go(x.b)) : go(x.a) * go(x.b));
  return go(tnt.parseTerm(term));
}
export const truthAs = (eq, plusIsTimes) => { const f = tnt.parse(eq); return readAs(tnt.show(f.a), plusIsTimes) === readAs(tnt.show(f.b), plusIsTimes); };
/** Forty items to sort: strings of TNT (terms or formulas) and sentences of English about numbers. */
export const SORT = Object.freeze([
  ...['0', 'S0', 'SSS0', 'a', 'b′', '(S0+a)', '(SS0·SS0)', 'S(a+b)', '0=0', 'S0=0', '(S0+S0)=SS0', '~S0=0', '∀a:~Sa=0', '∃b:(b+S0)=SS0', '<0=0∧~S0=0>', '∀a:(a+0)=a', '~∃b:(b·b)=SS0', '∀c:∃b:(SS0·b)=c', '<S0=0⊃0=S0>', '(a·(b+c))=((a·b)+(a·c))'].map((s) => Object.freeze({ s, tnt: true })),
  ...['one plus one is two', 'two is not a square', 'five is prime', '6 is even', 'zero follows no number', 'every number has a successor', '1 + 1 = 2', 'a > b', 'x = x', 'there are infinitely many primes', 'one and one make two', '-1 + 1 = 0', '2^3 = 8', '3 < 4', 'S is the successor', '1729 = 10³ + 9³', 'P ⊃ Q', '0 = 0.0', 'some b has b+1 = 2', 'for all a, a + 0 = a'].map((s) => Object.freeze({ s, tnt: false })),
]);
export const parsesAsTnt = (s) => { try { tnt.parseTerm(s); return true; } catch { return wellFormed(s).ok; } };

// ---- tally sticks ---------------------------------------------------------------------------------------------------
export const LEFT = '((S0+SS0)+SSS0)'; export const RIGHT = '(S0+(SS0+SSS0))';
export const austere = (k) => `a${'′'.repeat(k)}`;
export const TERMS = Object.freeze([['SSS0', true], ['(S0+SS0)', true], ['S0+SS0', false], ['(S0+SS0+SSS0)', false], ['(a·S0)', true], ['S(b+c)', true], ['(a′+a′′)', true], ['Sa=0', false], ['()', false], ['(S0·)', false], ['SS', false], ['b', true]]);
export const isTerm = (s) => { try { tnt.parseTerm(s); return true; } catch { return false; } };

// ---- austere TNT --------------------------------------------------------------------------------------------------
/** Twenty formulas written with b to e, renamed into austere TNT (a and ticks only). */
export const AUS_FORMS = Object.freeze(['∀b:∃c:(b+c)=SS0', '∃b:(b·b)=SSSS0', '∀b:~Sb=0', '∀c:(c+0)=c', '∃d:(d+d)=SSS0', '∀b:∀c:(b+c)=(c+b)', '~∃b:(b·b)=SS0', '∀e:∃b:Se=b',
  '∃b:∃c:<~b=c∧(b+c)=SS0>', '∀b:<~b=0⊃∃c:b=Sc>', '∀b:(b·S0)=b', '∃c:(SS0·c)=SSSSSS0', '∀d:~(SS0·d)=S0', '∀b:∃c:~(b+c)=b', '∀c:<c=0∨~c=0>', '∃b:∀c:(b·c)=0', '∀b:∀d:<(b+d)=0⊃b=0>', '~∀b:∃c:Sc=b', '∃e:(e+SS0)=SSSSS0', '∀b:∃c:∃d:(b+c)=Sd']);
export const AUS_EXAMPLE = AUS_FORMS[0];
const AUS_RENAMED = austerize(AUS_EXAMPLE);
const VAR_CODES = Object.freeze(['a', 'a′', 'a′′', 'a′′′'].map((v) => ({ v, c: codonsOf(v).join(' '), ok: isVariableCode(codeOf(v)) })));
const NUM_CODES = Object.freeze(['0', 'S0', 'SS0', 'SSS0'].map((v) => ({ v, c: codonsOf(v).join(' '), ok: isNumeralCode(codeOf(v)) })));
const B_NOT = !isVariableCode(codeOf('b')) && isVariableCode(codeOf('b'), { austere: false });

// ---- the ledger: well formed, true, theorem --------------------------------------------------------------------------
const ZERO_EQ = Object.freeze([{ f: AXIOMS[1], by: 'axiom' }, { f: '(0+0)=0', by: 'specification', from: [1], v: 'a', term: '0' }, { f: '0=(0+0)', by: 'symmetry', from: [2] }, { f: '0=0', by: 'transitivity', from: [3, 2] }]);
const NOT_S0 = Object.freeze([{ f: AXIOMS[0], by: 'axiom' }, { f: '~S0=0', by: 'specification', from: [1], v: 'a', term: '0' }]);
const ONE = ONE_PLUS_ONE.map((l) => ({ ...l, by: l.by }));
export const LEDGER = Object.freeze([
  { s: '(S0+S0)=SS0', proof: ONE }, { s: '0=0', proof: ZERO_EQ }, { s: '~S0=0', proof: NOT_S0 },
  { s: 'S0=0', proof: null }, { s: '∀a:(0+a)=a', proof: null }, { s: '(S0+S0=SS0', proof: null },
].map(Object.freeze));
export const verdict = (row) => { const w = wellFormed(row.s).ok; return { wf: w, true: w && holds(row.s, {}, { base: 40 }), theorem: Boolean(row.proof) && !checkDerivation(row.proof).length && row.proof.at(-1).f === row.s }; };

// what a phone shows at each caption: [arrives at, look, span] (js/core/cinema/phone.js; ep07-stand.js phonedPlay); the scene
// borrowed from the episode takes the episode's own frames (ep08-play.js FRAMES)
const PHONE = Object.freeze({form: [[0,[-0.05,2,-0.03],10.2], [6.2,[-0.01,0.26,0.03],9.73], [11.4,[0.05,0.26,0.03],10.1], [16.6,[-0.01,0.26,0.03],9.5], [21.6,[0.05,0.26,0.03],10.1], [26.8,[-0.01,0.26,0.03],9.73]],tally: [[0,[-0.05,1.88,-0.08],10], [6.4,[0.02,0.17,-0.01],10], [16.6,[0.02,0.17,-0.01],9.2], [22.6,[-0.03,-0.22,0.06],10], [31.6,[0.07,-0.22,0.06],7.6]],austere: [[0,[0.01,1.89,-0.04],10], [5.6,[-0.39,0.25,0.01],7.4], [10,[-0.39,0.25,0.01],9.1], [14.4,[-0.39,0.25,0.01],7.4], [23.8,[0.01,0.39,0],9.1], [27.2,[0.01,0.39,0],7.4]],ledger: [[0,[0.42,1.92,-0.05],10.4], [6.2,[0.21,0.31,0.04],9.75], [11.4,[2.9,0.31,0.04],6]]});
export const PLAY = Object.freeze(phonedPlay({
  id: 'ep08d5',
  title: 'Strings first, meanings later',
  scenes: [
    sceneOf('numerals', [
      { at: 0.4, say: 'Zero is 0; S0 is one; SS0 is two.' },
      { at: 4.6, say: 'Before any rule, ask what these strings are.' },
      { at: 9.4, say: 'Marks on a stick, or numbers? Both, kept apart.' },
      { at: 14.0, say: 'Strings first, meanings later.' },
    ]),
    {
      id: 'form', dur: 34, title: 'Strings and meanings',
      beats: [
        { at: 0.4, say: 'The Crab Canon spoke of itself through its shape, not its words.' },
        { at: 5.4, say: 'Gödel needs that too: strings of TNT about strings of TNT.' },
        { at: 10.6, say: 'Left, TNT: strings set by rules. Right, N: what we know.' },
        { at: 15.8, say: 'N holds only natural numbers: no negatives, here or in TNT.' },
        { at: 20.8, say: 'The dashed line, interpretation, is only a hope so far.' },
        { at: 25.8, say: 'Read + as times, and (S0+S0)=SS0 comes out false.' },
        { at: 30.4, say: 'Only axioms and rules can earn S and + their names.' },
      ],
      camera: [{ at: 3, ...FRONT(10.2, 1.0, 0, 0.7, 10.2) }, { at: 34, ...FRONT(9.8, 1.1, 0.3, 0.7, 10.2) }],
      shots: [{ at: 0.4, key: 'dv:d5:form', dur: 3.4, stagger: 0.5, lift: 0.8 }, { at: 24.8, key: 'dv:d5:two', dur: 1.4, stagger: 0.4, lift: 0.6 }],
    },
    {
      id: 'tally', dur: 36, title: 'Sticks, brackets, letters',
      beats: [
        { at: 0.4, say: 'SSS0 reads: the successor of the successor of the successor of 0.' },
        { at: 5.6, say: 'Like pq\'s hyphens, one mark per unit; still a name, not the number.' },
        { at: 10.6, say: 'Sums stay binary: 1+2+3 must be bracketed one way or the other.' },
        { at: 15.8, say: 'Two different strings, and the axioms take both down to SSSSSS0.' },
        { at: 20.8, say: '1729 needs 1730 symbols. TNT never shortens, and never needs to.' },
        { at: 25.8, say: 'Variables never run out: a, a′, a″ ... primes, not prime numbers.' },
        { at: 30.8, say: 'A term names a number and says nothing: never a formula.' },
      ],
      camera: [{ at: 3, ...FRONT(10.0, 1.0, 0, 0.6, 10.0) }, { at: 20, ...FRONT(9.6, 1.0, 0.2, 0.6, 10.0) }, { at: 36, ...FRONT(9.8, 1.2, 0.6, 0.6, 10.0) }],
      shots: [{ at: 0.4, key: 'dv:d5:sticks', dur: 3.2, stagger: 0.5, lift: 0.8 }, { at: 10.2, key: 'dv:d5:brackets', dur: 1.6, stagger: 0.4, lift: 0.6 }, { at: 20.4, key: 'dv:d5:long', dur: 1.6, stagger: 0.4, lift: 0.6 }],
    },
    {
      id: 'austere', dur: 30, title: 'One letter and a tick',
      beats: [
        { at: 0.4, say: 'Five letters run out; a prime mark makes new ones: a′, a″.' },
        { at: 4.8, say: 'The mark is a tick, not a prime number: a‴ says nothing of 3.' },
        { at: 9.2, say: 'Austere TNT drops b to e: only a and the tick remain.' },
        { at: 13.6, say: 'Lost: easy reading. Gained: two variable symbols where six were needed.' },
        { at: 18.0, say: 'Renaming keeps every truth: twenty formulas checked both ways.' },
        { at: 22.4, say: 'Gödel numbering gives each symbol a code; fewer codes, simpler tests.' },
        { at: 26.4, say: '"Is a variable" becomes one shape: the code of a, then ticks.' },
      ],
      camera: [{ at: 3, ...FRONT(10.0, 1.0, 0, 0.6, 10.0) }, { at: 30, ...FRONT(9.6, 1.1, 0.3, 0.6, 10.0) }],
      shots: [{ at: 0.4, key: 'dv:d5:letters', dur: 3.2, stagger: 0.5, lift: 0.8 }, { at: 21.8, key: 'dv:d5:codes', dur: 1.4, stagger: 0.4, lift: 0.6 }],
    },
    {
      id: 'ledger', dur: 36, title: 'Three tests',
      beats: [
        { at: 0.4, say: 'TNT\'s atoms are equations: two terms joined by =.' },
        { at: 5.4, say: 'The old connectives stay; the letters P, Q and R go.' },
        { at: 10.6, say: 'Three questions for each string: well formed? true? a theorem?' },
        { at: 15.8, say: 'Shape decides the first, meaning the second, a derivation the third.' },
        { at: 21.0, say: 'Each chain is a checked derivation, one link per line.' },
        { at: 26.0, say: '∀a:(0+a)=a is true, and no chain reaches it yet.' },
        { at: 31.0, say: 'Geometry wrote POINT to shed habits; read = here just as bare.' },
      ],
      camera: [{ at: 3, ...FRONT(10.4, 1.0, 0.4, 0.55, 10.4, 0.4) }, { at: 36, ...FRONT(10.0, 1.1, 0.7, 0.55, 10.4, 0.4) }],
      shots: [{ at: 0.4, key: 'dv:d5:ledger', dur: 3.4, stagger: 0.5, lift: 0.8 }],
    },
  ],
}, { ...(EP8.FRAMES ?? {}), ...PHONE }));

// ---- props ---------------------------------------------------------------------------------------------------------
const B = 0.36;
const typeRow = (s, cx, y, id, ch = 1) => { const cs = [...s]; return cs.flatMap((c, j) => { const x = cx + (j - (cs.length - 1) / 2) * B; return [
  { id: `${id}${j}`, kind: 'slab', material: 'iron', ch, pos: [x, y, 0], size: [B * 0.92, 0.42, 0.24], g: 45 },
  { id: `${id}${j}t`, kind: 'text', text: c, pos: [x, y, 0.24], height: 0.28, material: 'gold', ch: 3, g: 40 }]; }); };
const ROWY = (k) => 1.9 - k * 1.05;
const form = {
  props(local, key) {
    if (key.endsWith(':form')) {
      const out = [{ id: 'pane', kind: 'slab', material: 'glass', ch: 2, pos: [2.9, 0.85, -0.2], size: [3.6, 3.4, 0.1], g: 500 }];
      TNT_SIDE.forEach((s, k) => out.push(...typeRow(s, -2.7, ROWY(k), `t${k}-`)));
      N_SIDE.forEach((s, k) => out.push({ id: `n${k}`, kind: 'text', text: s, pos: [2.9, ROWY(k), 0.05], height: 0.3, material: 'chalk', ch: 3, font: 'serif' }));
      out.push({ id: 'dash', kind: 'dust', material: 'chalk', paths: upto(2).flatMap((k) => upto(5).map((j) => [[-0.2 + j * 0.3, ROWY(k), 0], [-0.08 + j * 0.3, ROWY(k), 0]])), thick: 0.03, g: 300 });
      return out;
    }
    const s = TNT_SIDE[1];
    return [...typeRow(s, 0, -0.5, 'two-'),
      { id: 'paneA', kind: 'slab', material: 'glass', ch: 2, pos: [-2.4, 1.6, -0.2], size: [3.6, 1.3, 0.1], g: 300 },
      { id: 'paneB', kind: 'slab', material: 'glass', ch: 2, pos: [2.4, 1.6, -0.2], size: [3.6, 1.3, 0.1], g: 300 },
      { id: 'rA', kind: 'text', text: '1 + 1 = 2', pos: [-2.4, 1.6, 0.05], height: 0.42, material: 'chalk', ch: 3, font: 'serif' },
      { id: 'rB', kind: 'text', text: '1 × 1 = 2', pos: [2.4, 1.6, 0.05], height: 0.42, material: 'chalk', ch: 3, font: 'serif' }];
  },
  labels(local, L, scene) {
    const end = scene.dur - 0.8;
    L('tnt', 'TNT: strings, set by rules', [-2.7, 3.0, 0], { size: 'sm', tone: 'gold', alpha: fade(local, 10.8, 11.6, 24.4, 24.8) });
    L('n', 'N: natural numbers, as we know them', [2.9, 3.5, 0], { size: 'sm', tone: 'light', alpha: fade(local, 11.2, 12.0, 24.4, 24.8) });
    L('interp', 'interpretation?', [0.6, 2.5, 0], { size: 'xs', tone: 'dim', alpha: fade(local, 21.0, 21.6, 24.4, 24.8) });
    TNT_SIDE.forEach((s, k) => L(`v${k}`, holds(s) ? 'true' : 'false', [0.6, ROWY(k) - 0.35, 0], { size: 'xs', tone: holds(s) ? 'gold' : 'ember', alpha: fade(local, 21.8 + k * 0.4, 22.4 + k * 0.4, 24.4, 24.8) }));
    const s = TNT_SIDE[1]; const a = truthAs(s, false); const b = truthAs(s, true);
    L('ra', `+ read as plus: ${a ? 'true ✓' : 'false ✗'}`, [-2.4, 0.75, 0], { size: 'sm', tone: a ? 'gold' : 'ember', alpha: fade(local, 26.4, 27.0, end, scene.dur) });
    L('rb', `+ read as times: ${b ? 'true ✓' : 'false ✗'}`, [2.4, 0.75, 0], { size: 'sm', tone: b ? 'gold' : 'ember', alpha: fade(local, 27.2, 27.8, end, scene.dur) });
    L('crab', 'a dialogue whose shape is its theme', [0, 3.0, 0], { size: 'sm', tone: 'dim', alpha: fade(local, 1.0, 1.8, 9.6, 10.2) });
  },
};

const STICK_Y = (k) => 2.2 - k * 0.68; const NOTCH = 0.3;
const stick = (id, n, x0, y, ch = 1) => {
  const len = 0.6 + Math.max(0, n - 1) * NOTCH + 0.4;
  return [{ id: `tally-${id}-wood`, kind: 'bar', material: 'wood', ch, a: [x0, y, 0], b: [x0 + len, y, 0], thick: 0.1, g: 140 },
    ...(n ? [{ id: `tally-${id}-notch`, kind: 'tubes', material: 'iron', ch, paths: upto(n - 1).map((k) => [[x0 + 0.3 + k * NOTCH, y - 0.17, 0.06], [x0 + 0.3 + k * NOTCH, y + 0.17, 0.06]]), thick: 0.022, g: 40 * n }] : [])];
};
const tally = {
  props(local, key) {
    if (key.endsWith(':sticks')) return upto(5).flatMap((n) => stick(`s${n}`, n, -1.6, STICK_Y(n)));
    if (key.endsWith(':brackets')) {
      const row = (y, id, groupFirst) => {
        const out = [...stick(`${id}1`, 1, -3.9, y), ...stick(`${id}2`, 2, -2.6, y), ...stick(`${id}3`, 3, -1.0, y)];
        const loop = (x0, x1, r, z) => upto(24).map((k) => { const a = (k / 24) * 6.2832; return [(x0 + x1) / 2 + ((x1 - x0) / 2) * Math.cos(a), y + r * Math.sin(a), z]; });
        out.push({ id: `${id}tw`, kind: 'tubes', material: 'thread', ch: 2, paths: groupFirst ? [loop(-4.05, -1.6, 0.32, 0.1), loop(-4.25, 0.25, 0.5, 0.14)] : [loop(-2.75, 0.25, 0.32, 0.1), loop(-4.25, 0.25, 0.5, 0.14)], thick: 0.025, g: 260 });
        out.push({ id: `${id}s`, kind: 'text', text: groupFirst ? LEFT : RIGHT, pos: [2.55, y, 0.05], height: 0.3, material: 'chalk', ch: 3 });
        return out;
      };
      return [...row(1.6, 'L', true), ...row(-0.3, 'R', false)];
    }
    const out = [{ id: 'tally-long-wood', kind: 'bar', material: 'wood', ch: 1, a: [-4.6, 1.3, 0], b: [60, 1.3, 0], thick: 0.1, g: 500 },
      { id: 'tally-long-notch', kind: 'tubes', material: 'iron', ch: 1, paths: upto(40).map((k) => [[-4.3 + k * 0.25, 1.15, 0.06], [-4.3 + k * 0.25, 1.45, 0.06]]), thick: 0.018, g: 600 }];
    upto(4).forEach((k) => out.push({ id: `v${k}`, kind: 'text', text: austere(k), pos: [-3.6 + k * 1.6, -0.3, 0.05], height: 0.42, material: 'chalk', ch: 3 }));
    return out;
  },
  labels(local, L, scene) {
    const end = scene.dur - 0.8;
    upto(5).forEach((n) => L(`k${n}`, tnt.numeral(n), [-2.3, STICK_Y(n), 0], { lang: 'zxx', size: 'xs', tone: 'gold', alpha: fade(local, 4.0 + 0.2 * n, 4.5 + 0.2 * n, 9.8, 10.2) }));
    L('hy', 'pq: --- for three', [2.4, 0.5, 0], { lang: 'zxx', size: 'xs', tone: 'dim', alpha: fade(local, 6.2, 6.8, 9.8, 10.2) });
    for (const [id, s, y] of [['l', LEFT, 1.15], ['r', RIGHT, -0.75]]) { const steps = tnt.rewrite(s); L(`${id}v`, `→ ${steps.at(-1)}  (${tnt.numberOf(steps.at(-1))})`, [2.55, y, 0], { lang: 'zxx', size: 'xs', tone: 'gold', alpha: fade(local, 16.2, 16.8, 19.8, 20.2) }); }
    L('neq', LEFT === RIGHT ? 'the same string' : 'not the same string', [0, -1.25, 0], { size: 'xs', tone: 'ember', alpha: fade(local, 16.8, 17.4, 19.8, 20.2) });
    L('len', `1729: ${tnt.numeral(1729).length} symbols, running far out of frame`, [0, 1.95, 0], { size: 'sm', tone: 'gold', alpha: fade(local, 21.4, 22.0, end, scene.dur) });
    L('prime', 'austere TNT: one letter, a, and primes', [0, 0.35, 0], { size: 'xs', tone: 'dim', alpha: fade(local, 26.2, 26.8, end, scene.dur) });
    TERMS.slice(0, 6).forEach(([s, ok], j) => L(`t${j}`, `${isTerm(s) ? '✓' : '✗'} ${s}`, [-3.4 + (j % 3) * 3.4, -0.95 - Math.floor(j / 3) * 0.4, 0], { lang: 'zxx', size: 'xs', tone: isTerm(s) ? 'gold' : 'ember', alpha: fade(local, 31.2 + j * 0.25, 31.7 + j * 0.25, end, scene.dur) }));
  },
};

const aStick = (id, k, x, y) => [
  ...typeRow('a', x - 0.5, y, `${id}a`),
  { id: `austere-${id}-wood`, kind: 'bar', material: 'wood', ch: 1, a: [x - 0.25, y, 0], b: [x + 0.4 + k * 0.3, y, 0], thick: 0.09, g: 100 },
  ...(k ? [{ id: `austere-${id}-notch`, kind: 'tubes', material: 'iron', ch: 1, paths: upto(k - 1).map((j) => [[x + 0.2 + j * 0.3, y - 0.17, 0.06], [x + 0.2 + j * 0.3, y + 0.17, 0.06]]), thick: 0.022, g: 40 * k }] : []),
];
const austereScene = {
  props(local, key) {
    if (key.endsWith(':letters')) {
      const out = [];
      ['a', 'b', 'c', 'd', 'e'].forEach((ch, j) => out.push(...typeRow(ch, -3.4, 2.2 - j * 0.62, `L${j}`).map((p) => (j ? { ...p, off: 12.0 } : p))));
      upto(3).forEach((k) => out.push(...aStick(`v${k}`, k, 0.6, 2.2 - k * 0.8)));
      return out;
    }
    return [{ id: 'tab', kind: 'slab', material: 'stone', ch: 2, pos: [0, 0.9, -0.35], size: [4.6, 3.6, 0.14], g: 500 },
      ...aStick('cv', 3, -0.5, 2.1),
      { id: 'austere-cn-wood', kind: 'bar', material: 'wood', ch: 1, a: [-1.15, 0.6, 0], b: [0.65, 0.6, 0], thick: 0.09, g: 100 },
      { id: 'austere-cn-notch', kind: 'tubes', material: 'iron', ch: 1, paths: upto(2).map((j) => [[-0.8 + j * 0.3, 0.43, 0.06], [-0.8 + j * 0.3, 0.77, 0.06]]), thick: 0.022, g: 120 },
      ...typeRow('0', 1.0, 0.6, 'cz')];
  },
  labels(local, L, scene) {
    const end = scene.dur - 0.8;
    upto(3).forEach((k) => L(`vn${k}`, VAR_CODES[k].v, [2.9, 2.2 - k * 0.8, 0], { lang: 'zxx', size: 'sm', tone: 'gold', alpha: fade(local, 1.0 + 0.3 * k, 1.6 + 0.3 * k, 21.4, 21.8) }));
    L('tick', 'a tick, not 3 being prime', [2.9, -0.6, 0], { size: 'xs', tone: 'dim', alpha: fade(local, 5.0, 5.6, 9.0, 9.4) });
    L('gone', 'b c d e: dropped', [-3.4, -1.0, 0], { size: 'xs', tone: 'ember', alpha: fade(local, 12.2, 12.8, 21.4, 21.8) });
    L('cnt', `symbols: ${FULL_SYMBOLS.length} with five letters, ${AUSTERE_SYMBOLS.length} austere`, [0, -1.4, 0], { size: 'xs', tone: 'gold', alpha: fade(local, 13.8, 14.4, 21.4, 21.8) });
    L('ren', `${AUS_EXAMPLE}  →  ${AUS_RENAMED}   (${AUS_EXAMPLE.length} → ${AUS_RENAMED.length} symbols, same truth)`, [0, -1.85, 0], { lang: 'zxx', size: 'xs', tone: 'light', alpha: fade(local, 18.2, 18.8, 21.4, 21.8) });
    L('cv', `${VAR_CODES[3].v}: ${VAR_CODES[3].c}  variable ${VAR_CODES[3].ok ? '✓' : '✗'}`, [0, 1.5, 0.1], { lang: 'zxx', size: 'xs', tone: 'gold', alpha: fade(local, 22.6, 23.2, end, scene.dur) });
    L('cn', `${NUM_CODES[3].v}: ${NUM_CODES[3].c}  numeral ${NUM_CODES[3].ok ? '✓' : '✗'}`, [0, 0.0, 0.1], { lang: 'zxx', size: 'xs', tone: 'gold', alpha: fade(local, 23.2, 23.8, end, scene.dur) });
    L('shape', 'variable: 108, then 109s · numeral: 102s, then 101', [0, -0.55, 0.1], { size: 'xs', tone: 'light', alpha: fade(local, 26.6, 27.2, end, scene.dur) });
    L('five', B_NOT ? 'five letters: five starting codes (our table)' : '', [0, -0.95, 0.1], { size: 'xs', tone: 'dim', alpha: fade(local, 27.2, 27.8, end, scene.dur) });
  },
};

const LROW = (k) => 2.05 - k * 0.66;
const COLS = Object.freeze([0.5, 1.35, 2.2]);
const link = (x, y, k) => { const r = 0.09; return upto(14).map((j) => { const a = (j / 14) * 6.2832; return k % 2 ? [x + r * 1.5 * Math.cos(a), y, r * Math.sin(a)] : [x + r * 1.5 * Math.cos(a), y + r * Math.sin(a), 0]; }); };
const ledger = {
  props() {
    const out = [{ id: 'slate', kind: 'slab', material: 'stone', ch: 1, pos: [-2.2, 0.4, -0.25], size: [3.6, 4.2, 0.12], g: 500 }];
    LEDGER.forEach((row, k) => {
      const v = verdict(row);
      out.push({ id: `s${k}`, kind: 'text', text: row.s, pos: [-2.2, LROW(k), 0.0], height: 0.3, material: 'chalk', ch: 3 });
      [v.wf, v.true, v.theorem].forEach((ok, c) => out.push({ id: `lamp${k}${c}`, kind: 'spheres', material: ok ? 'gold' : 'stone', ch: 2, points: [[COLS[c], LROW(k), 0]], radius: ok ? 0.13 : 0.08, on: 11.2 + c * 2.2 + k * 0.15, g: 24 }));
      if (v.theorem) out.push({ id: `chain${k}`, kind: 'tubes', material: 'iron', ch: 1, paths: upto(row.proof.length - 1).map((j) => link(2.85 + j * 0.24, LROW(k), j)), thick: 0.022, g: 30 * row.proof.length });
    });
    return out;
  },
  labels(local, L, scene) {
    const end = scene.dur - 0.8;
    ['well formed', 'true', 'theorem'].forEach((h, c) => L(`h${c}`, h, [COLS[c], 2.6 + 0.32 * c, 0], { size: 'xs', tone: 'light', alpha: fade(local, 10.8 + c * 2.2, 11.4 + c * 2.2, end, scene.dur) }));
    LEDGER.forEach((row, k) => { if (row.proof) L(`c${k}`, `${row.proof.length} lines`, [2.85 + row.proof.length * 0.24 + 0.4, LROW(k), 0], { size: 'xs', tone: 'dim', alpha: fade(local, 21.4, 22.0, end, scene.dur) }); });
    L('none', 'true, and no chain yet: it waits for induction', [2.4, LROW(4), 0], { size: 'xs', tone: 'ember', alpha: fade(local, 26.4, 27.0, end, scene.dur) });
    L('atom', 'atom: term = term', [-2.2, 2.75, 0], { size: 'xs', tone: 'gold', alpha: fade(local, 1.0, 1.6, 10.4, 10.8) });
    L('conn', 'kept: ~ ∧ ∨ ⊃ and the fantasy rule   dropped: P, Q, R', [0.6, -1.95, 0], { size: 'xs', tone: 'dim', alpha: fade(local, 5.8, 6.4, 10.4, 10.8) });
    L('point', 'POINT, LINE: capitals against habit', [0.6, -1.65, 0], { size: 'xs', tone: 'dim', alpha: fade(local, 31.4, 32.0, end, scene.dur) });
  },
};

export const CREDIT = Object.freeze({
  text: 'Typographical Number Theory and Interpretation (logic), Wikipedia, CC BY-SA 4.0',
  href: 'https://en.wikipedia.org/wiki/Typographical_Number_Theory',
  note: 'A deep dive of episode 8. Captions and the sorted items are original; every verdict on screen (parses, true, a checked derivation) is computed; "true" of a quantified string means checked over a stated finite range.',
});
export const CAST = Object.freeze([
  ...castOf('numerals'),
  C('a string of TNT, apart from its meaning', 'movable type', 'gold', 'form', 'a TNT string is a shape set by rules; its meaning is a separate reading that may or may not fit', 'type set block by block, the same blocks whatever the words are taken to mean', 'tnt.sort',
    'printed words mean something to every reader; a TNT string means nothing until an interpretation is earned'),
  C('numerals and bracketed sums', 'tally stick', 'wood', 'tally', 'a numeral has one S per unit; 1+2+3 must be written as one of two bracketed strings', 'one notch per thing counted; sticks bound in pairs, one pair inside another', 'tnt.tally',
    'sticks can be counted at a glance; TNT never shortens a numeral, and SSS0 is still not three'),
  C('an austere variable', 'tally stick', 'wood', 'austere', 'every variable is a followed by ticks, as every numeral is S\'s followed by 0', 'a stick with an a cut at its head and one notch per tick', 'tnt.austere',
    'notches on a stick count something; the ticks count nothing, they only keep variables apart'),
  C('a theorem', 'chain', 'iron', 'ledger', 'a string is a theorem when a derivation reaches it line by line from the axioms', 'a chain hangs from its anchor link by link; with no chain, nothing holds the string up', 'tnt.chain',
    'a chain shows its links; whether no derivation exists at all is not something a look can settle'),
]);
export const PROOFS = Object.freeze({
  ...Object.fromEntries(Object.entries(ALL).filter(([id]) => CAST.some((c) => c.proof === id))),
  'tnt.sort': P('of forty items every TNT string parses (as a term or a formula) and no English one does; under + as times, (S0+S0)=SS0 turns false', () => {
    const r = every(SORT, (it) => parsesAsTnt(it.s) === it.tnt || `${it.s} sorted wrong`);
    if (!r.ok) return r;
    const eqs = upto(5).flatMap((a) => upto(3).map((b) => ({ a, b, e: `(${tnt.numeral(a)}+${tnt.numeral(b)})=${tnt.numeral(a + b)}` })));
    const r2 = every(eqs, ({ a, b, e }) => (truthAs(e, false) && truthAs(e, true) === (a * b === a + b)) || 'reading');
    return r2.ok && !truthAs(TNT_SIDE[1], true) ? { ok: true, cases: r.cases + r2.cases } : { ok: false, cases: r.cases, fault: 'the second reading does not break (S0+S0)=SS0' };
  }),
  'tnt.tally': P('a numeral for n has n+1 symbols (n to 40, and 1729), both bracketings of 1+2+3 are different terms naming 6, a to a^(20) are distinct variables, and the term table is right', () => {
    const r = every(upto(40), (n) => tnt.numeral(n).length === n + 1 || 'length');
    if (!r.ok) return r;
    if (tnt.numeral(1729).length !== 1730) return { ok: false, cases: r.cases, fault: '1729' };
    if (LEFT === RIGHT || tnt.value(LEFT) !== 6 || tnt.value(RIGHT) !== 6) return { ok: false, cases: r.cases, fault: 'bracketings' };
    const vs = upto(20).map(austere); if (new Set(vs).size !== 21 || !vs.every((v) => tnt.parseTerm(v).t === 'var')) return { ok: false, cases: r.cases, fault: 'variables' };
    const r2 = every(TERMS, ([s, ok]) => isTerm(s) === ok || `${s}`);
    return r2.ok ? { ok: true, cases: r.cases + 2 + 21 + r2.cases } : r2;
  }),
  'tnt.austere': P('twenty formulas with b to e, renamed into a and ticks, stay well formed, keep their truth over a stated range and use only austere symbols; a to a‴ pass the austere variable test and SSS0 the numeral test, b does not', () => {
    const r = every(AUS_FORMS, (f) => { const g = austerize(f); return (wellFormed(g).ok && holds(g, {}, { base: 12 }) === holds(f, {}, { base: 12 }) && !/[b-e]/.test(g)) || `${f} -> ${g}`; });
    if (!r.ok) return r;
    const v = every([...VAR_CODES, ...NUM_CODES], (x) => x.ok || x.v); if (!v.ok) return v;
    return B_NOT ? { ok: true, cases: r.cases + v.cases + 1 } : { ok: false, cases: r.cases, fault: 'b passes the austere test' };
  }),
  'tnt.chain': P('for the ledger and 20 more atoms, well-formedness is decided by the parser, truth by evaluation, and every chain shown is a derivation the checker accepts, ending in its string', () => {
    const more = upto(19).map((k) => ({ s: `(${tnt.numeral(k % 5)}+${tnt.numeral(k % 3)})=${tnt.numeral((k % 5) + (k % 3) + (k % 2))}` }));
    const r = every(more, (row) => (wellFormed(row.s).ok && holds(row.s) === (more.indexOf(row) % 2 === 0)) || 'atom');
    if (!r.ok) return r;
    const r2 = every(LEDGER, (row) => { const v = verdict(row); if (row.proof && !v.theorem) return 'a chain does not hold'; return !(v.theorem && !v.true) || 'a false theorem'; });
    return r2.ok ? { ok: true, cases: r.cases + r2.cases } : r2;
  }),
});
export const INDEX = indexOf(PLAY);
// ---- what holds them up (ep08-stand-b.js): thin iron rods behind rows of type and sticks, pegs into the tablet ---------
const BACK = 0.026; // a rod's axis this far behind the back face of what it holds
/** Two rods behind a column of pieces, from a little up the top one down to the floor (they touch every piece in front). */
const backRods = (id, top, xs, zBack, o = {}) => { const b = bounds(top); return xs.map((x, i) => rod(`${id}-rod${'LR'[i] ?? i}`, [x, b.lo[1] + Math.min(0.3, (b.hi[1] - b.lo[1]) * 0.4), zBack - BACK], top, o)); };
const BRACKET_WHY = 'a thread loop drawn round the sticks it groups, as a bracket groups a sum';
const formStood = stand(form, (ps, local, key) => { const m = byId(ps);
  if (key.endsWith(':form')) { const t0 = ps.filter((p) => p.id.startsWith('t0-') && p.kind === 'slab'); const xs = [t0[0].pos[0], t0.at(-1).pos[0]];
    return [...legs('form-pane', m.get('pane'), { back: true, spread: 0.36 }), ...backRods('form-type', t0[0], xs, -0.12)]; }
  const row = ps.filter((p) => p.id.startsWith('two-') && p.kind === 'slab');
  return [pin('form-two-a', row[1]), pin('form-two-b', row.at(-2)), ...legs('form-paneA', m.get('paneA'), { back: true, spread: 0.36 }), ...legs('form-paneB', m.get('paneB'), { back: true, spread: 0.36 })]; });
const tallyStood = { ...tally, props: (local, key) => stand(tally, (ps) => { const m = byId(ps);
  if (key.endsWith(':sticks')) return backRods('tally-sticks', m.get('tally-s0-wood'), [-1.35, -0.85], -0.1);
  if (key.endsWith(':brackets')) return ['1', '2', '3'].map((k) => { const w = m.get(`tally-L${k}-wood`); return rod(`tally-L${k}-rod`, [(w.a[0] + w.b[0]) / 2, w.a[1], -0.1 - BACK], w); });
  const w = m.get('tally-long-wood'); return [rod('tally-long-rodL', [-3.9, w.a[1], -0.1 - BACK], w), rod('tally-long-rodR', [3.4, w.a[1], -0.1 - BACK], w)]; })
  .props(local, key).map((p) => (/^[LR]tw$/.test(p.id) ? floated(p, BRACKET_WHY) : p)) };
const austereStood = stand(austereScene, (ps, local, key) => { const m = byId(ps);
  if (key.endsWith(':letters')) return [...backRods('austere-letters', m.get('L00'), [-3.5, -3.3], -0.12), ...backRods('austere-sticks', m.get('austere-v0-wood'), [0.65, 0.95], -0.09), ...backRods('austere-type', m.get('v0a0'), [0.1], -0.12)];
  // the tablet stands on rods behind it; each stick and the 0 hang on a short peg from its face
  const tab = m.get('tab'); const face = tab.pos[2] + tab.size[2] / 2 - 0.01;
  const peg = (id, x, y, back, holder) => rail(`austere-${id}-peg`, [x, y, face], [x, y, back], holder);
  return [...legs('austere-tab', tab, { back: true, spread: 0.36 }), peg('cv', 0.0, 2.1, -0.09, m.get('austere-cv-wood')), peg('cn', -0.25, 0.6, -0.09, m.get('austere-cn-wood')), peg('cz', 1.0, 0.6, -0.12, m.get('cz0'))]; });
// a rod behind each column of lamps, and one behind the first link of the chains
const ledgerStood = stand(ledger, (ps) => { const lamps = ps.filter((p) => p.id.startsWith('lamp')); const out = [];
  COLS.forEach((x, c) => { const top = lamps.find((p) => p.id === `lamp0${c}`); out.push(rod(`ledger-col${c}-rod`, [x, LROW(0) + 0.1, -0.13 - BACK], top)); });
  const chains = ps.filter((p) => p.id.startsWith('chain')); if (chains.length) out.push(rod('ledger-chains-rod', [2.85, LROW(Number(chains[0].id.slice(5))) + 0.05, -0.05], chains[0]));
  return out; });
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ glyph, n, play: PLAY, credit: CREDIT, own: { form: formStood, tally: tallyStood, austere: austereStood, ledger: ledgerStood } });

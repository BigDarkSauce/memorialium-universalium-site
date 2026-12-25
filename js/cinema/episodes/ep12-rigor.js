/**
 * The rigor of episode 12's metaphors (pure; docs/rebuild/cinema/02-MATTER.md): each cast part names a proof here, a
 * computation over many cases that what the thing does on screen is what the idea does. The film draws with the same
 * functions (factorsOf for the stacks and beams, holes for the card, isProofPair for whether the key turns, knots for the
 * cords), so what is checked is what is shown.
 *
 *   PROOFS: { 'godelnum.*': { says, run() -> { ok, cases, fault? } } }
 */
import { godel, miu } from '../../core/geb/index.js';
import { numberOf, arith, miuNumbers, isProofPair, proofNumber, holes, knots, readKnots, MIU_DIGITS } from '../../core/geb/godelnum-cinema.js';
import { factorsOf, KEYS } from './ep12-forms.js';

const every = (cases, test) => {
  for (const c of cases) { const r = test(c); if (r !== true) return { ok: false, cases: cases.length, fault: `${JSON.stringify(c)}: ${r}` }; }
  return { ok: true, cases: cases.length };
};
const P = (says, run, exhaustive = null) => Object.freeze({ says, run, ...(exhaustive ? { exhaustive: Object.freeze(exhaustive) } : {}) });

const SYMBOLS = Object.keys(godel.TNT_CODES);
/** Every TNT string of one to three symbols (4368 of them). */
const TNT_3 = (() => { const out = [...SYMBOLS]; for (const a of SYMBOLS) for (const b of SYMBOLS) { out.push(a + b); for (const c of SYMBOLS) out.push(a + b + c); } return out; })();
const MIU_6 = (() => { const out = []; for (const l of miu.layers(miu.AXIOM, 7)) out.push(...l); return out; })();
/** Every theorem within four steps, with the derivation that first reached it (breadth first). */
const DERIV_4 = (() => {
  const back = new Map([['MI', null]]); let layer = ['MI'];
  for (let d = 0; d < 4; d += 1) { const next = []; for (const s of layer) for (const st of miu.successors(s)) if (!back.has(st.result)) { back.set(st.result, s); next.push(st.result); } layer = next; }
  const path = (s) => { const out = []; for (let x = s; x !== null; x = back.get(x)) out.unshift(x); return out; };
  return new Map([...back.keys()].map((s) => [s, path(s)]));
})();
const MIU_4 = [...DERIV_4.keys()];
const enc = (s) => godel.encode([...s], godel.TNT_CODES);
const ones = (n) => [...String(n)].filter((d) => d === '1').length;

export const PROOFS = Object.freeze({
  'godelnum.type': P('every one of the sixteen symbols has its own positive code, and the type the film sets shows that code', () => {
    const codes = Object.values(godel.TNT_CODES);
    if (new Set(codes).size !== codes.length) return { ok: false, cases: codes.length, fault: 'two symbols share a code' };
    return every(SYMBOLS, (ch) => (factorsOf(ch)[0].code === godel.TNT_CODES[ch] && godel.TNT_CODES[ch] >= 1) || 'code not shown');
  }, { cases: 16, domain: 'the sixteen symbols of our code table' }),
  'godelnum.crucible': P('the product of the stacked prime powers is the Gödel number, and no two strings of up to three symbols share one', () => {
    const seen = new Map();
    return every(TNT_3, (s) => {
      const product = factorsOf(s).reduce((a, f) => a * BigInt(f.prime) ** BigInt(f.code), 1n);
      const n = enc(s);
      if (product !== n) return 'stacks disagree with encode';
      if (seen.has(n)) return `shares ${n} with ${seen.get(n)}`;
      seen.set(n, s); return true;
    });
  }),
  'godelnum.prism': P('factoring the number gives back every symbol in its own place, one prime per place', () => every(TNT_3, (s) => {
    const n = enc(s); const e = godel.exponents(n); const back = godel.decode(n, godel.TNT_CODES).join('');
    return (back === s && e.length === [...s].length && e.every((x, i) => x === factorsOf(s)[i].code)) || `gives back ${back}`;
  })),
  'godelnum.card': P('holes are the digits, and each of the four rules, done only with division, remainder and powers of ten, makes exactly the numbers of the strings the rule makes', () => every(MIU_6, (s) => {
    if (!holes(s).every((x, i) => x === MIU_DIGITS[s[i]]) || BigInt(holes(s).join('')) !== numberOf(s)) return 'holes disagree';
    const byString = [...new Set(miu.successors(s).map((st) => String(numberOf(st.result))))].sort();
    const byNumber = arith(numberOf(s)).map((a) => String(a.result)).sort();
    if (byString.join() !== byNumber.join()) return `strings ${byString} numbers ${byNumber}`;
    return (!s.endsWith('I') || arith(numberOf(s)).some((a) => a.rule === 1 && a.result === numberOf(s) * 10n)) || 'rule one is not times ten';
  })),
  'godelnum.key': P('the proof-number of every derivation fits its own theorem and no other, the forged key fits nothing, and every test ends within a known number of checks', () => {
    const cases = MIU_4.filter((s) => s !== 'MI');
    const r = every(cases, (s) => {
      const lines = DERIV_4.get(s); const m = proofNumber(lines); const t = isProofPair(m, numberOf(s));
      if (!t.ok) return `its own derivation does not fit: ${t.fault}`;
      if (t.checks > 2 + lines.length * 10) return `unbounded: ${t.checks}`;
      return cases.every((o) => o === s || !isProofPair(m, numberOf(o)).ok) || 'fits another theorem';
    });
    if (!r.ok) return r;
    const right = proofNumber(KEYS.right); const forged = proofNumber(KEYS.forged);
    if (!isProofPair(right, numberOf('MIIU')).ok || MIU_6.some((t) => isProofPair(forged, numberOf(t)).ok)) return { ok: false, cases: r.cases, fault: 'the film\'s keys' };
    return { ok: true, cases: r.cases + 2 };
  }),
  'godelnum.knot': P('the numbers reached from 31 by arithmetic are exactly the numbers of the theorems; none has a count of 1-digits divisible by three, so 30 is never among them; the knots read back each number', () => {
    const made = miuNumbers(6); const nums = new Set(MIU_6.map((s) => numberOf(s)));
    if (made.size !== nums.size || [...made].some((x) => !nums.has(x))) return { ok: false, cases: made.size, fault: 'arithmetic and the game disagree' };
    if (made.has(30n)) return { ok: false, cases: made.size, fault: '30 was made' };
    return every([...made].map(String), (x) => (ones(x) % 3 !== 0 && readKnots(knots(BigInt(x))) === BigInt(x)) || 'misread or a multiple of three');
  }),
  'godelnum.re': P('the list from 31 only grows, every number in it passes the 1-digit test, MU\'s 30 fails it, and every string name decodes back', () => {
    const sizes = [1, 2, 3, 4, 5, 6].map((d) => miuNumbers(d).size);
    if (!sizes.every((x, i) => i === 0 || x > sizes[i - 1])) return { ok: false, cases: sizes.length, fault: `sizes ${sizes}` };
    const made = [...miuNumbers(6)];
    const r = every(made.map(String), (x) => (ones(x) % 3 !== 0 && numberOf(miu.fromNumber(BigInt(x))) === BigInt(x)) || 'fails the test or the decoding');
    return r.ok && ones('30') % 3 === 0 ? { ok: true, cases: r.cases + sizes.length } : r;
  }),
});

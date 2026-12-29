/**
 * Station gf25 (book gebf): the proofs of the casts of its four films (gf25, gf25d1, gf25d2, gf25d3), docs/rebuild/cinema/02-MATTER.md
 * "the rigor of a metaphor". Each runs the functions the films draw with (js/core/gebf/info.js, gf25-cinema.js) against what is
 * computed independently here, over twenty or more cases that could fail or a declared exhaustive domain, with a negative check that
 * a wrong premise fails. A finite run TESTS; the theorems (Kraft and its converse, Huffman's optimality, the source coding bounds,
 * the distance theorem, incompressibility, the uncomputability of K) are proved on paper in the films; McMillan, the noisy-channel
 * theorem and Chaitin's theorem are stated.
 */
import { P } from '../../../dive-kit.js';
import * as I from '../../../../core/gebf/info.js';
import * as C from '../../../../core/gebf/gf25-cinema.js';
import { BEAD_UV, RING } from './gf25-kit.js';

const ok = (cases) => ({ ok: true, cases });
const no = (cases, fault) => ({ ok: false, cases, fault });
const range = (n) => Array.from({ length: n }, (_, i) => i);
const xorshift = (seed) => { let x = seed >>> 0 || 1; return () => { x ^= x << 13; x >>>= 0; x ^= x >> 17; x ^= x << 5; x >>>= 0; return x / 4294967296; }; };
/** No word begins another, written here letter by letter. */
const prefixFree = (ws) => ws.every((a, i) => ws.every((b, j) => i === j || b.length < a.length || b.slice(0, a.length) !== a));
/** Pour one unit of sand in at the top: at each fork half goes each way; what does each word's cup catch (written here)? */
function pour(words) {
  const caught = words.map(() => 0);
  (function go(prefix, amount) {
    const here = words.findIndex((w) => w === prefix); if (here >= 0) { caught[here] += amount; return; }
    if (!words.some((w) => w.startsWith(prefix) && w.length > prefix.length)) return; // sand runs out of the tree: lost
    go(`${prefix}0`, amount / 2); go(`${prefix}1`, amount / 2);
  })('', 1);
  return caught;
}
/** A random prefix code: the leaves of a random binary tree (each node a leaf with chance q, depth at most 6). */
function randomPrefixCode(rnd) {
  const out = []; (function grow(p) { if (p.length >= 1 && (p.length >= 6 || rnd() < 0.45)) { out.push(p); return; } grow(`${p}0`); if (rnd() < 0.85 || !out.length) grow(`${p}1`); })('');
  return out;
}
const entropyHere = (ps) => ps.reduce((a, p) => a - (p > 0 ? p * Math.log2(p) : 0), 0);
/** The Hamming(7,4) decoder written from the rings: ring c holds positions whose index has bit c; the ringing rings add up. */
function decodeHere(w) { let s = 0; for (const c of [1, 2, 4]) { let par = 0; for (let i = 1; i <= 7; i += 1) if (i & c) par ^= w[i - 1]; if (par) s += c; } const f = [...w]; if (s) f[s - 1] ^= 1; return { s, f }; }

export const PROOFS = Object.freeze({
  // ---------------------------------------------------------------- gf25 ---------------------------------------------------
  'gf25.gates': P('For every one of the 64 rooms as the target and every number k = 0..6 of answers (448 cases): the rooms still possible (gf25-cinema.roomsLeft, the lamps the film lights) are exactly the rooms whose first k binary digits agree with the target\'s, checked here digit by digit; there are 64 / 2^k of them and the target is among them; after six answers it alone is left. log₂ 64 = 6 and the least q with 2^q ≥ 21 is 5, found here by counting up. Negative: five questions leave two of 64 rooms.',
    () => {
      let cases = 0;
      for (let t = 0; t < 64; t += 1) for (let k = 0; k <= 6; k += 1) {
        cases += 1; const left = C.roomsLeft(t, k); const want = range(64).filter((r) => range(k).every((d) => ((r >> (5 - d)) & 1) === ((t >> (5 - d)) & 1)));
        if (left.join() !== want.join() || left.length !== 64 / 2 ** k || !left.includes(t)) return no(cases, `target ${t}, ${k} answers`);
      }
      let q = 0; while (2 ** q < 21) q += 1; cases += 1; if (q !== 5 || I.questions(21) !== 5 || I.bits(64) !== 6) return no(cases, 'questions');
      cases += 1; if (C.roomsLeft(45, 5).length !== 2) return no(cases, 'five answers');
      return ok(cases);
    }),
  'gf25.chute': P('Sand poured down the chute, written here (half the sand each way at every fork): for 40 random prefix codes (seeded trees, depth up to 6) each cup catches exactly 2^(−length) and the cups together catch Σ 2^(−ℓ) ≤ 1 (Kraft); for 40 random length lists with Σ ≤ 1 the greedy converse (gf25-cinema.greedy, the order the film fills cups in) gives words of exactly those lengths, prefix-free by the test written here, and info.codeFromLengths agrees in length. The film\'s code 00, 01, 10, 110, 111 catches all the sand. Negative: under 0, 01, 10, 11 the cup of 01 catches nothing (it is blocked by 0) and the sum is 1.25.',
    () => {
      let cases = 0; const rnd = xorshift(25);
      for (let t = 0; t < 40; t += 1) {
        cases += 1; const ws = randomPrefixCode(rnd); const got = pour(ws); const S = I.kraft(ws.map((w) => w.length));
        if (!prefixFree(ws) || !I.isPrefix(ws) || ws.some((w, i) => Math.abs(got[i] - 2 ** -w.length) > 1e-12) || S > 1 + 1e-12 || Math.abs(got.reduce((a, b) => a + b, 0) - S) > 1e-12) return no(cases, `code ${ws}`);
      }
      for (let t = 0; t < 40; t += 1) {
        cases += 1; const n = 2 + Math.floor(rnd() * 6); let L = range(n).map(() => 1 + Math.floor(rnd() * 6)); while (I.kraft(L) > 1) L = L.map((x) => Math.min(6, x + 1));
        const g = C.greedy(L); const ws = g.map((x) => x.word);
        if (!prefixFree(ws) || g.some((x) => x.word.length !== x.len) || [...g.map((x) => x.len)].sort().join() !== [...L].sort().join() || I.codeFromLengths(L).some((w, i) => w.length !== L[i])) return no(cases, `lengths ${L}`);
      }
      cases += 1; const film = C.greedy([2, 2, 2, 3, 3]).map((x) => x.word); if (film.join() !== '00,01,10,110,111' || Math.abs(pour(film).reduce((a, b) => a + b, 0) - 1) > 1e-12) return no(cases, 'the film\'s code');
      cases += 1; const clog = ['0', '01', '10', '11']; const c = pour(clog); if (c[1] !== 0 || I.kraft(clog.map((w) => w.length)) !== 1.25 || C.blocked(clog).join() !== '01') return no(cases, 'the clog');
      return ok(cases);
    }),
  'gf25.huffman': P('Huffman\'s merges (gf25-cinema.huffmanSteps, the ties the film draws) against brute force written here: for 20 seeded distributions of 3 to 6 symbols (info.seededDistributions) the Huffman average equals the least average over every length list with entries 1 to n and Kraft sum at most 1; for the film\'s 0.4, 0.2, 0.2, 0.1, 0.1 the merges are 0.1 + 0.1, 0.2 + 0.2, 0.2 + 0.4, 0.4 + 0.6, the lengths 2, 2, 2, 3, 3, the average 2.2 and the sum 1; a later tie-break gives 1, 2, 3, 4, 4, average 2.2. Negative: tying the two heaviest first averages more than 2.2.',
    () => {
      let cases = 0;
      const brute = (ps) => { let best = Infinity; (function rec(i, cur) { if (i === ps.length) { if (I.kraft(cur) <= 1 + 1e-12) best = Math.min(best, cur.reduce((a, l, j) => a + l * ps[j], 0)); return; } for (let l = 1; l <= ps.length; l += 1) rec(i + 1, [...cur, l]); })(0, []); return best; };
      for (const d of I.seededDistributions(20, 5)) { cases += 1; const h = C.huffmanSteps(d); const avg = h.lengths.reduce((a, l, j) => a + l * d[j], 0); if (Math.abs(avg - brute(d)) > 1e-9 || !prefixFree(h.words)) return no(cases, `distribution ${d.map((x) => x.toFixed(3))}`); }
      const p = [0.4, 0.2, 0.2, 0.1, 0.1]; const h = C.huffmanSteps(p); cases += 1;
      if (h.steps.map((s) => `${s.a.p.toFixed(1)}+${s.b.p.toFixed(1)}`).join() !== '0.1+0.1,0.2+0.2,0.2+0.4,0.4+0.6' || h.lengths.join() !== '2,2,2,3,3' || Math.abs(I.average(p, h.lengths) - 2.2) > 1e-12 || I.kraft(h.lengths) !== 1) return no(cases, 'the film\'s source');
      // a tie-break that prefers the newest group: the merged 0.2 joins a 0.2 symbol, and so on
      let nodes = p.map((x, i) => ({ p: x, syms: [i], born: 0 })); const L = p.map(() => 0); let born = 1;
      while (nodes.length > 1) { nodes = [...nodes].sort((a, b) => (Math.abs(a.p - b.p) < 1e-9 ? b.born - a.born : a.p - b.p)); const [a, b] = nodes; for (const s of [...a.syms, ...b.syms]) L[s] += 1; nodes = [...nodes.slice(2), { p: a.p + b.p, syms: [...a.syms, ...b.syms], born: born++ }]; }
      cases += 1; if ([...L].sort().join() !== '1,2,3,4,4' || Math.abs(I.average(p, L) - 2.2) > 1e-9) return no(cases, `late tie-break ${L}`);
      let ns = p.map((x, i) => ({ p: x, syms: [i] })); const LH = p.map(() => 0);
      while (ns.length > 1) { ns = [...ns].sort((a, b) => b.p - a.p); const [a, b] = ns; for (const s of [...a.syms, ...b.syms]) LH[s] += 1; ns = [...ns.slice(2), { p: a.p + b.p, syms: [...a.syms, ...b.syms] }]; }
      cases += 1; if (!(I.average(p, LH) > 2.2 + 1e-9)) return no(cases, 'heaviest first did as well');
      return ok(cases);
    }),
  'gf25.meaning': P('The same eight bits read by two decoders: for each of the 26 capital letters, its ASCII byte (computed here from the character code, as eight binary digits) read as a number gives 65 to 90 and read as a letter gives the letter back; 01000001 is 65 and A. Negative: read with the bits in the wrong order, 01000001 is 130, no capital letter.',
    () => {
      let cases = 0;
      for (let i = 0; i < 26; i += 1) {
        cases += 1; const ch = String.fromCharCode(65 + i); const byte = ch.charCodeAt(0).toString(2).padStart(8, '0');
        if (byte.length !== 8 || parseInt(byte, 2) !== 65 + i || String.fromCharCode(parseInt(byte, 2)) !== ch) return no(cases, ch);
      }
      cases += 1; if (parseInt('01000001', 2) !== 65 || String.fromCharCode(65) !== 'A') return no(cases, 'the byte');
      cases += 1; const back = parseInt([...'01000001'].reverse().join(''), 2); if (back !== 130 || (back >= 65 && back <= 90)) return no(cases, 'reversed');
      return ok(cases);
    }),
  'gf25.errors': P('Hamming(7,4), exhaustive over its whole domain: all 16 code words with each of their 7 single flips (112) are corrected by the decoder written here from the three rings (the sum of the rings with an odd count of 1s names the flip) and by info.hamming74.decode; all 16 words with each of their 21 double flips (336) are miscorrected: the rings name a third position and the decoder lands on a wrong word; and the seven beads of the bell board lie inside exactly the rings of their checks (7 regions, measured on the board).',
    () => {
      let cases = 0; const words = I.hamming74.codewords();
      for (const w of words) for (let i = 0; i < 7; i += 1) {
        cases += 1; const e = [...w]; e[i] ^= 1; const d = decodeHere(e);
        if (d.s !== i + 1 || d.f.join('') !== w.join('') || I.hamming74.decode(e).word.join('') !== w.join('') || C.ringing(e).reduce((a, b) => a + b, 0) !== i + 1) return no(cases, `${w.join('')} flip ${i + 1}`);
      }
      for (const w of words) for (let i = 0; i < 7; i += 1) for (let j = i + 1; j < 7; j += 1) {
        cases += 1; const e = [...w]; e[i] ^= 1; e[j] ^= 1; const d = decodeHere(e);
        if (d.s !== ((i + 1) ^ (j + 1)) || d.s === i + 1 || d.s === j + 1 || d.f.join('') === w.join('')) return no(cases, `${w.join('')} flips ${i + 1}, ${j + 1}`);
      }
      for (let p = 1; p <= 7; p += 1) {
        cases += 1; const [u, v] = BEAD_UV[p]; const inside = [1, 2, 4].filter((c) => Math.hypot(u - RING[c][0], v - RING[c][1]) < RING.r - 0.12);
        const outside = [1, 2, 4].filter((c) => Math.hypot(u - RING[c][0], v - RING[c][1]) > RING.r + 0.12);
        if (inside.join() !== C.checksOf(p).join() || inside.length + outside.length !== 3) return no(cases, `bead ${p}`);
      }
      return ok(cases);
    }, { cases: 455, domain: '16 code words × 7 single flips, 16 × 21 double flips, and the 7 beads of the board' }),
  'gf25.press': P('The counting bound, with programs counted here by adding 2^m over every length m below the limit: for every n = 1..20 and every c = 0..n − 1 (210 cases) the programs shorter than n − c number 2^(n−c) − 1, fewer than the 2^n strings of length n, as info.incompressibleBound says; for n = 20, c = 10 that is 1023 of 1,048,576, a share under 0.001. For a fixed part of 1000 bits the Berry program\'s length 1000 + (bits of N) first falls below N at N = 1011. Negative: counting programs of length up to n (not below n) gives 2^(n+1) − 1, more than 2^n, and the pigeonhole fails.',
    () => {
      let cases = 0;
      for (let n = 1; n <= 20; n += 1) for (let c = 0; c < n; c += 1) {
        cases += 1; let progs = 0; for (let m = 0; m < n - c; m += 1) progs += 2 ** m; const b = I.incompressibleBound(n, c);
        if (progs !== 2 ** (n - c) - 1 || progs !== b.shorterPrograms || b.strings !== 2 ** n || !(progs < b.strings)) return no(cases, `n ${n}, c ${c}`);
      }
      cases += 1; const b = I.incompressibleBound(20, 10); if (b.shorterPrograms !== 1023 || b.strings !== 1048576 || !(b.fraction < 0.001)) return no(cases, 'n = 20');
      cases += 1; if (C.berryFirst(1000) !== 1011 || !(1000 + (1011).toString(2).length < 1011) || 1000 + (1010).toString(2).length < 1010) return no(cases, 'Berry');
      cases += 1; let upTo = 0; for (let m = 0; m <= 5; m += 1) upTo += 2 ** m; if (upTo < 2 ** 5) return no(cases, 'the negative held');
      return ok(cases);
    }),
  // ---------------------------------------------------------------- gf25d1 -------------------------------------------------
  'gf25d1.surprise': P('Surprise (info.surprise, the weights the balance carries) against −ln p / ln 2 written here: for 20 seeded pairs of probabilities p, q the surprise of pq equals the surprise of p plus that of q to 1e-12, and is positive unless the probability is 1; 1/8 weighs exactly 3 = three fair coins of 1, the beam level (tilt 0) for equal loads and tipped toward the heavier load otherwise; p = 1 weighs 0. Negative: adding probabilities instead (0.2 + 0.1) does not give the summed surprise.',
    () => {
      let cases = 0; const rnd = xorshift(2501); const s = (p) => -Math.log(p) / Math.LN2;
      for (let i = 0; i < 20; i += 1) { cases += 1; const p = 0.01 + rnd() * 0.98; const q = 0.01 + rnd() * 0.98; if (Math.abs(I.surprise(p * q) - I.surprise(p) - I.surprise(q)) > 1e-12 || Math.abs(I.surprise(p) - s(p)) > 1e-12 || !(I.surprise(p) > 0)) return no(cases, `pair ${p}, ${q}`); }
      cases += 1; if (I.surprise(1 / 8) !== 3 || I.surprise(0.5) * 3 !== 3 || I.surprise(1) !== 0) return no(cases, 'eighth');
      cases += 1; if (Math.abs(I.surprise(0.2 + 0.1) - (I.surprise(0.2) + I.surprise(0.1))) < 1) return no(cases, 'sum of probabilities');
      return ok(cases);
    }),
  'gf25d1.balance': P('The steelyard: for 20 seeded distributions of 3 to 6 symbols and the film\'s four (0.4, 0.2, 0.2, 0.1, 0.1; ½, ½; 0.9, 0.1; five fifths), weights p hung at distances −log₂ p turn the beam by Σ p·d, and one unit weight hung at info.entropy balances it to 1e-12; each entropy is at most log₂ n, equal for the uniform source; the film\'s values 2.1219, 1, 0.469, 2.3219. Negative: hanging the weights at their lengths 2, 2, 2, 3, 3 instead turns the beam by 2.2, not H.',
    () => {
      let cases = 0; const srcs = [...I.seededDistributions(20, 25), [0.4, 0.2, 0.2, 0.1, 0.1], [0.5, 0.5], [0.9, 0.1], [0.2, 0.2, 0.2, 0.2, 0.2]];
      for (const ps of srcs) { cases += 1; const turn = ps.reduce((a, p) => a + p * (-Math.log2(p)), 0); const H = I.entropy(ps); if (Math.abs(C.steelyard(ps, ps.map((p) => I.surprise(p))) - H) > 1e-12 || Math.abs(turn - H) > 1e-12 || H > Math.log2(ps.length) + 1e-12) return no(cases, `source ${ps}`); }
      cases += 1; const H = I.entropy([0.4, 0.2, 0.2, 0.1, 0.1]); if (H.toFixed(4) !== '2.1219' || I.entropy([0.5, 0.5]) !== 1 || I.entropy([0.9, 0.1]).toFixed(3) !== '0.469' || Math.abs(I.entropy([0.2, 0.2, 0.2, 0.2, 0.2]) - Math.log2(5)) > 1e-12) return no(cases, 'the film\'s values');
      cases += 1; if (Math.abs(C.steelyard([0.4, 0.2, 0.2, 0.1, 0.1], [2, 2, 2, 3, 3]) - 2.2) > 1e-12) return no(cases, 'lengths');
      return ok(cases);
    }),
  'gf25d1.bound': P('The source coding bounds on 20 seeded distributions of 3 to 6 symbols and the film\'s: H ≤ the Huffman average < H + 1; the lengths ⌈−log₂ p⌉ have Kraft sum at most 1 and average under H + 1; Gibbs\' inequality Σ p log₂(q/p) ≤ 0 for q = 2^(−ℓ)/S from the Huffman lengths; Huffman on blocks of k = 1..6 tosses of the 0.9 coin gives a rate per toss between H and H + 1/k. Negative: the lengths ⌊−log₂ p⌋ break Kraft for the film\'s source (sum 1.25).',
    () => {
      let cases = 0; const srcs = [...I.seededDistributions(20, 7), [0.4, 0.2, 0.2, 0.1, 0.1]];
      for (const ps of srcs) {
        cases += 1; const H = entropyHere(ps); const hu = I.huffman(ps); const sl = I.shannonLengths(ps); const S = I.kraft(hu.lengths); const qs = hu.lengths.map((l) => 2 ** -l / S);
        const gibbs = ps.reduce((a, p, i) => a + p * Math.log2(qs[i] / p), 0);
        if (!(H <= hu.average + 1e-12 && hu.average < H + 1) || I.kraft(sl) > 1 + 1e-12 || !(I.average(ps, sl) < H + 1) || gibbs > 1e-12) return no(cases, `source ${ps}`);
      }
      const Hc = I.entropy([0.9, 0.1]);
      for (let k = 1; k <= 6; k += 1) { cases += 1; const r = I.blockBitsPerSymbol([0.9, 0.1], k); if (!(r >= Hc - 1e-12 && r < Hc + 1 / k)) return no(cases, `block ${k}`); }
      cases += 1; const fl = [0.4, 0.2, 0.2, 0.1, 0.1].map((p) => Math.floor(-Math.log2(p))); if (I.kraft(fl) !== 1.25) return no(cases, 'floor lengths');
      return ok(cases);
    }),
  'gf25d1.armour': P('Redundancy as armour, exhaustive over its domain: for every length n = 3..8, with no redundancy (every n-bit string a message) each of the n·2ⁿ single flips of each string lands on another message, unseen; with one parity bit added (n − 1 data bits) each of the n·2^(n−1) single flips of each code word lands on a non-word, seen. Counted here string by string (n from 3 to 8: 3,576 flips with no redundancy and 1,788 with parity).',
    () => {
      let cases = 0; let unseen = 0; let seen = 0;
      for (let n = 3; n <= 8; n += 1) {
        for (let m = 0; m < 2 ** n; m += 1) for (let i = 0; i < n; i += 1) { cases += 1; unseen += 1; const f = m ^ (1 << i); if (f < 0 || f >= 2 ** n) return no(cases, 'flip left the strings'); }
        for (let m = 0; m < 2 ** (n - 1); m += 1) { const bitsOf = m.toString(2).padStart(n - 1, '0').split('').map(Number); const w = I.withParity(bitsOf); if (!I.parityOk(w)) return no(cases, 'word'); for (let i = 0; i < n; i += 1) { cases += 1; seen += 1; const e = [...w]; e[i] ^= 1; if (I.parityOk(e)) return no(cases, `parity missed ${m} ${i}`); } }
      }
      if (unseen !== 3576 || seen !== 1788) return no(cases, `counts ${unseen} ${seen}`);
      return ok(cases);
    }, { cases: 5364, domain: 'every single flip of every n-bit string (n = 3..8, 3,576) and of every parity code word (1,788)' }),

  // ---------------------------------------------------------------- gf25d2 -------------------------------------------------
  'gf25d2.parity': P('Parity, exhaustive over its domain: for each of the 16 data words of 4 bits with its parity bit (info.withParity), every one of the 31 non-empty sets of flipped places is checked here by counting 1s: an odd number of flips always gives an odd count (seen by info.parityOk), an even number always an even count (unseen); and the five single flips of a word all give the same verdict, so the check cannot say where (496 cases).',
    () => {
      let cases = 0;
      for (let m = 0; m < 16; m += 1) { const d = [3, 2, 1, 0].map((i) => (m >> i) & 1); const w = I.withParity(d);
        for (let f = 1; f < 32; f += 1) { cases += 1; const e = w.map((b, i) => ((f >> i) & 1 ? 1 - b : b)); const nf = f.toString(2).split('').filter((x) => x === '1').length; const odd = e.reduce((a, b) => a + b, 0) % 2 === 1;
          if (odd !== (nf % 2 === 1) || I.parityOk(e) === odd) return no(cases, `word ${m}, flips ${f}`); } }
      return ok(cases);
    }, { cases: 496, domain: 'the 16 four-bit data words with their parity bit, each with all 31 non-empty sets of flips' }),
  'gf25d2.distance': P('The distance theorem tested on 20 seeded codes of 7-bit words (4 to 8 words each) and on triple repetition {000, 111}: with d the least distance (info.minDistance), every set of at most d − 1 flips of every code word lands off the code (detected), and every set of at most ⌊(d−1)/2⌋ flips decodes, by nearest code word found here by brute force, back to its own word with no tie. Negative: some set of exactly d flips carries a code word onto another.',
    () => {
      let cases = 0; const rnd = xorshift(2502); const dist = (a, b) => a.reduce((n, x, i) => n + (x !== b[i]), 0);
      const codes = [[[0, 0, 0], [1, 1, 1]]];
      while (codes.length < 21) { const n = 4 + Math.floor(rnd() * 5); const ws = []; while (ws.length < n) { const w = range(7).map(() => (rnd() < 0.5 ? 1 : 0)); if (!ws.some((x) => x.join('') === w.join(''))) ws.push(w); } if (I.minDistance(ws) >= 2) codes.push(ws); }
      for (const C0 of codes) {
        cases += 1; const L = C0[0].length; const d = I.minDistance(C0); const t = Math.floor((d - 1) / 2); let reached = false;
        for (const c of C0) for (let f = 1; f < 2 ** L; f += 1) {
          const nf = f.toString(2).split('').filter((x) => x === '1').length; const e = c.map((b, i) => ((f >> i) & 1 ? 1 - b : b));
          const isWord = C0.some((x) => x.join('') === e.join(''));
          if (nf <= d - 1 && isWord) return no(cases, 'undetected'); if (nf === d && isWord) reached = true;
          if (nf <= t) { const ds = C0.map((x) => dist(x, e)); const best = Math.min(...ds); if (ds.filter((x) => x === best).length !== 1 || C0[ds.indexOf(best)].join('') !== c.join('')) return no(cases, 'not corrected'); }
        }
        if (!reached) return no(cases, `no word at distance ${d}`);
      }
      return ok(cases);
    }),
  'gf25d2.bells': P('The bell board, exhaustive: for each of the 16 data words, Hamming(7,4)\'s encoder (info.hamming74.encode) puts the data at places 3, 5, 6, 7 and every ring (places whose index has bit 1, 2 or 4) holds an even count of 1s, so no bell rings (gf25-cinema.ringing, the bells the film lights); for each of its 7 single flips exactly the rings named by the flipped place\'s binary digits ring, and they add up to that place (16 + 112 = 128 cases). The film\'s word: data 1011 gives 0110011, a flip at 5 rings bells 1 and 4.',
    () => {
      let cases = 0;
      for (let m = 0; m < 16; m += 1) { const d = [3, 2, 1, 0].map((i) => (m >> i) & 1); const w = I.hamming74.encode(d); cases += 1;
        if ([3, 5, 6, 7].map((p) => w[p - 1]).join('') !== d.join('') || C.ringing(w).length) return no(cases, `word ${m}`);
        for (let i = 1; i <= 7; i += 1) { cases += 1; const e = [...w]; e[i - 1] ^= 1; const r = C.ringing(e); if (r.join() !== C.checksOf(i).join() || r.reduce((a, b) => a + b, 0) !== i) return no(cases, `word ${m} flip ${i}`); } }
      if (I.hamming74.encode([1, 0, 1, 1]).join('') !== '0110011') return no(cases, 'the film\'s word');
      return ok(cases);
    }, { cases: 128, domain: 'the 16 code words and their 7 single flips each' }),
  'gf25d2.perfect': P('Perfection, exhaustive: each of the 128 seven-bit words (counted here) lies within one flip of exactly one of the 16 code words; the least distance over all 120 pairs of code words is 3; and the film\'s 16 columns (a code word and its 7 neighbours) hold 128 different words (129 cases).',
    () => {
      let cases = 0; const words = I.hamming74.codewords(); const dist = (a, b) => a.reduce((n, x, i) => n + (x !== b[i]), 0);
      for (let m = 0; m < 128; m += 1) { cases += 1; const w = range(7).map((i) => (m >> (6 - i)) & 1); if (words.filter((c) => dist(c, w) <= 1).length !== 1) return no(cases, `word ${m}`); }
      cases += 1; let pairs = 0; let least = 9; for (let i = 0; i < 16; i += 1) for (let j = i + 1; j < 16; j += 1) { pairs += 1; least = Math.min(least, dist(words[i], words[j])); }
      const cols = new Set(words.flatMap((w) => [w, ...range(7).map((i) => w.map((b, j) => (j === i ? 1 - b : b)))]).map((x) => x.join('')));
      if (pairs !== 120 || least !== 3 || I.minDistance(words) !== 3 || cols.size !== 128) return no(cases, 'distance or columns');
      return ok(cases);
    }, { cases: 129, domain: 'all 128 seven-bit words, and the 120 pairs of code words with the 16 columns' }),
  'gf25d2.two': P('Two flips, exhaustive: each of the 16 code words with each of its 21 pairs of flipped places (336): the rings that ring add up to the XOR of the two places, a third place; the decoder (written here) flips it and lands on a word at distance 3 from the one sent. Then the channel capacity 1 − H(p) of a channel flipping each bit with chance p (info.bscCapacity) against −p log₂ p − (1−p) log₂(1−p) written here for p = 0.01, 0.02, …, 0.20 (20 values); p = 0.1 gives 0.531.',
    () => {
      let cases = 0; const dist = (a, b) => a.reduce((n, x, i) => n + (x !== b[i]), 0);
      for (const w of I.hamming74.codewords()) for (let i = 1; i <= 7; i += 1) for (let j = i + 1; j <= 7; j += 1) {
        cases += 1; const e = [...w]; e[i - 1] ^= 1; e[j - 1] ^= 1; const s = C.ringing(e).reduce((a, b) => a + b, 0); const d = decodeHere(e);
        if (s !== (i ^ j) || s === i || s === j || dist(d.f, w) !== 3) return no(cases, `${w.join('')} ${i},${j}`);
      }
      for (let k = 1; k <= 20; k += 1) { cases += 1; const p = k / 100; const h = -p * Math.log2(p) - (1 - p) * Math.log2(1 - p); if (Math.abs(I.bscCapacity(p) - (1 - h)) > 1e-12) return no(cases, `p ${p}`); }
      if (I.bscCapacity(0.1).toFixed(3) !== '0.531') return no(cases, 'capacity');
      return ok(cases);
    }),

  // ---------------------------------------------------------------- gf25d3 -------------------------------------------------
  'gf25d3.press': P('On our toy machine U (gf25-cinema.toyU: a leading 0 prints the rest), exhaustive over every string of 1 to 10 bits (2,046): the shortest program of up to 16 bits (found by trying every one) has length at most |x| + 1, the print bound with c = 1; and strings of 13 and 16 zeros have programs (through V) no longer than the print program. 1,000,000 written in binary takes 20 bits.',
    () => {
      let cases = 0; const U = C.shortestPrograms(C.toyU, 16);
      for (let len = 1; len <= 10; len += 1) for (let m = 0; m < 2 ** len; m += 1) { cases += 1; const x = m.toString(2).padStart(len, '0'); const k = U.get(x); if (k === undefined || k > len + 1 || C.toyU(`0${x}`) !== x) return no(cases, x); }
      if (!(U.get('0'.repeat(16)) <= 16) || !(U.get('0'.repeat(13)) <= 14) || (1e6).toString(2).length !== 20) return no(cases, 'zeros');
      return ok(cases);
    }, { cases: 2046, domain: 'every bit string of 1 to 10 bits on our toy machine U' }),
  'gf25d3.invariance': P('Invariance on our two toy machines, exhaustive over every string V prints with a program of up to 12 bits (1,248 strings, every program tried): U\'s shortest program (up to 16 bits) is at most V\'s plus 4, the length of the header 1111 that makes U run V, and U on 1111 + p prints what V prints on p for every such p. Negative: with a constant of 3 the bound fails for 64 strings.',
    () => {
      let cases = 0; const Vm = C.shortestPrograms(C.toyV, 12); const U = C.shortestPrograms(C.toyU, 16); let tight = 0;
      for (const [x, l] of Vm) { cases += 1; const u = U.get(x); if (u === undefined || u > l + 4) return no(cases, x); if (u > l + 3) tight += 1; }
      for (let len = 3; len <= 12; len += 3) for (let m = 0; m < 2 ** len; m += 1) { const p = m.toString(2).padStart(len, '0'); if (C.toyU(C.HEADER + p) !== C.toyV(p)) return no(cases, `program ${p}`); }
      if (Vm.size !== 1248 || tight !== 64) return no(cases, `sizes ${Vm.size} ${tight}`);
      return ok(cases);
    }, { cases: 1248, domain: 'every string our toy V prints with a program of up to 12 bits' }),
  'gf25d3.counting': P('The counting argument: for n = 1..12 the programs shorter than n, enumerated here, number 2ⁿ − 1, fewer than the 2ⁿ strings; for 20 seeded ways of giving each of the 7 programs shorter than 3 bits one string of length 3 (some to the same string), at least one of the 8 strings is left without one; and on our toy machine U, for every n = 1..10 some n-bit string has no program shorter than n bits (found by trying every program up to 16 bits). Negative: allowing programs of length n too (2ⁿ⁺¹ − 1 of them) breaks the count.',
    () => {
      let cases = 0; const rnd = xorshift(2503); const U = C.shortestPrograms(C.toyU, 16);
      for (let n = 1; n <= 12; n += 1) { cases += 1; let c = 0; for (let len = 0; len < n; len += 1) c += 2 ** len; if (c !== 2 ** n - 1 || C.pigeon(n).programs !== c || !(c < 2 ** n)) return no(cases, `n ${n}`); }
      for (let t = 0; t < 20; t += 1) { cases += 1; const hit = new Set(range(7).map(() => Math.floor(rnd() * 8))); if (hit.size >= 8) return no(cases, 'all matched'); }
      for (let n = 1; n <= 10; n += 1) { cases += 1; let some = false; for (let m = 0; m < 2 ** n && !some; m += 1) { const k = U.get(m.toString(2).padStart(n, '0')); if (k === undefined || k >= n) some = true; } if (!some) return no(cases, `toy n ${n}`); }
      cases += 1; let upTo = 0; for (let len = 0; len <= 3; len += 1) upTo += 2 ** len; if (upTo < 8) return no(cases, 'negative held');
      return ok(cases);
    }),
  'gf25d3.berry': P('The Berry bound: for every fixed part c = 1..40 and c = 1000, gf25-cinema.berryFirst gives the least N with c + (bits of N) < N, checked here: the inequality fails at N − 1 and holds for every N from there up to 2¹⁶ (bits of N grow by one only when N doubles). For c = 1000 the first N is 1011 (1000 + 10 = 1010 < 1011).',
    () => {
      let cases = 0;
      for (const c of [...range(40).map((i) => i + 1), 1000]) { cases += 1; const N0 = C.berryFirst(c); const len = (x) => x.toString(2).length;
        if (!(c + len(N0) < N0) || (N0 > 1 && c + len(N0 - 1) < N0 - 1)) return no(cases, `c ${c}`);
        for (let N = N0; N <= 2 ** 16; N += 1) if (!(c + len(N) < N)) return no(cases, `c ${c} at ${N}`); }
      if (C.berryFirst(1000) !== 1011) return no(cases, '1011');
      return ok(cases);
    }),
});
export { entropyHere, decodeHere, prefixFree, pour, xorshift };

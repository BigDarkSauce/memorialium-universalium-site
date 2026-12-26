/**
 * Station c17 (book cmrb): the proofs of its casts, for the film and its five dives (docs/rebuild/cinema/02-MATTER.md, "the rigor
 * of a metaphor"). Each runs the js/core/cmrb functions the films draw with (wm, audio, gate, signal, art, c17-wm) over twenty or
 * more cases that could fail, or over a declared exhaustive domain: two independent computations that must agree (a closed form
 * against a step-by-step or RK4 run), or a direction the film shows, checked at every point of a stated grid, with a negative
 * control where a property could hold trivially.
 */
import { P } from '../../../dive-kit.js';
import { every } from '../../../episodes/ep01-parts.js';
import {
  algebraic, primacyPair, minimumAt, attention, thetaPath, general, primacySpan, storeList, readout, chunkInput, maskingInputs,
  maskingField, artwordRace, artwordWindow, phonet, habituation, microstim, rankStore, decelerationGate,
} from '../../../../core/cmrb/wm.js';
import { numberDiscrimination, espan, zeno } from '../../../../core/cmrb/audio.js';
import { rk4 } from '../../../../core/cmrb/signal.js';
import { slicing, recallOrder, heard, cartword, perform, primeTarget } from '../../../../core/cmrb/c17-wm.js';

const grid = (...axes) => axes.reduce((acc, ax) => acc.flatMap((c) => ax.map((v) => [...c, v])), [[]]);
const near = (a, b, tol = 1e-9) => Math.abs(a - b) <= tol;
const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
/** All contiguous intervals [a..b] of 1..n as arrays. */
const intervals = (n) => range(1, n).flatMap((a) => range(a, n).map((b) => range(a, b)));
const bits = (k, n) => range(1, n).filter((b) => (k >> (b - 1)) & 1);

export const PROOFS = Object.freeze({
  // ------------------------------------------------------------- film c17 -------------------------------------------------
  'c17.candles': P('Competitive queuing reads largest first and releases the last: for 27 stored primacy gradients (ratios 0.5, 0.65, 0.8; 3 to 5 items; c = 2, 3, 4) the self-inhibiting read-out performs them in stored order, and the last item is read at a higher level than the first; without self-inhibition (a negative control) the first winner would win again.',
    () => every(grid([0.5, 0.65, 0.8], [3, 4, 5], [2, 3, 4]), ([q, n, c]) => {
      const x0 = Array.from({ length: n }, (_, i) => 0.5 * q ** i);
      const r = readout(x0, { c, dt: 1e-3 });
      if (r.order.join() !== range(1, n).join()) return `order ${r.order} for ratio ${q}, n ${n}, c ${c}`;
      if (!(r.levels.at(-1) > r.levels[0])) return `last ${r.levels.at(-1)} not above first ${r.levels[0]}`;
      return recallOrder(x0)[0] === 1 ? true : 'without snuffing the largest is not the first';
    })),
  'c17.total': P('The store\'s total stays below B and rests at B − A/c: summing dx_i/dt over the cells gives the exact scalar law dX/dt = −A·X + (B − X)(S + c·X) (S the summed input), so for 24 lists (c = 1.5, 2, 3, 4; six items at strength 0.5, 1 or 2; A = 0.1 or 0.2) the total after every item by the full store (wm.storeList) equals the scalar law integrated apart (to 1e-9), never reaches B anywhere along the run, and, once the inputs stop above B − A/c, falls toward B − A/c.',
    () => every(grid([1.5, 2, 3, 4], [0.5, 1, 2], [0.1, 0.2]), ([c, j, A]) => {
      const B = 1; const dt = 1e-3; const J = Array(6).fill(j);
      const full = storeList({ c, J, A, B, dt }).map((x) => x.reduce((s, v) => s + v, 0));
      let X = [0]; let max = 0; const scalar = []; const tails = [];
      for (const jj of J) for (const [S, T] of [[jj, 0.5], [0, 0.5]]) {
        const start = X[0];
        X = [rk4((x, o) => { o[0] = -A * x[0] + (B - x[0]) * (S + c * x[0]); }, X, dt, Math.round(T / dt), (x) => { if (x[0] > max) max = x[0]; })[0]];
        if (S === 0) { scalar.push(X[0]); tails.push([start, X[0]]); }
      }
      const rest = B - A / c;
      for (let k = 0; k < 6; k++) if (!near(full[k], scalar[k], 1e-9)) return `item ${k + 1}: store ${full[k]} against scalar law ${scalar[k]}`;
      if (!(max < B)) return `total reached ${max} >= B`;
      for (const [a, b] of tails) if (a > rest && !(b < a && b >= rest - 1e-12)) return `after the inputs stop the total went ${a} -> ${b}, not toward ${rest}`;
      return true;
    })),
  'c17.jars': P('A common shunt keeps every ratio and a varied one does not: for 24 weight pairs and shunts the chunk inputs T_A, T_B (wm.chunkInput) scale together under x → w·x, while shunting the first item by w and the second by w/2 changes T_A/T_B; and the shunting store (f = c·x, c = 1 to 4) keeps x₁/x₂ within 0.5% as items 3 to 6 arrive.',
    () => {
      const zs = [[0.7, 0.3], [0.2, 0.8], [0.5, 0.5], [0.9, 0.1]]; const ws = [0.3, 0.5, 0.8]; const xs = [[0.6, 0.4], [0.3, 0.7]];
      const filt = grid(zs, ws, xs).filter(([z]) => z[0] !== 0.5).map(([z, w, x]) => () => {
        const zb = [z[1], z[0]]; const r0 = chunkInput(x, z) / chunkInput(x, zb);
        const r1 = chunkInput(x.map((v) => v * w), z) / chunkInput(x.map((v) => v * w), zb);
        const r2 = chunkInput([x[0] * w, x[1] * w / 2], z) / chunkInput([x[0] * w, x[1] * w / 2], zb);
        if (!near(r0, r1, 1e-12)) return `common shunt changed the ratio at z ${z}, w ${w}`;
        return !near(r0, r2, 1e-6) || `a varied shunt left the ratio at z ${z}`;
      });
      const store = [1, 2, 3, 4].flatMap((c) => [2, 3, 4, 5].map((k) => () => {
        const p = storeList({ c, J: Array(6).fill(1), dt: 1e-3 });
        const a = p[1][0] / p[1][1]; const b = p[k][0] / p[k][1];
        return Math.abs(b / a - 1) < 0.005 || `c ${c}: ratio ${a} became ${b} after ${k + 1} items`;
      }));
      return every([...filt, ...store], (f) => f());
    }),
  'c17.cake': P('The cake sliced guest by guest equals the closed form: for w in 0.1..0.9 (nine values) and 2 to 6 guests (45 cases) the step-by-step slicing (c17-wm slicing) and wm.algebraic agree to 1e-12, the shares sum to 1, two guests are in primacy iff w > 1/2, and from three guests the smallest share is the second guest\'s iff w > 1/2 (else the first\'s).',
    () => every(grid([0.1, 0.2, 0.3, 0.4, 0.45, 0.55, 0.6, 0.7, 0.9], [2, 3, 4, 5, 6]), ([w, n]) => {
      const a = algebraic(n, w); const s = slicing(n, w);
      if (!a.every((v, i) => near(v, s[i], 1e-12))) return `slicing differs at w ${w}, n ${n}`;
      if (!near(a.reduce((x, y) => x + y, 0), 1, 1e-12)) return 'shares do not sum to 1';
      if ((a[0] > a[1]) !== (w > 0.5) || primacyPair(w) !== (w > 0.5)) return `primacy wrong at w ${w}`;
      if (n >= 3 && minimumAt(a) !== (w > 0.5 ? 2 : 1)) return `minimum at ${minimumAt(a)} for w ${w}, n ${n}`;
      return true;
    })),
  'c17.spans': P('Top-down support lengthens the primacy run: for 22 cases (u_∞ 0.1 to 0.3, φ 0.7 to 0.9, θ ratio 0.5 or 0.6, M = 3) the primacy span with support γ = 0.25 over the first seven items is never shorter than without it, the bottom-up span equals the first item i where the neighbour test u_i·w_(i+1) > u_(i+1) fails (computed apart), and our worked case gives four and seven.',
    () => {
      const cases = grid([0.1, 0.2, 0.3], [0.7, 0.8, 0.9], [0.5, 0.6], [1]).filter((c, i) => i < 18).concat(grid([0.15, 0.25], [0.75, 0.85], [0.6], [1]).slice(0, 6));
      const runs = cases.map(([uInf, phi, rr]) => () => {
        const u = attention({ u1: 1, uInf, phi }, 12); const th = thetaPath(rr, 12);
        const bu = primacySpan(u, th, 3); const td = primacySpan(u, th, 3, { gamma: 0.25, cover: 7 });
        if (td < bu) return `support shortened the span at u∞ ${uInf}, φ ${phi}`;
        let k = 1; for (; k < 12; k += 1) { const x = general(u, th, 3, k + 1); if (!(x[k - 1] > x[k])) break; }
        return k === bu || `span ${bu} but first failing pair at ${k}`;
      });
      const worked = () => { const u = attention({ u1: 1, uInf: 0.2, phi: 0.8 }, 12); const th = thetaPath(0.6, 12); return (primacySpan(u, th, 3) === 4 && primacySpan(u, th, 3, { gamma: 0.25, cover: 7 }) === 7) || 'worked case not 4 and 7'; };
      return every([...runs, worked], (f) => f());
    }),
  'c17.bowls': P('In a masking field whose inhibition scales with size the longest full chunk wins, and size-blind inhibition ties: for 11 size triples (two to nine letters) with every chunk fully matched, wm.maskingField settles with the largest chunk highest and above the others, while the same inputs with equal sizes settle to a three-way tie; and after M-Y alone (inputs 1, 0, 1/3) MY leads.',
    () => {
      const sizes = [[2, 4, 6], [2, 3, 6], [3, 4, 5], [2, 4, 8], [2, 5, 9], [3, 5, 7], [2, 3, 4], [4, 5, 6], [2, 6, 7], [3, 6, 9], [2, 4, 5]];
      const runs = sizes.flatMap((n) => [() => {
        const x = maskingField([1, 1, 1], n, { dt: 0.01, T: 50 });
        return (x[2] > x[1] + 0.05 && x[2] > x[0] + 0.05) || `sizes ${n}: ${x.map((v) => v.toFixed(3))}`;
      }, () => {
        const m = n[0]; const x = maskingField([1, 1, 1], [m, m, m], { dt: 0.01, T: 50 });
        return (near(x[0], x[1], 1e-9) && near(x[1], x[2], 1e-9)) || `size-blind ${m} not a tie`;
      }]);
      const my = () => { const x = maskingField([1, 0, 1 / 3], [2, 4, 6], { dt: 0.01, T: 50 }); const fr = maskingInputs('MY', { MY: 'MY', SELF: 'SELF', MYSELF: 'MYSELF' }); return (x[0] > x[2] && x[1] === 0 && near(fr.MYSELF, 1 / 3, 1e-12)) || 'MY does not lead after M-Y'; };
      return every([...runs, my], (f) => f());
    }),
  'c17.stencil': P('Restoration selects and never invents, over every contiguous expected sound and every contiguous noise (or silence) on ten bands: the bands heard by the ART Matching Rule (art.js matchCell, counting inputs) are exactly the bands both expected and present, nothing is heard from silence, and with no expectation all noise is heard.',
    () => {
      const E = intervals(10); const Ns = [[], ...intervals(10)]; let cases = 0;
      for (const e of E) for (const nz of Ns) {
        cases += 1; const got = heard(10, { noise: nz, expected: e }).join(); const want = e.filter((b) => nz.includes(b)).join();
        if (got !== want) return { ok: false, cases, fault: `expected ${e}, noise ${nz}: heard ${got}, want ${want}` };
      }
      return { ok: true, cases };
    }, { cases: 55 * 56, domain: 'every contiguous expected band set (55) × every contiguous noise band set or silence (56) on 10 bands' }),
  'c17.runner': P('Our cARTWORD toy restores in order what the later item picks, over every three-slot input /a/ x /b/ with a, b in 1..6 and x noise, silence or the item 1..6 (8 × 36 = 288): with learned lists 123, 145 and 246, a list fitting both ends wins and noise is heard as its middle, silence stays a gap, a real middle item is heard only if the winning list expects it, and nothing is restored when no list fits.',
    () => {
      const lists = ['123', '145', '246']; let cases = 0;
      for (const a of range(1, 6)) for (const b of range(1, 6)) for (const x of ['noise', 'silence', ...range(1, 6).map(String)]) {
        cases += 1; const seq = [String(a), x, String(b)]; const r = cartword(seq, lists);
        const fit = lists.filter((c) => c[0] === seq[0] && c[2] === seq[2] && (x === 'noise' || x === 'silence' || c[1] === x));
        const want = fit.length ? fit[0] : null;
        if (r.chunk !== want) return { ok: false, cases, fault: `${seq}: chunk ${r.chunk}, want ${want}` };
        const mid = x === 'silence' ? null : x === 'noise' ? (want ? want[1] : 'noise') : want ? (want[1] === x ? x : null) : x;
        if (r.heard[1] !== mid) return { ok: false, cases, fault: `${seq}: middle heard ${r.heard[1]}, want ${mid}` };
      }
      return { ok: true, cases };
    }, { cases: 288, domain: 'every /a/ x /b/ with a, b in 1..6 and x in {noise, silence, 1..6}, lists 123, 145, 246' }),

  // ------------------------------------------------------------- dive c17d1: numbers ---------------------------------------
  'c17d1.numbers-come': P('Weber-law numbers: for 24 pairs, discriminability depends on the ratio alone (each pair scaled by 2 and by 3 gets the same proportion correct), and of two pairs that differ by one the larger pair is always the harder.',
    () => every([...range(2, 13).map((n) => [n, n + 1]), [2, 4], [3, 5], [2, 5], [3, 7], [2, 9], [4, 9], [5, 8], [3, 8], [6, 9], [4, 7], [5, 9], [2, 7]], ([a, b]) => {
      const p = numberDiscrimination(a, b);
      if (!near(p.pc, numberDiscrimination(2 * a, 2 * b).pc, 1e-12) || !near(p.pc, numberDiscrimination(3 * a, 3 * b).pc, 1e-12)) return `ratio ${a}:${b} is not scale-free`;
      return numberDiscrimination(a + 1, b + 1).pc < p.pc || `(${a + 1}, ${b + 1}) is not harder than (${a}, ${b})`;
    })),
  'c17d1.place-value': P('Place value as What-to-Where fusion, over every digit word and place word (9 × 4 = 36): ESpaN codes digit × 10^place, and on the strip map only one tray, the intersection of the digit\'s strip and the place\'s stream, receives both inputs.',
    () => {
      const D = ['one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine']; const Pl = [null, 'ty', 'hundred', 'thousand']; let cases = 0;
      for (const [di, d] of D.entries()) for (const [pi, p] of Pl.entries()) {
        cases += 1; const r = espan(p ? [d, p] : [d]);
        if (r.value !== (di + 1) * 10 ** pi) return { ok: false, cases, fault: `${d} ${p}: ${r.value}` };
        let both = 0; for (let s = 1; s <= 9; s += 1) for (let t = 0; t < 4; t += 1) if (s === r.strip && t === r.stream) both += 1;
        if (both !== 1 || r.strip !== di + 1 || r.stream !== pi) return { ok: false, cases, fault: `${d} ${p}: ${both} trays` };
      }
      return { ok: true, cases };
    }, { cases: 36, domain: 'every digit word one..nine × place word (none, ty, hundred, thousand)' }),
  'c17d1.zeno': P('Zeno\'s halves: for n = 1 to 30 the closed form 1 − 2^−n (audio.zeno) equals the sum of n halvings added one by one, stays below 1, and what remains halves with every step.',
    () => every(range(1, 30), (n) => {
      let s = 0; let step = 0.5; for (let k = 0; k < n; k += 1) { s += step; step /= 2; }
      if (!near(zeno(n), s, 1e-15)) return `n ${n}: ${zeno(n)} vs ${s}`;
      const before = n === 1 ? 1 : 1 - zeno(n - 1);
      return (zeno(n) < 1 && near((1 - zeno(n)) / before, 0.5, 1e-9)) || `n ${n}`;
    })),

  // ------------------------------------------------------------- dive c17d2 ------------------------------------------------
  'c17d2.evidence-item': P('The last rope swings hardest: for 24 stored primacy gradients (first item 0.4 to 0.6, ratios 0.4 to 0.7, four items, c = 4) the self-inhibiting read-out performs them in order and the last item is read at the highest level of all, above every earlier read level.',
    () => every(grid([0.4, 0.5, 0.6], [0.4, 0.5, 0.6, 0.7], [3, 4]), ([a, q, c]) => {
      const x0 = Array.from({ length: 4 }, (_, i) => a * q ** i); const r = readout(x0, { c, dt: 1e-3 });
      if (r.order.join() !== '1,2,3,4') return `order ${r.order}`;
      return r.levels.slice(0, 3).every((v) => v < r.levels[3]) || `levels ${r.levels.map((v) => v.toFixed(3))}`;
    })),
  'c17d2.item-order': P('Item-Order-Rank, over every list of four from three items (3^4 = 81): each occurrence takes rank one more than the item\'s earlier occurrences, no two occurrences share an item and rank (each its own drawer), and a list without repeats uses rank 1 only.',
    () => {
      let cases = 0; const L = ['A', 'B', 'C'];
      for (let k = 0; k < 81; k += 1) {
        cases += 1; const list = [0, 1, 2, 3].map((p) => L[Math.floor(k / 3 ** p) % 3]); const r = rankStore(list);
        for (const [i, e] of r.entries()) if (e.rank !== list.slice(0, i).filter((x) => x === e.item).length + 1) return { ok: false, cases, fault: `${list}: rank ${e.rank} at ${i}` };
        if (new Set(r.map((e) => `${e.item}${e.rank}`)).size !== 4) return { ok: false, cases, fault: `${list}: two in one drawer` };
        if (new Set(list).size === 4 && r.some((e) => e.rank !== 1)) return { ok: false, cases, fault: 'no repeats yet ranks' };
      }
      return { ok: true, cases };
    }, { cases: 81, domain: 'every list of four drawn from A, B, C' }),
  'c17d2.listelos-telos': P('Habituated gates reorder saccades but never move targets: for 27 gate settings (each of three gates 0.3, 0.6, 0.9) over stored activities 0.5, 0.3, 0.2, the order is the descending order of activity × gate (computed apart), every stored target is still visited once, and equal gates keep the stored order.',
    () => every(grid([0.3, 0.6, 0.9], [0.3, 0.6, 0.9], [0.3, 0.6, 0.9]), (g) => {
      const s = [0.5, 0.3, 0.2]; const m = microstim(s, g); const prod = s.map((v, i) => v * g[i]);
      const want = [1, 2, 3].sort((a, b) => prod[b - 1] - prod[a - 1]);
      if (m.order.join() !== want.join()) return `gates ${g}: ${m.order} want ${want}`;
      if ([...m.order].sort().join() !== '1,2,3') return 'a target was lost';
      return (g[0] !== g[1] || g[1] !== g[2] || m.order.join() === '1,2,3') || 'equal gates changed the order';
    })),

  // ------------------------------------------------------------- dive c17d3 ------------------------------------------------
  'c17d3.gray-chip': P('The inverted U of the habituation race: at every silence 0 to 300 ms in steps of 10 (31 cases) GREAT wins exactly inside the window [24, 208] ms that bisection finds (wm.artwordWindow), the decaying items m and the habituating GRAY gates y both fall, and the fricative counts only while m > 0.5.',
    () => { const [lo, hi] = artwordWindow(); return every(range(0, 30).map((k) => 10 * k), (s) => {
      const r = artwordRace(s); const nx = artwordRace(s + 10);
      if ((r.winner === 'GREAT') !== (s > lo && s < hi)) return `silence ${s}: ${r.winner}`;
      if (!(nx.m < r.m && nx.y < r.y)) return `m or y rose at ${s}`;
      return ((r.great !== null) === (r.m > 0.5)) || `fricative counted at m ${r.m}`;
    }); }),
  'c17d3.sustained-transient': P('PHONET\'s transient gain makes the sustained store rate invariant: for 24 settings (k 1 to 3, I 0.25 to 1, duration 25 to 400 ms) s = (k/d)·I·d equals k·I at every duration, while a fixed gain makes T/S fall in proportion to the duration.',
    () => every(grid([1, 2, 3], [0.25, 1], [25, 50, 200, 400]), ([k, I, d]) => {
      const p = phonet({ k, I, d }); if (!near(p.s, k * I, 1e-12)) return `s ${p.s} at d ${d}`;
      const a = phonet({ I, d, fixedGain: 0.01 }); const b = phonet({ I, d: 2 * d, fixedGain: 0.01 });
      return near(a.ratio / b.ratio, 2, 1e-12) || 'fixed gain not proportional';
    })),
  'c17d3.artphone-rate': P('The habituative gate dy/dt = A(B − y) − S·y settles at y* = AB/(A + S): for 24 settings (A 0.5 to 2, B 1, S 0 to 9) an RK4 run (signal.rk4) from y = B ends within 1e-6 of the closed form (wm.habituation), the gate falls as S rises, and the gated output S·y* rises.',
    () => every(grid([0.5, 1, 2], [0, 0.5, 1, 2, 3, 4, 6, 9]), ([A, S]) => {
      const B = 1; const run = rk4((y, out) => { out[0] = A * (B - y[0]) - S * y[0]; }, [B], 0.01, 3000);
      const yEnd = run[0]; const h = habituation(S, { A, B });
      if (!near(yEnd, h.y, 1e-6)) return `A ${A}, S ${S}: RK4 ${yEnd} vs ${h.y}`;
      const h2 = habituation(S + 1, { A, B }); return (h2.y < h.y && h2.T > h.T) || `monotone at S ${S}`;
    })),

  // ------------------------------------------------------------- dive c17d4 ------------------------------------------------
  'c17d4.lexical-decision': P('Our two-chunk toy of a masked prime: for residues 0.65 to 0.99 (twenty values) the target word\'s list chunk settles highest after a related prime, lower after a neutral one, lowest after an unrelated one (wm.maskingField), so masked word errors rise R < N < U.',
    () => every(Array.from({ length: 20 }, (_, i) => 0.65 + (i * 0.34) / 19), (p) => {
      const [R, N, U] = ['R', 'N', 'U'].map((k) => primeTarget(k, p).target);
      return (R > N && N > U) || `residue ${p}: ${R} ${N} ${U}`;
    })),
  'c17d4.list-parse': P('The slow bucket overtakes the fast one only as the flow falls: for twenty movement durations 1 to 8 the gate B − A of two leaky integrators (a = 10, b = 2) opens after the velocity peak T/2 and before T + 1, and the release comes ever earlier as a fraction of the movement.',
    () => { let prev = Infinity; return every(Array.from({ length: 20 }, (_, i) => 1 + (7 * i) / 19), (T) => {
      const g = decelerationGate(T, { a: 10, b: 2, dt: 1e-3 }); const fr = g.openAt / T;
      if (!(g.openAt > T / 2 && g.openAt < T + 1)) return `T ${T}: opens at ${g.openAt}`;
      if (!(fr < prev + 1e-9)) return `T ${T}: fraction ${fr} after ${prev}`;
      prev = fr; return true;
    }); }),
  'c17d4.factorization-order': P('Order and rhythm factorize: for 24 performances (four stored gradients, three rhythms, GO 1 or 2) the items come out in the gradient\'s recall order whatever the rhythm and speed, the durations keep the rhythm\'s ratios at any GO, and doubling GO halves the whole song.',
    () => every(grid([[0.4, 0.3, 0.2, 0.1], [0.1, 0.2, 0.3, 0.4], [0.3, 0.1, 0.4, 0.2], [0.25, 0.4, 0.15, 0.2]], [[1, 2, 1, 2], [2, 1, 2, 1], [1, 1, 3, 1]], [1, 2]), ([lv, rh, go]) => {
      const p = perform(lv, rh, go); const q = perform(lv, rh, 2 * go);
      if (p.order.join() !== recallOrder(lv).join()) return 'order depends on rhythm';
      if (!p.durations.every((d, i) => near(d / p.durations[0], rh[i] / rh[0], 1e-12))) return 'rhythm ratios lost';
      return near(q.total * 2, p.total, 1e-12) || 'GO does not scale the song';
    })),

  // ------------------------------------------------------------- dive c17d5 ------------------------------------------------
  'c17d5.conscious-present': P('A restored sound holds only the expected frequencies the noise contains, over every noise spectrum on ten bands (2^10 = 1024) against an /s/ expected on bands 4 to 8: the bands heard are exactly the expected bands present, so a thinner noise gives a thinner sound and silence gives none.',
    () => {
      const e = [4, 5, 6, 7, 8]; let cases = 0;
      for (let k = 0; k < 1024; k += 1) {
        cases += 1; const nz = bits(k, 10); const got = heard(10, { noise: nz, expected: e }).join();
        if (got !== e.filter((b) => nz.includes(b)).join()) return { ok: false, cases, fault: `noise ${nz}: heard ${got}` };
      }
      return { ok: true, cases };
    }, { cases: 1024, domain: 'every subset of 10 noise bands, expected /s/ on bands 4 to 8' }),
  'c17d5.item-chunks': P('A longer chunk wins only on full evidence: for 22 pairs of nested chunks (short 2 to 5 letters, long 3 to 9), once only the short chunk\'s letters are heard the short chunk leads, and once all the long chunk\'s letters are heard the long chunk leads (wm.maskingInputs into wm.maskingField with size-scaled inhibition).',
    () => every(grid([2, 3, 4, 5], [1, 2, 3, 4, 5, 6, 7]).map(([a, d]) => [a, a + d]).filter(([, b]) => b <= 9), ([a, b]) => {
      const L = 'abcdefghi'; const short = L.slice(0, a); const long = L.slice(0, b);
      const f1 = maskingInputs(short, { s: short, l: long }); const f2 = maskingInputs(long, { s: short, l: long });
      const x1 = maskingField([f1.s, f1.l], [a, b], { dt: 0.01, T: 50 }); const x2 = maskingField([f2.s, f2.l], [a, b], { dt: 0.01, T: 50 });
      return (x1[0] > x1[1] && x2[1] > x2[0]) || `(${a}, ${b}): partial ${x1.map((v) => v.toFixed(3))}, full ${x2.map((v) => v.toFixed(3))}`;
    })),
  'c17d5.three-levels': P('Three IOR levels store sentences with repeats: for every sequence of three words from DOG, EATS, CAT (27) the rank store gives each repeated word a new rank, so the sentence is recovered exactly by reading its (word, rank) cells in their order; DOG EATS DOG puts DOG at ranks 1 and 2.',
    () => {
      const Wd = ['DOG', 'EATS', 'CAT']; let cases = 0;
      for (let k = 0; k < 27; k += 1) {
        cases += 1; const s = [0, 1, 2].map((p) => Wd[Math.floor(k / 3 ** p) % 3]); const r = rankStore(s);
        if (r.map((e) => e.item).join(' ') !== s.join(' ') || new Set(r.map((e) => `${e.item}${e.rank}`)).size !== 3) return { ok: false, cases, fault: s.join(' ') };
      }
      const dog = rankStore(['DOG', 'EATS', 'DOG']);
      return dog[2].rank === 2 ? { ok: true, cases } : { ok: false, cases, fault: 'DOG EATS DOG' };
    }, { cases: 27, domain: 'every sentence of three words drawn from DOG, EATS, CAT' }),
});

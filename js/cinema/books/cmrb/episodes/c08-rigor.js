/**
 * Station c08 (book cmrb): the proofs of its cast, for the film and its three dives (docs/rebuild/cinema/02-MATTER.md, "the
 * rigor of a metaphor"). Each runs the same js/core/cmrb functions the films draw with (art, learn, laminar, attention,
 * c08-matching) over twenty or more cases that could fail, or over a whole stated domain, and checks them against an
 * independent route: the cell's differential equation integrated by RK4, a recount of overlaps, a second algorithm, or a
 * closed form, with a negative control where one is natural.
 */
import { P } from '../../../dive-kit.js';
import { every } from '../../../episodes/ep01-parts.js';
import { art1, and, size, matchCases, resonanceShare } from '../../../../core/cmrb/art.js';
import { outstar, rk4 } from '../../../../core/cmrb/learn.js';
import { gainToy } from '../../../../core/cmrb/laminar.js';
import { volition } from '../../../../core/cmrb/attention.js';
import { P0, cell, fullCell, fullRate, row, placed, ROW, drift, LETTER, ehrenstein, EHR } from '../../../../core/cmrb/c08-matching.js';

const grid = (...axes) => axes.reduce((acc, ax) => acc.flatMap((c) => ax.map((v) => [...c, v])), [[]]);
const near = (a, b, tol = 1e-9) => Math.abs(a - b) <= tol;
const KS = Object.keys(LETTER);
const SETS4 = []; for (let a = 0; a < 8; a += 1) for (let b = a + 1; b < 8; b += 1) for (let c = b + 1; c < 8; c += 1) for (let d = c + 1; d < 8; d += 1) SETS4.push([KS[a], KS[b], KS[c], KS[d]]);
const thrice = (S) => { const seq = []; for (let r = 0; r < 3; r += 1) for (const k of S) seq.push({ id: `${k}${r}`, v: LETTER[k] }); return seq; };
const matchOf = (I, w) => size(and(I, w)) / size(I);
const same = (a, b) => a.length === b.length && a.every((v, i) => v === b[i]);
const bits = (n, k) => Array.from({ length: k }, (_, i) => (n >> i) & 1);

/** Appends one negative control to a run: `rejects()` is true when the same check refuses a deliberately wrong case. */
const control = (r, rejects, what) => {
  if (!r.ok) return r;
  let ok = false; try { ok = rejects() === true; } catch { ok = false; }
  return ok ? { ok: true, cases: r.cases + 1 } : { ok: false, cases: r.cases + 1, fault: `negative control accepted: ${what}` };
};
/** One shunting cell dx/dt = −A x + (B − x)E − (C + x)N integrated by RK4 from rest: an independent route to its resting value. */
const cellRK4 = ({ A, B, C, E, N }, T = 30, dt = 0.02) => rk4((t, [x]) => [-A * x + (B - x) * E - (C + x) * N], [0], 0, T, dt)[0];
const FIRES = 1e-9;
/** The four counting cases (input alone, prime, match, mismatch) integrated by RK4 from their unit inputs. */
const casesRK4 = (p) => ({ bottomUp: cellRK4({ ...p, E: 1, N: 0 }), prime: cellRK4({ ...p, E: 1, N: 1 }), match: cellRK4({ ...p, E: 2, N: 1 }), mismatch: cellRK4({ ...p, E: 1, N: 1 }) });
/** The signature check on integrated cases: prime and mismatch at rest, match firing but below input alone. */
const signature = (r) => Math.abs(r.prime) < FIRES && Math.abs(r.mismatch) < FIRES && r.match > FIRES && r.match < r.bottomUp;
/** The prototype placed over eight cells, recomputed here (not c08-matching.placed). */
const windowOf = (V, s, n) => Array.from({ length: n }, (_, i) => (i >= s && i - s < V.length ? V[i - s] : 0));
/** The four-letter run plus the rare letter p, then each learned letter again: the last four presentations. */
const recallAfter = (S, p, rule) => art1([...thrice(S), { id: 'p', v: LETTER[p] }, ...S.map((q) => ({ id: `r${q}`, v: LETTER[q] }))], { rho: 0.9, rule }).trace.slice(-4);
const intact = (rec) => rec.every((s) => s.resets.length === 0 && !s.changed);

/** ART at vigilance 0 written again without search [a second algorithm]: the top choice (or the fresh node) always wins. */
function noSearch(seq, alpha = 0.5) {
  const W = [];
  for (const { v } of seq) {
    let best = -1; let bt = size(v) / (alpha + v.length);
    W.forEach((w, j) => { const t = size(and(v, w)) / (alpha + size(w)); if (t > bt) { bt = t; best = j; } });
    if (best < 0) W.push(v.slice()); else W[best] = and(v, W[best]);
  }
  return W;
}
const sameSet = (A, B) => A.length === B.length && A.every((w, j) => same(w, B[j]));

/** erf by Abramowitz and Stegun 7.1.26 (|error| < 1.5e-7). */
const erf = (x) => { const s = Math.sign(x); const a = Math.abs(x); const t = 1 / (1 + 0.3275911 * a); return s * (1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-a * a)); };
/** A normalized 2D Gaussian of width s integrated exactly over the dark line [0, len] × [−w/2, w/2], seen from (x, y). */
const rectG = (x, y, s, len, w) => { const k = s * Math.SQRT2; return 0.25 * (erf(x / k) - erf((x - len) / k)) * (erf((y + w / 2) / k) - erf((y - w / 2) / k)); };
/** The four LGN readings of ehrenstein() in closed form. */
function ehrExact(o) {
  const dog = (x, y) => rectG(x, y, o.ss, o.len, o.width) - rectG(x, y, o.sc, o.len, o.width);
  return { flank: Math.max(0, dog(o.len / 2, o.width / 2 + o.gap)), end: Math.max(0, dog(o.len + o.gap, 0)), offEnd: Math.max(0, -dog(o.len - 1, 0)), offMid: Math.max(0, -dog(o.len / 2, 0)) };
}
/** The Ehrenstein feedback cells at rest by RK4: the end under the on-centre gain, the flank under the off-surround. */
function feedbackRK4(E, gain, side) {
  return {
    beforeEnd: cellRK4({ A: 1, B: 1, C: 1, E, N: 0 }), beforeFlank: cellRK4({ A: 1, B: 1, C: 1, E: 1, N: 0 }),
    afterEnd: cellRK4({ A: 1, B: 1, C: 1, E: E * (1 + gain), N: 0 }), afterFlank: Math.max(0, cellRK4({ A: 1, B: 1, C: 1, E: 1, N: side })),
  };
}

export const PROOFS = Object.freeze({
  // ------------------------------------------------------------- film c08 -------------------------------------------------
  'c08.drifts': P('The stone answers only what it learned: after any four of our letters are learned (three passes, vigilance 0.9), a learned letter is met by direct access (no reset, no new category, its prototype unchanged), and an unlearned one gets a new category exactly when no prototype matches it at vigilance.',
    () => every(SETS4.flatMap((S) => KS.map((p) => [S, p])), ([S, p]) => {
      const seq = thrice(S); const before = art1(seq, { rho: 0.9 }).categories.map((c) => c.w);
      const t = art1([...seq, { id: 'p', v: LETTER[p] }], { rho: 0.9 }).trace.at(-1);
      if (S.includes(p)) return !t.isNew && !t.changed && t.resets.length === 0 ? true : `learned ${p} not met directly`;
      const mm = Math.max(...before.map((w) => matchOf(LETTER[p], w)));
      return t.isNew === (mm < 0.9) ? true : `unlearned ${p}: new ${t.isNew}, best match ${mm}`;
    })),
  'c08.rare-events': P('A rare letter shown once, after any four of our letters were learned (280 cases, vigilance 0.9): with the matching rule it gets a new category exactly when our own recount finds no old prototype matching it at vigilance, otherwise the category it joins is refined to its overlap with the old prototype; shown again at once it is met directly (learned in one trial); and when it was new, every learned letter shown afterwards is still met directly with no prototype changed. With the winner replaced by the input, whenever the rare letter wins an old category, showing the learned letters again rewrites some prototype (a memory was lost). Negative control: the replace run for A B C D then H fails the memories-intact check.',
    () => control(every(SETS4.flatMap((S) => KS.filter((k) => !S.includes(k)).map((p) => [S, p])), ([S, p]) => {
      const seq = thrice(S); const b = art1(seq, { rho: 0.9 }).categories.map((c) => c.w);
      const withP = [...seq, { id: 'p', v: LETTER[p] }]; const t = art1(withP, { rho: 0.9 }).trace.at(-1);
      const fits = b.some((w) => matchOf(LETTER[p], w) >= 0.9);
      if (t.isNew === fits) return `new ${t.isNew} but a prototype fits: ${fits}`;
      if (!t.isNew && !same(t.w, and(LETTER[p], b[t.chosen]))) return 'not refined to the overlap';
      const again = art1([...withP, { id: 'p2', v: LETTER[p] }], { rho: 0.9 }).trace.at(-1);
      if (again.resets.length || again.changed || again.chosen !== t.chosen) return 'not learned in one trial';
      if (t.isNew && !intact(recallAfter(S, p, 'match'))) return 'an old memory changed';
      const rb = art1(seq, { rho: 0.9, rule: 'replace' }).categories.length; const j = art1(withP, { rho: 0.9, rule: 'replace' }).trace.at(-1).chosen;
      if (j < rb && !recallAfter(S, p, 'replace').some((s) => s.changed)) return 'replace lost nothing';
      return true;
    }), () => !intact(recallAfter(['A', 'B', 'C', 'D'], 'H', 'replace')), 'the replace run kept every memory')),
  'c08.tuned-strings': P('Learning moves a trace 1 − e^(−t/τ) of the way while the gate is open: integrating dz/dt = (1/τ)(1 − z) by RK4 from 0 for t = 0.01τ to 5τ (τ 0.25 to 4) agrees with resonanceShare to 1e-9, and on the integrated value a flicker of a tenth of τ or less moves it under 0.1, a resonance of 2τ or more moves it over 0.86, and a resonance half as long again always moves it further. Negative control: the integrated flicker of 0.1τ fails the resonance bar.',
    () => {
      const run = (tau, t) => rk4((s, [z]) => [(1 - z) / tau], [0], 0, t, t / 400)[0];
      return control(every(grid([0.25, 0.5, 1, 2, 4], [0.01, 0.1, 2, 3, 5]), ([tau, k]) => {
        const t = k * tau; const z = run(tau, t);
        if (!near(z, resonanceShare(tau, t), 1e-9)) return `RK4 ${z} against ${resonanceShare(tau, t)}`;
        if (k <= 0.1 && !(z < 0.1)) return `flicker ${z}`;
        if (k >= 2 && !(z > 0.86)) return `resonance ${z}`;
        return run(tau, t * 1.5) > z ? true : 'not monotone';
      }), () => !(run(1, 0.1) > 0.86), 'a flicker passed as resonance');
    }),
  'c08.balances': P('On every setting of the row (expectation on or off, input on or off, the prototype at each of its four places) and for A = 0.25, 0.5 and 1 with B = C = 1, each cell integrated by RK4 from rest, with its inputs derived here from the row and prototype, rests where row() puts it (to 1e-9); on the integrated values input alone and matches fire, primes and mismatches rest at 0, empty cells under an expectation sink below rest, and the lamps lit are exactly I ∧ V when both are on and none when the prototype is alone. Negative control: with C = 0.5 a prime alone fires, which the check catches.',
    () => {
      const check = (e, i, s, p) => {
        const r = row({ expect: !!e, input: !!i, shift: s }, p); const V = windowOf(ROW.V, s, 8);
        for (let k = 0; k < 8; k += 1) {
          const b = i ? ROW.I[k] : 0; const t = e ? V[k] : 0; const x = cellRK4({ ...p, E: b + t, N: e ? 1 : 0 });
          if (!near(x, r.cells[k].x, 1e-9)) return `cell ${k}: RK4 ${x} against ${r.cells[k].x}`;
          if (b && (t || !e) && !(x > FIRES)) return `cell ${k} does not fire`;
          if ((t || (b && e)) && !(b && t) && Math.abs(x) > FIRES) return `cell ${k} not at rest`;
          if (e && !b && !t && !(x < -FIRES)) return `cell ${k} not below rest`;
          if (e && i && (x > FIRES) !== Boolean(b && t)) return `lamp ${k} is not I ∧ V`;
          if (e && !i && x > FIRES) return 'the prototype alone lit a lamp';
        }
        return true;
      };
      return control(every(grid([0, 1], [0, 1], [0, 1, 2, 3], [0.25, 0.5, 1]), ([e, i, s, A]) => check(e, i, s, { A, B: 1, C: 1 })),
        () => check(1, 0, 0, { A: 0.5, B: 1, C: 0.5 }) !== true, 'an unbalanced prime passed');
    }, { cases: 49, domain: 'expectation × input × the four places × A ∈ {0.25, 0.5, 1}, B = C = 1 (48), plus one negative control' }),
  'c08.organ-stop': P('The stop decides: with B = C = 1 and A = 0.25, 0.5, 1, a prime whose on-centre inhibition is scaled by s (0 to 1.2, with 0.95 and 1.05 beside balance), integrated by RK4 from rest, fires exactly when s < 1 and stays silent at balance or above; the unit count 1 − s (attention.volition) fires exactly when the integrated cell does; the integrated value is cell()\'s; a match fires at every setting. Negative control: with B = 2 a prime fires at balance, which the check catches.',
    () => {
      const check = (s, p) => {
        const x = cellRK4({ ...p, E: 1, N: s }); const n = volition({ E: 1, inh: 1, scale: s, theta: 0 });
        if (!near(x, cell(1, 1, s, p), 1e-9)) return `RK4 ${x} against cell ${cell(1, 1, s, p)}`;
        if ((x > FIRES) !== (s < 1)) return `prime at s = ${s}: ${x}`;
        if (n.fires !== (x > FIRES)) return 'the count and the cell disagree';
        return cellRK4({ ...p, E: 2, N: s }) > FIRES ? true : 'match silent';
      };
      return control(every(grid([0, 0.2, 0.4, 0.6, 0.8, 0.95, 1, 1.05, 1.2], [0.25, 0.5, 1]), ([s, A]) => check(s, { A, B: 1, C: 1 })),
        () => check(1, { A: 0.5, B: 2, C: 1 }) !== true, 'an unbalanced stop passed');
    }),
  'c08.echo': P('Our drift toy, the input lacking one feature the prototype has and carrying one it lacks (r 0.1 to 0.45, every placement): iterated by drift() for 12 and 60 trials, matching by I ∧ w keeps every weight the input supports, never learns the unexpected feature (it stays 0) and lets the unsupported weight fall as (1 − r)^k, while explaining away moves every supported weight, the unexpected one included, as 1/2 + (w0 − 1/2)(1 − 2r)^k, to within 1e-3 of one half by trial 60 (closed forms checked to 1e-12); attention as gain, integrated by RK4, lifts a weak input relatively more than a strong one and agrees with laminar.gainToy. Negative control: the explaining-away run fails the never-learns-the-unexpected check.',
    () => {
      const at = (rule, I, w0, r, k) => drift({ rule, I, w0, r, trials: k }).at(-1).w;
      let sup = null;
      const res = every(grid([0.1, 0.2, 0.3, 0.45], [0, 1, 2, 3, 4]), ([r, noise]) => {
        const miss = (noise + 2) % 5; const I = [1, 1, 1, 1, 1].map((v, i) => (i === miss ? 0 : v)); const w0 = I.map((_, i) => (i === noise ? 0 : 1));
        for (const k of [12, 60]) {
          const a = at('art', I, w0, r, k); const s = at('suppress', I, w0, r, k);
          for (let i = 0; i < 5; i += 1) {
            const wantA = I[i] ? w0[i] : w0[i] * (1 - r) ** k; const wantS = I[i] ? 0.5 + (w0[i] - 0.5) * (1 - 2 * r) ** k : w0[i] * (1 - r) ** k;
            if (!near(a[i], wantA, 1e-12)) return `matching weight ${i} at trial ${k}: ${a[i]}`;
            if (!near(s[i], wantS, 1e-12)) return `explaining-away weight ${i} at trial ${k}: ${s[i]}`;
          }
          if (a[noise] !== 0) return 'matching learned the unexpected feature';
          if (k === 60 && I.some((v, i) => v && !near(s[i], 0.5, 1e-3))) return `explaining away at trial 60: ${s}`;
          sup = s[noise];
        }
        const g = (E) => { const before = cellRK4({ A: 1, B: 1, C: 0, E, N: 0 }); const after = cellRK4({ A: 1, B: 1, C: 0, E: 2 * E, N: 0 }); return { before, after, change: after / before - 1 }; };
        const weak = g(0.1 + r); const strong = g(4 + 10 * r); const ref = gainToy(0.1 + r, { A: 1, B: 1, gT: 1 });
        if (!near(weak.before, ref.before, 1e-9) || !near(weak.after, ref.after, 1e-9)) return 'gain disagrees with gainToy';
        return weak.change > strong.change ? true : 'gain';
      });
      return control(res, () => sup !== 0, 'explaining away left the unexpected weight at 0');
    }),
  // ------------------------------------------------------------- dive c08d1 ------------------------------------------------
  'c08d1.many-to-one': P('Many shapes, one funnel: after a letter is learned, every variant of it with one cell missing resonates with the same category (no new category), whatever the vigilance, because its match with the prototype is complete.',
    () => every(KS.flatMap((k) => LETTER[k].map((v, i) => (v ? [k, i] : null)).filter(Boolean).slice(0, 4)).flatMap(([k, i]) => [0.5, 0.9].map((rho) => [k, i, rho])), ([k, i, rho]) => {
      const v = LETTER[k].map((x, j) => (j === i ? 0 : x));
      const t = art1([{ id: k, v: LETTER[k] }, { id: 'v', v }], { rho }).trace.at(-1);
      return t.chosen === 0 && !t.isNew && near(t.match, 1) ? true : `${k} minus cell ${i}`;
    })),
  'c08d1.thread': P('A thread pulled to the bell: integrating the outstar law dz/dt = M f (h − z) by RK4 (f = 1, two starting patterns, two bell patterns, M 0.5 to 2, t 1 and 3) agrees with learn.outstar to 1e-9, and every weight not already at the bell moves strictly nearer to it. Negative control: the same integration stopped at half the time disagrees with outstar by more than 1e-6.',
    () => {
      const run = (z0, h, M, t) => rk4((s, z) => z.map((zi, i) => M * (h[i] - zi)), z0, 0, t, t / 400);
      return control(every(grid([[0, 0, 0], [0.5, 0.2, 0.9]], [[1, 0, 0], [0, 1, 0.5]], [0.5, 1, 2], [1, 3]), ([z0, h, M, t]) => {
        const z = run(z0, h, M, t); const ref = outstar(z0, h, 1, M, t);
        if (z.some((zi, i) => !near(zi, ref[i], 1e-9))) return `RK4 ${z} against outstar ${ref}`;
        return z.every((zi, i) => z0[i] === h[i] || Math.abs(zi - h[i]) < Math.abs(z0[i] - h[i])) ? true : 'a weight did not move nearer';
      }), () => run([0, 0, 0], [1, 0, 0], 1, 1.5).some((zi, i) => !near(zi, outstar([0, 0, 0], [1, 0, 0], 1, 1, 3)[i], 1e-6)), 'an early-stopped run matched');
    }),
  'c08d1.one-to-many': P('A second prediction about one object: for every ordered pair of our letters, with the winner replaced by the input the first is erased whenever the second wins its category, while with the matching rule (vigilance 0.9) the first keeps its prototype unless the second matches it at vigilance, when it is refined to their overlap.',
    () => every(KS.flatMap((x) => KS.filter((y) => y !== x).map((y) => [x, y])), ([x, y]) => {
      const seq = [{ id: x, v: LETTER[x] }, { id: y, v: LETTER[y] }];
      const rep = art1(seq, { rho: 0.9, rule: 'replace' });
      if (rep.trace[1].chosen === 0 && (rep.categories.length !== 1 || !same(rep.categories[0].w, LETTER[y]))) return 'replace kept the first';
      const m = art1(seq, { rho: 0.9 }); const w = m.categories[0].w;
      const fits = matchOf(LETTER[y], LETTER[x]) >= 0.9;
      return same(w, fits ? and(LETTER[x], LETTER[y]) : LETTER[x]) ? true : `${x} then ${y}`;
    })),
  'c08d1.amnesia': P('With the orienting system gone, vigilance is zero: over any four of our letters shown three times (70 sets), art1 at vigilance 0 ends with exactly the prototypes of ART written again without any search (the first choice always wins), and with strictly fewer categories than at vigilance 0.9 (distinct letters merged). Negative control: the search-free run disagrees with art1 at vigilance 0.9 for A B C D, which the same comparison catches.',
    () => control(every(SETS4, (S) => {
      const z = art1(thrice(S), { rho: 0 }).categories.map((c) => c.w); const h = art1(thrice(S), { rho: 0.9 }).categories.length;
      if (!sameSet(noSearch(thrice(S)), z)) return 'vigilance 0 is not the search-free run';
      return z.length < h ? true : `not fewer categories: ${z.length} against ${h}`;
    }), () => !sameSet(noSearch(thrice(['A', 'B', 'C', 'D'])), art1(thrice(['A', 'B', 'C', 'D']), { rho: 0.9 }).categories.map((c) => c.w)), 'search-free matched vigilance 0.9')),
  // ------------------------------------------------------------- dive c08d2 ------------------------------------------------
  'c08d2.on-off': P('Unoriented cells around a dark line (our balanced centre-surround cells): for centre widths 0.4 and 0.5, surround widths 1.3 to 2 and gaps 0.75 to 1.5, the four readings of ehrenstein() (midpoint sums) agree within 1% with the exact Gaussian integrals over the line (products of erf), and on the exact values an ON cell beside the flank responds more than one beyond the end, and an OFF cell inside the line near its end more than one at its middle.',
    () => every(grid([0.4, 0.5], [1.3, 1.5, 2.0], [0.75, 1.0, 1.25, 1.5]), ([sc, ss, gap]) => {
      const o = { ...EHR, sc, ss, gap, dx: 0.1 }; const e = ehrenstein(o); const x = ehrExact(o);
      for (const k of ['flank', 'end', 'offEnd', 'offMid']) if (!near(e[k], x[k], 0.01 * x[k])) return `${k}: sum ${e[k]} against exact ${x[k]}`;
      if (!(x.flank > x.end)) return `ON flank ${x.flank} end ${x.end}`;
      return x.offEnd > x.offMid ? true : `OFF end ${x.offEnd} mid ${x.offMid}`;
    })),
  'c08d2.feedback': P('Matched feedback reverses the prediction: with the end\'s input read from the LGN toy, the end and flank cells integrated by RK4 from rest rest where ehrenstein() puts them (to 1e-9); without feedback the end is dimmer than its flank, and with an on-centre gain of 1 to 3 at the ends and an off-surround of 0.3 to 1 at the flanks the end is brighter. Negative control: with no gain and no off-surround the end stays dimmer, which the check catches.',
    () => {
      const check = (gain, side) => {
        const e = ehrenstein({ ...EHR, gain, side }); const r = feedbackRK4(e.end / e.flank, gain, side);
        if (![[r.beforeEnd, e.before.end], [r.beforeFlank, e.before.flank], [r.afterEnd, e.after.end], [r.afterFlank, e.after.flank]].every(([a, b]) => near(a, b, 1e-9))) return 'RK4 disagrees with ehrenstein()';
        if (!(r.beforeEnd < r.beforeFlank)) return 'no dark prediction';
        return r.afterEnd > r.afterFlank ? true : `gain ${gain}, side ${side}`;
      };
      return control(every(grid([1, 1.5, 2, 3], [0.3, 0.5, 0.7, 0.9, 1.0]), ([gain, side]) => check(gain, side)), () => check(0, 0) !== true, 'no feedback still reversed');
    }),
  'c08d2.signature': P('The steady-state signature the experiments test: for A from 0.1 to 8 and B = C from 0.5 to 3 (21 settings), the four cases integrated by RK4 from rest agree with art.matchCases (to 1e-9), and on the integrated values a prime rests at 0, a mismatch rests at 0, a match fires, and a match stays below input alone (its amplification needs the loop). Negative control: with C = B/2 a prime fires, which the check catches.',
    () => control(every(grid([0.1, 0.25, 0.5, 1, 2, 4, 8], [0.5, 1, 3]), ([A, B]) => {
      const p = { A, B, C: B }; const r = casesRK4(p); const c = matchCases(p);
      if (!['bottomUp', 'prime', 'match', 'mismatch'].every((k) => near(r[k], c[k].x, 1e-9))) return 'RK4 disagrees with matchCases';
      return signature(r) ? true : 'signature';
    }), () => !signature(casesRK4({ A: 0.5, B: 1, C: 0.5 })), 'an unbalanced cell passed')),
  'c08d2.attended': P('For every one of the 256 inputs on eight features and every place of the prototype, the cells left firing are exactly I ∧ V.',
    () => every(grid(Array.from({ length: 256 }, (_, n) => n), [0, 1, 2, 3]), ([n, s]) => {
      const I = bits(n, 8); const r = row({ I, shift: s });
      return same(r.attended, and(I, placed(ROW.V, s, 8))) ? true : `input ${n} place ${s}`;
    }), { cases: 1024, domain: 'all 256 inputs on eight features × the four places of the prototype' }),
  // ------------------------------------------------------------- dive c08d3 ------------------------------------------------
  'c08d3.derive': P('Setting the rate to zero is right: for every case tried, x = [B(I + T) − C(αT + U)]/[A + I + T + αT + U] makes the rate exactly zero, and integrating dx/dt from rest lands on it.',
    () => every(grid([0.5, 1], [[1, 1], [1, 2]], [[1, 0, 0], [0, 1, 0], [1, 1, 0], [1, 0, 1], [2, 1, 0.5]], [0.5, 1]), ([A, [B, C], [I, T, U], alpha]) => {
      const q = { A, B, C, I, T, alpha, U }; const x = fullCell(q);
      if (!near(fullRate(x, q), 0, 1e-12)) return 'rate not zero';
      let y = 0; const dt = 0.002; for (let k = 0; k < 6000; k += 1) y += dt * fullRate(y, q);
      return near(y, x, 1e-6) ? true : `integrated ${y} against ${x}`;
    })),
  'c08d3.art-matching': P('The four cases of the counting rule for A from 0.1 to 8 and B = C from 0.5 to 3, integrated by RK4 from rest: input alone fires, a prime is silent at 0, a match fires, a mismatch is suppressed to 0, each as art.matchCases says (fires flags and values to 1e-9); at A = 0.5, B = C = 1 the integrated values are the printed 0.667, 0, 0.286 and 0 (to 5e-4). Negative control: with C = B/2 the prime fires, which the check catches.',
    () => {
      const check = (p) => {
        const r = casesRK4(p); const c = matchCases(p);
        for (const k of ['bottomUp', 'prime', 'match', 'mismatch']) if (!near(r[k], c[k].x, 1e-9) || (r[k] > FIRES) !== c[k].fires) return `${k} disagrees`;
        return r.bottomUp > FIRES && Math.abs(r.prime) < FIRES && r.match > FIRES && Math.abs(r.mismatch) < FIRES ? true : 'cases';
      };
      const res = control(every(grid([0.1, 0.25, 0.5, 1, 2, 4, 8], [0.5, 1, 3]), ([A, B]) => check({ A, B, C: B })), () => check({ A: 0.5, B: 1, C: 0.5 }) !== true, 'an unbalanced prime passed');
      if (!res.ok) return res;
      const r = casesRK4(P0); const shown = [0.667, 0, 0.286, 0];
      return [r.bottomUp, r.prime, r.match, r.mismatch].every((v, i) => near(v, shown[i], 5e-4)) ? { ok: true, cases: res.cases + 1 } : { ok: false, cases: res.cases + 1, fault: 'printed values' };
    }),
  'c08d3.balance': P('A lens that only primes: an expectation alone (T = 1 or 2, no input, A = 0.5, B/C of 1, 1/2 and 2) integrated by RK4 from rest stays at or below rest exactly when its off-surround gain α onto its own on-centre is at least B/C (eight values of α from 0 to 3 for each), and bisection on the integrated cell\'s sign finds the threshold α at B/C to within 1e-3. Negative control: the check refuses a claimed threshold of 0.5·B/C.',
    () => {
      const rests = (alpha, B, C, T) => cellRK4({ A: 0.5, B, C, E: T, N: alpha * T }) <= FIRES;
      const threshold = (B, C, T) => { let lo = 0; let hi = 4; for (let k = 0; k < 20; k += 1) { const m = (lo + hi) / 2; if (rests(m, B, C, T)) hi = m; else lo = m; } return hi; };
      const res = every(grid([0, 0.25, 0.5, 0.75, 1, 1.5, 2, 3], [[1, 1], [1, 2], [2, 1]], [1, 2]), ([alpha, [B, C], T]) => {
        if (rests(alpha, B, C, T) !== (alpha >= B / C - 1e-12)) return `α ${alpha}, B ${B}, C ${C}`;
        return alpha !== 0 || near(threshold(B, C, T), B / C, 1e-3) ? true : `threshold ${threshold(B, C, T)} against ${B / C}`;
      });
      return control(res, () => rests(0.5, 1, 1, 1) === false, 'a prime at α = 0.5·B/C counted as resting');
    }),
  'c08d3.restoration': P('Phonemic restoration: any noise that contains the expected sounds fires exactly the expected sounds (two against one) wherever the prototype stands, while silence fires nothing (one against one).',
    () => every(grid([0, 1, 2, 3], Array.from({ length: 8 }, (_, n) => n)), ([s, n]) => {
      const V = placed(ROW.V, s, 8); const extra = bits(n, 3); let k = 0;
      const I = V.map((v) => (v ? 1 : extra[(k++) % 3]));
      const r = row({ I, shift: s });
      if (!same(r.attended, V)) return `noise ${n} at ${s}`;
      return row({ I, shift: s, input: false }).attended.some(Boolean) ? 'silence fired' : true;
    })),
});

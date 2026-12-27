/**
 * Station rf14 (book cmrbf): every number its films show, computed from js/core/cmrbf/prob.js, chance.js and the station's own
 * rf14-film.js, then rounded half up for the screen. Nothing is typed by hand except the examples (the plan's, section 4 rf14,
 * or ours, labelled "our example" on screen). Seeded runs are computed once, at load, and only read by time in the sets.
 */
import { outcomes2d6, share, atLeastOne, birthday, firstBirthday, galton, galtonGap, galtonFirstBelow, irwinHallPeak, sdOfMean, cauchyTail, doorCode } from '../../../../core/cmrbf/chance.js';
import { pdfNormal, cdfNormal, binomial, entropy, surprisal } from '../../../../core/cmrbf/prob.js';
import * as F from '../../../../core/cmrbf/rf14-film.js';
import { fmt } from './rf07-values.js';

export { F, fmt, galton, galtonGap, pdfNormal, cdfNormal, binomial, entropy };
const f4 = (x) => fmt(x, 4);

// ---- the tray: sample space, events, axioms ---------------------------------------------------------------------------------
export const OUT = outcomes2d6();
const n = (ev) => OUT.filter(ev).length;
export const EV = Object.freeze({
  seven: (o) => o.sum === 7, firstSix: (o) => o.a === 6, tenUp: (o) => o.sum >= 10, elevenUp: (o) => o.sum >= 11,
  evenA: (o) => o.a % 2 === 0, evenB: (o) => o.b % 2 === 0,
});
export const TRAY = Object.freeze({
  seven: n(EV.seven), p7: f4(share(OUT, EV.seven)), tent: [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((s) => n((o) => o.sum === s)),
  a: n(EV.firstSix), b: n(EV.tenUp), ab: n((o) => EV.firstSix(o) && EV.tenUp(o)), aub: n((o) => EV.firstSix(o) || EV.tenUp(o)),
  even: n((o) => EV.evenA(o) && EV.evenB(o)), pEven: f4(share(OUT, (o) => EV.evenA(o) && EV.evenB(o))),
  notSeven: f4(1 - share(OUT, EV.seven)),
}); // 6 0.1667 [1..6..1] | 6 6 3 9 | 9 0.2500 | 0.8333

// ---- throws: independence and the complement trick ---------------------------------------------------------------------------
export const THROW = Object.freeze({
  six4: f4(atLeastOne(1 / 6, 4)), dbl24: f4(atLeastOne(1 / 36, 24)), none4: f4((5 / 6) ** 4), none24: f4((35 / 36) ** 24),
  naive: f4(4 / 6), six4v: atLeastOne(1 / 6, 4), dbl24v: atLeastOne(1 / 36, 24),
}); // 0.5177 0.4914 0.4823 0.5086 0.6667
/** One seeded sample run of the throws (our example): four faces of one die, then 24 pairs. */
const tr = F.rng(1404);
export const RUN4 = Object.freeze(Array.from({ length: 4 }, () => 1 + Math.floor(6 * tr())));
export const RUN24 = Object.freeze(Array.from({ length: 24 }, () => [1 + Math.floor(6 * tr()), 1 + Math.floor(6 * tr())]));

// ---- birthdays -----------------------------------------------------------------------------------------------------------------
const season = Array.from({ length: 365 }, (_, d) => 1 + 0.1 * Math.cos((2 * Math.PI * d) / 365));
let mine = 1; while (atLeastOne(1 / 365, mine) < 0.5) mine += 1;
export const BDAY = Object.freeze({
  p23: f4(birthday(23)), p22: f4(birthday(22)), p30: f4(birthday(30)), p50: f4(birthday(50)), first: firstBirthday(0.5), pairs: (23 * 22) / 2,
  mine, season: fmt(birthday(23, season), 5), plain: fmt(birthday(23), 5),
  curve: Array.from({ length: 61 }, (_, k) => birthday(k)),
}); // 0.5073 0.4757 0.7063 0.9704 23 253 253 0.50901 0.50730

// ---- conditioning ------------------------------------------------------------------------------------------------------------
const FAM = ['BB', 'BG', 'GB', 'GG'];
export const COND = Object.freeze({
  aGivenB: f4(share(OUT, EV.elevenUp, EV.firstSix)), bGivenA: f4(share(OUT, EV.firstSix, EV.elevenUp)),
  boys: share(FAM, (s) => s === 'BB', (s) => s.includes('B')), boysElder: share(FAM, (s) => s === 'BB', (s) => s[0] === 'B'),
  inB: n(EV.firstSix), both: n((o) => EV.firstSix(o) && EV.elevenUp(o)), inA: n(EV.elevenUp),
}); // 0.3333 0.6667 1/3 1/2 6 2 3

// ---- the beam: expectation and variance ------------------------------------------------------------------------------------------
const FACES = [1, 2, 3, 4, 5, 6]; const SIXTH = FACES.map(() => 1 / 6);
const die = F.moments(FACES, SIXTH);
const SUMS = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]; const TENT = TRAY.tent.map((c) => c / 36);
const two = F.moments(SUMS, TENT); const same = F.moments(FACES.map((v) => 2 * v), SIXTH); const opp = F.moments([7], [1]);
export const BEAM = Object.freeze({
  faces: FACES, sixth: SIXTH, sums: SUMS, tent: TENT, mean: f4(die.mean), var: f4(die.variance), sq: f4(91 / 6), fulcrum: F.balancePoint(FACES, SIXTH),
  twoMean: fmt(two.mean, 0), twoVar: f4(two.variance), sameVar: f4(same.variance), oppVar: f4(opp.variance),
  dieV: die, twoV: two, sameV: same,
}); // 3.5000 2.9167 15.1667 | 7 5.8333 11.6667 0.0000

// ---- the binomial and the Cauchy beam ----------------------------------------------------------------------------------------------
const b10 = binomial(10, 0.5); const bm = F.moments(b10.map((_, k) => k), b10);
export const BIN = Object.freeze({
  shares: b10.slice(), s5: f4(b10[5]), ge8: f4(b10[8] + b10[9] + b10[10]), c105: 252, mean: fmt(bm.mean, 0), var: fmt(bm.variance, 1),
  row: b10.map(f4), cauchy: f4(cauchyTail(10)), run: F.cauchyRun(400),
}); // 0.2461 0.0547 252 5 2.5 | 0.0635

// ---- the bell ----------------------------------------------------------------------------------------------------------------
export const BELL = Object.freeze({
  peak: f4(pdfNormal(0)), root: f4(Math.sqrt(2 * Math.PI)), w: [1, 2, 3].map((k) => f4(cdfNormal(k) - cdfNormal(-k))), fwhm: f4(2 * Math.sqrt(2 * Math.log(2))),
  half: f4(Math.sqrt(2 * Math.log(2))), tail3: f4(2 * (1 - cdfNormal(3))), phi1: f4(cdfNormal(1)),
}); // 0.3989 2.5066 [0.6827 0.9545 0.9973] 2.3548 1.1774 0.0027 0.8413

// ---- the pegboard: the central limit theorem ---------------------------------------------------------------------------------------
const b100 = binomial(100, 0.5); let le55 = 0; for (let k = 0; k <= 55; k += 1) le55 += b100[k];
export const PEG = Object.freeze({
  gap10: f4(galtonGap(10)), gap20: f4(galtonGap(20)), first5: galtonFirstBelow(0.005, 0.5), first9: galtonFirstBelow(0.005, 0.9),
  exact: f4(le55), corr: f4(cdfNormal(55.5, 50, 5)), raw: f4(cdfNormal(55, 50, 5)),
  ih3: fmt(irwinHallPeak(3), 4), g3: f4(pdfNormal(1.5, 1.5, 0.5)), ih2: fmt(irwinHallPeak(2), 4), g2: f4(pdfNormal(1, 1, Math.sqrt(1 / 6))),
  walks: F.walks(240, 10, 0.5, 1414), counts: F.saltCounts(240, 10, 0.5, 1414),
}); // 0.0062 0.0022 11 173 0.8644 0.8643 0.8413 0.7500 0.7979 1.0000 0.9772
/** Gaussian density of the same mean and variance as rows of nails with bias p, at bin k. */
export const outline = (rows, p, k) => pdfNormal(k, rows * p, Math.sqrt(rows * p * (1 - p)));

// ---- the hold: build the bell -------------------------------------------------------------------------------------------------------
const hc = new Map();
/** Rows and bias as dialled: shares, gap, the rebinned heaps (computed when first asked, kept). */
export function holdAt(rows, p) {
  const key = `${rows}|${p}`; if (hc.has(key)) return hc.get(key);
  const shares = galton(rows, p); const gap = galtonGap(rows, p);
  const out = Object.freeze({ rows, p, shares, gap, heaps: F.rebin(shares, 11), mean: rows * p, sd: Math.sqrt(rows * p * (1 - p)) });
  if (hc.size > 400) hc.delete(hc.keys().next().value);
  hc.set(key, out); return out;
}

// ---- dive 1: noise and averaging ------------------------------------------------------------------------------------------------------
export const NS = [1, 4, 16, 64];
export const AVG = Object.freeze({
  sd: NS.map((k) => f4(sdOfMean(k))), sdv: NS.map((k) => sdOfMean(k)), rho: NS.map((k) => f4(sdOfMean(k, 1, 0.1))), rhov: NS.map((k) => sdOfMean(k, 1, 0.1)), floor: f4(Math.sqrt(0.1)),
  thr: [0.5, 1, 1.5, 2].map((t) => ({ t, fa: f4(1 - cdfNormal(t)), miss: f4(cdfNormal(t - 2)) })), above: f4(1 - cdfNormal(0.5)),
}); // 1 0.5 0.25 0.125 | 1 0.5701 0.3953 0.3377 | 0.3162 | (0.3085, 0.0668) ... | 0.3085

// ---- dive 2: surprise and information ---------------------------------------------------------------------------------------------------
const H = (p) => entropy([p, 1 - p]);
export const INFO = Object.freeze({
  s8: f4(surprisal(1 / 8)), s1000: f4(surprisal(1 / 1000)), nats: f4(surprisal(1 / 8, Math.E)), ln2: f4(Math.LN2), s2: f4(surprisal(1 / 2)),
  coin: f4(H(0.5)), die: f4(entropy(SIXTH)), skew: f4(H(0.9)), four: f4(entropy([0.5, 0.25, 0.125, 0.125])), letters: f4(entropy(Array(26).fill(1 / 26))),
  h3: f4(H(0.3)), code4: doorCode([0.5, 0.25, 0.125, 0.125]), dieCode: fmt(doorCode(SIXTH).average, 4), dieLens: doorCode(SIXTH).lengths.slice().sort(),
  gauss: f4(F.diffEntropy('gauss')), laplace: f4(F.diffEntropy('laplace')), uniform: f4(F.diffEntropy('uniform')), Hp: H,
}); // 3.0000 9.9658 2.0794 0.6931 | 1.0000 2.5850 0.4690 1.7500 4.7004 | 0.8813 | 2.6667 | 2.0471 1.9427 1.7925

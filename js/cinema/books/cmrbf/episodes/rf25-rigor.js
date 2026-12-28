/**
 * Station rf25 (book cmrbf): the proofs its film and dives rest on. Every case could fail, and none compares a formula with itself:
 * the crests the flume draws against λ = c/f and their speed against c; the decibel of a pressure against 10 log₁₀ of its squared
 * ratio and the rung it reaches; the level change of a point source from the areas of two spheres; the ringing string against
 * Greenwood's place, and its side (higher tones toward the base); the bells' log spacing against log₂(1 + 1/n) for any pitch; the
 * sieve on harmonics 2 to 5 of 20 pitches and the comb's teeth that light; the meeting place of two pulses on the bridge, found by
 * their motion, against the detector Jeffress's delays pick, and its side; the far ear's path traced round a circle against
 * Woodworth's formula; the streams' exclusive allocation on 20 mixtures; formant log ratios under 20 scalings. Each proof names
 * the premise whose removal breaks it; the station test removes it and watches the proof fail.
 */
import * as H from '../../../../core/cmrbf/hearing.js';
import * as F from '../../../../core/cmrbf/rf25-film.js';
import * as A from '../../../../core/cmrb/audio.js';
import { P as Pr, fail } from '../../../dive-kit.js';
import { crests, S, CV, placeX, stringAt, stringX, fx, BB, caught } from './rf25-kit.js';

export function run(cases) {
  let n = 0;
  for (const [ok, why] of cases) { n += 1; if (!ok) return fail(n, why); }
  return { ok: true, cases: n };
}
const near = (a, b, tol) => Math.abs(a - b) <= tol;
const range = (n) => Array.from({ length: n }, (_, i) => i);

/** The flume: for 20 tones, the crests drawn stand λ S apart and move CV in a second, with c the speed (a premise one can change). */
export const troughCheck = (c = 343) => run(range(20).map((k) => {
  const f = 300 * 1.12 ** k; const cs = crests(f, 1.3); const lam = (c / f) * S; const gaps = cs.slice(1).map((x, i) => x - cs[i]);
  const later = crests(f, 1.3 + 0.01); const moved = later.reduce((m, x) => (Math.abs(x - cs[1] - CV * 0.01) < Math.abs(m - cs[1] - CV * 0.01) ? x : m), later[0]) - cs[1]; const ok = gaps.length >= 1 && gaps.every((g) => near(g, lam, 1e-9)) && near(moved / 0.01, CV, 1e-6) && near(f * (H.wavelength(f)), 343, 1e-9);
  return [ok, `${f} Hz: gaps ${gaps[0]} against ${lam}`];
}));
/** The ladder: for 20 pressures, 20 log₁₀(p/p₀) equals 10 log₁₀ of the squared ratio, and the level lies between the rungs whose pressures bracket p. */
export const decibelCheck = (factor = 20) => run(range(20).map((k) => {
  const p = 2e-5 * 10 ** (0.33 * k + 0.07); const L = (factor / 20) * H.dbSpl(p); const viaI = F.intensityLevelOfPressure(p / H.P0); const rung = Math.floor(L / 20);
  return [near(L, viaI, 1e-9) && H.P0 * 10 ** rung <= p * (1 + 1e-12) && p < H.P0 * 10 ** (rung + 1), `p ${p}: ${L} against ${viaI}`];
}));
/** Twice as far: for 20 distances and 20 ratios m, the areas of the two spheres give 20 log₁₀(1/m) dB, the change of halving the pressure m-fold. */
export const rangeCheck = (power = 2) => run(range(20).map((k) => {
  const r = 0.2 + 0.4 * k; const m = 1.5 + 0.25 * k; const d = 10 * Math.log10((4 * Math.PI * r ** power) / (4 * Math.PI * (m * r) ** power));
  return [near(d, F.distanceLevel(r, m * r), 1e-9) && near(d, H.dbRatio(1 / m, 'pressure'), 1e-9), `r ${r}, m ${m}: ${d}`];
}));
/** The harp: for 20 tones the lit string is the one nearest Greenwood's place, the round trip holds, and a higher tone rings nearer the base (left). */
export const harpCheck = (toBase = 1) => { let prev = Infinity; return run(range(20).map((k) => {
  const f = 30 * 1.4 ** k; const xp = H.greenwoodInverse(f); const i = stringAt(xp); const x = placeX(xp); const back = H.greenwood(xp);
  const nearest = range(26).every((j) => Math.abs(stringX(j) - x) >= Math.abs(stringX(i) - x) - 1e-12); const side = toBase * (x - prev) < 0; prev = x;
  return [nearest && near(back, f, 1e-6 * f) && (k === 0 || side), `${f} Hz: string ${i}, x ${x}`];
})); };
/** The beam: for 20 pitches, bells n f₀ stand so·log₂ n from the first, gaps so·log₂(1 + 1/n), the same for every f₀ (a log axis). */
export const harmonicCheck = (axis = fx) => run(range(20).map((k) => {
  const f0 = 100 + 10 * k; const xs = [1, 2, 3, 4].map((n) => axis(n * f0)); const ok = [1, 2, 3].every((n) => near(xs[n] - xs[n - 1], BB.so * Math.log2(1 + 1 / n), 1e-9)) && near(xs[2] - xs[0], BB.so * Math.log2(3), 1e-9);
  return [ok, `f₀ ${f0}: ${xs.join(', ')}`];
}));
/** The sieve: for the 20 fundamentals 100..290 Hz, harmonics 2 to 5 alone return f₀ within 0.5 %, and every component lights a tooth. */
export const sieveCheck = (decay = 0.5) => run(range(20).map((k) => {
  const f0 = 100 + 10 * k; const comps = [2, 3, 4, 5].map((n) => n * f0); const p = A.sieve(comps, { decay }).pitch;
  return [Math.abs(p / f0 - 1) < 0.005 && comps.every((f) => caught(f, p)), `f₀ ${f0}: sieve ${p}`];
}));
/**
 * The bridge: pulses leave the two ends; the left one starts itd earlier when the sound comes from the left (itd > 0). Their
 * meeting place, found by their motion, against the detector Jeffress's delays choose; a sound from the left meets on the right half.
 * ears = -1 swaps the ears (a premise): then the side is wrong.
 */
export const meetX = (itd, x0, x1, v, ears = 1) => { const tl = ears > 0 ? 0 : itd; const tr = ears > 0 ? itd : 0; const t = (x1 - x0 + v * (tl + tr)) / (2 * v); return x0 + v * (t - tl); };
export const bridgeCheck = (ears = 1) => run(range(20).map((k) => {
  const itd = -0.57 + 0.06 * k; const n = 7; const step = 0.1; const x0 = 0; const x1 = 6; const v = (x1 - x0) / ((n - 1) * step); // a delay step is one detector spacing
  const x = meetX(itd, x0, x1, v, ears); const j = F.jeffress(itd, n, step).winner; const xj = x0 + (j * (x1 - x0)) / (n - 1);
  const sameSide = Math.abs(itd) < 1e-9 || Math.sign(x - (x0 + x1) / 2) === Math.sign(itd);
  return [Math.abs(x - xj) <= (x1 - x0) / (n - 1) / 2 + 1e-9 && sameSide, `itd ${itd}: meet ${x}, detector ${j}`];
}));
/** Woodworth by tracing: the near ear's lead (projection) and the far ear's lag (the grazing point found on a fine circle, then the arc). */
export function tracedITD(theta, r = F.HEAD_R, c = F.SOUND_C, arc = true) {
  const u = [Math.sin(theta), Math.cos(theta)]; let best = null; // ears at (±r, 0), front +y; the source toward +x for θ > 0
  for (let i = 0; i <= 72000; i += 1) { const a = (i / 72000) * 2 * Math.PI; const p = [r * Math.cos(a), r * Math.sin(a)]; const d = Math.abs(p[0] * u[0] + p[1] * u[1]); const toFar = Math.hypot(p[0] + r, p[1]); if (p[0] <= 1e-12 && (!best || d < best.d - 1e-15 || (Math.abs(d - best.d) < 1e-15 && toFar < best.toFar))) best = { a, d, toFar }; }
  const lead = r * Math.sin(theta); const lag = arc ? r * Math.abs(Math.PI - best.a) : 0;
  return (lead + lag) / c;
}
export const woodworthCheck = (arc = true) => run(range(20).map((k) => {
  const th = (k + 1) * (Math.PI / 2) / 20; const t = tracedITD(th, F.HEAD_R, F.SOUND_C, arc); const w = A.woodworth(th);
  return [near(t, w, 1e-7) && t > F.woodworthLow(0) && (k === 0 || w > A.woodworth(k * (Math.PI / 2) / 20)), `${(th * 180) / Math.PI}°: traced ${t}, formula ${w}`];
}));
/** Streams: 20 mixtures of {a, 2a, 3a, 4a} and {b, 2b, 3b}, b ≈ 1.55 a: each component claimed once, the strips' pitches within 1 % of a and b. */
export const streamCheck = (strips = 3) => run(range(20).map((k) => {
  const a = 150 + 5 * k; const b = Math.round(a * 1.55); const mix = [a, 2 * a, 3 * a, 4 * a, b, 2 * b, 3 * b].sort((x, y) => x - y); const s = A.streams(mix, { strips }); const all = s.flatMap((x) => x.members);
  return [all.length === 7 && new Set(all).size === 7 && Math.abs(s[0].pitch / a - 1) < 0.01 && Math.abs(s[1].pitch / b - 1) < 0.01, `a ${a}, b ${b}: ${JSON.stringify(s.map((x) => x.members))}`];
}));
/** Vowels: for 20 speaker scalings g, log₂(F2/F1) of both vowels is unchanged while F2 itself moves by log₂ g octaves. */
export const vowelCheck = (logRatio = true) => run(range(20).map((k) => {
  const g = 0.8 + 0.025 * k; const r = (F1, F2) => (logRatio ? Math.log2(F2 / F1) : F2 - F1); const ok = [[270, 2290], [730, 1090]].every(([a, b]) => near(r(g * a, g * b), r(a, b), 1e-9) && (g === 1 || Math.abs(Math.log2((g * b) / b)) > 1e-3));
  return [ok, `g ${g}`];
}));

/** The coincidence detector over its whole domain, with a threshold (a premise one can lower). */
export const andCheck = (th = 1.5) => run([[0, 0], [0, 1], [1, 0], [1, 1]].map(([a, b]) => { const y = Math.max(0, a + b - th); return [(y > 0) === (a === 1 && b === 1) && (th !== 1.5 || near(y, F.coincide(a, b), 1e-12)), `(${a}, ${b}): ${y}`]; }));

/** Phase: for 20 ITDs, the lead 2π f ITD is under half a cycle just below 1/(2 ITD) and over it just above; a lead φ draws the same wave as a lag 2π − φ. */
export const phaseCheck = (limit = (itd) => 1 / (2 * itd)) => run(range(20).map((k) => {
  const itd = (0.1 + 0.05 * k) / 1000; const fl = limit(itd); const lead = (f) => 2 * Math.PI * f * itd; const below = lead(0.99 * fl); const above = lead(1.01 * fl);
  const same = range(16).every((i) => { const t = i / (16 * 1.01 * fl); return near(Math.sin(2 * Math.PI * 1.01 * fl * t - above), Math.sin(2 * Math.PI * 1.01 * fl * t + (2 * Math.PI - above)), 1e-9); });
  return [below < Math.PI && above > Math.PI && above < 2 * Math.PI && same, `ITD ${itd}: ${below}, ${above}`];
}));
/** Gallop: for 20 separations of 1 to 20 semitones, B hangs 0.62 s/12 above A on the row's log scale and its ERB-number gap grows with s. */
export const gallopCheck = (logAxis = true) => { let prev = 0; return run(range(20).map((k) => {
  const s = k + 1; const fb = 1000 * 2 ** (s / 12); const dy = logAxis ? 0.62 * Math.log2(fb / 1000) : 0.62 * (fb / 1000 - 1); const cams = F.erbNumber(fb) - F.erbNumber(1000); const ok = near(dy, (0.62 * s) / 12, 1e-12) && cams > prev; prev = cams;
  return [ok, `${s} semitones: ${dy}, ${cams} Cams`];
})); };
/** Claim: for 20 mixtures the first strip's members are exactly the tones within 0.02 octave of a multiple of its pitch (recounted here). */
export const claimCheck = (claim = 0.02) => run(range(20).map((k) => {
  const a = 150 + 5 * k; const b = Math.round(a * 1.55); const mix = [a, 2 * a, 3 * a, 4 * a, b, 2 * b, 3 * b].sort((x, y) => x - y); const s = A.streams(mix); const p = s[0].pitch;
  const mine = mix.filter((f) => Math.abs(Math.log2(f / (Math.max(1, Math.round(f / p)) * p))) < claim);
  return [mine.length === s[0].members.length && mine.every((f) => s[0].members.includes(f)), `a ${a}: ${mine} against ${s[0].members}`];
}));
/** Formants: for 20 voice pitches, the harmonic picked for each formant is a multiple of f₀ within f₀/2 of it and nearer than any other. */
export const formantCheck = (pick = F.nearestHarmonics) => run(range(20).map((k) => {
  const f0 = 80 + 10 * k; const Fs = [730, 1090, 270, 2290]; const h = pick(f0, Fs);
  return [h.every((x, i) => near(x / f0, Math.round(x / f0), 1e-9) && Math.abs(x - Fs[i]) <= f0 / 2 + 1e-9 && range(40).every((n) => Math.abs((n + 1) * f0 - Fs[i]) >= Math.abs(x - Fs[i]) - 1e-9)), `f₀ ${f0}: ${h}`];
}));

export const PROOFS = Object.freeze({
  'rf25.trough': Pr('the flume: for 20 tones from 300 to 2600 Hz, the crests the flume draws stand λ S = (343/f) × 2.8 units apart to 10⁻⁹, and move 343 × 2.8/1600 units a second: c = f λ at the scene\'s scale (20 cases); with c = 330 every case fails', () => troughCheck()),
  'rf25.decibels': Pr('the ladder: for 20 pressures from 23 µPa to 9 Pa, 20 log₁₀(p/p₀) equals 10 log₁₀ of the squared ratio (intensity) to 10⁻⁹, and the level lies between the rungs whose pressures, p₀ × 10ᵏ, bracket p (20 cases); with a factor 10 for pressure every case fails', () => decibelCheck()),
  'rf25.range': Pr('twice as far: for 20 distances r and ratios m, 10 log₁₀ of the areas 4πr² and 4π(m r)² equals the level change of a point source and that of cutting the pressure m-fold (20 cases); with areas growing as r every case fails', () => rangeCheck()),
  'rf25.harp': Pr('the harp: for 20 tones from 30 Hz to 18 kHz, the gold string is the one nearest Greenwood\'s place for the tone, f(x(f)) = f, and each higher tone rings nearer the base (20 cases); with the base at the other end every step goes the wrong way', () => harpCheck()),
  'rf25.harmonics': Pr('the log beam: for 20 pitches from 100 to 290 Hz, bells at f₀, 2f₀, 3f₀, 4f₀ stand 1.85 log₂(1 + 1/n) apart, the same pattern for every pitch (20 cases); on an axis linear in hertz every case fails', () => harmonicCheck()),
  'rf25.comb': Pr('the sieve: for 20 fundamentals from 100 to 290 Hz, harmonics 2 to 5 alone give back f₀ within 0.5 percent and each lights a tooth (20 cases); without the weights 1/√n the subharmonics tie and the check fails', () => sieveCheck()),
  'rf25d1.bridge': Pr('the bridge: for 20 time differences from −0.57 to 0.57 ms, the place where two pulses meet, found from their starts and speed, lies within half a spacing of the detector Jeffress\'s delays choose, on the right half when the left ear hears first (20 cases); with the ears swapped every sided case fails', () => bridgeCheck()),
  'rf25d1.head': Pr('the head: for 20 directions from 4.5° to 90°, the far ear\'s lag traced on a circle (the grazing point found among 72000, then the arc round to the ear) plus the near ear\'s lead r sin θ gives r(θ + sin θ)/c to 10⁻⁷ s, rising with θ (20 cases); without the arc every case fails', () => woodworthCheck()),
  'rf25d1.lantern': Pr('coincidence: over the whole domain of two pulses, each present (1) or absent (0), [a + b − 1.5]⁺ is above zero exactly when both are present, the AND (4 cases, the whole domain); with a threshold of 0.5 it fires for one pulse alone', () => andCheck(), { cases: 4, domain: 'the four pairs of pulses (a, b) in {0, 1}²' }),
  'rf25d1.phase': Pr('phase: for 20 time differences from 0.1 to 1.05 ms, the lead 2π f ITD is under half a cycle at 0.99 × 1/(2 ITD) and over it at 1.01 ×, where it draws the very wave a lag of 2π minus the lead draws (20 cases); with the limit put at 1/ITD every case fails', () => phaseCheck()),
  'rf25d2.claim': Pr('exclusive allocation: for 20 mixtures, the first comb\'s tones are exactly those within 0.02 octave of a multiple of its pitch, recounted here (20 cases); with a claim of 0.2 octave it takes tones of the other voice', () => claimCheck()),
  'rf25d2.gallop': Pr('the row: for separations of 1 to 20 semitones above 1 kHz, B hangs 0.62 × s/12 above A on the log scale and its distance in ERB-numbers grows with s (20 cases); on a scale linear in hertz the heights fail', () => gallopCheck()),
  'rf25d2.formants': Pr('formants: for 20 voice pitches from 80 to 270 Hz, the harmonic picked for each of four formants is a whole multiple of f₀ within f₀/2 of it and no other harmonic is nearer (20 cases); picking the multiple below fails', () => formantCheck()),
  'rf25d2.combs': Pr('two combs: for 20 mixtures of a, 2a, 3a, 4a with b, 2b, 3b (a from 150 to 245 Hz, b ≈ 1.55a), every component is claimed by exactly one comb, at pitches within 1 percent of a and b (20 cases); with a single comb the second family is never claimed', () => streamCheck()),
  'rf25d2.vowels': Pr('vowels: for 20 speaker scalings from 0.8 to 1.275, log₂(F2/F1) of the vowels of heed and hod is unchanged to 10⁻⁹ while F2 itself moves (20 cases); the plain difference F2 − F1 changes and fails', () => vowelCheck()),
});

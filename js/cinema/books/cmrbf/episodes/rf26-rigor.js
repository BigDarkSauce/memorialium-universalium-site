/**
 * Station rf26 (book cmrbf): the proofs its film and dives rest on. Every case could fail, and none compares a formula with itself:
 * the two loops the boats run (each leaves cortex and returns through the lock); the beads on the trays against the counts and
 * their shares; the gated dipole's two sides computed from its stores against dipole.js, fear ahead under the shock and relief
 * ahead after it; the chain's values driven to V = 1 from twenty starts, and the error walking back toward the light; the gate's
 * four cases; the sign of every chain of up to four links followed by a finite difference; the hourglasses' sites against the
 * closed form of the held step and their order; the learned peak against twenty intervals; the protected window; the stripes'
 * crossings and their spacing; the coactivation counts recounted; the least common multiple found by search. Each proof names the
 * premise whose removal breaks it; the station test removes it and watches the proof fail.
 */
import * as BM from '../../../../core/cmrbf/brainmap.js';
import * as F from '../../../../core/cmrbf/rf26-film.js';
import * as D from '../../../../core/cmrb/dipole.js';
import * as T from '../../../../core/cmrb/timing.js';
import * as G from '../../../../core/cmrb/grid.js';
import { P as Pr, fail } from '../../../dive-kit.js';
import { loopPath, TW, SITES } from './rf26-kit.js';

export function run(cases) {
  let n = 0;
  for (const [ok, why] of cases) { n += 1; if (!ok) return fail(n, why); }
  return { ok: true, cases: n };
}
const near = (a, b, tol) => Math.abs(a - b) <= tol;
const range = (n) => Array.from({ length: n }, (_, i) => i);

/** The town: each loop the boats run starts and ends at the cortex's door and passes through the lock (the thalamus). */
export const loopCheck = (path = loopPath) => run(['mill', 'clock'].map((via) => {
  const p = path(via); const c = SITES.cortex.door; const atLock = p.some(([x, , z]) => near(x, TW.lock[0], 1e-9) && near(z, TW.lock[1], 1e-9));
  const viaDoor = p.some(([x, , z]) => near(x, SITES[via].door[0], 1e-9) && near(z, SITES[via].door[1], 1e-9));
  return [near(p[0][0], c[0], 1e-9) && near(p.at(-1)[2], c[1], 1e-9) && atLock && viaDoor, `${via}: lock ${atLock}, door ${viaDoor}`];
}));
/** The trays: the beads drawn on each are its count, they make the total, and each share is the count over the total. */
export const countCheck = (pieces, counts, total, shares) => run([
  ...Object.entries(counts).map(([k, n]) => [(pieces[k] ?? 0) === n, `${k}: ${pieces[k]} beads against ${n}`]),
  [Object.values(pieces).reduce((a, b) => a + b, 0) === total, 'the beads make the total'],
  ...Object.entries(counts).map(([k, n]) => [shares[k] === F.shareTenths(counts)[k] && near(Number(shares[k]), (100 * n) / total, 0.05), `${k}: share ${shares[k]}`]),
]);
/**
 * The dipole: for 20 arousals I and shocks J, the stores y = AB/(A + S) found from the store's law at rest agree with dipole.js,
 * fear's output beats relief's while the shock is on, and relief's beats fear's just after it by dipole.js's rebound. side = -1
 * puts the shock on the relief channel (a premise): then each side is wrong. gated = false removes the stores (y = B).
 */
export const dipoleCheck = (side = 1, gated = true) => run(range(20).map((k) => {
  const I = 0.5 + 0.1 * k; const J = 0.5 + 0.12 * k; const A = 1; const B = 1;
  const y = (S) => (gated ? (A * B) / (A + S) : B); const sF = I + (side > 0 ? J : 0); const sR = I + (side < 0 ? J : 0);
  const restOk = near(A * (B - (A * B) / (A + I + J)) - (I + J) * ((A * B) / (A + I + J)), 0, 1e-12); // the store's law at rest
  const onFear = sF * y(sF); const onRelief = sR * y(sR); const offFear = I * y(sF); const offRelief = I * y(sR); const ref = D.steady({ I, J, A, B });
  const ok = restOk && onFear - onRelief > 1e-9 && offRelief - offFear > 1e-9 && near(offRelief - offFear, ref.rebound, 1e-12) && near(onFear - onRelief, ref.on, 1e-12) && near(F.dipoleStores({ I, J }).y1, (A * B) / (A + I + J), 1e-12);
  return [ok, `I ${I}, J ${J}: on ${onFear - onRelief}, off ${offRelief - offFear}`];
}));
/** TD: from 20 starting values V0 = k/20, 2000 trials at alpha end at V = 1 with cue error 1 and reward error 0. */
export const tdCheck = (alpha = 0.2) => run(range(20).map((k) => {
  const r = BM.td({ alpha, trials: 2000, V0: k / 20 }); const last = r.trials.at(-1);
  return [r.values.every((v) => near(v, 1, 1e-6)) && near(last.errors[0], 1, 1e-6) && near(last.errors[5], 0, 1e-6), `V0 ${k / 20}: ${r.values.map((v) => v.toFixed(4))}`];
}));
/** The splash walks back: on trials 1 to 5 the earliest step with an error is step 6 − n, one step nearer the light each trial. dir = -1 claims it moves the other way. */
export const walkCheck = (dir = 1) => run(range(5).map((k) => {
  const n = k + 1; const e = BM.td({ alpha: 0.2, trials: n }).trials[n - 1].errors; const first = e.findIndex((x) => Math.abs(x) > 1e-12);
  return [first === (dir > 0 ? 6 - n : n), `trial ${n}: first error at ${first}`];
}));
/** The gate: over its whole domain, the thalamus is above zero exactly when cortex and striatum are both on (AND). */
export const gateCheck = (w = 2) => run([[0, 0], [0, 1], [1, 0], [1, 1]].map(([E, s]) => { const th = BM.gate(E, s, { w }).thalamus; return [(th > 1e-9) === (E === 1 && s === 1), `(${E}, ${s}) → ${th}`]; }));
/** Signs: every chain of 1 to 4 links (30 chains): a small rise followed link by link ends with pathwaySign's sign. rule replaces the product. */
export const signCheck = (rule = (ls) => BM.pathwaySign(ls)) => {
  const chains = [1, 2, 3, 4].flatMap((n) => range(2 ** n).map((m) => range(n).map((i) => ((m >> i) & 1 ? -1 : 1))));
  return run(chains.map((c) => [near(F.chainEffect(c), rule(c), 1e-6), `${c.join(',')}: ${F.chainEffect(c)} against ${rule(c)}`]));
};

/** Hourglasses: for 20 sites, the held step integrated by the core matches x∞(1 − e^(−r(A + BI)t)) at three times, and a faster site peaks earlier. order = -1 claims the reverse. */
export const siteCheck = (order = 1, exponent = 1) => { const rs = T.rates(); let prev = Infinity; return run(range(20).map((k) => {
  const i = 3 * k; const r = rs[i]; const s = T.site(r); const p = T.PARAMS; const xinf = p.I / (p.A + p.B * p.I);
  const fit = [0.2, 0.5, 1.0].every((t) => near(T.valueAt(s, 'x', t), xinf * (1 - Math.exp(-exponent * r * (p.A + p.B * p.I) * t)), 2e-4));
  const ok = fit && (k === 0 || order * (s.peak - prev) < 0); prev = s.peak;
  return [ok, `rate ${r}: peak ${s.peak}`];
})); };
/** Weber: trained at 20 intervals from 0.6 to 2.88 s, the learned peak lies within 10% of the interval and the width grows with it. Without the spread of rates (one rate) the peak stops following. */
export const weberCheck = (opts = {}) => { let prev = 0; const isis = range(20).map((k) => Math.round((0.6 + 0.12 * k) * 100) / 100); return run(T.weberTable(isis, opts).map((w) => {
  const ok = Math.abs(w.peak / w.isi - 1) < 0.1 && w.fwhm > prev; prev = w.fwhm; return [ok, `ISI ${w.isi}: peak ${w.peak}, width ${w.fwhm}`];
})); };
/** The window: for 20 intervals, START's protected window contains the trained interval, and its end moves later with it. */
export const windowCheck = (gain = 10) => { let prev = 0; return run(range(20).map((k) => {
  const isi = Math.round((0.6 + 0.12 * k) * 100) / 100; const w = T.startWindow({ isi, gain }); const ok = w.start < isi && isi < w.end && w.end > prev; prev = w.end;
  return [ok, `ISI ${isi}: ${w.start}..${w.end}`];
})); };
/** Stripes: for 20 spacings, crossings of the 0° and 60° families lie on a 120° stripe and the nearest are 2s/√3 = hexSpacing(s) apart. */
export const stripeCheck = (angles = [0, 60, 120]) => run(range(20).map((k) => {
  const s = 5 + 2 * k; const pts = F.stripeCrossings(s, angles, 4 * s); const d = F.nearestDistances(pts, 1)[0];
  return [near(d, G.hexSpacing(s), 1e-6) && pts.length >= 7, `s ${s}: nearest ${d} against ${G.hexSpacing(s)}`];
}));
/** Coactivation: for 20 boxes and spacings, the crossings counted here (in [0, L)², every family through the point) give grid.js's counts, and the hexagons' total input beats the squares'. */
export const coactCheck = (hexWeight = 3) => { const cases = range(20).map((k) => [10 + 2 * (k % 5), 80 + 10 * Math.floor(k / 5)]); return run(cases.map(([s, L]) => {
  const count = (angles) => F.stripeCrossings(s, angles, 2 * L).filter(([x, y]) => x >= -1e-9 && x < L - 1e-9 && y >= -1e-9 && y < L - 1e-9).length;
  const sq = count([0, 90]); const hx = count([90, 30, 150]); const e = G.coactivationEnergy(s, L);
  return [sq === e.square && hx === e.hex && hexWeight * hx > 2 * sq, `s ${s}, L ${L}: ${sq}/${hx} against ${e.square}/${e.hex}`];
})); };
/** LCM: for 20 triples (a, b, a + b), a in 2..6, b in 7..10, the first common firing found by search equals grid.lcm. With the product in place of the LCM, triples with shared factors fail. */
export const lcmCheck = (lcm = (...p) => G.lcm(...p)) => run([2, 3, 4, 5, 6].flatMap((a) => [7, 8, 9, 10].map((b) => { const p = [a, b, a + b]; return [F.lcmSearch(p) === lcm(...p), `${p}: ${F.lcmSearch(p)} against ${lcm(...p)}`]; })));

export const PROOFS = Object.freeze({
  'rf26.town': Pr('the town: both loops the boats run leave the cortex\'s door, pass a workshop\'s door and return through the lock at the centre (2 cases, the whole domain); a loop drawn past the lock fails', () => loopCheck(), { cases: 2, domain: 'the two loops the film draws (basal ganglia, cerebellum)' }),
  'rf26.dipole': Pr('the dipole: for 20 arousals and shocks, the stores AB/(A + S) found from the store\'s law, fear ahead by dipole.js\'s ON output under the shock and relief ahead by its rebound just after (20 cases); with the shock on the relief channel both sides fail, and without the stores there is no rebound', () => dipoleCheck()),
  'rf26.buckets': Pr('the chain: from 20 starting values k/20, 2000 trials at α = 0.2 end with every V = 1, the error at the light 1 and at the juice 0 (20 cases); at α = 0 nothing is learned and every case fails', () => tdCheck()),
  'rf26.walk': Pr('the splash walks back: on trials 1 to 5 the first error stands at step 6 − n, one step nearer the light each trial (5 cases, the whole domain of trials before the light is reached); the opposite direction fails', () => walkCheck(), { cases: 5, domain: 'trials 1 to 5 of the five-step chain at α = 0.2' }),
  'rf26.sluice': Pr('the gate: over the whole domain of cortex and striatum each on (1) or off (0), the thalamus [E − 2g]⁺ with g = [1 − s]⁺ is above zero exactly when both are on, the AND (4 cases, the whole domain); with a weight of 0.5 on g it passes cortex alone', () => gateCheck(), { cases: 4, domain: 'the four pairs (E, s) in {0, 1}²' }),
  'rf26.pathways': Pr('signs: for every chain of 1 to 4 excitatory or inhibitory links (30 chains), a small rise followed stage by stage ends with the sign the product of the links gives (30 cases); adding the signs instead fails', () => signCheck()),
  'rf26d1.hourglasses': Pr('the glasses: for 20 of the 60 sites, the held step the core integrates matches x∞(1 − e^(−r(A + BI)t)) at 0.2, 0.5 and 1 s, and each faster site peaks no later than a slower one (20 cases); claiming the reverse order fails', () => siteCheck()),
  'rf26d1.weber': Pr('Weber: trained at 20 intervals from 0.6 to 2.88 s, the learned response peaks within 10 percent of the interval and its width grows with the interval (20 cases); with every site at one rate the peak stays at 0.375 s and fails', () => weberCheck()),
  'rf26d1.window': Pr('the window: for 20 intervals from 0.6 to 2.88 s, the protected window contains the trained interval and ends later for a longer one (20 cases); with the timed signal\'s gain cut to 0.4 it can never outweigh the mismatch, no window opens, and every case fails', () => windowCheck()),
  'rf26d2.stripes': Pr('stripes: for 20 spacings from 5 to 43 cm, the crossings of the 0° and 60° families lie on a 120° stripe and the nearest stand 2s/√3 apart, grid.js\'s hexSpacing (20 cases); families at 0° and 90° give s, and fail', () => stripeCheck()),
  'rf26d2.hexagons': Pr('coactivation: for 20 boxes and spacings, the crossings counted here give grid.js\'s square and hexagon counts, and three inputs a hexagon point beat two a square point in total (20 cases); with hexagon points weighted 2 the squares win and it fails', () => coactCheck()),
  'rf26d2.gears': Pr('the least common multiple: for 20 triples (a, b, a + b), a from 2 to 6 and b from 7 to 10, the first position where all three fire, found by walking the multiples, equals grid.js\'s lcm (20 cases); the product in its place fails on shared factors', () => lcmCheck()),
});

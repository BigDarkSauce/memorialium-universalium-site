/**
 * Film c20 (book cmrb): the station's hold (plan section 4, c20 "Hold"): water wheels fed through leaking buckets. The learner
 * sets the interstimulus interval and the steepness n of every lip (the sigmoid's exponent); five showers of gold (training
 * trials) fill the pans under the wheels that turn hardest at the shower, then the cue alone turns the wheels and the gold
 * they scatter adds into the summed response R = Σ f(x_i) y_i z_i (js/core/cmrb/timing.js train), drawn on a chart with the
 * ISI and the peak. Won by a computed path: a delay of 1.2 s or longer whose summed response peaks within a tenth of it
 * (n = 1 cannot time; n = 2 times up to about 0.8 s; n = 8 times seconds).
 * Pure: every piece is a function of the state and the time passed in.
 */
import { train, valueAt, PARAMS, site } from '../../../../core/cmrb/timing.js';
import { floor, FLOOR_Y, FT, board, waterWheel, bucket, goldPan, chart, plot, marker, ticks, word } from './c20-kit.js';
import { f2, f3, PICK } from './c20-values.js';

export const START = Object.freeze({ isi: 0.8, n: 1 });
const isiOf = (s) => Math.round(Math.min(3, Math.max(0.25, s.isi)) * 20) / 20;
const nOf = (s) => Math.max(1, Math.min(8, Math.round(s.n)));
/** The trained run for a state (cached in timing.js by its arguments). */
export const runOf = (s) => train({ isis: [isiOf(s)], n: nOf(s) });
export const onTime = (s) => { const r = runOf(s); return Math.abs(r.peak - isiOf(s)) <= 0.1 * isiOf(s); };
export const verdict = (s) => {
  const r = runOf(s); const isi = isiOf(s);
  if (!onTime(s)) return `off time: the sum peaks at ${f3(r.peak)} s, not near ${f2(isi)} s`;
  return isi >= 1.2 ? 'on time over a long delay' : 'on time; now try a longer delay';
};

const WX = (i) => -5.0 + i * 0.6; const WY = -1.0; const TCH = 3.4;
/** The wheels, pans and the chart for state s; model time tm (s) runs the recall trial (wheels turn with z_i·f(x_i)·y_i). */
export function wheelsFor(prefix, s, tm) {
  const run = runOf(s); const isi = isiOf(s); const zmax = Math.max(...run.z) || 1; const out = [floor(`${prefix}-floor`)];
  const opts = { n: nOf(s) };
  PICK.forEach((i, k) => {
    // the angle a wheel has turned by tm is proportional to the gold it has scattered: z_i · ∫ g_i (rectangle rule, 40 steps)
    const r = run.rates[i]; let area = 0; const steps = 40;
    for (let j = 0; j < steps; j++) area += trainSite(r, opts, ((j + 0.5) * tm) / steps) * (tm / steps);
    const spin = 30 * area; const fill = run.z[i] / zmax;
    // each wheel turns on its own post; the post's arm holds the leaking bucket over it; the gold it learned lies in a dish below
    out.push(...waterWheel(`${prefix}-w${k}`, [WX(k), WY, 0], spin, { r: 0.21, post: 0.5 }));
    const bk = [WX(k) - 0.18, WY + 0.42, 0.05];
    out.push(...bucket(`${prefix}-b${k}`, bk, Math.min(1, 6 * trainSite(r, opts, tm)), { y1: WY + 0.25, r: 0.13 }));
    out.push({ id: `${prefix}-w${k}-arm`, kind: 'bar', material: 'iron', channel: 1, a: [WX(k), WY + 0.5, -0.14], b: [bk[0], bk[1] + 0.1, bk[2] - 0.13], thick: 0.022, g: 10 });
    out.push(...goldPan(`${prefix}-p${k}`, [WX(k), FT, 0.26], fill));
  });
  out.push(word(`${prefix}-sl`, 'slow  ←  rates of the ten drawn sites  →  fast', [WX(4.5), 0.05, 0.2], { h: 0.13, ink: 'chalk' }));
  const ch = chart(`${prefix}-ch`, [-2.3, 1.55, -0.7], 5.0, 1.75, { T: TCH, vmax: run.amp });
  const pts = Array.from({ length: 69 }, (_, k) => { const t = (TCH * k) / 68; return [t, valueAt(run, 'R', t)]; });
  out.push(...ch.pieces, plot(`${prefix}-R`, ch.map, pts, { mat: 'brass' }), marker(`${prefix}-isi`, ch.map, isi, run.amp * 1.05));
  out.push(marker(`${prefix}-now`, ch.map, Math.min(TCH, tm), run.amp * 0.5, { mat: 'brass' }));
  out.push(...ticks(`${prefix}-tk`, ch.map, [0, 1, 2, 3], { fmt: (t) => `${t} s` }));
  out.push(...board(`${prefix}-bd`, [3.0, 0.45, -0.4], [
    `ISI ${f2(isi)} s · lip n = ${nOf(s)}`,
    `peak ${f3(run.peak)} s · width ${f3(run.fwhm)} s · ratio ${f2(run.ratio)}`,
    verdict(s),
  ], { h: 0.14, inks: ['gold', 'gold', onTime(s) && isi >= 1.2 ? 'gold' : 'chalk'] }));
  return out;
}

const SITES = new Map();
/** g_i(t) of one site under the state's lip, from the same run timing.js integrates (site profiles with n). */
function trainSite(r, opts, t) {
  const key = `${r}|${opts.n}`;
  if (!SITES.has(key)) {
    // one site's gated signal sampled every 10 ms (from timing.js's own RK4 via train's rates: reproduce by a single-site train)
    SITES.set(key, siteProfile(r, opts.n));
  }
  const g = SITES.get(key); const u = Math.min(g.length - 1, Math.max(0, t / 0.01)); const k = Math.floor(u);
  return k >= g.length - 1 ? g[g.length - 1] : g[k] + (u - k) * (g[k + 1] - g[k]);
}
function siteProfile(r, n) {
  const s = site(r, { n }); const out = new Float64Array(Math.floor(PARAMS.T / 0.01) + 1);
  for (let k = 0; k < out.length; k++) out[k] = valueAt(s, 'g', k * 0.01);
  return out;
}

export function judge(s) {
  const r = runOf(s); const isi = isiOf(s);
  if (!onTime(s)) return { won: false, say: `With n = ${nOf(s)} the sum peaks at ${f3(r.peak)} s, not within a tenth of ${f2(isi)} s. A shallow lip lets every wheel pour at once: steepen it.` };
  if (isi < 1.2) return { won: false, say: `On time (${f3(r.peak)} s for ${f2(isi)} s). Now ask for a long delay, 1.2 s or more.` };
  return { won: true, say: `On time over ${f2(isi)} s: peak ${f3(r.peak)} s, width ${f3(r.fwhm)} s, ratio ${f2(r.ratio)}. No clock: slow wheels, gold where the shower fell, and a sum.` };
}
export const readout = (s) => { const r = runOf(s); return `peak ${f3(r.peak)} s · width ${f3(r.fwhm)} s · height ${f3(r.amp)}`; };

export const HOLD = Object.freeze({
  id: 'wheels', start: START, title: 'Time the wheels',
  goal: 'Set the delay (ISI) and the steepness n of every lip until the summed response peaks within a tenth of a delay of 1.2 s or longer.',
  dials: Object.freeze([
    Object.freeze({ id: 'isi', label: 'delay ISI', min: 0.25, max: 3, step: 0.05, unit: 's' }),
    Object.freeze({ id: 'n', label: 'lip steepness n (sigmoid exponent)', min: 1, max: 8, step: 1 }),
  ]),
  judge, readout,
  layout: (s, prev, mix, time = 0) => wheelsFor('hd', s, (0.6 * time) % TCH),
  labels: (s) => [
    { id: 'hd-a', text: verdict(s), at: [-2.3, 2.75, 0.2], tone: 'gold', size: 'xs' },
    { id: 'hd-b', text: 'gold in each pan: what that wheel learned', at: [1.6, -1.55, 0.6], tone: 'light', size: 'xs' },
  ],
  camera: Object.freeze({ pos: [-0.6, 0.8, 9.8], look: [-0.6, 0.1, 0], span: 10 }),
});
void FLOOR_Y;

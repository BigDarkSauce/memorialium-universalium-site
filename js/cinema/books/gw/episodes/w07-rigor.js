/**
 * Film w07 (book gw): the proofs its cast rests on. Each reads the pieces the film draws and compares them with the runs of
 * js/core/gw/avalanche.js; every case could fail, and each check takes the premise whose removal breaks it (tests/cinema-w07.test.mjs).
 */
import { P as Pr, fail } from '../../../dive-kit.js';
import { sharesOf, gap } from '../../../../core/gw/recall.js';
import { KEYS, W, RED, puppet, poseOf, plates, runner } from './w07-kit.js';
import { playing } from './w07-sets.js';
import * as V from './w07-values.js';

function run(cases) { let n = 0; for (const [ok, why] of cases) { n += 1; if (!ok) return fail(n, why); } return { ok: true, cases: n }; }
const range = (n) => Array.from({ length: n }, (_, i) => i); const DEG = 180 / Math.PI;
const PARTS = ['torso', 'arm0', 'fore0', 'arm1', 'fore1', 'thigh0', 'shin0', 'thigh1', 'shin1'];
/** The nine angles of a figure as it is drawn, read from its pieces. */
export const anglesOf = (pieces, id) => PARTS.map((q, j) => { const b = pieces.find((p) => p.id === `${id}-${q}`); return b ? (j ? 1 : -1) * b.rot[2] * DEG : NaN; });
const far = (a, b) => Math.max(...a.map((v, i) => Math.abs(v - b[i])));
export const mixture = (k) => sharesOf([0.618034, 0.754878, 0.56984, 0.819173].map((g) => 0.05 + (((k + 1) * g) % 1)));

/** 24 mixtures: every limb drawn stands at the mean of its four key angles, weighed by the shares. weigh: what is done to a share first. */
export const puppetCheck = (weigh = (v) => v) => run(range(24).map((k) => { const Y = mixture(k); const got = anglesOf(puppet('q', poseOf(sharesOf(Y.map(weigh))), [0, 0, 0], 1, RED), 'q'); const want = KEYS[0].map((_, j) => KEYS.reduce((s, key, i) => s + Y[i] * key[j], 0)); return [far(got, want) < 0.01, `mixture ${Y}: ${got}`]; }));

/** The 24 plates of the wheels of 8 and 16: the small figure drawn is less than half as far from the dance in the middle of its lesson, as the lamp passes as from the dance on average. */
export const plateCheck = (trials = 12) => run([8, 16].flatMap((K) => { const w = V.wheel({ K, trials }); return range(K).map((k) => { const t = V.moments({ K }, k)[1]; const d = (u) => gap(w.stills[k], V.danceAt(u)); const usual = range(80).reduce((s, j) => s + d(j / 10), 0) / 80; return [d(t) < 0.5 * usual, `still ${k} of ${K}: off by ${d(t)}`]; }); }));

/** The 24 plates of the same wheels: when a plate is brightest in the picture, the lamp drawn is nearer to it than to any other. ahead: how many plates the lamp runs ahead. */
export const lampCheck = (ahead = 0) => run([8, 16].flatMap((K) => { const w = V.wheel({ K }); const { p } = plates(K); return range(K).map((k) => { const t = k * w.xi + w.late + 0.1 * w.xi; const drawn = playing('q', w, t); const bright = w.at(t).own.indexOf(Math.max(...w.at(t).own)); const foot = (ahead ? runner('q', (t + ahead * w.xi) / V.LENGTH) : drawn).find((b) => b.id === 'q-wheel-runfoot').pos;
  const angle = ([x, y]) => Math.atan2(x - W.cx, y - W.cy); const off = p.map((q) => Math.abs(Math.atan2(Math.sin(angle(q) - angle(foot)), Math.cos(angle(q) - angle(foot))))); const near = off.indexOf(Math.min(...off)); return [bright === k && near === k, `plate ${k} of ${K}: bright ${bright}, lamp at ${near}`]; }); }));

/** Eight dances (four speeds, two swings), three doublings of the stills each: more plates on the wheel, a smaller error. trials 0: no lesson. */
export const wheelCheck = (trials = 12) => run([0.5, 1, 1.5, 2].flatMap((speed) => [0.5, 1].flatMap((swing) => { const e = [4, 8, 16, 32].map((K) => V.wheel({ K, speed, swing, trials }).error); return [0, 1, 2].map((i) => [e[i + 1] < e[i] - 0.001, `speed ${speed}, swing ${swing}: ${e}`]); })));

/** 24 moments at which the lever goes down: half a unit later nothing is drawn on the screen, while the lamp drawn has moved on. works: whether the plates obey the lever. */
export const leverCheck = (works = true) => run(range(24).map((k) => { const off = 1 + k * 0.25; const w = V.wheel({ K: 8, ...(works ? { off } : {}) }); const seen = (t) => w.at(t); const most = Math.max(...range(10).map((j) => total(w.played, 0.4 + j * 0.1))); const left = Math.max(...range(12).map((j) => total(w.played, off + 1 + j * 0.05))); const a = playing('q', w, off).find((b) => b.id === 'q-wheel-runfoot').pos; const b = playing('q', w, off + 0.5).find((q) => q.id === 'q-wheel-runfoot').pos;
  return [seen(0.5).loud > 0.5 && left < 0.05 * most && Math.hypot(a[0] - b[0], a[1] - b[1]) > 0.5, `lever at ${off}: ${left / most} is left`]; }));
const total = (played, t) => played[Math.min(played.length - 1, Math.round(t / 0.01))][1].reduce((s, v) => s + v, 0);

export const PROOFS = Object.freeze({
  'w07.puppet': Pr('For 24 mixtures every limb drawn stands at the mean of its four key angles, weighed by the shares.', () => puppetCheck()),
  'w07.plate': Pr('Each of 24 plates is less than half as far from the pose at which the lamp passed as from the dance on average.', () => plateCheck()),
  'w07.lamp': Pr('Whenever one of 24 plates is brightest, the lamp drawn is nearest to that plate.', () => lampCheck()),
  'w07.wheel': Pr('In eight dances each of the doublings from 4 to 32 plates lowers the error, 24 cases.', () => wheelCheck()),
  'w07.lever': Pr('Lowered at 24 different moments, the lever darkens the screen within one unit while the lamp runs on.', () => leverCheck()),
});

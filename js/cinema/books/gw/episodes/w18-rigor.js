/**
 * Film w18 (book gw): the proofs its cast rests on. Each reads the pieces the film draws and compares them with a run of its own, by a plain
 * midpoint rule at a finer step that shares no code with js/core/gw/lamp.js but its constants; each takes the premise whose removal breaks it.
 */
import * as L from '../../../../core/gw/lamp.js';
import { P as Pr, fail } from '../../../dive-kit.js';
import { SETS, PLAIN, SETTLE, STARTS, heightOf } from './w18-sets.js';
import { LAMP } from './w18-kit.js';
import * as V from './w18-values.js';

function run(cases) { let n = 0; for (const [ok, why] of cases) { n += 1; if (!ok) return fail(n, why); } return { ok: true, cases: n }; }
const find = (pieces, id) => pieces.find((p) => p.id === id); const range = (n) => Array.from({ length: n }, (_, i) => i); const near = (a, b, e) => Math.abs(a - b) <= e;
const top5 = 6 ** 6 / 5 ** 5; const f = (t, g) => (t <= 0 ? 0 : top5 * Math.exp(-g * t) * (1 - Math.exp(-g * t)) ** 5);
/** Both laws by the midpoint rule. follow: how much of the flash the pump follows (0 held at its rest, 1 the model); drain: 0 keeps the store full. -> [[t, S, z, A]...] */
export function own(S0, { J, p = V.P, follow = 1, drain = 1, A0 = p.A0 + (p.D * p.E * S0) / (p.C + p.D * S0), h = 1e-4, T = 0.16 }) {
  const S = (t) => S0 + J * f(t, p.g); const dA = (A, s) => -p.C * (A - p.A0) + p.D * (p.E - (A - p.A0)) * s; const dz = (z, A, s) => A * (1 - z) - drain * s * z;
  let A = A0; let z = drain ? A0 / (A0 + S0) : 1; const out = [[0, S0, z, A]]; const n = Math.round(T / h);
  for (let i = 0; i < n; i += 1) { const t = i * h; const A1 = A + (h / 2) * follow * dA(A, S(t)); const z1 = z + (h / 2) * dz(z, A, S(t)); const m = S(t + h / 2); A += h * follow * dA(A1, m); z += h * dz(z1, A1, m); out.push([t + h, S(t + h), z, A]); }
  return out;
}
const peakOf = (r) => { let b = 0; r.forEach(([, S, z], i) => { if (S * z > r[b][1] * r[b][2]) b = i; }); return r[b][0] * 1000 - 5.5; };
/** 24 cases: through the strong flash the drawn flame is wick times oil of our own run. drain 0: a cup that stays full. */
export const flameCheck = (drain = 1) => { const r = own(0, { J: 30, follow: 0, A0: 0.5, drain }); const most = 13.79391;
  return run(range(24).map((i) => { const l = 7.5 + i * 0.35; const p = SETS.flash.layout(l); const now = find(p, 'fl-now').a[0]; const ms = ((now + 0.5) / 3.1) * 200; const s = r[Math.round((ms + 5.5) * 10)] ?? r.at(-1); const h = (find(p, 'fl-lamp-flamebody')?.profile.at(-1)[1] ?? 0) / 0.6; return [near(h, (s[1] * s[2]) / most, 0.02), `flame ${h.toFixed(3)} at ${ms.toFixed(0)} ms`]; })); };
/** 24 cases: the oil drawn while the cup settles is that of our own run; at the end what comes in is what is burnt. pump: another pace. */
export const oilCheck = (pump = 0.5) => { let z = 0.5; let t = 0; const at = (T) => { while (t < T - 1e-9) { const h = Math.min(1e-3, T - t); const m = z + (h / 2) * (pump * (1 - z) - 2 * z); z += h * (pump * (1 - m) - 2 * m); t += h; } return z; };
  return run(range(24).map((i) => { const l = SETTLE.from + 0.3 + i * 0.46; const p = SETS.settle.layout(l); const drawn = find(p, 'se-lamp-oil').profile[2][1] / LAMP.cupH; const want = at((l - SETTLE.from) * SETTLE.slow); return [near(drawn, want, 0.002) && (i < 23 || near(pump * (1 - drawn), 2 * drawn, 0.003)), `oil ${drawn.toFixed(4)} against ${want.toFixed(4)}`]; })); };
const SCENES = [['rooms', 'ro', 0, 'even'], ['again', 'ag', 1, 'flash'], ['held', 'he', 0, 'room']];
/** 21 cases: 18 pegs stand at the peaks of our own runs, and only the pumps that follow turn back. follow: what the lamps with the rod are taken to do. */
export const pegCheck = (follow = 1) => run(SCENES.flatMap(([id, q, w, pump]) => { const p = SETS[id].layout(STARTS[id] + 3.1); const pts = find(p, `${q}-pegs`).points; const mine = V.ROOMS.map((l) => { const S0 = L.roomOf(l, V.P); return peakOf(own(S0, { J: 0.05, follow: w * follow, ...(pump === 'even' ? { A0: V.P.A0 } : {}), h: 5e-5 })); });
  return [...mine.map((m, i) => [near(pts[i][1], heightOf(m), 0.006), `${id}, room ${i + 1}: ${m.toFixed(1)}`]), [(mine[5] > mine[4]) === (pump === 'flash'), `${id}: the turn`]]; }));
/** 24 cases: in four bright rooms the peak is later at each larger share of the flash that the pump follows. follows: false takes the following away. */
export const rodCheck = (follows = true) => run([5.8, 6.1, 6.35, 6.6].flatMap((l) => { const S0 = L.roomOf(l, V.P); const t = range(7).map((k) => peakOf(own(S0, { J: 0.05, follow: follows ? k / 6 : 0, h: 1e-5, T: 0.12 }))); return range(6).map((k) => [t[k + 1] > t[k], `room ${l}, share ${k}: ${t[k].toFixed(2)} then ${t[k + 1].toFixed(2)}`]); }));

export { PLAIN };
export const PROOFS = Object.freeze({
  'w18.flame': Pr('the flame drawn is wick times oil of a separate run, at 24 moments of the flash', () => flameCheck()),
  'w18.oil': Pr('the oil sinks as the law says, to where as much comes in as is burnt', () => oilCheck()),
  'w18.peg': Pr('18 pegs stand at the peaks of separate runs; only the pumps that follow turn back', () => pegCheck()),
  'w18.rod': Pr('in four bright rooms: the larger the share of the flash followed, the later the peak', () => rodCheck()),
});

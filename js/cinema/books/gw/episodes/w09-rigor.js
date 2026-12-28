/**
 * Film w09 (book gw): the proofs its cast rests on. Each reads the pieces the film draws and compares them with the law of
 * js/core/gw/brake.js; every case could fail, and each check takes the premise whose removal breaks it (tests/cinema-w09.test.mjs).
 */
import * as B from '../../../../core/gw/brake.js';
import { P as Pr, fail } from '../../../dive-kit.js';
import { rig, rack, RG, TOP, levelH } from './w09-kit.js';
import { sorted, loudAt } from './w09-sets.js';
import * as V from './w09-values.js';

function run(cases) { let n = 0; for (const [ok, why] of cases) { n += 1; if (!ok) return fail(n, why); } return { ok: true, cases: n }; }
const range = (n) => Array.from({ length: n }, (_, i) => i);
const find = (pieces, id) => pieces.find((p) => p.id === id);
const LIT = '#ffd873';

/** The turn of the wheel between two moments, read off its spokes. */
const turned = (a, b) => find(b, 'q-spokes').rot[2] - find(a, 'q-spokes').rot[2];
/** 48 cases (both brakes, 24 moments): the wheel turns as far as the cell's activity adds up to (summed here from a run of finer step), and its bell is bright only over the line. scale: what the drawing is held to. */
export const wheelCheck = (scale = 1) => run([false, true].flatMap((own) => { const r = V.runOf({ own }); const fine = B.run({ ...V.P, own, I: V.STREAM, T: 9, h: 0.002 });
  return range(24).map((k) => { const t = 0.35 * k + 0.17; const a = rig('q', 0, r, t); const b = rig('q', 0, r, t + 0.35); let sum = 0; for (let m = Math.round(t / 0.002); m < Math.round((t + 0.35) / 0.002); m += 1) sum += Math.max(0, fine.X[m]) * 0.002;
    const want = (scale * 2 * Math.PI * sum) / V.ONE_TURN; const on = fine.X[Math.round(t / 0.002)] > V.P.G; const got = turned(a, b); return [Math.abs(got - want) < 0.03 && (find(a, 'q-bell').tint === LIT) === on, `own ${own}, time ${t}: turned ${got}, wanted ${want}`]; }); }));

/** How far the drawn shoe stands off the drawn rim. */
const gapIn = (pieces) => { const shoe = find(pieces, 'q-shoe'); const rim = find(pieces, 'q-rimb'); return Math.min(...shoe.outline.map(([x, y]) => Math.hypot(shoe.pos[0] + x - rim.pos[0], shoe.pos[1] + y - rim.pos[1]))) - rim.radius - rim.thick; };
/** Moments a proof can judge: those where the level is within EDGE of the ring are not picked, for there the drawing's own tolerance decides. */
const EDGE = 0.03;
const clear = (r, n) => range(120).map((k) => 0.2 + 0.11 * k).filter((t) => t < 9.6 && Math.abs(V.stateOf(r, t).y - V.P.Om) >= EDGE).filter((_, k, all) => k % Math.floor(all.length / n) === 0).slice(0, n);
/** 60 cases (own and side, 30 moments clear of the ring): the shoe touches the rim exactly when the level drawn is over the ring drawn. threshold: where it is said to touch. */
export const brakeCheck = (threshold = V.P.Om) => run([false, true].flatMap((own) => { const r = V.runOf({ own }); return clear(r, 30).map((t) => { const y = V.stateOf(r, t).y; const touch = gapIn(rig('q', 0, r, t)) < 0.012; return [touch === (y > threshold), `own ${own}, time ${t}: level ${y}, touch ${touch}`]; }); }));

const topOf = (pieces) => { const f = find(pieces, 'q-fill'); return f ? f.pos[1] + f.profile[2][1] - TOP - RG.tb : 0.05; };
/** 48 cases (24 moments from 5 units on, both feeds): the water drawn follows its own law (a balance of feed and leak), and at the end only the tank fed by the stream still stands over its ring. feed: what is said to fill the side tank. */
export const tankCheck = (feed = 'stream') => run([false, true].flatMap((own) => { const r = V.runOf({ own }); const p = V.P; const h = 0.002; const x = B.run({ ...p, own, I: V.STREAM, T: 14, h }).X; const L = Math.round(p.s / h); let y = 0; const Y = [];
  for (let m = 0; m <= 14 / h; m += 1) { Y.push(y); const fed = m < L ? 0 : own || feed === 'wheel' ? p.e * Math.max(0, x[m - L] - p.G) : p.d * V.STREAM; y += h * (fed - p.g * y); }
  return range(24).map((k) => { const t = 5 + 0.35 * k; const got = topOf(rig('q', 0, r, t)); const want = levelH(Y[Math.round(t / h)]); return [Math.abs(got - want) < 0.03 || (want < 0.08 && got < 0.08), `own ${own}, time ${t}: level ${got}, wanted ${want}`]; }); }));

/** 120 cases (sixty circuits, two seconds of the scene): a small bell is bright exactly while its circuit, run again here, is over its line; and each has rung in the end. feed: which brake the circuits have. */
export const bellCheck = (own = true) => { const again = B.sixty({ own }); const all = [...again.filter((c) => c.swings), ...again.filter((c) => !c.swings)]; const mine = sorted();
  return run([4.2, 11.3].flatMap((l) => { const drawn = rack('q', 60, { cols: 10, gap: 0.4, y: 0, lit: (i) => loudAt(mine[i], l) }); return range(60).map((i) => { const c = all[i]; const over = c.X[Math.floor(l * 24)] > c.p.G; return [(find(drawn, `q-bell${i}`).tint === LIT) === over && c.X.some((v) => v > c.p.G), `bell ${i} at ${l}`]; }); })); };

export const PROOFS = Object.freeze({
  'w09.wheel': Pr('the wheel turns as the activity adds up, and rings only over the line, under both brakes (48 cases)', () => wheelCheck()),
  'w09.brake': Pr('the shoe touches the rim exactly while the water stands over the ring (60 cases)', () => brakeCheck()),
  'w09.tank': Pr('the water drawn is feed less leak, fed by the wheel or by the stream (48 cases)', () => tankCheck()),
  'w09.bell': Pr('sixty bells, bright exactly while their circuits are over the line, and none silent for good (120 cases)', () => bellCheck()),
});

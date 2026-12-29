/**
 * Film w15 (book gw): the proofs its cast rests on. Each reads the boats and caps the film draws and compares them with a run of its own, which steps the
 * weight vectors over all 200 inputs (sharing no code with js/core/gw/dragged.js); each takes the premise whose removal breaks it.
 */
import { P as Pr, fail } from '../../../dive-kit.js';
import { frac, never } from '../../../../core/gw/four-cycle.js';
import { SETS, table } from './w15-sets.js';
import { BAY, BOATS } from './w15-kit.js';

function run(cases) { let n = 0; for (const [ok, why] of cases) { n += 1; if (!ok) return fail(n, why); } return { ok: true, cases: n }; }
const range = (n) => Array.from({ length: n }, (_, i) => i);
const EVEN = range(24).map((k) => (200 * (k + 0.5)) / 24); const GROUPS = (pitch) => range(24).map((k) => 25 + 50 * Math.floor(k / 6) + pitch * ((k % 6) - 2.5));
const humps = (centres) => centres.map((c) => { const v = range(200).map((i) => Math.exp(-(((i - c) / 8) ** 2))); let s = 0; for (const x of v) s += x; return v.map((x) => x / s); });
const product = (u, v) => { let s = 0; for (let i = 0; i < 200; i += 1) s += u[i] * v[i]; return s; };
/** The first of the largest signals; closer than 2e-14 of the largest counts as equal (the rule of the film, written again). */
const best = (z, p) => { const s = z.map((v) => product(v, p)); const m = Math.max(...s); let j = 0; while (m - s[j] > 2e-14 * m) j += 1; return j; };
/** Steps the law itself. part: how far the winner goes; all: every cell learns, not the winner alone. Calls look(n, state) after each visit. */
export function own(visits, { centres = EVEN, start = [0, 6, 12, 18], part = 1 - Math.exp(-3), all = false } = {}) {
  const P = humps(centres); let z = start.map((k) => P[k]); let mean = start.map((k) => centres[k]); const out = [];
  for (const k of visits) { const j = best(z, P[k]); z = z.map((v, i) => (all || i === j ? v.map((x, q) => x + part * (P[k][q] - x)) : v)); mean = mean.map((m, i) => (all || i === j ? m + part * (centres[k] - m) : m)); out.push({ j, mean, caps: P.map((p) => best(z, p)) }); }
  return out;
}
/** The place (0 to 200) at which a boat is drawn, and the boat whose colour a cap has. */
export const drawnBoat = (pieces, q, j) => { const p = pieces.find((b) => b.id === `${q}-boat${j + 1}-plank3`).pos; const t = (Math.atan2(BAY.z - p[2], p[0]) * 180) / Math.PI; return (200 * (t - BAY.from)) / (BAY.to - BAY.from); };
export const drawnCaps = (pieces, q) => range(24).map((i) => BOATS.indexOf(pieces.find((b) => b.id === `${q}-bollard${i + 1}-cap`).tint));
const up = range(24); const down = [...up].reverse(); const times = (name) => table(name).visits; const last = (name) => table(name).end;
const near = (a, b) => Math.abs(a - b) < 1e-6;

/** 384 cases: after each of the 96 visits of rounds 2 to 5 each of the four boats is drawn at the fading average of its own callers. part: the part of the way. */
export function averageCheck(part = 1 - Math.exp(-3)) {
  const o = own([...up, ...up, ...up, ...up, ...up], { part }).slice(24);
  return run(times('again').flatMap((v, i) => { const p = SETS.again.layout(v.t1 - 1e-6); return range(4).map((j) => [near(drawnBoat(p, 'ag', j), o[i].mean[j]) , `boat ${j + 1} after visit ${i + 1}`]); }));
}
/** 100 cases: after each of the first round's 24 visits, and of its 96 followers at each round's end, all 24 caps are those of our own run. all: every boat is hauled. */
export function capsCheck(all = false) {
  const o = own([...up, ...up, ...up, ...up, ...up], { all }); const one = times('round').map((v, i) => { const next = times('round')[i + 1]; const seen = drawnCaps(SETS.round.layout((next ?? { t0: v.t1 + 0.6 }).t0 + 0.14 * v.slot), 'ro'); const ok = o[i].caps; return [seen.filter((c, k) => c !== ok[k]).length <= (next ? changedLate(i) : 0), `the caps after visit ${i + 1}`]; });
  const ends = [23, 47, 71, 95].flatMap((i, r) => { const caps = drawnCaps(SETS.again.layout(times('again')[i].t1 + 0.55), 'ag'); return caps.map((c, k) => [c === o[i + 24].caps[k], `bollard ${k + 1} after round ${r + 2}`]); });
  return run([...one, ...ends]);
}
/** Caps still in the air shortly after a visit of the quick first round (a change takes .4 s). */
const changedLate = (i) => { const T = table('round'); const t = T.visits[i + 1].t0 + 0.14 * T.visits[i].slot; return T.changes.flat().filter((c) => c.t <= t && t < c.t + 0.4).length; };
/** 74 cases: after a round up and after a round down each cap is that of our own run, and 13 of them differ, with one dot for each. other: the walker keeps one order instead. */
export function turnedCheck(other = false) {
  const o = own(range(7).flatMap((t) => (t % 2 && !other ? down : up))); const seen = [24, 48, 72].map((n) => drawnCaps(SETS.turn.layout(times('turn')[n - 1].t1 + 0.55), 'tu')); const differ = seen[1].filter((c, k) => c !== seen[0][k]).length;
  return run([...[119, 143, 167].flatMap((i, r) => range(24).map((k) => [seen[r][k] === o[i].caps[k], `bollard ${k + 1} after round ${r + 5}`])), [differ === 13 && o[143].caps.filter((c, k) => c !== o[119].caps[k]).length === 13, 'thirteen caps'], [SETS.turn.layout(16).find((p) => p.id === 'tu-w-r6-dots').points.length === 13, 'thirteen dots']]);
}
/** 88 cases: the caps drawn after each of the 48 visits to the groups never change; 40 orders of 72 visits of our own never change one either. pitch: how far apart the patterns of a group are. */
export function foldsCheck(pitch = 4) {
  const parts = range(24).map((k) => Math.floor(k / 6)); const start = [2, 8, 14, 20]; const T = times('folds'); const same = (c) => c.every((j, k) => j === parts[k]); const mine = own(T.map((v) => v.k), { centres: GROUPS(pitch), start });
  let s = 15; const next = (n) => { s = (s * 1103515245 + 12345) % 2147483648; return Math.floor((s / 2147483648) * n); };
  return run([...T.map((v, i) => [same(drawnCaps(SETS.folds.layout(v.t1 - 1e-6), 'fo')) && same(mine[i].caps) && mine[i].j === v.j, `the caps after visit ${i + 1}`]), ...range(40).map((i) => [own(range(72).map(() => next(24)), { centres: GROUPS(pitch), start }).every((x) => same(x.caps)), `order ${i + 1}`])]);
}
/** 25 cases, exact: for a part of the way from .76 to 1 the four patterns of the last scene meet the other cell in each round, and the state comes back. from: the first part, in hundredths. */
export function fourCheck(from = 76) { return run(range(25).map((i) => [never(frac(from + i, 100)).ok, `the part ${(from + i) / 100}`])); }
export const PROOFS = Object.freeze({
  'w15.average': Pr('after each of 96 visits the four boats are drawn at the fading average of their own callers', () => averageCheck()),
  'w15.caps': Pr('the caps drawn are those of an independent run over all 200 inputs, after every visit of a round and every round', () => capsCheck()),
  'w15.turned': Pr('after a round up and a round down the caps drawn follow an independent run, and 13 of 24 differ', () => turnedCheck()),
  'w15.folds': Pr('in tight groups no cap changes after any of 48 visits drawn and in 40 other orders', () => foldsCheck()),
  'w15.four': Pr('four patterns in one fixed cycle change cells for ever, in exact fractions, for 25 parts of the way above 3/4', () => fourCheck()),
});

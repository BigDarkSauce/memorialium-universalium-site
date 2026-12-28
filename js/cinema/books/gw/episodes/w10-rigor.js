/**
 * Film w10 (book gw): the proofs its cast rests on. Each reads the pieces the film draws and compares them with the law of
 * js/core/gw/sheet.js; every case could fail, and each check takes the premise whose removal breaks it (tests/cinema-w10.test.mjs).
 */
import * as S from '../../../../core/gw/sheet.js';
import { P as Pr, fail } from '../../../dive-kit.js';
import { TOP, TINT, storeys, tally, heard, longCell, rowLine, columnLine, W, planLength } from './w10-kit.js';
import { SETS, START, PACE, lifted } from './w10-sets.js';
import * as V from './w10-values.js';

function run(cases) { let n = 0; for (const [ok, why] of cases) { n += 1; if (!ok) return fail(n, why); } return { ok: true, cases: n }; }
const find = (pieces, id) => pieces.find((p) => p.id === id);
const range = (n) => Array.from({ length: n }, (_, i) => i);
const PORTS = ['J', 'K', 'M'];

/** 25 cases: each of 14 drawn canals has the length of the plan, and for each of 11 calls the lamp is lit just after the wave is due. scale: how much longer the canals are said to be. */
export const canalCheck = (scale = 1) => run([['order', 'loop', 'or'], ['cross', 'cross', 'cr']].flatMap(([id, plan, q]) => {
  const pieces = SETS[id].layout(17); const at = (t) => START[id] + t / PACE[id];
  return [...S.PLANS[plan].edges.map(([a, b, L], i) => { const got = S.lengthOf(find(pieces, `${q}-c${i}-water`).path); return [Math.abs(got - scale * L * V.K) < 1e-3, `${id} ${a}-${b}: drawn ${got}, plan ${scale * L * V.K}`]; }),
    ...S.walk(S.PLANS[plan].edges, '1').calls.map((c) => { const due = at(scale * c.at * V.K); const lit = find(SETS[id].layout(due + 0.05), `${q}-glass${c.port}`).tint === TINT.lit; const letters = SETS[id].layout(due + 0.05).filter((p) => new RegExp(`^${q}-c0x`).test(p.id)).length; const before = SETS[id].layout(due - 0.05).filter((p) => new RegExp(`^${q}-c0x`).test(p.id)).length; return [lit && letters > before, `${id}: ${c.port} due at ${due}`]; })];
}));

/** Every sample of M's drawn canal that lies over another one, past the fork where that one leaves it, has room under it. built: false lays M's canal on the ground. */
export const aqueductCheck = (built = true) => {
  const p = lifted('q', 1, -1, 0); const M = find(p, 'q-m-water').path.map(([x, y, z]) => [x, built ? y : TOP, z]); const cases = [];
  for (const o of ['k', 'j']) { const line = find(p, `q-${o}-water`).path; const L = planLength(line); for (let s = 0; s < planLength(M); s += 0.01) { const a = S.along(M, s); for (let u = 0.45; u < L - 0.3; u += 0.02) { const b = S.along(line, u); if (Math.hypot(a[0] - b[0], a[2] - b[2]) < W / 2) { cases.push([a[1] - b[1] > 0.45, `over ${o} at ${a.map((v) => v.toFixed(2))}: room ${a[1] - b[1]}`]); break; } } } }
  return cases.length >= 20 ? run(cases) : fail(cases.length, 'M passes over nothing');
};

/** The calls of row r when rows and columns lie on `levels` levels: on one, every crossing shares its water. */
export function rowCalls(r, levels = 2) {
  if (levels === 2) return V.FLOOR_CALLS[r];
  const halves = range(3).flatMap((k) => [-1, 1].map((d) => ({ line: [[V.FLOOR.sources[k], 0, V.FLOOR.rows[k]], [d * 1.95, 0, V.FLOOR.rows[k]]], port: 'end', enter: k === r })));
  return S.spread([...halves, ...PORTS.map((p) => ({ line: columnLine(p).map(([x, , z]) => [x, 0, z]), port: p, enter: false }))]).calls.filter((c) => c.port !== 'end');
}
/** 27 cases: three springs by three lamps: called once; in the drawn order of distance; with a drawn shaft from the upper level down to the lower. */
export const floorCheck = (levels = 2) => run(range(3).flatMap((r) => {
  const pieces = storeys('q', 3); const slate = tally('q', [heard(rowCalls(r, levels), 99)], { n: 3 }).filter((p) => p.kind === 'text').map((p) => p.text); const src = find(pieces, `q-row${r}-src`).pos[0];
  const place = (p) => find(pieces, `q-low-${p}-water`).path[0][0]; const near = [...PORTS].sort((a, b) => Math.abs(place(a) - src) - Math.abs(place(b) - src));
  return PORTS.flatMap((p) => { const s = find(pieces, `q-shaft${r}${p}`); const foot = s.pos[1]; const head = foot + s.profile[1][1]; return [[slate.filter((t) => t === p).length === 1, `spring ${r}: ${p} called ${slate.filter((t) => t === p).length} times`], [slate.indexOf(p) === near.indexOf(p), `spring ${r}: ${p} out of place in ${slate}`],
    [Math.abs(head - rowLine(r)[0][1]) < 0.05 && foot - TOP < 0.05 && Math.abs(s.pos[0] - place(p)) < 1e-9 && head > foot, `spring ${r}: the shaft to ${p}`]]; });
}));

const area = (o) => Math.abs(o.reduce((s, [x, y], i) => { const [a, b] = o[(i + 1) % o.length]; return s + x * b - a * y; }, 0)) / 2;
/** 23 cases: 12 drawn leaves times what the way down leaves of a signal are all one; so are six bars; and with equal leaves each of five bars is shorter than the one below it by the loss. grown: 0 keeps the leaves alike. */
export const leafCheck = (grown = 1) => {
  const p = longCell('q', grown); const even = longCell('q', 0); const left = (D) => Math.exp(-0.25 * D); const unit = area(find(even, 'q-leaf1a').outline); const bar = (q, D) => { const b = find(q, `q-bar${D}`); return b.b[0] - b.a[0]; };
  return run([...range(6).flatMap((i) => ['a', 'b'].map((s) => { const v = (area(find(p, `q-leaf${i + 1}${s}`).outline) / unit) * left(i + 1); return [Math.abs(v - 1) < 0.01, `leaf ${i + 1}${s} brings ${v}`]; })), ...range(6).map((i) => [Math.abs(bar(p, i + 1) - bar(p, 1)) < 1e-6, `bar ${i + 1}`]), ...range(5).map((i) => [Math.abs(bar(even, i + 2) / bar(even, i + 1) - left(1)) < 1e-6, `equal leaves, bar ${i + 2}`])]);
};
/** 64 cases, all there are: every way to order the canals round two springs, three lamps and the sea; none fits flat land. missing: a canal left out. */
export const shutCheck = (missing = -1) => { const e = S.embeddings(S.PUZZLE.filter((_, i) => i !== missing)); return e.flat === 0 ? { ok: true, cases: e.all } : fail(e.all, `${e.flat} of ${e.all} ways fit`); };

export const PROOFS = Object.freeze({
  'w10.canal': Pr('Each drawn canal has the length of the plan, and each lamp is lit when that length says', canalCheck),
  'w10.aqueduct': Pr('Wherever M\'s canal passes over another there is room between them', aqueductCheck),
  'w10.floor': Pr('Each spring of the floor calls each lamp once, in the order of distance, by a shaft that leads down', floorCheck),
  'w10.leaf': Pr('Leaves that grow as signals fade bring equal amounts to the body', leafCheck),
  'w10.shut': Pr('No way of laying six canals from two springs to three lamps on a shore fits flat land', shutCheck),
});

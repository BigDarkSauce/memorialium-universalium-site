/**
 * The rigor of episode 9's metaphors (docs/rebuild/cinema/02-MATTER.md): each cast part's mapping is checked over many
 * cases with the same functions the film draws with (js/core/geb/levels-cinema.js).
 *
 *   PROOFS: { 'levels.laws', 'levels.chunk', 'levels.dune', 'levels.swell', 'levels.chess', 'levels.kinds' }: { says, run() -> { ok, cases, fault? } }
 */
import { lowLaw, rowLit, litCount, chunked, weave, weaveFrom, duneAt, moved, profile, parcel, reach, crestSpeed, groupSpeed, groupX, surface, SWELL, LIBRARY, gamePosition, randomPosition, recalled, SPAN, assemble, execute, gas, hits, lawPressure } from '../../core/geb/levels-cinema.js';

const P = (says, run) => Object.freeze({ says, run });
const every = (cases, test) => {
  for (const c of cases) { const r = test(c); if (r !== true) return { ok: false, cases: cases.length, fault: `${JSON.stringify(c)}: ${r}` }; }
  return { ok: true, cases: cases.length };
};
const range = (n) => Array.from({ length: n }, (_, i) => i);

export const PROOFS = Object.freeze({
  'levels.laws': P('every knot of 64 rows obeys the knots\' law, and every row obeys the rows\' law: 2 to the power of its binary ones', () => {
    if (!lowLaw(64)) return { ok: false, cases: 64, fault: 'a knot breaks the exclusive-or law' };
    return every(range(64), (t) => rowLit(64, t) === litCount(t) || `row ${t} lights ${rowLit(64, t)}`);
  }),
  'levels.chunk': P('the weave of 2^k rows is exactly the weave of 2^(k-j) rows with each lit knot replaced by the 2^j-row unit', () => {
    const cases = []; for (let k = 2; k <= 8; k += 1) for (let j = 1; j < k; j += 1) cases.push([k, j]);
    const r = every(cases, ([k, j]) => chunked(k, j) || 'the chunked weave differs');
    if (!r.ok) return r;
    const lit = (rows) => weave(rows).flat().filter(Boolean).length;
    return lit(32) === 243 && lit(8) === 27 ? r : { ok: false, cases: r.cases, fault: `${lit(32)} knots, ${lit(8)} chunks` };
  }),
  'levels.dune': P('for 40 gusts the dune keeps its triangle and moves one column each gust, while exactly H grains leap H columns and the rest stay still', () => {
    const cases = []; for (const H of [4, 6, 10]) for (let s = 0; s < 40; s += 1) cases.push([H, s]);
    return every(cases, ([H, s]) => {
      const p0 = profile(0, H); const p = profile(s, H);
      if (p.size !== p0.size || [...p0].some(([x, h]) => p.get(x + s) !== h)) return 'the shape changed';
      const a = duneAt(s, H).grains; const b = duneAt(s + 1, H).grains; const leap = new Set(moved(s, H));
      if (leap.size !== H) return `${leap.size} grains leapt`;
      return a.every((g, i) => (leap.has(g.id) ? b[i].x - g.x === H : b[i].x === g.x && b[i].y === g.y)) || 'a grain moved otherwise';
    });
  }),
  'levels.swell': P('no parcel strays beyond its circle or keeps pace with a crest; the sets of waves move at dω/dk, half the crest speed, as the surface itself shows', () => {
    const cases = []; for (let x0 = -5; x0 <= 5; x0 += 0.5) for (const d of [0, 0.5, 1, 1.6]) for (let t = 0; t <= 20; t += 0.5) cases.push([x0, d, t]);
    const r = every(cases, ([x0, d, t]) => {
      const [x, y] = parcel(x0, d, t);
      if (Math.hypot(x - x0, y + d) > reach(d) + 1e-9) return 'outside its circle';
      const [x2, y2] = parcel(x0, d, t + 1e-3); const speed = Math.hypot(x2 - x, y2 - y) / 1e-3;
      return speed < crestSpeed() || `as fast as a crest (${speed})`;
    });
    if (!r.ok) return r;
    if (Math.abs(groupSpeed() / crestSpeed() - 0.5) > 0.02) return { ok: false, cases: r.cases, fault: `sets at ${groupSpeed()} against crests at ${crestSpeed()}` };
    // where a set is, the surface rises to nearly both amplitudes; half a set further on, it lies nearly calm
    const A = SWELL.trains[0].a + SWELL.trains[1].a; const half = Math.PI / (SWELL.trains[0].k - SWELL.trains[1].k);
    for (let t = 0; t <= 30; t += 1.5) {
      const top = (x, w) => { let m = 0; for (let u = -w; u <= w; u += 0.02) m = Math.max(m, Math.abs(surface(x + u, t))); return m; };
      if (top(groupX(t), 2.5) < 0.95 * A || top(groupX(t) + half, 1.0) > 0.35 * A) return { ok: false, cases: r.cases, fault: `no set at ${groupX(t).toFixed(2)} (t ${t})` };
    }
    return r;
  }),
  'levels.chess': P('a reader who knows the patterns holds a position from play in a few chunks and puts nearly all of it back; with the pieces scattered, the master is no better than the novice', () => {
    const ids = LIBRARY.map((p) => p.id); const cases = [];
    for (let m = 1; m < 2 ** ids.length; m += 1) if (ids.filter((_, k) => (m >> k) & 1).length >= 4) cases.push(m);
    return every(cases, (m) => {
      const pos = gamePosition(ids.filter((_, k) => (m >> k) & 1));
      const master = recalled(pos).length; const novice = recalled(pos, []).length;
      if (master < 0.75 * pos.length || novice !== Math.min(SPAN, pos.length)) return `game: master ${master}, novice ${novice} of ${pos.length}`;
      for (let seed = 1; seed <= 6; seed += 1) { const r = randomPosition(pos, seed); if (recalled(r).length > recalled(r, []).length + 2) return `scattered ${seed}: master ${recalled(r).length}`; }
      return true;
    });
  }),
  'levels.kinds': P('one more lit knot in the top row changes nearly every row of the weave below it', () => {
    const cases = []; for (let d = 1; d <= 24; d += 1) cases.push(d);
    return every(cases, (d) => {
      const a = weave(32); const b = weaveFrom([31, 31 + d], 32); const changed = a.filter((row, t) => row.some((v, x) => v !== b[t][x])).length;
      return changed >= 28 || `${changed} rows change`;
    });
  }),
  'levels.compile': P('for every m and n up to 8, the machine words the assembler makes from the compiled line compute m × n, in exactly 3 + m(5 + 4n) steps', () => {
    const words = assemble(); const cases = []; for (let m = 0; m <= 8; m += 1) for (let n = 0; n <= 8; n += 1) cases.push([m, n]);
    return every(cases, ([m, n]) => { const r = execute(words, m, n); return (r.regs.out === m * n && r.steps === 3 + m * (5 + 4 * n)) || `${m} × ${n}: out ${r.regs.out} in ${r.steps} steps`; });
  }),
  'levels.gas': P('counted blow by blow over 400 seconds, the push on the wall matches the gas law Σv²/L within 3%, for 24 boxes of different sizes, heats and molecules', () => {
    const cases = []; for (const N of [20, 30, 45, 60]) for (const L of [3, 4.5, 6]) for (const heat of [1, 2]) cases.push([N, L, heat]);
    return every(cases, ([N, L, heat]) => { const g = gas({ N, L, heat, seed: N + L }); const p = hits(g, 400, L).push / 400; const law = lawPressure(g, L); return Math.abs(p - law) / law < 0.03 || `${p} against ${law}`; });
  }),
});

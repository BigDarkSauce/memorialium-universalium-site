/**
 * Station gf24 (book gebf): the proofs of the casts of its three films (gf24, gf24d1, gf24d2), docs/rebuild/cinema/02-MATTER.md
 * "the rigor of a metaphor". Each runs the functions the films draw with (js/core/gebf/life.js, gf24-cinema.js, read-only
 * js/core/geb/minds-cinema.js) against what is computed independently here, over twenty or more cases that could fail or a declared
 * exhaustive domain, with a negative check that a wrong rule fails. A finite run TESTS; the theorems (the triangle's counts by
 * Pascal and Lucas, the coarse-graining identity, the pigeonhole cycle) are proved on paper, and Life's universality, Cook's theorem
 * and von Neumann's and Langton's constructions are stated.
 */
import { P } from '../../../dive-kit.js';
import * as L from '../../../../core/gebf/life.js';
import * as C from '../../../../core/gebf/gf24-cinema.js';
import { next } from '../../../../core/geb/automaton.js';
import { colony, shortShare } from '../../../../core/geb/minds-cinema.js';

const ok = (cases) => ({ ok: true, cases });
const no = (cases, fault) => ({ ok: false, cases, fault });
const range = (n) => Array.from({ length: n }, (_, i) => i);
/** One step of an elementary rule written here from the table (cells beyond the edge dead). */
const stepHere = (row, rule) => row.map((c, i) => (rule >> (4 * (row[i - 1] ?? 0) + 2 * c + (row[i + 1] ?? 0))) & 1);
/** Life written here: count the eight neighbours of every square in a box round the cells. */
function lifeHere(cells, birth = [3], survive = [2, 3]) {
  const on = new Set(cells.map(([x, y]) => `${x},${y}`)); const xs = cells.map((c) => c[0]); const ys = cells.map((c) => c[1]); const out = [];
  if (!cells.length) return out;
  for (let x = Math.min(...xs) - 1; x <= Math.max(...xs) + 1; x += 1) for (let y = Math.min(...ys) - 1; y <= Math.max(...ys) + 1; y += 1) {
    let n = 0; for (let dx = -1; dx <= 1; dx += 1) for (let dy = -1; dy <= 1; dy += 1) if ((dx || dy) && on.has(`${x + dx},${y + dy}`)) n += 1;
    if (on.has(`${x},${y}`) ? survive.includes(n) : birth.includes(n)) out.push([x, y]);
  }
  return out;
}
const key = (cells) => cells.map(([x, y]) => `${x},${y}`).sort().join(' ');
const xorshift = (seed) => { let x = seed >>> 0 || 1; return () => { x ^= x << 13; x >>>= 0; x ^= x >> 17; x ^= x << 5; x >>>= 0; return x / 4294967296; }; };

export const PROOFS = Object.freeze({
  // ---------------------------------------------------------------- gf24 ---------------------------------------------------
  'gf24.lanterns': P('Every one of the 256 rules (exhaustive): its outputs read from window 111 down to 000 (gf24-cinema.outputs) spell its own number in binary, and match a table lookup written here; rule 90\'s new cell is left XOR right on all 8 windows and no other rule of the 256 is; the mirror and the swap of 0 and 1, written here from the windows, group the 256 rules into 88 classes, as life.equivalenceClasses counts. Negative: reading the bits from 000 up names rule 30 as 120.',
    () => {
      let cases = 0; const xorRules = [];
      for (let r = 0; r < 256; r += 1) {
        cases += 1; const out = C.outputs(r);
        if (parseInt(out.join(''), 2) !== r) return no(cases, `rule ${r} misread`);
        if (C.WINDOWS.some(([l, c, rr], i) => out[i] !== ((r >> (4 * l + 2 * c + rr)) & 1))) return no(cases, `rule ${r} table`);
        if (C.WINDOWS.every(([l, c, rr], i) => out[i] === (l ^ rr))) xorRules.push(r);
      }
      if (xorRules.join() !== '90') return no(cases, `XOR rules: ${xorRules}`);
      const mirror = (r) => C.WINDOWS.reduce((s, [l, c, rr]) => s | ((((r >> (4 * rr + 2 * c + l)) & 1)) << (4 * l + 2 * c + rr)), 0);
      const swap = (r) => C.WINDOWS.reduce((s, [l, c, rr]) => s | ((1 - ((r >> (4 * (1 - l) + 2 * (1 - c) + (1 - rr))) & 1)) << (4 * l + 2 * c + rr)), 0);
      const seen = new Set(); let classes = 0;
      for (let r = 0; r < 256; r += 1) { if (seen.has(r)) continue; classes += 1; [r, mirror(r), swap(r), mirror(swap(r))].forEach((x) => seen.add(x)); }
      cases += 1; if (classes !== 88 || L.equivalenceClasses().length !== 88) return no(cases, `classes ${classes}`);
      cases += 1; if (parseInt([...C.outputs(30)].reverse().join(''), 2) !== 120) return no(cases, 'reversed reading');
      return ok(cases);
    }),
  'gf24.pascal': P('Rows 0 to 63 of rule 90 from one cell (gf24-cinema.rows, the drawing\'s own run) checked cell by cell against Pascal\'s triangle computed here by addition, taken mod 2 at offset 2j − n, and their live counts against 2 to the number of 1s in n: 64 rows. Negative: rule 150 (left XOR centre XOR right) breaks the count at row 3.',
    () => {
      let cases = 0; const rows = C.rows(90, 63); const mid = (rows[0].length - 1) / 2; let pas = [1];
      for (let n = 0; n < 64; n += 1) {
        cases += 1; const want = new Array(rows[0].length).fill(0); pas.forEach((c, j) => { want[mid - n + 2 * j] = c % 2; });
        if (rows[n].some((x, i) => x !== want[i])) return no(cases, `row ${n}`);
        const lit = rows[n].filter(Boolean).length; const ones = n.toString(2).split('').filter((b) => b === '1').length;
        if (lit !== 2 ** ones) return no(cases, `count ${n}`);
        pas = [1, ...pas.slice(1).map((x, i) => (x + pas[i]) % 1e6), 1];
      }
      const r150 = C.rows(150, 3); cases += 1; if (r150[3].filter(Boolean).length === 2 ** 2) return no(cases, 'rule 150 agreed');
      return ok(cases);
    }),
  'gf24.garden': P('Life (life.step) against Life written here by counting neighbours: the glider in 4 orientations at 20 seeded positions (80 cases) has 5 cells in each of its phases 0-4 and comes back after 4 generations as itself moved one square diagonally, cell by cell; the block is unchanged; the blinker returns after 2 and not after 1. Negative: with birth on 2 as well the glider is no spaceship within 8; without survival on 2 it is dead by generation 5.',
    () => {
      let cases = 0; const rnd = xorshift(24);
      for (const g of L.gliderOrientations()) for (let i = 0; i < 20; i += 1) {
        cases += 1; const dx = Math.floor(rnd() * 40) - 20; const dy = Math.floor(rnd() * 40) - 20; const c0 = g.map(([x, y]) => [x + dx, y + dy]);
        let a = c0; let b = c0;
        for (let t = 1; t <= 4; t += 1) { a = L.step(a); b = lifeHere(b); if (key(a) !== key(b) || a.length !== 5) return no(cases, `phase ${t}`); }
        const s = L.isSpaceship(c0, 8); const moved = (ex, ey) => key(c0.map(([x, y]) => [x + ex, y + ey])) === key(a);
        if (!s || s.period !== 4 || Math.abs(s.dx) !== 1 || Math.abs(s.dy) !== 1 || !moved(s.dx, s.dy)) return no(cases, 'not moved diagonally');
      }
      cases += 1; if (key(lifeHere(L.BLOCK.map((c) => [...c]))) !== key(L.BLOCK.map((c) => [...c]))) return no(cases, 'block');
      cases += 1; const b1 = lifeHere(L.BLINKER.map((c) => [...c])); if (key(b1) === key(L.BLINKER) || key(lifeHere(b1)) !== key(L.BLINKER) || L.isOscillator(L.BLINKER) !== 2) return no(cases, 'blinker');
      cases += 1; if (L.isSpaceship(L.GLIDER, 8, { birth: [2, 3], survive: [2, 3] })) return no(cases, 'B23 glided');
      cases += 1; if (C.extinctAt(L.GLIDER, { birth: [3], survive: [3] }, 20) !== 5) return no(cases, 'S3 survived');
      return ok(cases);
    }),
  'gf24.levels': P('The coarse-graining identity on 32 rows (each row a case): rule 90 from one cell, rows 0, 2, ..., 62 at the even offsets, equal rows 0..31 of rule 90, computed here by stepping our own rule table; the same glider is a spaceship of period 4 moving one square diagonally under HighLife (B36/S23); coarse rule 90 errs 0 times on the seeded ring. Negative: rule 30 coarse-grained matches its own rows on at most one row of the 32, and its ring error is above 0.4.',
    () => {
      let cases = 0; let fine = [Array.from({ length: 129 }, (_, i) => (i === 64 ? 1 : 0))]; for (let t = 0; t < 62; t += 1) fine.push(stepHere(fine[t], 90));
      let small = [Array.from({ length: 65 }, (_, i) => (i === 32 ? 1 : 0))]; for (let t = 0; t < 31; t += 1) small.push(stepHere(small[t], 90));
      for (let t = 0; t < 32; t += 1) { cases += 1; const kept = small[0].map((_, j) => fine[2 * t][64 + 2 * (j - 32)]); if (kept.some((x, j) => x !== small[t][j])) return no(cases, `row ${t}`); }
      cases += 1; if (C.coarseMatches(32, 90).some((x) => !x)) return no(cases, 'core disagrees');
      cases += 1; const h = L.isSpaceship(L.GLIDER, 8, { birth: [3, 6], survive: [2, 3] }); if (!h || h.period !== 4 || h.dx !== 1 || h.dy !== 1) return no(cases, 'HighLife');
      cases += 1; if (L.coarseError(90) !== 0) return no(cases, 'rule 90 error');
      cases += 1; if (C.coarseMatches(32, 30).filter(Boolean).length > 1 || L.coarseError(30) < 0.4) return no(cases, 'rule 30 coarse-grained');
      return ok(cases);
    }),
  // ---------------------------------------------------------------- gf24d1 ---------------------------------------------------
  'gf24d1.gates': P('Our marble model, exhaustively: crossing on all 4 pairs of inputs keeps a lone marble and loses two that meet; NOT on 2 inputs, AND and OR on 4 each equal the truth tables written here; the film\'s stream of six bits comes out inverted. Negative: a crossing where marbles pass through each other makes the clock\'s survivor always 1, not NOT.',
    () => {
      let cases = 0;
      for (const a of [0, 1]) for (const b of [0, 1]) {
        cases += 1; const c = C.crossing(a, b); if (c.a !== (a && !b ? 1 : 0) || c.b !== (b && !a ? 1 : 0)) return no(cases, `cross ${a}${b}`);
        cases += 1; if (C.and(a, b) !== (a && b ? 1 : 0) || C.or(a, b) !== (a || b ? 1 : 0)) return no(cases, `and/or ${a}${b}`);
      }
      for (const a of [0, 1]) { cases += 1; if (C.not(a) !== 1 - a) return no(cases, `not ${a}`); }
      const stream = [1, 0, 1, 1, 0, 1]; cases += 1; if (stream.map(C.not).some((x, i) => x !== 1 - stream[i])) return no(cases, 'stream');
      const passThrough = (a, b) => ({ a, b }); cases += 1; if ([0, 1].every((a) => passThrough(a, 1).b === 1 - a)) return no(cases, 'pass-through made NOT');
      return ok(cases);
    }, { cases: 12, domain: 'every input of crossing, AND and OR (4 each), NOT (2), the film\'s stream and the pass-through negative' }),
  'gf24d1.ring': P('Rule-90 rings of n = 5 to 12 cells: from one lit cell the cycle found by life.ringCycle equals the one found here by Floyd\'s tortoise and hare, and steps before plus cycle never exceed 2ⁿ; for every start (2⁵ + ... + 2¹² = 8160 starts) the longest cycle matches life.longestRingCycle; every one of the 256 starts of the ring of 8 goes dark. Negative: on an unbounded row, rule 90 from one cell never repeats a row in 64 steps.',
    () => {
      let cases = 0;
      const stepRing = (r) => r.map((c, i) => r[(i - 1 + r.length) % r.length] ^ r[(i + 1) % r.length]);
      const floyd = (r0) => { let t = stepRing(r0); let h = stepRing(stepRing(r0)); while (t.join('') !== h.join('')) { t = stepRing(t); h = stepRing(stepRing(h)); } let lam = 1; let x = stepRing(t); while (x.join('') !== t.join('')) { x = stepRing(x); lam += 1; } return lam; };
      for (let n = 5; n <= 12; n += 1) {
        cases += 1; const one = Array.from({ length: n }, (_, i) => (i === 0 ? 1 : 0)); const rc = L.ringCycle(90, n);
        if (rc.cycle !== floyd(one) || rc.prePeriod + rc.cycle > 2 ** n) return no(cases, `n = ${n}`);
        let longest = 0; for (let s = 0; s < 2 ** n; s += 1) longest = Math.max(longest, floyd(Array.from({ length: n }, (_, i) => (s >> i) & 1)));
        cases += 1; if (longest !== L.longestRingCycle(90, n)) return no(cases, `longest n = ${n}`);
      }
      cases += 1; if (!C.ringGoesDark(8)) return no(cases, 'ring of 8');
      cases += 1; const rows = C.rows(90, 63).map((r) => r.join('')); if (new Set(rows).size !== 64) return no(cases, 'unbounded row repeated');
      return ok(cases);
    }, { cases: 18, domain: 'the rings of n = 5 to 12 (from one lit cell, and the longest over all their 8160 starts), the 256 starts of the ring of 8, and the unbounded row' }),
  'gf24d1.rule110': P('Our search for rule 110\'s background, exhaustive over all 16,383 rows of a ring of 14 that are not all dark: the rows that come back in place after 7 steps (rule written here) are exactly the 14 turns of 00010011011111, and none comes back sooner; rule 110\'s outputs are 01101110. Negative: on a ring of 13 no row but the dark one comes back after 7 steps.',
    () => {
      let cases = 0; const ringHere = (r, rule) => r.map((c, i) => (rule >> (4 * r[(i - 1 + r.length) % r.length] + 2 * c + r[(i + 1) % r.length])) & 1);
      const back = (n) => { const out = []; for (let s = 1; s < 2 ** n; s += 1) { const r = Array.from({ length: n }, (_, i) => (s >> i) & 1); let x = r; let first = 0; for (let t = 1; t <= 7; t += 1) { x = ringHere(x, 110); if (!first && x.join('') === r.join('')) first = t; } if (first === 7) out.push(r.join('')); } return out; };
      const e = back(14); const base = '00010011011111'; const turns = new Set(range(14).map((k) => base.slice(k) + base.slice(0, k)));
      cases += 16383; if (e.length !== 14 || e.some((r) => !turns.has(r))) return no(cases, `${e.length} rows`);
      cases += 1; if (C.outputs(110).join('') !== '01101110') return no(cases, 'rule 110 bits');
      cases += 1; if (back(13).length !== 0) return no(cases, 'ring of 13');
      return ok(cases);
    }),
  'gf24d1.loom': P('Our model of a self-copying machine, 20 seeded descriptions: a machine builds what its tape describes and copies the tape; the child built from the tape, given the copy, is the parent, and so is the grandchild. Negatives: a machine that only reads its tape leaves a child with no tape (its own child is nothing); one that only copies builds no machine.',
    () => {
      let cases = 0; const rnd = xorshift(26);
      const build = (tape) => tape.map((p) => `part-${p}`); const copy = (tape) => [...tape];
      const child = (m, use) => ({ machine: use.read ? build(m.tape) : [], tape: use.copy ? copy(m.tape) : [] });
      for (let i = 0; i < 20; i += 1) {
        cases += 1; const tape = range(3 + Math.floor(rnd() * 6)).map(() => Math.floor(rnd() * 9)); const parent = { machine: build(tape), tape };
        const kid = child(parent, { read: true, copy: true }); const grand = child(kid, { read: true, copy: true });
        if (JSON.stringify(kid) !== JSON.stringify(parent) || JSON.stringify(grand) !== JSON.stringify(parent)) return no(cases, `tape ${i}`);
        const r = child(parent, { read: true, copy: false }); if (r.tape.length || child(r, { read: true, copy: false }).machine.length) return no(cases, 'read only kept a tape');
        const c = child(parent, { read: false, copy: true }); if (c.machine.length) return no(cases, 'copy only built');
      }
      return ok(cases);
    }),
  // ---------------------------------------------------------------- gf24d2 ---------------------------------------------------
  'gf24d2.bridges': P('Our colony (geb/minds-cinema.colony), 20 seeds: each trip counted here from the run\'s list agrees with shortShare in ticks 0-100 and 300-420; seed 1 gives 0.952 then 0.993; seeds 2 and 3 end at 0.993; the choice rule weighs only scent, so with both branches unscented the first ten trips split between them. Negative: with the short branch shut, its share is 0.',
    () => {
      let cases = 0;
      for (let seed = 1; seed <= 20; seed += 1) {
        cases += 1; const r = colony({ seed });
        for (const [a, b] of [[0, 100], [300, 420]]) { const t = r.trips.filter((x) => x.tick >= a && x.tick < b); const s = t.filter((x) => x.br === 'S').length / t.length; if (Math.abs(s - shortShare(r, a, b)) > 1e-12) return no(cases, `seed ${seed}`); }
      }
      const r1 = colony({ seed: 1 }); cases += 1; if (Math.round(shortShare(r1, 0, 100) * 1000) !== 952 || Math.round(shortShare(r1, 300, 420) * 1000) !== 993) return no(cases, 'seed 1');
      cases += 1; if ([2, 3].some((s) => Math.round(shortShare(colony({ seed: s }), 300, 420) * 1000) !== 993)) return no(cases, 'seeds 2, 3');
      cases += 1; const first = r1.trips.slice(0, 10).map((x) => x.br); if (!first.includes('S') || !first.includes('L')) return no(cases, 'first trips one-sided');
      cases += 1; if (shortShare(colony({ seed: 1, closed: true }), 0, 420) !== 0) return no(cases, 'shut branch used');
      return ok(cases);
    }),
  'gf24d2.seeds': P('Our colony over seeds 1 to 20 (each a case): the late share (ticks 300-420) lies near one end, above 0.98 or below 0.03, never between; 17 seeds end on the short bridge and seeds 8, 16 and 20 on the long one. Negative: the early share (ticks 0-100) of seed 8 is below one half, so its lock-in starts early.',
    () => {
      let cases = 0; const wins = []; const locks = [];
      for (let seed = 1; seed <= 20; seed += 1) {
        cases += 1; const s = L.antShares(seed); if (s.late < 0.98 && s.late > 0.03) return no(cases, `seed ${seed} undecided`);
        (s.late > 0.5 ? wins : locks).push(seed);
      }
      cases += 1; if (wins.length !== 17 || locks.join() !== '8,16,20') return no(cases, `locks ${locks}`);
      cases += 1; if (L.antShares(8).early >= 0.5) return no(cases, 'seed 8 early');
      return ok(cases);
    }),
});

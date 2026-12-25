/**
 * The rigor of episode 15, "Church, Turing and halting" (docs/rebuild/cinema/02-MATTER.md): each cast part's mapping is
 * checked by computation over many cases with js/core/geb (machine.js, diagonal.js, loops.js) and the episode's own core
 * (js/core/geb/halting-cinema.js). The film draws with the same functions: the tape and the gear follow machine.run, the
 * table and the contrary row come from machine.contrary, the abacus slides one bead per pass of loops.run.
 *
 *   PROOFS: { [id]: { says, run() -> { ok, cases, fault? } } }
 */
import { machine, loops, pq } from '../../core/geb/index.js';
import { TWO, THREE, ADDER, SPINNER, stepFrame, sameFrame, fate, twoStateMachines, tables, unary, addByMachine, schoolbook, wellFormed, haltingTimes, watcherErrs } from '../../core/geb/halting-cinema.js';

const P = (says, run) => Object.freeze({ says, run });
const MACHINES = twoStateMachines();
const symbolAt = (f, p) => f.cells[p - f.low] ?? 0;

/** Every run the tape claim is checked on: the lesson's machines, the adder, and every two-state machine for 12 steps. */
function* runs() {
  yield machine.run(TWO, { limit: 50 }); yield machine.run(THREE, { limit: 50 }); yield machine.run(SPINNER, { limit: 30 });
  for (let m = 0; m <= 4; m += 1) for (let n = 0; n <= 4; n += 1) yield machine.run(ADDER, { tape: unary(m, n), limit: 60 });
  for (const m of MACHINES) yield machine.run(m, { limit: 12 });
}

export const PROOFS = Object.freeze({
  'halting.tape': P('each step rewrites at most the one square under the head, and the head moves exactly one square', () => {
    let cases = 0;
    for (const r of runs()) {
      for (let k = 1; k < r.frames.length; k += 1) {
        const a = r.frames[k - 1]; const b = r.frames[k]; cases += 1;
        if (Math.abs(b.head - a.head) !== 1) return { ok: false, cases, fault: `the head jumped ${b.head - a.head}` };
        const low = Math.min(a.low, b.low); const high = Math.max(a.low + a.cells.length, b.low + b.cells.length);
        for (let p = low; p < high; p += 1) if (p !== a.head && symbolAt(a, p) !== symbolAt(b, p)) return { ok: false, cases, fault: `square ${p} changed away from the head` };
      }
    }
    return { ok: true, cases };
  }),
  'halting.step': P('each tick does exactly one rule, chosen by the state and the square read: the next frame follows from this one alone', () => {
    let cases = 0;
    for (const m of [TWO, THREE, ADDER, ...MACHINES]) {
      const r = machine.run(m, { tape: m === ADDER ? unary(3, 4) : [], limit: 12 });
      for (let k = 1; k < r.frames.length; k += 1) {
        cases += 1;
        const next = stepFrame(m, r.frames[k - 1]);
        if (!next || !sameFrame(next, r.frames[k])) return { ok: false, cases, fault: 'a frame that its rule does not give' };
      }
    }
    return { ok: true, cases };
  }),
  'halting.watch': P('watching does not settle it: for every count of steps below six, some two-state machine is still running then and halts later', () => {
    const longest = new Map();
    for (const m of MACHINES) { const r = fate(m, { limit: 60 }); if (r.halts === true) longest.set(r.steps, (longest.get(r.steps) ?? 0) + 1); }
    for (let n = 0; n < 6; n += 1) if (![...longest.keys()].some((s) => s > n)) return { ok: false, cases: MACHINES.length, fault: `nothing halts after step ${n}` };
    const two = fate(TWO); const spin = fate(SPINNER); const three = fate(THREE);
    if (!(two.halts && two.steps === 6 && three.halts && three.steps > 6 && spin.halts === false)) return { ok: false, cases: MACHINES.length, fault: 'the film\'s tops' };
    return { ok: true, cases: MACHINES.length };
  }),
  'halting.diagonal': P('for every table of 3 or 4 programs, the contrary row differs from row i at square i, so it is no row', () => {
    let cases = 0;
    for (const n of [3, 4]) for (const t of tables(n)) {
      cases += 1; const c = machine.contrary(t);
      if (machine.decidesItself(t)) return { ok: false, cases, fault: JSON.stringify(t) };
      for (let i = 0; i < n; i += 1) if (c[i] === t[i][i]) return { ok: false, cases, fault: `row ${i + 1} agrees on its diagonal` };
    }
    return { ok: true, cases };
  }),
  'halting.self': P('whatever any decider table says, wherever C stands in the list and whatever D predicts about C on its own number, C does the opposite there, so D is wrong about C', () => {
    let cases = 0;
    for (const n of [1, 2, 3, 4]) for (const t of tables(n)) for (let c = 0; c <= n; c += 1) for (const d of [0, 1]) {
      // the list of n + 1 programs with C inserted at place c; D's table gets a row for C (all its predictions d) and a
      // column for input c; C's real behaviour on input i is the opposite of D's word about program i on input i
      const rows = t.map((r) => [...r.slice(0, c), r[c % n] ?? 0, ...r.slice(c)]);
      rows.splice(c, 0, Array(n + 1).fill(d));
      const cRow = machine.contrary(rows); cases += 1;
      if (cRow[c] === rows[c][c]) return { ok: false, cases, fault: 'C agreed with D about itself' };
      if (rows.some((r) => r.every((v, i) => v === cRow[i]))) return { ok: false, cases, fault: 'some row of D predicts C rightly' };
    }
    return { ok: true, cases };
  }),
  'halting.slows': P('long multiplication takes one step for every pair of digits: twice the digits, four times the steps, and the product is right', () => {
    let cases = 0;
    for (let la = 1; la <= 12; la += 1) for (let lb = 1; lb <= 12; lb += 1) for (const seed of [1, 7, 13]) {
      const a = Array.from({ length: la }, (_, i) => String(1 + ((i * seed + la) % 9))).join(''); const b = Array.from({ length: lb }, (_, i) => String((i * seed * 3 + lb) % 10)).join('');
      const r = schoolbook(a, b); cases += 1;
      if (r.product !== BigInt(a) * BigInt(b) || r.steps !== la * lb) return { ok: false, cases, fault: `${a} × ${b}` };
    }
    return { ok: true, cases };
  }),
  'halting.search': P('a test of form ends within one look per symbol, but no wait fixed in advance settles halting: for every bound some run halts later', () => {
    let cases = 0;
    for (let x = 0; x <= 5; x += 1) for (let y = 0; y <= 5; y += 1) for (let z = 0; z <= 9; z += 1) for (const mid of ['p', 'q', 'pq', '']) {
      const s = '-'.repeat(x) + (mid === 'q' ? 'q' : 'p') + '-'.repeat(y) + (mid === 'p' ? 'p' : 'q') + '-'.repeat(z) + (mid === 'pq' ? 'q' : '');
      const r = wellFormed(s); cases += 1;
      if (r.steps > s.length || r.ok !== (pq.parse(s) !== null)) return { ok: false, cases, fault: s };
    }
    for (let bound = 1; bound <= 120; bound += 1) {
      cases += 1; const r = addByMachine(bound, 0);
      if (!(r.halted && r.steps > bound)) return { ok: false, cases, fault: `nothing halts after ${bound}` };
    }
    return { ok: true, cases };
  }),
  'halting.watchers': P('a watcher of n steps calls endless exactly the machines that halt later; at six it misses no two-state machine, yet the three-state one outruns it', () => {
    const times = haltingTimes(); let cases = 0; const total = [...times.values()].reduce((a, b) => a + b, 0);
    const fates = MACHINES.map((m) => fate(m, { limit: 60 }));
    for (let n = 0; n <= 6; n += 1) {
      let wrong = 0;
      for (const f of fates) { cases += 1; if (f.halts === true && f.steps > n) wrong += 1; }
      if (wrong !== watcherErrs(n, times)) return { ok: false, cases, fault: `watcher ${n}` };
    }
    if (watcherErrs(6, times) !== 0 || !(fate(THREE).steps > 6) || total !== 9784) return { ok: false, cases, fault: 'the longest two-state halt' };
    return { ok: true, cases };
  }),
  'halting.thesis': P('two different methods compute the same function: the unary tape machine and the bounded loop program both add, for all m, n up to 6', () => {
    let cases = 0;
    for (let m = 0; m <= 6; m += 1) for (let n = 0; n <= 6; n += 1) {
      cases += 1; const a = addByMachine(m, n); const b = loops.run(loops.PROGRAMS.add, [m, n]);
      if (!a.halted || a.ones !== m + n || b.out !== m + n) return { ok: false, cases, fault: `${m} + ${n}: ${a.ones}, ${b.out}` };
    }
    return { ok: true, cases };
  }),
  'halting.computable': P('the abacus program always stops with the answer: m + n after exactly n slides, for all m, n up to 8', () => {
    let cases = 0;
    for (let m = 0; m <= 8; m += 1) for (let n = 0; n <= 8; n += 1) {
      cases += 1; const r = loops.run(loops.PROGRAMS.add, [m, n]);
      if (!r.halted || r.out !== m + n || r.passes.length !== n || r.steps !== n + 1) return { ok: false, cases, fault: `${m} + ${n}` };
      if (!r.passes.every((p, k) => p.regs.out === m + k + 1)) return { ok: false, cases, fault: 'a slide that is not one bead' };
    }
    return { ok: true, cases };
  }),
});

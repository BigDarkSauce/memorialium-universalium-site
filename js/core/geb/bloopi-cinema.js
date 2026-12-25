/**
 * A small BlooP interpreter (GEB chapter XIII; episode 11's deep dives ep11d5 and ep11d6, plans s4.dv17 and s4.dv18).
 * Pure. Programs are trees, not the book's text: the chapter's procedures transcribed in their logic.
 *
 *   statements: ['set', target, expr]  target 'OUTPUT' or ['cell', k]
 *               ['if', cond, stmt]
 *               ['quit', blockNo]          jump to the last line of block blockNo (a loop body goes on to its next pass)
 *               ['abort', loopNo]          leave loop loopNo, ending all its passes
 *               ['loop', ceiling, loopNo, blockNo, [stmts]]   LOOP AT MOST ceiling TIMES (ceiling read once, on entry)
 *   expressions: numbers, 'YES', 'NO', 'OUTPUT', ['in', name], ['cell', k], ['+', a, b], ['*', a, b], ['=', a, b],
 *               ['<', a, b], ['>', a, b], ['call', name, ...args]
 *   procedures: { name, params, test?, body }  (a test's OUTPUT starts at NO, a function's at 0); a procedure may call only
 *               procedures defined before it in LIBRARY.
 *
 *   call(name, args) -> { out, steps, loops: [{ loop, ceiling, passes }], exit }   exit: 'end' | 'quit 0' | ...
 */

class Quit { constructor(block) { this.block = block; } }
class Abort { constructor(loop) { this.loop = loop; } }

const DEFS = new Map();
const ORDER = [];
function define(p) { DEFS.set(p.name, Object.freeze({ ...p, index: ORDER.length })); ORDER.push(p.name); }

export function call(name, args, depth = 0, caller = Infinity) {
  const p = DEFS.get(name); if (!p) throw new RangeError(`no procedure ${name}`);
  if (p.index >= caller) throw new RangeError(`${name} is not defined before its caller`);
  const env = { in: Object.fromEntries(p.params.map((k, i) => [k, args[i]])), cells: new Map(), out: p.test ? 'NO' : 0, steps: 0, loops: [] };
  const val = (e) => {
    if (typeof e === 'number' || e === 'YES' || e === 'NO') return e;
    if (e === 'OUTPUT') return env.out;
    const [op, a, b] = e;
    if (op === 'in') return env.in[a];
    if (op === 'cell') return env.cells.get(a) ?? 0;
    if (op === 'call') { const r = call(a, e.slice(2).map(val), depth + 1, p.index); env.steps += 1; return r.out; }
    const x = val(a); const y = val(b);
    if (op === '+') return x + y; if (op === '*') return x * y; if (op === '=') return x === y; if (op === '<') return x < y; if (op === '>') return x > y;
    throw new RangeError(`no operator ${op}`);
  };
  const exec = (stmts, block) => {
    try {
      for (const s of stmts) {
        const [op] = s;
        if (op === 'set') { const v = val(s[2]); env.steps += 1; if (s[1] === 'OUTPUT') env.out = v; else env.cells.set(s[1][1], v); }
        else if (op === 'if') { env.steps += 1; const c = val(s[1]); if (c === true || c === 'YES') exec([s[2]], null); }
        else if (op === 'quit') throw new Quit(s[1]);
        else if (op === 'abort') throw new Abort(s[1]);
        else if (op === 'loop') {
          const ceiling = val(s[1]); const rec = { loop: s[2], ceiling, passes: 0 }; env.loops.push(rec);
          try { for (let k = 0; k < ceiling; k += 1) { rec.passes += 1; exec(s[4], s[3]); } } catch (x) { if (!(x instanceof Abort && x.loop === s[2])) throw x; }
        } else throw new RangeError(`no statement ${op}`);
      }
    } catch (x) { if (x instanceof Quit && x.block === block) { if (block === 0) env.exit = 'quit 0'; return; } throw x; }
  };
  env.exit = 'end';
  exec(p.body, 0);
  return { out: env.out, steps: env.steps, loops: env.loops, exit: env.exit };
}

const I = (k) => ['in', k]; const C = (k) => ['cell', k]; const O = 'OUTPUT';
// ---- the chapter's procedures (and those its exercises name), in order ---------------------------------------------
define({ name: 'TWO-TO-THE-THREE-TO-THE', params: ['N'], body: [
  ['set', C(0), 1], ['loop', I('N'), 1, 1, [['set', C(0), ['*', 3, C(0)]]]],
  ['set', C(1), 1], ['loop', C(0), 2, 2, [['set', C(1), ['*', 2, C(1)]]]], ['set', O, C(1)]] });
define({ name: 'MINUS', params: ['M', 'N'], body: [
  ['if', ['<', I('M'), I('N')], ['quit', 0]],
  ['loop', ['+', I('M'), 1], 1, 1, [['if', ['=', ['+', O, I('N')], I('M')], ['abort', 1]], ['set', O, ['+', O, 1]]]]] });
/** REMAINDER, one bounded version (the chapter leaves it as an exercise): subtract N while it fits; divisor 0 gives M. */
define({ name: 'REMAINDER', params: ['M', 'N'], body: [
  ['set', O, I('M')], ['if', ['=', I('N'), 0], ['quit', 0]],
  ['loop', I('M'), 1, 1, [['if', ['<', O, I('N')], ['abort', 1]], ['set', O, ['call', 'MINUS', O, I('N')]]]]] });
/** As printed: n = 1 is never excluded, so PRIME?[1] is YES. */
define({ name: 'PRIME?', params: ['N'], test: true, body: [
  ['if', ['=', I('N'), 0], ['quit', 0]], ['set', C(0), 2],
  ['loop', ['call', 'MINUS', I('N'), 2], 1, 1, [['if', ['=', ['call', 'REMAINDER', I('N'), C(0)], 0], ['quit', 0]], ['set', C(0), ['+', C(0), 1]]]],
  ['set', O, 'YES']] });
define({ name: 'FACTORIAL', params: ['N'], body: [
  ['set', O, 1], ['set', C(0), 1], ['loop', I('N'), 1, 1, [['set', O, ['*', O, C(0)]], ['set', C(0), ['+', C(0), 1]]]]] });
define({ name: 'FIBO', params: ['N'], body: [
  ['set', C(0), 0], ['set', C(1), 1], ['loop', I('N'), 1, 1, [['set', C(2), ['+', C(0), C(1)]], ['set', C(0), C(1)], ['set', C(1), C(2)]]], ['set', O, C(0)]] });
/** The least prime beyond N: one is found by N! + 1 at the latest, so N! + 1 tries bound the search. */
define({ name: 'PRIME-BEYOND', params: ['N'], body: [
  ['set', C(0), ['+', I('N'), 1]],
  ['loop', ['+', ['call', 'FACTORIAL', I('N')], 1], 1, 1, [['if', ['call', 'PRIME?', C(0)], ['abort', 1]], ['set', C(0), ['+', C(0), 1]]]],
  ['set', O, C(0)]] });
/** As the chapter gives it: c from 2, at most N passes; with the printed PRIME? (1 counts as prime). */
define({ name: 'GOLDBACH?', params: ['N'], test: true, body: [
  ['set', C(0), 2],
  ['loop', I('N'), 1, 1, [
    ['if', ['call', 'PRIME?', C(0)], ['if', ['call', 'PRIME?', ['call', 'MINUS', I('N'), C(0)]], ['set', O, 'YES']]],
    ['if', ['=', O, 'YES'], ['quit', 0]], ['set', C(0), ['+', C(0), 1]]]]] });
export const LIBRARY = Object.freeze([...ORDER]);

/** Plain arithmetic to check the procedures against. */
export const truth = Object.freeze({
  minus: (m, n) => Math.max(0, m - n), rem: (m, n) => (n === 0 ? m : m % n), fact: (n) => { let f = 1; for (let k = 2; k <= n; k += 1) f *= k; return f; },
  fibo: (n) => { let a = 0; let b = 1; for (let k = 0; k < n; k += 1) [a, b] = [b, a + b]; return a; },
  prime: (n) => { if (n < 2) return false; for (let d = 2; d * d <= n; d += 1) if (n % d === 0) return false; return true; },
});
/** 2 to the 3 to the N, exact. */
export const towerBig = (n) => 2n ** (3n ** BigInt(n));
/** The divisor at which PRIME? stops, or null when it runs to the end. */
export function primeExit(n) { if (n === 0) return 0; for (let d = 2; d <= n - 1; d += 1) if (n % d === 0) return d; return null; }

/** QUIT against ABORT on one loop of 5 passes that meets its exit on pass 3. */
export function quitOrAbort(kind) {
  const p = { body: [['loop', 5, 1, 1, [['set', C(0), ['+', C(0), 1]], ['if', ['=', C(0), 3], [kind, 1]], ['set', O, ['+', O, 1]]]]] };
  const name = `demo-${kind}`; if (!DEFS.has(name)) define({ name, params: [], body: p.body });
  return call(name, []);
}

/** LOOP AT MOST c TIMES with an exit at pass k (k = 0: no exit). */
export function ceilingRun(c, k) {
  const name = `ceil-${c}-${k}`;
  if (!DEFS.has(name)) define({ name, params: [], body: [['loop', c, 1, 1, [['set', O, ['+', O, 1]], ['if', ['=', O, k], ['abort', 1]]]]] });
  return call(name, []);
}

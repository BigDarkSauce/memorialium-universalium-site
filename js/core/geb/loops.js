/**
 * Bounded and free loops (GEB lesson 14). Pure: no DOM, no clock.
 *
 * A tiny bounded-loop language, the lesson's own (not BlooP's text): a program is
 *   { inputs: ['m', 'n'], body: [instruction, ...] }   registers are lower-case names; `out` is the result
 * with four instructions:
 *   ['set', r, k]        r ← k (a whole number)          ['copy', r, s]   r ← s
 *   ['inc', r]           r ← r + 1                        ['loop', r, [body]]   repeat body r times
 * A loop reads its bound once, on entry: whatever the body does, it runs that many times, so every program halts.
 * Every plain instruction run is one step; a loop's head is not a step.
 *
 *   checkProgram(p) -> messages      run(p, inputs) -> { out, regs, steps, passes: [{ steps, regs }], halted }
 *   depth(p) -> how deeply its loops nest            PROGRAMS: succ, add, mul, pow (each built on the one before)
 *   bounded(name) -> whether the core holds a bounded program for that function     FUNCTIONS: the functions themselves
 *
 * A free loop searches without a bound fixed in advance; the lesson's searches are cut off at a step limit:
 *   search(find, a, { limit }) -> { found, value, tries, trace: [{ n, shown, ok }] }
 *     'square'      the least n with n² ≥ a          'odd-double'  an n whose double is odd (there is none)
 *
 * The Ackermann function, by its three rules (Péter and Robinson's form):
 *   A(0, n) = n + 1    A(m + 1, 0) = A(m, 1)    A(m + 1, n + 1) = A(m, A(m + 1, n))
 *   ackermann(m, n) -> the value, row by row with memo; null over the cap
 *   calls(m, n) -> calls of the plain recursion (each applies one rule); null over the cap
 *   ackermannBig(m, n) -> the exact BigInt from the closed forms (m ≤ 4), null past what can be written
 *   digits(m, n) -> how many decimal digits A(m, n) has
 */

const NAME = /^[a-z]+$/;
const CAP = 1e6;

const isWhole = (k) => Number.isInteger(k) && k >= 0;

function bodyFaults(body, known, where, out) {
  if (!Array.isArray(body) || body.length === 0) { out.push(`${where} has no instructions`); return; }
  body.forEach((ins, i) => {
    const at = `${where}, instruction ${i + 1}`;
    if (!Array.isArray(ins)) { out.push(`${at} is not a list`); return; }
    const [op, r, x] = ins;
    if (!NAME.test(String(r))) { out.push(`${at} names no register`); return; }
    if (op === 'set') { if (!isWhole(x)) out.push(`${at} sets a whole number`); known.add(r); return; }
    if (op === 'copy') { if (!known.has(x)) out.push(`${at} copies "${String(x)}", which holds nothing yet`); known.add(r); return; }
    if (op === 'inc') { if (!known.has(r)) out.push(`${at} adds one to "${r}", which holds nothing yet`); return; }
    if (op === 'loop') {
      if (!known.has(r)) out.push(`${at} repeats "${r}" times, which holds nothing yet`);
      bodyFaults(x, known, `${at} (a loop)`, out);
      return;
    }
    out.push(`${at} is not set, copy, inc or loop`);
  });
}

export function checkProgram(p) {
  if (!p || !Array.isArray(p.inputs) || !Array.isArray(p.body) || !p.inputs.every((r) => NAME.test(String(r)))) return ['a program has inputs (register names) and a body'];
  const out = [];
  const known = new Set(p.inputs);
  bodyFaults(p.body, known, 'the program', out);
  if (!out.length && !known.has('out')) out.push('the program never sets "out"');
  return out;
}

export function depth(p) {
  const d = (body) => Math.max(0, ...body.map((ins) => (ins[0] === 'loop' ? 1 + d(ins[2]) : 0)));
  return d(p.body);
}

/** Runs a checked program on its inputs. `limit` guards against huge runs: past it the run stops, halted false. */
export function run(p, inputs, { limit = 100000 } = {}) {
  const regs = new Map(p.inputs.map((r, i) => [r, inputs[i] ?? 0]));
  let steps = 0; let cut = false;
  const passes = [];
  const snap = () => ({ steps, regs: Object.freeze(Object.fromEntries(regs)) });
  const exec = (body, top) => {
    for (const [op, r, x] of body) {
      if (cut) return;
      if (op === 'loop') {
        const times = regs.get(r) ?? 0;
        for (let k = 0; k < times && !cut; k += 1) { exec(x, false); if (top) passes.push(snap()); }
        continue;
      }
      if (steps >= limit) { cut = true; return; }
      if (op === 'set') regs.set(r, x);
      else if (op === 'copy') regs.set(r, regs.get(x) ?? 0);
      else regs.set(r, (regs.get(r) ?? 0) + 1);
      steps += 1;
    }
  };
  exec(p.body, true);
  return { out: regs.get('out') ?? 0, regs: Object.freeze(Object.fromEntries(regs)), steps, passes, halted: !cut };
}

/** Each rung repeats the rung below it: addition repeats the successor, multiplication repeats addition. */
export const PROGRAMS = Object.freeze({
  succ: Object.freeze({ inputs: ['n'], body: [['copy', 'out', 'n'], ['inc', 'out']] }),
  add: Object.freeze({ inputs: ['m', 'n'], body: [['copy', 'out', 'm'], ['loop', 'n', [['inc', 'out']]]] }),
  mul: Object.freeze({ inputs: ['m', 'n'], body: [['set', 'out', 0], ['loop', 'm', [['loop', 'n', [['inc', 'out']]]]]] }),
  pow: Object.freeze({ inputs: ['m', 'n'], body: [['set', 'out', 1], ['loop', 'n', [['set', 't', 0], ['loop', 'out', [['loop', 'm', [['inc', 't']]]]], ['copy', 'out', 't']]]] }),
});

export const bounded = (name) => Object.hasOwn(PROGRAMS, name);

// --- the free search loop ---------------------------------------------------------------------------------------------
export const FINDS = Object.freeze({
  square: Object.freeze({ shown: (n) => n * n, ok: (n, a) => n * n >= a }),
  'odd-double': Object.freeze({ shown: (n) => 2 * n, ok: (n) => (2 * n) % 2 === 1 }),
});

export function search(find, a, { limit = 20 } = {}) {
  const f = FINDS[find];
  if (!f || !Object.hasOwn(FINDS, find)) throw new RangeError(`no search "${String(find)}"`);
  const trace = [];
  for (let n = 0; n <= limit; n += 1) {
    const ok = f.ok(n, a);
    trace.push(Object.freeze({ n, shown: f.shown(n), ok }));
    if (ok) return { found: true, value: n, tries: trace.length, trace };
  }
  return { found: false, value: null, tries: trace.length, trace };
}

// --- Ackermann --------------------------------------------------------------------------------------------------------
/** Row m of A, computed lazily and kept: row 0 is n + 1; row m at n is row m − 1 at row m's value at n − 1. */
function rows() {
  const memo = new Map();
  const at = (m, n) => {
    if (m === 0) return n + 1;
    if (!memo.has(m)) memo.set(m, []);
    const row = memo.get(m);
    for (let k = row.length; k <= n; k += 1) {
      const v = k === 0 ? at(m - 1, 1) : (row[k - 1] === null ? null : at(m - 1, row[k - 1]));
      row.push(v === null || v > CAP ? null : v);
    }
    return row[n];
  };
  return at;
}

const SEEN = new Map();
export function ackermann(m, n) {
  if (!isWhole(m) || !isWhole(n) || m > 4) return null;
  const k = `${m},${n}`;
  if (!SEEN.has(k)) SEEN.set(k, rows()(m, n));
  return SEEN.get(k);
}

/** Calls of the plain recursion: one per rule applied. calls(0, n) = 1; calls(m + 1, 0) = 1 + calls(m, 1);
 *  calls(m + 1, n + 1) = 1 + calls(m + 1, n) + calls(m, A(m + 1, n)). */
export function calls(m, n) {
  if (!isWhole(m) || !isWhole(n) || m > 4) return null;
  const A = rows(); const memo = new Map();
  const c = (i, k) => {
    if (i === 0) return 1;
    if (!memo.has(i)) memo.set(i, []);
    const row = memo.get(i);
    for (let j = row.length; j <= k; j += 1) {
      let v;
      if (j === 0) v = c(i - 1, 1);
      else { const prev = A(i, j - 1); v = row[j - 1] === null || prev === null ? null : c(i - 1, prev); if (v !== null) v += row[j - 1]; }
      row.push(v === null || v + 1 > CAP * 100 ? null : v + 1);
    }
    return row[k];
  };
  return c(m, n);
}

const TOWER_LIMIT = 1n << 20n;
/** 2↑↑h as a BigInt, or null when its exponent would be past what can be written out. */
function tower(h) {
  let v = 1n;
  for (let i = 0; i < h; i += 1) { if (v > TOWER_LIMIT) return null; v = 2n ** v; }
  return v;
}

/** The exact value from the closed forms: n + 1, n + 2, 2n + 3, 2^(n+3) − 3, 2↑↑(n+3) − 3. */
export function ackermannBig(m, n) {
  if (!isWhole(m) || !isWhole(n)) return null;
  const N = BigInt(n);
  if (m === 0) return N + 1n;
  if (m === 1) return N + 2n;
  if (m === 2) return 2n * N + 3n;
  if (m === 3) return n <= 64 ? 2n ** (N + 3n) - 3n : null;
  if (m === 4) { const t = tower(n + 3); return t === null ? null : t - 3n; }
  return null;
}

export function digits(m, n) {
  const v = ackermannBig(m, n);
  return v === null ? null : v.toString().length;
}

/** The functions of the lesson, by name. */
export const FUNCTIONS = Object.freeze({
  succ: (n) => n + 1,
  add: (m, n) => m + n,
  mul: (m, n) => m * n,
  pow: (m, n) => m ** n,
  ackermann: (m, n) => ackermann(m, n),
});

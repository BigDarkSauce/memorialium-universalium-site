/**
 * Turing machines, the universal machine and busy beavers (GEB foundations, station gf15; read by gf16, gf24 and lesson
 * u15). Pure: no DOM, no clock, no randomness. Tables use geb/machine.js's shape, so binary machines run there too:
 *   { start, halt, blank = 0, rules: [[state, read, write, move, next], ...] }   move 'L', 'R' or 'N' (stay)
 * A machine stops when it enters the halt state (halted: true) or when no rule fits (stuck: true, halted: false).
 * Every step, the one into the halt state included, counts (Radó's convention).
 *
 *   run(table, { tape, head, limit, trace }) -> { halted, stuck, steps, state, head, low, cells, ones, configs? }
 *   tapeString(result) -> the tape with blanks trimmed at both ends    parseTable('A0:1RB A1:1LB ...')   showTable(table)
 *   ADDER (unary a + b), INCREMENT (binary, blank '_'), COPIER (1^n -> 1^n 0 1^n, marks with 2)
 *   CHAMPIONS { bb1, bb2, sigma3, steps3, bb4 } -> { table, ones, steps }   SIGMA, STEPS   isBusyBeaver(table, n)
 *   exhaustiveBB(n, limit) -> n <= 2: every (4(n+1))^(2n) table run from a blank tape ('full');
 *                             n = 3: tree normal form ('tnf': entries filled only when a run first needs them, the last
 *                             free entry kept for the halt). Cached per (n, limit).
 *   BB_SEARCH -> the frozen results of those searches, for films (never search inside a frame)
 *   encode(table) -> '1..1 0 1..1 0 ...' (fields in unary, '0' between fields, '00' between rules)   decode(card)
 *   universal(card, tape, { limit }) -> { halted, steps, configs, uSteps }: one fixed interpreter that reads the card
 *     symbol by symbol at every step; uSteps counts the squares its single head visits (card, state, simulated tape)
 *   runMulti(machine, tapes, { limit }) / singleTape(machine, tapes, { limit }) -> the k-tape machine run directly and
 *     simulated on one tape of k tracks (sweeps between the head marks counted)   PALINDROME (a two-tape machine)
 */

const MOVE = Object.freeze({ L: -1, R: 1, N: 0 });

/** @typedef {{ start: string, halt: string, blank?: any, rules: any[][] }} Table */
/** @typedef {{ state: string, head: number, low: number, cells: any[] }} Config */

const ruleMap = (table) => new Map(table.rules.map(([st, read, ...rest]) => [`${st}|${read}`, rest]));

/** @param {string} state @param {number} head @param {Map<number, any>} tape @param {any} blank @returns {Config} */
function configOf(state, head, tape, blank) {
  let low = head; let high = head;
  for (const k of tape.keys()) { if (k < low) low = k; if (k > high) high = k; }
  return Object.freeze({ state, head, low, cells: Object.freeze(Array.from({ length: high - low + 1 }, (_, i) => tape.get(low + i) ?? blank)) });
}

/**
 * @param {Table} table
 * @param {{ tape?: any[], head?: number, limit?: number, trace?: boolean }} [opts]
 */
export function run(table, { tape = [], head = 0, limit = 1000, trace = false } = {}) {
  const blank = table.blank ?? 0; const rules = ruleMap(table);
  const cells = new Map(tape.map((d, i) => [i, d]));
  let state = table.start; let at = head; let steps = 0; let stuck = false;
  const configs = trace ? [configOf(state, at, cells, blank)] : null;
  while (state !== table.halt && steps < limit) {
    const rule = rules.get(`${state}|${cells.get(at) ?? blank}`);
    if (!rule) { stuck = true; break; }
    const [write, move, next] = rule;
    if (!Object.hasOwn(MOVE, move)) throw new RangeError(`a move is L, R or N: ${move}`);
    cells.set(at, write); at += MOVE[move]; state = next; steps += 1;
    if (trace) configs.push(configOf(state, at, cells, blank));
  }
  const last = configOf(state, at, cells, blank);
  const out = { halted: state === table.halt, stuck, steps, state, head: at, low: last.low, cells: last.cells, ones: last.cells.filter((d) => d === 1 || d === '1').length, blank };
  return trace ? { ...out, configs } : out;
}

/** @param {{ cells: any[], blank?: any }} result */
export function tapeString(result) {
  const blank = result.blank ?? 0; const c = [...result.cells];
  while (c.length && c[0] === blank) c.shift();
  while (c.length && c.at(-1) === blank) c.pop();
  return c.join('');
}

/** 'A0:1RB A1:1LB ...': state letter, symbol read, ':', symbol written, move, next state ('H' halts). */
export function parseTable(text, { halt = 'H' } = {}) {
  const rules = String(text).trim().split(/\s+/u).map((part) => {
    const m = /^([A-GI-Z])(\d):(\d)([LRN])([A-Z])$/u.exec(part);
    if (!m) throw new RangeError(`not a rule: ${part}`);
    return [m[1], Number(m[2]), Number(m[3]), m[4], m[5]];
  });
  return { start: rules[0][0], halt, blank: 0, rules };
}

export const showTable = (table) => table.rules.map(([st, read, write, move, next]) => `${st}${read}:${write}${move}${next}`).join(' ');

export const ADDER = Object.freeze({ start: 'A', halt: 'H', blank: 0, rules: Object.freeze([['A', 1, 1, 'R', 'A'], ['A', 0, 1, 'R', 'B'], ['B', 1, 1, 'R', 'B'], ['B', 0, 0, 'L', 'C'], ['C', 1, 0, 'R', 'H']]) });
export const INCREMENT = Object.freeze({ start: 'C', halt: 'H', blank: '_', rules: Object.freeze([['C', '1', '0', 'L', 'C'], ['C', '0', '1', 'N', 'H'], ['C', '_', '1', 'N', 'H']]) });
export const COPIER = Object.freeze({ start: 'A', halt: 'H', blank: 0, rules: Object.freeze([
  ['A', 1, 2, 'R', 'B'], ['A', 0, 0, 'R', 'H'], ['B', 1, 1, 'R', 'B'], ['B', 0, 0, 'R', 'C'], ['C', 1, 1, 'R', 'C'], ['C', 0, 1, 'L', 'D'],
  ['D', 1, 1, 'L', 'D'], ['D', 0, 0, 'L', 'E'], ['E', 1, 1, 'L', 'E'], ['E', 2, 1, 'R', 'A'],
]) });

const champion = (text, ones, steps) => Object.freeze({ table: Object.freeze(parseTable(text)), ones, steps });
export const CHAMPIONS = Object.freeze({
  bb1: champion('A0:1RH', 1, 1),
  bb2: champion('A0:1RB A1:1LB B0:1LA B1:1RH', 4, 6),
  sigma3: champion('A0:1RB A1:1RH B0:0RC B1:1RB C0:1LC C1:1LA', 6, 14),
  steps3: champion('A0:1RB A1:1RH B0:1LB B1:0RC C0:1LC C1:1LA', 5, 21),
  bb4: champion('A0:1RB A1:1LB B0:1LA B1:0LC C0:1RH C1:1LD D0:1RD D1:0RA', 13, 107),
});
/** Σ(n) and S(n) for n <= 4 (n = 4 optimal by Brady 1983 [ext]; only the champion is simulated here). */
export const SIGMA = Object.freeze({ 1: 1, 2: 4, 3: 6, 4: 13 });
export const STEPS = Object.freeze({ 1: 1, 2: 6, 3: 21, 4: 107 });

/** @param {Table} table @param {number} n */
export function isBusyBeaver(table, n) {
  const r = run(table, { limit: 10 * STEPS[n] });
  return r.halted && r.ones === SIGMA[n];
}

// ---- busy beaver searches ---------------------------------------------------------------------------------------------
const LETTERS = 'ABCDEFG';

/**
 * A fast blank-tape run of a binary table held as flat arrays: entry 2q + s gives write, move, next (next = n halts).
 * @returns {{ halted: boolean, steps: number, ones: number }}
 */
function fastRun(write, move, next, n, limit) {
  const size = 2 * limit + 3; const tape = new Uint8Array(size); let at = limit + 1; let q = 0; let steps = 0; let ones = 0;
  while (steps < limit) {
    const e = 2 * q + tape[at]; const w = write[e];
    if (w !== tape[at]) ones += w ? 1 : -1;
    tape[at] = w; at += move[e]; q = next[e]; steps += 1;
    if (q === n) return { halted: true, steps, ones };
  }
  return { halted: false, steps, ones };
}

function fullSearch(n, limit) {
  const choices = [];
  for (const w of [0, 1]) for (const m of [1, -1]) for (let q = 0; q <= n; q += 1) choices.push([w, m, q]);
  const slots = 2 * n; const idx = new Array(slots).fill(0);
  const write = new Uint8Array(slots); const move = new Int8Array(slots); const next = new Uint8Array(slots);
  let tables = 0; let halting = 0; let maxSteps = 0; let maxOnes = 0; let stepsAt = null; let onesAt = null;
  for (;;) {
    for (let i = 0; i < slots; i += 1) { const [w, m, q] = choices[idx[i]]; write[i] = w; move[i] = m; next[i] = q; }
    tables += 1;
    const r = fastRun(write, move, next, n, limit);
    if (r.halted) {
      halting += 1;
      if (r.steps > maxSteps) { maxSteps = r.steps; stepsAt = [...idx]; }
      if (r.ones > maxOnes) { maxOnes = r.ones; onesAt = [...idx]; }
    }
    let k = 0;
    while (k < slots && ++idx[k] === choices.length) { idx[k] = 0; k += 1; }
    if (k === slots) break;
  }
  const show = (at) => at.map((c, i) => { const [w, m, q] = choices[c]; return `${LETTERS[i >> 1]}${i & 1}:${w}${m > 0 ? 'R' : 'L'}${q === n ? 'H' : LETTERS[q]}`; }).join(' ');
  return { mode: 'full', limit, tables, halting, maxSteps, maxOnes, stepsChampion: stepsAt && show(stepsAt), onesChampion: onesAt && show(onesAt) };
}

/** Tree normal form, as phase 3's script ran it: a run that needs an empty entry branches on every way to fill it. */
function tnfSearch(n, limit) {
  const states = LETTERS.slice(0, n).split('');
  let examined = 0; let maxSteps = 0; let maxOnes = 0; let overLimit = 0; let best = null;
  const rec = (T) => {
    examined += 1;
    let q = 'A'; let h = 0; let steps = 0; const tape = new Map();
    while (steps < limit) {
      if (q === 'H') {
        if (steps > maxSteps) { maxSteps = steps; best = T; }
        let ones = 0; for (const v of tape.values()) ones += v;
        if (ones > maxOnes) maxOnes = ones;
        return;
      }
      const s = tape.get(h) ?? 0; const r = T.get(`${q}${s}`);
      if (!r) {
        const used = new Set(['A', ...[...T.values()].map((x) => x[2])]);
        const defined = T.size;
        if (defined < 2 * n) rec(new Map([...T, [`${q}${s}`, [1, 1, 'H']]]));
        if (defined + 1 < 2 * n) {
          const nexts = states.filter((x) => used.has(x)); const fresh = states.find((x) => !used.has(x));
          if (fresh) nexts.push(fresh);
          for (const w of [0, 1]) for (const m of [1, -1]) for (const nq of nexts) rec(new Map([...T, [`${q}${s}`, [w, m, nq]]]));
        }
        return;
      }
      tape.set(h, r[0]); h += r[1]; q = r[2]; steps += 1;
    }
    overLimit += 1;
  };
  rec(new Map());
  const stepsChampion = best && [...best.entries()].sort(([a], [b]) => (a < b ? -1 : 1)).map(([k, [w, m, nq]]) => `${k}:${w}${m > 0 ? 'R' : 'L'}${nq}`).join(' ');
  return { mode: 'tnf', limit, examined, maxSteps, maxOnes, overLimit, stepsChampion };
}

const SEARCHES = new Map();
/**
 * @param {number} n states (1..3) @param {number} limit the step cut-off
 * @param {{ mode?: 'full' | 'tnf' }} [opts] 'full' is the default for n <= 2, 'tnf' for n = 3 ('full' at n = 3 runs all
 *   16,777,216 tables: correct but slow, never for a frame or a test)
 */
export function exhaustiveBB(n, limit = 200, { mode = n <= 2 ? 'full' : 'tnf' } = {}) {
  if (!(Number.isInteger(n) && n >= 1 && n <= 3)) throw new RangeError(`exhaustiveBB searches n = 1..3: ${n}`);
  if (!(Number.isInteger(limit) && limit >= 1)) throw new RangeError(`the cut-off is a positive whole number: ${limit}`);
  if (mode !== 'full' && mode !== 'tnf') throw new RangeError(`a search mode is full or tnf: ${mode}`);
  const key = `${n}|${limit}|${mode}`;
  if (!SEARCHES.has(key)) SEARCHES.set(key, Object.freeze(mode === 'full' ? fullSearch(n, limit) : tnfSearch(n, limit)));
  return SEARCHES.get(key);
}

/** The results of the searches above, frozen for the films (the tests check them against live searches). */
export const BB_SEARCH = Object.freeze({
  2: Object.freeze({ mode: 'full', limit: 100, tables: 20736, halting: 9784, maxSteps: 6, maxOnes: 4 }),
  3: Object.freeze({
    mode: 'tnf', limit: 200, examined: 14376, maxSteps: 21, maxOnes: 6, overLimit: 7290, tablesCovered: 16777216,
    full: Object.freeze({ mode: 'full', limit: 200, tables: 16777216, halting: 7571840, maxSteps: 21, maxOnes: 6, overLimit: 9205376 }),
    nonHalting: 'the 7,290 machines still running at 200 steps are not proved here never to halt; that they loop is the published result of Lin and Rado 1965, "Computer studies of Turing machine problems" [ext]',
  }),
});

// ---- encoding and the universal machine ----------------------------------------------------------------------------
const MOVE_CODE = Object.freeze({ L: 1, R: 2, N: 3 });
const MOVE_OF = Object.freeze({ 1: 'L', 2: 'R', 3: 'N' });

/** States numbered halt 1, start 2, then by first appearance; symbols blank 1, then by first appearance. */
function numbering(table) {
  const blank = table.blank ?? 0;
  const states = [table.halt, table.start]; const symbols = [blank];
  for (const [st, read, write, , next] of table.rules) {
    for (const s of [st, next]) if (!states.includes(s)) states.push(s);
    for (const c of [read, write]) if (!symbols.includes(c)) symbols.push(c);
  }
  return { states, symbols };
}
const stateName = (k) => (k === 1 ? 'H' : LETTERS[k - 2]);

/** @param {Table} table @returns {string} */
export function encode(table) {
  const { states, symbols } = numbering(table);
  const u = (k) => '1'.repeat(k);
  return table.rules.map(([st, read, write, move, next]) => [states.indexOf(st) + 1, symbols.indexOf(read) + 1, symbols.indexOf(write) + 1, MOVE_CODE[move], states.indexOf(next) + 1].map(u).join('0')).join('00');
}

/** @param {string} card @returns {Table} states named H (halt), A (start), B, ...; symbols 0 (blank), 1, 2, ... */
export function decode(card) {
  if (!/^1[01]*1$/u.test(card) || card.includes('000')) throw new RangeError('a card is unary fields joined by 0 and rules by 00');
  const rules = card.split('00').map((r) => {
    const f = r.split('0').map((x) => x.length);
    if (f.length !== 5) throw new RangeError('a rule has five fields');
    return [stateName(f[0]), f[1] - 1, f[2] - 1, MOVE_OF[f[3]], stateName(f[4])];
  });
  return { start: 'A', halt: 'H', blank: 0, rules };
}

/**
 * The universal machine as a fixed interpreter with one tape laid out as: card, then the state, then the simulated tape.
 * At every step it walks from the head mark to the card, reads the card symbol by symbol until a rule's state and symbol
 * fields match, walks back, writes and moves the mark: every square visited is one of its steps.
 * @param {string} card @param {number[]} tape symbols 0 (blank), 1, 2, ... as decode names them
 */
export function universal(card, tape = [], { limit = 1000 } = {}) {
  const cells = new Map(tape.map((d, i) => [i, d]));
  let state = 2; let at = 0; let steps = 0; let uSteps = 0;
  const regionStart = card.length + 1 + 8; // card, a separator, room for the state, then the simulated tape
  const configs = [configOf(stateName(state), at, cells, 0)];
  const field = (pos) => { let k = 0; while (card[pos + k] === '1') k += 1; return k; };
  while (state !== 1 && steps < limit) {
    const sym = (cells.get(at) ?? 0) + 1;
    const mark = regionStart + Math.max(0, at - Math.min(0, ...cells.keys()));
    uSteps += mark; // walk to the card's first square
    let pos = 0; let rule = null;
    while (pos < card.length) {
      const f = []; let p = pos;
      for (let i = 0; i < 5; i += 1) { const k = field(p); f.push(k); p += k + 1; }
      uSteps += p - pos; // the squares of this rule, read one by one
      if (f[0] === state && f[1] === sym) { rule = f; uSteps += mark - p; break; }
      pos = p + 1;
    }
    if (!rule) break;
    cells.set(at, rule[2] - 1); at += MOVE[MOVE_OF[rule[3]]]; state = rule[4]; steps += 1; uSteps += 2;
    configs.push(configOf(stateName(state), at, cells, 0));
  }
  return { halted: state === 1, steps, configs, uSteps };
}

// ---- several tapes, and their simulation on one ----------------------------------------------------------------------
/** A two-tape machine: copy the word to tape 2, rewind tape 1, then read tape 1 forward against tape 2 backward. */
export const PALINDROME = Object.freeze((() => {
  const rules = []; const S = ['a', 'b'];
  for (const c of S) rules.push(['C', [c, '_'], [c, c], ['R', 'R'], 'C']);
  rules.push(['C', ['_', '_'], ['_', '_'], ['L', 'L'], 'W']);
  for (const c of S) for (const d of [...S, '_']) rules.push(['W', [c, d], [c, d], ['L', 'N'], 'W']);
  for (const d of [...S, '_']) rules.push(['W', ['_', d], ['_', d], ['R', 'N'], 'K']);
  for (const c of S) rules.push(['K', [c, c], [c, c], ['R', 'L'], 'K']);
  rules.push(['K', ['_', '_'], ['_', '_'], ['N', 'N'], 'H']);
  return { start: 'C', halt: 'H', blank: '_', tapes: 2, rules };
})());

function multiStep(machine, tapes, heads, state) {
  const blank = machine.blank;
  const reads = tapes.map((t, i) => t.get(heads[i]) ?? blank);
  const rule = machine.rules.find(([st, rd]) => st === state && rd.every((c, i) => c === reads[i]));
  if (!rule) return null;
  const [, , writes, moves, next] = rule;
  writes.forEach((w, i) => tapes[i].set(heads[i], w));
  return { heads: heads.map((h, i) => h + MOVE[moves[i]]), next };
}

const trimTape = (t, blank) => {
  const keys = [...t.keys()].filter((k) => t.get(k) !== blank);
  if (!keys.length) return '';
  const lo = Math.min(...keys); const hi = Math.max(...keys);
  return Array.from({ length: hi - lo + 1 }, (_, i) => t.get(lo + i) ?? blank).join('');
};

/** @param {{ start: string, halt: string, blank: any, rules: any[] }} machine @param {any[][]} tapes */
export function runMulti(machine, tapes, { limit = 100000 } = {}) {
  const ts = tapes.map((t) => new Map(t.map((d, i) => [i, d])));
  let heads = tapes.map(() => 0); let state = machine.start; let steps = 0;
  while (state !== machine.halt && steps < limit) {
    const r = multiStep(machine, ts, heads, state);
    if (!r) break;
    heads = r.heads; state = r.next; steps += 1;
  }
  return { state, steps, tapes: ts.map((t) => trimTape(t, machine.blank)) };
}

/**
 * The same machine on one tape of k tracks: per simulated step the single head sweeps from the leftmost head mark to the
 * rightmost reading, sweeps back writing and moving marks (two squares per moved mark), then walks to the new leftmost mark.
 */
export function singleTape(machine, tapes, { limit = 100000 } = {}) {
  const ts = tapes.map((t) => new Map(t.map((d, i) => [i, d])));
  let heads = tapes.map(() => 0); let state = machine.start; let multiSteps = 0; let singleSteps = 0;
  while (state !== machine.halt && multiSteps < limit) {
    const lo = Math.min(...heads); const hi = Math.max(...heads);
    const r = multiStep(machine, ts, heads, state);
    if (!r) { singleSteps += hi - lo; break; }
    const moved = r.heads.filter((h, i) => h !== heads[i]).length;
    singleSteps += 2 * (hi - lo) + 2 * moved + Math.abs(Math.min(...r.heads) - lo);
    heads = r.heads; state = r.next; multiSteps += 1;
  }
  return { state, multiSteps, singleSteps, tapes: ts.map((t) => trimTape(t, machine.blank)) };
}

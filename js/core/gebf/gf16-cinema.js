/**
 * Station gf16 (book gebf, "The halting problem and the shape of the undecidable"): the computations its films show beyond
 * halting.js. Pure: no DOM, no clock, no randomness. Programs are halting.js programs ({ name, run(input, budget) }).
 *
 *   SAMPLE_INPUTS, sample(limit) -> { rows, diagonal, D, differs, inTable }: the six toys on inputs 0..5
 *   tryDecider(decider) -> { name, says, does, wrong }: D built from the decider, run on itself (does is a run, not a rule)
 *   reduction(table, x) -> { direct, blank, extra, same }: e on x against e_x (halting.reduceToBlank) on a blank tape
 *   riceProgram(e, x, a) -> g: on y, first run e on x; if that halts, run a on y (the program of Rice's proof)
 *   listed(n) -> n programs, program e behaving as toy e mod 6 (our list for the painters' sheet)
 *   paintRounds(programs, rounds) -> [{ e, round }]: halting.enumerateK, the round each member is first seen
 *   evensFigure(n, round) / evensGround(n, round): a decidable set painted from both sides, by round
 *   unreachableHalt(table) -> true when no chain of rules from the start state reaches the halt state (it never halts)
 *   THEORY_MACHINES, toyTheory(table, e) -> 'proves' | 'silent': our model of a sound theory that proves "e never halts on
 *     e" only from a configuration repeated inside a block of e + 3 cells (halting.decideBounded)
 *   tau(table, input) -> sentences describing the run (one per rule, the start, the halting sentence α)
 *   chainFacts(sentences, n) -> the facts at time n derived by applying the rule sentences, parsed back from their text
 */
import { TOYS, table as haltTable, diagonalRow, diagonalProgram, reduceToBlank, enumerateK, program, decideBounded } from './halting.js';
import { run } from './turing.js';

export const SAMPLE_INPUTS = Object.freeze([0, 1, 2, 3, 4, 5]);
/** The six toys on inputs 0..5: their halting rows, the diagonal, the flipped row D and how many diagonal cells D differs on. */
export function sample(limit = 50) {
  const rows = haltTable(TOYS, SAMPLE_INPUTS, limit);
  return { rows, ...diagonalRow(rows) };
}

/** Build D from a decider and run D on its own code: says is the decider's verdict on (D, D), does is what D's run does. */
export function tryDecider(decider) {
  const D = diagonalProgram(decider);
  const says = decider.decide(D, D);
  const r = D.run(D, decider.cost + 10);
  const does = r.halted ? 'halts' : 'loops';
  return { name: decider.name, says, does, steps: r.steps, wrong: (says === 1) !== r.halted };
}

/** e on x, and e_x on a blank tape: the same verdict and tape, 2|x| steps later. */
export function reduction(tbl, x, limit = 5000) {
  const direct = run(tbl, { tape: [...x], limit });
  const blank = run(reduceToBlank(tbl, [...x]), { limit });
  const tape = (r) => { const c = [...r.cells]; while (c.length && c[0] === 0) c.shift(); while (c.length && c.at(-1) === 0) c.pop(); return c.join(''); };
  return { direct, blank, extra: blank.steps - direct.steps, same: direct.halted === blank.halted && tape(direct) === tape(blank), out: tape(direct) };
}

/** Rice's g(e, x): on input y, run e on x first; if that halts, run a on y and halt when a does. */
export function riceProgram(e, x, a) {
  return Object.freeze({
    name: `g[${e.name}, ${x}]`,
    run(y, budget) {
      const first = e.run(x, budget);
      if (!first.halted) return { halted: false, steps: budget };
      const rest = a.run(y, budget - first.steps);
      return rest.halted ? { halted: true, steps: first.steps + rest.steps } : { halted: false, steps: budget };
    },
  });
}

/** Our list for the sheet: program e behaves as toy (e mod 6), so its behaviour on every input is known by construction. */
export function listed(n) {
  return Array.from({ length: n }, (_, e) => { const t = TOYS[e % 6]; return program(`${t.name} (${e})`, (x) => { const r = t.run(x, 1e9); return r.halted ? r.steps : Infinity; }); });
}
/** The members of K among the listed programs, and the dovetailing round at which each is first seen. */
export const paintRounds = (programs, rounds) => enumerateK(programs, rounds).map(({ e, round }) => ({ e, round }));
/** The truth for the listed programs: e halts on e (K) or not (the ground), known by construction. */
export const inK = (programs, e) => programs[e].run(e, 1e9).halted;

/** A decidable set, the even numbers below n, painted from both sides: by round r the figure lister has listed 0, 2, .., 2(r-1). */
export const evensFigure = (n, round) => Array.from({ length: n }, (_, k) => k).filter((k) => k % 2 === 0 && k / 2 < round);
export const evensGround = (n, round) => Array.from({ length: n }, (_, k) => k).filter((k) => k % 2 === 1 && (k - 1) / 2 < round);

/** True when no chain of rules from the start state reaches the halt state: then the machine never halts (it may only stick). */
export function unreachableHalt(tbl) {
  const seen = new Set([tbl.start]); const todo = [tbl.start];
  while (todo.length) { const s = todo.pop(); for (const r of tbl.rules) if (r[0] === s && !seen.has(r[4])) { seen.add(r[4]); todo.push(r[4]); } }
  return !seen.has(tbl.halt);
}
const T = (rules) => Object.freeze({ start: 'A', halt: 'H', blank: 0, rules: Object.freeze(rules.map((r) => Object.freeze(r))) });
/** Six real machines, each run on its own index e written as e ones (with a blank cell before them). */
export const THEORY_MACHINES = Object.freeze([
  Object.freeze({ name: 'halt at once', table: T([['A', 0, 1, 'R', 'H'], ['A', 1, 1, 'R', 'H']]) }),
  Object.freeze({ name: 'step right, step back', table: T([['A', 0, 0, 'R', 'B'], ['A', 1, 1, 'R', 'B'], ['B', 0, 0, 'L', 'A'], ['B', 1, 1, 'L', 'A']]) }),
  Object.freeze({ name: 'walk right for ever', table: T([['A', 0, 0, 'R', 'A'], ['A', 1, 1, 'R', 'A']]) }),
  Object.freeze({ name: 'pass the ones, then halt', table: T([['A', 0, 0, 'R', 'B'], ['B', 1, 1, 'R', 'B'], ['B', 0, 1, 'R', 'H']]) }),
  Object.freeze({ name: 'rock between two cells', table: T([['A', 0, 1, 'R', 'B'], ['A', 1, 0, 'R', 'B'], ['B', 0, 0, 'L', 'A'], ['B', 1, 1, 'L', 'A']]) }),
  Object.freeze({ name: 'walk left for ever', table: T([['A', 0, 1, 'L', 'A'], ['A', 1, 1, 'L', 'A']]) }),
]);
/** The tape a theory machine reads: a blank cell, then e ones. */
export const ownTape = (e) => [0, ...Array(e).fill(1)];
/** Our toy theory: it proves "machine e never halts on e" exactly when a configuration repeats inside cells 0..e+2. */
export function toyTheory(tbl, e) {
  const r = decideBounded(tbl, { cells: e + 3, head: 0, tape: ownTape(e) });
  return r.halts === false ? 'proves' : 'silent';
}

// ---- the Entscheidungsproblem: a run written as sentences ---------------------------------------------------------------
const MOVE = { R: 1, L: -1, N: 0 };
const num = (n) => `0${'′'.repeat(n)}`;
const cnt = (t) => (t.match(/′/g) ?? []).length;
/**
 * τ(M, w) in the form of the Open Logic Project's "Undecidability" (Definition: the sentences describing the operation of M):
 *   order   ∀x x < x′  and  ∀x∀y∀z ((x < y ∧ y < z) → x < z)
 *   start   Q_start(0′, 0); S0(0, 0) (cell 0, left of the input, blank); Sσ(i, 0) for the input from cell 1;
 *           ∀x (k < x → S0(x, 0)) (every cell past the input blank)
 *   phi     φ(x, y) := the conjunction over every symbol σ of ∀z (((z < x ∨ x < z) ∧ Sσ(z, y)) → Sσ(z, y′)): every cell
 *           other than x keeps its symbol from y to y′ (a definition, not a sentence of τ)
 *   rules   for an instruction δ(q, r) = (n, w, R): ∀x∀y ((Qq(x, y) ∧ Sr(x, y)) → (Qn(x′, y′) ∧ Sw(x, y′) ∧ φ(x, y)));
 *           for a move L the head stands on x′ and goes to x (there is no predecessor): ∀x∀y ((Qq(x′, y) ∧ Sr(x′, y)) →
 *           (Qn(x, y′) ∧ Sw(x′, y′) ∧ φ(x′, y))); N keeps x. A move left from cell 0 is not written: our machines are
 *           checked never to make one (leftFromZero).
 *   alpha   ∃x∃y Q_halt(x, y)
 * count is the number of sentences of τ: start, order and rules (φ is an abbreviation inside the rules).
 */
export function tau(tbl, input) {
  const symbols = [...new Set([0, ...input, ...tbl.rules.flatMap((r) => [r[1], r[2]])].map(String))].sort();
  const start = [`Q${tbl.start}(${num(1)}, 0)`, 'S0(0, 0)', ...input.map((s, i) => `S${s}(${num(i + 1)}, 0)`), `∀x (${num(input.length)} < x → S0(x, 0))`];
  const order = ['∀x x < x′', '∀x∀y∀z ((x < y ∧ y < z) → x < z)'];
  const phi = `φ(x, y) := ${symbols.map((σ) => `∀z (((z < x ∨ x < z) ∧ S${σ}(z, y)) → S${σ}(z, y′))`).join(' ∧ ')}`;
  const rules = tbl.rules.map(([q, r, w, m, n]) => (m === 'L'
    ? `∀x∀y ((Q${q}(x′, y) ∧ S${r}(x′, y)) → (Q${n}(x, y′) ∧ S${w}(x′, y′) ∧ φ(x′, y)))`
    : `∀x∀y ((Q${q}(x, y) ∧ S${r}(x, y)) → (Q${n}(${m === 'R' ? 'x′' : 'x'}, y′) ∧ S${w}(x, y′) ∧ φ(x, y)))`));
  return { start, order, phi, rules, alpha: `∃x∃y Q${tbl.halt}(x, y)`, count: start.length + order.length + rules.length };
}
/** True when a run of the table on the input moves left from the leftmost cell (cell 0 of τ, turing.run's cell -1). */
export function leftFromZero(tbl, input, limit = 200) {
  const r = run(tbl, { tape: [...input], limit, trace: true });
  return r.configs.some((c, i) => i + 1 < r.configs.length && c.head === -1 && r.configs[i + 1].head === -2) || r.configs.some((c) => c.head < -1);
}

/** Read τ back from its text: every sentence must have one of the forms above (a missing one is simply absent). */
function readTau(sent) {
  const out = { succ: false, trans: false, Q: [], S: [], blank: null, phi: [], rules: [], halt: null };
  for (const s of sent.order ?? []) {
    if (s === '∀x x < x′') out.succ = true;
    else if (s === '∀x∀y∀z ((x < y ∧ y < z) → x < z)') out.trans = true;
    else throw new SyntaxError(`not an order sentence: ${s}`);
  }
  for (const s of sent.start) {
    let m;
    if ((m = /^Q(\w)\((0′*), 0\)$/u.exec(s))) out.Q.push([m[1], cnt(m[2])]);
    else if ((m = /^S(\w)\((0′*), 0\)$/u.exec(s))) out.S.push([m[1], cnt(m[2])]);
    else if ((m = /^∀x \((0′*) < x → S(\w)\(x, 0\)\)$/u.exec(s))) out.blank = [cnt(m[1]), m[2]];
    else throw new SyntaxError(`not a start sentence: ${s}`);
  }
  if (sent.phi) {
    const m = /^φ\(x, y\) := (.*)$/u.exec(sent.phi); if (!m) throw new SyntaxError(`not a definition of φ: ${sent.phi}`);
    for (const part of m[1].split(' ∧ ∀z')) {
      const c = /^(?:∀z)? ?\(\(\(z < x ∨ x < z\) ∧ S(\w)\(z, y\)\) → S(\w)\(z, y′\)\)$/u.exec(part.startsWith('∀z') ? part.slice(3) : part);
      if (!c || c[1] !== c[2]) throw new SyntaxError(`not a clause of φ: ${part}`);
      out.phi.push(c[1]);
    }
  }
  const re = /^∀x∀y \(\(Q(\w)\((x′?), y\) ∧ S(\w)\((x′?), y\)\) → \(Q(\w)\((x′?), y′\) ∧ S(\w)\((x′?), y′\)( ∧ φ\((x′?), y\))?\)\)$/u;
  for (const s of sent.rules) {
    const m = re.exec(s); if (!m || m[2] !== m[4] || m[2] !== m[8] || (m[9] && m[10] !== m[2])) throw new SyntaxError(`not a rule sentence: ${s}`);
    out.rules.push({ q: m[1], r: m[3], n: m[5], at: m[2] === 'x′' ? 1 : 0, to: m[6] === 'x′' ? 1 : 0, w: m[7], frame: !!m[9] });
  }
  const a = /^∃x∃y Q(\w)\(x, y\)$/u.exec(sent.alpha); if (!a) throw new SyntaxError(`not α: ${sent.alpha}`); out.halt = a[1];
  return out;
}
/**
 * The facts τ forces at time n, derived step by step from the sentences present in τ alone (parsed back from their text):
 * the facts at time 0 come from the start sentences (the blank cells past the input only where "k < m" can be derived from
 * the order sentences); the facts at y′ are rebuilt from nothing at each step: a rule sentence whose antecedent holds gives
 * the new state, head and written cell, and its φ (if the rule carries it and φ is defined) gives each other cell, for cells
 * z where "z < x" or "x < z" can be derived. Cells are looked at in the window 0..window. Returns { state, head, cells, time,
 * haltedAt? , stuck? } where cells is a Map of the cells whose symbol is forced.
 */
export function chainFacts(sent, n, { window } = {}) {
  const T = readTau(sent); const W = window ?? (T.S.length + n + 3);
  const less = (a, b) => (T.succ ? (T.trans ? a < b : b === a + 1) : false);
  let cells = new Map(); for (const [σ, m] of T.S) cells.set(m, σ);
  if (T.blank) for (let m = 0; m <= W; m += 1) if (!cells.has(m) && less(T.blank[0], m)) cells.set(m, T.blank[1]);
  if (T.Q.length !== 1) return { state: null, head: null, cells, time: 0, stuck: true };
  let [state, head] = T.Q[0];
  for (let t = 0; t < n; t += 1) {
    if (state === T.halt) return { state, head, cells, time: t, haltedAt: t };
    const x = head; const read = cells.get(x);
    const rule = read === undefined ? null : T.rules.find((k) => k.q === state && k.r === read && x - k.at >= 0);
    if (!rule) return { state, head, cells, time: t, stuck: true };
    const base = x - rule.at; const next = new Map();
    next.set(x, rule.w);
    if (rule.frame) for (const [z, σ] of cells) if (z !== x && T.phi.includes(σ) && (less(z, x) || less(x, z))) next.set(z, σ);
    cells = next; head = base + rule.to; state = rule.n;
  }
  return { state, head, cells, time: n, ...(state === T.halt ? { haltedAt: n } : {}) };
}
/**
 * Is τ true in the real run? Builds the run's own structure on cells 0..C and times 0..Tm (Qq(x, y) and Sσ(x, y) as the run
 * has them, < the true order) and evaluates every sentence of τ there, each universal over every x, y, z of the window whose
 * successors stay inside it; and α. Returns { start, order, rules, alpha }: true where every instance holds.
 */
export function trueInRun(tbl, input, sent, { cells: C = 12, times: Tm = 20 } = {}) {
  const T = readTau(sent); const r = run(tbl, { tape: [...input], limit: Tm, trace: true });
  const Q = (q, x, y) => { const c = r.configs[y]; return !!c && c.state === q && c.head + 1 === x; };
  const S = (σ, x, y) => { const c = r.configs[y] ?? r.configs.at(-1); const v = x - 1 - c.low; const sym = v >= 0 && v < c.cells.length ? c.cells[v] : (tbl.blank ?? 0); return String(sym) === σ; };
  const lt = (a, b) => a < b; const Y = r.configs.length - 1;
  const start = T.Q.every(([q, m]) => Q(q, m, 0)) && T.S.every(([σ, m]) => S(σ, m, 0)) && (!T.blank || Array.from({ length: C + 1 }, (_, m) => m).every((m) => !(T.blank[0] < m) || S(T.blank[1], m, 0)));
  const order = true; // x < x + 1 and transitivity hold of the true order of the numbers
  const phiAt = (x, y) => T.phi.every((σ) => Array.from({ length: C + 1 }, (_, z) => z).every((z) => !((lt(z, x) || lt(x, z)) && S(σ, z, y)) || S(σ, z, y + 1)));
  let rules = true;
  for (const k of T.rules) for (let y = 0; y < Y; y += 1) for (let x = 0; x + k.at <= C; x += 1) {
    const hx = x + k.at; if (!(Q(k.q, hx, y) && S(k.r, hx, y))) continue;
    if (!(Q(k.n, x + k.to, y + 1) && S(k.w, hx, y + 1) && (!k.frame || phiAt(hx, y)))) rules = false;
  }
  const alpha = r.configs.some((c) => c.state === T.halt);
  return { start, order, rules, alpha, steps: Y };
}
export { MOVE, readTau };

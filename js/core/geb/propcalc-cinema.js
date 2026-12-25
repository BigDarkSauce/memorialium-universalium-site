/**
 * The computed core of episode 7's later deep dives (js/cinema/episodes/ep07-d3.js and on): the numbers, tables and
 * small models those films draw, pure and checked by their proofs (tests/cinema-ep07.test.mjs). Nothing here is
 * asserted: each value is computed from a stated rule or a stated table of open data.
 *
 *   regressLengths(n, L0) · toyStep · TOY · readerActs(depth, builtIn)        a rule regress, and a machine that just runs
 *   BODIES · springReading(m, g) · beamLevel(m, c, g)                          weight and mass on 24 worlds
 *   RULES · fitCount(terms) · extend(rule, a, b, n) · FIB9 · LUCAS             two dots against nine rows
 *   ASSERTIONS · commitmentSets() · contradicts(set) · sameInstant(set) · sameSentence(set)   what a contradiction is
 *   TOY_WORLD · inPairs()                                                      joining with "in" is not truth-functional
 *   holds(commitments, atoms) · worldsOf(formulaList, atoms)                   the commitments of each speaker, by rows
 *   grandi(n) · cesaro(n)                                                      1 - 1 + 1 - 1 + ...
 *   sharesAtom(antecedent, consequent)                                         the simplest relevance test
 *   seriesSum(kind, n)                                                         shrinking and growing steps
 *   referenceGraph(n, backEdge) · hasCycle(graph)                              the Tortoise's stair
 *   wheelAngle(k, altered) · fittedRule(k)                                     a wheel that turns, a rule that describes it
 *   rowsFor(n)                                                                 truth-table rows for n atoms
 */
import { logic } from './index.js';

// ---- the regress, and the machine that stops it ---------------------------------------------------------------------
/** Lengths of the Tortoise's strings, each holding all before it: L, 2L + 3, ... (9, 21, 45, 93, 189 from 9). */
export function regressLengths(n, L0 = 9) { const out = [L0]; while (out.length < n) out.push(out.at(-1) * 2 + 3); return out; }
/**
 * A reader who needs a written manual before using any manual: at depth d he holds d manuals and still lacks the one for
 * the last, so he never acts. A reader built to act (builtIn) acts at once. Returns whether an action happens.
 */
export const readerActs = (depth, builtIn = false) => builtIn || depth < 0;
/** A wind-up toy: four leg phases and a spring of k turns. Its table is built in: it says what happens in every state. */
export const TOY = Object.freeze({ phases: 4, table: (phase, wound) => (wound ? (phase + 1) % 4 : phase) });
/** One tick of the toy: the spring unwinds a turn as the legs move one phase. */
export const toyStep = ({ phase, spring }) => ({ phase: TOY.table(phase, spring > 0), spring: Math.max(0, spring - 1) });

// ---- weight and mass ------------------------------------------------------------------------------------------------
/** Surface gravity in m/s², rounded, from open sources (Wikipedia, "Surface gravity" and the planets' articles, CC BY-SA 4.0). */
export const BODIES = Object.freeze([
  ['Earth', 9.81], ['Mars', 3.72], ['Moon', 1.62], ['Mercury', 3.7], ['Venus', 8.87], ['Jupiter', 24.79], ['Saturn', 10.44], ['Uranus', 8.69],
  ['Neptune', 11.15], ['Pluto', 0.62], ['Ceres', 0.28], ['Vesta', 0.25], ['Eris', 0.82], ['Io', 1.8], ['Europa', 1.31], ['Ganymede', 1.43],
  ['Callisto', 1.24], ['Titan', 1.35], ['Enceladus', 0.11], ['Triton', 0.78], ['Charon', 0.29], ['Titania', 0.37], ['Oberon', 0.35], ['Sun', 274],
].map(([name, g]) => Object.freeze({ name, g })));
/** What a spring balance reads, in newtons, for a mass m (kg) where gravity is g: the pull, m times g. */
export const springReading = (m, g) => m * g;
/** Whether a beam balance with m in one pan and a counterweight c in the other rests level where gravity is g. */
export const beamLevel = (m, c, g) => Math.abs(m * g - c * g) < 1e-9 * Math.max(1, g);

// ---- two dots and nine rows -----------------------------------------------------------------------------------------
/** Candidate rules for a row of pebbles: a(n) = p·a(n−1) + q·a(n−2) + r, p and q from 0..2, r from −1..1 (27 rules). */
export const RULES = Object.freeze([0, 1, 2].flatMap((p) => [0, 1, 2].flatMap((q) => [-1, 0, 1].map((r) => Object.freeze({ p, q, r })))));
export const extend = ({ p, q, r }, a, b, n) => { const out = [a, b]; while (out.length < n) out.push(p * out.at(-1) + q * out.at(-2) + r); return out; };
/** How many of the candidate rules reproduce the given rows from their first two. */
export const fitCount = (terms) => RULES.filter((rule) => extend(rule, terms[0], terms[1], terms.length).every((x, i) => x === terms[i])).length;
export const FIB9 = Object.freeze(extend({ p: 1, q: 1, r: 0 }, 1, 1, 9));
export const LUCAS = Object.freeze(extend({ p: 1, q: 1, r: 0 }, 1, 3, 8));

// ---- what a contradiction is ----------------------------------------------------------------------------------------
/** Every single assertion: a claim (green or not green) made at a time 1..3 in a sentence 1..3 (18 assertions). */
export const ASSERTIONS = Object.freeze(['P', '~P'].flatMap((claim) => [1, 2, 3].flatMap((time) => [1, 2, 3].map((sentence) => Object.freeze({ claim, time, sentence })))));
/** Every set of one or two assertions (18 + 153 = 171 sets): the commitments a speaker can have made. */
export function commitmentSets() {
  const out = ASSERTIONS.map((a) => [a]);
  for (let i = 0; i < ASSERTIONS.length; i += 1) for (let j = i + 1; j < ASSERTIONS.length; j += 1) out.push([ASSERTIONS[i], ASSERTIONS[j]]);
  return out;
}
/** Logic's definition: a set of commitments is contradictory when it holds a claim and its negation, however said. */
export const contradicts = (set) => set.some((a) => a.claim === 'P') && set.some((a) => a.claim === '~P');
/** Achilles' first try: a claim and its denial at the same instant. */
export const sameInstant = (set) => set.some((a) => set.some((b) => a.claim === 'P' && b.claim === '~P' && a.time === b.time));
/** Achilles' second try: a claim and its denial in one sentence (the same sentence, said once). */
export const sameSentence = (set) => set.some((a) => set.some((b) => a.claim === 'P' && b.claim === '~P' && a.time === b.time && a.sentence === b.sentence));

// ---- a coupling that is not truth-functional ----------------------------------------------------------------------
/**
 * Our toy world (a model, not data): six kinds of creature, each of which "lies" in some sense (tells lies or lies
 * down), and four metals, each of which sinks. Joined with "in", the pair is read again: lie = recline, sinks = basins.
 * That new sentence is true only where the world has the creature reclining in such basins.
 */
export const TOY_WORLD = Object.freeze({
  subjects: Object.freeze(['politicians', 'cats', 'dogs', 'babies', 'soldiers', 'patients']),
  metals: Object.freeze(['cast iron', 'steel', 'lead', 'copper']),
  tellsLies: Object.freeze(['politicians']), liesDown: Object.freeze(['cats', 'dogs', 'babies', 'soldiers', 'patients']),
  sinks: Object.freeze(['cast iron', 'steel', 'lead', 'copper']),
  reclinesIn: Object.freeze([['cats', 'cast iron'], ['babies', 'copper']]),
});
/** The 24 joined pairs: both parts' truth, the "and" reading and the "in" reading. */
export function inPairs(w = TOY_WORLD) {
  return w.subjects.flatMap((s) => w.metals.map((m) => {
    const a = w.tellsLies.includes(s) || w.liesDown.includes(s); const b = w.sinks.includes(m);
    return Object.freeze({ s, m, a, b, and: a && b, in: w.reclinesIn.some(([x, y]) => x === s && y === m) });
  }));
}

// ---- commitments weighed by rows ----------------------------------------------------------------------------------
/** The rows (assignments of the atoms) in which every commitment is true: none means the speaker is tangled. */
export const worldsOf = (commitments, atoms) => logic.assignments(atoms).filter((env) => commitments.every((c) => logic.evaluate(c.replaceAll('<', '(').replaceAll('>', ')'), env)));

// ---- 1 - 1 + 1 - 1 + ... --------------------------------------------------------------------------------------------
/** The first n partial sums of Grandi's series: 1, 0, 1, 0, ... */
export const grandi = (n) => Array.from({ length: n }, (_, k) => (k % 2 === 0 ? 1 : 0));
/** The Cesàro mean of the first n partial sums (their running average), which tends to 1/2. */
export const cesaro = (n) => grandi(n).reduce((a, b) => a + b, 0) / n;

// ---- relevance --------------------------------------------------------------------------------------------------------
/** The variable-sharing test of relevance logic: an if-then is admitted only when its two sides share an atom. */
export const sharesAtom = (x, y) => { const ax = new Set(logic.atoms(x.replaceAll('<', '(').replaceAll('>', ')'))); return logic.atoms(y.replaceAll('<', '(').replaceAll('>', ')')).some((a) => ax.has(a)); };

// ---- steps that shrink or grow --------------------------------------------------------------------------------------
/** Sum of n steps: 'shrink' halves each time from 1/2 (bounded by 1); 'grow' doubles each time from 1 (unbounded). */
export const seriesSum = (kind, n) => Array.from({ length: n }, (_, k) => (kind === 'shrink' ? 0.5 ** (k + 1) : 2 ** k)).reduce((a, b) => a + b, 0);

// ---- the stair: premise n speaks of all before it ------------------------------------------------------------------
/** Edges from each premise to the premises it mentions: premise n mentions 1..n−1; a back edge makes premise 1 mention n. */
export function referenceGraph(n, backEdge = false) {
  const g = new Map(Array.from({ length: n }, (_, k) => [k + 1, Array.from({ length: k }, (_, j) => j + 1)]));
  if (backEdge && n > 1) g.get(1).push(n);
  return g;
}
export function hasCycle(g) {
  const state = new Map();
  const visit = (v) => { if (state.get(v) === 1) return true; if (state.get(v) === 2) return false; state.set(v, 1); for (const w of g.get(v) ?? []) if (visit(w)) return true; state.set(v, 2); return false; };
  return [...g.keys()].some((v) => visit(v));
}

// ---- a wheel that turns, and a rule that describes it --------------------------------------------------------------
/** The wheel's angle after k ticks: the stream turns it 12 degrees a tick; altered at tick 40 (a paddle lost), 9 a tick. */
export const wheelAngle = (k, altered = false) => (altered && k > 40 ? 40 * 12 + (k - 40) * 9 : k * 12);
/** The rule fitted to the first ticks (the angle grows 12 degrees a tick): a description, which nothing makes the wheel obey. */
export const fittedRule = (k) => k * 12;

/** Truth-table rows for n atoms. */
export const rowsFor = (n) => 2 ** n;

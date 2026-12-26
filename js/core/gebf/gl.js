/**
 * Provability logic GL on finite Kripke frames (GEB foundations, Board 5, station gf21, dive gf21d1, the hold "break
 * Löb"). Pure: no DOM, no clock, no randomness. GL's frames are the finite strict partial orders; □φ holds at a point
 * when φ holds at every point it sees. The exhaustive sweeps (all 242 frames on up to 4 points × every valuation) are
 * cached: compute them once, never in a film frame.
 *
 * A frame is an n × n boolean matrix R (R[i][j]: i sees j). A valuation gives each letter an array of booleans by point.
 * Formulas: p, q (letters), ⊥, ⊤, ¬, □, ∧, ∨, → (to the right), ↔, brackets.
 *   frames(n) (cached) · isStrictOrder(R) · parse(text) · show(f) · box(R, A) · evaluate(f, R, val) -> booleans by point
 *   validAt(f, R, val, w) · failures(f, R) -> { valuations, failing } (letter p)
 *   lobValid(maxN) -> { frames, models, failures } · validOnAll(text, maxN) · secondTheoremValid(maxN) -> { frames, valid }
 *   fixedPoints(phi, R) -> every p with p ↔ phi(p) at all points · fixedPointSweep(phiText, solutionText, maxN)
 */

const FRAMES = new Map();
/** Every strict partial order (irreflexive, transitive) on n labelled points (cached). */
export function frames(n) {
  if (FRAMES.has(n)) return FRAMES.get(n);
  const pairs = [];
  for (let i = 0; i < n; i += 1) for (let j = 0; j < n; j += 1) if (i !== j) pairs.push([i, j]);
  const out = [];
  for (let mask = 0; mask < 2 ** pairs.length; mask += 1) {
    const R = Array.from({ length: n }, () => Array(n).fill(false));
    pairs.forEach(([i, j], k) => { if ((mask >> k) & 1) R[i][j] = true; });
    if (isStrictOrder(R)) out.push(Object.freeze(R.map((row) => Object.freeze(row))));
  }
  const frozen = Object.freeze(out);
  FRAMES.set(n, frozen);
  return frozen;
}

export function isStrictOrder(R) {
  const n = R.length;
  for (let i = 0; i < n; i += 1) {
    if (R[i][i]) return false;
    for (let j = 0; j < n; j += 1) if (R[i][j]) for (let k = 0; k < n; k += 1) if (R[j][k] && !R[i][k]) return false;
  }
  return true;
}

// ---------- formulas ----------
export function parse(text) {
  const toks = String(text).replace(/\s+/g, '').match(/[a-z]|⊥|⊤|¬|□|∧|∨|→|↔|\(|\)/g) ?? [];
  if (toks.join('') !== String(text).replace(/\s+/g, '')) throw new RangeError(`unreadable formula: ${text}`);
  let i = 0;
  const unary = () => {
    const t = toks[i];
    if (t === undefined) throw new RangeError(`a formula is missing in: ${text}`);
    i += 1;
    if (t === '¬') return { op: 'not', a: unary() };
    if (t === '□') return { op: 'box', a: unary() };
    if (t === '⊥') return { op: 'bot' };
    if (t === '⊤') return { op: 'top' };
    if (/^[a-z]$/.test(t)) return { op: 'var', name: t };
    if (t === '(') { const f = iff(); if (toks[i] !== ')') throw new RangeError(`a bracket is not closed in: ${text}`); i += 1; return f; }
    throw new RangeError(`unexpected ${t} in: ${text}`);
  };
  const conj = () => { let f = unary(); while (toks[i] === '∧') { i += 1; f = { op: 'and', a: f, b: unary() }; } return f; };
  const disj = () => { let f = conj(); while (toks[i] === '∨') { i += 1; f = { op: 'or', a: f, b: conj() }; } return f; };
  const imp = () => { const f = disj(); if (toks[i] === '→') { i += 1; return { op: 'imp', a: f, b: imp() }; } return f; };
  const iff = () => { let f = imp(); while (toks[i] === '↔') { i += 1; f = { op: 'iff', a: f, b: imp() }; } return f; };
  const f = iff();
  if (i !== toks.length) throw new RangeError(`unexpected ${toks[i]} in: ${text}`);
  return f;
}

const BIN = { and: '∧', or: '∨', imp: '→', iff: '↔' };
export function show(f) {
  const inner = (g) => (g.op in BIN ? `(${show(g)})` : show(g));
  switch (f.op) {
    case 'var': return f.name;
    case 'bot': return '⊥';
    case 'top': return '⊤';
    case 'not': return `¬${inner(f.a)}`;
    case 'box': return `□${inner(f.a)}`;
    default: return `${inner(f.a)}${BIN[f.op]}${inner(f.b)}`;
  }
}

/** □A by point: A holds at every point seen. */
export const box = (R, A) => R.map((row) => row.every((sees, j) => !sees || A[j]));

/**
 * The truth value of f at each point of R under the valuation.
 * @param {object} f @param {boolean[][]} R @param {Record<string, boolean[]>} val
 * @returns {boolean[]}
 */
export function evaluate(f, R, val) {
  const n = R.length;
  switch (f.op) {
    case 'var': { const v = val[f.name]; if (!v) throw new RangeError(`no value for ${f.name}`); return v; }
    case 'bot': return Array(n).fill(false);
    case 'top': return Array(n).fill(true);
    case 'not': return evaluate(f.a, R, val).map((x) => !x);
    case 'box': return box(R, evaluate(f.a, R, val));
    default: {
      const a = evaluate(f.a, R, val); const b = evaluate(f.b, R, val);
      if (f.op === 'and') return a.map((x, i) => x && b[i]);
      if (f.op === 'or') return a.map((x, i) => x || b[i]);
      if (f.op === 'imp') return a.map((x, i) => !x || b[i]);
      return a.map((x, i) => x === b[i]);
    }
  }
}

export const validAt = (f, R, val, w) => evaluate(f, R, val)[w];

const valuationsOf = (n) => Array.from({ length: 2 ** n }, (_, v) => Array.from({ length: n }, (__, i) => ((v >> i) & 1) === 1));

/** In how many valuations of p the formula fails at some point of R. */
export function failures(f, R) {
  const vs = valuationsOf(R.length);
  return { valuations: vs.length, failing: vs.filter((p) => !evaluate(f, R, { p }).every(Boolean)).length };
}

const SWEEPS = new Map();
/** f (in p) at every point of every frame on 1..maxN points under every valuation of p (cached by text). */
export function validOnAll(text, maxN = 4) {
  const key = `${text}/${maxN}`;
  if (SWEEPS.has(key)) return SWEEPS.get(key);
  const f = typeof text === 'string' ? parse(text) : text;
  let count = 0; let models = 0; let fails = 0;
  for (let n = 1; n <= maxN; n += 1) for (const R of frames(n)) {
    count += 1;
    const r = failures(f, R);
    models += r.valuations; fails += r.failing;
  }
  const out = Object.freeze({ frames: count, models, failures: fails });
  SWEEPS.set(key, out);
  return out;
}

/** Löb's axiom □(□p→p)→□p over every model on up to maxN points (cached). */
export const lobValid = (maxN = 4) => validOnAll('□(□p→p)→□p', maxN);

const SECOND = new Map();
/** The second theorem in GL, ¬□⊥ → ¬□¬□⊥, on every frame (no letters, so one model per frame; cached). */
export function secondTheoremValid(maxN = 4) {
  if (SECOND.has(maxN)) return SECOND.get(maxN);
  const f = parse('¬□⊥→¬□¬□⊥');
  let count = 0; let valid = 0;
  for (let n = 1; n <= maxN; n += 1) for (const R of frames(n)) { count += 1; if (evaluate(f, R, {}).every(Boolean)) valid += 1; }
  const out = Object.freeze({ frames: count, valid });
  SECOND.set(maxN, out);
  return out;
}

/** Every valuation p of R with p ↔ phi(p) at every point. */
export function fixedPoints(phi, R) {
  return valuationsOf(R.length).filter((p) => { const v = evaluate(phi, R, { p }); return v.every((x, i) => x === p[i]); });
}

const FIXED = new Map();
/** On every frame: is the fixed point of p ↔ phi unique, and does it equal the letter-free formula given? (cached) */
export function fixedPointSweep(phiText, solutionText, maxN = 4) {
  const key = `${phiText}/${solutionText}/${maxN}`;
  if (FIXED.has(key)) return FIXED.get(key);
  const phi = parse(phiText); const sol = parse(solutionText);
  let count = 0; let unique = 0; let matches = 0;
  for (let n = 1; n <= maxN; n += 1) for (const R of frames(n)) {
    count += 1;
    const fps = fixedPoints(phi, R);
    if (fps.length === 1) {
      unique += 1;
      const want = evaluate(sol, R, {});
      if (fps[0].every((x, i) => x === want[i])) matches += 1;
    }
  }
  const out = Object.freeze({ frames: count, unique, matches });
  FIXED.set(key, out);
  return out;
}

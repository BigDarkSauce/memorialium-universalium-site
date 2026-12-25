/**
 * Typogenetics in the manner of the game GEB describes, computed (pure; for the cinema's episode 14). The mechanics follow
 * the game's kind: strands of A, C, G, T; a strand is read in pairs (duplets) into enzymes, AA ending a gene; an enzyme
 * is a list of amino acids (commands), folds by a kink at each inner amino acid, and the fold decides which letter it
 * binds to; bound, it moves along the strand, copying (writing the paired base on the other strand, upside down) when
 * copy mode is on, inserting, deleting, cutting, switching strands, searching for purines or pyrimidines, and quits when
 * it runs off the strand. At the end the two strands part, the upper one read the other way round.
 * The code table, the kinks and the fold-to-letter rule are our own (the book's table is not used), and where the
 * game leaves a choice we fix it and say so: an enzyme binds to the first unit, from the left, that holds its letter;
 * after an insert it stands on the new unit; each enzyme of a strand works on its own copy of that strand.
 *
 *   PAIR · COMMANDS · CODE: { duplet: [command, kink] } · translate(strand) -> genes (lists of commands)
 *   fold(enzyme) -> { turns, letter } · run(enzyme, strand) -> { strands, trace: [{ row, at, rows }] }
 *   offspring(strand) -> the strands its enzymes make (or the strand itself when none binds)
 *   PURINES 'AG' · PYRIMIDINES 'CT'
 * The game's own table as published openly (Wikipedia, "Typogenetics", CC BY-SA 4.0) is BOOK_CODE; translate and fold take
 * a code as their second argument (default: ours), and run takes { at } to bind at a chosen unit instead of the first.
 */
export const PAIR = Object.freeze({ A: 'T', T: 'A', C: 'G', G: 'C' });
export const PURINES = 'AG'; export const PYRIMIDINES = 'CT';
export const COMMANDS = Object.freeze(['cut', 'del', 'swi', 'mvr', 'mvl', 'cop', 'off', 'ina', 'inc', 'ing', 'int', 'rpy', 'rpu', 'lpy', 'lpu']);

/** Our own code: each of the fifteen non-AA duplets names one command and a kink (s straight, l left, r right). */
export const CODE = Object.freeze({
  AC: ['cop', 's'], AG: ['mvr', 's'], AT: ['mvl', 'l'], CA: ['cut', 'r'], CC: ['del', 's'], CG: ['swi', 'r'], CT: ['off', 'l'],
  GA: ['ina', 's'], GC: ['inc', 'r'], GG: ['ing', 'r'], GT: ['int', 'l'], TA: ['rpy', 'r'], TC: ['rpu', 'l'], TG: ['lpy', 'l'], TT: ['lpu', 's'],
});
/** The game's table, as reproduced openly (Wikipedia, "Typogenetics", CC BY-SA 4.0): command and kink for each duplet. */
export const BOOK_CODE = Object.freeze({
  AC: ['cut', 's'], AG: ['del', 's'], AT: ['swi', 'r'], CA: ['mvr', 's'], CC: ['mvl', 's'], CG: ['cop', 'r'], CT: ['off', 'l'],
  GA: ['ina', 's'], GC: ['inc', 'r'], GG: ['ing', 'r'], GT: ['int', 'l'], TA: ['rpy', 'r'], TC: ['rpu', 'l'], TG: ['lpy', 'l'], TT: ['lpu', 'l'],
});
const kinksOf = (code) => Object.freeze(Object.fromEntries(Object.values(code).map(([c, k]) => [c, k])));
const KINK = kinksOf(CODE); const BOOK_KINK = kinksOf(BOOK_CODE);
/** Which letter an enzyme binds to: the last segment's direction relative to the first (quarter turns to the left). */
export const BIND = Object.freeze({ 0: 'A', 1: 'C', 2: 'T', 3: 'G' });

export function translate(strand, code = CODE) {
  const genes = []; let cur = [];
  for (let i = 0; i + 1 < strand.length; i += 2) {
    const d = strand.slice(i, i + 2);
    if (d === 'AA') { if (cur.length) genes.push(cur); cur = []; continue; }
    cur.push(code[d][0]);
  }
  if (cur.length) genes.push(cur);
  return genes;
}

export function fold(enzyme, code = CODE) {
  const kinks = code === CODE ? KINK : code === BOOK_CODE ? BOOK_KINK : kinksOf(code);
  const step = [[1, 0], [0, 1], [-1, 0], [0, -1]]; let dir = 0; const path = [[0, 0]];
  for (let i = 1; i < enzyme.length; i += 1) {
    const [x, y] = path.at(-1); const [dx, dy] = step[((dir % 4) + 4) % 4]; path.push([x + dx, y + dy]);
    if (i < enzyme.length - 1) { const k = kinks[enzyme[i]]; dir += k === 'l' ? 1 : k === 'r' ? -1 : 0; }
  }
  const rel = ((dir % 4) + 4) % 4;
  return { turns: dir, letter: BIND[rel], path };
}

/** Run an enzyme on a strand; returns the strands left when the two parted, and the trace of every step. */
export function run(enzyme, strand, { at = null } = {}) {
  const letter = fold(enzyme).letter; const start = at ?? strand.indexOf(letter);
  if (start < 0) return { bound: false, strands: [strand], trace: [] };
  const R = [[...strand], Array(strand.length).fill(null)]; let r = 0; let p = start; let copy = false; const cuts = new Set(); let done = false;
  const trace = [];
  const snap = (cmd) => trace.push({ cmd, row: r, at: p, copy, rows: [R[0].slice(), R[1].slice()], cuts: [...cuts] });
  const dirR = () => (r === 0 ? 1 : -1);
  const write = () => { if (copy && R[1 - r][p] === null && R[r][p] !== null) R[1 - r][p] = PAIR[R[r][p]]; };
  const move = (d) => { const q = p + d * dirR(); if (q < 0 || q >= R[0].length || R[r][q] === null) { done = true; return false; } p = q; write(); return true; };
  const insert = (b) => {
    const at = dirR() === 1 ? p + 1 : p;
    R[r].splice(at, 0, b); R[1 - r].splice(at, 0, copy ? PAIR[b] : null);
    const shifted = new Set([...cuts].map((c) => (c >= at ? c + 1 : c))); cuts.clear(); for (const c of shifted) cuts.add(c);
    p = at;
  };
  snap('bind');
  for (const cmd of enzyme) {
    if (done) break;
    if (cmd === 'cop') { copy = true; write(); }
    else if (cmd === 'off') copy = false;
    else if (cmd === 'mvr') move(1);
    else if (cmd === 'mvl') move(-1);
    else if (cmd === 'ina' || cmd === 'inc' || cmd === 'ing' || cmd === 'int') insert(cmd[2].toUpperCase());
    else if (cmd === 'del') { R[r][p] = null; move(1); }
    else if (cmd === 'cut') cuts.add(dirR() === 1 ? p + 1 : p);
    else if (cmd === 'swi') { if (R[1 - r][p] !== null) r = 1 - r; else done = true; }
    else { const kind = cmd[2] === 'y' ? PYRIMIDINES : PURINES; const d = cmd[0] === 'r' ? 1 : -1; while (move(d)) if (kind.includes(R[r][p])) break; }
    snap(cmd);
  }
  return { bound: true, strands: part(R, cuts), trace };
}

/** The two strands part: pieces between cuts and gaps; the upper strand is read the other way round. */
function part(R, cuts) {
  const out = []; const n = R[0].length; const bounds = [0, ...[...cuts].filter((c) => c > 0 && c < n).sort((a, b) => a - b), n];
  for (let k = 0; k + 1 < bounds.length; k += 1) {
    const lo = bounds[k]; const hi = bounds[k + 1];
    for (const [row, reverse] of [[R[0], false], [R[1], true]]) {
      let cur = ''; const pieces = [];
      for (let i = lo; i < hi; i += 1) { if (row[i] === null) { if (cur) pieces.push(cur); cur = ''; } else cur += row[i]; }
      if (cur) pieces.push(cur);
      for (const piece of pieces) out.push(reverse ? [...piece].reverse().join('') : piece);
    }
  }
  return out;
}

/** One generation: every enzyme a strand codes for works on its own copy of the strand. */
export function offspring(strand) {
  const genes = translate(strand); const out = [];
  for (const e of genes) { const r = run(e, strand); if (r.bound) out.push(...r.strands); }
  return out.length ? out : [strand];
}
export const copiesIn = (strands, s) => strands.filter((x) => x === s).length;

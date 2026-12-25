/**
 * Paradoxes of self-reference and the cure by levels, computed for the deep dive "Jars that hold their own labels"
 * (js/cinema/episodes/ep16-d3.js; docs/rebuild/geb-study/coverage/s1.json, s1.dv4). Pure.
 *
 *   tables(n) -> every membership table on n jars (table[i][j]: jar i holds jar j's slip)
 *   russellRow(table) -> the row R would need (R holds j exactly when j does not hold itself)
 *   russellFits(table) -> an index i whose row equals R's row, or -1 (always -1: the diagonal argument)
 *   ADJECTIVES · autological(adj) · sortAdjectives() -> { auto: [word], hetero: [word] }
 *   heterologicalHorns() -> the two suppositions about "heterological" and what each forces
 *   chainFits(claims) -> number of consistent truth labellings of a ring of sentences, each calling the next true/false
 *   levelsOf(n, edges) -> a level per node with every edge going strictly down, or null when the graph has a cycle
 *   hasCycle(n, edges)
 */
import { consistent } from './quine.js';
import { ring } from './strange-cinema.js';

export function tables(n) {
  const out = []; const bits = n * n;
  for (let code = 0; code < 2 ** bits; code += 1) out.push(Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => Boolean((code >> (i * n + j)) & 1))));
  return out;
}
export const russellRow = (t) => t.map((row, j) => !t[j][j]);
export function russellFits(t) {
  const r = russellRow(t);
  return t.findIndex((row) => row.every((v, j) => v === r[j]));
}

/** Adjectives whose fit to their own spelling can be computed: syllables are marked with dots. */
const syl = (s) => s.split('·').length;
const plain = (s) => s.replace(/·/g, '');
const letters = (w) => w.replace(/[^a-z]/gi, '').length;
export const ADJECTIVES = Object.freeze([
  ['pen·ta·syl·lab·ic', (s) => syl(s) === 5],
  ['pol·y·syl·lab·ic', (s) => syl(s) >= 3],
  ['un·hy·phen·at·ed', (s) => !plain(s).includes('-')],
  ['low·er·case', (s) => plain(s) === plain(s).toLowerCase()],
  ['fif·teen-let·tered', (s) => letters(plain(s)) === 15],
  ['con·so·nant-in·i·tial', (s) => !/^[aeiou]/i.test(plain(s))],
  ['non·pal·in·drom·ic', (s) => plain(s) !== [...plain(s)].reverse().join('')],
  ['bi·syl·lab·ic', (s) => syl(s) === 2],
  ['tri·syl·lab·ic', (s) => syl(s) === 3],
  ['mon·o·syl·lab·ic', (s) => syl(s) === 1],
  ['hex·a·syl·lab·ic', (s) => syl(s) === 6],
  ['hy·phen·at·ed', (s) => plain(s).includes('-')],
  ['up·per·case', (s) => plain(s) === plain(s).toUpperCase()],
  ['ten-let·tered', (s) => letters(plain(s)) === 10],
  ['vow·el-in·i·tial', (s) => /^[aeiou]/i.test(plain(s))],
  ['pal·in·drom·ic', (s) => plain(s) === [...plain(s)].reverse().join('')],
  ['vow·el·less', (s) => !/[aeiou]/i.test(plain(s))],
  ['sev·en·teen-let·tered', (s) => letters(plain(s)) === 17],
  ['e·lev·en-let·tered', (s) => letters(plain(s)) === 11],
  ['six-let·tered', (s) => letters(plain(s)) === 6],
].map(([spelled, test]) => Object.freeze({ word: plain(spelled), spelled, syllables: syl(spelled), test })));
export const autological = (a) => a.test(a.spelled);
export function sortAdjectives(list = ADJECTIVES) {
  return { auto: list.filter(autological).map((a) => a.word), hetero: list.filter((a) => !autological(a)).map((a) => a.word) };
}
/** "heterological" applies to a word exactly when that word does not apply to itself: both suppositions contradict. */
export function heterologicalHorns() {
  return [true, false].map((supposeHetero) => {
    // heterological describes itself  <=>  heterological is autological  <=>  not heterological
    const describesItself = supposeHetero; const thenHetero = !describesItself;
    return { suppose: supposeHetero ? 'heterological' : 'autological', forces: thenHetero ? 'heterological' : 'autological', contradiction: thenHetero !== supposeHetero };
  });
}

export const chainFits = (claims) => consistent(ring(claims)).length;

export function levelsOf(n, edges) {
  // longest path below each node: an edge a -> b (a speaks of, or holds, b) puts a strictly above b
  const lv = new Array(n).fill(0);
  for (let round = 0; round <= n; round += 1) {
    let changed = false;
    for (const [a, b] of edges) if (lv[a] < lv[b] + 1) { lv[a] = lv[b] + 1; changed = true; }
    if (!changed) return lv;
    if (round === n) return null;
  }
  return null;
}
export function hasCycle(n, edges) {
  const out = Array.from({ length: n }, () => []); for (const [a, b] of edges) out[a].push(b);
  const state = new Array(n).fill(0);
  const visit = (v) => { if (state[v] === 1) return true; if (state[v] === 2) return false; state[v] = 1; for (const w of out[v]) if (visit(w)) return true; state[v] = 2; return false; };
  for (let v = 0; v < n; v += 1) if (visit(v)) return true;
  return false;
}

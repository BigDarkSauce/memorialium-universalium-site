/**
 * Deep dive gf26d2 of the GEB foundations (book gebf), "A game that is a formal system" (plan section 4, gf26 dive 2; coverage/s6.json
 * scene `beads`): typogenetics in our version (our own code table, not the book's): a strand of glass beads read in pairs into a tool;
 * the tool binds, walks, inserts, cuts and deletes, step by step as the run's trace has it; an exhaustive search of every strand of 2
 * to 7 letters for one that copies itself; and a ledger of where "DNA is a program" is exact and where loose, with the mutation counts
 * of the rack and the price of correcting codons. Every bead, command and count is computed (js/core/geb/typogenetics-cinema.js through
 * js/core/gebf/codon.js, ./gf26-values.js).
 */
import { makeDive, indexOf, part } from '../../../dive-kit.js';
import { A as Anchor, G as Group } from '../palettes/kit.js';
import { set, lab, floor, GROUND, tapestry, write, onBoard, range, over, ON, RED, BD, beadU, strandBeads } from './gf26-kit.js';
import { keyed, T6, T5, T4, beats as B, fr, UP, staged } from './gf26-play.js';
import { shotAt } from './gf26-sets.js';
import { turnSets } from './gf17.js';
import * as V from './gf26-values.js';
import * as typo from '../../../../core/geb/typogenetics-cinema.js';
import { PROOFS as ALL } from './gf26-rigor.js';

export const MARK = Object.freeze({ beads: 'tttttt', run: 'tttttt', search: 'tttt', ledger: 'tttttt' });
export const PAT = Object.freeze(Object.fromEntries(Object.entries(MARK).map(([k, m]) => [k, m.replace(/t/g, 'o').replace(/f/g, 'w')])));
export const PH = Object.freeze({ board: fr([-2.45, 0.05, -0.3], 5.0) });
const BOARD = [-2.45, -0.1, -0.4];
const S = (o) => staged(o, MARK[o.id], [BOARD, 8.0, PH.board, UP]);

// ---- values ------------------------------------------------------------------------------------------------------------------------
export const STR = 'TAGATCCAGTCCATCGA';
export const TG = V.C.typogenetics(STR); export const ENZ = Object.freeze(TG.runs[0].enzyme); export const BINDS = TG.runs[0].binds; export const LEFT = Object.freeze(TG.runs[0].strands);
export const RUN = typo.run(ENZ, STR); export const TRACE = Object.freeze(RUN.trace);
export const DUPLETS = Object.freeze(range(Math.floor(STR.length / 2)).map((i) => STR.slice(2 * i, 2 * i + 2)));
export const MAXLEN = 7; export const SEARCH = V.C.selfCopyingStrands(MAXLEN);
export const PER_LEN = Object.freeze(range(MAXLEN - 1).map((i) => 4 ** (i + 2)));
export const SHARES = Object.freeze(['synonymous', 'nonsense', 'missense'].map((k) => V.fmt(V.TALLY[k] / V.TALLY.all, 3)));
/** The largest set of codons that pairwise differ in all three letters (exhaustive search). */
export const CORRECTING = (() => { const cs = V.ORDER; const d = (a, b) => [...a].filter((x, i) => x !== b[i]).length; let best = 0;
  (function grow(pick, from) { best = Math.max(best, pick.length); for (let i = from; i < cs.length; i += 1) if (pick.every((p) => d(p, cs[i]) >= 3) && pick.length + cs.length - i > best) grow([...pick, cs[i]], i + 1); })([], 0); return best; })();
/** The step of the trace shown at each caption of `run` (by command), and the commands that never ran. */
export const STEP_OF = Object.freeze([0, 1, 3, 5, 7, 7]);
export const UNRUN = Object.freeze(ENZ.slice(TRACE.length - 1));

export const PLAY = Object.freeze(keyed({
  id: 'gf26d2',
  title: 'A game that is a formal system',
  scenes: [
    S({
      id: 'beads', dur: 24, title: 'Beads that are also a tool',
      beats: B(T6, [
        'Typogenetics, our version: strands of glass beads lettered A, C, G and T.',
        'Read in pairs, each pair names a command; the pair AA ends a gene.',
        `This strand codes one tool: ${ENZ.join(' ')}.`,
        `The tool folds at kinks its commands set; the fold picks the letter ${BINDS}.`,
        'So one strand is data, acted on, and program, read into a tool.',
        'The table of commands is our own, not the book\'s; our runs are runs.',
      ]),
    }),
    S({
      id: 'run', dur: 24, title: 'The tool at work',
      beats: B(T6, [
        `Bound at the first ${BINDS}, the tool runs its commands one by one.`,
        'rpy: right to the next T or C; ina: insert an A after it.',
        'rpu: right to the next A or G; cut: cut the strand after it.',
        'int inserts a T; del deletes it again, leaving a gap.',
        `mvl steps left into the gap: the tool falls off; ${UNRUN.join(', ')} never runs.`,
        `The pieces part: ${LEFT.join(' and ')}.`,
      ]),
    }),
    S({
      id: 'search', dur: 16, title: 'A strand that copies itself?',
      beats: B(T4, [
        'A self-copying strand: one whose own tools leave two copies of it.',
        `Our search: every strand of 2 to ${MAXLEN} letters, ${SEARCH.searched.toLocaleString('en-US')}; ${SEARCH.found.length ? `${SEARCH.found.length} did` : 'none did'}.`,
        'Strands grow fourfold per letter; longer ones, or tools together, may succeed.',
        `A search tests its bound only: it says nothing past ${MAXLEN} letters.`,
      ]),
      model: 'our version of the game, our own table',
    }),
    S({
      id: 'ledger', dur: 24, title: 'Where "program" fits',
      beats: B(T6, [
        'Exact: DNA is a four-letter string, read by a machine codon by codon.',
        'Loose: no instruction pointer; many genes are read at once.',
        'Loose: which genes are read depends on the cell, its signals, its surroundings.',
        `Single-base changes of sense codons, standard code: ${SHARES[0]} keep, ${SHARES[1]} stop, ${SHARES[2]} change.`,
        'Stated: many polymerases proofread; mismatch repair checks the new strand against the old.',
        `Three-letter codons correcting any one change must differ in every letter: at most ${CORRECTING}.`,
      ]),
    }),
  ],
}));
export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'A formal system in our own words, run as a game, with the biology it is compared with stated from its sources: strands read in pairs into commands, a tool that binds, walks and rewrites, the search for a strand that copies itself, and where "DNA is a program" holds; read before the design: Z. Chaczko, A. Chan and C. Chiu, "File compression using typogenetic computation" (2008, open copy at the University of Technology Sydney: typogenetics, introduced by Hofstadter in 1979, as a formal system with bases A, C, G, T, duplets translated into amino acids, AA as punctuation between enzymes, and a fold that sets where an enzyme binds); Wikipedia, "Formal system" (an alphabet, axioms and rules applied without any meaning) and "Central dogma of molecular biology"; OpenStax, Biology 2e, section 14.6 "DNA Repair" (open textbook: proofreading by the polymerase, mismatch repair against the parental strand, silent, missense and nonsense mutations); on how the thing shown is built: Wikipedia, "Bead" (glass beads pressed in moulds or lampworked one at a time, each with a hole to be strung on thread)',
  href: 'https://openstax.org/books/biology-2e/pages/14-6-dna-repair',
  note: 'No text or figure of Gödel, Escher, Bach is reproduced, and the game\'s own table is not used: the commands, kinks and binding rule are our own. Every strand, command, trace step, search count, mutation share and the largest set of codons differing in every letter are our own computation; proofreading and mismatch repair are stated with their source; exact and loose are our judgement, said on screen.',
});
export const ANCHORS = Group('Workshop', Anchor('ledger', 'a table of where the program picture is exact and where loose'));
export const CAST = Object.freeze([
  part('typogenetics', 'bead', 'glass', 'beads',
    'glass beads lettered A, C, G, T on a thread, read two at a time into the commands of a tool', 'a row of glass beads on a thread across the board, brackets under each pair',
    'gf26d2.beads', 'Real enzymes fold by physics and bind by chemistry; here a kink table and a lookup decide where the tool binds.'),
  part('the tool at work', 'thread', 'thread', 'run',
    'the thread the beads hang on is cut and spliced where the tool stands', 'beads on a thread with a brass ring for the tool and a red gap where the cut fell',
    'gf26d2.beads', 'A thread is cut by a blade; the tool cuts by a command read from the very strand it is cutting.'),
  part('the search', 'necklace', 'glass', 'search',
    'columns of beads for the strands of each length, four times taller at each letter', 'stone bars rising by length with a short necklace of beads beside them',
    'gf26d2.search', 'A necklace shows one strand; the search ran through every one of twenty-one thousand strands, and none is drawn.'),
  part('program, exact and loose', 'ledger', 'stone', 'ledger',
    'a ledger whose rows light where the program picture holds and where it fails', 'a stone ledger board with two columns, exact and loose',
    'gf26d2.ledger', 'A ledger gives each row equal room; the loose rows, regulation and surroundings, are most of what a cell does.'),
]);
export const PROOFS = Object.freeze({ 'gf26d2.beads': ALL['gf26d2.beads'], 'gf26d2.search': ALL['gf26d2.search'], 'gf26d2.ledger': ALL['gf26d2.ledger'] });

// ================================================ beads =======================================================================
export const pairsShownAt = (l) => (shotAt(l) === 1 ? Math.max(1, Math.min(DUPLETS.length, Math.floor((l - 4.8) / 0.35) + 1)) : DUPLETS.length);
const beadsSet = set('bd', (l) => { const k = shotAt(l); const out = [floor('bd-floor'), ...tapestry('bdt'), ...strandBeads('bds', [...STR], 0.55)];
  if (k >= 1) {
    const n = pairsShownAt(l); const z = ON + 0.02; let gi = 0;
    const paths = range(n).map((i) => { const a = onBoard(beadU(STR.length, 2 * i) - 0.09, 0.38); const b = onBoard(beadU(STR.length, 2 * i + 1) + 0.09, 0.38); return [[a[0], a[1] + 0.06, z], [a[0], a[1], z], [b[0], b[1], z], [b[0], b[1] + 0.06, z]]; });
    out.push({ id: 'bdb-br', kind: 'tubes', material: 'brass', channel: 3, straight: true, paths, thick: 0.014, g: 20 * n, float: 'brackets drawn on the board' });
    DUPLETS.slice(0, n).forEach((d, i) => { const c = d === 'AA' ? '|' : typo.CODE[d][0]; if (d !== 'AA') gi += 1; out.push(write(`bdc${i}`, c, (beadU(STR.length, 2 * i) + beadU(STR.length, 2 * i + 1)) / 2, i % 2 ? -0.02 : 0.18, { h: 0.17, ink: 'chalk' })); });
  }
  if (k >= 2) out.push(write('bde', `tool: ${ENZ.join(' ')}`, 0, -0.45, { h: 0.17, ink: 'gold' }));
  if (k === 3 || k === 4) out.push(write('bdf', `fold: ${typo.fold(ENZ).turns} quarter turns, binds ${BINDS}`, 0, -0.85, { h: 0.18, ink: 'gold' }));
  if (k === 5) out.push(write('bdo', 'commands, kinks, binding: our table', 0, -0.85, { h: 0.18, ink: 'chalk' }));
  return out;
}, (l) => { const k = shotAt(l); return [
  lab('bdd', 'data: the beads; program: the tool they code', onBoard(0, 1.0), { tone: 'gold', size: 'xs', alpha: k === 4 ? 1 : 0 }),
]; });

// ================================================ run =========================================================================
/** The trace step on the board at local time l: caption k shows steps STEP_OF[k] .. STEP_OF[k + 1], one every 1.6 s. */
export function stepAt(l) { const k = shotAt(l); if (k === 0) return 0; if (k >= 4) return TRACE.length - 1; return 2 * k - 1 + (l - T6[k] >= 2.0 ? 1 : 0); }
const runSet = set('rn', (l) => { const k = shotAt(l); const st = TRACE[Math.min(TRACE.length - 1, stepAt(l))]; const out = [floor('rn-floor'), ...tapestry('rnt')];
  if (k < 5) {
    const row = st.rows[0]; const n = row.length; const cuts = st.cuts;
    out.push(...strandBeads('rns', row, 0.4, { cuts }));
    out.push({ id: 'rnt-tool', kind: 'ring', material: 'brass', channel: 3, pos: onBoard(beadU(n, st.at), 0.4, 0.12), radius: 0.13, thick: 0.022, g: 30, float: 'the tool riding on the strand' });
    if (st.cuts.length) out.push({ id: 'rnc-cut', kind: 'tubes', material: 'iron', channel: 3, tint: RED, straight: true, paths: st.cuts.map((c) => [onBoard((beadU(n, c - 1) + beadU(n, c)) / 2, 0.2, 0.12), onBoard((beadU(n, c - 1) + beadU(n, c)) / 2, 0.62, 0.12)]), thick: 0.02, g: 30, float: 'a cut marked on the board' });
    out.push(write('rnx', st.cmd === 'bind' ? `bound at ${BINDS}` : `command: ${st.cmd}`, 0, -0.2, { h: 0.22, ink: 'gold' }), write('rnq', `tool: ${ENZ.join(' ')}`, 0, -0.6, { h: 0.17, ink: 'chalk' }));
  } else {
    LEFT.forEach((s, i) => out.push(...strandBeads(`rnp${i}`, [...s], 0.55 - 0.75 * i)));
  }
  return out;
}, () => []);

// ================================================ search ======================================================================
const searchSet = set('sr', (l) => { const k = shotAt(l, T4); const out = [floor('sr-floor'), ...tapestry('srt')];
  const x = (i) => -1.9 + i * 0.56; const z = ON + 0.03;
  PER_LEN.forEach((n, i) => { const h = 0.11 * (i + 1); out.push({ id: `srb${i}`, kind: 'slab', material: 'stone', channel: 2, tint: '#cfc6b8', pos: [-2.45 + x(i), -0.35 - 0.6 + h / 2, z], size: [0.3, h, 0.02], g: 14, float: 'a bar set in the board' }, write(`srn${i}`, String(n), x(i), -0.6 + h + 0.13, { h: 0.17, ink: 'gold' }), write(`srl${i}`, `${i + 2}`, x(i), -0.82, { h: 0.17, ink: 'chalk' })); });
  out.push(...strandBeads('srk', [...'GATTACA'], 0.5), write('sra', 'letters', 1.65, -0.82, { h: 0.17, ink: 'chalk' }), write('srg', 'log scale', 1.6, 0.55, { h: 0.17, ink: 'chalk' }));
  if (k >= 1) out.push(write('srs', `searched ${SEARCH.searched.toLocaleString('en-US')}: ${SEARCH.found.length ? `${SEARCH.found.length} copy themselves` : 'none copies itself'}`, 0, 0.98, { h: 0.17, ink: 'gold' }));
  return out;
}, (l) => { const k = shotAt(l, T4); return [
  lab('brk', 'a bounded search tests its bound only', onBoard(0, -1.05), { tone: 'ember', size: 'xs', alpha: k === 3 ? 1 : 0 }),
]; });

// ================================================ ledger ======================================================================
export const LEDGER = Object.freeze([['exact', 'a string over four letters'], ['exact', 'read codon by codon'], ['loose', 'no instruction pointer'], ['loose', 'many genes read at once'], ['loose', 'reading depends on the cell']]);
const litOf = (k) => (k === 0 ? [0, 1] : k === 1 ? [2, 3] : k === 2 ? [4] : []);
const ledgerSet = set('lg', (l) => { const k = shotAt(l); const out = [floor('lg-floor'), ...tapestry('lgt')];
  if (k <= 2) LEDGER.forEach(([m, s], i) => out.push(write(`lgr${i}`, `${m.padEnd(6)} ${s}`, 0, 0.8 - i * 0.36, { h: 0.18, ink: litOf(k).includes(i) ? (m === 'exact' ? 'gold' : 'rust') : 'chalk' })));
  if (k === 3) out.push(write('lgm0', `keep ${V.TALLY.synonymous} of ${V.TALLY.all}: ${SHARES[0]}`, 0, 0.5, { h: 0.22, ink: 'gold' }), write('lgm1', `stop ${V.TALLY.nonsense} of ${V.TALLY.all}: ${SHARES[1]}`, 0, 0.05, { h: 0.22, ink: 'rust' }), write('lgm2', `change ${V.TALLY.missense} of ${V.TALLY.all}: ${SHARES[2]}`, 0, -0.4, { h: 0.22, ink: 'gold' }));
  if (k === 4) out.push(...over('lgp4', ['Stated: many polymerases proofread;', 'mismatch repair checks the', 'new strand against the old'], ['gold', 'chalk', 'chalk']), write('lgq', 'detect, then correct: as in codes', 0, 0.2, { h: 0.2, ink: 'gold' }));
  if (k === 5) out.push(write('lgs0', 'codons differing in all 3 letters:', 0, 0.5, { h: 0.18, ink: 'chalk' }), write('lgs1', `at most ${CORRECTING}, far fewer than 21`, 0, 0.1, { h: 0.22, ink: 'gold' }), write('lgs2', '(our exhaustive search of 64 codons)', 0, -0.3, { h: 0.16, ink: 'chalk' }));
  return out;
}, (l) => { const k = shotAt(l); return [
  lab('brk', 'a game that is a formal system, not a cell', onBoard(0, -1.05), { tone: 'ember', size: 'xs', alpha: k === 2 ? 1 : 0 }),
]; });

const SETS1 = { beads: beadsSet, run: runSet, search: searchSet, ledger: ledgerSet };
export const SETS = turnSets(PLAY, SETS1, PAT);
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
export { GROUND, T5, BD, beadU, strandBeads };

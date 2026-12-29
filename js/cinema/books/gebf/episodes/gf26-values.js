/**
 * Station gf26 (book gebf): every value its films show, computed once from js/core/geb/genetic.js, js/core/gebf/codon.js and
 * js/core/gebf/gf26-cinema.js. Only inputs are typed here (which strands, which message, which jar, which seed); each shown value is
 * computed from the object its scene draws. Shown decimals round half up (js/core/cmrb/round.js).
 */
import * as G from '../../../../core/geb/genetic.js';
import * as C from '../../../../core/gebf/codon.js';
import * as K from '../../../../core/gebf/gf26-cinema.js';
import { fmt } from '../../../../core/cmrb/round.js';

export { G, C, K, fmt };

// ---- the zipper --------------------------------------------------------------------------------------------------------------------
/** A strand whose reverse complement differs from its complement, so the reversal is seen; it starts with ATG for the loom. */
export const STRAND = 'ATGCAACG';
export const COMP = G.complement(STRAND); export const RC = G.reverseComplement(STRAND); export const RC2 = G.reverseComplement(RC);
export const SPLIT = 'AACG'; export const SPLIT_C = G.complement(SPLIT); export const SPLIT_RC = G.reverseComplement(SPLIT);
export const BITS = C.codeLength().bitsPerBase;
export const PURINES = 'AG';
// ---- copying -----------------------------------------------------------------------------------------------------------------------
export const COPIES = Object.freeze(K.unzip(STRAND));
export const MS1 = C.meselsonStahl(1); export const MS2 = C.meselsonStahl(2);
const frac = (x) => ({ 0: '0', 0.25: '¼', 0.5: '½', 0.75: '¾', 1: 'all' })[x];
export { frac };
// ---- the loom ----------------------------------------------------------------------------------------------------------------------
/** The template strand written 3′ to 5′ under the coding strand: base by base, its complement. */
export const TEMPLATE = COMP; export const MRNA = G.transcribe(TEMPLATE); export const CODING_RNA = G.mrnaOf(STRAND);
export const MESSAGE = 'GGAUGUUUGGCUAAUC'; export const READ = G.translate(MESSAGE);
export const SYNONYMS = Object.freeze(K.codingMessages(READ.aminos));
export const COUNTS_OF = Object.freeze(READ.aminos.map((a) => C.degeneracy().counts[a]));
// ---- frames ------------------------------------------------------------------------------------------------------------------------
export const FRAME_MSG = 'AUGGCCAUUGUAAUGGGCCGCUGA';
export const FRAMES = Object.freeze(C.frames(FRAME_MSG));
export const STOP1 = FRAMES[1].findIndex((x) => x.amino === 'Stop') + 1;
export const SIX = C.sixFrames(G.reverseComplement(FRAME_MSG.replace(/U/g, 'T'))).length;
export const INS_AT = 4; export const INS = 'C';
export const SHIFT = K.shift(FRAME_MSG, INS_AT, INS);
// ---- the rack ----------------------------------------------------------------------------------------------------------------------
export const LEN = C.codeLength();
export const DEG = C.degeneracy();
export const BY = DEG.byCount; export const SENSE = DEG.sense; export const STOPS = DEG.stops;
export const SUM_TEXT = `3·6 + 5·4 + 1·3 + 9·2 + 2·1 = ${3 * 6 + 5 * 4 + 3 + 9 * 2 + 2 * 1}`;
export const FAMILIES = K.blockFamilies();
export const ORDER = Object.freeze(K.rackOrder());
// ---- knocks ------------------------------------------------------------------------------------------------------------------------
export const TALLY = C.tally(); export const SHARE = fmt(TALLY.synonymous / TALLY.all, 4);
export const POS = Object.freeze(C.byPosition());
export const JAR = 'CUA'; export const KNOCK = K.knock(JAR);
export const QUIET = Object.freeze(C.quietCodons());
// ---- the seeded comparison (our model) ------------------------------------------------------------------------------------------------
export const SEED = 2026; export const TABLES = 1000;
export const CMP = C.compare(SEED, TABLES); export const MEAN = fmt(CMP.meanSynonymous, 4);
export const RCOUNTS = K.synonymousCounts(SEED, TABLES); export const RMAX = Math.max(...RCOUNTS);
export const BIN = 5; export const HIST = Object.freeze(K.histogram(RCOUNTS, BIN));
export const SAMPLE = C.randomTable(SEED); export const SAMPLE_SYN = C.tally(SAMPLE).synonymous;
// ---- typogenetics, for the last scene's strand and tool (the second dive's run) -------------------------------------------------------
export const TYPO_STR = 'TAGATCCAGTCCATCGA'; export const TYPO = C.typogenetics(TYPO_STR);

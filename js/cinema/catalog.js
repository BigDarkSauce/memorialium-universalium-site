/**
 * The memory palace's catalog (pure data): two boards in the book's two-part shape, eight stations on each, every
 * station tied to the current lesson of the same subject, and the concept index of the whole course.
 * Every station has its episode (all sixteen are made); each carries its metaphor palette (js/cinema/palettes.js).
 *
 *   BOARDS · STATIONS · stationById(id) · conceptIndex() -> [{ concept, station, board, t? }] alphabetical
 */
import { INDEX as EP01 } from './episodes/ep01-play.js';
import { INDEX as EP02 } from './episodes/ep02-play.js';
import { INDEX as EP03 } from './episodes/ep03-play.js';
import { INDEX as EP04 } from './episodes/ep04-play.js';
import { INDEX as EP05 } from './episodes/ep05-play.js';
import { INDEX as EP06 } from './episodes/ep06-play.js';
import { INDEX as EP07 } from './episodes/ep07-play.js';
import { INDEX as EP08 } from './episodes/ep08-play.js';
import { INDEX as EP09 } from './episodes/ep09-play.js';
import { INDEX as EP10 } from './episodes/ep10-play.js';
import { INDEX as EP11 } from './episodes/ep11-play.js';
import { INDEX as EP12 } from './episodes/ep12-play.js';
import { INDEX as EP13 } from './episodes/ep13-play.js';
import { INDEX as EP14 } from './episodes/ep14-play.js';
import { INDEX as EP15 } from './episodes/ep15-play.js';
import { INDEX as EP16 } from './episodes/ep16-play.js';

/** Where each episode tells its concepts (station id -> [{ concept, t }]). */
const TOLD = Object.freeze({ miu: EP01, meaning: EP02, figure: EP03, geometry: EP04, recursion: EP05, canons: EP06, propcalc: EP07, tnt: EP08, levels: EP09, minds: EP10, bloop: EP11, godelnum: EP12, incompleteness: EP13, replication: EP14, halting: EP15, loops: EP16 });
/** Every station has its film: the episode id in the book's order (js/cinema/episodes/index.js). */
const EPISODE_OF = Object.freeze(Object.fromEntries(["miu","meaning","figure","geometry","recursion","canons","propcalc","tnt","levels","minds","bloop","godelnum","incompleteness","replication","halting","loops"].map((s, i) => [s, `ep${String(i + 1).padStart(2, '0')}`])));

export const BOARDS = Object.freeze([
  Object.freeze({ id: 'part1', title: 'Part I · The golden braid', short: 'Part I', tone: 'gold' }),
  Object.freeze({ id: 'part2', title: 'Part II · The eternal braid', short: 'Part II', tone: 'light' }),
]);

const lesson = (u, title) => Object.freeze({ href: `./course-lesson.html?course=geb&unit=${u}`, title });
const S = (id, board, title, blurb, u, lessonTitle, concepts) => Object.freeze({ id, board, title, blurb, lesson: lesson(u, lessonTitle), concepts: Object.freeze(concepts), episode: EPISODE_OF[id] });

export const STATIONS = Object.freeze([
  S('miu', 'part1', 'The MIU game', 'Sand becomes letters, letters obey four rules, and a puzzle is solved by stepping outside the game.', 'u1', 'The MIU game',
    EP01.map((e) => e.concept), 'ep01'),
  S('meaning', 'part1', 'Meaning and isomorphism', 'Two systems mirror each other, and the mirroring is where meaning comes from.', 'u2', 'Meaning by isomorphism',
    ['isomorphism', 'interpretation', 'the pq-system', 'active and passive meaning'], 'ep02'),
  S('figure', 'part1', 'Figure and ground', 'A shape and the space around it trade places, and some sets show only one side.', 'u3', 'Figure and ground',
    ['figure and ground', 'recursively enumerable set', 'recursive set', 'cursive and recursive figures']),
  S('geometry', 'part1', 'Consistency and geometry', 'Euclid\'s fifth postulate is dropped, and new geometries stand without contradiction.', 'u11', 'Consistency, completeness and geometry',
    ['consistency', 'completeness', 'the parallel postulate', 'non-Euclidean geometry', 'undefined terms']),
  S('recursion', 'part1', 'Recursion', 'Stories inside stories push and pop, and a definition safely calls itself.', 'u4', 'Recursion and nested networks',
    ['recursion', 'push and pop', 'stack', 'recursive transition network', 'bottoming out']),
  S('canons', 'part1', 'Canons and fugues', 'A melody is copied, delayed, turned upside down and played against itself.', 'u5', 'Canons and fugues',
    ['canon', 'fugue', 'inversion', 'augmentation', 'copy with a twist']),
  S('propcalc', 'part1', 'The propositional calculus', 'Symbols for and, or and not are given rules, and every theorem turns out to be a tautology.', 'u12', 'The propositional calculus',
    ['propositional calculus', 'fantasy rule', 'detachment', 'tautology', 'contrapositive']),
  S('tnt', 'part1', 'Typographical number theory', 'Arithmetic is written as strings, and proofs become moves on those strings.', 'u13', 'Typographical number theory',
    ['typographical number theory', 'numeral', 'quantifier', 'induction', 'omega-incompleteness']),
  S('levels', 'part2', 'Levels of description', 'The same system is told at many levels, from atoms to meanings.', 'u10', 'Levels, minds and symbols',
    ['levels of description', 'chunking', 'epiphenomenon', 'emergence']),
  S('minds', 'part2', 'Minds and symbols', 'Active symbols in a brain trigger one another the way ants make a colony.', 'u10', 'Levels, minds and symbols',
    ['active symbol', 'the ant colony', 'signal and symbol', 'holism and reductionism']),
  S('bloop', 'part2', 'BlooP and FlooP', 'Loops with a bound always halt; loops without one may run forever.', 'u14', 'BlooP and FlooP: bounded and unbounded loops',
    ['bounded loop', 'unbounded loop', 'primitive recursive function', 'the Ackermann function', 'diagonal argument']),
  S('godelnum', 'part2', 'Numbers that name sentences', 'Every string gets a number, and rules on strings become arithmetic.', 'u6', 'Numbers that name sentences',
    ['Gödel numbering', 'arithmetization', 'proof-pair', 'meta-mathematics']),
  S('incompleteness', 'part2', 'The incompleteness theorem', 'A sentence says of itself that it has no proof, and it is right.', 'u8', 'The incompleteness theorem',
    ['incompleteness', 'the Gödel sentence', 'quining', 'undecidable sentence', 'essential incompleteness']),
  S('replication', 'part2', 'Self-reference and self-replication', 'A program prints itself, and a cell copies itself, by the same trick.', 'u15', 'Self-reference and self-replication',
    ['self-replication', 'quine', 'the genetic code', 'typogenetics', 'self-reference']),
  S('halting', 'part2', 'Church, Turing and halting', 'No program can tell, for every program, whether it will ever stop.', 'u9', 'Church, Turing and halting',
    ['Church–Turing thesis', 'Turing machine', 'the halting problem', 'computability']),
  S('loops', 'part2', 'Strange loops', 'Climbing a hierarchy brings you back where you began.', 'u7', 'Self-reference and strange loops',
    ['strange loop', 'tangled hierarchy', 'the self', 'level-crossing']),
]);

const BY_ID = new Map(STATIONS.map((s) => [s.id, s]));
export const stationById = (id) => BY_ID.get(id) ?? null;

export function conceptIndex() {
  const out = [];
  for (const s of STATIONS) {
    for (const concept of s.concepts) {
      const at = TOLD[s.id]?.find((e) => e.concept === concept) ?? null;
      out.push(Object.freeze({ concept, station: s.id, board: s.board, ...(at ? { t: at.t } : {}) }));
    }
  }
  return out.sort((a, b) => a.concept.localeCompare(b.concept));
}

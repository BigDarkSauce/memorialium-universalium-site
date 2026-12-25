// Text work for the deterministic draft: sentences that are exact substrings of their block,
// definitions and comparisons found by pattern, the term a cloze question leaves out.
// English and Russian patterns; Greek, Chinese and Japanese are split into sentences and given
// gap terms by script (see ideographTerms and functionShaped). No model, no dictionary, no
// randomness beyond a seeded stream.

import { fold } from '../ir/anchor.js';
import { LIMITS } from '../ir/schema.js';
import { numberOf } from '../ir/numbers.js';
import { tokenize, isContent, isStop, keyTerms, ideographSentences, isIdeograph, readingWords, scriptOf, IDEOGRAPH_WORDS, UNMAPPED } from '../util/text.js';
import { MORE_STRINGS } from './draft-strings.js';

/** Anything link-like disqualifies a sentence: lesson text may not carry URLs or DOIs. */
const URLISH = /https?:\/\/|www\.[a-z0-9-]+\.|doi:|\b10\.\d{4,9}\//i;
const ABBREVIATION = /(?:^|[\s(])(?:e\.g|i\.e|etc|vs|cf|fig|figs|eq|no|dr|mr|mrs|ms|prof|st|approx|т\.\s?е|т\.\s?д|т\.\s?п|рис|см|им|гг?|вв?|стр|др|проф|ок)\.$|(?:^|[\s(])\p{L}\.$/iu;
const BOUNDARY = /(?<=[.!?…]["»”’)]?)\s+(?=["«“(]?[\p{Lu}\d])/u;
const MIN_WORDS = 3;

const words = (text) => text.trim().split(/\s+/).filter(Boolean);
const hasIdeograph = (text) => [...text].some((ch) => isIdeograph(ch));

/**
 * Split a block into sentences. Every sentence is a contiguous piece of the whitespace-folded
 * block text, so it can be quoted as an anchor without change. Text written without spaces
 * (Chinese, Japanese) is also split after 。！？: there no white space follows a full stop.
 * @param {string} blockText
 * @returns {string[]}
 */
export function sentences(blockText) {
  const pieces = fold(blockText).split(BOUNDARY);
  const out = [];
  for (const piece of pieces) {
    if (out.length > 0 && ABBREVIATION.test(out[out.length - 1])) out[out.length - 1] += ` ${piece}`;
    else out.push(piece);
  }
  return out.flatMap((s) => ideographSentences(s).map((p) => p.trim())).filter((s) => s !== '');
}

const STRONG_BREAK = /[;:]$|^[—–]$/u;
/** A comma is a clause break only before a word that opens a clause; in "S, G2, or M" it is not. */
const CLAUSE_WORD = /^(?:while|whereas|but|which|that|because|so|although|though|when|where|if|since|unless|тогда|а|но|что|который|которая|которое|которые|когда|где|если|потому|поскольку|хотя)$/iu;
const MIN_CLIP_SHARE = 0.5;

/**
 * Keep at most the first `LIMITS.quoteWords` words: still a contiguous piece of the block. The cut
 * falls at the last clause break in the second half when there is one, so the excerpt does not
 * stop in the middle of a phrase.
 * @returns {{ text: string, clipped: boolean }}
 */
function clip(sentence) {
  if (hasIdeograph(sentence)) return clipIdeographs(sentence);
  const w = words(sentence);
  if (w.length <= LIMITS.quoteWords) return { text: sentence, clipped: false };
  let end = LIMITS.quoteWords;
  for (let i = LIMITS.quoteWords; i > LIMITS.quoteWords * MIN_CLIP_SHARE; i -= 1) {
    if (STRONG_BREAK.test(w[i - 1]) || (w[i - 1].endsWith(',') && CLAUSE_WORD.test(w[i] ?? ''))) { end = i; break; }
  }
  return { text: w.slice(0, end).join(' ').replace(/[\s,;:—–]+$/u, ''), clipped: true };
}

const IDEOGRAPH_CLAUSE = /[,,、;;::]/u;

/**
 * The same for a sentence written without spaces: its length is counted in characters (see
 * readingWords), and the cut falls after the last comma in the second half of what may be kept,
 * else before the character that would exceed it. A run of Latin letters or digits is never cut.
 * @returns {{ text: string, clipped: boolean }}
 */
function clipIdeographs(sentence) {
  if (readingWords(sentence) <= LIMITS.quoteWords) return { text: sentence, clipped: false };
  const chars = [...sentence];
  let end = Math.min(chars.length, Math.floor(LIMITS.quoteWords / IDEOGRAPH_WORDS));
  while (end > 1 && readingWords(chars.slice(0, end).join('')) > LIMITS.quoteWords) end -= 1;
  let cut = end;
  for (let i = end; i > end * MIN_CLIP_SHARE; i -= 1) if (IDEOGRAPH_CLAUSE.test(chars[i - 1])) { cut = i; break; }
  const spaced = (ch) => ch !== undefined && /[\p{L}\p{N}]/u.test(ch) && !isIdeograph(ch);
  while (cut > 1 && spaced(chars[cut - 1]) && spaced(chars[cut])) cut -= 1;
  return { text: chars.slice(0, cut).join('').replace(/[\s,,、;;::—–]+$/u, ''), clipped: true };
}

/** Bylines, addresses and rights notices are in the document but are not what it teaches. */
const FURNITURE = /@|©|[∗†‡§¶]|(?<![\p{L}])(?:copyright|all rights reserved|hereby grants?|permission to (?:reproduce|copy|use)|revision history|creative commons|licen[cs]ed under|(?:image|photo|figure|picture)s? (?:by [^.]{1,40} )?(?:is|are) (?:licen[cs]ed|cc0|in the public domain)|(?:slides?|materials?) freely available|все права защищены|from wikipedia,? the free encyclopedia|материал из википедии|jump to:? ?(?:navigation|search)|перейти к (?:навигации|поиску))(?![\p{L}])|[维維]基百科[,,]\s*自由的百科全[书書]/iu;
/** "Fig. 2", "Рис. 3", "图 1": the lettering of a picture, whatever kind its block was given. */
const CAPTION_LEAD = /^(?:fig(?:ure)?\.?|рис(?:унок)?\.?|εικ(?:όνα)?\.?|[图圖])\s*\d/iu;
const ENDS_SENTENCE = /[.!?…。！？]["»”’)」』）]?$/u;
/** A sentence opens with a capital, a digit, a quotation mark or (in a script without case) any character of its script; anything else is the tail of one. */
const OPENS_SENTENCE = /^["«“„(「『（]?[\p{Lu}\d\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/u;
/** "See Chapter 6.", "More in Section 2.": a pointer elsewhere, not a statement. */
const POINTER = /^(?:see|see also|more in|more on|cf\.?|as in|refer to|continued|см\.?|подробнее)\s/iu;
const MAX_POINTER_WORDS = 7;

/** Marks of a bibliography entry: identifiers, volume and page numbers, publisher places, author lists. */
const CITATION_MARKS = [
  /(?<![\p{L}])(?:isbn|issn|pmid|pmc\d|arxiv|bibcode|s2cid|oclc)(?![\p{L}])/iu,
  /(?<![\p{L}])(?:pp?\.|vol\.|no\.|eds?\.|et al\.|т\.|вып\.|изд\.|с\.)\s?\d/iu,
  /\(\s?(?:1[5-9]|20)\d{2}[a-z]?\s?\)\s?[.:,]/u, // "(2019)."
  /(?:^|\s)\d{1,4}\s?\(\d{1,3}\)\s?[:,]\s?\d/u, // "12(3): 45"
  /\d{1,5}\s?[–-]\s?\d{1,5}\s?[.,;]?\s*$/u, // a page range at the end
  /[—–-]\s?(?:М|СПб|Л|M|N\.\s?Y|London|Cambridge|Oxford|New York)\.?\s?[,:]/u,
  /(?:\p{Lu}[\p{L}'’-]+,?\s(?:\p{Lu}\.?\s?){1,3},\s){2}/u, // "Alberts B, Hopkin K, " or "Smith, J. A., Jones, B., "
  /(?:^|\s)\p{Lu}[\p{L}'’-]+\s\p{Lu}\.\s?\p{Lu}\.\s/u, // "Николаев Л. А. "
  /^\s*(?:\[\d{1,3}\]|\d{1,3}\.)\s+\p{Lu}[\p{L}'’-]+,?\s(?:\p{Lu}\.?\s?){1,3}[,.(]/u, // "[12] Vaswani A," / "8. Николаев Л."
  /(?<![\p{L}])(?:retrieved|accessed|archived from|дата обращения|архивировано)(?![\p{L}])/iu,
];

/**
 * Does this text read as an entry of a reference list rather than a statement? Two different
 * marks are needed, so a sentence that merely mentions a year or a page is not caught.
 * @param {string} text
 * @returns {boolean}
 */
export function isCitation(text) {
  let marks = 0;
  for (const re of CITATION_MARKS) if (re.test(text)) { marks += 1; if (marks >= 2) return true; }
  return false;
}

/**
 * @typedef {{ block: number, loc: unknown, kind: string, text: string, order: number, strong: boolean, clipped: boolean }} Statement
 *   text: a quotable sentence of block `block` (at most 40 words, at least 12 characters);
 *   strong: reads as a full statement (a finished sentence of six words or more, or a bullet of
 *   four or more), as against a caption or a fragment;
 *   clipped: the sentence was longer than a quote may be, and `text` is only its beginning
 */

/**
 * Every quotable statement of some blocks, in reading order. Headings, titles, tables, notes and
 * captions are not statements: a caption says what a picture shows, and the picture is not in
 * the lesson.
 * @param {object[]} blocks
 * @returns {Statement[]}
 */
export function statements(blocks) {
  const out = [];
  for (const b of blocks) {
    if (!['para', 'list'].includes(b.kind) || CAPTION_LEAD.test(b.text.trim())) continue;
    if (isCitation(fold(b.text))) continue; // an entry of a reference list, whichever way its full stops split it
    const parts = b.kind === 'list' ? [fold(b.text)] : sentences(b.text);
    for (const part of parts) {
      // the whole sentence is judged, so a notice or a reference is not let in by its first words
      if (URLISH.test(part) || FURNITURE.test(part) || isCitation(part)) continue;
      // a glyph the file gives no character for: the sentence is not the document's exact words
      if (part.includes(UNMAPPED)) continue;
      const { text, clipped } = clip(part);
      const n = readingWords(text);
      if (text.length < LIMITS.quoteMinChars || n < MIN_WORDS) continue;
      if (!/\p{L}{3}/u.test(text)) continue;
      if (n <= MAX_POINTER_WORDS && POINTER.test(text)) continue;
      const whole = OPENS_SENTENCE.test(text);
      const strong = b.kind === 'list' ? n >= 4 : b.kind === 'para' && n >= 6 && whole && (clipped || ENDS_SENTENCE.test(text));
      out.push({ block: b.i, loc: b.loc, kind: b.kind, text, order: out.length, strong, clipped });
    }
  }
  return out;
}

const RIGHTS = /©|(?<![\p{L}])(?:copyright|all rights reserved|creative commons|licen[cs]ed under|(?:slides?|materials?) freely available|все права защищены)(?![\p{L}])/iu;
const LISTING_WORD ='agenda|outline|contents|overview|roadmap|plan|topics|objectives|содержание|план|оглавление|темы';
const RECAP_WORD = 'summary|recap|review|what we (?:have )?covered|итоги|выводы|заключение';
const titled = (word) => new RegExp(String.raw`^(?:${word})(?![\p{L}\p{N}])|[:–—-]\s*(?:${word})\s*$`, 'iu');
const LISTING_TITLE = titled(LISTING_WORD);
const RECAP_TITLE = titled(RECAP_WORD);
const LISTING_CUE = new RegExp(String.raw`^(?:${LISTING_WORD})(?:\s*\/\s*\p{L}+)?\s*:?\s*$`, 'iu');
const TOPIC_WORDS = 4;            // a bullet of at most this many words names a topic; it states nothing
const MIN_KEPT = 3;               // statements that must remain for a listing slide to be left out

/**
 * The blocks of a deck's unit without its slides of listings: an agenda, outline or roadmap slide
 * (by its title, or by a line such as "Overview/roadmap:" above its bullets), a summary slide
 * whose bullets only name the topics covered, and the deck's title slide when it carries a notice. Their bullets are in the document, but a lesson
 * that quotes "more depth, detail, and fun to follow!" as a statement teaches nothing. A summary
 * written in sentences is kept, and so is everything when too little else is left to quote.
 * @param {object[]} blocks the unit's blocks, in order
 * @returns {object[]}
 */
export function withoutListings(blocks) {
  const slides = new Map();
  for (const b of blocks) { if (!slides.has(b.loc)) slides.set(b.loc, []); slides.get(b.loc).push(b); }
  const median = (ns) => [...ns].sort((a, b) => a - b)[Math.floor((ns.length - 1) / 2)] ?? 0;
  const listing = (slide) => {
    const title = fold(slide.find((b) => b.kind === 'title')?.text ?? '');
    const bullets = slide.filter((b) => b.kind === 'list');
    if (bullets.length < 2) return false;
    if (LISTING_TITLE.test(title) || slide.some((b) => b.kind === 'para' && LISTING_CUE.test(fold(b.text)))) return true;
    return RECAP_TITLE.test(title) && median(bullets.map((b) => readingWords(b.text))) <= TOPIC_WORDS;
  };
  // the deck's first slide, when it carries the notice of rights or availability, is a title slide and nothing on it is taught
  const noticed = (slide) => slide[0].loc === 1 && slide.some((b) => b.kind !== 'title' && RIGHTS.test(fold(b.text)));
  const kept = [...slides.values()].filter((slide) => !listing(slide) && !noticed(slide)).flat();
  return kept.length < blocks.length && statements(kept).length >= MIN_KEPT ? kept : blocks;
}

/**
 * How much of some blocks is reference list: the share of their sentences that read as citations
 * or carry links. A unit that is mostly this is apparatus, whatever its title says.
 * @param {object[]} blocks
 * @returns {{ total: number, cited: number }}
 */
export function citationShare(blocks) {
  let total = 0;
  let cited = 0;
  for (const b of blocks) {
    if (!['para', 'list'].includes(b.kind)) continue;
    const entry = isCitation(fold(b.text)); // judged whole: the full stops inside a citation are not sentence ends
    for (const part of b.kind === 'list' || entry ? [fold(b.text)] : sentences(b.text)) {
      if (words(part).length < MIN_WORDS) continue;
      total += 1;
      if (entry || isCitation(part) || URLISH.test(part)) cited += 1;
    }
  }
  return { total, cited };
}

// A sentence marks a place in a sequence only by how it opens ("First, ...", "Then ...", "In the
// second stage ..."). The same words inside a sentence ("if A then B", "a second method", "obey
// next the instruction") mark nothing, and reading them as steps turned unrelated sentences
// into chains.
const OPENER = String.raw`^["«“(]?(?:(?:and|but|и|а|но)\s+)?`;
const ORDINAL_EN = 'first|second|third|fourth|fifth|next|final|last';
const STEP_EN = 'step|stage|phase';
const SEQUENCE = new RegExp([
  String.raw`${OPENER}(?:first|second|third|fourth|next)(?:ly)?(?:,|\s+(?:the|we|you|it|a|an|one|each|they)\s)`,
  String.raw`${OPENER}(?:then|finally|lastly|afterwards?|after (?:that|this)|thereafter|subsequently)(?:,|\s)`,
  String.raw`${OPENER}(?:${STEP_EN})\s+(?:\d+|one|two|three|four|five)(?![\p{L}\p{N}])`,
  String.raw`${OPENER}(?:in|at|during)\s+the\s+(?:${ORDINAL_EN})\s+(?:${STEP_EN})(?![\p{L}])`,
  String.raw`${OPENER}the\s+(?:${ORDINAL_EN})\s+(?:${STEP_EN})(?![\p{L}])`,
  String.raw`${OPENER}(?:сначала|вначале|во-первых|во-вторых|в-третьих|затем|потом|далее|наконец|после этого)(?![\p{L}])`,
  String.raw`${OPENER}на\s+(?:перв|втор|трет|следующ|последн)\p{L}+\s+(?:этапе|шаге|стадии)(?![\p{L}])`,
  String.raw`${OPENER}(?:перв|втор|трет|следующ|последн)\p{L}+\s+(?:этап|шаг|стадия)(?![\p{L}])`,
].join('|'), 'iu');
const CYCLE = /(?<![\p{L}])(?:cycle|цикл\p{L}*|круговорот\p{L}*)(?![\p{L}])/iu;
const RETURNS = /(?<![\p{L}])(?:again|back to|returns?|regenerate\p{L}*|снова|вновь|возвраща\p{L}+)(?![\p{L}])/iu;

/** Does the sentence itself mark a place in a sequence? */
export const marksSequence = (text) => SEQUENCE.test(text);

const FIRST = new RegExp(String.raw`${OPENER}(?:(?:in|at|during)\s+)?(?:the\s+)?(?:first(?:ly)?|(?:${STEP_EN})\s+(?:1|one)|сначала|вначале|во-первых|на\s+перв\p{L}+|перв\p{L}+)(?![\p{L}\p{N}])`, 'iu');
const LAST = new RegExp(String.raw`${OPENER}(?:(?:in|at|during)\s+)?(?:the\s+)?(?:finally|lastly|final|last|наконец|на\s+последн\p{L}+|последн\p{L}+)(?![\p{L}\p{N}])`, 'iu');

/**
 * Do these marked sentences, in reading order, read as one sequence? An opening word ("First")
 * may stand only at the start and a closing one ("Finally") only at the end: a second "First"
 * or anything after "Finally" means the text holds several lists, or none, and chaining them
 * with "then" would join sentences that do not follow from one another.
 * @param {string[]} texts sentences for which marksSequence is true
 * @returns {boolean}
 */
export function oneSequence(texts) {
  return texts.every((text, i) => (i === 0 || !FIRST.test(text)) && (i === texts.length - 1 || !LAST.test(text)));
}
/** Does the text name a cycle, and does this sentence close one? */
export const namesCycle = (text) => CYCLE.test(text);
export const closesCycle = (text) => RETURNS.test(text);

const PRONOUN = /^(?:it|this|that|these|those|they|he|she|there|here|what|which|one|we|you|он|она|оно|они|это|этот|эта|эти|то|тот|там|здесь|что)$/iu;
const LEAD = /^(?:here|there|thus|so|and|but|then|also|здесь|там|так|и|но|а|тогда)\s+/iu;
const TERM = String.raw`[\p{L}\p{N}][\p{L}\p{N}' -]{1,40}?`;

const DEFINITIONS = [
  { re: new RegExp(String.raw`^(?:An?\s+|The\s+)?(${TERM})\s+(?:is|are)\s+(?:an?|the|any)\s`, 'u'), at: 1 },
  { re: new RegExp(String.raw`(?:is|are)\s+called\s+(?:an?\s+|the\s+)?(${TERM})(?=[,.;:]|\s+(?:and|or|that|which|because|when)\s|$)`, 'iu'), at: 1 },
  { re: new RegExp(String.raw`\bcalled\s+(?:an?\s+|the\s+)?(${TERM})(?=[,.;:]|$)`, 'iu'), at: 1 },
  { re: new RegExp(String.raw`^(${TERM})\s+[—–-]\s+это\s`, 'u'), at: 1 },
  { re: new RegExp(String.raw`называ(?:ют|ется|ются)\s+(${TERM})(?=[,.;:]|$)`, 'iu'), at: 1 },
];

const cleanTerm = (raw) => raw.replace(LEAD, '').replace(/^(?:an?|the)\s+/i, '').trim();
const usable = (term) => term.length >= 3 && words(term).length <= 4 && !PRONOUN.test(term) && !words(term).some((w) => PRONOUN.test(w));

/**
 * The term a sentence defines, when it has the shape of a definition ("X is a ...", "is called X",
 * "X — это ...", "называют X").
 * @param {string} sentence
 * @returns {string | null}
 */
export function definedTerm(sentence) {
  for (const { re, at } of DEFINITIONS) {
    const m = re.exec(sentence);
    if (!m) continue;
    const term = cleanTerm(m[at]);
    if (usable(term)) return term;
  }
  return null;
}

const OBJECT = String.raw`[\p{L}\p{N}][\p{L}\p{N}' -]{2,48}?`;
const SUBJECT = String.raw`[\p{L}\p{N}][\p{L}\p{N}' -]{0,48}?`;
const STOP = String.raw`(?=[,.;:!?)]|\s+(?:and|but|because|that|which|when|while|и|но|а|потому|что|когда|который)\s|$)`;
const SIMILES = [
  { re: new RegExp(String.raw`(?:^|[,;:]\s+)(${SUBJECT})\s+(?:works?|acts?|behaves?|functions?)\s+(?:much\s+|rather\s+|just\s+)?like\s+((?:an?|the)\s+${OBJECT})${STOP}`, 'iu'), subject: 1, object: 2 },
  { re: new RegExp(String.raw`(?:^|[,;:]\s+)(${SUBJECT})\s+(?:работает|действует|ведёт себя|ведет себя)\s+как\s+(${OBJECT})${STOP}`, 'iu'), subject: 1, object: 2 },
  { re: new RegExp(String.raw`(?<![\p{L}])подобно\s+(${OBJECT})${STOP}`, 'iu'), subject: 0, object: 1 },
  { re: new RegExp(String.raw`(?<![\p{L}])(?:similar to|resembles?)\s+((?:an?|the)\s+${OBJECT})${STOP}`, 'iu'), subject: 0, object: 1 },
];

/**
 * A comparison the sentence itself draws ("X works like a Y", "подобно Y").
 * @param {string} sentence
 * @returns {{ subject: string | null, object: string } | null} subject is null when the sentence
 *   names it only by a pronoun or not at all
 */
export function simile(sentence) {
  for (const { re, subject, object } of SIMILES) {
    const m = re.exec(sentence);
    if (!m) continue;
    const obj = m[object].replace(/^(?:an?|the)\s+/i, '').trim();
    if (obj.length < 3 || words(obj).length > 8) continue;
    const subj = subject ? cleanTerm(m[subject]) : '';
    return { subject: subj && usable(subj) ? subj : null, object: obj };
  }
  return null;
}

const escapeRe = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Words that carry no topic even though they are long: a gap on one of these teaches nothing. */
const GENERIC = new Set((
  'different various several consider considered considering actually example examples important however therefore called known using between because about ' +
  'always never often usually something anything everything number numbers given following shown above below within without through during another ' +
  'slightly formally simply really rather quite almost already towards against around either neither whether making taking getting having being ' +
  'finally especially generally typically completely directly exactly nearly mostly merely possible certain similar common general ' +
  // modals, auxiliaries and all-purpose verbs: a gap on one of these asks about grammar, not about the unit
  'should would could cannot might shall ought needs needed define defined defines defining include includes included including provide provides provided providing ' +
  'based makes become becomes became allow allows allowed require requires required occur occurs occurred remain remains remained obtain obtained obtains ' +
  'there their these those other others every which where while since until though although whose would thing things means meant called ' +
  'должны должна должно могли может будет будут имеет имеют также которые который которая которое этого этому этих таким такой такие своей своих ' +
  'различных различные является являются могут также более менее можно нужно должен другой другие несколько однако поэтому например обычно всегда никогда ' +
  'некоторые некоторых некоторым многие многих каждый каждая каждое любой любая любые ' +
  // Greek determiners, quantifiers and adverbs
  'ορισμένα ορισμένες ορισμένοι ορισμένων ορισμένους ορισμένη ορισμένο διάφορα διάφορες διάφοροι διαφόρων πολλά πολλές πολλοί πολλών πολλούς αρκετά αρκετές αρκετοί ' +
  'σχεδόν συνήθως περίπου κυρίως μέχρι σήμερα εκτός επιπλέον λόγω βάσει σύμφωνα αντίθετα παράδειγμα γενικά ειδικά απλά μάλιστα ωστόσο επομένως συνεπώς πάντα ποτέ συχνά ' +
  'τέτοια τέτοιες τέτοιοι τέτοιο οποιοδήποτε οποιαδήποτε καθένα καθεμία υπόλοιπα υπόλοιπες υπόλοιποι'
).split(' '));

/**
 * Endings by which a word of an inflected language shows itself to be a finite verb or a
 * participle. No dictionary: a noun with such an ending is lost as a gap, which costs little; a
 * verb offered as "the term the document uses" costs the question. English has no such endings,
 * so there only the listed words (GENERIC) are kept out.
 */
const VERB_ENDINGS = Object.freeze({
  greek: /(?:ουν|ούν|ουμε|ούμε|ονται|ούνται|ώνται|εται|είται|άται|ηκε|ηκαν|θηκε|θηκαν|ώντας|οντας|ει|εί|ισε|ησε|ωσε|αξε|εψε|αν)$/u,
  cyrillic: /(?:ться|тся|ует|уют|ает|ают|яет|яют|ишь|ешь)$/u,
});

/**
 * Does the word read as a verb by its ending, in a script whose verbs can be told that way?
 * @param {string} token a lower-case word
 * @returns {boolean}
 */
export function functionShaped(token) {
  const endings = VERB_ENDINGS[scriptOf(token)];
  return Boolean(endings) && token.length >= 5 && endings.test(token);
}

/** Characters that join or qualify in Chinese and Japanese: a term does not contain one. */
const IDEOGRAPH_STOP = new Set('的是在了和也與与或而及並并之其这這那有为為被把将將於于从從中上下等所以可能会會不就都但如即一个個種种们們我你他她它着著过過到对對由来來去很更最又并且因此时時後后前内內外各该該此些地得还還要让讓给給向着の はがをにでともへやかなだすしれるたてい'.replace(/\s/g, ''));
const MAX_TERM = 5;
const MIN_REPEATS = 2;
const PART_OF_SHARE = 0.7;       // a term that occurs this often inside one longer term is a piece of it

/**
 * The terms of a text written without spaces, with how often each occurs: runs of two to four
 * Han or kana characters that come back in the text. Pairs of neighbours (keyTerms) are the
 * dictionary-free unit; a longer run that repeats as a whole replaces the pairs inside it
 * ("光合作用" stands, "合作" does not), and a run that contains a joining character ("的",
 * "是") is not a term. Where nothing repeats, every pair is kept.
 * @param {string} text
 * @returns {Map<string, number>}
 */
export function ideographTerms(text) {
  const counts = new Map();
  const add = (term) => counts.set(term, (counts.get(term) ?? 0) + 1);
  const clean = (term) => ![...term].some((ch) => IDEOGRAPH_STOP.has(ch));
  for (const pair of keyTerms(text)) if (isIdeograph(pair[0]) && clean(pair)) add(pair);
  if (counts.size === 0) return counts;
  // what stands to the left and to the right of each run, wherever it occurs: a run that always
  // has the same character beside it is a piece of a longer word ("碳水化合" before "物")
  const left = new Map(), right = new Map();
  const beside = (map, term, ch) => { if (!map.has(term)) map.set(term, new Set()); map.get(term).add(ch ?? ''); };
  const runs = String(text).normalize('NFKC').match(/[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]+/gu) ?? [];
  for (const run of runs) {
    const chars = [...run];
    for (let n = 2; n <= MAX_TERM; n++) for (let i = 0; i + n <= chars.length; i++) {
      const term = chars.slice(i, i + n).join('');
      if (!clean(term)) continue;
      if (n > 2) add(term);
      beside(left, term, chars[i - 1]);
      beside(right, term, chars[i + n]);
    }
  }
  // free on a side: it meets the edge of a run there (punctuation, a space, a Latin word), or different characters
  const free = (set) => set !== undefined && (set.has('') || set.size >= 2);
  const repeated = [...counts].filter(([term, c]) => c >= MIN_REPEATS || [...term].length === 2);
  const whole = repeated.filter(([term, c]) => {
    if ([...term].length > 2 && c < MIN_REPEATS) return false;
    if (c >= MIN_REPEATS && !(free(left.get(term)) && free(right.get(term)))) return false;
    return !repeated.some(([longer, lc]) => longer.length > term.length && lc >= MIN_REPEATS && longer.includes(term) && lc >= PART_OF_SHARE * c);
  });
  const kept = whole.some(([, c]) => c >= MIN_REPEATS) ? whole.filter(([, c]) => c >= MIN_REPEATS) : whole;
  return new Map(kept);
}

const topical = (token) => isContent(token) && token.length >= 5 && !GENERIC.has(token) && !functionShaped(token);
/** May this keyphrase be the gap? One word only when it is not a function word or a verb. */
const askable = (phrase) => {
  const tokens = tokenize(phrase);
  if (tokens.length === 0 || tokens.some((t) => DEBRIS.has(t))) return false;
  return tokens.length > 1 || (!isStop(tokens[0]) && !GENERIC.has(tokens[0]) && !functionShaped(tokens[0]));
};

/** Where a phrase occurs in a sentence as whole words, any case. A term of ideographs has no word edges. */
function locate(sentence, phrase) {
  if (hasIdeograph(phrase)) { const at = sentence.indexOf(phrase); return at < 0 ? null : { index: at, text: phrase }; }
  const m = new RegExp(String.raw`(?<![\p{L}\p{N}])${escapeRe(phrase).replace(/\s+/g, String.raw`\s+`)}(?![\p{L}\p{N}])`, 'iu').exec(sentence);
  return m ? { index: m.index, text: m[0] } : null;
}

/**
 * The term a cloze question leaves out of a sentence: the term it defines, else the longest unit
 * keyphrase it contains, else its longest content word.
 * @param {string} sentence
 * @param {string[]} keyphrases
 * @param {string} [avoid] text whose words make a poor gap (the unit's title gives them away)
 * @param {Map<string, number>} [counts] how often each word occurs in the unit: among plain words
 *   the one the unit keeps returning to is the better gap
 * @returns {{ term: string, cloze: string, from: 'defined'|'keyphrase'|'word' } | null} cloze: the sentence with the term replaced by a gap
 */
export function clozeOf(sentence, keyphrases = [], avoid = '', counts = new Map()) {
  const given = new Set(tokenize(avoid));
  const gives = (phrase) => tokenize(phrase).every((t) => given.has(t));
  const candidates = [];
  const defined = definedTerm(sentence);
  if (defined) candidates.push({ text: defined, from: 'defined' });
  for (const k of keyphrases.filter((x) => typeof x === 'string' && x.trim().length >= 3 && askable(x)).sort((a, b) => b.length - a.length)) candidates.push({ text: k, from: 'keyphrase' });
  // a longer term of ideographs that the unit repeats says more than a pair of characters
  const weight = (term) => (counts.get(term) ?? 0) * (hasIdeograph(term) ? [...term].length / 2 : 1);
  // the unit's own terms where it has been counted; a sentence read alone offers its pairs of characters
  const written = !hasIdeograph(sentence) ? [] : counts.size > 0 ? [...counts.keys()].filter((t) => hasIdeograph(t) && sentence.includes(t)) : [...ideographTerms(sentence).keys()];
  const plain = [...new Set([...tokenize(sentence).filter(topical), ...written])].sort((a, b) => weight(b) - weight(a) || b.length - a.length);
  for (const w of plain) candidates.push({ text: w, from: 'word' });
  // a term the unit's title already gives away is asked for only when nothing else can be, and
  // so is a term in another script than the sentence's own (a gloss in brackets, a formula)
  const script = scriptOf(sentence);
  const poor = (c) => gives(c.text) || scriptOf(c.text) !== script;
  const ordered = [...candidates.filter((c) => !poor(c)), ...candidates.filter((c) => poor(c) && !gives(c.text)), ...candidates.filter((c) => gives(c.text))];
  // a pair of characters is not left out of a longer term the unit uses ("生物" out of "微生物")
  const inLonger = (term) => hasIdeograph(term) && [...counts.keys()].some((longer) => longer.length > term.length && longer.includes(term) && sentence.includes(longer));
  for (const candidate of ordered) {
    if (inLonger(candidate.text)) continue;
    const hit = locate(sentence, candidate.text);
    if (!hit || numberOf(hit.text)) continue; // a term that writes a number would have to be computed or quoted as one (ir/computed.js)
    const cloze = `${sentence.slice(0, hit.index)}_____${sentence.slice(hit.index + hit.text.length)}`;
    if (!/\p{L}{3}/u.test(cloze.replace('_____', ''))) continue;
    return { term: hit.text, cloze, from: candidate.from };
  }
  return null;
}

/** Does the sentence itself take the likeness back ("cosmetically similar", "a very different type")? */
const HEDGE = /(?<![\p{L}])(?:cosmetically|superficially|only in appearance|at first (?:sight|glance)|not (?:really|quite|exactly)|unlike|(?:very|quite|entirely|completely) different|differs?|whether|внешне|лишь внешне|на первый взгляд|в отличие|отличается)(?![\p{L}])|\?\s*$/iu;
export const hedged = (sentence) => HEDGE.test(sentence);

/** What links and reference lists leave behind in keyphrases: never an answer option. */
const DEBRIS = new Set('http https www doi org com net gov edu html htm pdf php aspx ncbi nlm nih pmc pmid isbn issn arxiv abs dx url wiki index retrieved archived ebook ebooks jpg jpeg png gif svg'.split(' '));

/**
 * May this phrase stand among the options of a question about `sentence`? Not when it is link
 * debris, not when all of its words are already in the sentence, and a single word only when it
 * is a topical one (so never a determiner, and never a verb where the ending shows one). When
 * the right answer is given, the phrase must also be of its script: a Latin word among Greek
 * options, or the reverse, is picked out or ruled out at a glance.
 * @param {string} phrase
 * @param {string} sentence
 * @param {string} [answer] the right option
 * @returns {boolean}
 */
export function plausibleOption(phrase, sentence, answer = '') {
  const tokens = tokenize(phrase);
  if (tokens.length === 0 || tokens.some((t) => DEBRIS.has(t) || /^[\d-]+$/.test(t)) || numberOf(phrase)) return false;
  if (answer && scriptOf(phrase) !== scriptOf(answer)) return false;
  if (hasIdeograph(phrase)) return !sentence.includes(phrase) && [...phrase].length >= 2;
  const inSentence = new Set(tokenize(sentence));
  if (tokens.every((t) => inSentence.has(t))) return false;
  return tokens.length > 1 || topical(tokens[0]);
}

/** The length by which options are matched: characters for a term of ideographs, else words. */
export const optionSize = (text) => (hasIdeograph(text) ? [...text.trim()].length : words(text).length);

const lowerFirst = (text) => (text ? text[0].toLowerCase() + text.slice(1) : text);
const isAcronym = (text) => (text.match(/\p{Lu}/gu) ?? []).length >= 2;

/**
 * Put every option in the case of the right one, so that capitalisation cannot give the answer
 * away (the gap at the start of a sentence used to be the only capitalised option). Acronyms
 * keep their capitals.
 * @param {string} right the term as it stands in the sentence
 * @param {string[]} options
 * @returns {string[]}
 */
export function sameCase(right, options) {
  const upper = /^\p{Lu}/u.test(right);
  return options.map((o) => (isAcronym(o) ? o : upper ? capitalise(o) : lowerFirst(o)));
}

/** How often each topical word occurs in some text; for text written without spaces, each of its terms too. */
export function wordCounts(text) {
  const counts = new Map();
  for (const t of tokenize(text)) if (topical(t)) counts.set(t, (counts.get(t) ?? 0) + 1);
  if (hasIdeograph(text)) for (const [term, n] of ideographTerms(text)) counts.set(term, n);
  return counts;
}

/** Topical words (and terms of ideographs) of some text, most frequent first: a last-resort pool of wrong options. */
export function contentWords(text) {
  const counts = wordCounts(text);
  return [...counts.keys()].sort((a, b) => counts.get(b) - counts.get(a) || b.length - a.length || (a < b ? -1 : 1));
}

/** Cut text to a label of at most `max` characters, at a word boundary. */
export function label(text, max = LIMITS.labelChars) {
  const clean = fold(text).replace(/[.;:,]+$/, '');
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max - 1);
  const space = cut.lastIndexOf(' ');
  return `${(space > max * 0.5 ? cut.slice(0, space) : cut).replace(/[.;:,]+$/, '')}…`;
}

export const capitalise = (text) => (text ? text[0].toUpperCase() + text.slice(1) : text);

/** Every sentence the draft speaks, in both languages. {x} marks a slot. */
export const STRINGS = Object.freeze({
  en: {
    question: 'What does the document say about {title}?',
    hook: 'Before reading on, can you supply the term the document itself uses? The statement is quoted with one term left out.',
    introTitle: 'Where the unit starts', intro: 'The statements of this unit follow one at a time, each in the document\'s own words.',
    draftClaim: 'This lesson was put together by rule from sentences of the document. Its instructions, questions and closing remarks are the lesson\'s own, not the document\'s.',
    excerpt: '{text} …', excerptNote: 'A stage ending in “…” is the beginning of a longer sentence of the document',
    predictTitle: 'Predict the missing term', predictSay: 'The next statement of the document follows, with one of its terms left out. Commit to an answer before it is shown.',
    predictPrompt: 'The document says: “{cloze}” Which term does it use?', checkPrompt: 'Complete the document\'s sentence: “{cloze}”',
    right: 'Yes: these are the document\'s own words.', wrong: 'No: the document\'s sentence uses “{term}”.',
    simileTitle: 'A comparison the document draws', reflectTitle: 'What this draft is',
    reflect: 'This lesson is a deterministic draft, made without a model. Every statement above is a sentence of the document, in the document\'s order. Nothing has been explained, connected or judged yet.',
    transferTitle: 'Carry it further', transfer: 'To carry this further, describe in your own words a case of your own that belongs under “{term}”, then compare it with the quoted statements. A draft cannot check that for you.',
    plateTitle: 'Statements of “{title}”', plateRepresents: 'The statements the document makes in this unit, in the order it makes them', plateQuestion: 'What does the document state here, and in what order?',
    assumeQuote: 'Each stage is one sentence of the document, quoted without change', simplifyCount: 'Only {shown} of the unit\'s {total} statements are shown',
    simplifyOrder: 'A link means “next in the text”, not cause and not time', simplifySteps: 'The document opens each of these statements with a word of order (first, then, finally); the chain follows those words and nothing else',
    establishes: 'What the document says, in its own words and order', cannotExplain: 'Explain or connect the statements: this is a deterministic draft made without a model', cannotJudge: 'Tell whether the statements are true',
    next: 'next', then: 'then', again: 'again',
    analogyTitle: '{a} compared with {b}', analogyRepresents: 'One comparison the document draws in a single sentence', analogyQuestion: 'What does the document compare {a} with?',
    analogyAssume: 'The comparison is the document\'s; only its two sides are taken from the sentence', analogySimplify: 'The shared behaviour is not broken into parts',
    analogyEstablishes: 'That the document likens {a} to {b}', analogyCannot: 'Show where the comparison stops holding: the document does not say', behaves: 'behaves as', behaviourA: 'How it behaves here', behaviourB: 'Its familiar behaviour',
    comparePrompt: 'What does the document compare {a} with?',
    capTitle: 'The whole document as one path', capQuestion: 'How do the parts of the document follow one another?', capHook: 'How many steps separate a first page from the last unit? Guess before the chart counts them.',
    capStart: 'Not yet read', capEvent: 'read', capRepresents: 'The order in which the document presents its units', capChartQuestion: 'Which unit follows which, and can a reader always reach the end?',
    capAssume: 'The units are read in the document\'s own order', capSimplify: 'Cross-links between units are left out', capEstablishes: 'That every unit lies on one path from the first page to the last', capCannot: 'Say how the ideas of different units depend on each other: this is a deterministic draft',
    capIntroTitle: 'One path', capIntro: 'The chart has one state for each part of the document. It starts before anything has been read.',
    capPredictSay: 'Each transition is one part read. Commit to a number before the chart is played.', capPredictPrompt: 'Starting from “{start}”, how many transitions does the chart need to reach “{last}”?',
    capSteps: '{n} transitions', capRight: 'Yes: the checker\'s shortest path has exactly that many.', capWrong: 'No: the checker\'s shortest path has {n} transitions.',
    capRevealTitle: 'The path, played', capReveal: 'The path runs through every part once. The checker confirms that the last state can be reached and that no state is left out.',
    capClaim: 'The document presents its {n} parts in this order.', capOwn: 'This chart was drawn by rule from the outline of the document: one state for each part, in reading order. It is the lesson\'s own construction.', capTransfer: 'This chart only orders the parts. When the units have been authored with a model, the capstone can show how their ideas depend on each other.',
  },
  ru: {
    question: 'Что документ говорит о теме «{title}»?',
    hook: 'Прежде чем читать дальше: сможете ли вы назвать термин, который использует сам документ? Утверждение приведено с пропуском.',
    introTitle: 'С чего начинается раздел', intro: 'Утверждения этого раздела идут по одному, каждое словами самого документа.',
    draftClaim: 'Этот урок собран по правилам из предложений документа. Указания, вопросы и заключительные замечания принадлежат уроку, а не документу.',
    excerpt: '{text} …', excerptNote: 'Ступень, которая кончается на «…», — начало более длинного предложения документа',
    predictTitle: 'Предскажите пропущенный термин', predictSay: 'Ниже следующее утверждение документа, в котором пропущен один термин. Выберите ответ до того, как оно будет показано.',
    predictPrompt: 'В документе сказано: «{cloze}» Какой термин здесь стоит?', checkPrompt: 'Дополните предложение документа: «{cloze}»',
    right: 'Да: это слова самого документа.', wrong: 'Нет: в предложении документа стоит «{term}».',
    simileTitle: 'Сравнение из документа', reflectTitle: 'Что это за черновик',
    reflect: 'Этот урок составлен автоматически, без модели. Каждое утверждение выше взято из документа дословно и в его порядке. Ничего ещё не объяснено, не связано и не оценено.',
    transferTitle: 'Дальше самостоятельно', transfer: 'Чтобы пойти дальше, опишите своими словами собственный пример к теме «{term}» и сравните его с приведёнными цитатами. Черновик не может проверить это за вас.',
    plateTitle: 'Утверждения раздела «{title}»', plateRepresents: 'Утверждения документа в этом разделе в том порядке, в каком он их приводит', plateQuestion: 'Что утверждает документ и в каком порядке?',
    assumeQuote: 'Каждая ступень — одно предложение документа, приведённое без изменений', simplifyCount: 'Показано только {shown} из {total} утверждений раздела',
    simplifyOrder: 'Связь означает «следующее в тексте», а не причину и не время', simplifySteps: 'Документ начинает каждое из этих утверждений словом порядка (сначала, затем, наконец); цепочка следует только этим словам',
    establishes: 'Что говорит документ, его словами и в его порядке', cannotExplain: 'Объяснить или связать утверждения: это автоматический черновик без модели', cannotJudge: 'Сказать, верны ли утверждения',
    next: 'далее', then: 'затем', again: 'снова',
    analogyTitle: '{a} в сравнении: {b}', analogyRepresents: 'Одно сравнение, которое документ делает в одном предложении', analogyQuestion: 'С чем документ сравнивает: {a}?',
    analogyAssume: 'Сравнение принадлежит документу; из предложения взяты только две его стороны', analogySimplify: 'Общее поведение не разложено на части',
    analogyEstablishes: 'Что документ уподобляет одно другому: {a} и {b}', analogyCannot: 'Показать, где сравнение перестаёт работать: документ этого не говорит', behaves: 'ведёт себя как', behaviourA: 'Как это ведёт себя здесь', behaviourB: 'Знакомое поведение',
    comparePrompt: 'С чем документ сравнивает: {a}?',
    capTitle: 'Весь документ как один путь', capQuestion: 'Как части документа следуют одна за другой?', capHook: 'Сколько шагов отделяет первую страницу от последнего раздела? Предположите, прежде чем схема их сосчитает.',
    capStart: 'Ещё не прочитано', capEvent: 'прочитано', capRepresents: 'Порядок, в котором документ излагает свои разделы', capChartQuestion: 'Какой раздел за каким следует и всегда ли читатель может дойти до конца?',
    capAssume: 'Разделы читаются в порядке самого документа', capSimplify: 'Перекрёстные связи между разделами опущены', capEstablishes: 'Что каждый раздел лежит на одном пути от первой страницы к последней', capCannot: 'Сказать, как идеи разных разделов зависят друг от друга: это автоматический черновик',
    capIntroTitle: 'Один путь', capIntro: 'В схеме по одному состоянию на каждую часть документа. Она начинается до того, как что-либо прочитано.',
    capPredictSay: 'Каждый переход — одна прочитанная часть. Назовите число до того, как схема будет проиграна.', capPredictPrompt: 'Сколько переходов нужно схеме, чтобы из «{start}» дойти до «{last}»?',
    capSteps: 'Переходов: {n}', capRight: 'Да: в кратчайшем пути проверяющего ровно столько.', capWrong: 'Нет: в кратчайшем пути проверяющего переходов: {n}.',
    capRevealTitle: 'Путь, пройденный целиком', capReveal: 'Путь проходит через каждую часть один раз. Проверка подтверждает, что последнее состояние достижимо и ни одно не пропущено.',
    capClaim: 'Документ излагает свои части ({n}) в этом порядке.', capOwn: 'Эта схема построена по правилам из оглавления документа: по одному состоянию на каждую часть, в порядке чтения. Это построение самого урока.', capTransfer: 'Эта схема только упорядочивает части. Когда разделы будут составлены моделью, итоговый урок покажет, как их идеи зависят друг от друга.',
  },
});

/**
 * The string table for a language, with slots filled by `fill`. Russian, Greek, Chinese and
 * Japanese have tables of their own; any other language ("en", "mixed", one not known here) is
 * spoken in English, and so is a string a table lacks, so a lesson is never left without words.
 * @param {string} lang SourceDoc.lang
 * @returns {(key: string, slots?: Record<string, string | number>) => string}
 * @throws {RangeError} from the returned function, for a key no table has
 */
export function speaker(lang) {
  const own = lang === 'ru' ? STRINGS.ru : Object.hasOwn(MORE_STRINGS, lang) ? MORE_STRINGS[lang] : {};
  const table = { ...STRINGS.en, ...own };
  return (key, slots = {}) => {
    if (!Object.hasOwn(table, key)) throw new RangeError(`draft: no string "${key}"`);
    return table[key].replace(/\{(\w+)\}/g, (_, name) => (Object.hasOwn(slots, name) ? String(slots[name]) : `{${name}}`));
  };
}

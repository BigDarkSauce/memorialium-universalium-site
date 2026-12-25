// Text primitives shared by ingest and segmentation: tokens, stems, stop words, language.
// English and Russian, no dictionaries (research note 08, B5). Pure functions, no DOM.

// Chinese and Japanese are written without spaces: every Han or kana character is a token of its
// own, and topic is carried by pairs of neighbours (see contentStems).
const IDEOGRAPH = '\\p{Script=Han}\\p{Script=Hiragana}\\p{Script=Katakana}';
const LETTER = `(?:(?![${IDEOGRAPH}])[\\p{L}\\p{M}\\p{N}])`;
const WORD = new RegExp(`[${IDEOGRAPH}]|${LETTER}+(?:[-'’]${LETTER}+)*`, 'gu');
const IS_IDEOGRAPH = new RegExp(`^[${IDEOGRAPH}]$`, 'u');

/**
 * The mark ingest leaves where the file drew a glyph it gives no Unicode value for. Text that
 * carries it is not the document's exact words: it must not be quoted as such.
 */
export const UNMAPPED = '�';

/**
 * Number of unreadable glyphs marked in a text.
 * @param {string} text
 * @returns {number}
 */
export function countUnmapped(text) {
  let n = 0;
  for (const ch of String(text ?? '')) if (ch === UNMAPPED) n++;
  return n;
}

/** Truncation length used as a dictionary-free stem. */
export const STEM_LENGTH = 6;

const SEED_STOP = new Set((
  'the of and to in is are was were that this these those it its as for on with by be been or an at from not ' +
  'we you they he she can could which but has have had will would may than then there their them into also ' +
  'such when where what who how why more most one two each any all some other about over only very so if no ' +
  'do does did our your his her between both after before through same because while itself still even much ' +
  'и в во не на что с со по это как для а но к ко из у от же то за бы или при так его ее их мы вы он она оно они ' +
  'был была было были быть есть этот эта эти того тем чем если когда где уже еще ещё только также чтобы ' +
  'который которая которое которые которых которой которого себя свой свои своей своего тот та те там тут ' +
  'до над под без про через между после перед очень более менее может могут нет да ни вот лишь всё все всех всего ' +
  // Greek: articles, prepositions, conjunctions, particles, pronouns, "to be", "to have", "there is".
  'ο η το οι τα του της των τον την τη τους τις στο στη στην στον στα στις στους στου στης στων ένα ένας μια μία ενός μιας ' +
  'και κι ή είτε ούτε αλλά όμως ενώ καθώς επειδή διότι γιατί αν εάν όταν όπως ώστε ότι πως που να θα δεν δε μη μην ' +
  'με σε για από ως προς κατά μετά πριν χωρίς μέσω μεταξύ παρά υπό επί αντί εκ εξ εν ' +
  'είναι ήταν είχε είχαν έχει έχουν υπάρχει υπάρχουν μπορεί μπορούν γίνεται γίνονται ' +
  'αυτό αυτή αυτός αυτά αυτές αυτοί αυτού αυτής αυτών αυτούς αυτόν αυτήν εκείνο εκείνη εκείνος ' +
  'οποίος οποία οποίο οποίες οποίοι οποίων οποίου οποίας οποίους όσο όσα όλα όλες όλοι όλων κάθε κάποια κάποιο κάποιες ' +
  'επίσης πολύ πιο μόνο ακόμα ακόμη ήδη έτσι εδώ εκεί δηλαδή τι ποια ποιο τότε λοιπόν άλλα άλλες άλλο άλλη άλλων'
).split(' '));

/**
 * Split text into lower-cased word tokens. Keeps Cyrillic, hyphenated words and tokens such as "h2o".
 * @param {string} text
 * @returns {string[]}
 */
export function tokenize(text) {
  return String(text ?? '').normalize('NFKC').toLowerCase().replaceAll('ё', 'е').match(WORD) ?? [];
}

/** British spelling used by SPEC section 1. */
export const tokenise = tokenize;

/**
 * Dictionary-free stem: the first `n` characters of the token.
 * @param {string} token an already tokenised (lower-case) word
 * @param {number} [n]
 * @returns {string}
 */
export function stem(token, n = STEM_LENGTH) {
  return token.length > n ? token.slice(0, n) : token;
}

/**
 * True for a seed stop word (function words of English and Russian).
 * @param {string} token
 * @returns {boolean}
 */
export function isStop(token) {
  return SEED_STOP.has(token);
}

/**
 * A token that can carry topic: longer than two characters, not a number, not a seed stop word.
 * @param {string} token
 * @returns {boolean}
 */
export function isContent(token) {
  return token.length > 2 && !/^\p{N}+$/u.test(token) && !SEED_STOP.has(token);
}

/**
 * Stems of the content tokens of a text, in order (duplicates kept). Runs of Han or kana
 * characters contribute their overlapping pairs ("光合作用" -> 光合, 合作, 作用), the usual
 * dictionary-free unit of topic for text written without spaces.
 * @param {string} text
 * @returns {string[]}
 */
export function contentStems(text) {
  return keyTerms(text).map((t) => (IS_IDEOGRAPH.test(t[0]) ? t : stem(t)));
}

/**
 * Is the token a single Han or kana character?
 * @param {string} token
 * @returns {boolean}
 */
export function isIdeograph(token) {
  return IS_IDEOGRAPH.test(token);
}

/**
 * Number of word tokens in a text.
 * @param {string} text
 * @returns {number}
 */
export function wordCount(text) {
  return tokenize(text).length;
}

const ANY_IDEOGRAPH = new RegExp(`[${IDEOGRAPH}]`, 'gu');
/** How much of a word one Han or kana character is: a 60-word limit is then about 160 characters. */
export const IDEOGRAPH_WORDS = 0.375;

/**
 * The length of a text in words as a reader meets them: runs of non-space characters, except that
 * text written without spaces (Chinese, Japanese) is measured by its characters, each a fraction
 * of a word. Limits stated in words ("say at most 60 words") are counted this way, so they also
 * bind a sentence that has no spaces in it.
 * @param {string} text
 * @returns {number} a whole number
 */
export function readingWords(text) {
  if (typeof text !== 'string') return 0;
  let spaced = 0, ideographs = 0;
  for (const piece of text.trim().match(/\S+/g) ?? []) {
    const n = (piece.match(ANY_IDEOGRAPH) ?? []).length;
    if (n === 0) spaced += 1; else ideographs += n;
  }
  return spaced + Math.ceil(ideographs * IDEOGRAPH_WORDS);
}

/**
 * The script most of a text's letters are written in. Han and kana count as one script ("cjk"):
 * Japanese mixes them in one word.
 * @param {string} text
 * @returns {"latin"|"cyrillic"|"greek"|"cjk"|"other"|""} "" for a text without letters
 */
export function scriptOf(text) {
  const counts = { latin: 0, cyrillic: 0, greek: 0, cjk: 0, other: 0 };
  for (const ch of String(text ?? '')) {
    if (!/\p{L}/u.test(ch)) continue;
    if (/\p{Script=Latin}/u.test(ch)) counts.latin++;
    else if (/\p{Script=Cyrillic}/u.test(ch)) counts.cyrillic++;
    else if (/\p{Script=Greek}/u.test(ch)) counts.greek++;
    else if (IS_IDEOGRAPH.test(ch)) counts.cjk++;
    else counts.other++;
  }
  const best = Object.entries(counts).sort((a, b) => b[1] - a[1])[0];
  return best[1] > 0 ? best[0] : '';
}

/**
 * Collapse runs of whitespace to single spaces and trim. Quotes are compared in this form.
 * @param {string} text
 * @returns {string}
 */
export function fold(text) {
  return String(text ?? '').replace(/\s+/g, ' ').trim();
}

/**
 * Comparison key: tokens joined by single spaces, so punctuation, case and spacing do not matter.
 * @param {string} text
 * @returns {string}
 */
export function foldKey(text) {
  return tokenize(text).join(' ');
}

const IDEOGRAPH_SHARE = 0.3;      // a Han character is a word's worth: 30% of the letters is most of the words
const KANA_SHARE = 0.1;           // share of kana among Han and kana above which the text is Japanese
const GREEK_SHARE = 0.5;          // above the Greek symbols of any formula-heavy English text

/**
 * Language by script share. "zh" or "ja" when Han and kana are 30% of the letters (kana tell the
 * two apart), "el" above 50% Greek letters, "ru" above 70% Cyrillic, "mixed" between 30% and 70%
 * Cyrillic, otherwise "en" (every Latin-script text; a text without letters too).
 * @param {string} text
 * @returns {"en"|"ru"|"el"|"zh"|"ja"|"mixed"}
 */
export function detectLang(text) {
  const s = String(text ?? '');
  const count = (re) => (s.match(re) ?? []).length;
  const letters = count(/\p{L}/gu);
  if (!letters) return 'en';
  const han = count(/\p{Script=Han}/gu), kana = count(/[\p{Script=Hiragana}\p{Script=Katakana}]/gu);
  if ((han + kana) / letters >= IDEOGRAPH_SHARE) return kana / (han + kana) >= KANA_SHARE ? 'ja' : 'zh';
  if (count(/\p{Script=Greek}/gu) / letters > GREEK_SHARE) return 'el';
  const share = count(/\p{Script=Cyrillic}/gu) / letters;
  return share > 0.7 ? 'ru' : share < 0.3 ? 'en' : 'mixed';
}

const IDEOGRAPH_STOP = new RegExp(`(?<=[。！？][」』）”’]*)(?=[^」』）”’。！？\\s])`, 'u');
const HAS_IDEOGRAPH = new RegExp(`[${IDEOGRAPH}]`, 'u');

/**
 * Sentences of text written without spaces (Chinese, Japanese): split after 。！？ and any closing
 * quote, with nothing removed, so the pieces joined give back the text and each is a contiguous
 * quote. Text without Han or kana comes back whole: its sentences need the rules of its language.
 * @param {string} text
 * @returns {string[]}
 */
export function ideographSentences(text) {
  const s = String(text ?? '');
  if (!HAS_IDEOGRAPH.test(s)) return s ? [s] : [];
  return s.split(IDEOGRAPH_STOP).filter((piece) => piece !== '');
}

/**
 * The terms of a text that can carry topic, as they are written (not stemmed): content words, and
 * for runs of Han or kana their overlapping pairs of characters. A caller that picks "the term of
 * this sentence" by word length alone finds none in Chinese; these are the candidates there.
 * @param {string} text
 * @returns {string[]}
 */
export function keyTerms(text) {
  const out = [];
  let previous = '';
  for (const t of tokenize(text)) {
    if (IS_IDEOGRAPH.test(t)) {
      if (previous) out.push(previous + t);
      previous = t;
      continue;
    }
    previous = '';
    if (isContent(t)) out.push(t);
  }
  return out;
}

/**
 * Does the text end where a sentence ends (terminal punctuation, optionally closed by quotes or brackets)?
 * @param {string} text
 * @returns {boolean}
 */
export function endsSentence(text) {
  return /[.!?…。！？][)\]"'”’»」』）]*\s*$/u.test(String(text ?? ''));
}

/**
 * Does the text begin with a lower-case letter (a continuation rather than a new sentence)?
 * @param {string} text
 * @returns {boolean}
 */
export function startsLower(text) {
  const m = /^[^\p{L}\p{N}]*(\p{L})/u.exec(String(text ?? ''));
  return !!m && m[1] === m[1].toLowerCase() && m[1] !== m[1].toUpperCase();
}

/**
 * Share of cased letters that are upper-case (1 for "THE SECOND LAW", 0 when there are no letters).
 * @param {string} text
 * @returns {number}
 */
export function upperShare(text) {
  let up = 0, cased = 0;
  for (const ch of String(text ?? '')) {
    const lo = ch.toLowerCase(), hi = ch.toUpperCase();
    if (lo === hi) continue;
    cased++;
    if (ch === hi) up++;
  }
  return cased ? up / cased : 0;
}

/**
 * A title drawn as one SVG text or tspan per line: every line but the last keeps a trailing space, so the
 * drawn text reads as words ("A crowd inside", not "A crowdinside") and matches a spoken label (WCAG 2.5.3).
 * @param {string[]} lines
 * @returns {string[]}
 */
export const spokenLines = (lines) => lines.map((l, i) => (i < lines.length - 1 ? `${l} ` : l));

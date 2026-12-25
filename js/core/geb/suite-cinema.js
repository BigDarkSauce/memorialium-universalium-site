/**
 * The English French German Suite, as data and counts (pure; for the cinema's episode 2 deep dive ep02-d7). Carroll's
 * Jabberwocky (1871) is in the public domain; the French (Warrin, 1931) and German (Scott, 1872) versions are not reproduced:
 * only their structure, as the study records it (docs/rebuild/geb-study/phase3/dl-english-french-german-suite.md), and the
 * single coined words it names. Association sets for the French and German words are our proposals, marked so.
 *
 *   VERSIONS · printed(versions) -> { quatrains, lines, groups } · ASSOC · overlap(a, b) (Jaccard) · LEVELS · cells()
 *   COINAGES (seven words, how each translator treated them) · uniformRule(words) -> a single treatment covering all, or null
 */
export const VERSIONS = Object.freeze([
  Object.freeze({ lang: 'English', by: 'Lewis Carroll, 1871', stanzas: 7, lines: 4, repeats: [0, 6], rhyme: 'ABAB' }),
  Object.freeze({ lang: 'French', by: 'Frank L. Warrin, 1931', stanzas: 7, lines: 4, repeats: [0, 6], rhyme: 'ABAB' }),
  Object.freeze({ lang: 'German', by: 'Robert Scott, 1872', stanzas: 7, lines: 4, repeats: [0, 6], rhyme: 'ABAB' }),
]);
/** The interlude interleaves: each stanza in English, then French, then German. */
export function printed(versions = VERSIONS) {
  const groups = Math.min(...versions.map((v) => v.stanzas));
  const quatrains = versions.reduce((a, v) => a + v.stanzas, 0);
  return { groups, quatrains, lines: versions.reduce((a, v) => a + v.stanzas * v.lines, 0) };
}

export const ASSOC = Object.freeze({
  slithy: Object.freeze({ lang: 'English', from: 'the book', pads: Object.freeze(['slimy', 'slither', 'slippery', 'lithe', 'sly']) }),
  lubricilleux: Object.freeze({ lang: 'French', from: 'our proposal', pads: Object.freeze(['slippery', 'lubricious', 'learned', 'oily', 'smooth']) }),
  schlichten: Object.freeze({ lang: 'German', from: 'our proposal', pads: Object.freeze(['smooth', 'settle', 'plain', 'slither', 'sly']) }),
});
export function overlap(a, b) {
  const A = new Set(a); const B = new Set(b); const both = [...A].filter((x) => B.has(x));
  return { both, share: both.length / new Set([...A, ...B]).size };
}

/** How far the versions match, level by level (the study's reading): 'same', 'close' or 'differs'. */
export const LEVELS = Object.freeze([
  Object.freeze({ level: 'stanzas', of: () => 'same' }),
  Object.freeze({ level: 'lines', of: () => 'same' }),
  Object.freeze({ level: 'story order', of: () => 'same' }),
  Object.freeze({ level: 'rhyme and metre', of: () => 'close' }),
  Object.freeze({ level: 'words', of: () => 'differs' }),
]);
export const PAIRS = Object.freeze([['English', 'French'], ['English', 'German'], ['French', 'German']]);
export const cells = () => LEVELS.flatMap((l) => PAIRS.map((p) => ({ level: l.level, pair: p.join('–'), match: l.of(p) })));

/** Seven of Carroll's words and what each translator did: keep the sound, chase the sense, or coin anew (null: not recorded). */
export const COINAGES = Object.freeze([
  Object.freeze({ en: 'slithy', fr: ['lubricilleux', 'sense'], de: ['schlichten', 'sound and sense'] }),
  Object.freeze({ en: 'borogoves', fr: ['gougebosqueux', 'coin'], de: ['Burggoven', 'sound'] }),
  Object.freeze({ en: 'Jabberwock', fr: ['Jaseroque', 'sense'], de: ['Jammerwoch', 'sense'] }),
  Object.freeze({ en: 'toves', fr: null, de: ['toves', 'sound'] }),
  Object.freeze({ en: 'vorpal', fr: null, de: ['vorpal', 'sound'] }),
  Object.freeze({ en: 'Tumtum', fr: ['a doubled té', 'effect'], de: ['Tumtum', 'sound'] }),
  Object.freeze({ en: 'snicker-snack', fr: ['a sound of blows', 'effect'], de: ['a coinage from cutting', 'sense'] }),
]);
/** One treatment that covers every recorded word of a language, or null when the translator mixed them. */
export function uniformRule(lang) {
  const kinds = new Set(COINAGES.map((c) => c[lang]).filter(Boolean).map(([, k]) => k));
  return kinds.size === 1 ? [...kinds][0] : null;
}

/**
 * An edge of the atlas in words. Short: the titles of its two ends and its phrase between them
 * ("The chain of carriers → pumps protons into → The interior"), which is what the map, the cards and the
 * end of a session show. The whole claims of the two ends stay available beside it. Pure.
 */
import { indexAtlas, TYPE_PHRASE } from '../core/atlas/index.js';
import { SYMMETRIC_TYPES } from './glyphs.js';

const langOf = (lang) => (lang === 'ru' ? 'ru' : 'en');
const typeWord = (type, l) => (Object.hasOwn(TYPE_PHRASE, type) ? TYPE_PHRASE[type][l] : String(type));

/** The three parts of an edge's sentence, or null when there is no such edge. */
export function partsOf(atlas, edgeId, lang = 'en') {
  const ix = indexAtlas(atlas);
  const e = ix.edge(edgeId);
  if (!e) return null;
  const l = langOf(lang);
  // A node whose title is a whole sentence (a claim, a misconception) is said by its short name.
  const title = (id) => ix.node(id)?.short?.[l] ?? ix.node(id)?.title?.[l] ?? ix.node(id)?.title?.en ?? id;
  // An edge with no phrase of its own in this language says its relation type plainly.
  const own = typeof e.phrase?.[l] === 'string' && e.phrase[l].trim() !== '' ? e.phrase[l] : null;
  return { from: title(e.from), phrase: own ?? typeWord(e.type, l), to: title(e.to), symmetric: SYMMETRIC_TYPES.includes(e.type) };
}

const QUOTES = Object.freeze({ en: ['“', '”'], ru: ['«', '»'] });

/**
 * Plain speech: “<from>” <phrase> “<to>” (in Russian «…»). The two ends are names (step titles), so they
 * stand in quotes and the phrase between them takes no case from them.
 */
export function shortSentence(atlas, edgeId, lang = 'en') {
  const p = partsOf(atlas, edgeId, lang);
  if (!p) return null;
  const [o, c] = QUOTES[langOf(lang)];
  return `${o}${p.from}${c} ${p.phrase} ${o}${p.to}${c}`;
}

/** The same sentence for a screen reader: no arrows, which are read aloud as noise. */
export function saidSentence(atlas, edgeId, lang = 'en') {
  const p = partsOf(atlas, edgeId, lang);
  return p ? `${p.from}, ${p.phrase}, ${p.to}` : null;
}

/** The whole claims of an edge's two ends, each as a sentence; an end without a claim gives its title. */
export function claimsOf(atlas, edgeId, lang = 'en') {
  const ix = indexAtlas(atlas);
  const e = ix.edge(edgeId);
  if (!e) return null;
  const l = langOf(lang);
  const said = (id) => {
    const n = ix.node(id);
    const text = String(n?.claim?.[l] ?? n?.claim?.en ?? n?.title?.[l] ?? n?.title?.en ?? id).trim();
    return `${text.charAt(0).toUpperCase()}${text.slice(1)}${/[.!?…]$/u.test(text) ? '' : '.'}`;
  };
  return { from: said(e.from), to: said(e.to) };
}

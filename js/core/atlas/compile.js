/** Lessons in, the stored map out. Pure. */
import { AtlasError, LANGS, MAX_PHRASE_WORDS, isObj, own, wordsIn } from './schema.js';
import { draftAtlas } from './draft.js';
import { placeAtlas } from './place.js';

/**
 * Edge phrases from a sheet kept beside the lessons, by edge id: a lesson states its phrases in one
 * language, and the sheet says them in the other. A phrase for no edge, or one too long, stops the compile.
 */
function phrased(draft, phrases) {
  if (phrases === undefined || phrases === null) return draft;
  if (!isObj(phrases)) throw new AtlasError('atlas-phrase', 'the phrase sheet is a map from edge id to { en, ru }');
  const ids = new Set(draft.edges.map((e) => e.id));
  for (const id of Object.keys(phrases)) {
    if (id !== SHORT_KEY && !ids.has(id)) throw new AtlasError('atlas-phrase', `the phrase sheet names "${id}", which is no edge of the map`);
  }
  return shortened({ ...draft, edges: phrasedEdges(draft, phrases) }, own(phrases, SHORT_KEY));
}

/** The sheet's section of short names: node id to { en, ru }, for a node whose title is a whole sentence. */
export const SHORT_KEY = '@short';
const MAX_SHORT_WORDS = 5;

/** Short names from the sheet put on their nodes (`short`), so an edge can be said in a few words. */
function shortened(draft, shorts) {
  if (shorts === undefined) return draft;
  if (!isObj(shorts)) throw new AtlasError('atlas-phrase', `the sheet's "${SHORT_KEY}" is a map from node id to { en, ru }`);
  const nodes = new Set(draft.nodes.map((n) => n.id));
  for (const id of Object.keys(shorts)) if (!nodes.has(id)) throw new AtlasError('atlas-phrase', `the short names name "${id}", which is no node of the map`);
  return {
    ...draft,
    nodes: draft.nodes.map((n) => {
      const sheet = own(shorts, n.id);
      if (!isObj(sheet)) return n;
      const short = {};
      for (const lang of LANGS) {
        const said = own(sheet, lang);
        const k = typeof said === 'string' ? wordsIn(said) : 0;
        if (k === 0 || k > MAX_SHORT_WORDS) throw new AtlasError('atlas-phrase', `the ${lang} short name of "${n.id}" has ${k} words; 1 to ${MAX_SHORT_WORDS} are allowed`);
        short[lang] = said.trim();
      }
      return { ...n, short };
    }),
  };
}

function phrasedEdges(draft, phrases) {
  const edges = draft.edges.map((e) => {
    const sheet = own(phrases, e.id);
    if (!isObj(sheet)) return e;
    const phrase = { ...e.phrase };
    for (const lang of LANGS) {
      const said = own(sheet, lang);
      if (said === undefined) continue;
      const n = typeof said === 'string' ? wordsIn(said) : 0;
      if (n === 0 || n > MAX_PHRASE_WORDS) throw new AtlasError('atlas-phrase', `the ${lang} phrase of "${e.id}" has ${n} words; 1 to ${MAX_PHRASE_WORDS} are allowed`);
      phrase[lang] = said.trim();
    }
    return { ...e, phrase, phraseFrom: e.phraseFrom === 'type' ? 'sheet' : e.phraseFrom };
  });
  return edges;
}

/**
 * @param {object[]} lessons mu-lesson/2 lessons, in course order
 * @param {(group: object) => Record<string, {x:number,y:number}>} layoutFn the layout of one group
 * @param {object|null} [prev] the atlas compiled before: its positions are kept
 * @param {{ phrases?: Record<string, { en?: string, ru?: string }> }} [opts]
 * @returns {object} mu-atlas/1
 */
export function compileAtlas(lessons, layoutFn, prev = null, opts = {}) {
  const draft = draftAtlas(lessons);
  if ((draft.dropped ?? []).length > 0) {
    throw new AtlasError('atlas-dangling', `these edges end at something their lesson does not have: ${draft.dropped.join(', ')}`);
  }
  return placeAtlas(phrased(draft, opts.phrases), layoutFn, prev);
}

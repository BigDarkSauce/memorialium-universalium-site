// Atoms: the smallest pieces a boundary may fall between. In prose an atom is a paragraph with the
// headings glued in front of it; in a deck (PPTX, or a PDF exported from slides) it is a slide.
import { contentStems, wordCount } from '../util/text.js';
import { outlineIsPerPage } from '../ingest/common.js';
import { normTitle } from './titles.js';

const TITLE_WEIGHT = 3;           // a slide title counts three times in the cohesion stream

/**
 * @typedef {object} Atom
 * @property {number} from first block index
 * @property {number} to one past the last block index
 * @property {number} loc page or slide of the first block
 * @property {number} lastLoc page or slide of the last block
 * @property {string[]} stems content stems (deck: title x3 + body + notes + alt text)
 * @property {number} words word count of the visible text
 * @property {object[]} heads heading and title blocks glued in front (prose)
 * @property {object|null} body first body block (prose)
 * @property {object|null} tail last body block (prose)
 * @property {string} title slide title ("" when untitled) (deck)
 * @property {string} titleKey normalised slide title (deck)
 * @property {boolean} continued the slide title says "(cont.)", "2/2", "part 2" (deck)
 * @property {number} bodyWords words outside the title and the notes (deck)
 * @property {string} layout slide layout type, "" when unknown (deck)
 * @property {boolean} picture the slide has a picture (deck)
 * @property {string[]} bullets list items of the slide (deck)
 * @property {string[]} paras lines of the slide that are neither its title nor list items (deck)
 */

/** Is this document read slide by slide? */
export function isDeck(doc) {
  return doc.unit === 'slide' || doc.meta?.deck === true;
}

export { outlineIsPerPage };

function proseAtoms(doc) {
  const atoms = [];
  let heads = [];
  for (const b of doc.blocks) {
    if (b.hidden) continue;
    if (b.kind === 'heading' || b.kind === 'title') { heads.push(b); continue; }
    const last = atoms[atoms.length - 1];
    if ((b.kind === 'caption' || b.kind === 'note') && last && !heads.length) {
      atoms[atoms.length - 1] = { ...last, to: b.i + 1, lastLoc: b.loc, words: last.words + wordCount(b.text) };
      continue;
    }
    const from = heads.length ? heads[0].i : b.i;
    const text = [...heads.map((h) => h.text), b.text].join(' ');
    atoms.push({ from, to: b.i + 1, loc: (heads[0] ?? b).loc, lastLoc: b.loc, stems: contentStems(text), words: wordCount(text), heads, body: b, tail: b });
    heads = [];
  }
  // Ranges are made contiguous: a trailing heading with no text after it stays with the last atom.
  return atoms.map((a, k) => ({ ...a, to: atoms[k + 1]?.from ?? doc.blocks.length }));
}

function deckAtoms(doc) {
  const facts = new Map((doc.slides ?? []).map((s) => [s.loc, s]));
  const bookmarks = new Map();
  if (outlineIsPerPage(doc)) for (const e of doc.outline) bookmarks.set(doc.blocks[e.block]?.loc, e.title);
  const groups = new Map();
  for (const b of doc.blocks) {
    if (b.hidden) continue;
    if (!groups.has(b.loc)) groups.set(b.loc, []);
    groups.get(b.loc).push(b);
  }
  const atoms = [];
  for (const [loc, blocks] of groups) {
    const titleBlock = blocks.find((b) => b.kind === 'title');
    const bookmark = bookmarks.get(loc) ?? '';
    const title = titleBlock?.text ?? (/^slide\s*\d+$/i.test(bookmark) ? '' : bookmark);
    const rest = blocks.filter((b) => b !== titleBlock);
    const visible = rest.filter((b) => b.kind !== 'note');
    const norm = normTitle(title);
    const stems = [];
    for (let k = 0; k < TITLE_WEIGHT; k++) stems.push(...contentStems(title));
    for (const b of rest) stems.push(...contentStems(b.text));
    atoms.push({
      from: blocks[0].i, to: blocks[blocks.length - 1].i + 1, loc, lastLoc: loc, stems,
      words: wordCount(title) + visible.reduce((s, b) => s + wordCount(b.text), 0),
      heads: titleBlock ? [titleBlock] : [], body: visible[0] ?? null, tail: visible[visible.length - 1] ?? null,
      title, titleKey: norm.key, continued: norm.continued,
      bodyWords: visible.reduce((s, b) => s + wordCount(b.text), 0),
      layout: facts.get(loc)?.layout ?? '', picture: (facts.get(loc)?.pictures ?? 0) > 0,
      bullets: visible.filter((b) => b.kind === 'list').map((b) => b.text),
      paras: visible.filter((b) => b.kind === 'para').map((b) => b.text),
    });
  }
  return atoms.map((a, k) => ({ ...a, to: atoms[k + 1]?.from ?? doc.blocks.length }));
}

/**
 * Cut a SourceDoc into atoms. Block ranges are contiguous and cover the document from the first
 * visible block; blocks of hidden slides fall inside the range of the slide before them.
 * @param {import('../ingest/common.js').SourceDoc} doc
 * @returns {{ atoms: Atom[], deck: boolean }}
 */
export function buildAtoms(doc) {
  const deck = isDeck(doc);
  const atoms = deck ? deckAtoms(doc) : proseAtoms(doc);
  if (atoms.length) atoms[0] = { ...atoms[0], from: 0 };
  return { atoms, deck };
}

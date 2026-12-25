/**
 * The reader's corrections to an inferred outline: rename, merge, split. Pure: each function
 * returns a new outline and leaves its argument alone.
 *
 * A boundary or a title the reader set is evidence of weight 1: the unit or chapter is marked
 * `edited: true` and its confidence becomes 1. Ids are renumbered after every change (c1, c1.u1,
 * ...), so edits are made before any lesson is authored.
 */
import { wordCount } from '../../core/util/text.js';
import { contrastiveTitles } from '../../core/segment/titles.js';

/** Words shown for where a title came from. */
export const ORIGIN_WORDS = Object.freeze({
  outline: 'from the document’s bookmarks', contents: 'from the printed contents', heading: 'from a heading in the text',
  section: 'from a section of the deck', inferred: 'inferred from the wording', reader: 'set by you',
});

/**
 * @param {{ titleFrom?: string, edited?: boolean, titleEdited?: boolean }} item a unit or a chapter
 * @returns {'document'|'inferred'|'reader'} the lane a title belongs to
 */
export function originOf(item) {
  if (item?.titleEdited) return 'reader';
  return item?.titleFrom === 'inferred' ? 'inferred' : 'document';
}

/** @param {{ titleFrom?: string, titleEdited?: boolean }} item @returns {string} */
export function originText(item) {
  if (item?.titleEdited) return ORIGIN_WORDS.reader;
  return ORIGIN_WORDS[item?.titleFrom] ?? ORIGIN_WORDS.inferred;
}

const fail = (message) => { throw new RangeError(`outline: ${message}`); };

function locate(outline, unitId) {
  for (let c = 0; c < outline.chapters.length; c += 1) {
    const u = outline.chapters[c].units.findIndex((unit) => unit.id === unitId);
    if (u !== -1) return { c, u };
  }
  return fail(`no unit "${unitId}"`);
}

function chapterAt(outline, chapterId) {
  const c = outline.chapters.findIndex((ch) => ch.id === chapterId);
  return c === -1 ? fail(`no chapter "${chapterId}"`) : c;
}

function visibleText(source, from, to) {
  const parts = [];
  for (let i = from; i < to; i += 1) {
    const block = source.blocks[i];
    if (block && !block.hidden && block.kind !== 'note') parts.push(block.text);
  }
  return parts.join('\n');
}

function spanFacts(source, from, to) {
  const locs = [];
  for (let i = from; i < to; i += 1) if (source.blocks[i]) locs.push(source.blocks[i].loc);
  return { from, to, locs: locs.length ? [Math.min(...locs), Math.max(...locs)] : [0, 0], words: wordCount(visibleText(source, from, to)) };
}

function median(values) {
  if (!values.length) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = sorted.length >> 1;
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

/** Renumber ids and recompute chapter spans and the outline statistics. */
function settle(outline, chapters) {
  const kept = chapters.filter((ch) => ch.units.length > 0).map((ch, c) => {
    const units = ch.units.map((unit, u) => ({ ...unit, id: `c${c + 1}.u${u + 1}` }));
    return { ...ch, id: `c${c + 1}`, from: units[0].from, to: units[units.length - 1].to, locs: [units[0].locs[0], units[units.length - 1].locs[1]], units };
  });
  const words = kept.flatMap((ch) => ch.units.map((u) => u.words));
  return { ...outline, chapters: kept, stats: { ...outline.stats, medianUnitWords: median(words) } };
}

/** @param {object} outline @returns {Array<object>} every unit in reading order, with `chapter` (its chapter id) */
export function unitsOf(outline) {
  return (outline?.chapters ?? []).flatMap((ch) => (ch.units ?? []).map((unit) => ({ ...unit, chapter: ch.id })));
}

/**
 * @param {object} outline
 * @param {string} unitId
 * @param {string} title
 * @returns {object} a new outline
 */
export function renameUnit(outline, unitId, title) {
  const clean = String(title ?? '').replace(/\s+/g, ' ').trim();
  if (!clean) fail('a title cannot be empty');
  const { c, u } = locate(outline, unitId);
  const chapters = outline.chapters.map((ch, ci) => (ci !== c ? ch : { ...ch, units: ch.units.map((unit, ui) => (ui !== u ? unit : { ...unit, title: clean.slice(0, 160), titleEdited: true, edited: true })) }));
  return settle(outline, chapters);
}

/**
 * @param {object} outline
 * @param {string} chapterId
 * @param {string} title
 * @returns {object} a new outline
 */
export function renameChapter(outline, chapterId, title) {
  const clean = String(title ?? '').replace(/\s+/g, ' ').trim();
  if (!clean) fail('a title cannot be empty');
  const c = chapterAt(outline, chapterId);
  return settle(outline, outline.chapters.map((ch, ci) => (ci !== c ? ch : { ...ch, title: clean.slice(0, 160), titleEdited: true, edited: true })));
}

/**
 * Join a unit with the one after it in the same chapter. The joined unit keeps the first title.
 * @param {object} outline
 * @param {string} unitId the earlier of the two units
 * @returns {object} a new outline
 * @throws {RangeError} when the unit is the last of its chapter
 */
export function mergeWithNext(outline, unitId) {
  const { c, u } = locate(outline, unitId);
  const units = outline.chapters[c].units;
  if (u >= units.length - 1) fail(`unit "${unitId}" is the last of its chapter; merge the chapters first`);
  const a = units[u];
  const b = units[u + 1];
  const joined = {
    ...a, to: b.to, locs: [a.locs[0], b.locs[1]], words: a.words + b.words,
    keyphrases: [...new Set([...(a.keyphrases ?? []), ...(b.keyphrases ?? [])])].slice(0, 6), confidence: 1, edited: true,
  };
  const chapters = outline.chapters.map((ch, ci) => (ci !== c ? ch : { ...ch, units: [...units.slice(0, u), joined, ...units.slice(u + 2)] }));
  return settle(outline, chapters);
}

/** @param {object} outline @param {string} unitId @returns {boolean} whether mergeWithNext applies */
export function canMerge(outline, unitId) {
  const { c, u } = locate(outline, unitId);
  return u < outline.chapters[c].units.length - 1;
}

/**
 * Blocks at which a unit may be cut: every visible block after its first.
 * @param {object} outline
 * @param {{ blocks: Array<{ i: number, loc: number, kind: string, text: string, hidden?: boolean }> }} source
 * @param {string} unitId
 * @returns {Array<{ block: number, loc: number, kind: string, text: string }>}
 */
export function splitPoints(outline, source, unitId) {
  const { c, u } = locate(outline, unitId);
  const unit = outline.chapters[c].units[u];
  const out = [];
  for (let i = unit.from + 1; i < unit.to; i += 1) {
    const block = source.blocks[i];
    if (block && !block.hidden && block.kind !== 'note') out.push({ block: i, loc: block.loc, kind: block.kind, text: block.text });
  }
  return out;
}

/**
 * Cut a unit in two before a block. A heading at the cut names the second part; otherwise both
 * parts are named by the phrases that tell them apart.
 * @param {object} outline
 * @param {{ blocks: object[] }} source
 * @param {string} unitId
 * @param {number} block index of the first block of the second part
 * @returns {object} a new outline
 * @throws {RangeError} when the block is not strictly inside the unit
 */
export function splitUnit(outline, source, unitId, block) {
  const { c, u } = locate(outline, unitId);
  const unit = outline.chapters[c].units[u];
  if (!Number.isInteger(block) || block <= unit.from || block >= unit.to) fail(`block ${block} is not inside unit "${unitId}"`);
  const [nameA, nameB] = contrastiveTitles([visibleText(source, unit.from, block), visibleText(source, block, unit.to)]);
  const head = source.blocks[block];
  const headed = head && (head.kind === 'heading' || head.kind === 'title') && wordCount(head.text) <= 16;
  const first = { ...unit, ...spanFacts(source, unit.from, block), keyphrases: nameA.keyphrases, confidence: 1, edited: true };
  const second = {
    ...unit, ...spanFacts(source, block, unit.to), keyphrases: nameB.keyphrases, confidence: 1, edited: true, titleEdited: false,
    title: headed ? head.text.replace(/\s+/g, ' ').trim() : (nameB.title || `${unit.title} (continued)`),
    titleFrom: headed ? 'heading' : 'inferred',
  };
  const units = outline.chapters[c].units;
  const chapters = outline.chapters.map((ch, ci) => (ci !== c ? ch : { ...ch, units: [...units.slice(0, u), first, second, ...units.slice(u + 1)] }));
  return settle(outline, chapters);
}

/**
 * Join a chapter with the one after it. The joined chapter keeps the first title.
 * @param {object} outline
 * @param {string} chapterId the earlier chapter
 * @returns {object} a new outline
 */
export function mergeChapters(outline, chapterId) {
  const c = chapterAt(outline, chapterId);
  if (c >= outline.chapters.length - 1) fail(`chapter "${chapterId}" is the last one`);
  const a = outline.chapters[c];
  const b = outline.chapters[c + 1];
  const joined = { ...a, units: [...a.units, ...b.units], confidence: 1, edited: true };
  return settle(outline, [...outline.chapters.slice(0, c), joined, ...outline.chapters.slice(c + 2)]);
}

/**
 * Start a new chapter at a unit. The new chapter is named after that unit.
 * @param {object} outline
 * @param {string} unitId the unit that opens the new chapter; not the first of its chapter
 * @returns {object} a new outline
 */
export function splitChapter(outline, unitId) {
  const { c, u } = locate(outline, unitId);
  if (u === 0) fail(`unit "${unitId}" already opens its chapter`);
  const ch = outline.chapters[c];
  const opener = ch.units[u];
  const first = { ...ch, units: ch.units.slice(0, u), confidence: 1, edited: true };
  const second = { ...ch, title: opener.title, titleFrom: opener.titleFrom, titleEdited: Boolean(opener.titleEdited), units: ch.units.slice(u), confidence: 1, edited: true };
  return settle(outline, [...outline.chapters.slice(0, c), first, second, ...outline.chapters.slice(c + 1)]);
}

/**
 * Counts for the confirmation screen.
 * @param {object} outline
 * @param {{ count?: number, unit?: string }} source
 * @returns {{ chapters: number, units: number, inferred: number, edited: number, sourceCount: number, sourceUnit: string, medianWords: number }}
 */
export function outlineFacts(outline, source) {
  const units = unitsOf(outline);
  return {
    chapters: outline?.chapters?.length ?? 0, units: units.length,
    inferred: units.filter((u) => originOf(u) === 'inferred').length, edited: units.filter((u) => u.edited).length,
    sourceCount: Number(source?.count) || 0, sourceUnit: source?.unit === 'slide' ? 'slide' : 'page',
    medianWords: Math.round(outline?.stats?.medianUnitWords ?? 0),
  };
}

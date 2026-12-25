// Claim anchors: a quote counts only if it is literally in the cited block of the document.
// The test folds whitespace and nothing else; case and punctuation must match. When a quote
// fails, a deterministic repair is offered if the same words can be found by a looser comparison
// (case, typographic quotes and dashes, soft hyphens): the repair replaces the quote with the
// document's own characters, so what is stored is always a true substring.

import { faultAt } from './shape.js';
import { LIMITS } from './schema.js';
import { tokenize, isContent, stem, isIdeograph, UNMAPPED } from '../util/text.js';

/** Collapse every run of whitespace to one space and trim. */
export const fold = (text) => String(text).replace(/\s+/g, ' ').trim();

const LOOSE_MAP = new Map([['‘', "'"], ['’', "'"], ['‚', "'"], ['“', '"'], ['”', '"'], ['„', '"'], ['«', '"'], ['»', '"'], ['–', '-'], ['—', '-'], ['−', '-'], ['‐', '-'], ['‑', '-'], ['ё', 'е']]);
const DROPPED = /[­​-‍﻿]/;

/** Looser form of folded text, with a map from each kept character back to its source index. */
function loosen(folded) {
  let text = '';
  const back = [];
  for (let i = 0; i < folded.length; i += 1) {
    const ch = folded[i];
    if (DROPPED.test(ch)) continue;
    const low = ch.toLowerCase();
    const out = LOOSE_MAP.get(low) ?? low;
    for (const piece of out) { text += piece; back.push(i); }
  }
  return { text, back };
}

/**
 * Find the document's own wording for a quote that does not match exactly.
 * @param {string} blockText
 * @param {string} quote
 * @returns {string | null} an exact substring of the folded block text, or null
 */
export function recoverQuote(blockText, quote) {
  const folded = fold(blockText);
  const wanted = loosen(fold(quote).replace(/^[\s"'«»“”„….]+|[\s"'«»“”„…]+$|\.{3}$/g, '')).text;
  if (wanted.length < LIMITS.quoteMinChars) return null;
  const hay = loosen(folded);
  const at = hay.text.indexOf(wanted);
  if (at < 0) return null;
  return folded.slice(hay.back[at], hay.back[at + wanted.length - 1] + 1);
}

/** Is `quote` literally inside `blockText`, whitespace aside? */
export const quoteIn = (blockText, quote) => fold(quote) !== '' && fold(blockText).includes(fold(quote));

const WORD_CHAR = /[\p{L}\p{N}]/u;
/** Two neighbouring characters of one word: letters or digits, neither a Han or kana character (each of those is a word by itself). */
const joined = (a, b) => WORD_CHAR.test(a) && WORD_CHAR.test(b) && !isIdeograph(a) && !isIdeograph(b);

/** Does some occurrence of the quote in the block begin and end at word edges? */
function wholeWords(blockText, quote) {
  for (let at = blockText.indexOf(quote); at >= 0; at = blockText.indexOf(quote, at + 1)) {
    const end = at + quote.length;
    const cutsStart = at > 0 && joined(blockText[at - 1], quote[0]);
    const cutsEnd = end < blockText.length && joined(quote[quote.length - 1], blockText[end]);
    if (!cutsStart && !cutsEnd) return true;
  }
  return false;
}

/** Content stems and numbers of some text: what a claim and its quote can have in common. */
function terms(text) {
  const out = new Set(tokenize(text).filter(isContent).map((t) => stem(t)));
  for (const n of String(text).match(/\d+(?:[.,]\d+)?/g) ?? []) out.add(n.replace(',', '.'));
  return out;
}

/**
 * A claim must be about what it quotes. No dictionary can judge entailment, so the test is the
 * weakest one that still means something: the claim and the quote share at least two terms
 * (content-word stems or numbers), or one when the claim has no more than three.
 * @param {string} claimText
 * @param {string} quote
 * @returns {boolean}
 */
export function related(claimText, quote) {
  const a = terms(claimText);
  const b = terms(quote);
  if (a.size === 0) return true; // nothing to compare ("Yes." is caught by other rules)
  let shared = 0;
  for (const t of a) if (b.has(t)) shared += 1;
  return shared >= (a.size <= 3 ? 1 : 2);
}

function findBlock(source, index) {
  const blocks = Array.isArray(source?.blocks) ? source.blocks : [];
  return blocks.find((b) => b?.i === index) ?? (blocks[index]?.i === undefined ? blocks[index] : undefined);
}

/** Look for the quote anywhere in the document: exact first, then loose. */
function relocate(source, quote, skipIndex) {
  const blocks = (Array.isArray(source?.blocks) ? source.blocks : []).filter((b) => b && typeof b.text === 'string' && b.i !== skipIndex);
  const exact = blocks.find((b) => quoteIn(b.text, quote));
  if (exact) return { block: exact, quote: fold(quote) };
  for (const b of blocks) { const found = recoverQuote(b.text, quote); if (found) return { block: b, quote: found }; }
  return null;
}

/**
 * Check one claim's anchor against the document.
 * @param {object} claim
 * @param {(string|number)[]} at path segments of the claim
 * @param {object} source SourceDoc
 * @param {import('./shape.js').Fault[]} faults
 */
export function checkAnchor(claim, at, source, faults) {
  const { anchor } = claim;
  const here = [...at, 'anchor'];
  if (typeof anchor.quote !== 'string' || !Number.isInteger(anchor.block)) return; // shape faults already say so
  if (anchor.quote.includes(UNMAPPED)) {
    faults.push(faultAt([...here, 'quote'], 'quote-unreadable', `Claim "${claim.id}" quotes a passage with a symbol the file gives no character for (shown as ${UNMAPPED}); such a passage is not the document's exact words, so quote a sentence without it or mark the claim basis "author"`));
    return;
  }
  if (fold(anchor.quote).length < LIMITS.quoteMinChars) { faults.push(faultAt([...here, 'quote'], 'quote-short', `A quote needs at least ${LIMITS.quoteMinChars} characters to identify a passage; got ${JSON.stringify(fold(anchor.quote))}`)); return; }
  const block = findBlock(source, anchor.block);
  const moved = (found) => ({ op: 'set', at: here, value: { block: found.block.i, loc: found.block.loc, quote: found.quote } });
  if (!block || typeof block.text !== 'string') {
    const found = relocate(source, anchor.quote, undefined);
    faults.push(faultAt([...here, 'block'], 'anchor-block', `Claim "${claim.id}" cites block ${anchor.block}, which the document does not have${found ? `; the quote is in block ${found.block.i}` : ''}`, found ? moved(found) : undefined));
    return;
  }
  if (!quoteIn(block.text, anchor.quote)) {
    const local = recoverQuote(block.text, anchor.quote);
    const found = local ? { block, quote: local } : relocate(source, anchor.quote, block.i);
    const hint = local ? 'the block has the same words with different case or punctuation' : found ? `the quote is in block ${found.block.i}` : 'it is not anywhere in the document';
    faults.push(faultAt([...here, 'quote'], 'quote-mismatch', `Claim "${claim.id}": the quote is not in block ${anchor.block} character for character; ${hint}`, found ? moved(found) : undefined));
    return;
  }
  if (block.kind === 'heading' || block.kind === 'title') {
    faults.push(faultAt([...here, 'block'], 'anchor-kind', `Claim "${claim.id}" quotes block ${anchor.block}, which is a ${block.kind}; a heading names a topic and states nothing, so quote the sentence that makes the claim`));
    return;
  }
  if (!wholeWords(fold(block.text), fold(anchor.quote))) {
    faults.push(faultAt([...here, 'quote'], 'quote-partial', `Claim "${claim.id}": the quote starts or ends in the middle of a word of block ${anchor.block}; quote whole words`));
    return;
  }
  if (typeof claim.text === 'string' && !related(claim.text, anchor.quote)) {
    faults.push(faultAt([...at, 'text'], 'claim-unrelated', `Claim "${claim.id}" says ${JSON.stringify(fold(claim.text))} but its quote ${JSON.stringify(fold(anchor.quote))} has too little in common with it (a claim and its quote share at least two terms, or one when the claim is very short); quote the passage that states the claim, or mark the claim basis "author"`));
    return;
  }
  if (block.loc !== undefined && anchor.loc !== block.loc) {
    faults.push(faultAt([...here, 'loc'], 'anchor-loc', `Claim "${claim.id}" gives loc ${JSON.stringify(anchor.loc)}, but block ${anchor.block} is at ${JSON.stringify(block.loc)}`, { op: 'set', at: [...here, 'loc'], value: block.loc }));
  }
}

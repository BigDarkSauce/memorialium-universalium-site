// SourceDoc -> Outline (SPEC section 3, research note 08 B2-B3).
// One boundary score per gap: noisy-OR over evidence channels times anti-evidence. Boundaries are
// chosen by a dynamic program with a size prior learned from the document. Chapters come from
// running the same procedure over the units. There is no fallback chain and no page or slide
// window: a gap without evidence scores 0 whether or not a page ends there.
//
// Additive field of mu-outline/1 (absent on everything that is taught):
//   unit.role, chapter.role: "front" | "back"
// A unit with a role is front or back matter: names and addresses under a title, acknowledgements,
// references, bibliography, index, glossary, exercises (see matter.js). It keeps its place, id,
// block range and title in the outline, but no lesson should be authored for it and a course map
// should not count it. A chapter has the role when every unit in it has that role. In prose,
// matter is always a unit of its own and is never cut for length. A deck is not cut by force: a
// unit of a deck has a role only when all of its slides are course administration ("front") or
// closing slides such as "Questions?" and "References" ("back").
import { buildAtoms } from './atoms.js';
import { matter, deckMatter, cutAroundMatter } from './matter.js';
import { proseChannels, channel } from './channels.js';
import { deckChannels } from './deck-channels.js';
import { prepare, windowTokens, gapSimilarity, depthScores, lexicalEvidence, consensusCuts, levelEvidence } from './lexical.js';
import { fuse, noisyOr, targetSize, selectBoundaries, THETA } from './select.js';
import { assemble, emptyOutline } from './assemble.js';
import { median, sum, clamp01, round2 } from './num.js';

const MIN_ATOMS_FOR_LEXICAL = 6;
const MIN_TOKENS_FOR_LEXICAL = 120;
const RELIABLE_WINDOW = 30;       // content tokens per window at which the lexical channel is trusted
const MIN_UNITS_FOR_CHAPTERS = 3;
const MIN_UNITS_FOR_UNIT_COHESION = 8;
const MIN_STRUCTURE_TO_JUDGE = 3;  // structural boundaries needed before structure can vouch for vocabulary
const LOCATOR_PRIORS = [2, 3];   // two strengths of the per-segment prior; agreement is stronger evidence
const PARTIAL_AGREEMENT = 0.6;
const CONFIRMED_SHARE = 0.75;     // mean strength of the locator's proposals at which vocabulary is fully trusted
const SUPPORT_ONLY = 0.6;         // weight of vocabulary at chapter level where structure marks the chapters (0.75 * 0.6 < theta)
const FLAT_SHARE = 0.8;           // share of unit boundaries marked by the document above which its structure is taken as given

/**
 * @typedef {object} SegmentOptions
 * @property {number} [theta] score above which a gap is worth cutting (default 0.5)
 * @property {number} [alpha] strength of the size prior (default 0.3)
 * @property {number} [ceiling] most content tokens in one unit when the document gives no size signal
 * @property {string[]} [disable] channel names to switch off (ablation)
 */

/**
 * The lexical channel. Where: the gaps a description-length segmentation chooses (full evidence
 * when two prior strengths agree, less when only one does). Whether: the absolute level of the
 * cosine between the token windows on either side, so that a document about one subject, whose
 * neighbouring windows always share vocabulary, is not cut at its ripples.
 */
function lexicalChannel(prep, gaps) {
  const ch = channel('lexical', gaps);
  const total = sum(prep.len);
  if (prep.len.length < MIN_ATOMS_FOR_LEXICAL || total < MIN_TOKENS_FOR_LEXICAL) return { ...ch, r: 0 };
  const K = windowTokens(prep.len);
  const sims = gapSimilarity(prep.content, prep.idf, K);
  const votes = consensusCuts(prep.content, sims, LOCATOR_PRIORS);
  let before = 0;
  const proposed = [];
  const e = sims.map((sim, g) => {
    before += prep.len[g];
    const n = votes.get(g) ?? 0;
    if (!n || Math.min(before, total - before) < K / 2) return 0;
    const strength = (n === LOCATOR_PRIORS.length ? 1 : PARTIAL_AGREEMENT) * levelEvidence(sim);
    proposed.push(strength);
    return strength;
  });
  // The locator proposes cuts in any text, homogeneous or not. Where most of what it proposes
  // fails the level test, the text does not change subject, and the one proposal that passes is a
  // ripple like the others. `selfTrust` is how far the channel's own proposals are confirmed; it
  // is its reliability in a document with no structure to judge it by (see reconcile).
  const selfTrust = proposed.length ? clamp01(sum(proposed) / proposed.length / CONFIRMED_SHARE) : 1;
  return { ...ch, e, r: clamp01(Math.min(K, total / 4) / RELIABLE_WINDOW), selfTrust };
}

/**
 * Reconcile the lexical channel with the structure of this document. Vocabulary locates a boundary
 * to within a paragraph or so, structure locates it exactly: lexical evidence next to a structural
 * boundary is the same boundary and is moved onto it. Where the document has enough structure to
 * judge by, the reliability of the lexical channel is the share of its boundaries that structure
 * confirms (never below one half): a valley inside a labelled section then needs support. Where
 * it has not, the channel is trusted as far as its own proposals pass the level test.
 */
function reconcile(lexical, structural, theta) {
  const strong = structural.map((v) => v >= theta);
  const e = [...lexical.e];
  for (let g = 0; g < e.length; g++) {
    if (!e[g] || strong[g]) continue;
    const to = strong[g - 1] ? g - 1 : strong[g + 1] ? g + 1 : -1;
    if (to < 0) continue;
    e[to] = Math.max(e[to], e[g]);
    e[g] = 0;
  }
  if (strong.filter(Boolean).length < MIN_STRUCTURE_TO_JUDGE) return { ...lexical, e, r: lexical.r * (lexical.selfTrust ?? 1) };
  const claimed = e.map((v, g) => (v >= 0.5 ? g : -1)).filter((g) => g >= 0);
  const confirmed = claimed.filter((g) => strong[g]).length;
  const agreement = claimed.length ? Math.max(0.5, confirmed / claimed.length) : 1;
  return { ...lexical, e, r: lexical.r * agreement };
}

/** Cohesion between neighbouring units under unit-level idf: what is left is chapter vocabulary. */
function unitCohesion(unitStems) {
  if (unitStems.length < MIN_UNITS_FOR_UNIT_COHESION) return unitStems.slice(1).map(() => 0);
  const prep = prepare(unitStems, { unitIdf: true });
  const K = Math.max(1, 2 * Math.round(median(prep.len)));
  return lexicalEvidence(depthScores(gapSimilarity(prep.content, prep.idf, K)));
}

/**
 * Structural evidence that a gap opens a chapter: top-level evidence in a channel that also has
 * deeper levels, or evidence from a channel that is chapter-level by nature (sections, running heads).
 */
function chapterEvidence(positive, negative, gaps) {
  const deeper = new Map(positive.map((c) => [c.name, c.level.some((l) => l > 1)]));
  const top = (c, g) => c.name !== 'lexical' && c.level[g] === 1 && (c.chapter === true || deeper.get(c.name));
  return fuse(positive, negative, gaps, top);
}

/**
 * Chapter boundaries among the unit boundaries: the same fusion and the same dynamic program, with
 * units as atoms, over the chapter evidence of every unit boundary. When every unit boundary
 * carries such evidence the document is flat: one chapter.
 */
function chapterLevel(prep, cuts, positive, structural, opts, marks = null) {
  const none = { chapterCuts: [], p1: cuts.map(() => 0) };
  if (cuts.length + 1 < MIN_UNITS_FOR_CHAPTERS) return none;
  const starts = [0, ...cuts.map((g) => g + 1), prep.content.length];
  const unitStems = starts.slice(0, -1).map((s, i) => prep.content.slice(s, starts[i + 1]).flat());
  if (cuts.every((g) => structural[g] >= opts.theta)) return none;
  // Prose whose units are its own headings, all of one standing, has sections and no chapters:
  // grouping them by vocabulary would invent a level the author did not write.
  const headed = marks ? cuts.filter((g) => marks[g] >= opts.theta).length : 0;
  if (headed >= FLAT_SHARE * cuts.length && !cuts.some((g) => structural[g] >= opts.theta)) return none;
  const lexical = positive.find((c) => c.name === 'lexical');
  const cohesion = lexical.r > 0 ? unitCohesion(unitStems) : cuts.map(() => 0);
  // A document that marks its chapters is believed: vocabulary may then support a chapter boundary
  // but not create one. Only a document without chapter marks is divided by vocabulary alone.
  const marked = cuts.some((g) => structural[g] >= opts.theta);
  const trust = marked ? SUPPORT_ONLY : 1;
  const p1 = cuts.map((g, i) => noisyOr([structural[g], lexical.w * trust * cohesion[i]]));
  if (!p1.some((v) => v >= opts.theta)) return { chapterCuts: [], p1 };
  const unitLen = unitStems.map((u) => Math.max(1, u.length));
  const T1 = targetSize(p1, unitLen, { theta: opts.theta, ceiling: Infinity, floor: 0 });
  // The size prior removes sliver chapters; it never splits a long chapter where nothing marks a boundary.
  const eligible = p1.map((v) => (v >= opts.theta ? v : -Infinity));
  return { chapterCuts: selectBoundaries(eligible, unitLen, T1, { ...opts, ceiling: Infinity, rank: null }), p1 };
}

function firedSignals(positive, negative) {
  const names = [];
  for (const c of positive) if (c.r > 0 && c.e.some((e) => e > 0)) names.push(c.name);
  for (const n of negative) if (n.a.some((a) => a > 0)) names.push(n.name);
  return names;
}

/**
 * Segment a document and keep the working: atoms, the per-gap score with its channel breakdown,
 * the learned target size. The app shows this when a learner asks why a boundary is where it is.
 * @param {import('../ingest/common.js').SourceDoc} doc
 * @param {SegmentOptions} [options]
 * @returns {{ outline: object, atoms: import('./atoms.js').Atom[], gaps: Array<{ p: number, cut: boolean, chapter: boolean, evidence: Record<string, number>, anti: Record<string, number> }>, target: number }}
 */
export function analyse(doc, options = {}) {
  if (!doc || !Array.isArray(doc.blocks)) throw new TypeError('segment: expected a SourceDoc (mu-source/1)');
  const opts = { theta: THETA, ...options };
  const { atoms, deck } = buildAtoms(doc);
  if (!atoms.length) return { outline: emptyOutline(), atoms, gaps: [], target: 0 };
  const gapCount = atoms.length - 1;
  const structure = deck ? deckChannels(doc, atoms) : proseChannels(doc, atoms);
  const prep = prepare(atoms.map((a) => a.stems));
  const off = new Set(opts.disable ?? []);
  const negative = structure.negative.filter((n) => !off.has(n.name));
  const structural = structure.positive.map((c) => (off.has(c.name) ? { ...c, r: 0 } : c));
  const marks = fuse(structural, negative, gapCount);
  const lexical = off.has('lexical') ? { ...channel('lexical', gapCount), r: 0 } : reconcile(lexicalChannel(prep, gapCount), marks, opts.theta);
  const positive = [...structural, lexical];
  const p = fuse(positive, negative, gapCount);
  // Sizes are counted in all content tokens: the words a document repeats everywhere are dropped for
  // comparing vocabulary, but a long text on one subject is still long.
  const len = atoms.map((a) => Math.max(1, a.stems.length));
  // A slide carries more than its words (pictures, speech), so the floor on unit size is for prose only.
  const target = targetSize(p, len, deck ? { ...opts, floor: 0 } : opts);
  const standing = chapterEvidence(positive, negative, gapCount);
  // Front and back matter that a heading declares is cut off exactly and never cut inside; the
  // taught text between is segmented on its own evidence.
  // A deck is never cut by force: its slides of administration and its closing slides are only flagged.
  const parts = deck ? { role: deckMatter(atoms, structure.roles), zone: null } : matter(doc, atoms);
  const choose = (from, to) => selectBoundaries(p.slice(from, to - 1), len.slice(from, to), target, { ...opts, rank: standing.slice(from, to - 1) }).map((g) => g + from);
  const cuts = parts.zone ? cutAroundMatter(parts.zone, choose) : choose(0, atoms.length);
  const { chapterCuts, p1 } = chapterLevel(prep, cuts, positive, standing, opts, deck ? null : marks);
  const outline = assemble({ doc, atoms, labels: structure.labels, roles: structure.roles, cuts, chapterCuts, p, p1, signals: firedSignals(positive, negative), standing, matter: parts.role });
  const cutSet = new Set(cuts), chapterSet = new Set(chapterCuts.map((i) => cuts[i]));
  const gaps = p.map((score, g) => ({
    p: round2(score), cut: cutSet.has(g), chapter: chapterSet.has(g),
    evidence: Object.fromEntries(positive.filter((c) => c.r > 0 && c.e[g] > 0).map((c) => [c.name, round2(c.w * c.r * c.e[g])])),
    anti: Object.fromEntries(negative.filter((n) => n.a[g] > 0).map((n) => [n.name, round2(n.v * n.a[g])])),
  }));
  return { outline, atoms, gaps, target };
}

/**
 * Segment a document into chapters and units.
 * @param {import('../ingest/common.js').SourceDoc} doc
 * @param {SegmentOptions} [options]
 * @returns {object} mu-outline/1: { format, chapters:[{ id, title, titleFrom, from, to, locs, confidence, units:[...] }], stats, signals }
 */
export function segment(doc, options = {}) {
  return analyse(doc, options).outline;
}

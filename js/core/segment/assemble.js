// Turn chosen boundaries into the Outline: block ranges, locations, titles, key phrases, confidence.
import { median, round2 } from './num.js';
import { contrastiveTitles, normTitle } from './titles.js';
import { sharedRole } from './matter.js';

export const OUTLINE_FORMAT = 'mu-outline/1';

const UNIT_SOURCES = ['outline', 'contents', 'heading', 'section'];
const CHAPTER_SOURCES = ['section', 'outline', 'contents', 'heading'];
const OPENING_SHARE = 0.25;       // share of a chapter within which its name may still appear
const MAX_JOINED = 3;             // most section names in the title of a unit that merges sections
const RECAP_TAIL = /\s*[:–—-]\s*(?:summary|recap|review|conclusions?|demo time|итоги|выводы)\s*$/iu;
const STANDING = 0.5;           // chapter evidence at a gap that lets the label after it name a chapter

function pick(labels, order, deepest) {
  if (!labels?.length) return null;
  const ranked = [...labels].sort((a, b) => (deepest ? b.level - a.level : a.level - b.level) || order.indexOf(a.from) - order.indexOf(b.from));
  return ranked[0];
}

/**
 * The label that names a unit: the deepest label at its opening that still covers everything in it.
 * A unit that opens with "2 Regulation" and "2.1 Cyclins" is "Cyclins" when it ends before 2.2,
 * and "Regulation" when it also holds 2.2 and 2.3.
 */
function unitLabel(labels, span, at, deck = false) {
  const own = labels[at];
  if (!own?.length) return null;
  // In a deck every slide has a title: the unit goes by the title of the slide that opens it.
  if (deck) return pick(own, UNIT_SOURCES, true);
  const inner = new Map();
  for (let k = at + 1; k < span[1]; k++) for (const l of labels[k] ?? []) inner.set(l.from, Math.min(inner.get(l.from) ?? Infinity, l.level));
  const covering = own.filter((l) => l.level < (inner.get(l.from) ?? Infinity));
  if (covering.length) return pick(covering, UNIT_SOURCES, true);
  // No label covers the unit: it holds sections of equal standing, and is named by all of them.
  const first = pick(own, UNIT_SOURCES, false);
  const names = [display(first)];
  for (let k = at + 1; k < span[1]; k++) {
    for (const l of labels[k] ?? []) if (l.from === first.from && l.level === first.level && !names.includes(display(l))) names.push(display(l));
  }
  if (names.length === 1) return first;
  return { ...first, title: names.length > MAX_JOINED ? `${names.slice(0, MAX_JOINED).join(' / ')} / …` : names.join(' / '), joined: true };
}

/**
 * The label that names a chapter: the top-level label closest to its text. A chapter may open with
 * matter that belongs to no chapter (a title page, the heading of a part and a few lines under it);
 * the name is then the last top-level label met before a quarter of the chapter has been read.
 * Where several labels are stacked ("Part III" over "Chapter 8"), the lowest one names the chapter.
 */
function chapterLabel(labels, atoms, span, roles, standing) {
  const first = anchor(span, roles);
  const top = (k) => (labels[k] ?? []).filter((l) => l.level <= 1);
  let found = top(first);
  if (!roles) {
    let total = 0, before = 0;
    for (let k = span[0]; k < span[1]; k++) total += atoms[k].words;
    for (let k = span[0]; k < span[1] && before < OPENING_SHARE * total; k++) {
      if (k > first && (standing[k - 1] ?? 0) >= STANDING && top(k).length) found = top(k);
      before += atoms[k].words;
    }
  }
  if (!found.length) return null;
  const last = Math.max(...found.map((l) => l.block ?? 0));
  return pick(found.filter((l) => (l.block ?? 0) === last), CHAPTER_SOURCES, false);
}

/** The atom of a span whose labels name it: in a deck, the first slide after title and agenda slides. */
function anchor(span, roles) {
  if (!roles) return span[0];
  for (let k = span[0]; k < span[1]; k++) if (!roles[k].front && !roles[k].agenda) return k;
  return span[0];
}

/**
 * Where a unit of prose is named: its first atom, or, when that carries no label (a line of
 * citation above the title, a note before the heading), the first labelled atom in its opening.
 */
function opening(labels, atoms, span, roles) {
  const first = anchor(span, roles);
  if (roles) {
    // A deck: when the opening slide has a title that is no heading (a sentence, or a bare prompt
    // over a picture), the unit goes by the first slide in it that has one; a section mark on the
    // opening slide names the chapter, not the unit. An untitled opening slide borrows nothing:
    // the unit is then named from its text.
    const headed = (k) => (labels[k] ?? []).some((l) => l.from === 'heading');
    if (headed(first) || !atoms[first].title) return first;
    for (let k = first + 1; k < span[1]; k++) if (headed(k)) return k;
    return first;
  }
  if (labels[first]?.length) return first;
  let total = 0, before = 0;
  for (let k = span[0]; k < span[1]; k++) total += atoms[k].words;
  for (let k = span[0]; k < span[1] && before < OPENING_SHARE * total; k++) {
    if (labels[k]?.length) return k;
    before += atoms[k].words;
  }
  return first;
}

function spanText(doc, atoms, [a, b]) {
  const parts = [];
  for (let i = atoms[a].from; i < atoms[b - 1].to; i++) {
    const block = doc.blocks[i];
    // Speaker notes and, in a deck, the alternative text of pictures are not what the unit says.
    if (!block.hidden && block.kind !== 'note' && !(doc.unit === 'slide' && block.kind === 'caption')) parts.push(block.text);
  }
  return parts.join('\n');
}

function edgeConfidence(scores, left, right) {
  const at = (g) => (g < 0 || g >= scores.length ? 1 : scores[g]);
  return round2((at(left) + at(right)) / 2);
}

/** A label title cleaned for display: continuation markers and counters removed. */
function display(label) {
  return label.from === 'heading' && !label.joined ? normTitle(label.title).text : label.title;
}

/**
 * The title of a document that is one chapter: its title line, the title slide of a deck, or the
 * title in the file's metadata (reported as "outline": it is the file's own navigation data).
 */
function wholeDocumentLabel(doc, atoms, roles) {
  const head = atoms[0].heads.find((h) => h.kind === 'title');
  if (head && (!roles || roles[0].front)) return { from: 'heading', title: head.text, level: 0 };
  return doc.meta?.title ? { from: 'outline', title: doc.meta.title, level: 0 } : null;
}

/**
 * Build the Outline.
 * @param {object} args
 * @param {import('../ingest/common.js').SourceDoc} args.doc
 * @param {import('./atoms.js').Atom[]} args.atoms
 * @param {import('./channels.js').Label[][]} args.labels
 * @param {object[]|undefined} args.roles slide roles (decks)
 * @param {number[]} args.cuts chosen unit gaps (atom gap indices, ascending)
 * @param {number[]} args.chapterCuts indices into `cuts` that are also chapter boundaries
 * @param {number[]} args.p fused unit score per atom gap
 * @param {number[]} args.p1 chapter score per entry of `cuts`
 * @param {string[]} args.signals
 * @param {number[]} [args.standing] chapter evidence per atom gap
 * @param {Array<""|"front"|"back">} [args.matter] front or back matter per atom (prose)
 * @returns {object} mu-outline/1
 */
export function assemble({ doc, atoms, labels, roles, cuts, chapterCuts, p, p1, signals, standing, matter }) {
  const starts = [0, ...cuts.map((g) => g + 1)];
  const spans = starts.map((s, i) => [s, starts[i + 1] ?? atoms.length]);
  const inferredUnits = contrastiveTitles(spans.map((s) => spanText(doc, atoms, s)));
  const whole = wholeDocumentLabel(doc, atoms, roles);
  const labelled = labels.some((l) => l?.length);  // a document without a single label has no lead: every unit is named from its text
  let running = null;             // the last label met, and how many units it has named
  const units = spans.map((span, u) => {
    // Text before the first heading of a document is its lead: it goes by the document's title.
    const at = opening(labels, atoms, span, roles);
    const found = unitLabel(labels, span, at, !!roles) ?? unitLabel(labels, span, span[0], !!roles) ?? (u === 0 && !roles && labelled ? whole : null);
    // A name borrowed from a later slide of the unit: "K-Nearest Neighbors: Summary" names the unit by its subject.
    const own = found && roles && at !== anchor(span, roles) ? { ...found, title: found.title.replace(RECAP_TAIL, '') || found.title } : found;
    running = own ? { label: own, parts: 1 } : running && { ...running, parts: running.parts + 1 };
    // A unit that opens without a heading is still under the last one: it is that heading, continued.
    const continued = !own && running && !roles ? `${display(running.label)} (${doc.lang === 'ru' ? 'часть' : 'part'} ${running.parts})` : '';
    const words = atoms.slice(span[0], span[1]).reduce((s, a) => s + a.words, 0);
    const role = matter ? sharedRole(matter.slice(span[0], span[1])) : '';
    return {
      title: own ? display(own) : continued || inferredUnits[u].title || `${doc.unit === 'slide' ? 'Slides' : 'Part'} ${u + 1}`,
      titleFrom: own ? own.from : continued ? running.label.from : 'inferred',
      from: atoms[span[0]].from, to: atoms[span[1] - 1].to,
      locs: [atoms[span[0]].loc, atoms[span[1] - 1].lastLoc],
      words, keyphrases: inferredUnits[u].keyphrases,
      confidence: edgeConfidence(p, cuts[u - 1] ?? -1, cuts[u] ?? p.length),
      ...(role ? { role } : {}),
      span,
    };
  });

  const chapterStarts = [0, ...chapterCuts.map((i) => i + 1)];
  const groups = chapterStarts.map((s, i) => [s, chapterStarts[i + 1] ?? units.length]);
  const inferredChapters = contrastiveTitles(groups.map(([a, b]) => spanText(doc, atoms, [units[a].span[0], units[b - 1].span[1]])));
  const chapters = groups.map(([a, b], c) => {
    const span = [units[a].span[0], units[b - 1].span[1]];
    // The first chapter of prose, or of a deck that opens with a title slide, goes by the document's title.
    const opener = c === 0 && (!roles || whole?.from === 'heading') ? whole : null;
    // A chapter that no label names goes by the unit that opens it (the first that is taught), when
    // that unit has a name of its own: a phrase picked from inside its slides ("Toll booth" for a
    // part on packet delay) says less than where the chapter begins.
    const first = units.slice(a, b).find((unit) => !unit.role) ?? units[a];
    const byUnit = first.titleFrom !== 'inferred' ? { from: first.titleFrom, title: first.title, joined: true } : null;
    const label = (groups.length === 1 ? whole : null) ?? chapterLabel(labels, atoms, span, roles, standing ?? []) ?? opener ?? byUnit;
    const role = sharedRole(units.slice(a, b).map((unit) => unit.role ?? ''));
    return {
      id: `c${c + 1}`,
      title: label ? display(label) : inferredChapters[c].title || `Chapter ${c + 1}`,
      titleFrom: label ? label.from : 'inferred',
      from: units[a].from, to: units[b - 1].to,
      locs: [units[a].locs[0], units[b - 1].locs[1]],
      confidence: edgeConfidence(p1, chapterCuts[c - 1] ?? -1, chapterCuts[c] ?? p1.length),
      ...(role ? { role } : {}),
      units: units.slice(a, b).map(({ span: _span, ...unit }, u) => ({ id: `c${c + 1}.u${u + 1}`, ...unit })),
    };
  });
  return {
    format: OUTLINE_FORMAT,
    chapters,
    stats: { atoms: atoms.length, medianUnitWords: median(units.map((u) => u.words)) },
    signals,
  };
}

/** The Outline of a document with nothing to segment. */
export function emptyOutline() {
  return { format: OUTLINE_FORMAT, chapters: [], stats: { atoms: 0, medianUnitWords: 0 }, signals: [] };
}

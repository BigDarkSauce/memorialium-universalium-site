// Evidence channels for prose documents. Every channel scores every gap (gap g lies between atom g
// and atom g+1) with e in 0..1 and may hint a level; anti-evidence channels lower the fused score.
// Weights are how often that kind of evidence alone is right; only certain evidence clears 0.5 alone.
import { endsSentence } from '../util/text.js';
import { median, clamp01 } from './num.js';
import { outlineIsPerPage } from './atoms.js';
import { stripNumbering } from './titles.js';

/**
 * @typedef {object} Channel
 * @property {string} name
 * @property {number} w weight
 * @property {number} r per-document reliability 0..1
 * @property {number[]} e evidence per gap
 * @property {number[]} level level hint per gap (0 = none, 1 = top)
 * @property {boolean} [chapter] evidence of this channel is chapter-level by nature
 *
 * @typedef {object} Anti
 * @property {string} name
 * @property {number} v weight
 * @property {number[]} a anti-evidence per gap
 *
 * @typedef {{ from: "outline"|"heading"|"contents"|"section", title: string, level: number }} Label
 */

export const WEIGHTS = Object.freeze({
  outline: 0.95, contents: 0.9, numbered: 0.85, typography: 0.8, 'running-head': 0.6, lexical: 0.75, space: 0.3, cue: 0.3,
  section: 0.95, layout: 0.85, divider: 0.7, agenda: 0.85, 'title-run': 0.6, closing: 0.6,
});
export const ANTI_WEIGHTS = Object.freeze({
  'mid-sentence': 0.8, 'inside-list': 0.8, 'same-title': 0.9, continued: 0.95, untitled: 0.7, 'front-matter': 0.9, 'closing-slide': 0.9,
});

const NUMBERED = /^\s*(?:(?:chapter|part|section|lecture|unit|module|appendix|глава|часть|раздел|лекция|тема|приложение)\s+(\d+)|§\s*(\d+(?:\.\d+){0,3})|(\d+(?:\.\d+){0,3})[.)]?\s+\p{L})/iu;
const BRACKET_NUMBER = /^\s*\((\d{1,2})\)\s+\p{L}/u;
const BARE_NUMBER =/^\s*(?:chapter|part|section|lecture|unit|module|appendix|глава|часть|раздел|лекция|тема|приложение)\s+(?:\d+|[IVXLC]+|[A-Z])\s*[.:]?\s*$/iu;
const OPENING_CUE =/^(?:in this (?:chapter|section|lecture|part)|we now turn|next,|now (?:we|let us)|let us now|so far|теперь|рассмотрим|перейд[её]м|далее|в этой (?:главе|части|лекции)|обратимся)/iu;
const CLOSING_CUE = /^(?:in summary|to summari[sz]e|to sum up|in conclusion|summary|итак,|итоги|выводы|подвед[её]м итог|в заключение)/iu;

/** A blank channel for `gaps` gaps. */
export function channel(name, gaps, extra = {}) {
  return { name, w: WEIGHTS[name], r: 1, e: new Array(gaps).fill(0), level: new Array(gaps).fill(0), ...extra };
}

/** A blank anti-evidence channel. */
export function anti(name, gaps) {
  return { name, v: ANTI_WEIGHTS[name], a: new Array(gaps).fill(0) };
}

/** Record evidence at the gap in front of atom k, keeping the strongest value and the highest level. */
export function mark(ch, k, e, level = 0) {
  if (k <= 0 || k > ch.e.length) return;
  const g = k - 1;
  if (e > ch.e[g]) ch.e[g] = e;
  if (level && (!ch.level[g] || level < ch.level[g])) ch.level[g] = level;
}

function atomOfBlock(atoms, block) {
  let lo = 0, hi = atoms.length - 1;
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    if (atoms[mid].from <= block) lo = mid; else hi = mid - 1;
  }
  return lo;
}

function addLabel(labels, k, label) {
  if (!labels[k]) labels[k] = [];
  labels[k].push(label);
}

/** Entries of the outline or of the printed contents that land on the opening of an atom. */
function navigation(name, entries, atoms, labels, gaps) {
  const ch = channel(name, gaps);
  let exact = 0;
  for (const entry of entries) {
    const k = atomOfBlock(atoms, entry.block);
    const opening = entry.block <= (atoms[k].body?.i ?? atoms[k].from);
    if (entry.exact !== false) exact++;
    if (!opening) continue;
    mark(ch, k, entry.exact === false ? 0.7 : 1, entry.level);
    addLabel(labels, k, { from: name, title: stripNumbering(entry.title), level: entry.level, block: entry.block });
  }
  return { ...ch, r: entries.length ? exact / entries.length : 0 };
}

/** Parse heading numbering into its components: "2.1 Carnot" -> [2, 1]; null when unnumbered. */
export function numbering(text) {
  const m = NUMBERED.exec(text);
  if (!m) return null;
  return (m[1] ?? m[2] ?? m[3]).split('.').map(Number);
}

function follows(prev, next) {
  if (!prev) return next[next.length - 1] <= 1 || (next.length === 1 && next[0] <= 2);
  const samePrefix = (a, b, n) => a.slice(0, n).every((v, i) => v === b[i]);
  if (next.length === prev.length) return samePrefix(prev, next, next.length - 1) && next[next.length - 1] === prev[prev.length - 1] + 1;
  if (next.length === prev.length + 1) return samePrefix(prev, next, prev.length) && next[next.length - 1] <= 1;
  if (next.length < prev.length) return samePrefix(prev, next, next.length - 1) && next[next.length - 1] === prev[next.length - 1] + 1;
  return false;
}

/**
 * Headings whose numbers continue a sequence (1, 1.1, 1.2, 2): list items and years do not.
 * A second scheme in brackets, "(1)", "(2)", counts the parts of the numbered section it restarts
 * under, one level down.
 */
function numberedHeadings(atoms, gaps) {
  const ch = channel('numbered', gaps);
  let prev = null, accepted = 0, sub = 0;
  atoms.forEach((atom, k) => {
    for (const head of atom.heads) {
      const bracket = BRACKET_NUMBER.exec(head.text);
      if (bracket) {
        const n = Number(bracket[1]);
        if (n !== sub + 1 && n !== 1) continue;
        sub = n;
        accepted++;
        mark(ch, k, 1, (prev?.length ?? 0) + 1);
        continue;
      }
      const n = numbering(head.text);
      if (!n || !follows(prev, n)) continue;
      prev = n;
      sub = 0;
      accepted++;
      mark(ch, k, 1, n.length);
    }
  });
  return { ...ch, r: accepted >= 2 ? 1 : 0.5 };
}

function typography(atoms, labels, gaps) {
  const ch = channel('typography', gaps);
  let headed = 0;
  atoms.forEach((atom, k) => {
    const heads = atom.heads.filter((h) => h.kind === 'heading');
    if (!heads.length) return;
    headed++;
    let level = 0, e = 0, carried = 0;
    heads.forEach((h, j) => {
      e = Math.max(e, h.size >= 1.2 ? 1 : 0.8);
      if (!level || h.level < level) level = h.level;
      // "Chapter 3" above "Functions" is one heading in two lines: the name is the second line.
      if (BARE_NUMBER.test(h.text) && heads[j + 1]) { carried = h.level; return; }
      addLabel(labels, k, { from: 'heading', title: stripNumbering(h.text), level: carried ? Math.min(carried, h.level) : h.level, block: h.i });
      carried = 0;
    });
    mark(ch, k, e, level);
  });
  return { ...ch, r: headed <= atoms.length * 0.5 ? 1 : 0.4 };
}

/**
 * A change of running head on page P says that a chapter began between the top of page P - 1 and
 * the top of page P. The evidence goes to the heading of the highest tier in that stretch, or to
 * the first paragraph of page P when the stretch has no heading.
 */
function runningHeads(doc, atoms, gaps) {
  const ch = channel('running-head', gaps, { chapter: true });
  // A head marked level 2 names sections on the facing page; only the chapter head is evidence here.
  for (const head of (doc.heads ?? []).filter((h) => h.level !== 2).slice(1)) {
    const last = atoms.findIndex((a) => a.loc >= head.loc);
    if (last <= 0) continue;
    let best = last, bestLevel = Infinity;
    for (let k = last; k > 0 && atoms[k].loc >= head.loc - 1; k--) {
      const level = Math.min(Infinity, ...atoms[k].heads.filter((h) => h.kind === 'heading').map((h) => h.level));
      if (level < bestLevel || (level === bestLevel && level !== Infinity)) { best = k; bestLevel = level; }
    }
    mark(ch, best, 1, 1);
  }
  return ch;
}

/** Unusually large blank space above a paragraph that has no heading (a scene break). */
function space(atoms, gaps) {
  const ch = channel('space', gaps);
  const usual = median(atoms.filter((a) => !a.heads.length && a.body?.gap > 0).map((a) => a.body.gap));
  atoms.forEach((atom, k) => {
    if (atom.heads.length || !(atom.body?.gap > 0)) return;
    mark(ch, k, clamp01((atom.body.gap - usual - 0.5) / 1));
  });
  return ch;
}

function cues(atoms, gaps) {
  const ch = channel('cue', gaps);
  atoms.forEach((atom, k) => {
    if (k === 0) return;
    if (OPENING_CUE.test(atom.body?.text ?? '') || CLOSING_CUE.test(atoms[k - 1].body?.text ?? '')) mark(ch, k, 1);
  });
  return ch;
}

function proseAnti(atoms, gaps) {
  const mid = anti('mid-sentence', gaps), list = anti('inside-list', gaps);
  for (let g = 0; g < gaps; g++) {
    const prev = atoms[g], next = atoms[g + 1];
    if (next.heads.length || !prev.tail || !next.body) continue;
    const text = prev.tail.text;
    if (!endsSentence(text) && /[\p{L}\p{N},;]$/u.test(text) && prev.tail.kind === 'para') mid.a[g] = 1;
    if (next.body.kind === 'list' && (prev.tail.kind === 'list' || /:\s*$/.test(text))) list.a[g] = 1;
  }
  return [mid, list];
}

/**
 * Structural evidence for a prose document.
 * @param {import('../ingest/common.js').SourceDoc} doc
 * @param {import('./atoms.js').Atom[]} atoms
 * @returns {{ positive: Channel[], negative: Anti[], labels: Label[][] }} labels[k] are the titles that evidence offers for atom k
 */
export function proseChannels(doc, atoms) {
  const gaps = Math.max(0, atoms.length - 1);
  const labels = [];
  const outline = outlineIsPerPage(doc) ? { ...channel('outline', gaps), r: 0 } : navigation('outline', doc.outline ?? [], atoms, labels, gaps);
  const positive = [
    outline,
    navigation('contents', doc.contents ?? [], atoms, labels, gaps),
    numberedHeadings(atoms, gaps),
    typography(atoms, labels, gaps),
    runningHeads(doc, atoms, gaps),
    space(atoms, gaps),
    cues(atoms, gaps),
  ];
  return { positive, negative: proseAnti(atoms, gaps), labels };
}

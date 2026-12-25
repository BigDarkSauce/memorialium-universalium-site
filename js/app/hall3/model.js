/**
 * The hall's room model (plan 3.14): one course on its pedestal, a chapter per lesson in its bay, each with
 * its questions' stills (from the atlas) and its state from the learner's ledger; where "Continue" goes.
 * Pure: the lessons, the atlas, the events and the clock are arguments; nothing here reads a page.
 *
 *   chaptersOf({ lessons, atlas, lang }) -> chapter[]
 *   progressOf(chapter, events, now)     -> { total, unknown, sighted, met, shown, secure, lapsed, due }
 *   continueOf(chapters, events, now)    -> { kind: 'session'|'lesson'|'start', href, chapter, question, node, due }
 *   hallModel({ lessons, atlas, events, now, lang }) -> frozen { chapters, continue, doors }
 */
import { stateOf, cardsOf, dueAt, STATES } from '../../core/learn/index.js';

/** The doors of the hall, in the order they stand and are read; `list` is the plain twin of the room. */
export const DOORS = Object.freeze([
  Object.freeze({ id: 'atlas', href: './s3.html' }),
  Object.freeze({ id: 'session', href: './session.html' }),
  Object.freeze({ id: 'capstone', href: './s4.html' }),
  Object.freeze({ id: 'run', href: './run.html' }),
  Object.freeze({ id: 'list', href: '#list' }),
]);

const list = (v) => (Array.isArray(v) ? v : []);
const textOf = (v, lang) => (typeof v === 'string' ? v : (v?.[lang] ?? v?.en ?? null));

/** The atlas still of a lesson node, by the atlas's lesson level; null when the atlas has none. */
function stillOf(atlas, lesson, node) {
  const n = list(atlas?.nodes).find((x) => x?.zoom === 'lesson' && x.lesson === lesson && x.ref === node);
  return typeof n?.still === 'string' ? n.still : null;
}

/** A chapter's own title: the atlas unit's name in the page language, else the lesson's title string. */
function titleOf(entry, atlas, lang) {
  const unit = list(atlas?.nodes).find((x) => x?.zoom === 'chapter' && x.id === entry.id && x.kind === 'unit');
  return textOf(unit?.title, lang) ?? entry.lesson.strings?.[lang]?.title ?? entry.lesson.strings?.en?.title ?? entry.id;
}

export function chaptersOf({ lessons, atlas, lang }) {
  return list(lessons).map((entry) => {
    const { lesson } = entry;
    const strings = lesson.strings?.[lang] ?? lesson.strings?.en ?? {};
    const questions = list(lesson.reason?.questions).map((q) => {
      const unit = list(atlas?.nodes).find((x) => x?.zoom === 'chapter' && x.id === `${entry.id}/${q.id}`);
      return Object.freeze({
        id: q.id,
        title: textOf(unit?.title, lang) ?? strings[`${q.id}.label`] ?? q.id,
        still: stillOf(atlas, entry.id, q.answerNode),
        href: `${entry.page}?q=${encodeURIComponent(q.id)}`,
      });
    });
    const nodes = list(lesson.reason?.nodes).map((n) => Object.freeze({ id: n.id, question: n.question }));
    return Object.freeze({
      id: entry.id, page: entry.page, capstone: entry.capstone ?? null,
      title: titleOf(entry, atlas, lang), questions: Object.freeze(questions), nodes: Object.freeze(nodes),
    });
  });
}

/** Cards of a lesson that are due at `now` (a card never reviewed is not due: it is new). */
function dueIn(cards, lessonId, now) {
  let due = 0;
  for (const [key, card] of cards) {
    if (!key.startsWith(`${lessonId}/`)) continue;
    const at = dueAt(card);
    if (at !== null && at <= now) due += 1;
  }
  return due;
}

export function progressOf(chapter, events, now, cards = cardsOf(events)) {
  const counts = Object.fromEntries(STATES.map((s) => [s, 0]));
  let lapsed = 0;
  for (const n of chapter.nodes) {
    const s = stateOf(events, { kind: 'node', id: n.id, lesson: chapter.id }, now);
    counts[s.state] += 1;
    if (s.lapsed) lapsed += 1;
  }
  return Object.freeze({ total: chapter.nodes.length, ...counts, lapsed, due: dueIn(cards, chapter.id, now) });
}

const SEEN = new Set(['shown', 'sighted', 'attempt']);

/** The last event of the chapters' own, by ledger order (seq): its chapter, and its node when it is a step. */
function lastTouch(chapters, events) {
  let best = null;
  for (const e of events) {
    if (!SEEN.has(e?.type) || !Number.isFinite(e.seq) || (best && best.seq >= e.seq)) continue;
    const chapter = chapters.find((c) => c.id === e.lesson);
    if (!chapter) continue;
    const node = e.target?.kind === 'node' ? chapter.nodes.find((n) => n.id === e.target.id) ?? null : null;
    if (e.target?.kind === 'node' && !node) continue;
    best = { seq: e.seq, chapter, node };
  }
  return best;
}

/** The next step not yet seen after `from` in the chapter's order, else the first unseen, else `from` itself. */
function nextStep(chapter, events, now, from) {
  const unseen = (n) => stateOf(events, { kind: 'node', id: n.id, lesson: chapter.id }, now).state === 'unknown';
  const at = from ? chapter.nodes.indexOf(from) : -1;
  return chapter.nodes.slice(at + 1).find(unseen) ?? chapter.nodes.find(unseen) ?? from ?? chapter.nodes[0] ?? null;
}

/**
 * A stored run record (js/app/run/stores.js) read for Continue: { unfinished } once it has been entered and
 * its last row (the closed-book test) is not yet resolved; null for anything that is not a run record.
 */
export function runOf(record) {
  const rows = record?.run?.rows;
  if (!Array.isArray(rows) || !rows.length || !Array.isArray(record.log) || !rows.every(Array.isArray)) return null;
  const last = new Set(rows[rows.length - 1].map((n) => n?.id));
  const entered = record.log.some((a) => a?.type === 'enter');
  const ended = record.log.some((a) => a?.type === 'resolve' && last.has(a.node));
  return Object.freeze({ unfinished: entered && !ended });
}

const stepHref = (chapter, node) => `${chapter.page}?q=${encodeURIComponent(node.question)}&node=${encodeURIComponent(node.id)}`;
const runHref = (lesson) => (lesson ? `./run.html?chapter=${encodeURIComponent(lesson)}` : './run.html');

/**
 * Where Continue goes, in this order: an unfinished run at its beat; a repair card ripe to close; due
 * reviews; the next unseen step after the last one touched; else the first chapter's start.
 * `runs` [{ lesson, unfinished }] and `repairs` [{ id, closesAfter, lesson? }] come from the run's records.
 */
export function continueOf(chapters, events, now, cards = cardsOf(events), { runs = [], repairs = [] } = {}) {
  const base = { chapter: null, question: null, node: null, due: 0 };
  const known = (id) => chapters.some((c) => c.id === id);
  const run = list(runs).find((r) => r?.unfinished && known(r.lesson));
  if (run) return { ...base, kind: 'run', href: runHref(run.lesson), chapter: run.lesson };
  const ripe = list(repairs).find((c) => Number.isFinite(c?.closesAfter) && c.closesAfter <= now);
  if (ripe) {
    const lesson = known(ripe.lesson) ? ripe.lesson : null;
    return { ...base, kind: 'repair', href: runHref(lesson), chapter: lesson };
  }
  const due = chapters.reduce((sum, c) => sum + dueIn(cards, c.id, now), 0);
  if (due > 0) return { ...base, kind: 'session', href: './session.html', due };
  const last = lastTouch(chapters, events);
  const node = last ? nextStep(last.chapter, events, now, last.node) : null;
  if (node) return { ...base, kind: 'lesson', href: stepHref(last.chapter, node), chapter: last.chapter.id, question: node.question, node: node.id };
  const first = chapters[0] ?? null;
  return { ...base, kind: 'start', href: first ? first.page : './s3.html', chapter: first?.id ?? null };
}

export function hallModel({ lessons, atlas, events, now, lang, runs = [], repairs = [], demo = false }) {
  const chapters = chaptersOf({ lessons, atlas, lang });
  const cards = cardsOf(events);
  const withProgress = chapters.map((c) => Object.freeze({ ...c, progress: progressOf(c, events, now, cards) }));
  return Object.freeze({
    chapters: Object.freeze(withProgress),
    continue: Object.freeze(continueOf(chapters, events, now, cards, { runs, repairs })),
    doors: DOORS,
    demo: Boolean(demo),
  });
}

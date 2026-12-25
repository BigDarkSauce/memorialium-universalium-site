// What the exam page does, phase by phase: the first screen, one question at a time, handing in. Every
// answer is kept on the device as given (record.js); nothing is judged before the paper is handed in; then
// each item is judged by its own scorer and written to the ledger once, lesson-qualified.
import { makePaper, coverageOf, scorePaper, attemptEvent, readinessOf, resultsOf, viewOf, itemAt, answerWords, rightWords, lastSittingCells } from '../../core/exam/index.js';

export const SIZES = Object.freeze([8, 12, 16]);
const minimal = (e) => ({ type: 'attempt', session: e.session, lesson: e.lesson, target: { kind: e.target.kind, id: e.target.id }, facet: e.facet });

/** The attempts of the learner's last sitting, the only part of the ledger a paper's draw reads. */
function lastSitting(events) {
  const cells = lastSittingCells(events);
  if (!cells.size) return [];
  const last = events.filter((e) => e.type === 'attempt').at(-1).session;
  return events.filter((e) => e.type === 'attempt' && e.session === last).map(minimal);
}

/** @param {object} cx the page: { s, store, record, clock, pool, lessons, lang, t, draw, say } */
export function createRun(cx) {
  const { s } = cx;
  const sitting = () => s.sitting;
  const save = () => cx.record.save([...cx.record.sittings().filter((x) => x !== s.sitting), s.sitting]);

  async function start() {
    if (!s.chosen.size) { s.note = cx.t('intro.none'); cx.draw(); return; }
    const now = cx.clock.now();
    const recent = lastSitting(cx.store.events());
    const seed = Math.floor(cx.clock.real() / 1000) % 1_000_000;
    const lessons = cx.lessons.map((l) => l.id).filter((id) => s.chosen.has(id));
    const paper = makePaper({ pool: cx.pool, lessons, events: recent, now, seed, size: s.size, lang: cx.lang, timed: s.timed });
    if (!paper.items.length) { s.note = cx.t('short', { k: 0 }); cx.draw(); return; }
    const n = paper.items.length;
    s.sitting = { paper, recent, answers: Array(n).fill(null), confidence: Array(n).fill(null), handedIn: false, written: false };
    s.i = 0; s.phase = 'item'; s.note = paper.short ? cx.t('short', { k: n }) : '';
    await save();
    cx.draw('item');
  }

  async function handIn() {
    const x = sitting();
    if (!x || x.handedIn) return;
    x.handedIn = true;
    const results = scorePaper(x.paper, cx.pool, x.answers);
    if (!x.written) {
      const events = results.map((r, i) => attemptEvent(x.paper, i, r.outcome, { confidence: x.confidence[i] ?? undefined }));
      await cx.store.append(events);
      x.written = true;
    }
    await save();
    s.phase = 'end';
    cx.draw('end');
  }

  return Object.freeze({
    start, handIn,
    async next() { if (s.i < sitting().paper.items.length - 1) { s.i += 1; cx.draw('item'); } else await handIn(); },
    back() { if (s.i > 0) { s.i -= 1; cx.draw('item'); } },
    async answer(v) { sitting().answers[s.i] = v; await save(); },
    async sure(k) { sitting().confidence[s.i] = k; await save(); },
    again() { s.phase = 'intro'; s.sitting = null; s.note = ''; cx.draw('intro'); },
  });
}

/** What the first screen shows: the coverage map over every lesson on offer, from the ledger as it is now. */
export const coverageNow = (cx) => coverageOf({ lessons: cx.lessons, events: cx.store.events(), now: cx.clock.now() });

/** What the results screen shows for the last handed-in sitting. */
export function resultsNow(cx) {
  const x = cx.s.sitting;
  const results = scorePaper(x.paper, cx.pool, x.answers);
  const handed = cx.record.sittings().filter((y) => y.handedIn).map((y) => ({ paper: y.paper, results: scorePaper(y.paper, cx.pool, y.answers), confidence: y.confidence }));
  const readiness = readinessOf({ papers: handed, events: cx.store.events(), pool: cx.pool, lessons: x.paper.lessons });
  const rows = resultsOf(x.paper, cx.pool, results);
  const words = x.paper.items.map((it, i) => {
    const view = viewOf(cx.pool.find((r) => r.cell === it.cell), it.seed, cx.lang);
    return { prompt: view.prompt, yours: answerWords(view, x.answers[i], cx.lang), right: rightWords(view, itemAt(x.paper, cx.pool, i), cx.lang) };
  });
  return { rows, readiness, words, today: { k: results.filter((r) => r.outcome === 'right').length, n: results.length } };
}

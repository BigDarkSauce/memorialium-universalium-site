// The results of a paper: per target, how it went and where to go back to the step that teaches it (the
// lesson's room at that question and node, read by js/room/entry.js), and what to practise in the session.
// No points, no streaks, no praise (note 24 R25). Pure.

/** The two lessons with pages of their own; every other lesson opens in the shared room. */
const OWN_PAGES = Object.freeze({ 's1-thylakoid': './s1.html', 's2-sampling': './s2.html' });
const ID = /^[a-z0-9][a-z0-9._-]{0,80}$/u;

/** The address of a lesson's step: its own page, or the shared room, at `?q=&node=`. */
export function reviewLink(lessonId, opens) {
  if (!ID.test(lessonId) || !ID.test(String(opens?.question ?? '')) || !ID.test(String(opens?.node ?? ''))) return './session.html';
  const at = `q=${encodeURIComponent(opens.question)}&node=${encodeURIComponent(opens.node)}`;
  return Object.hasOwn(OWN_PAGES, lessonId) ? `${OWN_PAGES[lessonId]}?${at}` : `./room.html?lesson=${encodeURIComponent(lessonId)}&${at}`;
}

/**
 * @returns {{ n: number, lesson: string, target: object, facet: string, itemType: string, outcome: string, answered: boolean, review: string }[]}
 */
export function resultsOf(paper, pool, results) {
  return paper.items.map((it, i) => {
    const row = pool.find((r) => r.cell === it.cell);
    return Object.freeze({
      n: i, lesson: it.lesson, target: it.target, facet: it.facet, itemType: it.itemType,
      outcome: results[i]?.outcome ?? 'wrong', answered: Boolean(results[i]?.answered),
      review: reviewLink(it.lesson, row?.entry?.opens),
    });
  });
}

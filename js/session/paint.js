// What the session page draws for each phase: the start, one question, the model's verdict, the end. It reads
// the page's state (`cx.s`) and draws through view.js; it changes no state.
import { cardsOf, dueAt } from '../core/learn/index.js';
import { markMoreY } from '../shell/scroll.js';
import { eventsOf, viewOf, hintLadder, summaryOf } from './logic.js';
import { whenOf } from './words.js';
import { drawIntro, drawItem, drawFeedback, drawEnd } from './view.js';
import { headingOf, pictureFor, replayOf, endGroupsOf } from './view-model.js';

/** @param {object} cx the page: { doc, s, store, clock, lang, t, els, root, lessons, byLesson, catalog, atlas, stills, live, theme, keepLang, params, session, say, relationName, nameOf, notes, handlers() } */
export function createPaint(cx) {
  const { doc, s, store, clock, lang, t, els, root } = cx;
  const lessonsById = Object.fromEntries(cx.lessons.map((l) => [l.id, l.lesson]));

  function intro() {
    const due = s.plan.filter((o) => o.reason === 'due').length;
    const cards = cx.lessons.flatMap((l) => [...cardsOf(eventsOf(store.events(), l.id)).values()]).map((card) => dueAt(card)).sort((a, b) => a - b);
    drawIntro(doc, els.sheet, {
      count: s.plan.length, due, fresh: s.plan.length - due, nextWhen: cards.length ? whenOf(t, cards[0], clock.now()) : null, demoDays: clock.offsetDays(),
      lessons: cx.lessons.map((l) => ({ title: l.lesson.strings?.[lang]?.title ?? l.lesson.strings?.en?.title ?? l.id, href: cx.keepLang(l.page) })),
    }, cx.handlers(), t);
  }

  function item(o) {
    const v = viewOf(o, s.item, lang);
    const picture = pictureFor(o, cx.stills, cx.theme(), { lessons: lessonsById });
    drawItem(doc, els.sheet, v, {
      head: headingOf(v, t),
      answer: s.answer, locked: s.asking, asking: s.asking, hints: s.hints, note: s.note, eyebrow: t(`where.${o.reason}`), say: cx.say, relationName: cx.relationName, lang,
      // A prediction is asked beside the step before it (what the learner had seen), never its own picture.
      picture,
    }, cx.handlers(), t);
    // Each press draws the sheet anew: the figure is mounted again on the new sheet (its still shows meanwhile).
    cx.live.mount(picture?.live ?? null);
  }

  function feedback(o) {
    const text = o.entry.text[lang];
    const replay = o.entry.mode === 'rebuild' && Array.isArray(s.last.given)
      ? replayOf({ lesson: o.lesson, given: s.last.given, key: s.item.key, labels: text.steps }, cx.stills, cx.theme()) : null;
    const opens = o.entry.opens;
    drawFeedback(doc, els.sheet, {
      outcome: s.last.outcome, answer: cx.answerWords(o, s.item), shown: s.used >= 5, why: o.entry.target.kind === 'relation' ? '' : o.entry.hints[lang].relation, replay,
      eyebrow: t(`where.${o.reason}`), href: cx.keepLang(`${cx.byLesson.get(o.lesson).page}?q=${encodeURIComponent(opens.question)}&node=${encodeURIComponent(opens.node)}`),
    }, t);
    cx.live.mount(replay?.live ?? null);
  }

  function end() {
    const sum = summaryOf(s.before, store.events(), cx.catalog, clock.now(), cx.session);
    const titles = Object.fromEntries(cx.lessons.map((l) => [l.id, l.lesson.strings?.[lang]?.title ?? l.lesson.strings?.en?.title ?? l.id]));
    drawEnd(doc, els.sheet, {
      asked: t('end.asked', { n: sum.asked, right: sum.right, partial: sum.partial, wrong: sum.wrong }),
      groups: endGroupsOf(cx.atlas, sum.moved, { lang, t, titles, keepLang: cx.params.has('lang') }),
      sure: [1, 2, 3].filter((level) => sum.calibration[level].n > 0).map((level) => t('end.sure.row', { level: t(`sure.${level}`), right: sum.calibration[level].right, n: sum.calibration[level].n })),
      next: sum.next.map((n) => t('end.next.row', { name: cx.nameOf(n.entry), when: whenOf(t, n.dueAt, clock.now()) })),
      atlasHref: cx.keepLang('./s3.html'),
    }, t);
  }

  /** The whole page for the present state. */
  function draw() {
    root.dataset.phase = s.phase;
    const o = cx.now();
    const inItem = s.phase === 'item';
    if (!inItem && s.phase !== 'feedback') cx.live.mount(null);
    if (s.phase === 'intro') intro();
    else if (inItem) item(o);
    else if (s.phase === 'feedback') feedback(o);
    else end();
    const ladder = inItem ? hintLadder(o, lang) : [];
    const next = ladder.find((h) => h.used > s.used);
    els.hint.hidden = !inItem || s.asking || !next;
    if (next) els.hint.textContent = next.step === 'full' ? t('hint.full') : t('hint.next', { k: ladder.indexOf(next) + 1, n: ladder.length });
    els.go.textContent = t({ intro: 'start', item: 'check', feedback: s.index + 1 < s.plan.length ? 'next' : 'finish', end: 'to.atlas.go' }[s.phase]);
    els.go.setAttribute('aria-disabled', String((s.phase === 'intro' && s.plan.length === 0) || (inItem && s.asking)));
    const counted = inItem || s.phase === 'feedback';
    els.count.textContent = counted ? t('count', { k: s.index + 1, n: s.plan.length }) : '';
    els.where.textContent = counted ? t(`where.${o.reason}`) : '';
    // The scrolling region is named by the sheet's heading (not by everything on it, a figure's spoken text included).
    els.main.setAttribute('aria-label', els.sheet.querySelector('#sitting-title')?.textContent ?? t('title'));
    els.main.scrollTop = 0;
    markMoreY(els.main);
    if (!inItem || !s.asking) els.live.textContent = [...els.sheet.querySelectorAll('h2, .sitting__body')].map((n) => n.textContent).join(' ');
  }
  return Object.freeze({ draw });
}

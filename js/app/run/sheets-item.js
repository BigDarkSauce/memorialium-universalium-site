// An item and its verdict on the run's card, with the lesson's own figure beside it (design review of
// 2026-11-16, item 1): the step's picture while it is asked (a prediction beside the step before it, never its
// own outcome; nothing in the closed-book test); after a prediction, the model's outcome beside what the
// learner committed to; after a chain is built, the figure played in the learner's order.
import { drawItem, drawFeedback } from '../../session/view.js';
import { headingOf, pictureFor, replayOf } from '../../session/view-model.js';
import { viewOf } from '../../session/logic.js';
import { ENCOUNTERS } from '../../core/run/index.js';

const el = (doc, tag, cls, text) => { const n = doc.createElement(tag); if (cls) n.className = cls; if (text !== undefined) n.textContent = text; return n; };

export function createItemSheets(cx) {
  const { doc, s, t, lang } = cx;
  const closed = () => ENCOUNTERS[s.node.kind]?.closedBook === true;
  // The picture beside an item is what the learner had seen just before its step: the step's own picture would
  // show the answer (a formula's result, a mean's value). A new case asks other values, so its own step may show.
  const pictureOfItem = (o) => {
    if (closed()) return null;
    const asked = o.itemType === 'transfer' ? o : { ...o, itemType: 'predict' };
    return pictureFor(asked, cx.stills, cx.theme(), { lessons: cx.lessonsById });
  };

  function item() {
    const o = cx.play.ask();
    const v = viewOf(o, s.item, lang);
    const picture = pictureOfItem(o);
    const head = headingOf(v, t);
    drawItem(doc, cx.els.sheet, v, {
      head, answer: s.answer, locked: s.asking, asking: s.asking, hints: s.hints, note: s.note,
      eyebrow: `${t(`kind.${s.node.kind}`)} · ${s.enc.i + 1} / ${s.enc.count}`, say: cx.say, relationName: cx.relationName, picture,
    }, cx.play.handlers, t);
    cx.live.mount(picture?.live ?? null);
  }

  /** After a prediction: what the learner committed to, and the model's own outcome at that step. */
  function compare(o) {
    const wrap = el(doc, 'section', 'run-compare');
    wrap.dataset.compare = '';
    wrap.append(el(doc, 'h3', 'sitting__sub', t('compare.title')), el(doc, 'p', 'sitting__note', t('compare.you', { answer: s.last.words })));
    const node = o.entry.opens.node;
    const still = pictureFor({ ...o, itemType: 'cloze' }, cx.stills, cx.theme(), { lessons: cx.lessonsById });
    const host = el(doc, 'div', 'sitting__live');
    host.dataset.liveHost = 'outcome';
    host.setAttribute('role', 'img');
    host.setAttribute('aria-label', t('compare.model'));
    if (still?.still) { const img = el(doc, 'img', 'sitting__picture'); img.src = still.still; img.alt = ''; host.append(img); }
    wrap.append(el(doc, 'p', 'sitting__note', t('compare.model')), host);
    return { wrap, live: still?.live ? { lesson: o.lesson, node } : null };
  }

  function feedback() {
    const { o, item: it, outcome, given } = s.last;
    const replay = o.entry.mode === 'rebuild' && Array.isArray(given) && !closed()
      ? replayOf({ lesson: o.lesson, given, key: it.key, labels: o.entry.text[lang].steps }, cx.stills, cx.theme()) : null;
    drawFeedback(doc, cx.els.sheet, {
      outcome, answer: cx.answerWords(o, it), shown: s.used >= 5, why: cx.because(o), replay,
      eyebrow: `${t(`kind.${s.node.kind}`)} · ${s.enc.i} / ${s.enc.count}`, href: null,
    }, t);
    if (o.itemType === 'predict' && !closed()) {
      const c = compare(o);
      cx.els.sheet.append(c.wrap);
      cx.live.mount(c.live);
      return;
    }
    cx.live.mount(replay?.live ? { lesson: o.lesson, nodes: given } : null);
  }

  return Object.freeze({ item, feedback });
}

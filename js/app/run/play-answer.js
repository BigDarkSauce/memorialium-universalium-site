// An item on the run page: draw it, take the answer, ask how sure, judge it with the session's item logic
// (which makes its ledger event), log it in the run record before anything else, and show the verdict. A
// double press is refused: the item is marked judged before the ledger write is awaited.
import { campaignAfter, journalAfter, openRepairs, stepEncounter, ENCOUNTERS } from '../../core/run/index.js';
import { itemFor, viewOf, judge, hintLadder, hintEventOf } from '../../session/logic.js';

export function createAnswer(cx, base, resolver) {
  const { s, clock, lang, t } = cx;
  const { log, save, write, ask, presented } = base;

  function beginItem() {
    s.phase = 'item'; s.item = itemFor(ask()); s.answer = null; s.asking = false; s.judging = false; s.hints = []; s.used = 0; s.note = ''; s.since = clock.now();
    cx.draw();
    cx.focusOn('[data-option], [data-number], [data-move]:not([disabled]), [data-relation]');
  }

  /** The campaign and journal after an answer: a ripe repair card it closes is struck through in the journal. */
  function recordAnswer(it, o, outcome, at) {
    const before = openRepairs(s.campaign);
    s.campaign = campaignAfter(s.campaign, { type: 'answer', entry: it.entry, itemType: it.itemType, seed: it.seed, outcome, at });
    for (const card of before.filter((c) => !openRepairs(s.campaign).some((x) => x.id === c.id))) s.journal = journalAfter(s.journal, { type: 'repair-closed', card, right: cx.answerWords(o, s.item), at });
  }

  async function onSure(level) {
    if (s.phase !== 'item' || !s.asking || s.judging) return;
    s.judging = true;
    const o = ask();
    const given = o.itemType === 'order' && !Array.isArray(s.answer) ? viewOf(o, s.item, lang).steps.map((x) => x.id) : s.answer;
    const r = judge(o, s.item, given, { confidence: level, hints: s.used, ms: clock.now() - s.since });
    if (!r.event) { s.asking = false; s.judging = false; s.note = t('unread'); cx.draw(); return; }
    const it = s.node.items[s.enc.i];
    const at = clock.now();
    s.last = { outcome: r.outcome, given, o, item: s.item, words: cx.answerText(o, s.item, given) };
    log({ type: 'answer', node: s.node.id, outcome: r.outcome, given: typeof given === 'string' ? given.slice(0, 80) : JSON.stringify(given).slice(0, 160), confidence: level, hints: s.used });
    s.enc = stepEncounter(s.enc, { type: 'answer', outcome: r.outcome, given: s.last.words, confidence: level, hints: s.used, at });
    recordAnswer(it, o, r.outcome, at);
    save();
    const feedback = ENCOUNTERS[s.node.kind].feedback;
    await write([...(feedback ? presented(o) : []), r.event]);
    if (!feedback) { if (s.enc.phase === 'resolved') resolver.resolve(); else beginItem(); return; }
    s.phase = 'feedback';
    cx.draw();
    cx.focusGo();
  }

  function afterFeedback() { if (s.enc.phase === 'resolved') resolver.resolve(); else beginItem(); }

  async function takeHint() {
    if (s.phase !== 'item' || s.asking || ENCOUNTERS[s.node.kind].closedBook) return;
    const o = ask();
    const step = hintLadder(o, lang).find((h) => h.used > s.used);
    if (!step) return;
    s.used = step.used;
    s.hints = [...s.hints, cx.hintText(o, s.item, step)];
    cx.draw();
    await write([hintEventOf(o)]);
  }

  function check() {
    if (s.phase !== 'item' || s.asking) return;
    const o = ask();
    const empty = s.answer === null || (typeof s.answer === 'string' && s.answer.trim() === '');
    if (empty && o.itemType !== 'order') { s.note = t('unanswered'); cx.draw(); return; }
    s.asking = true; s.note = '';
    cx.draw();
    cx.focusOn('[data-sure]');
  }

  const handlers = {
    onAnswer: (value, sel) => { if (s.asking) return; s.answer = value; s.note = ''; cx.draw(); cx.focusOn(sel); },
    onType: (text) => { if (!s.asking) s.answer = text; },
    onEnter: () => check(),
    onMove: (id, delta, sel) => {
      const order = Array.isArray(s.answer) ? [...s.answer] : viewOf(ask(), s.item, lang).steps.map((x) => x.id);
      const i = order.indexOf(id); const j = i + delta;
      if (i < 0 || j < 0 || j >= order.length) return;
      [order[i], order[j]] = [order[j], order[i]];
      s.answer = order; cx.draw(); cx.focusOn(sel);
    },
    onSure,
  };

  return Object.freeze({ beginItem, onSure, afterFeedback, takeHint, check, handlers });
}

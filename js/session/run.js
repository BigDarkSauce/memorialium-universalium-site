// What the session page does when the learner acts: begin a question, take an answer, ask how sure, judge it
// and write it, take a hint, go on. The state lives in `cx.s`; drawing is cx.draw's (paint.js). Every write
// to the ledger goes through one chain, and a judged answer is written once whatever is pressed meanwhile.
import { itemFor, viewOf, judge, hintLadder, hintEventOf } from './logic.js';

/**
 * @param {object} cx the page: { s, store, clock, lang, t, els, root, draw, focusOn, keepTogether, answerWords, keepLang, now }
 */
export function createRun(cx) {
  const { s, store, clock, lang, t, els, root } = cx;
  // One write at a time, in the order they were asked for: two quick presses must not overwrite each other.
  let writing = Promise.resolve();
  function write(partial) {
    writing = writing.then(() => store.append(partial)).catch((e) => {
      s.note = t('ledger.error', { reason: String(e?.message ?? e).slice(0, 120) });
      root.dataset.ledgerError = s.note;
    });
    return writing;
  }

  function begin(index) {
    s.index = index;
    s.phase = index < s.plan.length ? 'item' : 'end';
    if (s.phase === 'item') { s.item = itemFor(cx.now()); s.answer = null; s.asking = false; s.judging = false; s.hints = []; s.used = 0; s.note = ''; s.since = clock.now(); }
    cx.draw();
    cx.focusOn('[data-option], [data-number], [data-move]:not([disabled]), [data-relation]');
  }

  /** How sure, then judged and written: once per question, however often it is pressed. */
  async function onSure(level) {
    if (s.phase !== 'item' || !s.asking || s.judging) return;
    s.judging = true;
    const o = cx.now();
    const given = o.itemType === 'order' && !Array.isArray(s.answer) ? viewOf(o, s.item, lang).steps.map((x) => x.id) : s.answer;
    const r = judge(o, s.item, given, { confidence: level, hints: s.used, ms: clock.now() - s.since });
    if (!r.event) { s.asking = false; s.judging = false; s.note = t('unread'); cx.draw(); return; }
    // The verdict is fixed before the write is waited for: a second press finds the question judged.
    s.last = { outcome: r.outcome, given };
    await write([r.event]);
    s.phase = 'feedback';
    cx.draw();
    els.go.focus();
  }

  function onMove(id, delta, sel) {
    const order = Array.isArray(s.answer) ? [...s.answer] : viewOf(cx.now(), s.item, lang).steps.map((x) => x.id);
    const i = order.indexOf(id);
    const j = i + delta;
    if (i < 0 || j < 0 || j >= order.length) return;
    [order[i], order[j]] = [order[j], order[i]];
    s.answer = order; s.note = ''; cx.draw();
    cx.focusOn(els.sheet.querySelector(sel)?.disabled ? `[data-step="${CSS.escape(id)}"] [data-move]:not([disabled])` : sel);
  }

  async function takeHint() {
    if (s.phase !== 'item' || s.asking) return;
    const o = cx.now();
    const ladder = hintLadder(o, lang);
    const step = ladder.find((h) => h.used > s.used);
    if (!step) return;
    s.used = step.used;
    const words = { attend: () => t('hint.attend', { names: step.parts.join(', ') }), cue: () => t('hint.cue', { names: step.parts.join(', ') }), relation: () => t('hint.relation', { claim: step.parts[0] }), worked: () => step.parts[0], full: () => t('hint.answer', { answer: cx.answerWords(o, s.item) }) };
    s.hints = [...s.hints, words[step.step]()];
    // Drawn before it is written: the button already names the next step (or is gone) when a second press comes.
    cx.draw();
    els.live.textContent = s.hints.at(-1);
    if (els.hint.hidden) els.go.focus(); else els.hint.focus();
    await write([hintEventOf(o)]);
  }

  function primary() {
    if (s.phase === 'intro') { if (s.plan.length) begin(0); return; }
    if (s.phase === 'item') {
      if (s.asking) return;
      const o = cx.now();
      const empty = s.answer === null || s.answer === '' || (typeof s.answer === 'string' && s.answer.trim() === '');
      if (empty && o.itemType !== 'order') { s.note = t('unanswered'); cx.draw(); els.live.textContent = s.note; return; }
      if (judge(o, s.item, o.itemType === 'order' && !Array.isArray(s.answer) ? s.item.steps : s.answer, {}).outcome === null) { s.note = t('unread'); cx.draw(); els.live.textContent = s.note; return; }
      s.asking = true; s.note = '';
      cx.draw();
      cx.keepTogether();
      (els.sheet.querySelector('[data-sure]') ?? els.go).focus({ preventScroll: true });
      return;
    }
    if (s.phase === 'feedback') { begin(s.index + 1); return; }
    location.href = cx.keepLang('./s3.html');
  }

  const handlers = {
    onDemo: (days) => { clock.setOffsetDays(days); location.reload(); },
    onAnswer: (value, sel) => { if (s.asking) return; s.answer = value; s.note = ''; cx.draw(); cx.focusOn(sel); },
    onType: (text) => { if (!s.asking) s.answer = text; },
    onEnter: () => primary(),
    onMove,
    onSure,
  };
  return Object.freeze({ handlers, primary, takeHint, begin });
}

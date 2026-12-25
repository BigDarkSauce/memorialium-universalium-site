// The room's tie to the learner's ledger (plan 3.11). It writes what ledger-emit.js reads off each step,
// asks how sure the learner is before an answer is judged (one small control on the card, never a screen of
// its own), and offers the hint ladder at the learner's own work: where to look, what it rests on, the
// relation, a worked step, the full answer. Every hint is the lesson's own words (core/learn `ladderOf`).
// Help costs nothing, except that an answer shown in full is not the learner's.
// Without a ledger (a browser with no storage, a test page) the room works as before and none of this shows.
import { HINT_STEPS } from '../core/learn/index.js';
import { ladderOf } from '../core/learn/catalog.js';
import { targetsOf, eventsBetween, knownOf, hintEvent, attemptMeta } from './ledger-emit.js';

const LEVELS = [1, 2, 3];
const OWN_WORK = ['rebuild', 'transfer', 'derive'];
const el = (doc, tag, cls, text) => { const n = doc.createElement(tag); if (cls) n.className = cls; if (text !== undefined) n.textContent = text; return n; };

/** The steps of the ladder a node has words for, then the full answer: `[{ step, used, text }]`. */
export function ladderFor(lesson, node, lang, t) {
  const h = ladderOf(lesson, node, lang);
  const text = {
    attend: h.attend.length ? t('learn.hint.attend', { names: h.attend.join(', ') }) : '',
    cue: h.cue.length ? t('learn.hint.cue', { names: h.cue.join(', ') }) : '',
    relation: h.relation ? t('learn.hint.relation', { claim: h.relation }) : '',
    worked: h.worked,
    full: t('learn.hint.full'),
  };
  return HINT_STEPS.map((step, i) => ({ step, used: i + 1, text: text[step] })).filter((s) => s.text);
}

/**
 * @param {object} cx the room's shared context
 * @param {{ ledger: { store: object, session: string, clock: { now: () => number } }|null, showAnswer: (node: string) => void }} deps
 */
export function createLearn(cx, deps) {
  const { doc, lesson, lang, t } = cx;
  const ledger = deps.ledger ?? null;
  const map = targetsOf(lesson);
  const sure = new Map();           // node -> 1..3, the learner's confidence in the answer they are about to give
  const taken = new Map();          // node -> steps of the ladder taken (their `used` number)
  const since = new Map();          // node -> the clock when its question was first on the card
  const pending = new Set();        // presented events on their way to the store
  let queue = Promise.resolve();
  /** Steps taken at a node: what this visit took, or what the room kept from an earlier one (a reload). */
  const usedAt = (node) => Math.max(taken.get(node) ?? 0, cx.hintsAt?.(node) ?? 0);

  function write(partial) {
    if (!ledger || partial.length === 0) return;
    queue = queue.then(() => ledger.store.append(partial)).catch((e) => {
      doc.documentElement.dataset.ledgerError = String(e?.message ?? e).slice(0, 200);
    });
  }

  /** The room took a new state: write what the step is evidence of. */
  function moved(prev, next) {
    if (!ledger) return;
    const known = knownOf(ledger.store.events(), lesson.id);
    const key = (type, target) => `${type}|${target.kind}:${target.id}`;
    const partial = eventsBetween(lesson, map, prev, next, {
      has: (type, target) => known(type, target) || pending.has(key(type, target)),
      confidence: (id) => sure.get(id),
      hints: (id) => usedAt(id),
      ms: (id) => (since.has(id) ? ledger.clock.now() - since.get(id) : undefined),
    });
    for (const e of partial) {
      if (e.type === 'sighted' || e.type === 'shown') pending.add(key(e.type, e.target));
      // A judged try starts the next one's time; the confidence asked for it is asked again.
      if (e.type === 'attempt' || e.type === 'reveal') for (const id of since.keys()) { since.set(id, ledger.clock.now()); sure.delete(id); }
    }
    write(partial);
  }

  function takeHint(node, step) {
    taken.set(node, Math.max(usedAt(node), step.used));
    cx.onHint?.(node, taken.get(node));
    const event = hintEvent(lesson, cx.nodeDef(node));
    if (event) write([event]);
    if (step.step === 'full') deps.showAnswer(node); else cx.update();
    cx.els.card.querySelector('[data-hint-next], [data-primary]')?.focus?.();
  }

  function sureRow(node) {
    const row = el(doc, 'div', 'learn__sure');
    row.setAttribute('role', 'group');
    row.setAttribute('aria-label', t('learn.sure'));
    row.append(el(doc, 'span', 'learn__label', t('learn.sure')));
    for (const level of LEVELS) {
      const b = el(doc, 'button', 'tool tool--small', t(`learn.sure.${level}`));
      b.type = 'button';
      b.dataset.sure = String(level);
      b.setAttribute('aria-pressed', String(sure.get(node) === level));
      b.addEventListener('click', () => {
        sure.set(node, level);
        for (const other of row.querySelectorAll('[data-sure]')) other.setAttribute('aria-pressed', String(other === b));
      });
      row.append(b);
    }
    return row;
  }

  function hintBox(node) {
    const steps = ladderFor(lesson, cx.nodeDef(node), lang, t);
    const used = usedAt(node);
    const box = el(doc, 'div', 'learn__hints');
    for (const s of steps.filter((x) => x.used <= used && x.step !== 'full')) {
      const p = el(doc, 'p', 'act__hint', s.text);
      p.dataset.hint = s.step;
      box.append(p);
    }
    const next = steps.find((s) => s.used > used);
    if (next) {
      const b = el(doc, 'button', 'tool tool--small', next.step === 'full' ? next.text : t('learn.hint.next', { k: steps.indexOf(next) + 1, n: steps.length }));
      b.type = 'button';
      b.dataset.hintNext = next.step;
      b.addEventListener('click', () => takeHint(node, next));
      box.append(b);
    }
    return box;
  }

  /**
   * Put the confidence control and the hint ladder on the card, after what the learner acts on.
   * @param {HTMLElement} card @param {string|null} node @param {string} mode the room's mode (logic.js `modeOf`)
   */
  function render(card, node, mode) {
    const def = node ? cx.nodeDef(node) : null;
    if (!ledger || !def || !attemptMeta(lesson, def) || (mode !== 'pick' && mode !== 'commit')) return;
    if (!since.has(node)) since.set(node, ledger.clock.now());
    const more = card.querySelector('.card__more');
    if (!more) return;
    // A rebuild's card is full with its rows: there the whole block is one row, so the task stays in sight.
    const box = el(doc, 'div', def.act.type === 'rebuild' ? 'learn learn--row' : 'learn');
    box.dataset.learn = node;
    // How sure is asked once there is an answer to be sure of, before it is judged; until then every option
    // of the question keeps its place in sight. Hints are there from the start of the learner's own work.
    if (mode === 'commit') box.append(sureRow(node));
    if (OWN_WORK.includes(def.act.type)) box.append(hintBox(node));
    if (!box.children.length) return;
    const after = more.querySelector('.act') ?? more.querySelector('.card__choices');
    if (after) after.after(box); else more.append(box);
  }

  // What a stored lesson already shows and the ledger does not yet hold (a lesson begun before the ledger
  // was kept, a ledger the learner cleared) is written once, as presented; no answer is written for it.
  if (deps.start) moved({ questions: {} }, deps.start);

  return Object.freeze({
    moved, render,
    /** Was the full answer asked for at this node? Then it may be shown without two wrong tries first. */
    spent: (node) => usedAt(node) >= HINT_STEPS.length,
    /** For the page handle the tools read: what was asked and taken at a node, and whether writing is at rest. */
    facts: (node) => ({ on: Boolean(ledger), sure: sure.get(node) ?? null, hints: usedAt(node) }),
    settled: () => queue,
  });
}

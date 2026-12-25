// The foot of the room as one step leaves it: the step count, Back and Forward, the way on and what it says.
// Drawn from the room's mode; it decides nothing.

const MODE_WORDS = { begin: 'go.begin', next: 'go.next', forward: 'go.forward', choose: 'go.choose', pick: 'go.pick', commit: 'go.commit', wait: 'go.wait', done: 'go.done' };

/**
 * What the way on says: what the learner is about to do. A typed value is checked, an order is checked as an
 * order, and only a choice is picked (or, once picked, committed). Pure.
 * @param {string} mode the room's mode (logic.js `modeOf`) @param {object|null} act from acts.js `readAct`
 * @returns {string} a word key
 */
export function goLabel(mode, act) {
  if (mode === 'pick' || mode === 'commit') {
    if (act?.kind === 'rebuild') return 'go.checkOrder';
    const typed = act?.kind === 'derive' && Array.isArray(act.steps) && act.steps.some((s) => s?.ask?.type === 'number');
    if (typed) return 'go.check';
  }
  return MODE_WORDS[mode] ?? 'go.next';
}

/**
 * @param {{ els: object, t: Function, doc: Document }} cx
 * @param {{ mode: string, act: object|null, cursor: number, revealed: number, total: number }} now
 */
export function paintFoot({ els, t, doc }, { mode, act, cursor, revealed, total }) {
  for (const c of els.count) c.textContent = t('count.nodes', { pos: cursor + 1, total });
  els.back.disabled = cursor < 0;
  els.forward.disabled = cursor >= revealed - 1;
  // An order the learner has not touched is the lesson's starting order, not their answer: it cannot be committed.
  const rebuildOwed = mode === 'pick' && act?.kind === 'rebuild';
  els.go.textContent = t(goLabel(mode, act));
  const greyed = mode === 'choose' || mode === 'pick' || mode === 'wait' || mode === 'done';
  els.go.setAttribute('aria-disabled', String(greyed));
  // A greyed way on always says why, so it never reads as a broken button.
  const why = rebuildOwed ? 'rebuild.untouched' : greyed ? `go.why.${mode === 'pick' && act?.kind === 'derive' ? 'type' : mode}` : null;
  if (why) els.go.title = t(why); else els.go.removeAttribute('title');
  els.go.dataset.mode = mode;
  els.gopen.disabled = doc.body.dataset.recall === 'on';
}

/** What the page's body says of the step, for the stylesheet: recall with the picture away, own work owed, an answer owed. */
export function markBody(doc, act, owes) {
  doc.body.dataset.recall = act?.kind === 'rebuild' && !act.committed ? 'on' : 'off';
  // While the learner's own work is owed, a card that is a sheet may take the room the task needs (css/room.css).
  // A derivation is paged one step at a time instead (act-ui.js), so its sheet keeps the usual reach.
  doc.body.dataset.ownwork = act && !act.committed ? (act.kind === 'derive' ? 'paged' : 'owed') : 'none';
  doc.body.dataset.owes = owes ? 'yes' : 'no';
}

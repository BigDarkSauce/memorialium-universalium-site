/**
 * What the card says for a state: its eyebrow, title and body, the choices of a prediction or a transfer and
 * the verdict once committed; and the branch a node offers. Pure: the room hands in its words and its judge.
 */
import { maybe } from './words.js';
import { wrongLine } from './acts.js';

/**
 * @param {{ t: Function, judge: (node: string, pick: unknown, reveal?: boolean) => object, sheet: boolean, sameAnswer: string|null }} room
 *   `sheet`: the card is a bottom sheet; `sameAnswer`: the node at which the same wrong answer was just given again
 * @param {object} sv the core's stateAt result @param {object|null} actNow the learner's own work here (js/room/acts.js readAct)
 * @returns {object} the model js/shell/card.js draws
 */
export function cardModelOf({ t, judge, sheet, sameAnswer }, sv, actNow) {
  // After a wrong try at their own work the learner knows the task: its place is given to the hint.
  const tried = actNow && !actNow.committed && actNow.attempts > 0;
  // Where the card is a sheet, an order to rebuild needs the sheet's height for its rows: the task is said in one line.
  const brief = actNow?.kind === 'rebuild' && !actNow.committed && sheet;
  // The same wrong answer given again is not a new try: the card says so, where silence would read as a dead button.
  const again = tried && sameAnswer === sv.card.node;
  const wrong = tried ? wrongLine(t, actNow.attempts, again) : '';
  const body = tried && !brief ? [wrong, again ? '' : actNow.hint].filter(Boolean).join(' ') : brief ? wrong : sv.card.body;
  const base = { eyebrow: maybe(t, `kind.${sv.card.kind}`, ''), title: sv.card.title, body };
  const a = sv.card.act;
  if (!a) return base;
  const verdict = a.committed ? judge(sv.card.node, a.picked ?? a.pick, true) : null;
  // An answer the learner was shown is theirs to read, not a right answer of their own.
  const found = Boolean(verdict?.correct) && !a.shown;
  // An order to rebuild and a derivation draw themselves (js/room/act-ui.js); the card adds only the verdict.
  // The act's own marks already say right, and the shown line says shown: the verdict speaks only for a wrong close.
  if (actNow && actNow.kind !== 'transfer') return { ...base, verdict: verdict && !a.shown && !found ? t(`verdict.${actNow.kind}.wrong`) : null };
  if (!Array.isArray(a.choices)) return base;
  // A pattern that names its options (its frame's act) is heard over the core's fallback (`<node>.choice.<id>`, else the id).
  const named = new Map((actNow?.kind === 'transfer' ? actNow.choices : []).map((c) => [c.id, c.label]));
  const choices = a.choices.map((c) => (named.has(c.id) ? { ...c, label: named.get(c.id) } : c));
  const right = verdict ? choices.find((c) => c.id === verdict.correctId)?.label ?? '' : '';
  return { ...base, choices, picked: a.picked, committed: a.committed ? a.picked : null, correct: verdict?.correctId ?? null,
    // A right pick is already marked on its option: no sentence repeats it.
    verdict: verdict && !found ? t(a.shown ? 'verdict.shownAnswer' : 'verdict.wrong', { answer: right }) : null };
}

/**
 * The branch offered at the node shown, with the options already walked.
 * @param {object} sv @param {string[]} revealed the active question's revealed nodes @param {Map<string, object>} nodes the lesson's nodes by id
 * @returns {{ options: object[], chosen: string|null, walked: string[] }|null}
 */
export function branchAt(sv, revealed, nodes) {
  const b = sv.branchChoices.find((x) => x.node === sv.card.node);
  if (!b) return null;
  const walked = b.options.filter((o) => revealed.some((id) => nodes.get(id)?.option === o.id)).map((o) => o.id);
  return { options: b.options, chosen: b.chosen, walked };
}

/**
 * The interactive beat of episode 7: the learner derives <P∨~P> from nothing but the rules (no axioms). Every move offered
 * is checked by ep07-rigor.js checkGEB; a move the rules refuse (carrying a line out of a closed fantasy) is shown with the
 * checker's reason and changes nothing.
 *
 *   createHold(host, { hold, onMove(state, prev), onContinue() }) -> { open(), close(), el, current() }
 */
import { holdPanel } from './ep06-hold.js';
import { derivationMoves, derivationLines, reached, lastLine, DERIVE_GOAL } from './ep07-rigor.js';

const depthMark = (lines) => { let d = 0; return lines.map((l) => { if (l.by === 'push') { d += 1; return '['; } if (l.by === 'pop') { d -= 1; return ']'; } return l.f; }); };

export function createHold(host, { hold, onMove = () => {}, onContinue = () => {} }) {
  return holdPanel(host, {
    hold, title: 'Derive it', goal: `No axioms, only rules. Make ${DERIVE_GOAL} a theorem, outside every fantasy.`,
    moves: derivationMoves, showTrail: false,
    show: (s) => (s ? depthMark(derivationLines(s)).join(' ') : '(nothing yet)'),
    status: (s) => (reached(s) ? { text: `${DERIVE_GOAL} is a theorem: every line passed the checker.`, done: true } : { text: s ? `Last line: ${lastLine(s)}` : 'Begin by supposing something.', done: false }),
    onMove, onContinue,
  });
}

/**
 * The interactive beat of episode 8: the learner turns (SS0+SSS0) into a numeral by pressing axiom 3, (a+Sb)=S(a+b), and
 * axiom 2, (a+0)=a, at the innermost addition. Whether an axiom fits there is computed (ep08-rigor.js press); an axiom that
 * does not fit is refused with the reason and changes nothing.
 *
 *   createHold(host, { hold, onMove(state, prev), onContinue() }) -> { open(), close(), el, current() }
 */
import { tnt } from '../../core/geb/index.js';
import { holdPanel } from './ep06-hold.js';
import { pressMoves, isNumeral } from './ep08-rigor.js';

export function createHold(host, { hold, onMove = () => {}, onContinue = () => {} }) {
  return holdPanel(host, {
    hold, title: 'Press the stamps', goal: `Turn ${hold.start} into a numeral, using only axioms 2 and 3.`,
    moves: pressMoves,
    status: (s) => (isNumeral(s) ? { text: `${s}: a numeral, naming ${tnt.value(s)}. Two and three make five, by stamps alone.`, done: true } : { text: `Still a sum. It names ${tnt.value(s)}, as every step will.`, done: false }),
    onMove, onContinue,
  });
}

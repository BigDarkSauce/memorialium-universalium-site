// Boss: closed book, no verdict until the end, production items no node of this map asked; S at 80% right, P at 50% (a report, never a loss).
import { encounterType, verdict } from './_machine.js';

export default encounterType('boss', { closedBook: true, feedback: false, resolve: (results) => verdict(results, { s: 0.8, p: 0.5 }) });

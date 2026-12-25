// What it asks: type the one term blanked out of a verified claim. Facet: recall.
// spec:   { target, facet?, accepted: [text] }  the term and the document's own synonyms for it. The host
//         draws the claim with its blank; this file only holds what counts as the term.
// item:   { ..., key: [tidied text] }.  answer: typed text.  score: right when it equals an accepted
//         answer after tidying (case, spaces, a closing full stop); never judged as free text.
// Seed:   unused; kept so that every item carries one.

import { ItemError, head, result } from './_base.js';

const MAX_TEXT = 200;
const tidy = (text) => text.normalize('NFKC').toLowerCase().replace(/\s+/g, ' ').trim().replace(/[.,;:!?]+$/, '').trim();

function make(spec, seed) {
  const base = head('cloze', spec, seed, 'recall');
  const ok = Array.isArray(spec.accepted) && spec.accepted.length > 0
    && spec.accepted.every((a) => typeof a === 'string' && a.length <= MAX_TEXT && tidy(a).length > 0);
  if (!ok) throw new ItemError('spec.accepted must be a list of at least one answer with letters in it');
  return { ...base, key: [...new Set(spec.accepted.map(tidy))] };
}

function score(item, answer) {
  if (typeof answer !== 'string') throw new ItemError('the answer must be text');
  return result(item, item.key.includes(tidy(answer.slice(0, MAX_TEXT))) ? 'right' : 'wrong');
}

export default Object.freeze({ type: 'cloze', make, score });

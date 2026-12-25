// The fallback ladder (plan 3.15, package P6.3). A part of a document that no pattern fits is drawn on
// the highest rung its verified evidence supports, and the rung is named on screen as what it is.
//   L1 posed states:     at least two quoted states and a quoted change between them
//   L2 annotated figure: the document's own figure, anchored in the unit
//   L3 claim map:        at least three verified claims and two verified relations between them
//   L4 plain reading:    the unit's verified claims with their quotes, nothing drawn

export const RUNGS = Object.freeze(['L1', 'L2', 'L3', 'L4']);
export const MIN = Object.freeze({ states: 2, transitions: 1, claims: 3, relations: 2 });

/**
 * @param {{ states?: number, transitions?: number, figure?: boolean, claims?: number, relations?: number }} evidence counts of verified items only
 * @returns {{ rung: 'L1'|'L2'|'L3'|'L4', reason: string }}
 */
export function rungFor(evidence) {
  const e = { states: 0, transitions: 0, figure: false, claims: 0, relations: 0, ...evidence };
  if (e.states >= MIN.states && e.transitions >= MIN.transitions) return { rung: 'L1', reason: `${e.states} quoted states and ${e.transitions} quoted change between them` };
  if (e.figure) return { rung: 'L2', reason: 'the document has its own figure in this part' };
  if (e.claims >= MIN.claims && e.relations >= MIN.relations && e.shape === 'star') return { rung: 'L4', reason: `its ${e.relations} relations all hang from one claim (a star, not a chain of reasoning), so the part is read with its quotes` };
  if (e.claims >= MIN.claims && e.relations >= MIN.relations) return { rung: 'L3', reason: `${e.claims} verified claims joined by ${e.relations} verified relations` };
  const why = e.claims < MIN.claims ? `only ${e.claims} verified claims` : `only ${e.relations} verified relation${e.relations === 1 ? '' : 's'} between them`;
  return { rung: 'L4', reason: `${why}: too little for a map, so the part is read with its quotes` };
}

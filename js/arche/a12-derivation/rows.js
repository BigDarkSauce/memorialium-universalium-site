/**
 * Pattern A12: which lines a question's sheet holds and how they are numbered. Pure. Shared by the drawing
 * (state.js) and the acts (acts.js), so a line is called by the same number on the sheet and in a pick.
 *
 *   questionLines(lesson, q) -> line ids in the model's order: lines carried in from an earlier question first,
 *                               then the ones the question's nodes show
 *   numbersOf(lesson, q)     -> { lineId: 1, ... }
 */
const list = (v) => (Array.isArray(v) ? v : []);

export function questionLines(lesson, q) {
  const nodes = list(lesson.reason?.nodes).filter((n) => n.question === q);
  const carried = new Set(nodes.flatMap((n) => list(n.shows?.carried)));
  const own = new Set(nodes.flatMap((n) => list(n.shows?.lines)));
  const order = list(lesson.model?.lines).map((l) => l.id);
  return [...order.filter((id) => carried.has(id)), ...order.filter((id) => own.has(id) && !carried.has(id))];
}

export const numbersOf = (lesson, q) => Object.fromEntries(questionLines(lesson, q).map((id, i) => [id, i + 1]));

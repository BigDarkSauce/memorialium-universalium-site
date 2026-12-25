/**
 * Where the capstone links out (S4 fix round). The plan allows a pop-out only where form adds: for the
 * thylakoid chart, the store of protons inside is shown filling by the lesson's own stage, so the "protons
 * inside" region links to that step of the lesson (the room opens at `?q=&node=`), with the step's atlas
 * still. The step is checked against the lesson: it must read out the region's entity. Pure.
 *
 *   popoutOf(entry, chart, lesson) -> { region, href, still, node, question }
 */
import { statesOf } from '../figure/chart/words.js';

export const POPOUT = Object.freeze({ region: 'inside', page: './s1.html', question: 'q1', node: 'n8' });

export function popoutOf(entry, chart, lesson) {
  const region = statesOf(chart).get(entry.region);
  if (!region) throw new RangeError(`the chart has no region "${entry.region}"`);
  const node = (lesson.reason?.nodes ?? []).find((n) => n.id === entry.node && n.question === entry.question);
  if (!node) throw new RangeError(`the lesson has no step "${entry.node}" in "${entry.question}"`);
  const entity = region.node.meta?.from?.id;
  if (!(node.readouts ?? []).includes(entity) && !(node.focus ?? []).includes(entity)) throw new RangeError(`the step "${entry.node}" does not show "${entity}"`);
  const q = new URLSearchParams({ q: entry.question, node: entry.node });
  return Object.freeze({ region: entry.region, question: entry.question, node: entry.node, href: `${entry.page}?${q}`, still: `./assets/atlas/${lesson.id}/${entry.node}.png` });
}

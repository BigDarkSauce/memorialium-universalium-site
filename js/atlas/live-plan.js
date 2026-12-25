/**
 * Which step a live figure plays from: the step before a node in its own question, so the figure shows the
 * change that node brings. Pure; js/atlas/live-figure.js draws it.
 */
const list = (v) => (Array.isArray(v) ? v : []);

/**
 * @param {object} lesson mu-lesson/2 @param {string} nodeId
 * @returns {string|null} the node this one follows (the first it needs, else the one listed before it), or null
 */
export function previousOf(lesson, nodeId) {
  const nodes = list(lesson?.reason?.nodes);
  const node = nodes.find((n) => n.id === nodeId);
  if (!node) return null;
  const mates = nodes.filter((n) => n.question === node.question);
  const needed = list(node.needs).find((id) => id !== nodeId && mates.some((n) => n.id === id));
  if (needed) return needed;
  const at = mates.indexOf(node);
  return at > 0 ? mates[at - 1].id : null;
}

/** The lesson files a live figure may be asked for: a fixed list, so no address comes from stored text. */
export const LIVE_LESSONS = Object.freeze({ 's2-sampling': './examples/slices/s2-sampling.lesson.json' });

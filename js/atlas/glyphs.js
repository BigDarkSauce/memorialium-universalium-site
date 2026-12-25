/** Small fixed tables of the atlas screen: the sign of each relation type, and where a still's file is. Pure. */

/** Relations that read the same both ways: drawn without an arrow head. */
export const SYMMETRIC_TYPES = Object.freeze(['contrast', 'analogy', 'contradicts']);

/** One sign for each relation type, drawn on the middle of its edge. */
export const TYPE_GLYPH = Object.freeze({
  prerequisite: '▸', causes: '→', 'mechanism-step': '»', implies: '⇒', 'math-depends': 'ƒ', supports: '+',
  analogy: '≈', contrast: '≠', contradicts: '×', before: '≺', 'located-in': '⊂', 'part-of': '∈',
  'applies-to': '@', counterfactual: '?', generalises: '∀', regulates: '±', 'functions-as': '=',
  // The lesson graphs use these too (js/room/graph-view.js draws the same sign on each link).
  'feeds-back': '↺', 'flows-into': '⇝', 'transforms-into': '↦', 'transitions-to': '⇀', undermines: '↯',
  undercuts: '⊣', qualifies: '◐', 'depends-on': '◂', 'co-varies': '∝',
});

const REF = /^[a-z0-9-]{1,40}\/[A-Za-z0-9_.-]{1,60}\.(svg|png)$/u;

/**
 * The address of a node's still for a theme, or null when the map names none or names something that is
 * not a still's file.
 * @param {string|null} ref as the atlas stores it, "<lesson>/<node>.svg"
 * @param {'day'|'night'} theme
 */
export function stillUrl(ref, theme) {
  if (typeof ref !== 'string' || !REF.test(ref) || ref.includes('..')) return null;
  // A stage still is a painted plate, the same by day and by night; a figure still is drawn in each theme's inks.
  if (ref.endsWith('.png')) return `./assets/atlas/${ref}`;
  const dot = ref.lastIndexOf('.');
  return `./assets/atlas/${ref.slice(0, dot)}.${theme === 'night' ? 'night' : 'day'}${ref.slice(dot)}`;
}

/**
 * The sign a reasoning step carries when it has no picture of its own: one plain shape for each family of
 * step, drawn in a 24 by 24 box. A sign, not a picture: it never stands in for a still.
 */
const SIGN = Object.freeze({
  act: 'M7 4 L19 12 L7 20 Z',                                   // something runs or is worked out
  ask: 'M12 3 L21 12 L12 21 L3 12 Z',                            // the learner is asked
  look: 'M12 4 A8 8 0 1 0 12.01 4 Z',                            // something is shown or named
  apart: 'M4 8 H20 M4 16 H14',                                   // two things are told apart
  again: 'M5 5 H19 V19 H5 Z',                                    // rebuilt or carried over
});
const FAMILY = Object.freeze({
  run: 'act', derive: 'act', repeat: 'act', vary: 'act', transform: 'act', formula: 'act',
  predict: 'ask', question: 'ask',
  break: 'apart', contrast: 'apart',
  rebuild: 'again', transfer: 'again', recap: 'again',
});
/** @param {string} kind a reasoning node's kind @returns {string} an SVG path */
export const signPath = (kind) => SIGN[Object.hasOwn(FAMILY, kind) ? FAMILY[kind] : 'look'];

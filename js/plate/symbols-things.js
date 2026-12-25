// Drawings of particular things the scene library has no model of: the organs of digestion, the
// states of a lock, a bird, a moth, the small arithmetic of a proof line. js/plate/lexicon.js sends
// a node here by its own name, so that "Mouth", "Stomach" and "Blood" are three pictures and not
// one mark for "a stage". Same grammar as symbols.js (Glyph, SPEC section 6): plain shapes in a
// 100 by 100 box; tone "T" is the hue of the node's group, "accent" the one part that carries the
// point. Pure data; no DOM.

const arc = (cx, cy, r, a0, a1, n = 8) => Array.from({ length: n + 1 }, (_, i) => { const a = ((a0 + ((a1 - a0) * i) / n) * Math.PI) / 180; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; });
const line = (x1, y1, x2, y2, tone = 'ink') => ({ t: 'line', pts: [[x1, y1], [x2, y2]], tone });
const path = (pts, tone = 'ink', fill) => ({ t: 'path', pts, tone, ...(fill ? { fill } : {}) });
const circle = (x, y, d, tone = 'ink', fill = 'none') => ({ t: 'circle', at: [x, y], size: [d, d], tone, fill });
const rect = (x, y, w, h, tone = 'ink', fill = 'none') => ({ t: 'rect', at: [x, y], size: [w, h], tone, fill });
const dots = (pts, tone = 'ink', r = 4.2) => ({ t: 'dots', pts, tone, r });
const rays = (r0, r1, n, from = 0) => Array.from({ length: n }, (_, i) => { const a = ((from + (360 * i) / n) * Math.PI) / 180; return line(50 + Math.cos(a) * r0, 50 + Math.sin(a) * r0, 50 + Math.cos(a) * r1, 50 + Math.sin(a) * r1, 'accent'); });

const LIPS = [[12, 50], [28, 36], [42, 31], [50, 36], [58, 31], [72, 36], [88, 50], [72, 66], [50, 73], [28, 66]];
const STOMACH = [[36, 10], [47, 10], [48, 28], [62, 22], [78, 28], [87, 46], [82, 66], [64, 80], [44, 78], [30, 86], [18, 86], [17, 76], [29, 68], [35, 50], [37, 30]];
const SHACKLE = [[32, 48], [32, 32], [38, 20], [50, 15], [62, 20], [68, 32], [68, 48]];
/** Columns of two dots, each pair on a domino of its own hue. */
const dominoes = (xs, tone, d = 13) => xs.flatMap((x) => [rect(x, 50, d + 7, 46, tone, 'wash'), circle(x, 36, d, 'ink', 'solid'), circle(x, 64, d, 'ink', 'solid')]);
/** A row of equal unit cells: m drawn as m squares. */
const cells = (xs, y, side, tone) => xs.map((x) => rect(x, y, side - 2, side, tone, 'wash'));
/** The brace of "two times": two rows taken together. */
const BRACE = path([[14, 22], [8, 28], [8, 72], [14, 78]], 'accent');
const WING = [[50, 34], [16, 16], [10, 44], [26, 62], [50, 54]];
const mirror = (pts) => pts.map(([x, y]) => [100 - x, y]);

/** @type {Readonly<Record<string, { shapes: object[] }>>} */
export const THINGS = Object.freeze({
  // ---- the path of a meal
  mouth: { shapes: [path(LIPS, 'T', 'wash'), path([[12, 50], [32, 47], [50, 51], [68, 47], [88, 50]]), path([[34, 56], [50, 62], [66, 56]], 'accent')] },
  stomach: { shapes: [path(STOMACH, 'T', 'wash'), path(arc(60, 52, 12, 20, 300, 9), 'accent'), path([[66, 40], [72, 48], [62, 50]], 'accent')] },
  intestine: { shapes: [path([[16, 20], [74, 20], [83, 26], [83, 33], [74, 39], [26, 39], [17, 45], [17, 52], [26, 58], [74, 58], [83, 64], [83, 71], [74, 77], [20, 77]], 'T'), dots([[92, 30], [92, 50], [92, 70]], 'accent', 4.5)] },
  colon: { shapes: [path([[16, 88], [16, 26], [28, 12], [72, 12], [84, 26], [84, 76], [70, 90], [52, 90]], 'T'), path([[32, 88], [32, 34], [38, 28], [62, 28], [68, 34], [68, 68], [62, 74], [52, 74]], 'T'), line(16, 46, 32, 46), line(16, 66, 32, 66), line(68, 46, 84, 46), line(42, 12, 42, 28), line(60, 12, 60, 28), path([[52, 74], [52, 90]], 'accent')] },
  blood: { shapes: [path([[6, 30], [30, 24], [70, 32], [94, 26]]), path([[6, 74], [30, 68], [70, 76], [94, 70]]), circle(26, 48, 20, 'accent', 'wash'), circle(54, 54, 20, 'accent', 'wash'), circle(80, 46, 18, 'accent', 'wash'), dots([[26, 48], [54, 54], [80, 46]], 'accent', 3.4)] },
  // ---- states of one object
  padlock: { shapes: [path(SHACKLE), rect(50, 66, 54, 40, 'T', 'wash'), circle(50, 62, 10, 'accent', 'solid'), line(50, 64, 50, 76, 'accent')] },
  'padlock-open': { shapes: [path([[32, 34], [32, 22], [38, 10], [50, 5], [62, 10], [68, 22], [68, 48]]), rect(50, 66, 54, 40, 'T', 'wash'), circle(50, 62, 10, 'accent'), line(50, 64, 50, 76, 'accent')] },
  rays: { shapes: rays(40, 49, 10, 18) },
  // a result laid over the object that gave it: a small signed tab at its upper right
  plus: { shapes: [circle(86, 14, 22, 'accent', 'wash'), line(86, 6, 86, 22, 'accent'), line(78, 14, 94, 14, 'accent')] },
  minus: { shapes: [circle(86, 14, 22, 'accent', 'wash'), line(78, 14, 94, 14, 'accent')] },
  'rays-dim': { shapes: rays(41, 45, 5, 18) },
  current: { shapes: [line(6, 50, 94, 50), dots([[20, 50], [40, 50], [60, 50]], 'accent', 5), path([[76, 38], [92, 50], [76, 62]], 'accent'), path([[14, 30], [20, 24], [26, 30]], 'T'), path([[54, 76], [60, 70], [66, 76]], 'T')] },
  // ---- living things
  bird: { shapes: [path([[14, 58], [32, 44], [54, 42], [70, 30], [80, 30], [86, 36], [94, 39], [85, 43], [78, 58], [58, 70], [36, 68]], 'T', 'wash'), path([[40, 50], [54, 60], [68, 52]]), dots([[79, 36]], 'ink', 3), line(52, 70, 50, 84), line(60, 69, 60, 84), path([[14, 58], [4, 66]], 'accent')] },
  moth: { shapes: [path(WING, 'T', 'wash'), path(mirror(WING), 'T', 'wash'), path([[50, 28], [46, 44], [50, 72], [54, 44]], 'ink', 'solid'), path([[49, 28], [40, 14]]), path([[51, 28], [60, 14]]), dots([[28, 36], [72, 36]], 'accent', 4.5)] },
  fragments: { shapes: [circle(36, 38, 30, 'T', 'wash'), circle(66, 30, 16, 'T', 'wash'), circle(62, 64, 24, 'T', 'wash'), circle(32, 72, 12, 'T', 'wash'), dots([[82, 50], [48, 86], [16, 56]], 'accent', 4)] },
  // ---- weather and house
  vapour: { shapes: [...[26, 50, 74].map((x) => path([[x, 86], [x - 7, 70], [x + 7, 54], [x - 7, 38], [x, 24]], 'T')), ...[26, 50, 74].map((x) => path([[x - 7, 31], [x, 20], [x + 7, 31]], 'accent'))] },
  window: { shapes: [rect(44, 52, 56, 68, 'T', 'wash'), line(44, 18, 44, 86), line(16, 52, 72, 52), path([[72, 18], [92, 28], [92, 92], [72, 86]], 'accent')] },
  bolt: { shapes: [path([[56, 8], [24, 54], [45, 54], [38, 92], [76, 42], [54, 42]], 'accent', 'wash')] },
  // ---- tools
  wrench: { shapes: [path([[22, 86], [14, 78], [50, 42], [58, 50]], 'T', 'wash'), path([...arc(68, 32, 20, 100, 350, 9), [72, 32], [68, 28], [64, 12]], 'T', 'wash'), dots([[20, 80]], 'accent', 3.6)] },
  scalpel: { shapes: [path([[14, 88], [10, 82], [52, 42], [58, 48]], 'ink', 'wash'), path([[52, 42], [86, 10], [74, 44], [60, 50]], 'T', 'wash'), line(60, 50, 74, 44, 'accent')] },
  camera: { shapes: [rect(50, 58, 72, 46, 'T', 'wash'), rect(34, 30, 20, 10), circle(50, 58, 28), circle(50, 58, 12, 'accent', 'solid'), dots([[78, 44]], 'ink', 3)] },
  // ---- the centre of a set of values (a plotted mean or median with no object of its own)
  // the mean is where a beam with the values on it balances; the median is the middle of the values in order
  mean: { shapes: [line(8, 56, 92, 56), path([[44, 58], [33, 84], [55, 84], [44, 58]], 'accent', 'wash'), dots([[16, 49], [26, 49], [36, 49], [48, 49], [86, 49]], 'T', 5)] },
  median: { shapes: [line(8, 88, 92, 88), rect(18, 76, 11, 24, 'T', 'wash'), rect(34, 70, 11, 36, 'T', 'wash'), rect(50, 64, 11, 48, 'accent', 'wash'), rect(66, 58, 11, 60, 'T', 'wash'), rect(82, 46, 11, 84, 'T', 'wash'), line(50, 34, 50, 92, 'accent')] },
  // ---- the arithmetic of a proof line: evenness is pairs, 2m is two of the same
  slip: { shapes: [line(8, 88, 92, 88), circle(62, 22, 15, 'T', 'wash'), line(57, 31, 40, 58), line(40, 58, 18, 66), line(40, 58, 56, 78), line(50, 40, 74, 50), line(50, 40, 30, 32), path([[56, 78], [72, 84], [84, 80]], 'accent')] },
  // a whole number drawn as dots: even is every dot on a domino with a partner, odd is one left over,
  // 2m is two equal rows of m cells, a sum of two evens is two domino rows laid end to end
  pairs: { shapes: dominoes([26, 50, 74], 'T') },
  'pairs-twice': { shapes: [...dominoes([36, 52, 68, 84], 'T', 11), BRACE] },
  'pairs-sum': { shapes: [...dominoes([14, 32, 50], 'T', 11), ...dominoes([68, 86], 'accent', 11), path([[6, 84], [6, 92], [94, 92], [94, 84]], 'accent')] },
  odd: { shapes: [...dominoes([18, 40, 62], 'T'), circle(84, 36, 13, 'accent', 'solid'), circle(84, 64, 13, 'accent')] },
  twice: { shapes: [...cells([36, 58, 80], 34, 20, 'T'), ...cells([36, 58, 80], 66, 20, 'T'), BRACE] },
  'twice-sum': { shapes: [...cells([30, 46, 62], 34, 15, 'T'), ...cells([78, 93], 34, 15, 'accent'), ...cells([30, 46, 62], 66, 15, 'T'), ...cells([78, 93], 66, 15, 'accent'), BRACE] },
});

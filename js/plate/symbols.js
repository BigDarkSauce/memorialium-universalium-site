// The plate's own symbols and small graphs: what a node is drawn as when no modelled prop of the
// scene library fits it (js/plate/picture.js chooses). Each is a Glyph (SPEC section 6): plain
// shapes in a 100 by 100 box, inked by js/plate/glyph.js with the same burin as everything else.
// The tone "T" stands for the hue of the node's own group, so a symbol takes the colour of what it
// means; "accent" marks the one part of the symbol that carries the point (the tail of a
// distribution, the few in a crowd, the cross of an objection). Pure data; no DOM.

import { THINGS } from './symbols-things.js';

const arc = (cx, cy, r, a0, a1, n = 8) => Array.from({ length: n + 1 }, (_, i) => { const a = ((a0 + ((a1 - a0) * i) / n) * Math.PI) / 180; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; });
const line = (x1, y1, x2, y2, tone = 'ink') => ({ t: 'line', pts: [[x1, y1], [x2, y2]], tone });
const path = (pts, tone = 'ink', fill) => ({ t: 'path', pts, tone, ...(fill ? { fill } : {}) });
const circle = (x, y, d, tone = 'ink', fill = 'none') => ({ t: 'circle', at: [x, y], size: [d, d], tone, fill });
const rect = (x, y, w, h, tone = 'ink', fill = 'none') => ({ t: 'rect', at: [x, y], size: [w, h], tone, fill });
const dots = (pts, tone = 'ink', r = 4.2) => ({ t: 'dots', pts, tone, r });
const grid = (cols, rows, x0, y0, dx, dy) => Array.from({ length: cols * rows }, (_, i) => [x0 + (i % cols) * dx, y0 + Math.floor(i / cols) * dy]);

/** The bell of a normal curve over the axis y = 80, from x = 10 to x = 90. */
const bellAt = (x) => 80 - 58 * Math.exp(-(((x - 50) / 15) ** 2) / 2);
const bell = (from, to, n = 16) => Array.from({ length: n + 1 }, (_, i) => { const x = from + ((to - from) * i) / n; return [x, bellAt(x)]; });
const AXIS = line(8, 80, 92, 80);
const BUBBLE = [[18, 22], [82, 22], [87, 28], [87, 58], [82, 64], [50, 64], [34, 82], [36, 64], [18, 64], [13, 58], [13, 28]];
const POT = [[20, 40], [80, 40], [75, 82], [25, 82]];
const people = grid(5, 4, 18, 22, 16, 18);

/** @type {Readonly<Record<string, { shapes: object[] }>>} */
export const SYMBOLS = Object.freeze({
  // ---- argument and proof
  question: { shapes: [path([[33, 38], [35, 26], [43, 18], [54, 16], [64, 21], [68, 31], [64, 42], [54, 49], [50, 57], [50, 65]]), dots([[50, 80]], 'accent', 5.5)] },
  speech: { shapes: [path(BUBBLE, 'T', 'wash'), line(26, 36, 74, 36), line(26, 49, 60, 49)] },
  objection: { shapes: [path(BUBBLE, 'T', 'wash'), line(38, 31, 62, 55, 'accent'), line(62, 31, 38, 55, 'accent')] },
  magnifier: { shapes: [circle(42, 42, 48, 'T', 'wash'), line(60, 60, 86, 86), line(30, 48, 30, 40), line(40, 48, 40, 32), line(50, 48, 50, 37)] },
  book: { shapes: [path([[50, 30], [18, 23], [18, 72], [50, 79]], 'T', 'wash'), path([[50, 30], [82, 23], [82, 72], [50, 79]], 'T', 'wash'), line(26, 38, 43, 41), line(26, 50, 43, 53), line(57, 41, 74, 38), line(57, 53, 74, 50)] },
  given: { shapes: [rect(50, 56, 58, 46, 'T', 'wash'), line(31, 48, 69, 48), line(31, 60, 60, 60), line(50, 22, 50, 35), circle(50, 20, 11, 'accent', 'solid')] },
  steps: { shapes: [path([[14, 84], [14, 64], [36, 64], [36, 46], [58, 46], [58, 28], [82, 28]]), path([[74, 20], [84, 28], [74, 36]], 'accent')] },
  therefore: { shapes: [circle(50, 26, 15, 'accent', 'solid'), circle(30, 58, 15, 'ink', 'solid'), circle(70, 58, 15, 'ink', 'solid'), line(22, 80, 78, 80), line(22, 87, 78, 87)] },
  sum: { shapes: [path([[70, 26], [70, 20], [30, 20], [52, 50], [30, 80], [70, 80], [70, 74]])] },
  independent: { shapes: [circle(29, 50, 32, 'T', 'wash'), circle(71, 50, 32, 'T', 'wash'), line(50, 22, 50, 78, 'accent')] },
  // ---- states, stages, events
  station: { shapes: [line(26, 86, 74, 86), line(40, 86, 40, 16), path([[40, 18], [76, 29], [40, 42]], 'T', 'wash')] },
  cycle: { shapes: [path(arc(50, 50, 30, 200, 340)), path([[70, 30], [78, 40], [66, 43]], 'accent'), path(arc(50, 50, 30, 20, 160)), path([[30, 70], [22, 60], [34, 57]], 'accent'), circle(50, 50, 16, 'T', 'wash')] },
  split: { shapes: [circle(28, 50, 34, 'T', 'wash'), line(46, 43, 62, 33), line(46, 57, 62, 67), circle(76, 28, 22, 'T', 'wash'), circle(76, 72, 22, 'T', 'wash')] },
  calendar: { shapes: [rect(50, 56, 62, 54, 'T', 'wash'), line(19, 42, 81, 42), line(34, 20, 34, 34), line(66, 20, 66, 34), dots(grid(3, 2, 34, 54, 16, 14), 'ink', 3), dots([[66, 68]], 'accent', 4.5)] },
  carrier: { shapes: [path([[50, 18], [78, 34], [78, 66], [50, 82], [22, 66], [22, 34]], 'T', 'wash'), dots([[41, 50], [59, 50]], 'accent', 6)] },
  // ---- quantities: the small graphs
  bell: { shapes: [AXIS, path([...bell(68, 90, 6), [90, 80], [68, 80]], 'accent', 'solid'), path(bell(10, 90)), line(68, 84, 68, bellAt(68) - 8, 'accent')] },
  pie: { shapes: [circle(50, 50, 64, 'T', 'wash'), path([[50, 50], ...arc(50, 50, 32, -90, 8, 7)], 'accent', 'solid'), line(50, 50, 50, 18), line(50, 50, 81.7, 54.5)] },
  bars: { shapes: [line(12, 84, 90, 84), line(12, 84, 12, 16), rect(28, 68, 14, 32, 'T', 'wash'), rect(50, 58, 14, 52, 'T', 'wash'), rect(72, 44, 14, 80, 'accent', 'wash')] },
  trend: { shapes: [line(12, 84, 90, 84), line(12, 84, 12, 16), path([[16, 76], [34, 66], [50, 52], [66, 44], [86, 22]], 'accent')] },
  crowd: { shapes: [dots(people.filter((_, i) => ![6, 13, 17].includes(i)), 'T', 5), dots([people[6], people[13], people[17]], 'accent', 5)] },
  sample: { shapes: [dots(people.filter((_, i) => ![7, 8, 12, 13].includes(i)), 'T', 5), dots([people[7], people[8], people[12], people[13]], 'accent', 5), circle(58, 49, 42, 'accent')] },
  test: { shapes: [path([[40, 14], [40, 72], [44, 82], [56, 82], [60, 72], [60, 14]]), path([[40, 48], [60, 48], [60, 72], [56, 82], [44, 82], [40, 72]], 'T', 'wash'), line(34, 14, 66, 14), line(72, 34, 88, 34, 'accent'), line(80, 26, 80, 42, 'accent')] },
  alarm: { shapes: [path([[28, 68], [33, 42], [41, 28], [50, 24], [59, 28], [67, 42], [72, 68]], 'accent', 'wash'), line(22, 68, 78, 68), circle(50, 77, 9, 'ink', 'solid'), line(50, 14, 50, 24), path(arc(50, 46, 40, -62, -28, 4)), path(arc(50, 46, 40, -152, -118, 4))] },
  pill: { shapes: [path([...arc(34, 50, 18, 90, 270, 8), ...arc(66, 50, 18, -90, 90, 8)], 'T', 'wash'), line(50, 32, 50, 68), path([...arc(34, 50, 18, 90, 270, 8), [50, 32], [50, 68]], 'accent', 'hatch')] },
  dice: { shapes: [rect(50, 50, 58, 58, 'T', 'wash'), dots([[34, 34], [66, 34], [50, 50], [34, 66], [66, 66]], 'ink', 5)] },
  // ---- the soup of the sampling analogy
  pot: { shapes: [path(POT, 'T', 'wash'), line(14, 40, 86, 40), path([[36, 30], [40, 22], [36, 14]]), path([[52, 30], [56, 22], [52, 14]]), path([[68, 30], [72, 22], [68, 14]])] },
  skim: { shapes: [path(POT, 'T', 'wash'), line(14, 40, 86, 40), path([[21, 41], [79, 41], [78, 52], [22, 52]], 'accent', 'solid')] },
  spoon: { shapes: [{ t: 'ellipse', at: [34, 38], size: [40, 28], rot: 40, tone: 'T', fill: 'wash' }, line(47, 50, 88, 86)] },
  // ---- particular things the scene library has no model of (symbols-things.js)
  ...THINGS,
  // ---- the last resort: a plain mark that still tells the two sides of an analogy apart
  thing: { shapes: [path([[50, 16], [84, 50], [50, 84], [16, 50]], 'T', 'wash'), circle(50, 50, 14, 'ink', 'solid')] },
});

export const SYMBOL_NAMES = Object.freeze(Object.keys(SYMBOLS));

/**
 * A symbol with its "T" shapes set in the hue of the node it stands for.
 * @param {string} name @param {string} tone a tone of the plate (a..e, ink, accent)
 * @returns {{ shapes: object[] }}
 * @throws {RangeError} for a name that is not a symbol
 */
export function symbolIn(name, tone) {
  const sym = SYMBOLS[name];
  if (!sym) throw new RangeError(`symbols: no symbol named ${JSON.stringify(name)}`);
  return { shapes: sym.shapes.map((s) => (s.tone === 'T' ? { ...s, tone } : s)) };
}

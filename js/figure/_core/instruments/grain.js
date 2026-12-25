/**
 * Grain sizes drawn to one stated scale (docs/research/43 "Pictures"). Pure.
 *
 *   grainScale({ grains, from, beyond?, quote, says }) -> picture
 *
 * The scale runs from 0 to 1 mm, the same in every picture, with the eye line at 0.5 mm (the line the chapter draws
 * between crystals one can and cannot see). Each grain is a hexagon as wide as its stated size, laid side by side
 * from `from` (mm). `beyond` (mm) says the stated sizes run past the scale: a chevron at the scale's end, never a
 * grain drawn at a size nobody stated. No words inside: the row's name and clue stand beside the picture.
 */
const r2 = (v) => Math.round(v * 100) / 100 + 0;
const P = (en, ru) => Object.freeze({ en, ru });

export const GRAIN_SCALE = Object.freeze({ mm: 1, eye: 0.5, unit: 64 });
const X0 = 2; const BASE = 38; const TOP = 4;
const xOf = (mm) => r2(X0 + mm * GRAIN_SCALE.unit);

/** A hexagon `w` wide standing on the base line, its height the width (a grain seen in section). */
function hexagon(x, w) {
  const h = Math.min(w, BASE - TOP); const q = w / 4; const y = BASE - 1; const mid = r2(y - h / 2);
  return `M ${r2(x + q)} ${y} L ${r2(x + w - q)} ${y} L ${r2(x + w)} ${mid} L ${r2(x + w - q)} ${r2(y - h)} L ${r2(x + q)} ${r2(y - h)} L ${r2(x)} ${mid} Z`;
}

/**
 * @param {{ grains: number[], from?: number, beyond?: number, quote: string, quotes?: string[], says?: { en: string, ru: string } }} o
 *   grains in mm, as stated; `quote` (and `quotes`) the source's own words that state them
 */
export function grainScale({ grains, from = 0, beyond = null, quote, quotes = [], says = null }) {
  if (!quote) throw new Error('grainScale: name the quote its sizes stand in');
  if (!Array.isArray(grains) || !grains.length || grains.some((g) => !(g > 0))) throw new RangeError('grainScale: one stated size per grain, in mm');
  const end = xOf(GRAIN_SCALE.mm);
  const objects = [
    { id: 'rule', kind: 'path', d: `M ${X0} ${BASE} L ${end} ${BASE}`, ink: 'ink-3', width: 1.2 },
    { id: 'zero', kind: 'path', d: `M ${X0} ${BASE - 3} L ${X0} ${BASE + 3}`, ink: 'ink-3', width: 1 },
    { id: 'mm', kind: 'path', d: `M ${end} ${BASE - 3} L ${end} ${BASE + 3}`, ink: 'ink-3', width: 1 },
    // The eye line: what stands left of it cannot be told apart by eye, what stands right of it can.
    { id: 'eye', kind: 'path', d: `M ${xOf(GRAIN_SCALE.eye)} ${TOP - 2} L ${xOf(GRAIN_SCALE.eye)} ${BASE + 3}`, ink: 'ink-2', width: 1, dash: '2 2' },
  ];
  let at = from;
  grains.forEach((g, i) => {
    if (at + g > GRAIN_SCALE.mm + 1e-9) throw new RangeError('grainScale: the grains run past the 1 mm scale');
    objects.push({ id: `g${i}`, kind: 'path', d: hexagon(xOf(at), g * GRAIN_SCALE.unit), ink: 'ink', fill: 'paper-2', width: 1 });
    at += g;
  });
  if (beyond) objects.push({ id: 'beyond', kind: 'path', d: `M ${r2(end + 2)} ${BASE - 5} L ${r2(end + 7)} ${BASE} L ${r2(end + 2)} ${BASE + 5}`, ink: 'ink-2', width: 1.2 });
  const said = says ?? P(`grains of ${grains.join(', ')} mm on a 1 mm scale (quoted)`, `зёрна ${grains.join(', ')} мм на шкале 1 мм (цитата)`);
  return {
    source: 'model', instrument: 'grainScale', w: r2(end + (beyond ? 9 : 2)), h: BASE + 4, objects,
    provenance: 'sizes quoted from the source, drawn to one 1 mm scale', says: said,
    binds: [quote, ...quotes].map((q) => ({ name: q, from: 'quote', cites: [q] })),
  };
}

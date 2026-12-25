/**
 * The heads and tails of the atlas's relations as SVG markers, one per kind named by js/core/know/relations.js.
 * A head says the type (docs/research/38): open = raises, bar = lowers or blocks, circle = polarity unknown, filled =
 * flows or follows, chevron = order, notch = undermines, diamond = part of. Tails: bar = from a start, hollow = derived from.
 * Drawn in map units at the tip; `orient: auto-start-reverse` turns a tail to face backwards.
 */
const SHAPES = Object.freeze({
  open: { d: 'M1 1 L11 6 L1 11', fill: false },
  filled: { d: 'M0 0.5 L12 6 L0 11.5 Z', fill: true },
  chevron: { d: 'M2 1 L11 6 L2 11 L5 6 Z', fill: true },
  bar: { d: 'M10 0 L10 12', fill: false },
  notch: { d: 'M1 1 L11 6 L1 11 M6 0 L4 12', fill: false },
  diamond: { d: 'M0 6 L6 1 L12 6 L6 11 Z', fill: true },
  circle: { d: 'M12 6 A5 5 0 1 0 2 6 A5 5 0 1 0 12 6 Z', fill: false },
  'tail-bar': { d: 'M10 0 L10 12', fill: false },
  'tail-hollow': { d: 'M0 6 L6 1 L12 6 L6 11 Z', fill: false },
});

/** Marker names this module draws: a head kind, or `tail-<kind>`. */
export const HEADS = new Set(Object.keys(SHAPES));

/** @param {(tag: string, attrs: object, kids?: Node[]) => Element} h @returns {Element[]} */
export function headMarkers(h) {
  return Object.entries(SHAPES).map(([name, s]) => h('marker', {
    id: `amap-head-${name}`, viewBox: '-1 -1 14 14', refX: 11, refY: 6, markerWidth: 13, markerHeight: 13,
    orient: 'auto-start-reverse', markerUnits: 'userSpaceOnUse',
  }, [h('path', { class: `amap__head${s.fill ? ' amap__head--fill' : ''}`, d: s.d })]));
}

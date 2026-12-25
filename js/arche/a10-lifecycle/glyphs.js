/**
 * Pattern A10: small line drawings of what a stage IS, drawn over its box on the wide plate, so a lifecycle shows
 * its organism and not only labelled boxes. Pure. Drawn from general anatomy (proportions only; no artwork copied):
 *
 *   egg-raft  a row of eggs floating side by side      larva   a segmented body, head first, short bristles
 *   pupa      the comma: a rounded head-and-thorax and a curled tail
 *   adult     a slender body, two narrow wings, six legs and the proboscis
 *
 * glyphObjects(kind, cx, by, { id, ink, opacity }) -> mu-fig/1 objects in a 44 by 26 box centred on cx, its foot at
 * by. A lesson names a stage's drawing in `model.glyphs` ({ stateId: kind }); an unknown kind draws nothing.
 */
const r = (n) => Math.round(n * 10) / 10;
const poly = (pts) => pts.map(([x, y], i) => `${i ? 'L' : 'M'}${r(x)} ${r(y)}`).join('');
const ring = (cx, cy, rx, ry, n = 12) => `${poly(Array.from({ length: n }, (_, i) => [cx + rx * Math.cos((2 * Math.PI * i) / n), cy + ry * Math.sin((2 * Math.PI * i) / n)]))}Z`;

const SHAPES = Object.freeze({
  'egg-raft': (x, y) => ({
    paths: [poly([[x - 21, y - 3], [x + 21, y - 3]])],
    rings: [-15, -9, -3, 3, 9, 15].map((dx) => ring(x + dx, y - 9, 2.6, 6, 10)),
  }),
  larva: (x, y) => {
    const body = [[x - 20, y - 10], [x - 12, y - 12], [x - 2, y - 12], [x + 8, y - 11], [x + 16, y - 9]];
    return {
      paths: [poly(body), poly(body.map(([px, py]) => [px, py + 5]).reverse()),
        ...[-12, -4, 4, 12].map((dx) => poly([[x + dx, y - 12.5], [x + dx, y - 6]])),
        ...[-16, -6, 4].map((dx) => poly([[x + dx, y - 12], [x + dx - 2, y - 17]]))],
      rings: [ring(x - 22, y - 8, 3.4, 3.4, 10)],
    };
  },
  pupa: (x, y) => ({
    paths: [poly([[x + 2, y - 14], [x + 10, y - 8], [x + 9, y - 1], [x + 3, y + 1], [x - 2, y - 2]])],
    rings: [ring(x - 6, y - 12, 9, 7.5, 14)],
  }),
  adult: (x, y) => ({
    paths: [poly([[x - 18, y - 6], [x + 14, y - 14]]),
      poly([[x - 2, y - 11], [x - 12, y - 24], [x - 4, y - 23], [x + 3, y - 12]]),
      poly([[x + 2, y - 12], [x + 4, y - 26], [x + 9, y - 22], [x + 6, y - 13]]),
      ...[-8, -2, 4].flatMap((dx) => [poly([[x + dx, y - 9], [x + dx - 4, y - 2], [x + dx - 6, y + 2]]), poly([[x + dx, y - 9], [x + dx + 3, y - 2], [x + dx + 6, y + 1]])]),
      poly([[x + 14, y - 14], [x + 22, y - 17]])],
    rings: [ring(x + 14, y - 14, 2.6, 2.6, 8)],
  }),
});

export const GLYPH_KINDS = Object.freeze(Object.keys(SHAPES));

export function glyphObjects(kind, cx, by, { id, ink = 'ink-2', opacity = 1 } = {}) {
  const shape = Object.hasOwn(SHAPES, kind) ? SHAPES[kind](cx, by) : null;
  if (!shape) return [];
  return [
    ...shape.paths.map((d, i) => ({ id: `${id}.g${i}`, kind: 'path', d, ink, width: 1.3, opacity })),
    ...shape.rings.map((d, i) => ({ id: `${id}.r${i}`, kind: 'path', d, ink, width: 1.2, fill: 'paper-lit', opacity })),
  ];
}

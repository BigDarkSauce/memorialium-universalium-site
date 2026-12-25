/** Reading the map without drawing it: sentences, the outline twin, arrow keys, JSON Canvas. Pure. */
import { LANGS, indexAtlas, list, own } from './schema.js';

const langOf = (lang) => (LANGS.includes(lang) ? lang : 'en');

/** "<from> <phrase> <to>", or null when there is no such edge. A concept is said by its claim, not by its card's title. */
export function sentenceOf(atlas, edgeId, lang = 'en') {
  const ix = indexAtlas(atlas);
  const e = ix.edge(edgeId);
  if (!e) return null;
  const l = langOf(lang);
  const name = (id) => own(ix.node(id)?.claim, l) ?? own(ix.node(id)?.title, l) ?? id;
  return `${name(e.from)} ${own(e.phrase, l) ?? e.type} ${name(e.to)}`;
}

/**
 * The map as a tree for a screen reader: each unit, then its questions with their reasoning nodes, then
 * its concepts, then the parts of its model. Every node appears once; an item lists its edges as sentences.
 * @returns {{ id: string, label: string, zoom: string, kind: string, edges: string[], children: object[] }[]}
 */
export function outlineOf(atlas, lang = 'en') {
  const l = langOf(lang);
  const ix = indexAtlas(atlas);
  const item = (n, children = []) => ({
    id: n.id, label: own(n.title, l) ?? n.id, zoom: n.zoom, kind: n.kind,
    edges: list(atlas.edges).filter((e) => e.from === n.id || e.to === n.id).map((e) => sentenceOf(atlas, e.id, l)),
    children,
  });
  return ix.at('chapter').filter((n) => n.kind === 'unit').map((unit) => item(unit, [
    ...ix.children(unit.id).filter((n) => n.kind === 'question').map((q) => item(q, ix.children(q.id).map((n) => item(n)))),
    ...ix.children(unit.id).filter((n) => n.zoom === 'course').map((n) => item(n)),
    ...ix.children(unit.id).filter((n) => n.zoom === 'part').map((n) => item(n)),
  ]));
}

const SIDE = Object.freeze({ left: [0, -1], right: [0, 1], up: [-1, 0], down: [1, 0] });

/**
 * The node an arrow key moves to, or null at the edge of the map. Left and right go to the nearest column
 * that holds a node, at the nearest row; up and down go along the column. So every node can be reached.
 */
export function neighbourOf(atlas, zoom, id, dir) {
  const grid = own(atlas?.grid, zoom);
  const here = own(grid, id);
  const step = own(SIDE, dir);
  if (!Array.isArray(here) || step === undefined) return null;
  const [row, col] = here;
  const cells = Object.entries(grid).filter(([other]) => other !== id).map(([other, [r, c]]) => ({ id: other, r, c }));
  const nearest = (items, key, tie) => items.slice().sort((a, b) => key(a) - key(b) || tie(a) - tie(b) || (a.id < b.id ? -1 : 1))[0]?.id ?? null;
  if (step[0] !== 0) {
    const ahead = cells.filter((x) => x.c === col && (x.r - row) * step[0] > 0);
    return nearest(ahead, (x) => Math.abs(x.r - row), () => 0);
  }
  const ahead = cells.filter((x) => (x.c - col) * step[1] > 0);
  return nearest(ahead, (x) => Math.abs(x.c - col), (x) => Math.abs(x.r - row));
}

/** One zoom in the fields of JSON Canvas 1.0 (x, y, width, height; fromNode, toNode, label). */
export function toCanvas(atlas, zoom, lang = 'en') {
  const l = langOf(lang);
  const ix = indexAtlas(atlas);
  return {
    nodes: ix.at(zoom).map((n) => ({ id: n.id, type: 'text', text: own(n.title, l) ?? n.id, x: n.x, y: n.y, width: n.w, height: n.h })),
    edges: ix.edgesAt(zoom).map((e) => ({ id: e.id, fromNode: e.from, toNode: e.to, toEnd: 'arrow', label: own(e.phrase, l) ?? e.type })),
  };
}

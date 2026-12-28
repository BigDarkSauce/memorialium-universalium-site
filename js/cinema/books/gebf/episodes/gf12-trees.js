/**
 * Station gf12 (book gebf): the parse trees dive gf12d1 draws as roots, written as data and checked (gf12-rigor.js
 * 'gf12d1.trees'): every node splits by a rule of its grammar and the tips spell the string. layoutTree places a tree for the
 * soil box: tips evenly along the bottom, each inner node over the middle of its children, depth downward.
 */
const N = (sym, ...kids) => Object.freeze(kids.length ? { sym, kids: Object.freeze(kids) } : { sym });
const d2 = () => N('d', N('2'));
const eps = () => N('ε');

export const AMB = Object.freeze({ E: [['E', '+', 'E'], ['E', '×', 'E'], ['d']], d: [['2']] });
export const PREC = Object.freeze({ E: [['E', '+', 'T'], ['T']], T: [['T', '×', 'F'], ['F']], F: [['d']], d: [['2']] });
export const PS = Object.freeze({ S: [['(', 'S', ')', 'S'], ['ε']] });
export const SPS = Object.freeze({ S: [['S', '(', 'S', ')', 'S'], ['ε']] });

export const TREES = Object.freeze([
  Object.freeze({ id: 'times-root', kind: 'amb', grammar: AMB, yields: '2+2×2', value: 8, root: N('E', N('E', N('E', d2()), N('+'), N('E', d2())), N('×'), N('E', d2())) }),
  Object.freeze({ id: 'plus-root', kind: 'amb', grammar: AMB, yields: '2+2×2', value: 6, root: N('E', N('E', d2()), N('+'), N('E', N('E', d2()), N('×'), N('E', d2()))) }),
  Object.freeze({ id: 'layered', kind: 'prec', grammar: PREC, yields: '2+2×2', value: 6, root: N('E', N('E', N('T', N('F', d2()))), N('+'), N('T', N('T', N('F', d2())), N('×'), N('F', d2()))) }),
  Object.freeze({ id: 'brackets', kind: 'ps', grammar: PS, yields: '(())()', root: N('S', N('('), N('S', N('('), N('S', eps()), N(')'), N('S', eps())), N(')'), N('S', N('('), N('S', eps()), N(')'), N('S', eps()))) }),
  Object.freeze({ id: 'sps-a', kind: 'sps', grammar: SPS, yields: '()()', root: N('S', N('S', eps()), N('('), N('S', eps()), N(')'), N('S', N('S', eps()), N('('), N('S', eps()), N(')'), N('S', eps()))) }),
  Object.freeze({ id: 'sps-b', kind: 'sps', grammar: SPS, yields: '()()', root: N('S', N('S', N('S', eps()), N('('), N('S', eps()), N(')'), N('S', eps())), N('('), N('S', eps()), N(')'), N('S', eps())) }),
]);
export const tree = (id) => TREES.find((t) => t.id === id);

/**
 * Positions for a tree: { nodes: [{ sym, u, v, leaf }], edges: [[from, to]] } in board units; tips from x0 step dx at the
 * bottom row (v = yBottom); depth d at yTop - d * dy (inner nodes), tips all on the bottom row. Empty tips (ε) sit just under
 * their parent instead of taking a place in the row.
 */
export function layoutTree(root, { x0 = 0, dx = 0.3, yTop = 0.8, dy = 0.3, yBottom = -0.8 } = {}) {
  const nodes = []; const edges = []; let col = 0;
  const walk = (x, depth) => {
    const i = nodes.length; nodes.push({ sym: x.sym, u: 0, v: yTop - depth * dy, leaf: !x.kids });
    if (!x.kids) { if (x.sym === 'ε') { nodes[i].eps = true; } else { nodes[i].u = x0 + col * dx; nodes[i].v = yBottom; col += 1; } return i; }
    const kids = x.kids.map((k) => walk(k, depth + 1)); kids.forEach((k) => edges.push([i, k]));
    const placed = kids.filter((k) => !nodes[k].eps && !Number.isNaN(nodes[k].u));
    nodes[i].u = placed.length ? placed.reduce((s, k) => s + nodes[k].u, 0) / placed.length : NaN;
    return i;
  };
  walk(root, 0);
  // empty tips and inner nodes with only empty tips: under their parent, a little to its side
  const down = [...edges].reverse();
  for (const [a, b] of down) if (Number.isNaN(nodes[b].u)) nodes[b].u = nodes[a].u + 0.14;
  for (const [a, b] of down) if (nodes[b].eps) { nodes[b].u = nodes[a].u; nodes[b].v = nodes[a].v - dy * 0.6; }
  return { nodes, edges };
}

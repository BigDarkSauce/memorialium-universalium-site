/**
 * A long chain across, folded into two bands for a narrow stage (data.fold). Pure.
 *
 * The bands keep the reading direction (each left to right); the split is where the bands are narrowest, with the
 * fewest links crossing and none running back. A crossing link runs down from its cause, along its own run in the
 * gap between the bands (where its phrase stands), and into its effect from above. Each crossing link has a run of
 * its own, so no two share a line and no link runs over another's phrase: out of the bottom of its cause (the last
 * box of its column) and into the top of its effect (the first of its column); a box lower down is entered from its
 * left, and a box higher up is left by its right side, down the column gap beside it.
 *
 *   splitOf(cols, links, colOf, gaps)  -> { k, w }: k is the first column of the second band (null when no fold helps)
 *   runsOf(nodes, links, top, pitch)   -> { linkId: { y, pa?, pb? } }: each crossing link's run height and its ports
 *   foldRoute(a, b, p, id)             -> { points, run }: the points of a link from band 0 to band 1, the run's segment
 */
const round = (n) => Math.round(n * 100) / 100 + 0;
const HALF = 4;

/** A band's width: its columns and the gaps between them (gaps[i] follows column i). */
const bandW = (cols, gaps, from, to) => cols.slice(from, to).reduce((s, c) => s + c.w, 0) + gaps.slice(from, to - 1).reduce((s, g) => s + g, 0);

/** @param {{ w: number }[]} cols @param {{ from: string, to: string }[]} links @param {Map<string, number>} colOf */
export function splitOf(cols, links, colOf, gaps) {
  // A fold must save a fifth of the width; among those, the fewest crossing links, then the latest split.
  const flatW = bandW(cols, gaps, 0, cols.length); const options = [];
  for (let k = 1; k < cols.length; k += 1) {
    const across = links.filter((l) => colOf.has(l.from) && colOf.has(l.to) && (colOf.get(l.from) < k) !== (colOf.get(l.to) < k));
    if (across.some((l) => colOf.get(l.from) >= k)) continue;                 // a link that would run back up
    // The last column of the first band keeps half a gap on its right when a crossing link leaves from it.
    const tail = across.some((l) => colOf.get(l.from) === k - 1) ? gaps[k - 1] / 2 : 0;
    const w = Math.max(bandW(cols, gaps, 0, k) + tail, bandW(cols, gaps, k, cols.length));
    if (w <= flatW * 0.8) options.push({ k, w: round(w), tail, crossing: across.length });
  }
  // Among the fewest crossings, the latest split: the chain is read whole before the consequences it fans into.
  options.sort((a, b) => a.crossing - b.crossing || b.k - a.k);
  return options[0] ?? null;
}

/** Where a crossing link comes down: its cause's bottom edge (pa), or the column gap beside it. */
const sourceX = (a, r) => (Number.isFinite(r.pa) ? r.pa : round(a.colRight + a.gapRight / 2));
const targetX = (b, r) => (Number.isFinite(r.pb) ? r.pb : round(b.x - Math.max(16, (b.gapLeft ?? 32) / 2)));

/** The ports along one edge, in the order of the runs (the highest run first, at the left). */
function ports(nodes, links, order, key, edge) {
  const out = {};
  for (const [id, n] of Object.entries(nodes)) {
    const at = order.filter((l) => l[key] === id && edge(n));
    const left = n.x + HALF + 3; const right = n.x + n.w - HALF - 3;
    at.forEach((l, i) => { out[l.id] = round(left + ((right - left) * (i + 1)) / (at.length + 1)); });
  }
  return out;
}

/** The runs of one order: ports, heights, and how often a link's drop meets another's run. */
function tryOrder(nodes, order, top, pitch) {
  const pa = ports(nodes, order, order, 'from', (n) => n.last !== false);
  const pb = ports(nodes, order, order, 'to', (n) => n.first);
  const runs = order.map((l, i) => {
    const r = { y: round(top + pitch * (i + 0.5)), ...(pa[l.id] !== undefined ? { pa: pa[l.id] } : {}), ...(pb[l.id] !== undefined ? { pb: pb[l.id] } : {}) };
    return { id: l.id, r, s: sourceX(nodes[l.from], r), t: targetX(nodes[l.to], r) };
  });
  let crossings = 0;
  for (const p of runs) for (const q of runs) {
    if (p === q) continue;
    const lo = Math.min(q.s, q.t) - 2; const hi = Math.max(q.s, q.t) + 2;
    // p's drop from its cause meets q's run when q runs higher; p's drop into its effect, when q runs lower.
    if (q.r.y < p.r.y && p.s > lo && p.s < hi) crossings += 1;
    if (q.r.y > p.r.y && p.t > lo && p.t < hi) crossings += 1;
  }
  return { crossings, runs };
}

function* permutations(xs) {
  if (xs.length <= 1) { yield xs; return; }
  for (let i = 0; i < xs.length; i += 1) for (const rest of permutations([...xs.slice(0, i), ...xs.slice(i + 1)])) yield [xs[i], ...rest];
}

/**
 * Each crossing link's run, `pitch` apart from the top of the gap between the bands: the order of runs (and of the
 * ports along each edge) that makes the fewest drops meet another link's run; among equals, the first by where the
 * causes stand. nodes carry `last` and `first` (the bottom and top box of their columns).
 */
export function runsOf(nodes, links, top, pitch) {
  const base = links.filter((l) => nodes[l.from] && nodes[l.to])
    .sort((p, q) => nodes[p.from].x - nodes[q.from].x || nodes[p.to].x - nodes[q.to].x || (p.id < q.id ? -1 : 1));
  let best = null;
  const orders = base.length <= 6 ? permutations(base) : [base];
  for (const order of orders) {
    const t = tryOrder(nodes, order, top, pitch);
    if (!best || t.crossings < best.crossings) best = t;
    if (best.crossings === 0) break;
  }
  return Object.fromEntries((best?.runs ?? []).map((x) => [x.id, x.r]));
}

/** a, b: placed nodes with `band`, `colRight`, `gapRight` (the gap after their column); p.fold = { yRun, runs }. */
export function foldRoute(a, b, p, id) {
  const r = p.fold.runs?.[id] ?? { y: p.fold.yRun };
  const y = r.y;
  // Down from the cause's bottom edge, or, for a box with another below it, out of its right side and down its gap.
  const out = Number.isFinite(r.pa) ? [[r.pa, round(a.y + a.h + 1)], [r.pa, y]] : [[round(a.x + a.w + 1), a.cy], [sourceX(a, r), a.cy], [sourceX(a, r), y]];
  const run = out.length - 1;
  // The top box of its column is entered from above; one lower down from its left, so no line crosses a box.
  if (b.first) { const x = Number.isFinite(r.pb) ? r.pb : b.cx; return { points: [...out, [x, y], [x, b.y]], run }; }
  const lane = targetX(b, r);
  return { points: [...out, [lane, y], [lane, b.cy], [b.x, b.cy]], run };
}

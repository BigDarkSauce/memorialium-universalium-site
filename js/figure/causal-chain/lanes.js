/**
 * Lanes for the links of a causal chain that skip a layer (causal-chain/model.js). Pure.
 *
 * A link from layer s to layer e > s + 1 never runs through the layers between: it leaves its cause by one edge,
 * runs along a lane beside the whole chain (above or below it across, left or right of it down) and comes back in
 * to its effect by the same side. Links on one side nest like brackets: a link inside another's span runs on a
 * lane nearer the boxes, so no lane crosses another's sign or phrase. Two links whose spans interleave would
 * cross once if they shared a side: the second takes the other side whenever it may.
 *
 *   assignLanes(spans, order)  -> Map id -> { side, lane }
 *     spans: [{ id, s, e, sides }]: the first and last layer, the sides this link may take (its ends' edges must be
 *     free there: the top box of a column for above, and so on); order: the sides, the one preferred first
 *   edgeOrder(entries, exits)  -> the ids along one edge of a box, from the side its entries come from
 *     entries, exits: [{ id, lane }]
 */

const interleaves = (a, b) => (a.s < b.s && b.s < a.e && a.e < b.e) || (b.s < a.s && a.s < b.e && b.e < a.e);
const overlaps = (a, b) => Math.max(a.s, b.s) < Math.min(a.e, b.e);

/** Shorter spans first, so a span nested inside another already has its lane when the outer one is placed. */
export function assignLanes(spans, order) {
  const out = new Map(); const placed = [];
  const sorted = [...spans].sort((a, b) => (a.e - a.s) - (b.e - b.s) || a.s - b.s || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
  for (const sp of sorted) {
    const options = order.filter((side) => sp.sides.includes(side)).map((side, rank) => {
      const on = placed.filter((q) => q.side === side);
      const lane = Math.max(-1, ...on.filter((q) => overlaps(q, sp)).map((q) => q.lane)) + 1;
      return { side, lane, crossings: on.filter((q) => interleaves(q, sp)).length, used: on.length, rank };
    });
    if (!options.length) continue;
    options.sort((a, b) => a.crossings - b.crossings || a.lane - b.lane || a.used - b.used || a.rank - b.rank);
    const best = options[0];
    placed.push({ ...sp, side: best.side, lane: best.lane });
    out.set(sp.id, { side: best.side, lane: best.lane });
  }
  return out;
}

/**
 * Along one edge, the links that come in run first (from the side they come from), the outer lane farthest along,
 * so its drop never meets an inner lane's run; then the links that go out, the outer lane first, for the same reason.
 */
export function edgeOrder(entries, exits) {
  const by = (dir) => (a, b) => dir * (a.lane - b.lane) || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0);
  return [...[...entries].sort(by(1)), ...[...exits].sort(by(-1))].map((x) => x.id);
}

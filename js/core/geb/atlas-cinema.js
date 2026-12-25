/**
 * The atlas in your head (Chapter XII's ASU analogy), as a toy model for episode 10's deep dive (plan s4.dv10). Pure and
 * seeded: a country of cities on fixed terrain, ranked by centrality; a person's hand-filled atlas (every core city, some
 * middle ones, few outer ones, all of a home patch, and invented towns where knowledge runs out); roads as a graph on the
 * atlas; overlap of two atlases by centrality band; routes read from one atlas and driven in another country.
 *
 *   rng(seed) · country({ seed, n, terrain }) -> { cities: [{ id, x, z, rank, band }], terrain }
 *   fill(country, seed, o?) -> { known: Set(ids), invented: [{ x, z }], towns: [{ id?, x, z, band }], roads: [[i, j]] }
 *   overlapByBand(a, b, country) -> { core, middle, outer }   shared by all of atlases / band size
 *   roadGraph(points) -> edges (minimum spanning tree plus each point's nearest neighbour, so always connected)
 *   path(points, edges, i, j) -> [indices] (fewest legs)
 *   positionMatch(cityA, cityB, r) -> how many of A's cities have a city of B within r
 */
export function rng(seed) {
  let x = (seed * 2654435761) % 2147483647 || 1;
  return () => { x = (x * 48271) % 2147483647; return (x - 1) / 2147483646; };
}

export const BANDS = Object.freeze({ core: [0, 10], middle: [10, 25], outer: [25, 40] });
export const bandOf = (rank) => (rank < 10 ? 'core' : rank < 25 ? 'middle' : 'outer');
// The fixed geology every mapmaker is given: two rivers and a ridge (x in -3.6..3.6, z in -1.9..1.9).
export const TERRAINS = Object.freeze({
  home: Object.freeze({ rivers: [[[-3.6, 0.9], [-1.8, 0.4], [-0.6, 0.7], [0.8, -0.2], [2.2, -0.6], [3.6, -0.3]], [[0.8, -0.2], [1.2, 0.8], [1.0, 1.9]]], ridge: [[-2.8, -1.4], [-2.0, -0.9], [-1.2, -1.5], [-0.4, -1.1]], lakes: [[2.6, 1.1, 0.35], [-2.6, 1.5, 0.25]] }),
  other: Object.freeze({ rivers: [[[-3.6, -1.2], [-2.0, -0.6], [-0.4, -1.3], [1.4, -0.4], [3.6, -0.9]], [[-1.0, 1.9], [-0.6, 0.6], [-0.4, -1.3]]], ridge: [[1.2, 1.4], [2.0, 0.8], [2.8, 1.3], [3.3, 0.7]], lakes: [[-2.4, 0.9, 0.4]] }),
});

/** A country: 40 cities on its terrain, kept off the ridge, the most central first. */
export function country({ seed = 7, n = 40, terrain = 'home' } = {}) {
  const r = rng(seed); const T = TERRAINS[terrain]; const out = [];
  const clear = (x, z) => T.ridge.every(([a, b]) => Math.hypot(x - a, z - b) > 0.45) && T.lakes.every(([a, b, rr]) => Math.hypot(x - a, z - b) > rr + 0.2)
    && out.every((c) => Math.hypot(c.x - x, c.z - z) > (out.length < 10 ? 1.25 : 0.42));
  let guard = 0;
  while (out.length < n && guard < 20000) {
    guard += 1; const x = -3.4 + 6.8 * r(); const z = -1.75 + 3.5 * r();
    if (clear(x, z)) out.push({ id: out.length, x, z, rank: out.length, band: bandOf(out.length) });
  }
  if (out.length < n) throw new RangeError('the country is too crowded');
  return Object.freeze({ terrain, cities: Object.freeze(out.map(Object.freeze)) });
}

export const KNOW = Object.freeze({ core: 1, middle: 0.6, outer: 0.2 });
/** One person's atlas, filled in from memory: home is a patch [x, z, radius] known town by town. */
export function fill(land, seed, { home = null, know = KNOW, lacks = [] } = {}) {
  const r = rng(seed * 31 + 5); const known = new Set();
  for (const c of land.cities) {
    const atHome = home && Math.hypot(c.x - home[0], c.z - home[1]) < home[2];
    if (!lacks.includes(c.id) && (atHome || r() < know[c.band])) known.add(c.id);
  }
  // Where knowledge runs out, towns are invented in the flavour of the area: one for most forgotten middle or outer city.
  const missing = land.cities.filter((c) => c.band !== 'core' && !known.has(c.id)); const invented = [];
  for (const c of missing) if (r() < 0.8) {
    let x = c.x + (r() - 0.5) * 1.6; let z = c.z + (r() - 0.5) * 1.2; x = Math.max(-3.4, Math.min(3.4, x)); z = Math.max(-1.75, Math.min(1.75, z));
    invented.push({ x, z, band: c.band });
  }
  const towns = [...land.cities.filter((c) => known.has(c.id)).map((c) => ({ id: c.id, x: c.x, z: c.z, band: c.band })), ...invented.map((t) => ({ ...t, id: null }))];
  return Object.freeze({ known, invented, towns, roads: roadGraph(towns) });
}

/** Share of each band's cities that every given atlas holds. */
export function overlapByBand(atlases, land) {
  const out = {};
  for (const [b, [lo, hi]] of Object.entries(BANDS)) {
    const ids = land.cities.slice(lo, hi).map((c) => c.id);
    out[b] = ids.filter((id) => atlases.every((a) => a.known.has(id))).length / ids.length;
  }
  return out;
}

const d2 = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
/** Roads: a minimum spanning tree (so every town is reachable) plus each town's nearest neighbour. */
export function roadGraph(pts) {
  const n = pts.length; if (n < 2) return [];
  const inTree = new Set([0]); const edges = []; const key = (i, j) => (i < j ? `${i}-${j}` : `${j}-${i}`); const have = new Set();
  while (inTree.size < n) {
    let best = null;
    for (const i of inTree) for (let j = 0; j < n; j += 1) if (!inTree.has(j)) { const d = d2(pts[i], pts[j]); if (!best || d < best[2]) best = [i, j, d]; }
    inTree.add(best[1]); edges.push([best[0], best[1]]); have.add(key(best[0], best[1]));
  }
  for (let i = 0; i < n; i += 1) {
    let bj = -1; let bd = Infinity; for (let j = 0; j < n; j += 1) if (j !== i && d2(pts[i], pts[j]) < bd) { bd = d2(pts[i], pts[j]); bj = j; }
    if (!have.has(key(i, bj))) { edges.push([i, bj]); have.add(key(i, bj)); }
  }
  return edges;
}

/** Fewest-legs path from i to j on a road graph (breadth first), or null. */
export function path(n, edges, i, j) {
  const adj = Array.from({ length: n }, () => []); for (const [a, b] of edges) { adj[a].push(b); adj[b].push(a); }
  const prev = new Array(n).fill(-2); prev[i] = -1; const q = [i];
  while (q.length) { const u = q.shift(); if (u === j) break; for (const v of adj[u]) if (prev[v] === -2) { prev[v] = u; q.push(v); } }
  if (prev[j] === -2) return null;
  const out = []; for (let u = j; u !== -1; u = prev[u]) out.push(u); return out.reverse();
}

/** How many of A's points have a point of B within r (matching places by where they lie, all a stranger's map allows). */
export const positionMatch = (A, B, r = 0.35) => A.filter((a) => B.some((b) => d2(a, b) < r)).length;

/**
 * A route read in one atlas and driven in the other land: the trip from core city `from` to town `to` of atlas A works
 * if every stop on A's road path is a real city that land B's atlas also holds.
 */
export function drive(A, B, from, to) {
  const ia = A.towns.findIndex((t) => t.id === from); if (ia < 0) return { ok: false, stops: [] };
  const legs = path(A.towns.length, A.roads, ia, to);
  if (!legs) return { ok: false, stops: [] };
  const stops = legs.map((k) => A.towns[k]);
  return { ok: stops.every((t) => t.id !== null && B.known.has(t.id)), stops };
}

/** The freeway net: the road graph on the core cities alone (the same in every atlas that holds them all). */
export const freeways = (land) => roadGraph(land.cities.slice(0, 10));

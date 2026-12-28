/**
 * Why a sheet that must give orders needs a second level (pure). Study: docs/rebuild/grossberg-study (p1964c.T, U, V; p1964d.A, D); the
 * printed values are held against the study's own checks (g01g, g01h) by tests/gw-sheet.test.mjs.
 *
 * A canal plan is a graph drawn on flat land: edges [from, to, length]. A wave runs at one speed; at a fork it goes whole into every branch.
 *   walk(edges, start) -> { calls: [{ at, port }] in order of time, runs: [{ edge, from, to }] }      calls are arrivals at dead ends
 *   PLANS: loop (nothing crosses), cross (two lines that cross share a node), lift (the same three ways, each on its own)
 *   keep(plan, { n, wob }) -> share of plans with every length changed at random that keep the order of the calls
 *
 * Drawn canals are lines [[x, y, z]...]: y is height, the plan is x, z.
 *   lengthOf(line), bent(a, b, length, { waves, side }) a line from a to b of exactly that length, meets(p, q) where two plans cross
 *   spread(canals, { clear }) -> the calls when a wave enters some of them: where two canals cross without room for one to pass over the
 *     other the water is shared, and the wave goes down both
 *
 * Two starts and three ports on a shore: with the sea as a third start this is the puzzle of three houses and three wells.
 *   embeddings(edges) -> { all, flat }: every way to order the lines round each point, and how many of them fit on flat land (Euler: V - E + F = 2)
 *
 * A floor: rows lie along on the upper level, columns lie across on the lower one, a shaft joins each row to each column.
 *   floorCalls({ sources, columns, drop, run }) -> for each row its calls in order
 *
 * Fibres one after another on a long cell: what a branch at distance D sends is its surface times exp(-loss D).
 *   fan({ n, loss, grow }) -> [{ D, surface, arrives }]; evenness(rows) -> largest over smallest arriving
 */
const { hypot, sin, exp, PI, min, max } = Math;
const range = (n) => Array.from({ length: n }, (_, i) => i);
const EPS = 1e-9;
const byTime = (a, b) => a.at - b.at;

// ---- plans as graphs -----------------------------------------------------------------------------------------------------------------
export function walk(edges, start) {
  const calls = []; const runs = []; const stack = [[start, 0]]; let guard = 0;
  while (stack.length) {
    if ((guard += 1) > 10000) throw new RangeError('a plan with a ring in it never ends');
    const [node, t] = stack.pop(); const out = edges.map((e, i) => [e, i]).filter(([e]) => e[0] === node);
    if (!out.length) calls.push({ at: t, port: node });
    for (const [e, i] of out) { runs.push({ edge: i, from: t, to: t + e[2] }); stack.push([e[1], t + e[2]]); }
  }
  return { calls: calls.sort(byTime), runs: runs.sort((a, b) => a.from - b.from || a.edge - b.edge) };
}
export const orderOf = (calls) => calls.map((c) => c.port).join(' ');
const plan = (start, ...edges) => Object.freeze({ start, edges: Object.freeze(edges.map((e) => Object.freeze(e))) });
/** The author's drawings, in the units measured off them by the study. K, J, M are the ports q_k, q_j, q_m. */
export const PLANS = Object.freeze({
  loop: plan('1', ['1', '2', 20], ['2', 'K', 125], ['2', '3', 65], ['3', 'J', 120], ['3', 'M', 390]),
  cross: plan('1', ['1', '2', 60], ['2', '5', 105], ['2', '3', 95], ['3', '4', 101], ['3', '4', 125], ['4', 'J', 76], ['4', '5', 91], ['5', 'K', 75], ['5', 'M', 165]),
  lift: plan('1', ['1', '2', 60], ['2', 'K', 180], ['2', '3', 95], ['3', 'J', 177], ['3', 'M', 381]),
});
/** The study's generator, so that its 2,000 random plans are drawn again one for one. */
export function random(seed) { let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
export function keep({ start, edges }, { n = 2000, wob = 0.4, seed = 11 } = {}) {
  const r = random(seed); const want = orderOf(walk(edges, start).calls); let kept = 0; let fewest = Infinity;
  for (let i = 0; i < n; i += 1) { const { calls } = walk(edges.map(([a, b, l]) => [a, b, l * (1 - wob + 2 * wob * r())]), start); kept += orderOf(calls) === want; fewest = min(fewest, calls.length); }
  return { share: kept / n, fewest };
}

// ---- drawn canals --------------------------------------------------------------------------------------------------------------------
const gap = (a, b) => hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
export const lengthOf = (line) => line.slice(1).reduce((s, p, i) => s + gap(line[i], p), 0);
/** The point at way s along a line. */
export function along(line, s) {
  let left = max(0, s);
  for (let i = 1; i < line.length; i += 1) { const L = gap(line[i - 1], line[i]); if (left <= L) { const u = L ? left / L : 0; return line[i - 1].map((v, d) => v + (line[i][d] - v) * u); } left -= L; }
  return [...line.at(-1)];
}
/** A level line from a to b ([x, z]) of a given length: straight, or bent sideways in `waves` half waves. */
export function bent(a, b, length, { waves = 1, side = 1, steps = 28, y = 0 } = {}) {
  const dx = b[0] - a[0]; const dz = b[1] - a[1]; const L = hypot(dx, dz); if (length < L - 1e-9) throw new RangeError('shorter than straight');
  const draw = (k) => range(steps + 1).map((i) => { const u = i / steps; const q = side * k * sin(PI * waves * u); return [a[0] + dx * u - (dz / L) * q, y, a[1] + dz * u + (dx / L) * q]; });
  let lo = 0; let hi = 4 * length; for (let i = 0; i < 60; i += 1) { const m = (lo + hi) / 2; if (lengthOf(draw(m)) < length) lo = m; else hi = m; }
  return draw((lo + hi) / 2);
}
/** Where the plans of two lines cross: the way along each, the point, and the room between them there. */
export function meets(p, q) {
  const out = []; let sp = 0;
  for (let i = 1; i < p.length; i += 1) {
    const [a, b] = [p[i - 1], p[i]]; let sq = 0;
    for (let j = 1; j < q.length; j += 1) {
      const [c, d] = [q[j - 1], q[j]]; const den = (b[0] - a[0]) * (d[2] - c[2]) - (b[2] - a[2]) * (d[0] - c[0]);
      if (Math.abs(den) > 1e-12) {
        const u = ((c[0] - a[0]) * (d[2] - c[2]) - (c[2] - a[2]) * (d[0] - c[0])) / den; const v = ((c[0] - a[0]) * (b[2] - a[2]) - (c[2] - a[2]) * (b[0] - a[0])) / den;
        if (u > -EPS && u < 1 + EPS && v > -EPS && v < 1 + EPS && !out.some((m) => Math.abs(m.sp - sp - u * gap(a, b)) < 1e-6)) out.push({ sp: sp + u * gap(a, b), sq: sq + v * gap(c, d), at: [a[0] + (b[0] - a[0]) * u, a[2] + (b[2] - a[2]) * u], room: Math.abs(a[1] + (b[1] - a[1]) * u - c[1] - (d[1] - c[1]) * v) });
      }
      sq += gap(c, d);
    }
    sp += gap(a, b);
  }
  return out;
}
/** canals: [{ line, port, enter }]. Meetings nearer than `ends` to an end of a line are its spring or its port, not crossings. */
export function spread(canals, { clear = 0.2, ends = 0.02 } = {}) {
  const L = canals.map((c) => lengthOf(c.line)); const links = canals.map(() => []);
  for (let i = 0; i < canals.length; i += 1) for (let j = i + 1; j < canals.length; j += 1) for (const m of meets(canals[i].line, canals[j].line)) {
    if (m.room >= clear || min(m.sp, L[i] - m.sp, m.sq, L[j] - m.sq) < ends) continue;
    links[i].push({ s: m.sp, to: j, at: m.sq }); links[j].push({ s: m.sq, to: i, at: m.sp });
  }
  const calls = []; const runs = []; const stack = canals.map((c, i) => [i, 0, 0]).filter(([i]) => canals[i].enter); let guard = 0;
  while (stack.length) {
    if ((guard += 1) > 2000) return { calls: calls.sort(byTime), runs, endless: true };
    const [i, s, t] = stack.pop(); runs.push({ canal: i, s, from: t, to: t + L[i] - s }); calls.push({ at: t + L[i] - s, port: canals[i].port });
    for (const k of links[i]) if (k.s > s + 1e-9) stack.push([k.to, k.at, t + k.s - s]);
  }
  return { calls: calls.sort(byTime), runs: runs.sort((a, b) => a.from - b.from), endless: false };
}

// ---- two starts, three ports ---------------------------------------------------------------------------------------------------------
/** Starts A and B, and the sea as a third, each joined to every port. */
export const PUZZLE = Object.freeze(['A', 'B', 'sea'].flatMap((s) => ['J', 'K', 'M'].map((p) => Object.freeze([s, p]))));
/** All cyclic orders of a list (its head stays put). */
export const rounds = (a) => { if (a.length < 3) return [a]; const perm = (r) => (r.length < 2 ? [r] : r.flatMap((x, i) => perm([...r.slice(0, i), ...r.slice(i + 1)]).map((o) => [x, ...o]))); return perm(a.slice(1)).map((o) => [a[0], ...o]); };
export function embeddings(edges) {
  const nodes = [...new Set(edges.flat())]; const near = nodes.map((v) => edges.flatMap(([a, b]) => (a === v ? [b] : b === v ? [a] : [])));
  let all = 0; let flat = 0; let most = 0;
  const pick = (k, rot) => {
    if (k < nodes.length) { for (const r of rounds(near[k])) pick(k + 1, { ...rot, [nodes[k]]: r }); return; }
    const seen = new Set(); let faces = 0;
    for (const [p, q] of [...edges, ...edges.map(([a, b]) => [b, a])]) { if (seen.has(`${p}>${q}`)) continue; faces += 1; let [a, b] = [p, q]; while (!seen.has(`${a}>${b}`)) { seen.add(`${a}>${b}`); const r = rot[b]; const c = r[(r.indexOf(a) + 1) % r.length]; [a, b] = [b, c]; } }
    all += 1; most = max(most, faces); flat += nodes.length - edges.length + faces === 2;
  };
  pick(0, {}); return { all, flat, faces: most, needed: 2 - nodes.length + edges.length };
}

// ---- a floor -------------------------------------------------------------------------------------------------------------------------
/** sources: where each row's spring stands; columns: { port: place }; drop and run: the way down a shaft and out along a column (run may differ by row). */
export const floorCalls = ({ sources, columns, drop = 1, run = 0 }) => sources.map((s, r) => Object.entries(columns).map(([port, x]) => ({ port, at: Math.abs(x - s) + drop + (Array.isArray(run) ? run[r] : run) })).sort(byTime));

// ---- a long cell ---------------------------------------------------------------------------------------------------------------------
export const GROW = Object.freeze({ even: () => 1, asLoss: (D, loss) => exp(loss * D), overD: (D) => 1 / D, byD: (D) => D });
export const fan = ({ n = 6, loss = 0.25, grow = GROW.even } = {}) => range(n).map((i) => { const D = i + 1; const surface = grow(D, loss); return { D, surface, arrives: surface * exp(-loss * D) }; });
export const evenness = (rows) => { const a = rows.map((r) => r.arrives); return max(...a) / min(...a); };

/**
 * The computed core of the analogy deep dives hosted on episode 9 (Contrafactus and Chapter XIX, "Almost"; plans s6.dv5
 * and s6.dv6 in docs/rebuild/geb-study/coverage/s6.json). Pure: no DOM, no clock, no Math.random.
 *
 *   demi      DEMI (ten objects whose number slips between one and two while the name stays), kinds
 *   sphere    walk(lat, lon, heading, d) on a unit sphere; antipodeOf
 *   replays   REPLAYS (the ladder of Contrafactus, by layer), range(v, g)
 *   world     WORLD features, derive(setting) with and without the repair (four downs against three outs)
 *   rulers    metrics (difference, log2, power-of-two adjacency), rankAround(c, lo, hi, metric)
 *   reverse   direction(reversals)
 *   history   HISTORY (8 features in time order), orders: by number of changes, by earliest change; disagreements
 *   weave     cloth(c, p, v, w, h), sameUpToShift
 *   frames    FRAMES (chests of drawers with default drawers), fill(frame, depth, overrides), governs(item)
 */

// ---- demi-doublets -------------------------------------------------------------------------------------------------------
const D = (name, part, real, slipped, kind) => Object.freeze({ name, part, real, slipped, kind });
/** The number of one part slips between one and two; the name that the number defined stays. */
export const DEMI = Object.freeze([
  D('tandem unicycle', 'wheels', 2, 1, 'buildable'),
  D('teeter-teeter', 'unlike halves', 2, 1, 'buildable'),
  D('ping-ping', 'unlike sounds', 2, 1, 'verbal'),
  D('one-way tie', 'parties', 2, 1, 'verbal'),
  D('one-voice fugue', 'voices', 2, 1, 'verbal'),
  D('two-channel monaural', 'signals', 2, 1, 'buildable'),
  D('concerto for two left hands', 'left hands', 1, 2, 'buildable'),
  D('Bach twins', 'persons', 1, 2, 'verbal'),
  D('Bicyclops', 'eyes of a Cyclops', 1, 2, 'verbal'),
  D('two-sided Möbius strip', 'sides', 1, 2, 'impossible'),
]);

// ---- the antipodes ----------------------------------------------------------------------------------------------------------
const unit = (lat, lon) => [Math.cos(lat) * Math.cos(lon), Math.cos(lat) * Math.sin(lon), Math.sin(lat)];
/** The point reached from (lat, lon) after an arc d (radians) along a great circle leaving at the given heading. */
export function walk(lat, lon, heading, d) {
  const p = unit(lat, lon); const east = [-Math.sin(lon), Math.cos(lon), 0]; const north = [-Math.sin(lat) * Math.cos(lon), -Math.sin(lat) * Math.sin(lon), Math.cos(lat)];
  const t = east.map((e, k) => Math.sin(heading) * e + Math.cos(heading) * north[k]);
  return p.map((x, k) => x * Math.cos(d) + t[k] * Math.sin(d));
}
export const antipodeOf = (lat, lon) => unit(lat, lon).map((x) => -x);

// ---- the ladder of replays ------------------------------------------------------------------------------------------------
const L = (depth, layer, change, shown) => Object.freeze({ depth, layer, change, shown });
export const REPLAYS = Object.freeze([
  L(1, 'variable', 'Palindromi stays in bounds', true),
  L(2, 'parameter', 'no rain, no puddle, no fumble', true),
  L(3, 'background constant', 'the ball is round', true),
  L(4, 'constant of the occasion', 'the play is baseball', true),
  L(5, 'physical setting', 'the game is on the Moon', true),
  L(6, 'constant constant', 'space has four dimensions', true),
  L(7, 'the medium of counting', 'addition does not commute', false),
]);
/** Range of a ball launched at 45 degrees at speed v (m/s) under gravity g (m/s²), no air: v² / g. */
export const range = (v, g) => (v * v) / g;
export const G_EARTH = 9.81; export const G_MOON = 1.62;

// ---- a small world of six features --------------------------------------------------------------------------------------------
export const WORLD = Object.freeze(['inBounds', 'dryField', 'roundBall', 'baseball', 'moon', 'fourthDown']);
/** The replayed world of a setting (a 6-bit number). Football allows four downs, baseball three outs; with the repair the
 *  count is carried over by its meaning (the last chance), without it by its number. */
export function derive(setting, repair = true) {
  const f = Object.fromEntries(WORLD.map((w, k) => [w, Boolean((setting >> k) & 1)]));
  const limit = f.baseball ? 3 : 4; const count = f.fourthDown ? (repair ? limit : 4) : 1;
  const kick = Math.round(range(25, f.moon ? G_MOON : G_EARTH));
  return Object.freeze({ ...f, limit, count, kick, coherent: count <= limit });
}

// ---- rulers ----------------------------------------------------------------------------------------------------------------------
export const isPow2 = (n) => Number.isInteger(n) && n > 0 && (n & (n - 1)) === 0;
export const METRICS = Object.freeze({
  difference: (a, b) => Math.abs(a - b),
  log2: (a, b) => Math.abs(Math.log2(a) - Math.log2(b)),
  /** Steps between powers of two; a number that is no power of two has no place on this ruler. */
  adjacency: (a, b) => (isPow2(a) && isPow2(b) ? Math.abs(Math.log2(a) - Math.log2(b)) : Infinity),
});
export function rankAround(c, lo, hi, metric) {
  const m = METRICS[metric]; const out = [];
  for (let n = lo; n <= hi; n += 1) if (n !== c) out.push({ n, d: m(n, c) });
  return out.filter((x) => Number.isFinite(x.d)).sort((a, b) => a.d - b.d || a.n - b.n);
}

// ---- reverses ---------------------------------------------------------------------------------------------------------------------
export const direction = (reversals) => (reversals % 2 ? 'backward' : 'forward');

// ---- a branching history of eight features ---------------------------------------------------------------------------------
export const HISTORY = Object.freeze(['the swarm is there', 'window shut', 'by car, not bicycle', 'on time to the second', 'insects, not a deer', 'bees hit the car, not a shrub', 'a swarm, not one bee', 'bees of flesh, not concrete']);
const pop = (x) => { let n = 0; while (x) { n += x & 1; x >>= 1; } return n; };
const earliest = (x) => (x ? Math.log2(x & -x) : Infinity);
/** Variants are 8-bit masks of slipped features; feature 0 happens first. */
export const byChanges = (a, b) => pop(a) - pop(b) || a - b;
export const byEarliest = (a, b) => earliest(b) - earliest(a) || a - b; // a later first change keeps more of the history
export function disagreements() {
  let n = 0;
  for (let a = 1; a < 256; a += 1) for (let b = a + 1; b < 256; b += 1) if (Math.sign(byChanges(a, b)) * Math.sign(byEarliest(a, b)) < 0) n += 1;
  return n;
}
export const popcount = pop; export const firstChange = earliest;

// ---- a weave from constant, parameter and variable -------------------------------------------------------------------------
/** A w × h cloth of four colours: colour = (c·x + p·y + v) mod 4. */
export function cloth(c, p, v, w = 8, h = 8) { const out = []; for (let y = 0; y < h; y += 1) for (let x = 0; x < w; x += 1) out.push((((c * x + p * y + v) % 4) + 4) % 4); return out; }
/** Two cloths are of one family when one is the other with every colour moved by the same step. */
export function sameUpToShift(a, b) { const s = (((b[0] - a[0]) % 4) + 4) % 4; return a.every((x, k) => (x + s) % 4 === b[k]); }

// ---- frames: chests of drawers with default drawers -----------------------------------------------------------------------
export const FRAMES = Object.freeze({
  'football game': Object.freeze({ players: 'person', ball: 'ball', field: 'field', weather: 'clear' }),
  'river bank': Object.freeze({ water: 'river', ground: 'field', weather: 'clear', 'merry-go-round': 'none' }),
  person: Object.freeze({ name: 'someone', role: 'onlooker', clothes: 'clothes', age: 'adult' }),
  ball: Object.freeze({ shape: 'oval', size: 'regulation', state: 'inflated' }),
  field: Object.freeze({ surface: 'grass', lines: 'chalk' }),
  river: Object.freeze({ flow: 'steady', depth: 'shallow' }),
  clothes: Object.freeze({ top: 'shirt', number: 'none' }),
});
/** Slots filled at each depth below a frame; a drawer that names a frame opens into that frame's own drawers. */
export function fill(frame, depth, overrides = {}) {
  const counts = Array(depth).fill(0); const filled = {};
  const go = (name, d, path) => {
    if (d >= depth || !FRAMES[name]) return;
    for (const [slot, def] of Object.entries(FRAMES[name])) {
      const key = `${path}${slot}`; const v = overrides[key] ?? def; counts[d] += 1; filled[key] = v; go(v, d + 1, `${key}.`);
    }
  };
  go(frame, 0, ''); return { counts, filled };
}
/** Which frame governs an item: each frame has its own ladder; when two disagree nothing here decides (null). */
export const LADDERS = Object.freeze({
  'televised game': Object.freeze({ 'ball shape': 'constant', weather: 'parameter', 'in bounds': 'variable' }),
  'backyard game': Object.freeze({ 'ball shape': 'variable', weather: 'parameter', 'in bounds': 'variable' }),
});
export function governs(item) { const v = new Set(Object.values(LADDERS).map((l) => l[item])); return v.size === 1 ? [...v][0] : null; }

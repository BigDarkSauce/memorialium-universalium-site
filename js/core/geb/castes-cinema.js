/**
 * Castes, signals and purpose, computed (pure): the core of episode 10's deep dive "Castes, signals and purpose"
 * (ep10-d5.js). Each model is a toy, small enough to run in the page and in tests, and is named as a model on screen.
 *
 *   kindle({ seed, sparks, W, H }) -> { frames, caught }   kindling where a dry stick catches from two burning neighbours
 *   kindleShare(sparks, runs) -> how many of `runs` fires catch
 *   rill({ seed, drops, steps }) -> { hist, track }       drops wander at random inside two banks; the spread settles
 *   gas({ seed, n, steps }) -> { hits }                    molecules in a box: only the wall hits (pressure) are regular
 *   castes({ seed, intruder }) -> { soldiers, workers, decoded }   a grid colony; soldiers drift toward an intruder's scent
 *   signal({ seed, size, structured }) -> { path, members, overlap, stopsAt }   a team that walks, swaps members, and
 *     dissolves where the caste distribution has a gap it fits
 */
const rng = (seed) => { let s = (seed * 2654435761) >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; };

// ---- kindling: a threshold of two ----------------------------------------------------------------------------------
export const KINDLING = Object.freeze({ W: 14, H: 8, BURN: 3, PATCH: 4 });
/** 0 dry, 1..BURN burning (ticks left), -1 ash. Sparks fall in the central patch; a dry stick catches from 2+ burning neighbours. */
export function kindle({ seed = 1, sparks = 3, W = KINDLING.W, H = KINDLING.H, ticks = 40 } = {}) {
  const r = rng(seed); let g = new Int8Array(W * H); const x0 = Math.floor((W - KINDLING.PATCH) / 2); const y0 = Math.floor((H - KINDLING.PATCH) / 2);
  const cells = []; for (let y = 0; y < KINDLING.PATCH; y += 1) for (let x = 0; x < KINDLING.PATCH; x += 1) cells.push((y0 + y) * W + x0 + x);
  for (let k = 0; k < sparks && cells.length; k += 1) { const j = Math.floor(r() * cells.length); g[cells.splice(j, 1)[0]] = KINDLING.BURN; }
  const frames = [g.slice()]; let burnt = 0;
  for (let t = 0; t < ticks; t += 1) {
    const h = g.slice();
    for (let y = 0; y < H; y += 1) for (let x = 0; x < W; x += 1) {
      const i = y * W + x;
      if (g[i] > 0) h[i] = g[i] - 1 === 0 ? -1 : g[i] - 1;
      else if (g[i] === 0) { let b = 0; for (let dy = -1; dy <= 1; dy += 1) for (let dx = -1; dx <= 1; dx += 1) { if (!dx && !dy) continue; const u = x + dx; const v = y + dy; if (u >= 0 && v >= 0 && u < W && v < H && g[v * W + u] > 0) b += 1; } if (b >= 2) h[i] = KINDLING.BURN; }
    }
    g = h; frames.push(g.slice());
  }
  for (const v of g) if (v === -1) burnt += 1;
  return { frames, caught: burnt >= (W * H) / 2, burnt };
}
export const kindleShare = (sparks, runs = 20) => { let k = 0; for (let s = 1; s <= runs; s += 1) if (kindle({ seed: s, sparks }).caught) k += 1; return k; };

// ---- a rill and a gas ----------------------------------------------------------------------------------------------
export const RILL = Object.freeze({ BANK: 1, BINS: 8 });
/** Drops step left or right at random inside reflecting banks at +-BANK; returns the spread across the channel by time. */
export function rill({ seed = 1, drops = 400, steps = 120 } = {}) {
  const r = rng(seed); const x = Array.from({ length: drops }, () => (r() - 0.5) * 0.2); const hist = []; const track = [];
  for (let t = 0; t <= steps; t += 1) {
    if (t) for (let i = 0; i < drops; i += 1) { let v = x[i] + (r() - 0.5) * 0.3; if (v > RILL.BANK) v = 2 * RILL.BANK - v; if (v < -RILL.BANK) v = -2 * RILL.BANK - v; x[i] = v; }
    const h = new Array(RILL.BINS).fill(0); for (const v of x) h[Math.min(RILL.BINS - 1, Math.floor(((v + RILL.BANK) / (2 * RILL.BANK)) * RILL.BINS))] += 1 / drops;
    hist.push(h); track.push(x[0]);
  }
  return { hist, track, final: x.slice() };
}
/** Molecules bounce in a unit box; per tick, how many hit the walls (the pressure); nothing else is regular. */
export function gas({ seed = 1, n = 300, steps = 200 } = {}) {
  const r = rng(seed); const p = Array.from({ length: n }, () => [r(), r()]); const v = Array.from({ length: n }, () => { const a = r() * Math.PI * 2; return [0.03 * Math.cos(a), 0.03 * Math.sin(a)]; });
  const hits = [];
  for (let t = 0; t < steps; t += 1) {
    let h = 0;
    for (let i = 0; i < n; i += 1) for (let d = 0; d < 2; d += 1) { p[i][d] += v[i][d]; if (p[i][d] < 0) { p[i][d] = -p[i][d]; v[i][d] = -v[i][d]; h += 1; } if (p[i][d] > 1) { p[i][d] = 2 - p[i][d]; v[i][d] = -v[i][d]; h += 1; } }
    hits.push(h);
  }
  return { hits };
}

// ---- castes and the intruder ---------------------------------------------------------------------------------------
export const GRID = Object.freeze({ W: 16, H: 10, WORKERS: 140, SOLDIERS: 50, STEPS: 60 });
/** Ants random-walk on a grid; once an intruder sits at a cell, each soldier steps toward it with probability 1/2. */
export function castes({ seed = 1, intruder = null } = {}) {
  const r = rng(seed); const { W, H } = GRID; const at = () => [Math.floor(r() * W), Math.floor(r() * H)];
  const workers = Array.from({ length: GRID.WORKERS }, at); const soldiers = Array.from({ length: GRID.SOLDIERS }, at);
  const walk = (a) => { a[0] = Math.max(0, Math.min(W - 1, a[0] + Math.floor(r() * 3) - 1)); a[1] = Math.max(0, Math.min(H - 1, a[1] + Math.floor(r() * 3) - 1)); };
  for (let t = 0; t < GRID.STEPS; t += 1) {
    workers.forEach(walk);
    soldiers.forEach((a) => { if (intruder && r() < 0.5) { a[0] += Math.sign(intruder[0] - a[0]); a[1] += Math.sign(intruder[1] - a[1]); } else walk(a); });
  }
  // read the colony from above: soldier density, smoothed over 3x3, and its peak
  const dens = new Float64Array(W * H); for (const [x, y] of soldiers) for (let dy = -1; dy <= 1; dy += 1) for (let dx = -1; dx <= 1; dx += 1) { const u = x + dx; const v = y + dy; if (u >= 0 && v >= 0 && u < W && v < H) dens[v * W + u] += 1; }
  let best = 0; for (let i = 1; i < dens.length; i += 1) if (dens[i] > dens[best]) best = i;
  return { workers: workers.map((a) => [...a]), soldiers: soldiers.map((a) => [...a]), decoded: [best % W, Math.floor(best / W)], peak: dens[best] };
}

// ---- signals ---------------------------------------------------------------------------------------------------------
export const TRACK = Object.freeze({ L: 40, NEED: 30, SIZE: 12, SWAP: 0.15 });
/** A team walks along a track one cell a tick; each tick each member stays behind with chance SWAP and a local ant takes
 *  its place. It dissolves at the first cell whose need (the gap in the caste distribution) is at least 1. */
export function signal({ seed = 1, structured = true } = {}) {
  const r = rng(seed); let next = TRACK.SIZE; const need = Array.from({ length: TRACK.L }, (_, i) => (structured ? (i === TRACK.NEED ? 1 : 0) : (r() < 0.12 ? 1 : 0)));
  const start = Array.from({ length: TRACK.SIZE }, (_, k) => k); let members = start.slice(); const path = [{ cell: 0, members: members.slice() }];
  let cell = 0;
  while (cell < TRACK.L - 1 && !(cell > 2 && need[cell] >= 1)) {
    cell += 1; members = members.map((m) => (r() < TRACK.SWAP ? next++ : m)); path.push({ cell, members: members.slice() });
  }
  const kept = members.filter((m) => m < TRACK.SIZE).length;
  return { path, start, end: members, overlap: kept / TRACK.SIZE, stopsAt: cell, delivered: cell === TRACK.NEED };
}

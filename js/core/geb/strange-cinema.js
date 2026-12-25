/**
 * What the strange-loops episode of the GEB cinema computes (episode 16, js/cinema/episodes/ep16*.js), beyond
 * js/core/geb/quine.js. Pure: no DOM, no clock, no randomness. The film draws with these functions and its proofs
 * (ep16-rigor.js) check them.
 *
 *   stair({ steps, rise, half, shear, base }) -> { at(i) -> [x, y, z], eye(dist) }   a square stair that climbs one rise
 *       a step, four flights round a court, drifting by `shear` towards the viewer as it climbs; at(steps) is where the
 *       next step after the last would stand, and eye(dist) is the one place from which it hides exactly the first step
 *   project(eye, look, p) -> [x, y]                 a perspective view (the camera's own up is the world's y)
 *   braidAt(k, t, { amp, depth, len, periods }) -> [x, y, z]   strand k (0..2) of a three-strand plait at t in 0..1
 *   crossings(opts) -> [{ t, a, b, over }]          where two strands cross in the picture, and which one lies on top
 *   ribbonAt(u, v, { twists, R, w }) -> [x, y, z]   a band round a circle with `twists` half-twists (u round, v across)
 *   ribbonNormal(u, twists) -> the band's normal at u            sidesAfterLap(twists) -> +1 back on its side, -1 on the other
 *   ring(claims) -> sentences 0..n-1, each saying the next is true (claim true) or false (claim false), for quine.rows
 *   flame({ pool, size, shift }, k) -> the grains (0..pool-1) that make up the flame at breath k, in shape order
 *   shepard(k, { octaves }) -> the partials of a Shepard tone k semitones up: [{ o, x (octaves), weight }]
 *   GAME · legal(state) -> the turns of a game that changes its own leap · reach(start, turns, { changes })
 */

const sub = (a, b) => a.map((x, d) => x - b[d]);
const add = (a, b) => a.map((x, d) => x + b[d]);
const mul = (a, k) => a.map((x) => x * k);
const dot = (a, b) => a.reduce((s, x, d) => s + x * b[d], 0);
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (a) => mul(a, 1 / Math.hypot(...a));

/** The court's perimeter, from the middle of the front side, to the right, round: s in 0..1. */
function perimeter(s, half) {
  const L = 8 * half; let d = (((s % 1) + 1) % 1) * L;
  const legs = [[[0, half], [1, 0], half], [[half, half], [0, -1], 2 * half], [[half, -half], [-1, 0], 2 * half], [[-half, -half], [0, 1], 2 * half], [[-half, half], [1, 0], half]];
  for (const [[x, z], [dx, dz], len] of legs) { if (d <= len) return [x + dx * d, z + dz * d]; d -= len; }
  return [0, half];
}

export function stair({ steps = 16, rise = 0.2, half = 1.6, shear = 3.6, base = 0 } = {}) {
  const at = (i) => { const [x, z] = perimeter(i / steps, half); return [x, base + i * rise, z + (i / steps) * shear]; };
  const eye = (dist = 9) => add(at(steps), mul(unit(sub(at(steps), at(0))), dist));
  return { steps, rise, half, shear, base, at, eye };
}

export function project(eye, look, p) {
  const f = unit(sub(look, eye)); const r = unit(cross(f, [0, 1, 0])); const u = cross(r, f);
  const q = sub(p, eye); const z = dot(q, f);
  return [dot(q, r) / z, dot(q, u) / z];
}

// ---- the plait ---------------------------------------------------------------------------------------------------
const PLAIT = { amp: 0.9, depth: 0.45, len: 6.4, periods: 2 };
export function braidAt(k, t, o = {}) {
  const { amp, depth, len, periods } = { ...PLAIT, ...o };
  const a = 2 * Math.PI * periods * t + (2 * Math.PI * k) / 3;
  return [(t - 0.5) * len, amp * Math.sin(a), depth * Math.sin(2 * a)];
}

export function crossings(o = {}, samples = 4000) {
  const out = [];
  for (const [a, b] of [[0, 1], [1, 2], [0, 2]]) {
    let prev = braidAt(a, 0, o)[1] - braidAt(b, 0, o)[1];
    for (let s = 1; s <= samples; s += 1) {
      const t = s / samples; const pa = braidAt(a, t, o); const pb = braidAt(b, t, o); const d = pa[1] - pb[1];
      if (Math.sign(d) !== Math.sign(prev) && d !== 0) out.push({ t, a, b, over: pa[2] > pb[2] ? a : b });
      prev = d;
    }
  }
  return out.sort((x, y) => x.t - y.t);
}

// ---- the twisted ribbon ------------------------------------------------------------------------------------------
/** A flat band round a circle of radius R: at angle u its width direction is the up direction turned about the circle's
 *  tangent by twists × u / 2 (the frame a band body carries along its path, js/cinema/bodies.js 'band'). */
export function ribbonAt(u, v, { twists = 1, R = 2 } = {}) {
  const h = (twists * u) / 2; const c = Math.cos(u); const sn = Math.sin(u);
  return [R * c - v * Math.sin(h) * c, v * Math.cos(h), R * sn - v * Math.sin(h) * sn];
}

export function ribbonNormal(u, twists = 1, o = {}) {
  const e = 1e-4; const p = ribbonAt(u, 0, { ...o, twists });
  const du = sub(ribbonAt(u + e, 0, { ...o, twists }), p); const dv = sub(ribbonAt(u, e, { ...o, twists }), p);
  return unit(cross(du, dv));
}

export const sidesAfterLap = (twists) => Math.sign(dot(ribbonNormal(0, twists), ribbonNormal(2 * Math.PI, twists)));

export const ring = (claims) => claims.map((value, i) => ({ id: `S${i}`, of: `S${(i + 1) % claims.length}`, value }));

// ---- the flame ---------------------------------------------------------------------------------------------------
export function flame({ pool = 1800, size = 600, shift = 300 } = {}, k = 0) {
  return Array.from({ length: size }, (_, j) => (k * shift + j) % pool);
}

// ---- the Shepard ladder ------------------------------------------------------------------------------------------
/** A Shepard tone k semitones up: one partial in every octave of the range, each at height x (in octaves, 0..octaves),
 *  loud in the middle of the range and fading to nothing at both ends. Twelve semitones up it is the same tone again. */
export function shepard(k, { octaves = 6, sigma = octaves * 0.158 } = {}) {
  return Array.from({ length: octaves }, (_, o) => {
    const x = ((((k / 12 + o) % octaves) + octaves) % octaves);
    return { o, x, weight: Math.exp(-((x - octaves / 2) ** 2) / (2 * sigma * sigma)) };
  }).sort((p, q) => p.x - q.x);
}

// ---- a game that changes its own rules ---------------------------------------------------------------------------
/** A piece on a board of side 6 leaps m one way and n the other (a knight leaps 1 and 2). On a turn you either leap or
 *  change m or n by one (0..3). The state is { x, y, m, n }: the board's size and the agreement about turns are no part
 *  of it, so no move can change them. */
export const GAME = Object.freeze({ side: 6, max: 3 });
export function legal(s) {
  const out = []; const seen = new Set();
  for (const [a, b] of [[s.m, s.n], [s.n, s.m]]) for (const sa of [1, -1]) for (const sb of [1, -1]) {
    const x = s.x + sa * a; const y = s.y + sb * b; const k = `${x},${y}`;
    if ((a || b) && x >= 0 && y >= 0 && x < GAME.side && y < GAME.side && !seen.has(k)) { seen.add(k); out.push({ kind: 'leap', to: { ...s, x, y } }); }
  }
  for (const f of ['m', 'n']) for (const d of [1, -1]) { const v = s[f] + d; if (v >= 0 && v <= GAME.max) out.push({ kind: f, to: { ...s, [f]: v } }); }
  return out;
}
export function reach(start, turns, { changes = true } = {}) {
  let layer = [start]; const squares = new Set([`${start.x},${start.y}`]); const seen = new Set([JSON.stringify(start)]);
  for (let t = 0; t < turns; t += 1) {
    const next = [];
    for (const s of layer) for (const mv of legal(s)) {
      if (!changes && mv.kind !== 'leap') continue;
      const key = JSON.stringify(mv.to); if (seen.has(key)) continue;
      seen.add(key); next.push(mv.to); squares.add(`${mv.to.x},${mv.to.y}`);
    }
    layer = next;
  }
  return { squares, states: seen };
}

// ---- choosing at forks -------------------------------------------------------------------------------------------
/** The first k decimals of the square root of two, by whole-number square roots (no floating point). */
export function sqrt2Digits(k) {
  const target = 2n * 10n ** BigInt(2 * k); let x = 2n * 10n ** BigInt(k); // above the root: Newton then falls to it
  for (;;) { const y = (x + target / x) / 2n; if (y >= x) break; x = y; }
  while (x * x > target) x -= 1n; while ((x + 1n) * (x + 1n) <= target) x += 1n;
  return String(x).slice(1).split('').map(Number);
}
/** The marble turns left on an even digit, right on an odd one. */
export const turnsOf = (digits) => digits.map((d) => (d % 2 === 0 ? 'L' : 'R'));

/** Every predictor that guesses the next turn from the last k turns: a table of 2^k entries, 'L' or 'R' each. */
export function predictors(k) {
  const size = 2 ** k; const out = [];
  for (let code = 0; code < 2 ** size; code += 1) out.push((hist) => {
    let key = 0; for (let i = 0; i < k; i += 1) key = key * 2 + (hist[hist.length - k + i] === 'R' ? 1 : 0);
    return (code >> key) & 1 ? 'R' : 'L';
  });
  return out;
}
/** A marble that asks its own predictor where it will turn, and turns the other way. */
export function contrarian(predict, steps, start = ['L', 'L', 'L']) {
  const hist = [...start]; let right = 0;
  for (let t = 0; t < steps; t += 1) { const guess = predict(hist); const turn = guess === 'L' ? 'R' : 'L'; if (guess === turn) right += 1; hist.push(turn); }
  return { turns: hist.slice(start.length), right };
}

// ---- strange loops and plain feedback ----------------------------------------------------------------------------
/** A cycle of links, each 'up' (to the next level), 'same' or 'down'. It can be given levels exactly when its ups and
 *  downs cancel; a cycle of only 'same' links is feedback, a cycle of only 'up' links is a strange loop. */
export const levelable = (cycle) => cycle.filter((e) => e === 'up').length === cycle.filter((e) => e === 'down').length;
export function levelsFor(cycle) {
  const out = [0]; for (const e of cycle.slice(0, -1)) out.push(out.at(-1) + (e === 'up' ? 1 : e === 'down' ? -1 : 0));
  return out;
}

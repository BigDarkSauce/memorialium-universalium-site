/**
 * An ant colony on a double bridge, computed for the cinema (GEB lesson 10, episode 10). Pure and deterministic: no DOM,
 * no clock, no Math.random (choices come from a fixed hash of ant, trip and seed).
 *
 * A nest and a heap of sugar are joined by two branches: short (LS segments) and long (LL segments). Ants leave the nest
 * one a tick. Each tick every ant steps one node along its branch and lays one drop of scent on the segment it crossed;
 * every segment's scent then evaporates by RHO. At a fork an ant picks a branch by the scent on its first segment:
 *   p(a) = (K + τa)² / ((K + τa)² + (K + τb)²)
 * Nothing in that rule reads a branch's length. A side branch (LB segments) to a second heap can open at a tick; it leaves
 * the short branch at node MID; an ant at that fork also smells the sugar itself, worth SUGAR drops of scent. Options: closed (the short branch is shut: every ant takes the long one), stopAt (from that
 * tick no ant moves or lays scent), ants (the colony's size, PARAMS.M by default), fork ({ br, node }: where the side branch
 * leaves, the short branch's node MID by default).
 *
 *   PARAMS · colony({ seed, ticks, side, closed, stopAt }) -> { frames: [{ ants: [{ br, node, dir }], scent: { S, L, B } }],
 *     trips: [{ tick, br }], deposits: [{ tick, br, seg }], traversals: [{ br, from, to }] }   (frames[t] is after tick t)
 *   shortShare(run, from, to) -> share of the trips started at the nest in [from, to) that took the short branch
 */
export const PARAMS = Object.freeze({ M: 36, LS: 5, LL: 10, LB: 3, MID: 2, K: 4, RHO: 0.05, Q: 0.4, SUGAR: 20 });

const hash = (a, b, c) => { let x = Math.imul((a + 1) ^ Math.imul(b + 7, 0x9e3779b1) ^ Math.imul(c + 13, 0x85ebca6b), 0xc2b2ae35); x ^= x >>> 15; x = Math.imul(x, 0x27d4eb2d); x ^= x >>> 13; return (x >>> 0) / 4294967296; };
const pick = (ta, tb, u) => { const a = (PARAMS.K + ta) ** 2; const b = (PARAMS.K + tb) ** 2; return u < a / (a + b); };

const CACHE = new Map();
export function colony({ seed = 1, ticks = 420, side = null, closed = false, stopAt = null, ants: count = PARAMS.M, fork = null } = {}) {
  const at = fork ?? { br: 'S', node: PARAMS.MID };
  const key = JSON.stringify([seed, ticks, side, closed, stopAt, count, at]);
  if (CACHE.has(key)) return CACHE.get(key);
  const { LS, LL, LB, RHO } = PARAMS; const M = count;
  const len = { S: LS, L: LL, B: LB };
  const scent = { S: new Array(LS).fill(0), L: new Array(LL).fill(0), B: new Array(LB).fill(0) };
  const ants = []; const frames = []; const trips = []; const deposits = []; const traversals = [];
  const tripsOf = new Array(M).fill(0); const onSince = new Array(M).fill(0);
  const snap = () => frames.push(Object.freeze({ ants: Object.freeze(ants.map((a) => Object.freeze({ br: a.br, node: a.node, dir: a.dir }))), scent: Object.freeze({ S: Object.freeze(scent.S.slice()), L: Object.freeze(scent.L.slice()), B: Object.freeze(scent.B.slice()) }) }));
  const leave = (a, i, tick) => {
    const br = closed ? 'L' : (pick(scent.S[0], scent.L[0], hash(i, tripsOf[i], seed)) ? 'S' : 'L');
    tripsOf[i] += 1; trips.push(Object.freeze({ tick, br })); Object.assign(a, { br, node: 0, dir: 1 }); onSince[i] = tick;
  };
  snap();
  for (let tick = 1; tick <= ticks; tick += 1) {
    if (stopAt === null || tick < stopAt) {
      if (ants.length < M) { const a = { br: 'S', node: 0, dir: 1, fresh: true }; ants.push(a); leave(a, ants.length - 1, tick); }
      ants.forEach((a, i) => {
        if (a.fresh) { a.fresh = false; return; }
        const seg = a.dir > 0 ? a.node : a.node - 1;
        a.node += a.dir; scent[a.br][seg] += PARAMS.Q; deposits.push({ tick, br: a.br, seg });
        if (a.br === at.br && a.dir > 0 && a.node === at.node && side !== null && tick >= side) {
          if (pick(scent.B[0] + PARAMS.SUGAR, scent[at.br][at.node], hash(i, tripsOf[i], seed + 101))) { traversals.push({ br: at.br, from: onSince[i], to: tick }); Object.assign(a, { br: 'B', node: 0, dir: 1 }); onSince[i] = tick; }
        } else if (a.dir > 0 && a.node === len[a.br]) {
          traversals.push({ br: a.br, from: onSince[i], to: tick }); onSince[i] = tick;
          if (a.br === 'B') a.dir = -1;
          else { const br = closed ? 'L' : (pick(scent.S[LS - 1], scent.L[LL - 1], hash(i, tripsOf[i], seed + 57)) ? 'S' : 'L'); Object.assign(a, { br, node: len[br], dir: -1 }); }
        } else if (a.dir < 0 && a.node === 0) {
          traversals.push({ br: a.br, from: onSince[i], to: tick });
          if (a.br === 'B') { Object.assign(a, { br: at.br, node: at.node, dir: -1 }); onSince[i] = tick; } else { leave(a, i, tick); }
        }
      });
    }
    for (const br of ['S', 'L', 'B']) for (let s = 0; s < len[br]; s += 1) scent[br][s] *= 1 - RHO;
    snap();
  }
  const out = Object.freeze({ frames: Object.freeze(frames), trips: Object.freeze(trips), deposits: Object.freeze(deposits), traversals: Object.freeze(traversals) });
  CACHE.set(key, out);
  return out;
}

export function shortShare(run, from, to) {
  const ts = run.trips.filter((t) => t.tick >= from && t.tick < to);
  return ts.length ? ts.filter((t) => t.br === 'S').length / ts.length : 0;
}

/** The scent of one segment at tick t rebuilt from the drops alone: each drop laid at tick s has decayed (1 − RHO)^(t − s + 1). */
export function scentFromDrops(run, br, seg, t) {
  let v = 0;
  for (const d of run.deposits) if (d.br === br && d.seg === seg && d.tick <= t) v += PARAMS.Q * (1 - PARAMS.RHO) ** (t - d.tick + 1);
  return v;
}

// ---- neurons: groups that keep themselves firing ---------------------------------------------------------------------
/**
 * Two groups of threshold neurons, A and B, each a ring of N. A neuron fires at a step when, at the step before, at least
 * THRESHOLD of the neurons wired to it fired. Inside a group every neuron is wired to every other; each neuron of A is
 * also wired to `fan` neurons of B (so every B neuron hears from 3 of A). Nothing outside keeps a group going: once it
 * fires as a whole, it keeps itself firing.
 *   NEURONS { N, THRESHOLD, FAN } · firing({ kick, steps, wakeB? }) -> [{ A: [0|1...], B: [0|1...] }] (steps + 1 states)
 *   kick: how many neurons of A an outside input fires at step 0.
 */
export const NEURONS = Object.freeze({ N: 8, THRESHOLD: 3, FAN: 3 });
export function firing({ kick, steps = 8, wired = true } = {}) {
  const { N, THRESHOLD, FAN } = NEURONS;
  let A = Array.from({ length: N }, (_, i) => (i < kick ? 1 : 0)); let B = new Array(N).fill(0);
  const out = [Object.freeze({ A: Object.freeze(A), B: Object.freeze(B) })];
  const fromA = (j) => Array.from({ length: FAN }, (_, q) => (j * FAN + q) % N); // B neurons each A neuron reaches
  for (let t = 0; t < steps; t += 1) {
    const sumA = A.reduce((s, v) => s + v, 0); const sumB = B.reduce((s, v) => s + v, 0);
    const inB = new Array(N).fill(0); if (wired) A.forEach((v, j) => { if (v) for (const b of fromA(j)) inB[b] += 1; });
    const nA = A.map((v) => ((sumA - v) >= THRESHOLD ? 1 : 0));
    const nB = B.map((v, i) => ((sumB - v) + inB[i] >= THRESHOLD ? 1 : 0));
    A = nA; B = nB; out.push(Object.freeze({ A: Object.freeze(A), B: Object.freeze(B) }));
  }
  return out;
}

// ---- a small network of symbols ------------------------------------------------------------------------------------
/**
 * Four groups of threshold neurons, A, B, C and D, each a ring of N that keeps itself firing once lit (as in firing()).
 * Wires: every neuron of A reaches 3 of B; every neuron of B and every neuron of C each reach 2 of D. So B wakes from A
 * alone, but D needs B and C together: two of its inputs are never enough, four are.
 *   NETWORK { groups, wires: [[from, to, fan]] } · network({ kicks: { A?, C? } (neurons nudged at step 0), steps })
 *     -> [{ A, B, C, D }] (steps + 1 states, each a list of 0 | 1)
 */
export const NETWORK = Object.freeze({ groups: Object.freeze(['A', 'B', 'C', 'D']), wires: Object.freeze([Object.freeze(['A', 'B', 3]), Object.freeze(['B', 'D', 2]), Object.freeze(['C', 'D', 2])]) });
export function network({ kicks = {}, steps = 8 } = {}) {
  const { N, THRESHOLD } = NEURONS;
  let st = Object.fromEntries(NETWORK.groups.map((g) => [g, Array.from({ length: N }, (_, i) => (i < (kicks[g] ?? 0) ? 1 : 0))]));
  const out = [Object.freeze(Object.fromEntries(NETWORK.groups.map((g) => [g, Object.freeze(st[g])])))];
  for (let t = 0; t < steps; t += 1) {
    const input = Object.fromEntries(NETWORK.groups.map((g) => [g, new Array(N).fill(0)]));
    for (const [from, to, fan] of NETWORK.wires) st[from].forEach((v, j) => { if (v) for (let q = 0; q < fan; q += 1) input[to][(j * fan + q) % N] += 1; });
    st = Object.fromEntries(NETWORK.groups.map((g) => { const sum = st[g].reduce((s, v) => s + v, 0); return [g, st[g].map((v, i) => ((sum - v) + input[g][i] >= THRESHOLD ? 1 : 0))]; }));
    out.push(Object.freeze(Object.fromEntries(NETWORK.groups.map((g) => [g, Object.freeze(st[g])]))));
  }
  return out;
}

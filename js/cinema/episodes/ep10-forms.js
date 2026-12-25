/**
 * Formations of episode 10, "Minds and symbols" (pure; built on demand from the computed colony,
 * js/core/geb/minds-cinema.js, and kept in a small cache). The cast (js/cinema/palettes.js, minds): ants of rust walk
 * between a mound of needles (root) and heaps of sugar (salt) on a stone floor; where they walk, scent glows as embers along the
 * trail, and a trail that flares up is fire; an eddy of water keeps its shape while drops stream through it; from far
 * above, the trails rise into a curtain of light.
 *
 * Grain map:
 *   [0, 720) 36 ants, 20 grains each · [720, 2340) the trails: short 5 × 90, long 10 × 90, side 3 × 90
 *   [2340, 2840) the anthill: a mound of pine needles (root, channel 3) · [2840, 3240) sugar: the heap at the far end, then the side heap
 *   [3240, 5240) the stone floor (channel 2) · [5240, 7240) the eddy's drops · [7240, 7440) leaves on the water
 *   [7440, 9440) the curtain of light
 *
 *   createForms({ n }) -> { get(key), nodeAt(br, node), ... }
 * Keys: scatter, colony:<run>:<tick>[:gold], eddy, eddy:still, aurora.   Runs: main (the side heap falls at tick 300),
 *   stop (every ant stops at tick 300), closed (the short branch is shut; the side heap falls at tick 300).
 */
import { hex } from '../../core/cinema/compose.js';
import { blankForm, stamp, markBody, MATERIALS } from '../../core/cinema/materials.js';
import { colony, PARAMS, NEURONS, firing, NETWORK, network } from '../../core/geb/minds-cinema.js';
import { grain } from './ep01-forms.js';

const C = (name) => hex(MATERIALS[name].color);
export const TONE = Object.freeze({ ant: [0.55, 0.2, 0.1], rust: C('rust'), ember: C('ember'), fire: C('fire'), salt: C('salt'), stone: C('stone'), water: C('water'), light: C('light'), leaf: C('leaf'), gold: C('gold'), root: C('root'), thread: C('thread'), wax: C('wax') });

export const TICKS_SWEEP = 420;
export const SEED = 3; export const SIDE_AT = 300; export const TICKS = 420; export const THETA = 5;
export const FEW = 4;
/** Places the learner may drop a second heap of sugar: beside a node of the short or the long way. */
export const SPOTS = Object.freeze([
  Object.freeze({ id: 'S1', fork: Object.freeze({ br: 'S', node: 1 }), says: 'short way, by the nest' }),
  Object.freeze({ id: 'S2', fork: Object.freeze({ br: 'S', node: 2 }), says: 'middle of the short way' }),
  Object.freeze({ id: 'S4', fork: Object.freeze({ br: 'S', node: 4 }), says: 'short way, by the sugar' }),
  Object.freeze({ id: 'L2', fork: Object.freeze({ br: 'L', node: 2 }), says: 'long way, by the nest' }),
  Object.freeze({ id: 'L5', fork: Object.freeze({ br: 'L', node: 5 }), says: 'far end of the long way' }),
  Object.freeze({ id: 'L8', fork: Object.freeze({ br: 'L', node: 8 }), says: 'long way, by the sugar' }),
]);
export const forkOf = (run) => (run.startsWith('spot-') ? SPOTS.find((s) => s.id === run.slice(5)).fork : { br: 'S', node: PARAMS.MID });
/** The computed colonies the film draws: main (second sugar at tick 300), stop, closed, few (four ants), spot-<id>. */
export function runOf(run) {
  if (run === 'main') return colony({ seed: SEED, ticks: TICKS, side: SIDE_AT });
  if (run === 'stop') return colony({ seed: SEED, ticks: TICKS, stopAt: SIDE_AT });
  if (run === 'closed') return colony({ seed: SEED, ticks: TICKS, side: SIDE_AT, closed: true });
  if (run === 'few') return colony({ seed: SEED, ticks: TICKS, ants: FEW });
  if (run.startsWith('spot-')) return colony({ seed: SEED, ticks: TICKS, side: SIDE_AT, fork: forkOf(run) });
  throw new RangeError(`no colony "${run}"`);
}
export const RUNS = Object.freeze({ main: () => runOf('main'), stop: () => runOf('stop'), closed: () => runOf('closed'), few: () => runOf('few') });
/** Whether the side trail is lit (every segment past THETA) at the end of a run. */
export const sideLit = (run) => Math.min(...runOf(run).frames[TICKS].scent.B) >= THETA;
export const GROUND = -1.6;
export const NEST = Object.freeze([-4.2, GROUND, 0.9]); export const FOOD = Object.freeze([4.2, GROUND, 0.9]);
export const FOOD_B = Object.freeze([0.5, GROUND, -1.7]);
export const POOL = Object.freeze([0, GROUND + 0.02, -0.6]);
/** The ant the film follows in the scene "signal" (it sets out on the short trail at tick 240). */
export const TRACK = 4;
const ANT = 26; const TRAIL = 936; const PER_SEG = 78; const HILL = 2340; const HILL_N = 500; const SUGAR = 2840; const FLOOR = 3240; const FLOOR_N = 2000;
const EDDY = 5240; const EDDY_N = 2000; const LEAF = 7240; const LEAF_N = 200; const CURTAIN = 7440; const CURTAIN_N = 2000;
const LEN = { S: PARAMS.LS, L: PARAMS.LL, B: PARAMS.LB };
const SEG0 = { S: TRAIL, L: TRAIL + PARAMS.LS * PER_SEG, B: TRAIL + (PARAMS.LS + PARAMS.LL) * PER_SEG };
export const SCENT_FULL = 55;

const lerp = (a, b, u) => a.map((x, i) => x + (b[i] - x) * u);
// ---- the neurons' layout: group A on the left, B on the right, each a ring; nerves from A to B, and round each ring ----
export const NEURON_AT = Object.freeze({ A: [-2.3, 0.7, 0], B: [2.3, 0.7, 0], r: 1.1 });
export const neuronAt = (g, j) => { const c = NEURON_AT[g]; const a = Math.PI / 2 - (j * 2 * Math.PI) / NEURONS.N; return [c[0] + NEURON_AT.r * Math.cos(a), c[1] + NEURON_AT.r * Math.sin(a), 0]; };
const ring = (g) => Array.from({ length: NEURONS.N + 1 }, (_, j) => neuronAt(g, j % NEURONS.N));
/** Nerves: each ring, and every wire from a neuron of A to the FAN neurons of B it reaches. */
export const NERVES = Object.freeze([ring('A'), ring('B'), ...Array.from({ length: NEURONS.N }, (_, j) => Array.from({ length: NEURONS.FAN }, (_, q) => [neuronAt('A', j), neuronAt('B', (j * NEURONS.FAN + q) % NEURONS.N)])).flat()]);
const NERVE = 5240; const NERVE_N = 1300;
// ---- the sweep of colony sizes: for each size, how many of ten colonies keep a trail lit (a deep dive's bar chart) ----
export const SWEEP = Object.freeze([2, 4, 6, 8, 10, 12].map((M, k) => {
  let lit = 0; for (let seed = 1; seed <= 10; seed += 1) { const r = colony({ seed, ticks: TICKS_SWEEP, ants: M }); if (r.frames.slice(200).some((f) => Math.min(...f.scent.S) >= 5 || Math.min(...f.scent.L) >= 5)) lit += 1; }
  return Object.freeze({ M, lit, x: -3.75 + k * 1.5, h: 0.08 + 3.0 * (lit / 10) });
}));
export const SWEEP_BASE = -1.6;
// ---- four symbols wired together (a deep dive) ----------------------------------------------------------------------
export const NET_AT = Object.freeze({ A: [-3.4, 1.5, 0], B: [-0.3, 1.5, 0], C: [-0.3, -1.1, 0], D: [2.9, 0.2, 0], r: 0.78 });
export const netNeuronAt = (g, j) => { const c = NET_AT[g]; const a = Math.PI / 2 - (j * 2 * Math.PI) / NEURONS.N; return [c[0] + NET_AT.r * Math.cos(a), c[1] + NET_AT.r * Math.sin(a), 0]; };
export const NET_NERVES = Object.freeze([...NETWORK.groups.map((g) => Array.from({ length: NEURONS.N + 1 }, (_, j) => netNeuronAt(g, j % NEURONS.N))),
  ...NETWORK.wires.flatMap(([from, to, fan]) => Array.from({ length: NEURONS.N }, (_, j) => Array.from({ length: fan }, (_, q) => [netNeuronAt(from, j), netNeuronAt(to, (j * fan + q) % NEURONS.N)])).flat())]);
const bez = (pts, u) => (pts.length === 1 ? pts[0] : bez(pts.slice(1).map((p, i) => lerp(pts[i], p, u)), u));
/** Where node k of a branch lies on the floor (branches are drawn to their lengths: the long one twice the short). */
export function nodeAt(br, k, fork = null) {
  if (br === 'S') return bez([NEST, [0, GROUND, 2.3], FOOD], k / PARAMS.LS);
  if (br === 'L') return bez([NEST, [-5.6, GROUND, -5.4], [5.6, GROUND, -5.4], FOOD], k / PARAMS.LL);
  const f = fork ?? { br: 'S', node: PARAMS.MID };
  return lerp(nodeAt(f.br, f.node), foodOf(f), k / PARAMS.LB);
}
/** Where the second heap lies for a fork: the film's own spot, or a step from the fork toward the middle of the clearing. */
export function foodOf(fork) {
  if (fork.br === 'S' && fork.node === PARAMS.MID) return FOOD_B;
  const p = nodeAt(fork.br, fork.node); return lerp(p, [0.3, GROUND, -1.5], fork.br === 'S' ? 0.62 : 0.5);
}

function put(f, i, p, tone, k, mat) {
  f.pos[i * 3] = p[0]; f.pos[i * 3 + 1] = p[1]; f.pos[i * 3 + 2] = p[2];
  const b = k * (0.78 + 0.44 * grain(i, 5));
  f.col[i * 3] = tone[0] * b; f.col[i * 3 + 1] = tone[1] * b; f.col[i * 3 + 2] = tone[2] * b;
  stamp(f, i, 1, mat); f.body[i] = 0;
}
const jit = (i, s, r) => (grain(i, s) - 0.5) * 2 * r;

export function createForms({ n = 12000 } = {}) {
  if (n < 9440) throw new RangeError('episode 10 needs at least 9440 grains');
  const cache = new Map(); const KEEP = 8;

  const base = () => {
    const f = blankForm(n);
    for (let i = 0; i < n; i += 1) put(f, i, [jit(i, 81, 7), GROUND - 0.3, -1 + jit(i, 83, 3)], [0, 0, 0], 0, 'rust');
    return f;
  };
  function paintFloor(f) {
    for (let j = 0; j < FLOOR_N; j += 1) { const i = FLOOR + j; put(f, i, [jit(i, 21, 6.4), GROUND - 0.03, -0.8 + jit(i, 22, 4.6)], TONE.stone, 0.22, 'stone'); }
    return markBody(f, FLOOR, FLOOR_N, 2);
  }
  function paintHill(f) {
    for (let j = 0; j < HILL_N; j += 1) {
      const i = HILL + j; const a = grain(i, 31) * Math.PI * 2; const r = 0.9 * Math.sqrt(grain(i, 32));
      put(f, i, [NEST[0] + r * Math.cos(a), GROUND + 0.7 * Math.sqrt(Math.max(0, 1 - (r / 0.9) ** 2)), NEST[2] + r * Math.sin(a)], TONE.root, j < HILL_N / 2 ? 0.8 : 0.45, 'root');
    }
    return markBody(f, HILL, HILL_N / 2, 3); // half the mound's grains become needles; the rest stay as its dark earth
  }
  function paintSugar(f, side, fork = null) {
    const fb = foodOf(fork ?? { br: 'S', node: PARAMS.MID });
    for (let j = 0; j < 400; j += 1) {
      const i = SUGAR + j; const b = j >= 250; const c = b ? fb : FOOD; const r = (b ? 0.32 : 0.45) * Math.sqrt(grain(i, 41)); const a = grain(i, 42) * Math.PI * 2;
      const h = (b ? 0.22 : 0.32) * (1 - r / (b ? 0.32 : 0.45));
      put(f, i, [c[0] + r * Math.cos(a), GROUND + h * grain(i, 43), c[2] + r * Math.sin(a)], TONE.salt, b && !side ? 0 : 1.0, 'salt');
    }
  }
  /** Trails: each segment's grains glow with its scent (embers); a side segment past THETA burns as fire. */
  function paintTrails(f, scent, { fire = false, fork = null } = {}) {
    for (const br of ['S', 'L', 'B']) for (let s = 0; s < LEN[br]; s += 1) {
      const a = nodeAt(br, s, fork); const b = nodeAt(br, s + 1, fork); const v = Math.min(1, scent[br][s] / SCENT_FULL);
      const burning = fire && br === 'B' && scent.B[s] >= THETA;
      for (let j = 0; j < PER_SEG; j += 1) {
        const i = SEG0[br] + s * PER_SEG + j; const u = (j + grain(i, 51)) / PER_SEG; const p = lerp(a, b, u);
        const glow = br === 'B' && scent.B[s] === 0 ? 0 : 0.07 + 1.15 * Math.sqrt(v);
        put(f, i, [p[0] + jit(i, 52, 0.07), GROUND + 0.02 + (burning ? 0.12 * grain(i, 54) : 0), p[2] + jit(i, 53, 0.07)], burning ? TONE.fire : TONE.ember, burning ? 1.3 : glow, burning ? 'fire' : 'ember');
      }
    }
  }
  /** Ants: a head and an abdomen of rust, pointing where the ant is going; one in the nest hides under the mound. */
  function paintAnts(f, ants, gold, fork = null) {
    ants.forEach((a, k) => {
      const nx = Math.max(0, Math.min(LEN[a.br], a.node + a.dir)); const p0 = nodeAt(a.br, a.node, fork); const p1 = nodeAt(a.br, nx, fork);
      const p = lerp(p0, p1, 0.75 * grain(k, 66));
      let d = [p1[0] - p0[0], p1[2] - p0[2]]; const len = Math.hypot(d[0], d[1]) || 1; d = [d[0] / len, d[1] / len];
      const side = (grain(k, 61) - 0.5) * 0.34; const home = a.node === 0 && a.br !== 'B';
      const c = home ? [NEST[0], GROUND + 0.1, NEST[2]] : [p[0] - d[1] * side, GROUND + 0.07, p[2] + d[0] * side];
      const mine = gold && k === TRACK;
      for (let j = 0; j < ANT; j += 1) {
        const i = k * ANT + j; const part = j < 9 ? 0.16 : j < 14 ? 0 : -0.17; const r = j < 9 ? 0.085 : j < 14 ? 0.05 : 0.11;
        const a2 = grain(i, 63) * Math.PI * 2; const q = [c[0] + d[0] * part + r * Math.cos(a2), c[1] + jit(i, 64, 0.03), c[2] + d[1] * part + r * Math.sin(a2) * 0.7];
        put(f, i, q, mine ? TONE.gold : TONE.ant, home ? 0 : mine ? 1.9 : 1.25, 'rust');
      }
    });
  }
  function colonyForm(run, tick, gold) {
    const fr = runOf(run).frames[tick]; const f = base(); const fork = forkOf(run);
    paintFloor(f); paintHill(f); paintSugar(f, !['stop', 'few'].includes(run) && tick >= SIDE_AT, fork); paintTrails(f, fr.scent, { fire: run === 'main' || run.startsWith('spot-'), fork }); paintAnts(f, fr.ants, gold, fork);
    return f;
  }

  // ---- the eddy -----------------------------------------------------------------------------------------------------
  function eddyForm(still) {
    const f = base();
    for (let j = 0; j < EDDY_N; j += 1) {
      const i = EDDY + j; let p;
      if (still) p = [POOL[0] + jit(i, 71, 4.6), POOL[1] + 0.03, POOL[2] + jit(i, 72, 2.8)];
      else { const r = 0.3 + 2.7 * (j / EDDY_N) ** 0.8; const a = (j % 3) * (Math.PI * 2 / 3) + r * 1.9 + 0.5 * (grain(i, 73) - 0.5) / (0.5 + r); p = [POOL[0] + r * Math.cos(a) * 1.25, POOL[1] + 0.04 + 0.06 / (0.4 + r), POOL[2] + r * Math.sin(a)]; }
      put(f, i, p, TONE.water, still ? 0.35 : 0.75 + 0.5 / (0.6 + (j / EDDY_N) * 3), 'water');
    }
    for (let j = 0; j < LEAF_N; j += 1) {
      const i = LEAF + j; const k = Math.floor(j / 25); const u = (k + 0.5) / 8; const a = u * Math.PI * 5; const r = still ? 3.2 : 0.5 + 2.6 * u;
      const c = still ? [POOL[0] - 3.6 + k * 1.0, POOL[1] + 0.05, POOL[2] + 1.6] : [POOL[0] + r * Math.cos(a) * 1.25, POOL[1] + 0.06, POOL[2] + r * Math.sin(a)];
      put(f, i, [c[0] + jit(i, 74, 0.1), c[1], c[2] + jit(i, 75, 0.05)], TONE.leaf, 0.9, 'leaf');
    }
    return f;
  }

  // ---- the curtain of light over the trails -------------------------------------------------------------------------
  /** An aurora over the clearing: a hanging ribbon of light that follows the trails, tallest where the scent is strongest. */
  function auroraForm() {
    const fr = RUNS.main().frames[TICKS]; const f = colonyForm('main', TICKS, false);
    const pts = []; for (const br of ['S', 'L', 'B']) for (let s = 0; s < LEN[br]; s += 1) pts.push({ br, s, w: fr.scent[br][s] });
    const total = pts.reduce((a, p) => a + p.w, 0);
    for (let j = 0; j < CURTAIN_N; j += 1) {
      const i = CURTAIN + j; let u = grain(i, 91) * total; let p = pts[0];
      for (const q of pts) { if (u < q.w) { p = q; break; } u -= q.w; }
      const at = lerp(nodeAt(p.br, p.s), nodeAt(p.br, p.s + 1), grain(i, 92)); const v = grain(i, 93) ** 1.6;
      const foot = GROUND + 1.4 + 0.35 * Math.sin(at[0] * 0.9); const h = 3.2 * Math.min(1, p.w / SCENT_FULL);
      const y = foot + h * v; const fold = 0.45 * Math.sin(at[0] * 0.7 + y * 0.6);
      const tone = v < 0.35 ? TONE.leaf : TONE.light;
      put(f, i, [at[0] + jit(i, 94, 0.05), y, at[2] - 0.6 + fold], tone, (1.25 - 0.9 * v) * (0.7 + 0.3 * Math.sin(at[0] * 3 + j)), 'light');
    }
    return markBody(f, CURTAIN, 300, 1); // a few of its motes become the glass of the curtain itself
  }

  // ---- neurons: two groups of threshold cells, wired by nerves --------------------------------------------------------
  function neuronsForm(kick, step) {
    const f = base(); const st = firing({ kick, steps: Math.max(step, 1) })[step];
    ['A', 'B'].forEach((g, gi) => st[g].forEach((on, j) => {
      const c = neuronAt(g, j);
      for (let q = 0; q < 40; q += 1) {
        const i = (gi * NEURONS.N + j) * 40 + q; const a = grain(i, 101) * Math.PI * 2; const r = 0.17 * Math.sqrt(grain(i, 102));
        put(f, i, [c[0] + r * Math.cos(a), c[1] + r * Math.sin(a), c[2] + jit(i, 103, 0.05)], on ? TONE.fire : TONE.ember, on ? 1.5 : 0.22, on ? 'fire' : 'ember');
      }
    }));
    let i = NERVE;
    for (const path of NERVES) { const per = Math.floor(NERVE_N / NERVES.length); for (let q = 0; q < per; q += 1, i += 1) { const u = (q + grain(i, 104)) / per; const k = Math.min(path.length - 2, Math.floor(u * (path.length - 1))); const p = lerp(path[k], path[k + 1], u * (path.length - 1) - k); put(f, i, [p[0], p[1], p[2] - 0.03], TONE.thread, 0.5, 'thread'); } }
    return markBody(f, NERVE, i - NERVE, 2);
  }

  function sweepForm() {
    const f = base(); const per = 200;
    SWEEP.forEach((b, k) => { for (let j = 0; j < per; j += 1) { const i = NERVE + k * per + j; put(f, i, [b.x + jit(i, 111, 0.28), SWEEP_BASE + b.h * grain(i, 112), jit(i, 113, 0.28)], TONE.wax, 0.8, 'wax'); } });
    return markBody(f, NERVE, SWEEP.length * per, 2);
  }
  function netForm(a, c, step) {
    const f = base(); const st = network({ kicks: { A: a, C: c }, steps: Math.max(step, 1) })[step];
    NETWORK.groups.forEach((g, gi) => st[g].forEach((on, j) => {
      const p = netNeuronAt(g, j);
      for (let q = 0; q < 36; q += 1) { const i = (gi * NEURONS.N + j) * 36 + q; const ang = grain(i, 121) * Math.PI * 2; const r = 0.14 * Math.sqrt(grain(i, 122)); put(f, i, [p[0] + r * Math.cos(ang), p[1] + r * Math.sin(ang), jit(i, 123, 0.04)], on ? TONE.fire : TONE.ember, on ? 1.5 : 0.22, on ? 'fire' : 'ember'); }
    }));
    let i = NERVE;
    for (const path of NET_NERVES) { const per = Math.floor(NERVE_N / NET_NERVES.length); for (let q = 0; q < per; q += 1, i += 1) { const u = (q + grain(i, 124)) / per; const k = Math.min(path.length - 2, Math.floor(u * (path.length - 1))); const p = lerp(path[k], path[k + 1], u * (path.length - 1) - k); put(f, i, [p[0], p[1], p[2] - 0.03], TONE.thread, 0.5, 'thread'); } }
    return markBody(f, NERVE, i - NERVE, 2);
  }

  function scatter() {
    const f = base();
    for (let i = 0; i < 2840; i += 1) { const a = grain(i, 95) * Math.PI * 2; const r = 1 + 5 * Math.sqrt(grain(i, 96)); put(f, i, [r * Math.cos(a), GROUND + 0.6 + jit(i, 97, 1.2), r * Math.sin(a) * 0.7 - 0.8], i < 720 ? TONE.rust : TONE.ember, 0.45, i < 720 ? 'rust' : 'ember'); }
    return f;
  }

  function make(key) {
    if (key === 'scatter') return scatter();
    if (key === 'eddy') return eddyForm(false);
    if (key === 'eddy:still') return eddyForm(true);
    if (key === 'aurora') return auroraForm();
    const nm = /^neurons:(\d+):(\d+)$/.exec(key); if (nm) return neuronsForm(+nm[1], +nm[2]);
    if (key === 'sweep') return sweepForm();
    const nt = /^net:(\d+):(\d+):(\d+)$/.exec(key); if (nt) return netForm(+nt[1], +nt[2], +nt[3]);
    const m = /^colony:(main|stop|closed|few|spot-[SL]\d):(\d+)(:gold)?$/.exec(key);
    if (m && +m[2] <= TICKS) return colonyForm(m[1], +m[2], !!m[3]);
    throw new RangeError(`no formation "${key}"`);
  }

  return {
    get(key) {
      if (cache.has(key)) { const v = cache.get(key); cache.delete(key); cache.set(key, v); return v; }
      const v = Object.freeze(make(key)); cache.set(key, v);
      while (cache.size > KEEP) cache.delete(cache.keys().next().value);
      return v;
    },
  };
}

/**
 * Episode 14, deep dive 9: "Trojan horses and sentences that succeed" (plan s5.dv13; Tobacco Smoker G and chapter XVI,
 * sections T and U; docs/rebuild/geb-study/phase3/ch16.md and dl-tobacco-smoker.md). It branches from the Dogmap scene:
 *   rod       brass washers slot onto a thread into a ribbed rod: the tobacco mosaic virus assembles itself; the helical
 *             places are fixed by the thread, so twenty arrival orders give the same rod (computed); a tape head reads a
 *             thread beside it (the ribosome as a player).
 *   city      a walled city takes in a sealed scroll: the T4 timeline 0, 1, 5, 8, 13, 25 minutes; about 200 copies; three
 *             rounds of 200 make 8,000,000, ignoring losses; the city's own workshops build the invaders.
 *   seal      a wax-seal gate: strands without the home seal are cut, marked ones pass (restriction and methylation, our rule
 *             over 32 strands, exhaustive); seal and counterfeit escalate round after round with no fixed winner.
 *   flatpack  iron tiles that gather into a shell unaided beside a flat-pack built from a sheet of steps: Henkin's uncle is
 *             Gödel's without its tilde (one symbol, computed); an explicit claim of derivation is checked line by line in
 *             a toy system: a false one rejected, true ones accepted.
 *   tower     Löb's theorem shown, not named: worlds as lanterns, where "provable X" means X in every world a world sees
 *             (Kripke frames of provability logic); H = "I am provable" lights from the top worlds down, everywhere; G = "I
 *             am not provable" lights exactly where a world sees further; a world that sees itself gives H two answers and
 *             G none. Computed on every frame of up to four worlds (242 frames, every truth set of p).
 */
import { withModels } from '../dive-kit.js';
import { codeOf, group3 } from '../../core/geb/incompleteness-cinema.js';
import { checkChain, search } from '../../core/geb/miu.js';
import { makeDive, P, part, indexOf, fail } from '../dive-kit.js';
import { plate, fadeIn, ease, lerp3, retimed, retimeShots, between, spaced } from './ep14-parts.js';
import { glFrames, fixedPoints, henkinStep, godelStep, lobAt, heights } from '../../core/geb/replication-cinema.js';
import { bounds, rod, under, stood, holdUp, phonedPlay, strut, span, wallLegs, FLOOR } from './ep14-stand-f.js';

export const ANCHORS = Object.freeze({
  domain: 'Rods, walls and seals',
  anchors: Object.freeze([
    Object.freeze({ noun: 'coil', shares: 'a ribbed rod wound round a core thread' }),
    Object.freeze({ noun: 'wall', shares: 'keeps a city in until it is split from inside' }),
    Object.freeze({ noun: 'wax seal', shares: 'a mark that lets the right letters through a gate' }),
    Object.freeze({ noun: 'magnet', shares: 'parts that pull themselves into place without a hand' }),
    Object.freeze({ noun: 'beacon', shares: 'a fire lit once the fires it can see are burning' }),
  ]),
});

// ---- computed ------------------------------------------------------------------------------------------------------
const PER_TURN = 16.33; const WASHERS = 40;
/** The helical place of coat protein i on the thread: angle and rise fixed by its place on the RNA. */
export const washerAt = (i) => { const a = (i / PER_TURN) * Math.PI * 2; return [-2.4 + i * 0.12, 0.4, 0, a]; };
const orders = Array.from({ length: 20 }, (_, k) => { const idx = [...Array(WASHERS).keys()]; let x = 7 + k * 131; for (let i = idx.length - 1; i > 0; i -= 1) { x = (x * 1103515245 + 12345) % 2147483648; const j = (x >>> 16) % (i + 1); [idx[i], idx[j]] = [idx[j], idx[i]]; } return idx; });
const rodOf = (order) => order.map((i) => washerAt(i)).map((p) => p.map((v) => v.toFixed(6)).join()).sort().join('|');
const T4 = Object.freeze([[0, 'viral DNA injected'], [1, 'host DNA broken down; T4 proteins begin'], [5, 'viral DNA copied'], [8, 'coat parts made'], [13, 'first new phage complete'], [25, 'lysozyme bursts the cell']]);
const BURST = 200; const ROUNDS = 3;
export const SITE = 'GAATTC';
const STRANDS = Array.from({ length: 16 }, (_, k) => { const fill = ['AC', 'CG', 'TT', 'GC'][k % 4]; return k < 8 ? `${fill}${SITE}${fill}` : `${fill}${'GATCTC'}${fill}`; });
/** Restriction, our rule: a strand is cut when it holds the site and the site is not marked with the host's methyl seal. */
export const restricted = (strand, marked) => strand.includes(SITE) && !marked;
/** Escalation: each round the loser adapts; the host changes its seal, or the phage copies the host's current seal. */
export function escalation(rounds) {
  let hostSeal = 0; let phageSeal = -1; const out = [];
  for (let r = 1; r <= rounds; r += 1) { const phageWins = phageSeal === hostSeal; out.push(phageWins ? 'phage' : 'host'); if (phageWins) hostSeal += 1; else phageSeal = hostSeal; }
  return out;
}
const UNCLE_G = "~∃a:∃a':<PROOF-PAIR{a,a'}∧AQ{a'',a'}>";
const UNCLE_H = "∃a:∃a':<PROOF-PAIR{a,a'}∧AQ{a'',a'}>";
const CODE_G = codeOf(UNCLE_G); const CODE_H = codeOf(UNCLE_H);
/** Explicit claims in a toy system (MIU): a claimed derivation, checked line by line, and its last line. */
const target = (chain) => chain.at(-1);
const toChain = (strings) => { const out = [strings[0]]; for (let i = 1; i < strings.length; i += 1) { const rule = [1, 2, 3, 4].find((r) => checkChain([strings[i - 1], r, strings[i]]).ok); out.push(rule ?? 0, strings[i]); } return out; };
const GOOD = ['MII', 'MIU', 'MIIII', 'MIIU', 'MUI', 'MIIIIIIII', 'MUIIU', 'MIIIIU', 'MUIU', 'MIUIU'].map((t) => search('MI', t, { maxLength: 10 })).filter(Boolean).map(toChain);
const BAD = GOOD.map((c) => { const d = [...c]; d[d.length - 1] = `${d.at(-1)}I`; return d; });
const CANDIDATES = [...GOOD, ...BAD];
export const explicitHolds = (chain, sentence) => chain[0] === 'MI' && checkChain(chain).ok && target(chain) === sentence;
/** The tower: six worlds; world w sees the worlds listed (transitive: 0 sees all above it). */
export const TOWER = Object.freeze([[1, 2, 3, 4, 5], [3, 4], [5], [], [], []]);
const TH = heights(TOWER); const ALL6 = 2 ** TOWER.length - 1;
const H_TRUE = fixedPoints(TOWER, henkinStep(TOWER)); const G_TRUE = fixedPoints(TOWER, godelStep(TOWER));
const LOOP = [[0]];
const FRAMES = [1, 2, 3, 4].map((n) => glFrames(n));
/** Every frame of up to four worlds, every truth set of p: 242 frames, 3,670 valuations, plus the looped world. */
export const LOB_CASES = 3913;

// ---- scene 1: the rod --------------------------------------------------------------------------------------------------------
const rodSet = {
  layout: (local) => {
    const placed = Math.max(0, Math.min(WASHERS, Math.floor((local - 3.8) * 6)));
    return [
      { id: 'rna', kind: 'tubes', material: 'thread', channel: 1, paths: [Array.from({ length: WASHERS * 3 }, (_, j) => { const p = washerAt(j / 3); return [p[0], 0.4 + 0.47 * Math.cos(p[3]), 0.47 * Math.sin(p[3])]; })], thick: 0.025, g: 300 },
      ...orders[0].map((i, k) => { const [x, y, z, a] = washerAt(i); const from = [x + 1.6 * Math.cos(i * 2.3), y - 2.2 - 0.3 * Math.sin(i), z + 1.0]; const u = k < placed ? 1 : 0; return { id: `w${i}`, kind: 'disc', material: 'brass', channel: 2, pos: lerp3(from, [x, y, z], u), radius: 0.42, thick: 0.1, rot: [a, Math.PI / 2, 0], g: 14 }; }),
      { id: 'dish', kind: 'lens', material: 'glass', channel: 1, pos: [-0.2, -1.5, 0], radius: 1.3, thick: 0.12, rot: [Math.PI / 2, 0, 0], g: 160 },
      { id: 'pipe', kind: 'bar', material: 'rust', channel: 2, a: [2.6, -0.8, -0.6], b: [4.4, -0.6, -0.6], thick: 0.25, g: 100 },
      { id: 'tape', kind: 'tubes', material: 'thread', channel: 1, straight: true, paths: [[[1.8, 1.9, 0], [4.6, 1.9, 0]]], thick: 0.02, g: 80 },
      { id: 'head', kind: 'gear', material: 'brass', channel: 2, pos: [2.2 + ((local * 0.25) % 2.2), 1.9, 0.1], radius: 0.2, teeth: 9, angle: -local * 2, thick: 0.1, g: 60 },
    ];
  },
  labels: (local, end) => {
    const live = (a, b) => fadeIn(local, a, a + 0.8) * (1 - fadeIn(local, b - 0.5, b));
    const same = orders.every((o) => rodOf(o) === rodOf(orders[0]));
    return [
      { id: 'tmv', text: 'tobacco mosaic virus: an RNA thread in a helix of identical coat proteins', at: [0, 2.6, 0.3], tone: 'light', alpha: live(1.0, 12.0) },
      { id: 'n', text: `real rod: about 2,130 proteins, ${PER_TURN} a turn, 300 nm by 18 nm (here ${WASHERS})`, at: [0, 2.15, 0.3], tone: 'gold', alpha: live(6.0, 12.0) },
      { id: 'ord', text: `20 random arrival orders: the same rod every time (${same ? 'yes' : 'no'})`, at: [0, 2.6, 0.3], tone: 'gold', size: 'md', alpha: live(12.4, 22.0) },
      { id: 'rib', text: 'the ribosome: a player that needs a separate dictionary', at: [3.2, 1.55, 0.3], tone: 'light', alpha: end(17.0) },
      { id: 'brk', text: 'parts fit by shape and charge, not holes; and the fit is itself a fixed design', at: [0, -2.15, 0.3], tone: 'dim', alpha: end(22.4) },
    ];
  },
};

// ---- scene 2: the city ---------------------------------------------------------------------------------------------------------
const minuteAt = (local) => Math.max(0, Math.min(25, (local - 3.0) * 1.2));
const WALL = 14; const WR = 2.3;
/** A workshop's place: a 3 x 2 grid inside the wall, clear of its slabs; the scroll lands in the lane between the rows. */
/** Each wall slab as wide as it can be (at most 1.0) without running into its neighbours round the oval, found once at load
 * by the separating-axis test on the slabs' footprints at rest (at the narrow ends of the oval they would overlap). */
const WALL_W = (() => {
  const a = (k) => (k / WALL) * Math.PI * 2; const c = (k) => [WR * Math.cos(a(k)), WR * Math.sin(a(k)) * 0.55];
  const axes = (k) => [[-Math.sin(a(k)), Math.cos(a(k))], [Math.cos(a(k)), Math.sin(a(k))]];
  const corners = (k, w) => { const [d, n] = axes(k); return [-1, 1].flatMap((s) => [-1, 1].map((t) => [c(k)[0] + (s * w * d[0]) / 2 + t * 0.15 * n[0], c(k)[1] + (s * w * d[1]) / 2 + t * 0.15 * n[1]])); };
  const apart = (i, wi, j, wj) => [...axes(i), ...axes(j)].some((ax) => { const pr = (q) => q[0] * ax[0] + q[1] * ax[1]; const A = corners(i, wi).map(pr); const B = corners(j, wj).map(pr);
    return Math.min(...A) - Math.max(...B) > 0.02 || Math.min(...B) - Math.max(...A) > 0.02; });
  // every slab still touching a neighbour narrows a step at a time, all at once, so the oval stays symmetric
  let w = Array(WALL).fill(1.0); const pairs = Array.from({ length: WALL - 2 }, (_, i) => [i + 1, i + 2]);
  for (let step = 0; step < 100; step += 1) { const hit = new Set(); for (const [i, j] of pairs) if (!apart(i, w[i], j, w[j])) { hit.add(i); hit.add(j); }
    if (!hit.size) break; w = w.map((x, k) => (hit.has(k) ? x - 0.01 : x)); }
  return w.map((x) => Math.round(x * 100) / 100);
})();
const shopAt = (k) => [-1.05 + (k % 3) * 1.05, -0.6, Math.floor(k / 3) ? 0.4 : -0.45];
const citySet = {
  layout: (local) => {
    const m = minuteAt(local); const burst = ease((m - 24) / 1.0);
    return [
      ...Array.from({ length: WALL }, (_, k) => { const a = (k / WALL) * Math.PI * 2; if (k === 0) return null; const r = WR + burst * 1.2; return { id: `wall${k}`, kind: 'slab', material: 'stone', channel: 2, pos: [r * Math.cos(a), -0.2, r * Math.sin(a) * 0.55], rot: [0, -(a + Math.PI / 2), 0], size: [WALL_W[k], 1.2, 0.3], g: 60 }; }).filter(Boolean),
      { id: 'scroll', kind: 'bar', material: 'chalk', channel: 3, a: lerp3([5.0, -0.4, 0.5], [0.2, -0.4, -0.025], ease((local - 1.0) / 2.5)), b: lerp3([5.6, -0.4, 0.5], [0.8, -0.4, -0.025], ease((local - 1.0) / 2.5)), thick: 0.12, g: 60 },
      { id: 'brazier', kind: 'cloud', material: 'fire', body: false, g: 160, points: (j) => [WR + 0.2 + ((j * 0.37) % 1 - 0.5) * 0.3, 0.6 + ((j * 0.53) % 1) * 0.4, 0.1] },
      ...T4.map(([t], k) => ({ id: `shop${k}`, kind: 'slab', material: 'stone', channel: 1, pos: shopAt(k), size: [0.7, 0.5, 0.5], g: 50 })),
      ...T4.map(([t], k) => ({ id: `lamp${k}`, kind: 'spheres', material: 'gold', channel: 3, radius: 0.13, g: 20, points: [[shopAt(k)[0], -0.2, shopAt(k)[2]]], alpha: m >= t ? 1 : 0 })),
      { id: 'mules', kind: 'spheres', material: 'gold', channel: 3, radius: 0.06, g: 120, alpha: burst, points: Array.from({ length: 60 }, (_, j) => { const a = j * 2.4; const r = 0.5 + burst * (2.8 + (j % 5) * 0.3); return [r * Math.cos(a), -0.5, r * Math.sin(a) * 0.55]; }) },
    ];
  },
  labels: (local, end) => {
    const m = minuteAt(local);
    const step = [...T4].reverse().find(([t]) => m >= t) ?? T4[0];
    return [
      { id: 'min', text: `minute ${Math.floor(m)}: ${step[1]}`, at: [0, 1.9, 0.3], tone: 'gold', size: 'md', alpha: fadeIn(local, 3.0, 3.6) * (1 - fadeIn(local, 26.0, 26.6)) },
      { id: 'n', text: `about ${BURST} copies; ${ROUNDS} rounds: ${BURST}³ = ${(BURST ** ROUNDS).toLocaleString('en-US')}, ignoring losses`, at: [0, 2.45, 0.3], tone: 'ember', size: 'md', alpha: end(24.0) },
      { id: 'brk', text: 'the scroll carries only plans: the city\'s own workshops build the invaders', at: [0, -1.9, 0.3], tone: 'dim', alpha: end(26.6) },
      { id: 'tc', text: 'the T player against the C player, as in the Dialogue', at: [0, -2.45, 0.3], tone: 'light', alpha: end(28.0) },
    ];
  },
};

// ---- scene 3: the seal gate ------------------------------------------------------------------------------------------------
const ROUND_X = 1.06; // a host plate and a phage plate side by side, just apart
const SCROLLS = [[STRANDS[0], true], [STRANDS[1], false], [STRANDS[9], false], [STRANDS[2], true]];
const sealSet = {
  layout: (local) => [
    { id: 'gateL', kind: 'bar', material: 'stone', channel: 2, a: [-0.6, -1.6, 0], b: [-0.6, 1.6, 0], thick: 0.18, g: 80, to: 1 },
    { id: 'gateR', kind: 'bar', material: 'stone', channel: 2, a: [0.6, -1.6, 0], b: [0.6, 1.6, 0], thick: 0.18, g: 80, to: 1 },
    { id: 'lintel', kind: 'bar', material: 'stone', channel: 2, a: [-0.9, 1.8, 0], b: [0.9, 1.8, 0], thick: 0.2, g: 60, to: 1 },
    ...SCROLLS.flatMap(([s, marked], k) => {
      const t0 = 3.0 + k * 3.2; const u = ease((local - t0) / 2.4); const cut = restricted(s, marked);
      const x = -4.0 + (cut ? Math.min(u, 0.6) : u) * 8.0; const y = 0.9 - k * 0.7;
      return [
        ...plate(`sc${k}`, s, [x, y, 0.3], { height: 0.2, pad: 0.08, slab: 'chalk', ink: 'iron', to: 1, grains: false, alpha: (cut ? 1 - fadeIn(local, t0 + 1.6, t0 + 2.4) : 1) * fadeIn(local, t0 - 0.6, t0) }),
        { id: `seal${k}`, kind: 'disc', material: 'wax', tint: '#b8322a', channel: 3, pos: [x - 1.1, y, 0.3], radius: 0.16, thick: 0.06, g: 20, to: 1, grains: false, alpha: marked ? fadeIn(local, t0 - 0.6, t0) : 0 },
      ];
    }),
    { id: 'burn', kind: 'cloud', material: 'fire', body: false, g: 200, to: 1, points: (j) => [-0.9 + ((j * 0.37) % 1 - 0.5) * 0.5, -1.4 + ((j * 0.53) % 1) * 0.8, 0.3] },
    ...escalation(8).flatMap((w, k) => plate(`r${k}`, `${k + 1} ${w}`, [(k - 3.5) * ROUND_X, 0.0, 0], { height: 0.22, pad: 0.08, slab: w === 'host' ? 'iron' : 'stone', from: 1 })),
  ],
  labels: (local, end) => {
    const live = (a, b) => fadeIn(local, a, a + 0.8) * (1 - fadeIn(local, b - 0.5, b));
    const cases = STRANDS.flatMap((s) => [true, false].map((m) => restricted(s, m)));
    return [
      { id: 'site', text: `our rule: cut a strand holding ${SITE} unless its site carries the home seal (a methyl mark)`, at: [0, 2.3, 0.3], tone: 'light', alpha: live(1.0, 15.6) },
      { id: 'n', text: `32 cases (16 strands, sealed or not): cut in ${cases.filter(Boolean).length}`, at: [0, 2.75, 0.3], tone: 'gold', size: 'md', alpha: live(9.0, 15.6) },
      { id: 'esc', text: 'each round the loser adapts: new seal, copied seal, new seal…', at: [0, 1.0, 0.3], tone: 'light', size: 'md', alpha: end(16.6) },
      { id: 'nw', text: 'twenty rounds computed: no fixed winner', at: [0, -0.9, 0.3], tone: 'ember', size: 'md', alpha: end(20.0) },
      { id: 'brk', text: 'the gatekeeper has no mind: recognition is a molecular fit and can err', at: [0, -1.5, 0.3], tone: 'dim', alpha: end(24.0) },
    ];
  },
};

// ---- scene 4: tiles and the flat-pack ---------------------------------------------------------------------------------------
const HEX = Array.from({ length: 6 }, (_, k) => { const a = (k / 6) * Math.PI * 2; return [-2.6 + 1.0 * Math.cos(a), 0.6 + 1.0 * Math.sin(a), 0, a]; });
const flatSet = {
  layout: (local) => {
    const u = ease((local - 2.0) / 3.0); const uxy = ease((local - 2.0) / 2.6); /* in line before they close in, so tiles never cut into each other */ const wrong = fadeIn(local, 9.0, 10.0);
    return [
      ...HEX.map(([x, y, z, a], k) => ({ id: `tile${k}`, kind: 'slab', material: 'iron', channel: 2, pos: [...lerp3([x + 2.2 * Math.cos(k * 1.7), y - 1.6 + Math.sin(k)], [x, y], uxy), 1.2 + (z - 1.2) * u], rot: [0, 0, a + Math.PI / 2], size: [1.0, 0.18, 0.5], g: 50, to: 1 })),
      ...[0, 1, 2, 3].map((k) => ({ id: `board${k}`, kind: 'bar', material: 'root', channel: 2, a: [1.6 + (k % 2) * 1.6, -1.2 + Math.floor(k / 2) * 1.4, 0], b: [1.6 + (k % 2) * 1.6, 0.0 + Math.floor(k / 2) * 1.4, 0], thick: 0.1, g: 40, to: 1 })),
      { id: 'shelf', kind: 'bar', material: 'root', channel: 2, a: [1.4, 0.1 + 0.09 * wrong, 0.18], b: [3.4, 0.1 - 0.81 * wrong, 0.18], thick: 0.08, g: 40, to: 1 },
      ...plate('sheet', 'step 1 posts\nstep 2 shelf\nstep 3 top', [2.4, 1.87, 0], { height: 0.2, pad: 0.12, slab: 'chalk', ink: 'iron', to: 1 }),
      ...plate('ug', UNCLE_G, [0, 1.4, 0], { height: 0.24, pad: 0.15, from: 1 }),
      ...plate('uh', UNCLE_H, [0.15, 0.5, 0], { height: 0.24, pad: 0.15, slab: 'stone', from: 1 }),
      ...plate('ok', `${GOOD[3].filter((x) => typeof x === 'string').join(' → ')}`, [0, -0.6, 0], { height: 0.24, pad: 0.12, from: 1 }),
      ...plate('no', 'claim: "my derivation is MI alone" → rejected', [0, -1.4, 0], { height: 0.22, pad: 0.12, slab: 'stone', from: 1 }),
    ];
  },
  labels: (local, end) => {
    const live = (a, b) => fadeIn(local, a, a + 0.8) * (1 - fadeIn(local, b - 0.5, b));
    const diff = [...CODE_G].length - [...CODE_H].length;
    return [
      { id: 'self', text: 'self-assembly: the parts find their places', at: [-2.6, 2.1, 0.3], tone: 'light', alpha: live(2.0, 13.2) },
      { id: 'flat', text: 'directed: a sheet of steps; one wrong step and it falls', at: [2.4, -1.9, 0.3], tone: 'light', alpha: live(6.0, 13.2) },
      { id: 'g', text: 'Gödel\'s uncle', at: [-4.4, 1.4, 0.3], tone: 'light', alpha: end(14.0) },
      { id: 'h', text: 'Henkin\'s uncle', at: [-4.4, 0.5, 0.3], tone: 'gold', alpha: end(14.6) },
      { id: 'd', text: `one symbol apart (the tilde, ${diff} digits of code): substitute h, its own number, and it says "I am a theorem"`, at: [0, 2.3, 0.3], tone: 'gold', alpha: end(15.6) },
      { id: 'hc', text: `h begins ${group3(CODE_H.slice(0, 12))}… (${CODE_H.length} digits, our code)`, at: [0, -0.05, 0.3], tone: 'dim', alpha: end(17.0) },
      { id: 'chk', text: `explicit claims checked line by line in MIU: ${CANDIDATES.filter((c) => explicitHolds(c, target(c))).length} of ${CANDIDATES.length} derivations hold`, at: [0, -2.0, 0.3], tone: 'light', alpha: end(21.6) },
    ];
  },
};

// ---- scene 5: the tower of lanterns (Löb shown) ----------------------------------------------------------------------------
const WX = [0, -1.3, 1.3, -2.0, -0.6, 1.3]; const WY = (w) => -1.0 + 1.25 * (2 - TH[w]);
const WP = (w) => [WX[w] - 0.6, WY(w), 0];
const lit = (local, t0, w, on) => (on ? fadeIn(local, t0 + 1.2 * TH[w], t0 + 1.2 * TH[w] + 0.6) : 0);
const towerSet = {
  layout: (local) => {
    const gPhase = local >= 13.6; const t0 = gPhase ? 14.0 : 9.4;
    const truth = gPhase ? G_TRUE[0] : H_TRUE[0];
    const flick = 0.5 + 0.5 * Math.sin(local * 2.6);
    return [
      { id: 'hill', kind: 'slab', material: 'stone', channel: 1, pos: [-0.6, -1.75, -0.4], size: [5.6, 0.3, 2.0], g: 260, to: 2 },
      { id: 'sight', kind: 'tubes', material: 'thread', channel: 2, straight: true, g: 200, to: 2, thick: 0.02,
        paths: TOWER.flatMap((succ, w) => succ.filter((u) => TH[u] === TH[w] - 1).map((u) => [WP(w), WP(u)])) },
      { id: 'lamps', kind: 'spheres', material: 'glass', channel: 2, radius: 0.32, g: 300, to: 2, points: TOWER.map((_, w) => WP(w)) },
      ...TOWER.map((_, w) => ({ id: `fire${w}`, kind: 'spheres', material: 'gold', channel: 3, radius: 0.22, g: 40, to: 2, grains: false, points: [WP(w)], alpha: lit(local, t0, w, truth & (1 << w)) })),
      // the looped world: a lantern that sees itself
      { id: 'loopLamp', kind: 'spheres', material: 'glass', channel: 2, radius: 0.42, g: 200, from: 2, points: [[0, 1.0, 0]] },
      { id: 'loopFire', kind: 'spheres', material: 'gold', channel: 3, radius: 0.3, g: 40, from: 2, grains: false, points: [[0, 1.0, 0]], alpha: flick },
      { id: 'loop', kind: 'tubes', material: 'thread', channel: 2, from: 2, thick: 0.025, g: 160, paths: [Array.from({ length: 24 }, (_, j) => { const a = -Math.PI / 2 + (j / 23) * Math.PI * 1.7; return [0.75 * Math.cos(a), 1.75 + 0.75 * Math.sin(a), 0]; })] },
      ...plate('lob', 'if  provable(provable P → P)\nthen provable P', [0, -0.35, 0], { height: 0.24, pad: 0.16, from: 2 }),
    ];
  },
  labels: (local, end) => [
    { id: 'rule', text: 'a world sees the worlds above it · "provable X" = X in every world it sees', at: [0, 2.85, 0.3], tone: 'light', alpha: between(local, 8.6, 17.4) },
    { id: 'h1', text: 'H = "I am provable": a top world sees nothing, so H holds', at: [0, 2.3, 0.3], tone: 'gold', alpha: between(local, 9.4, 13.4) },
    { id: 'h2', text: 'a world whose whole view is lit lights too: H everywhere', at: [0, 1.9, 0.3], tone: 'gold', alpha: between(local, 11.4, 13.4) },
    { id: 'g1', text: 'G = "I am not provable": dark at the top, lit below', at: [0, 2.3, 0.3], tone: 'ember', alpha: between(local, 14.2, 19.6) },
    { id: 'g2', text: 'G holds where a world sees further: "I am consistent"', at: [0, 1.9, 0.3], tone: 'light', alpha: between(local, 16.2, 19.6) },
    { id: 'all', text: `all ${FRAMES.flat().length} frames of up to 4 worlds: one answer each, always`, at: [0, 2.85, 0.3], tone: 'gold', alpha: between(local, 17.4, 19.6) },
    { id: 'lp', text: `a world that sees itself: H has ${fixedPoints(LOOP, henkinStep(LOOP)).length} answers, G has ${fixedPoints(LOOP, godelStep(LOOP)).length}`, at: [0, 0.35, 0.3], tone: 'ember', alpha: end(21.0) },
    { id: 'lb', text: 'Löb (1955), outside the book', at: [0, -1.0, 0.3], tone: 'light', alpha: end(23.6) },
    { id: 'lc', text: `Löb holds in all ${FRAMES.flat().reduce((a, fr) => a + 2 ** fr.length, 0).toLocaleString('en-US')} valuations; fails at the looped world`, at: [0, 2.75, 0.3], tone: 'gold', alpha: end(24.6) },
    { id: 'hp', text: 'so "provable H → H" is provable: H is a theorem', at: [0, -1.4, 0.3], tone: 'gold', alpha: end(26.2) },
    { id: 'sv', text: 'the worlds are our picture; Solovay (1976) links them to PA', at: [0, -1.8, 0.3], tone: 'dim', alpha: end(28.8) },
  ],
};

const ROD_K = [[0, 0], [12.6, 12.4], [25, 17], [35, 22.4], [50, 28]];
const FLAT_K = [[0, 0], [15.4, 13.2], [28.4, 21], [42, 30]];
const rodExtra = (local) => [
  { id: 'map1', text: 'labels → methylation · style screening → restriction · self-assembly → this virus', at: [0, 2.6, 0.3], tone: 'light', alpha: between(local, 37.4, 50) },
  { id: 'map2', text: 'Henkin\'s theorem → the phage that succeeds · the recorder → translation', at: [0, 2.05, 0.3], tone: 'light', alpha: between(local, 39.6, 50) },
];
const SETS = { rod: retimed(rodSet, ROD_K, rodExtra), city: citySet, seal: sealSet, flatpack: retimed(flatSet, FLAT_K), tower: towerSet };
const VIEW = (t, pos, look, sp = 9.4) => ({ at: t, pos, look, span: sp });
const RAW = {
  id: 'ep14d9',
  title: 'Trojan horses and sentences that succeed',
  scenes: [
    {
      id: 'rod', dur: 50, title: 'A rod that builds itself',
      beats: spaced(0.4, 2.45, [
        'The tobacco mosaic virus: a rod like a tiny cigarette, a visual pun.',
        'Told of it, one jumps to plants that smoke and get cancer.',
        'No: the virus invades the plant\'s cells and mottles its leaves; no tumours.',
        'Chapter XVI makes it the type of a self-assembling virus.',
        'The hints come from a speaker who knows no biology: image before science.',
        'Its parts, separated, assemble again by themselves, slotting onto the thread.',
        'No unit directs them: shapes and charges fit, and the parts stick.',
        'Whatever order they arrive in, each finds its own place: the same rod.',
        'So the remark on spontaneous self-assembly was literal, not a joke.',
        'Would a self-assembling phonograph be indestructible? Its fit is still a fixed design.',
        'A ribosome turns a message written one way into one written another.',
        'Like a tiny tape recorder: messenger RNA the tape, the protein the music.',
        'Only a metaphor: the ribosome does not hold the code it uses.',
        'The dictionary lives in tRNAs and their loading enzymes, apart from the player.',
        'Fitting, in a tale of phonograph wars: viral DNA plays itself on the cell.',
        'The Dialogue maps the chapter ahead: labels are methylation, screening restriction.',
        'Self-assembly is this virus; Henkin\'s sentences are the phage that succeeds.',
        'In the molecular game the record-bringer plays the phage, the defender the cell.',
        'Some motifs, like the paintings, belong to the frame, not to this chapter.',
        'Image first, mechanism later: the book\'s method with its Dialogues.',
      ]),
      camera: [VIEW(0, [0.6, 1.2, 10.0], [0, 0.0, 0], 9.0), VIEW(36, [-0.6, 1.0, 9.6], [0, 0.2, 0], 9.0), VIEW(50, [0, 1.0, 10.4], [0, 0.4, 0], 9.6)],
      shots: retimeShots([{ at: 0.4, dur: 3.0, lift: 0.8, stagger: 0.5 }], ROD_K),
    },
    {
      id: 'city', dur: 30, title: 'A horse at the gate',
      beats: spaced(0.4, 2.8, [
        'T4: a head full of DNA, a neck, a sheathed tail, six fibre legs.',
        'Its fibres grip the wall, the sheath contracts, and the DNA goes in.',
        'Minute one: host DNA broken down; T4 proteins begin, copiers first.',
        'Copying proteins come first: without them, no DNA for the new bodies.',
        'Minute five, viral DNA copied; eight, coat parts; thirteen, a whole phage.',
        'At twenty-five minutes lysozyme breaks the wall: about two hundred copies.',
        'Three rounds of two hundred: eight million phages, ignoring losses.',
        'The cell reads the invader\'s DNA as its own: proteins smuggled in code.',
        'T wants the cell to make more T; C wants the invader destroyed.',
        'A Trojan horse, except the soldiers are built in the city\'s own workshops.',
      ]),
      camera: [VIEW(4, [0, 3.2, 9.4], [0, -0.4, 0], 8.6), VIEW(30, [1.0, 3.6, 9.8], [0, -0.4, 0], 9.6)],
      shots: [{ at: 0.4, dur: 2.6, lift: 0.8, stagger: 0.5 }],
    },
    {
      id: 'seal', dur: 28, title: 'Seals and counterfeits',
      beats: spaced(0.4, 2.7, [
        'The cell marks its own DNA with methyl groups, like a house seal.',
        'Marked DNA works as before: it is transcribed just as well.',
        'An enzyme seeks out unmarked sites and chops that DNA to pieces.',
        'Serifs on letters: the cell reads only its home typeface.',
        'Recognition is everywhere: enzyme and site, bacterium and DNA, cell and cell.',
        'Like deciding whether a string is a theorem: is there a decision procedure?',
        'Church\'s Theorem, in the next chapter, says TNT has none.',
        'A cell\'s test is fast chemistry and fallible: decoys and disguises fool it.',
        'Phages learn to mark themselves; cells change marks: escalation without end.',
        'A phage that gets in reads: I can be reproduced in cells like these.',
      ]),
      camera: [VIEW(4, [0, 0.6, 10.2], [0, 0.2, 0], 9.6), VIEW(28, [0.4, 0.6, 10.0], [0, 0.2, 0], 9.6)],
      shots: [{ at: 0.4, dur: 2.6, lift: 0.8, stagger: 0.5 }, { at: 15.8, dur: 2.0, lift: 0.5, stagger: 0.4 }],
    },
    {
      id: 'flatpack', dur: 42, title: 'Sentences that build themselves',
      beats: [
        ...spaced(0.4, 2.55, [
          'A self-assembling virus\'s genes code only for parts, no assembly enzymes.',
          'The parts link by chemical affinity in the cell\'s rich broth.',
          'T-even phages code for assembly enzymes too: their building needs machines.',
          'One tells the cell nothing about its construction; the other instructs it.',
          'Information spread among parts: the idea of self-assembling machines.',
          'Yet a boxed self-assembling phonograph is still well defined, and breakable.',
        ]),
        ...spaced(15.6, 2.6, [
          'In logic: Gödel\'s uncle denies a proof-pair for the arithmoquine.',
          'Drop its leading tilde: Henkin\'s uncle. Call its Gödel number h.',
          'Arithmoquine it with h\'s numeral: the sentence says, I am a theorem.',
          'Against not-G: no double tilde, and the numeral for h, not u.',
          'It asserts a derivation exists, but gives no recipe for one.',
        ]),
        ...spaced(28.6, 2.6, [
          'An explicit Henkin sentence names its own derivation inside itself.',
          'Claim a one-line derivation and it is false: one line derives only itself.',
          'Yet one can write an explicit sentence whose named derivation is real.',
          'Checking is mechanical: each line an axiom or a rule\'s result.',
          'A true explicit one is harder to build: it must contain its proof.',
        ]),
      ],
      camera: [VIEW(0, [0, 0.6, 10.2], [0, 0.3, 0], 9.6), VIEW(42, [0.4, 0.6, 10.4], [0, 0.3, 0], 9.8)],
      shots: retimeShots([{ at: 0.4, dur: 2.6, lift: 0.8, stagger: 0.5 }, { at: 13.2, dur: 2.2, lift: 0.5, stagger: 0.4 }], FLAT_K),
    },
    {
      id: 'tower', dur: 32, title: 'Beacons that light themselves',
      beats: spaced(0.4, 2.8, [
        'Does a sentence that claims it is provable really have a proof?',
        'A politician who calls himself honest may lie, in cast-iron sinks or not.',
        'The chapter says Henkin sentences are theorems, and leaves the proof out.',
        'Picture worlds: in each, provable means true in every world it sees.',
        'Top worlds see nothing, so H holds there; then each world below lights.',
        'G, by contrast, fails at the top and holds wherever a world sees further.',
        'So G is true and unprovable; H is true and provable: opposite directions.',
        'A world that sees itself breaks this: H gets two answers, G none.',
        'Löb\'s theorem, 1955: if "provable P implies P" is provable, so is P.',
        'H says it is provable, so "provable H implies H" holds: a theorem.',
        'The proof needs provability\'s formal rules; likely why the book skips it.',
      ]),
      camera: [VIEW(0, [0, 0.6, 10.2], [0, 0.2, 0], 9.6), VIEW(19, [0.4, 0.4, 9.8], [0.2, 0.2, 0], 9.4), VIEW(32, [0, 0.6, 10.2], [0.2, 0.2, 0], 9.6)],
      shots: [{ at: 0.4, dur: 2.6, lift: 0.8, stagger: 0.5 }, { at: 13.6, dur: 0.6, lift: 0.2, stagger: 0.2 }, { at: 19.8, dur: 2.2, lift: 0.5, stagger: 0.4 }],
    },
  ],
};
// what a phone shows at each caption: [arrives at, look, span] (js/core/cinema/phone.js; ep07-stand.js phonedPlay)
const PHONE = Object.freeze({
  rod: [[0, [0.15, 1.19, -0.16], 9.2], [3.65, [0.15, 0.09, -0.03], 9.2], [6.1, [0.15, -0.37, 0.02], 9.2], [11, [0.15, 0.02, -0.02], 9.2], [37.15, [0.4, 1.3, 0], 5.8], [47.75, [0.15, 0.02, 0], 9.59]],
  city: [[0, [-0.07, 1.07, -0.3], 9.02], [4, [-0.06, -0.72, 0.08], 8.6], [18, [0.07, -0.7, 0.07], 9.22]],
  seal: [[0, [-0.05, 1.19, -0.22], 9.6], [3.9, [1.42, -0.07, 0.04], 6.75], [6.6, [1.81, -0.08, 0.04], 7.5], [9.3, [1.5, -0.08, 0.01], 7.9], [12, [-1.4, -0.08, -0.01], 8.0], [14.7, [0.47, 1.47, -0.01], 8.75], [17.4, [0.05, 1.45, -0.03], 9.6], [20.1, [0.03, -0.74, -0.01], 9.01]],
  flatpack: [[0, [-0.06, 1.57, -0.06], 9.6], [3.75, [-0.15, 0.3, -0.01], 7.6], [16.4, [0.03, 1.58, -0.01], 9.67], [21.6, [0.01, -0.16, 0.04], 7.58]],
  tower: [[0, [0.07, 1.47, -0.08], 9.59], [4, [-0.6, 0.4, -0.02], 6.5], [20.8, [0.14, 1.39, 0], 9.42], [24.2, [0, 0.23, 0.02], 7.8]],
});
export const PLAY = Object.freeze(phonedPlay(RAW, PHONE));

export const CAST = Object.freeze([
  part('self-assembly', 'coil', 'brass', 'rod', 'coat proteins take places fixed by the thread, whatever order they arrive in', 'washers slotting onto a thread into a ribbed rod', 'replication.rod',
    'molecules fit by shape and charge, not holes; self-assembly still has a definite target'),
  part('the Trojan horse', 'wall', 'stone', 'city', 'the cell reads the phage\'s DNA as its own and builds the invaders', 'a walled city that admits a scroll and is split from inside', 'replication.t4',
    'the horse carries only the plan: the city\'s own workshops build the soldiers'),
  part('restriction and methylation', 'wax seal', 'wax', 'seal', 'unmarked foreign DNA is cut; marked DNA passes', 'a gate that burns letters without the house seal', 'replication.restriction',
    'the gatekeeper has no mind: recognition is a molecular fit and can be fooled'),
  part('Henkin sentences', 'magnet', 'iron', 'flatpack', 'a sentence asserting its own provability, or naming its own derivation', 'tiles that gather into a shell, and a flat-pack built from a sheet', 'replication.henkin',
    'the uncles are shown in our code, and the explicit check runs in MIU, not in TNT'),
  part('Löb\'s theorem', 'beacon', 'gold', 'tower', 'a sentence that says "I am provable" holds in every world, settled from the top down', 'beacons on a hill, each lit once every beacon it can see is burning', 'replication.lob',
    'the worlds are a picture of provability logic; that they match what PA proves is Solovay\'s theorem, outside the book'),
]);

export const PROOFS = Object.freeze({
  'replication.rod': P('twenty random orders of arrival put the forty coat proteins in the same helical places, so the rod is the same each time', () => {
    let cases = 0; const want = rodOf([...Array(WASHERS).keys()]);
    for (const o of orders) { cases += 1; if (rodOf(o) !== want) return fail(cases, 'a different rod'); }
    return { ok: true, cases };
  }),
  'replication.t4': P('the six moments of the T4 timeline run in order from injection to burst, and three rounds of 200 copies give 200 × 200 × 200 = 8,000,000; checked for rounds 1 to 20 that n rounds give 200^n', () => {
    let cases = 0;
    for (let k = 1; k < T4.length; k += 1) { cases += 1; if (!(T4[k][0] > T4[k - 1][0])) return fail(cases, 'order'); }
    for (let n = 1; n <= 20; n += 1) { cases += 1; let c = 1n; for (let r = 0; r < n; r += 1) c *= BigInt(BURST); if (c !== BigInt(BURST) ** BigInt(n)) return fail(cases, `round ${n}`); }
    return BURST ** ROUNDS === 8000000 ? { ok: true, cases } : fail(cases, '8,000,000');
  }),
  'replication.restriction': P('of 16 strands, sealed or not (32 cases), exactly the unsealed ones holding the site are cut; and over 20 rounds of escalation the winner keeps changing', () => {
    let cases = 0;
    for (const s of STRANDS) for (const m of [true, false]) { cases += 1; if (restricted(s, m) !== (s.includes(SITE) && !m)) return fail(cases, s); }
    const e = escalation(20); cases += 1;
    for (let k = 1; k < e.length; k += 1) if (e[k] === e[k - 1]) return fail(cases, `round ${k + 1}`);
    return { ok: true, cases };
  }),
  'replication.lob': P('on every frame of one to four worlds (1, 3, 19 and 219 frames) the sentence "I am provable" has exactly one truth set, every world, and "I am not provable" exactly one, the worlds that see another; Löb\'s principle holds at every world for every truth set of p (3,670 valuations); and on a world that sees itself H has two truth sets, G none, and Löb fails', () => {
    let cases = 0;
    for (const fs of FRAMES) for (const fr of fs) {
      const all = 2 ** fr.length - 1; const seers = fr.reduce((m, succ, w) => (succ.length ? m | (1 << w) : m), 0);
      cases += 1; const h = fixedPoints(fr, henkinStep(fr)); const g = fixedPoints(fr, godelStep(fr));
      if (h.length !== 1 || h[0] !== all || g.length !== 1 || g[0] !== seers) return fail(cases, JSON.stringify(fr));
      for (let p = 0; p <= all; p += 1) { cases += 1; if (!lobAt(fr, p)) return fail(cases, `Löb on ${JSON.stringify(fr)}`); }
    }
    cases += 1; if (fixedPoints(LOOP, henkinStep(LOOP)).length !== 2 || fixedPoints(LOOP, godelStep(LOOP)).length !== 0 || lobAt(LOOP, 0)) return fail(cases, 'the looped world');
    return { ok: true, cases };
  }, { cases: LOB_CASES, domain: 'every strict partial order on one to four worlds with every truth set of p, and the looped world' }),
  'replication.henkin': P('Henkin\'s uncle is Gödel\'s uncle without its first symbol, the tilde; ten derivations from MI check line by line and ten forged ones (last line changed) fail, as does a one-line claim', () => {
    let cases = 0;
    cases += 1; if (UNCLE_G !== `~${UNCLE_H}` || !CODE_G.endsWith(CODE_H)) return fail(cases, 'uncles');
    for (const c of GOOD) { cases += 1; if (!explicitHolds(c, target(c))) return fail(cases, target(c)); }
    for (const c of BAD) { cases += 1; if (explicitHolds(c, target(c))) return fail(cases, target(c)); }
    cases += 1; if (explicitHolds(['MI'], 'MUI')) return fail(cases, 'the one-line claim');
    return GOOD.length === 10 ? { ok: true, cases } : fail(cases, `${GOOD.length} derivations found`);
  }),
});

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'Tobacco mosaic virus, Escherichia virus T4, Restriction modification system and Löb\'s theorem, Wikipedia, CC BY-SA 4.0',
  href: 'https://en.wikipedia.org/wiki/Restriction_modification_system',
  note: 'A deep dive of episode 14. Captions are original; the rod, the timeline, the restriction rule (ours), the escalation and the uncles are computed; explicit claims are checked in the MIU system.',
});

// What holds it all up (ep14-stand-f.js): thin iron rods under the rod of washers, the dish, the pipe and the tape (a post
// behind with a cross-arm, clear of the rod), two legs under each slab of the city wall and each workshop, a pin under the
// landed scroll, feet under the gate posts and the flat-pack's posts, posts at the ends of the row of rounds, rods between
// the stacked plates, a post under the lowest lantern, a wick under each fire and a post behind the looped lantern; on the
// channel and timing of what they hold. Pieces in flight (washers, tiles, strands, the scroll, the bursting phages) say why.
const helix = (i) => { const [x, , , a] = washerAt(i); return [x, 0.4 + 0.47 * Math.cos(a), 0.47 * Math.sin(a)]; };
const DRIFT = 'coat proteins drifting in the cell\'s broth before they slot onto the thread';
const TILE_FLY = 'iron tiles pulling themselves together: no hand places them';
const wick = (id, c, p, r = 0.22, glass = 0.32) => rod(id, [c[0], c[1] - r, c[2]], p, { floorY: c[1] - glass });
const STACK_X = [-0.95, 0.95];
function standFlat(ps) {
  const by = new Map(ps.map((q) => [q.id, q])); const extra = [];
  const out = ps.map((q) => {
    const m = /^tile(\d)$/.exec(q.id ?? ''); if (!m) return q;
    const k = +m[1]; const [x, y, , a] = HEX[k]; const d = Math.hypot(q.pos[0] - x, q.pos[1] - y, q.pos[2]);
    if (k === 4 || k === 5) extra.push(rod(`flat-tile${k}-post`, [x + 0.09 * Math.cos(a), y + 0.09 * Math.sin(a), 0], q, { alpha: Math.max(0, 1 - d / 0.4) }));
    return d > 1e-4 ? { ...q, float: TILE_FLY } : q;
  });
  for (const k of [0, 1]) extra.push(rod(`flat-board${k}-foot`, by.get(`board${k}`).a, by.get(`board${k}`)));
  const stack = ['ug', 'uh', 'ok', 'no'].map((n) => by.get(`${n}-plate`));
  stack.slice(0, 3).forEach((q, j) => STACK_X.forEach((x, k) => extra.push(span(`flat-${['ug', 'uh', 'ok'][j]}-rod${k}`, x, 0, bounds(q).lo[1], bounds(stack[j + 1]).hi[1], q))));
  extra.push(...under('flat-no', stack[3]));
  return [...out, ...extra];
}
const STOOD = {
  rod: stood(SETS.rod, (ps) => holdUp(ps, {
    rna: (p) => { const b = helix(0.75 * PER_TURN); return [rod('rod-rna-postR', helix(119 / 3), p), rod('rod-rna-postB', [b[0], 0.4, -0.52], p, { floorY: -1.47 })]; },
    ...Object.fromEntries(Array.from({ length: WASHERS }, (_, i) => [`w${i}`, (p) => (Math.abs(p.pos[0] - washerAt(i)[0]) < 1e-6 && Math.abs(p.pos[1] - 0.4) < 1e-6 ? [] : DRIFT)])),
    dish: (p) => under('rod-dish', p),
    pipe: (p) => under('rod-pipe', p),
    tape: (p) => [rod('rod-tape-postR', [4.65, 1.9, 0], p), rod('rod-tape-postL', [1.8, 1.9, -0.6], p), strut('rod-tape-arm', [1.8, 1.9, -0.6], [1.8, 1.9, 0], p)],
  })),
  city: stood(SETS.city, (ps, l) => holdUp(ps, {
    ...Object.fromEntries(Array.from({ length: WALL }, (_, k) => [`wall${k}`, (p) => wallLegs(`city-wall${k}`, p, (k / WALL) * Math.PI * 2)])),
    ...Object.fromEntries(T4.map((_, k) => [`shop${k}`, (p) => under(`city-shop${k}`, p)])),
    scroll: (p) => (l < 3.5 ? 'the sealed scroll carried in through the gate' : [rod('city-scroll-pin', [0.5, -0.52, -0.025], p, { alpha: fadeIn(l, 3.5, 3.8) })]),
    mules: () => 'new phages bursting out of the split city',
  })),
  seal: stood(SETS.seal, (ps) => holdUp(ps, {
    gateL: (p) => [rod('seal-gateL-foot', [p.a[0], -1.45, -0.21], p)],
    gateR: (p) => [rod('seal-gateR-foot', [p.a[0], -1.45, -0.21], p)],
    ...Object.fromEntries(SCROLLS.flatMap((_, k) => [[`sc${k}-plate`, () => 'a strand drifting through the cell past the gate'], [`seal${k}`, () => 'the home seal riding on its strand']])),
    'r0-plate': (p) => [rod('seal-r0-post', [p.pos[0], bounds(p).lo[1], 0], p)],
    'r7-plate': (p) => [rod('seal-r7-post', [p.pos[0], bounds(p).lo[1], 0], p)],
  })),
  flatpack: stood(SETS.flatpack, standFlat),
  tower: stood(SETS.tower, (ps) => holdUp(ps, {
    lamps: (p) => [rod('tower-lamps-post', [WP(0)[0], WP(0)[1] - 0.32, 0], p, { floorY: -1.6 })],
    ...Object.fromEntries(TOWER.map((_, w) => [`fire${w}`, (p) => [wick(`tower-fire${w}-wick`, WP(w), p)]])),
    loopLamp: (p) => [rod('tower-loopLamp-post', [0, 1.0 - Math.sqrt(0.42 ** 2 - 0.2 ** 2), -0.2], p)],
    loopFire: (p) => [wick('tower-loopFire-wick', [0, 1.0, 0], p, 0.3, 0.42)],
    'lob-plate': (p) => under('tower-lob', p),
  })),
};

const filmOf = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: STOOD, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });

// Our own models, said in the frame by the kit's model badge (docs/rebuild/geb-study/phase4/audit.md, section 7).
export const MODELS = Object.freeze({
  seal: "our toy restriction rule",
});
export const makeEpisode = (o) => withModels(filmOf(o), MODELS);

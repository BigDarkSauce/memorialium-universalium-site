/**
 * Deep dive rf09d1 of the CMRB foundations (book cmrbf), "Memories as hollows" (plan section 4, rf09 dive 1; coverage/s2.json
 * ch09.C.1 to C.3), branching from rf09's scene `rings`. A content-addressable memory of six ±1 units: two seals pressed into a
 * wax tray (the outer-product weights), the energy of each pattern, a smudged cue rolling into p₁ (seals); the proof that a flip
 * never raises the energy when W is symmetric with a zero diagonal, and all 64 starts checked (descent); and a tray pressed too
 * often (capacity). Every value is computed by lyapunov.js hopfield; the narration is ours, from phase3/ch09.md.
 */
import { makeDive, indexOf, part } from '../../../dive-kit.js';
import { G, A } from '../palettes/kit.js';
import { set, lab, win, floor, txt, TOP, board, BZ, waxTray, seal, TRAYW, gauge } from './rf09-kit.js';
import { slate, T4, T5 } from './rf07-sets.js';
import { keyed as kd, gateLabels as gl } from './rf06-play.js';
import { fr } from './rf01-play.js';
import { hopfield } from '../../../../core/cmrbf/lyapunov.js';
import { fmt as F } from './rf07-values.js';

export { PROOFS } from './rf09-rigor.js';

// ---- the memory, computed ---------------------------------------------------------------------------------------------------
const P1 = [1, 1, 1, -1, -1, -1]; const P2 = [1, -1, 1, -1, 1, -1]; const P3 = [1, 1, -1, 1, -1, 1]; const CUE = [-1, 1, 1, -1, -1, -1];
const NET = hopfield([P1, P2]); const EX = NET.exhaustive; const REC = NET.recall(CUE);
const NET3 = hopfield([P1, P2, P3]); const REC3 = NET3.recall(P3);
const pat = (p) => `(${p.map((v) => F(v, 0)).join(', ')})`;
export const MEM = {
  e1: F(NET.energy(P1), 0), e2: F(NET.energy(P2), 0), cue: F(NET.energy(CUE), 0), after: F(REC.trace.at(-1), 0), flips: String(EX.flips), rises: String(EX.rises),
  starts: String(EX.starts), fixed: String(NET.fixedPoints.length), basin: String([...EX.basins.values()][0]), h1: F(NET.field(CUE, 0), 0),
  p3stable: [P1, P2].every((p) => p.every((s, i) => NET3.field(p, i) * s > 0)), p3fixed: P3.every((s, i) => NET3.field(P3, i) * s > 0), p3to: pat(REC3.state), p3mirror: REC3.state.every((v, i) => v === -P2[i]),
}; // −14 −14 −2 −14 112 0 64 4 16 6; p3 → (−1, 1, −1, 1, −1, 1)
/** E on the gauge: −16 at the floor to 0 at the top. */
const eFrac = (e) => (e + 16) / 16;
const eG = (id, e) => gauge(id, -5.0, 0.45, eFrac(e), [{ v: eFrac(-2), say: '−2' }, { v: eFrac(-14), say: '−14' }], { H: 1.5, side: 'right' });

// ---- the screenplay ---------------------------------------------------------------------------------------------------------
const at3 = (t, pos, look, span = 11.5) => ({ at: t, pos, look, span });
const TF = fr([-2.3, -0.9, 0.35], 6.0); const WF = fr([-0.5, -0.55, 0], 2.6);
export const OBJ = Object.freeze({ seals: { o: TF, p: WF }, descent: { o: TF, p: WF }, capacity: { o: TF, p: WF } });
export const PAT = Object.freeze({ seals: 'oopoo', descent: 'ssoos', capacity: 'oooo' });
const keyed = (play) => kd(play, OBJ, PAT);
const first = { dur: 3.0, stagger: 0.6, lift: 0.8 };
const step = (t) => ({ at: t, dur: 1.0, stagger: 0.2 });
const shotsOf = (beats) => beats.map((b, i) => (i ? step(b.at) : { at: b.at, ...first }));
const level = (dur) => [at3(0, [0.0, 1.0, 10.2], [0.1, -0.4, 0]), at3(dur, [0.3, 1.1, 9.9], [0.2, -0.4, 0])];
const sc = (o) => ({ ...o, shots: shotsOf(o.beats), camera: o.camera ?? level(o.dur) });
const B = (t, say, concept) => (concept ? { at: t, say, concept } : { at: t, say });

export const PLAY = Object.freeze(keyed({
  id: 'rf09d1',
  title: 'Memories as hollows',
  scenes: [
    sc({ id: 'seals', dur: 21, title: 'Seals pressed into wax', model: 'our example: six units, two patterns', beats: [
      B(0.4, 'An address finds a place; content finds a memory from a piece of it.', 'content-addressable memory'),
      B(4.4, 'Six pins, each +1 or −1. Two seals press p₁ and p₂.'),
      B(8.4, 'Pressing adds pᵢpⱼ to each weight Wᵢⱼ, with Wᵢᵢ = 0: the table.', 'outer-product storage'),
      B(12.6, `E = −½ Σ Wᵢⱼ sᵢ sⱼ: both seals sit at E = ${MEM.e1}.`),
      B(16.8, `Cue with pin 1 wrong, E = ${MEM.cue}: it flips, and E = ${MEM.after}.`),
    ] }),
    sc({ id: 'descent', dur: 21, title: 'Every flip goes downhill', beats: [
      B(0.4, 'Flip unit i by Δsᵢ: only the terms with sᵢ change.'),
      B(4.4, 'With Wᵢⱼ = Wⱼᵢ and Wᵢᵢ = 0 they merge: ΔE = −Δsᵢ hᵢ.'),
      B(8.4, 'A unit flips only toward the sign of hᵢ, so ΔE ≤ 0.'),
      B(12.6, `All ${MEM.starts} starts: ${MEM.flips} flips, ${MEM.rises} rises. Every start comes to rest.`),
      B(16.8, `${MEM.fixed} rest states: p₁, p₂ and their mirror images, ${MEM.basin} starts each.`, 'spurious memory'),
    ] }),
    sc({ id: 'capacity', dur: 17, title: 'A tray pressed too often', beats: [
      B(0.4, 'Each new seal adds a term to every weight: old hollows shift.'),
      B(4.4, `A third seal: p₁, p₂ still hold; the third rolls into ${MEM.p3mirror ? "p₂'s mirror" : MEM.p3to}.`, 'capacity'),
      B(8.4, 'Learning by adding loses old memories: the stability-plasticity dilemma, c01.'),
      B(12.6, 'ART learns only on resonance, c09; and real synapses are rarely symmetric.'),
    ] }),
  ],
}));

// ---- the sets ---------------------------------------------------------------------------------------------------------------
const W0 = -1.42; const WY = TOP + 1.85; // the table's top-left cell
const table = (id, W, lit = -1) => [
  ...board(`${id}-bd`, -0.5, 2.15, 2.25),
  ...W.map((r, i) => txt(`${id}-r${i}`, r.map((v) => (v < 0 ? '−' : v > 0 ? '+' : ' ') + Math.abs(v)).join(' '), [W0, WY - 0.28 * i, BZ + 0.15], { h: 0.17, ink: i === lit ? 'gold' : 'chalk', align: 'left' })),
  txt(`${id}-t`, 'W, row i, column j', [W0, WY + 0.32, BZ + 0.15], { h: 0.15, ink: 'chalk', align: 'left' }),
];
const above = (id, s, k = 0) => txt(id, s, [-4.6, TOP + 2.75 - 0.26 * k, 0.45], { h: 0.17, ink: k ? 'chalk' : 'gold', align: 'left' });
const sealsAt = (id, down, xs = [-0.7, 0.7]) => xs.flatMap((dx, k) => [...seal(`${id}${k}`, TRAYW.cx + dx, TOP + (down ? 0.15 : 0.65), TRAYW.cz - 0.15), ...(down ? [] : [{ id: `${id}${k}-stand`, kind: 'bar', material: 'wood', channel: 1, a: [TRAYW.cx + dx + 0.42, TOP + 0.14, TRAYW.cz - 0.15], b: [TRAYW.cx + dx + 0.42, TOP + 1.15, TRAYW.cz - 0.15], thick: 0.05, g: 10 }, { id: `${id}${k}-arm`, kind: 'bar', material: 'wood', channel: 1, a: [TRAYW.cx + dx + 0.42, TOP + 1.15, TRAYW.cz - 0.15], b: [TRAYW.cx + dx, TOP + 1.15, TRAYW.cz - 0.15], thick: 0.04, g: 8 }])]);
const sealsSet = set('se', (l) => {
  const pressed = l >= 6.4; const recalled = l >= 18.6;
  const s = l < 4.4 ? CUE : l < 16.8 ? (l < 10.6 ? P1 : P2) : recalled ? P1 : CUE;
  const e = NET.energy(s);
  return [
    floor('se-floor'), ...waxTray('se-tray', s, { hollows: pressed ? [-0.7, 0.7] : [] }), ...sealsAt('se-seal', l >= 4.4 && l < 6.4),
    ...(l >= 8.4 ? table('se-w', NET.W, l >= 16.8 ? 0 : -1) : []),
    ...(l >= 12.6 ? eG('se-e', e) : []),
    above('se-r0', l < 4.4 ? 'a smudged print' : l < 16.8 ? `pins: ${l < 10.6 ? 'p₁' : 'p₂'} = ${pat(s)}` : recalled ? 'recalled: p₁' : `cue, h₁ = ${MEM.h1} > 0`),
    above('se-r1', `E = ${F(e, 0)}`, 1),
    ...slate('se-pf', l, T5, [[0, 'address → place; cue → content'], [1, `p₁ = ${pat(P1)}`], [1, `p₂ = ${pat(P2)}`], [2, 'Wᵢⱼ = Σ pᵢpⱼ,  Wᵢᵢ = 0'], [3, 'sᵀWs = Σ [(p·s)² − 6]'], [3, `p₁: (36 − 6) + (4 − 6) = 28, E = ${MEM.e1}`], [4, `cue: h₁ = Σ W₁ⱼ sⱼ = ${MEM.h1} > 0`], [4, `E: ${MEM.cue} → ${MEM.after}`]], { h: 0.15 }),
  ];
}, (l) => [
  lab('mirror', 'the mirror hollows come with them, unasked', [TRAYW.cx, TOP + 0.75, TRAYW.cz + 0.9], { tone: 'gold', size: 'xs', alpha: win(l, 6.8, 7.4, 8.0, 8.4) }),
]);
const STARTS = Array.from({ length: 64 }, (_, m) => Array.from({ length: 6 }, (_, i) => ((m >> i) & 1 ? 1 : -1)));
const descentSet = set('de', (l) => {
  const m = l < 12.6 ? 37 : Math.min(63, Math.floor((l - 12.6) * 15)); const s0 = STARTS[m]; const r = NET.recall(s0);
  const s = l < 12.6 ? (l < 8.4 ? s0 : r.state) : (l - 12.6) * 15 - m > 0.5 ? r.state : s0;
  return [
    floor('de-floor'), ...waxTray('de-tray', s, { hollows: [-0.7, 0.7] }), ...table('de-w', NET.W, l < 8.4 ? 0 : -1), ...eG('de-e', NET.energy(s)),
    above('de-r0', l < 12.6 ? `start ${pat(s0)}` : `start ${m + 1} of ${MEM.starts}`),
    above('de-r1', `E = ${F(NET.energy(s), 0)}`, 1),
    ...slate('de-pf', l, T5, [[0, 'E = −½ Σᵢⱼ Wᵢⱼ sᵢ sⱼ'], [0, 'with sᵢ: −½(ΣⱼWᵢⱼsᵢsⱼ + ΣⱼWⱼᵢsⱼsᵢ)'], [1, 'Wⱼᵢ = Wᵢⱼ, Wᵢᵢ = 0:  −sᵢ hᵢ'], [1, 'ΔE = −Δsᵢ hᵢ'], [2, 'Δsᵢ has the sign of hᵢ ⇒ ΔE ≤ 0'], [3, `64 starts: ${MEM.flips} flips, ${MEM.rises} rises`], [4, `E(−s) = E(s): mirrors stored too`]], { h: 0.15 }),
  ];
});
const capacitySet = set('ca', (l) => {
  const third = l >= 4.4; const s = l < 4.4 ? P1 : l < 6.6 ? P3 : REC3.state;
  return [
    floor('ca-floor'), ...waxTray('ca-tray', s, { hollows: third ? [-1.0, 0, 1.0] : [-0.7, 0.7] }), ...table('ca-w', third ? NET3.W : NET.W),
    above('ca-r0', l < 4.4 ? 'two seals: p₁ and p₂ hold' : l < 6.6 ? `third seal ${pat(P3)}` : `it rolls to ${MEM.p3to}`),
    above('ca-r1', l < 8.4 ? 'each press changes every weight' : 'add, and old valleys move', 1),
    ...slate('ca-pf', l, T4, [[0, 'new p adds (p·q) p to q\'s field'], [1, `p₁, p₂ still rest states: ${MEM.p3stable ? 'yes' : 'no'}`], [1, `p₃ a rest state: ${MEM.p3fixed ? 'yes' : 'no'}`], [2, 'learning by adding forgets'], [3, 'ART: learn only on resonance'], [3, 'about 0.14 n patterns (published)']], { h: 0.15 }),
  ];
}, (l) => [
  lab('muddle', 'press many more and the hollows merge into a muddle', [TRAYW.cx - 0.4, TOP + 0.35, TRAYW.cz + 0.9], { tone: 'gold', size: 'xs', alpha: win(l, 9.0, 9.6, 12.2, 12.6) }),
]);

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'Standard mathematics in our own words: content-addressable memory, outer-product storage, the energy of a binary network with symmetric weights and its descent under one-at-a-time updates, spurious and mirrored states, and the limits of storage, worked from our own synthesis; on Wikipedia (CC BY-SA 4.0), Hopfield network; R. Vilela Mendes, Tools for network dynamics (arXiv cond-mat/0304640, open), section 2.1.1, which notes that Hopfield\'s energy is a case of the Cohen-Grossberg function',
  href: 'https://en.wikipedia.org/wiki/Hopfield_network',
  note: 'No text or figure of Conscious Mind, Resonant Brain is reproduced. Every energy, flip and rest state is computed by the foundations core lyapunov.js (hopfield, exhaustively over all 64 starts); the six units and the three patterns are our examples, labelled on screen. The 0.14 n capacity is a published estimate (Amit, Gutfreund and Sompolinsky; Wikipedia quotes 0.138 n), not computed here.',
});
export const ANCHORS = G('Wax tray', A('pin', 'a brass pin standing up or pushed down, as a unit is +1 or −1'), A('tray', 'a wooden tray of wax that keeps the hollows pressed into it'));
export const CAST = Object.freeze([
  part('content-addressable memory', 'wax seal', 'gold', 'seals',
    'two gold seals press p₁ and p₂ into the wax; the six pins along the tray are the units; a cue with pin 1 wrong (E = −2) flips that pin and rests in p₁ (E = −14), as hopfield computes', 'a wooden tray of wax, six brass pins, two gold seals on wooden stands, the weight table on a board',
    'rf09d1.seals', 'Many more seals are pressed and hollows merge into a shallow muddle where the marble stops between memories: capacity is exceeded.'),
  part('the flip rule', 'pin', 'brass', 'descent',
    'a pin moves only toward the sign of its field hᵢ, so each move lowers E by Δsᵢhᵢ; all 64 starts run to one of four rest states, 16 each', 'six brass pins over the wax, the energy gauge',
    'rf09d1.seals', 'Pins jump between up and down, while a marble would roll through every height between: the network moves in jumps.'),
  part('interference', 'tray', 'wax', 'capacity',
    'a third seal changes every weight; p₁ and p₂ stay rest states, while the third pattern itself rolls into p₂\'s mirror', 'the wax tray pressed three times',
    'rf09d1.seals', 'Wax keeps each print in one place, while the weights spread every memory over all the connections.'),
  part('the energy that only falls', 'gauge', 'mercury', 'descent',
    'a mercury gauge beside the tray reads the computed energy E = −½ Σ Wᵢⱼ sᵢ sⱼ of the pins: −2 for the cue, −14 at each stored pattern; it steps down at every flip and never up', 'a glass gauge tube of mercury with ticks at −2 and −14',
    'rf09d1.seals', 'A gauge moves smoothly while E jumps by whole steps; and no physical head is being measured, only the network\'s own bookkeeping.'),
]);

export const SETS = Object.freeze(gl({ seals: sealsSet, descent: descentSet, capacity: capacitySet }, PLAY, OBJ, PAT));
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });

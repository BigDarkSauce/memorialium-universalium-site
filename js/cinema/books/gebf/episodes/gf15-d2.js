/**
 * Deep dive gf15d2 of the GEB foundations (book gebf), "The busy beaver" (plan section 4, gf15 dive 2; coverage/s4.json scene
 * `beavers`): Radó's Σ(n) and S(n); the champions of one to four states run on a tape, a stake on the bank under every 1
 * (turing.CHAMPIONS, run); the three-state champions for ones and for steps differ; the searches of every two-state table and of
 * the three-state tables in tree normal form (turing.BB_SEARCH, tested against live searches); why no machine computes S (two
 * proofs, stated step by step); what is published beyond: S(5), BB(6), independence. Values beyond n = 4 are external, said so.
 */
import { makeDive, indexOf, part } from '../../../dive-kit.js';
import { G as Grp, A } from '../palettes/kit.js';
import { set, lab, win, floor, proof, inksFor, txt, GROUND, SLATE, kerb, range, tape, head, gearTurn, RIG, cellX, bank, stake, beaver, boardFrame, board, BANK } from './gf15-kit.js';
import { phoned, cuts, fr, keyed, shots, W as WIDE } from './gf15-play.js';
import * as T from '../../../../core/gebf/turing.js';
import * as G from '../../../../core/gebf/gf15-cinema.js';

export { PROOFS } from './gf15-rigor.js';

const tt = [0.4, 4.4, 8.4, 12.4, 16.4];
const W = (d) => WIDE(d);
const shotAt = (l, times) => Math.max(0, times.filter((t) => l >= t).length - 1);
const PH = Object.freeze({ slate: fr([2.95, -0.3, 0], 4.6), rig: fr([-2.35, -0.2, 0], 5.6), dams: fr([-2.6, -0.8, 0], 5.0), ledger: fr([-2.35, -0.1, 0], 4.8), fog: fr([-1.6, -0.2, 0], 6.4) });
const comma = (n) => n.toLocaleString('en-US');

export const ANCHORS = Grp('River and record', A('ledger', 'writes down every table searched and what it did'), A('fog', 'hides the values nobody has computed'));

// ---- values -------------------------------------------------------------------------------------------------------------
const C = T.CHAMPIONS;
export const RUN1 = T.run(C.bb1.table, { trace: true });
export const RUN2 = T.run(C.bb2.table, { trace: true });
export const RUN_S3 = T.run(C.sigma3.table); export const RUN_T3 = T.run(C.steps3.table);
export const RUN4 = T.run(C.bb4.table, { trace: true });
export const S2 = T.BB_SEARCH[2]; export const S3 = T.BB_SEARCH[3];
/** Published values beyond our searches (external: bbchallenge 2024; Aaronson, "The Busy Beaver Frontier"; Yedidia and Aaronson 2016). */
export const EXT = Object.freeze({ s5: 47176870, sigma5: 4098, year5: 2024, zfc: 7910 });
const ONES_AT = (c) => c.cells.filter((x) => x === 1).length;
export const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
/** Blanks between the four-state champion's ones on its final tape (computed from the run). */
export const GAPS4 = [...T.tapeString(RUN4)].filter((c) => c === '0').length;

export const BEAVER_SHOTS = Object.freeze([0.4, 3.0, 6.4, ...range(RUN2.steps).map((k) => Math.round((7.8 + 1.4 * k) * 100) / 100)]);
/** The run and step shown at time l: the one-state machine first, then the two-state champion. */
export const beaverAt = (l) => { const k = shotAt(l, BEAVER_SHOTS); return k < 2 ? { run: RUN1, step: k, n: 1 } : { run: RUN2, step: k - 2, n: 2 }; };
export const FOUR_SHOTS = Object.freeze([0.4, 4.4, 8.4, 12.4]);
const B = (ts, lines) => lines.map((s, i) => ({ at: ts[i], say: s }));

export const PLAY = Object.freeze(keyed({
  id: 'gf15d2',
  title: 'The busy beaver',
  scenes: [
    {
      id: 'beavers', dur: 20, title: 'The longest dam from a blank tape',
      beats: B(tt, [
        'n states, symbols 0 and 1, started on a blank tape; it must halt.',
        'Σ(n): the most ones left. S(n): the most steps taken.',
        `One state: ${RUN1.ones} one in ${RUN1.steps} step; a stake for every 1.`,
        'Two states: the champion runs left and right over its own ones.',
        `It halts after ${RUN2.steps} steps with ${RUN2.ones} ones: Σ(2) = ${RUN2.ones}, S(2) = ${RUN2.steps}.`,
      ]),
      camera: phoned(W(20), cuts([[0, PH.rig], [5.1, PH.slate], [9.1, PH.rig]])),
      shots: [{ at: BEAVER_SHOTS[0], dur: 3.0, stagger: 0.6, lift: 0.8 }, ...BEAVER_SHOTS.slice(1).map((t) => ({ at: t, dur: 0.6, stagger: 0.1 }))],
    },
    {
      id: 'three', dur: 18, title: 'Most ones or most steps',
      beats: B(tt.slice(0, 4), [
        `Three states: one champion leaves ${RUN_S3.ones} ones in ${RUN_S3.steps} steps.`,
        `Another runs ${RUN_T3.steps} steps but leaves only ${RUN_T3.ones} ones.`,
        `So Σ(3) = ${RUN_S3.ones} and S(3) = ${RUN_T3.steps}: two goals, two machines.`,
        'Beavers choose; machines only follow tables.',
      ]),
      camera: phoned(W(18), cuts([[0, PH.dams], [9.1, PH.slate]])),
      shots: shots(tt.slice(0, 4)),
    },
    {
      id: 'search', dur: 20, title: 'Every table, run',
      beats: B(tt, [
        `Two states give ${comma(S2.tables)} tables; we ran all of them, ${S2.limit} steps each.`,
        `${comma(S2.halting)} halt; none halting runs over ${S2.maxSteps} steps or leaves over ${S2.maxOnes} ones.`,
        `Three states: ${comma(S3.examined)} partial tables in tree normal form, cut at ${S3.limit}.`,
        `${comma(S3.overLimit)} still run at ${S3.limit}: that they never halt is Lin and Rado's proof.`,
        'A cut-off is safe only once the long runners are proved endless.',
      ]),
      camera: phoned(W(20), cuts([[0, PH.ledger], [17.1, PH.slate]])),
      shots: shots([...tt]),
    },
    {
      id: 'four', dur: 18, title: 'Four states, and the fog beyond',
      beats: B(FOUR_SHOTS, [
        `Four states: ${RUN4.ones} ones in ${RUN4.steps} steps, with ${plural(GAPS4, 'blank')} among them.`,
        'That nothing beats it was proved by Brady in 1983: published.',
        `S(5) = ${comma(EXT.s5)}, settled in ${EXT.year5} with a checked proof: published, not rerun.`,
        'Six states: open; one machine halts only if a Collatz-like question resolves.',
      ]),
      camera: phoned(W(18), cuts([[0, PH.rig], [9.1, PH.fog], [13.1, PH.slate]])),
      shots: shots([...FOUR_SHOTS]),
    },
    {
      id: 'proof', dur: 22, title: 'No machine computes S',
      beats: B([0.4, 4.4, 8.4, 12.4, 16.4, 19.4], [
        'Suppose a machine computed some f with f(n) ≥ S(n) for all n.',
        'Given any n-state machine, run it on a blank tape for f(n) steps.',
        'Not halted by then? It never halts, since S(n) ≤ f(n).',
        'That decides blank-tape halting, which the next station shows impossible.',
        'Directly: chain a writer, a doubler and f\'s machine; Σ outgrows every f.',
        `If ZF + SRP is consistent, ZF cannot prove S(${comma(EXT.zfc)}): published, 2016.`,
      ]),
      camera: phoned(W(22), cuts([[0, PH.slate]])),
      shots: shots([0.4, 4.4, 8.4, 12.4, 16.4, 19.4]),
    },
  ],
}));

export const INDEX = indexOf(PLAY);

export const CREDIT = Object.freeze({
  text: 'Standard mathematics in our own words: Radó\'s busy beaver functions Σ and S and why they are not computable; read before the design: the bbchallenge collaboration, "The story" (the values to n = 5 and the 2024 proof), S. Aaronson, "The Busy Beaver Frontier" (open survey: values, both proofs, independence), and Wikipedia, "Busy beaver"; on how a beaver dam is built, Wikipedia, "Beaver dam"',
  href: 'https://bbchallenge.org/story',
  note: 'No text or figure of Gödel, Escher, Bach is reproduced. The champions of one to four states are simulated by js/core/gebf/turing.js, and every two-state table and the three-state tables in tree normal form are searched there (BB_SEARCH, tested against live searches). Published, not recomputed: that the four-state champion is best (Brady 1983), that the machines still running at our cut-off never halt (Lin and Rado 1965), S(5) = 47,176,870 (bbchallenge 2024), the open sixth value, and a 7,910-state machine that halts if and only if ZF + SRP (the stationary Ramsey property) is inconsistent, so that ZF cannot prove S(7,910) if ZF + SRP is consistent (Yedidia and Aaronson 2016, as Aaronson\'s survey states it).',
});

// ================================================ beavers ================================================================
const RIG_B = Object.freeze({ x0: -2.6, lo: -4, hi: 4, y: GROUND + 1.6 });
const stakesFor = (pre, c, R) => range(R.hi - R.lo + 1).map((q) => R.lo + q).filter((i) => G.cells(c, i, 1, 0)[0] === 1).map((i) => stake(`${pre}${i < 0 ? 'm' : ''}${Math.abs(i)}`, cellX(i, { ...RIG, ...R })));
const BL = ['Σ(n): most ones, halting', 'S(n): most steps, halting', 'n states, 0 and 1,', '  blank tape at the start', 'n = 1: 1 one, 1 step', 'n = 2: A0 → 1RB, A1 → 1LB,', '  B0 → 1LA, B1 → 1RH', `  ${RUN2.ones} ones in ${RUN2.steps} steps`];
const beaversSet = set('bv', (l) => {
  const { run, step, n } = beaverAt(l); const c = run.configs[step]; const R = { ...RIG, ...RIG_B };
  return [
    floor('bv-floor'),
    ...bank('bvb', -4.9, 0.2, l),
    ...tape('bvt', (i) => G.cells(c, i, 1, 0)[0], c.head, { rig: R }),
    ...head('bvh', c.head, gearTurn(step), { rig: R }),
    ...stakesFor('bvs', c, R),
    ...beaver('bvv', -4.25, { to: 2 }),
    ...kerb('bvk', -4.7, -0.1, 1.0, [[-3.7, `${n} state${n > 1 ? 's' : ''}, step ${step}`], [-1.5, plural(ONES_AT(c), 'one'), 'gold']], { h: 0.15 }),
    ...proof('bv-pf', SLATE, BL, { h: 0.15, froms: [0, 0, 0, 0, 1, 2, 2, BEAVER_SHOTS.length - 1], inks: inksFor(l, tt, [1, 1, 0, 0, 2, 3, 3, 4]) }),
  ];
}, (l) => [
  lab('stake', 'a stake for every 1', [cellX(0, { ...RIG, ...RIG_B }) + 0.6, BANK.y + 0.85, 0.5], { tone: 'light', size: 'xs', alpha: win(l, 9.0, 9.6, 12.0, 12.4) }),
]);

// ================================================ three ==================================================================
const DAM = Object.freeze({ a: -3.7, b: -1.5, z: 0.1 });
/** A dam of n logs stacked across a channel at x: the logs of timber lie one above another. */
const logs = (id, x, n) => range(n).map((k) => ({ id: `${id}${k}-log`, kind: 'bar', material: 'wood', channel: 1, tint: k % 2 ? '#6b4a2c' : '#7a5634', a: [x - 0.75, GROUND + 0.1 + k * 0.215, DAM.z], b: [x + 0.75, GROUND + 0.1 + k * 0.215, DAM.z], thick: 0.1, g: 30 }));
const TL = ['ones champion:', `  ${T.showTable(C.sigma3.table).split(' ').slice(0, 3).join(' ')}`, `  ${T.showTable(C.sigma3.table).split(' ').slice(3).join(' ')}`, `  ${RUN_S3.ones} ones, ${RUN_S3.steps} steps`, 'steps champion:', `  ${T.showTable(C.steps3.table).split(' ').slice(0, 3).join(' ')}`, `  ${T.showTable(C.steps3.table).split(' ').slice(3).join(' ')}`, `  ${RUN_T3.ones} ones, ${RUN_T3.steps} steps`];
const three = set('th', (l) => [
  floor('th-floor'),
  { id: 'thr-river', kind: 'band', material: 'glass', channel: 2, tint: '#4aa3e0', path: [[-4.9, GROUND + 0.012, DAM.z - 0.5], [-0.3, GROUND + 0.012, DAM.z - 0.5]], width: 0.6, flat: true, g: 80 },
  ...logs('tha', DAM.a, RUN_S3.ones),
  ...logs('thb', DAM.b, RUN_T3.ones).map((p) => ({ ...p, from: 1 })),
  ...kerb('thk', -4.7, -0.3, 0.9, [[DAM.a, `${RUN_S3.ones} ones · ${RUN_S3.steps} steps`, 'gold'], [DAM.b, `${RUN_T3.ones} ones · ${RUN_T3.steps} steps`, 'gold']], { h: 0.15 }),
  ...proof('th-pf', SLATE, TL, { h: 0.15, froms: [0, 0, 0, 0, 1, 1, 1, 1], inks: inksFor(l, tt, [0, 0, 0, 0, 1, 1, 1, 1]) }),
], (l) => [
  lab('logs', 'one log of timber for every 1', [DAM.a, GROUND + 1.45, 0.3], { tone: 'light', size: 'xs', alpha: win(l, 1.0, 1.6, 3.8, 4.2) }),
]);

// ================================================ search =================================================================
const LB = boardFrame([-2.35, GROUND + 1.55, -0.3], 4.2, 2.3);
const LEDGER = [
  ['two states', 'gold'], [`${comma(S2.tables)} tables, all run`], [`${comma(S2.halting)} halt by step ${S2.limit}`], [`most: ${plural(S2.maxSteps, 'step')}, ${plural(S2.maxOnes, 'one')}`, 'gold'],
  ['three states', 'gold'], [`${comma(S3.examined)} partial tables,`], [`  enough to settle all ${comma(S3.tablesCovered)}`], [`${comma(S3.overLimit)} still running at ${S3.limit}`], [`most: ${plural(S3.maxSteps, 'step')}, ${plural(S3.maxOnes, 'one')}`, 'gold'],
];
const LFROM = [0, 0, 1, 1, 2, 2, 2, 3, 3];
const searchSet = set('se', (l) => [
  floor('se-floor'),
  ...board('seb', LB),
  ...LEDGER.map(([t, ink], i) => txt(`seb-r${i}`, t, [LB.x - 1.85, LB.y + 0.94 - i * 0.235, LB.z + 0.12], { h: 0.15, align: 'left', ink: ink ?? 'chalk', from: LFROM[i] })),
  ...proof('se-pf', SLATE, ['tables: (4(n + 1))^(2n)', '  n = 2: 12⁴', 'tree normal form: fill an', '  entry when a run needs it', 'cut-off: safe only with', '  proofs the rest never halt', 'those proofs: Lin and Rado'], { h: 0.15, froms: [0, 0, 2, 2, 3, 3, 3], inks: inksFor(l, tt, [0, 0, 2, 2, 4, 4, 3]) }),
]);

// ================================================ four ===================================================================
const RIG_F = Object.freeze({ x0: -1.4, lo: -11, hi: 4, y: GROUND + 1.6, cell: 0.3 });
const fogCloud = (id, x0, x1, o = {}) => ({ id, kind: 'cloud', material: 'smoke', body: false, g: 900, ...o, points: (j) => { const h = (s) => { const v = Math.sin(j * 12.9898 + s * 78.233) * 43758.5453; return v - Math.floor(v); }; return [x0 + h(1) * (x1 - x0), GROUND + 0.1 + h(2) * 2.6, -0.8 + h(3) * 0.9]; } });
const FL = [`n = 4: ${RUN4.ones} ones, ${RUN4.steps} steps`, '  best: Brady 1983', `n = 5: S = ${comma(EXT.s5)}`, `  Σ = ${comma(EXT.sigma5)} (published)`, 'n = 6: open'];
const four = set('fo', (l) => {
  const end = RUN4.configs.at(-1); const R = { ...RIG, ...RIG_F };
  return [
    floor('fo-floor'),
    ...bank('fob', -5.1, 0.0, l),
    ...tape('fot', (i) => G.cells(end, i, 1, 0)[0], end.head, { rig: R, mist: false }),
    ...head('foh', end.head, gearTurn(RUN4.steps), { rig: R }),
    ...stakesFor('fos', end, R),
    fogCloud('fo-fog', 0.35, 1.25, { from: 2 }),
    ...kerb('fok', -4.7, -0.1, 1.0, [[-3.6, `${RUN4.steps} steps`], [-1.6, plural(ONES_AT(end), 'one'), 'gold']], { h: 0.15 }),
    ...proof('fo-pf', SLATE, FL, { h: 0.15, froms: [0, 1, 2, 2, 3], inks: inksFor(l, FOUR_SHOTS, [0, 1, 2, 2, 3]) }),
  ];
}, (l) => [
  lab('fog', 'fog: not computed here', [-0.3, GROUND + 2.9, 0.3], { tone: 'light', size: 'xs', alpha: win(l, 9.0, 9.6, 12.0, 12.4) }),
]);

// ================================================ proof ==================================================================
const PL = ['if f computable, f ≥ S:', '  run M for f(n) steps', '  not halted: never halts', '  so halting is decided', '  impossible: no such f', 'directly: Σ(n + c) ≥ g(2n)', '  > f(n + c) for large n', 'if ZF + SRP is consistent,', `  ZF cannot prove S(${comma(EXT.zfc)})`];
const proofSet = set('pr', (l) => {
  const end = RUN2.configs.at(-1); const R = { ...RIG, ...RIG_B };
  return [
    floor('pr-floor'),
    ...bank('prb', -4.9, 0.2, l),
    ...tape('prt', (i) => G.cells(end, i, 1, 0)[0], end.head, { rig: R }),
    ...head('prh', end.head, gearTurn(RUN2.steps), { rig: R }),
    ...stakesFor('prs', end, R),
    ...kerb('prk', -4.7, -0.1, 1.0, [[-3.0, `Σ(2) = ${RUN2.ones}, S(2) = ${RUN2.steps}`, 'gold']], { h: 0.15 }),
    ...proof('pr-pf', SLATE, PL, { h: 0.15, froms: [0, 1, 2, 3, 3, 4, 4, 5, 5], inks: inksFor(l, [0.4, 4.4, 8.4, 12.4, 16.4, 19.4], [0, 1, 2, 3, 3, 4, 4, 5, 5]) }),
  ];
});

export const SETS = Object.freeze({ beavers: beaversSet, three, search: searchSet, four, proof: proofSet });
export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });

export const CAST = Object.freeze([
  part('the busy beaver', 'dam', 'root', 'beavers',
    'each 1 the machine leaves on the tape is a stake driven into the bank under its cell; the champion builds the longest row a halting machine of its size can', 'a paper tape with its brass head over a bank of earth, stakes of root under the cells that hold 1, the river behind',
    'gf15d2.beavers', 'Beavers choose; machines only follow tables: the beaver figure fades as the brass head takes over, and the score is fixed by the table alone.'),
  part('ones against steps', 'timber', 'wood', 'three',
    'two dams of stacked timber: the three-state champion for ones (six logs) and the champion for steps (five logs), each log one 1 left on the tape', 'two stacks of logs across a channel of water, the counts on a kerb',
    'gf15d2.three', 'A heavier dam holds more water; a machine that runs longer may leave fewer ones, so the two scores pick different machines.'),
  part('the searches', 'ledger', 'stone', 'search',
    'the ledger records each search: how many tables were run, how many halted, and the most steps and ones among those', 'an upright slate on legs, the counts written in rows',
    'gf15d2.search', 'A ledger records what was done; the machines still running at the cut-off are not recorded as endless here, that rests on published proofs.'),
  part('values beyond computing', 'fog', 'smoke', 'four',
    'fog stands beyond the four-state champion: the values from five states on are published, not computed here, and from six states they are open', 'grey mist rising beside the tape and its stakes',
    'gf15d2.four', 'Fog lifts with the weather; for every theory like ZFC some values of S stay unprovable, and no future machine computes them all.'),
]);

/**
 * The sets of film gf01's last five scenes (induction, candidates, fifth, outside, coda) for the shared dive kit. Every string
 * and number drawn comes from js/core/gebf/formal.js or gf01-cinema.js; motion is a closed form of scene time.
 */
import { MIU, layers } from '../../../../core/gebf/formal.js';
import { countI, candidateVerdict, CANDIDATES, fifthVerdict, readPq } from '../../../../core/gebf/gf01-cinema.js';
import { set, lab, win, txt, slate, sorts, frame, mill, cups, pebbleAt, pebble, clamp01 } from './gf01-kit.js';
import { TABLE, words, afloat, shelf, plinth, post, standingMill, floor, one, standingCups, hopPebble } from './gf01-sets.js';
import { FLOOR_Y } from './gf02-kit.js';

// ---- induction: the proof, one line per beat, beside the cups ---------------------------------------------------------------
export const PROOF_LINES = Object.freeze([
  '1  P(n): every n-line derivation ends in r ∈ {1, 2}',
  `2  base n = 1: the axiom MI, r = ${countI('MI') % 3}`,
  '3  step: line n + 1 is the axiom, or a rule on line s',
  '4  s ends a shorter one: r(s) ∈ {1, 2}   hypothesis',
  '5  rules send {1, 2} into {1, 2}         12 cases',
  '6  so line n + 1 has r ∈ {1, 2}: P(n + 1)',
  `7  every n: MU, #I = ${countI('MU')}, is not a theorem  ∎`,
]);
const REACH = layers(MIU, 4).flat();
export const REACHED_OK = REACH.filter((s) => countI(s) % 3 !== 0).length;
export const REACHED = REACH.length;
/** The derivation MI, MII, MIIII, MIIIIU, and its remainders (the pebble follows them). */
export const WALK = Object.freeze(['MI', 'MII', 'MIIII', 'MIIIIU'].map((s) => countI(s) % 3));
const IC = [3.9, 0.45, 0]; const IR = 0.8;
function walkPebble(l) {
  const k = clamp01((l - 7.2) / 12) * (WALK.length - 1); const i = Math.min(WALK.length - 2, Math.floor(k));
  return pebbleAt(IC, WALK[i], WALK[i + 1], k - i, IR);
}
const inductionScene = set('in', (l) => [
  floor('in-floor'),
  ...words([-1.5, 0.55, 0], ['r = #I mod 3 of the last line', ...PROOF_LINES], { h: 0.2, froms: [0, 0, 1, 2, 3, 4, 5, 6], inks: ['chalk', 'gold', 'gold', 'gold', 'gold', 'gold', 'gold', 'chalk'], align: 'left', from: 0 }),
  ...standingCups('in-stem', IC, { from: 0, R: IR, shade: [0] }),
  { ...hopPebble(walkPebble(l), IC, { from: 0, R: IR }), id: 'in-pebble' },
  ...words([3.9, -1.35, 0.25], [`${REACHED_OK} / ${REACHED} reachable: r ≠ 0`], { h: 0.18, from: 7 }),
], (l, end) => [
  lab('walk', 'MI · MII · MIIII · MIIIIU', [IC[0], IC[1] + 1.4, 0.4], { tone: 'gold', size: 'xs', alpha: win(l, 29.6, 30.2, 34, 35) }),
  lab('ill', 'an illustration: 25 cases prove nothing about the rest', [4.3, -1.95, 0.3], { tone: 'ember', size: 'xs', alpha: end(29.4) }),
]);

// ---- candidates: properties on trial ---------------------------------------------------------------------------------------
export const VERDICTS = Object.freeze(CANDIDATES.map((c) => candidateVerdict(c.id, 4)));
export function verdictLine(v) {
  if (v.holds) return `${v.says.padEnd(20)} kept on all ${v.checked}: MU ${CANDIDATES.find((c) => c.id === v.id).prop('MU') ? 'has it too' : 'lacks it'}`;
  if (!v.axiomHas) return `${v.says.padEnd(20)} fails at the axiom: |${v.first.string}| = ${v.first.string.length}`;
  return `${v.says.padEnd(20)} fails at step ${v.breaks.depth}: ${v.breaks.strings.join(', ')}`;
}
const candidatesScene = set('ca', () => [
  floor('ca-floor'),
  ...words([-1.0, 0.75, 0], VERDICTS.map(verdictLine), { h: 0.2, align: 'left', froms: [1, 2, 3, 4, 5], from: 0, inks: VERDICTS.map((v) => (v.holds ? 'gold' : 'rust')) }),
  { id: 'ca-stick', kind: 'slab', material: 'brass', channel: 2, pos: [-1.0, -1.25, 0], size: [2.4, 0.12, 0.3], g: 100, from: 0 },
  plinth('ca-pl', -1.0, -1.31, { w: 2.0, d: 0.26, from: 0 }),
  ...one('ca-mi', sorts([-1.6, -0.95, 0.05], 'MI', { from: 0 })),
  ...one('ca-mu', sorts([-0.3, -0.95, 0.05], 'MU', { from: 0 })),
], (l, end) => [
  lab('mi', `MI: length ${'MI'.length}, #I ${countI('MI')}`, [-2.2, -1.65, 0.3], { tone: 'gold', size: 'xs', alpha: end(1.0) }),
  lab('mu', `MU: length ${'MU'.length}, #I ${countI('MU')}`, [0.3, -1.65, 0.3], { tone: 'ember', size: 'xs', alpha: end(1.4) }),
  lab('two', 'an invariant: (i) the axiom has it, (ii) every rule keeps it', [-1.0, 2.15, 0.3], { tone: 'light', size: 'xs', alpha: end(0.8) }),
]);

// ---- fifth: a fifth stamp breaks the invariant -----------------------------------------------------------------------------
export const REM1 = fifthVerdict('rem', 1);
export const TRIPLE = fifthVerdict('mul', 3);
const FC = [3.2, 0.2, 0];
/** The fifth scene's pebble: cup 1, then along MI → MIU → MU (remainders 1, 1, 0), back to 1, then MI → MIII → MU. */
export function fifthPebble(l) {
  const r1 = REM1.derivation.map((x) => countI(x.string) % 3); const r2 = TRIPLE.derivation.map((x) => countI(x.string) % 3);
  const walk = (rs, a, dur) => { const k = clamp01((l - a) / dur) * (rs.length - 1); const i = Math.min(rs.length - 2, Math.floor(k)); return pebbleAt(FC, rs[i], rs[i + 1], k - i); };
  if (l < 15.0) return walk(r1, 7.8, 3.6);
  if (l < 15.8) return pebbleAt(FC, r1.at(-1), r2[0], (l - 15.0) / 0.8);
  return walk(r2, 15.8, 2.6);
}
const chainText = (v) => v.derivation.map((x) => x.string).join(' → ');
const fifthScene = set('fi', (l) => [
  floor('fi-floor'),
  ...words([-2.4, 1.3, 0], [...MIU.rules.map((r) => `${r.name}  ${r.text.replace('->', '→')}`), `5  ${REM1.text}`], { h: 0.21, froms: [0, 0, 0, 0, 0], from: 0, inks: ['gold', 'gold', 'gold', 'gold', 'chalk'] }),
  ...words([-2.4, -0.35, 0], [chainText(REM1)], { h: 0.24, from: 1 }),
  ...words([-2.4, -1.35, 0], [`5′  ${TRIPLE.text}:  ${chainText(TRIPLE)}`], { h: 0.19, from: 2 }),
  // the fifth stamp: an iron die with a wooden handle, standing on its block beside the cups
  plinth('fi-block', 4.8, -0.95, { w: 0.6, d: 0.45, from: 0 }),
  ...one('fi-stamp', [
    { kind: 'slab', material: 'iron', channel: 1, pos: [4.8, -0.8, 0], size: [0.5, 0.3, 0.32], g: 40, k: 0.5, from: 0 },
    { kind: 'bar', material: 'wood', channel: 1, a: [4.8, -0.66, 0], b: [4.8, -0.15, 0], thick: 0.06, g: 20, from: 0 },
  ]),
  ...standingCups('fi-stem', FC, { from: 0 }),
  { ...hopPebble(fifthPebble(l), FC, { from: 0 }), id: 'fi-pebble' },
], (l, end) => [
  lab('mu', `MU derived in ${REM1.derivation.length - 1} steps`, [FC[0], FC[1] + 1.55, 0.4], { tone: 'gold', size: 'xs', alpha: Math.max(win(l, 11.0, 11.6, 15.2, 15.7), win(l, 19.4, 20.0, 25, 26)) }),
  lab('res', `cups reached: ${REM1.residues.join(', ')}`, [FC[0], FC[1] - 1.55, 0.4], { tone: 'ember', size: 'xs', alpha: Math.max(win(l, 11.4, 12.0, 15.2, 15.7), win(l, 19.4, 20.0, 25, 26)) }),
]);

// ---- outside: the mill seen from a window ----------------------------------------------------------------------------------
export const SUM = readPq('-p--q---');
const outsideScene = set('ou', (l) => [
  floor('ou-floor'),
  ...one('ou-mill', standingMill([-3.5, 0.0, -0.6], l, { from: 0, r: 0.9 })),
  ...one('ou-win', [
    ...frame([-3.5, 0.1, 0.6], 2.9, 2.5, { mat: 'wood', thick: 0.07, from: 0 }),
    { kind: 'bar', material: 'wood', channel: 2, a: [-3.5, -1.15, 0.6], b: [-3.5, 1.35, 0.6], thick: 0.04, g: 30, from: 0 },
    { kind: 'bar', material: 'wood', channel: 2, a: [-4.95, 0.1, 0.6], b: [-2.05, 0.1, 0.6], thick: 0.04, g: 30, from: 0 },
    ...[-4.8, -2.2].map((x) => ({ kind: 'bar', material: 'wood', channel: 1, a: [x, FLOOR_Y, 0.6], b: [x, -1.15, 0.6], thick: 0.07, g: 24, from: 0 })),
  ]),
  ...words([1.9, 0.45, 0], ['inside:  apply rules, write lines', 'outside: prove facts about all lines', 'decide:  yes or no, in finite time', 'list:    every theorem, some day', `read:    -p--q---  as  ${SUM.text}`],
    { h: 0.22, froms: [0, 0, 1, 2, 3], from: 0 }),
  { id: 'ou-torch', kind: 'bar', material: 'iron', channel: 2, a: [5.25, -1.9, 0.2], b: [5.25, -0.2, 0.2], thick: 0.035, g: 30, from: 2 },
  { kind: 'cloud', material: 'fire', body: false, g: 220, k: 1.3, from: 2, points: (j) => { const u = (j * 0.618034) % 1; const v = (j * 0.7548777) % 1; const a = ((j * 0.5698403) % 1) * Math.PI * 2; const r = 0.12 * (1 - u) * Math.sqrt(v); return [5.25 + r * Math.cos(a), -0.15 + u * 0.45, 0.2 + r * Math.sin(a)]; } },
], (l, end) => [
  lab('d1', 'deeper: Deciding and listing', [1.9, -1.55, 0.3], { tone: 'gold', size: 'xs', alpha: end(9.0) }),
  lab('d2', 'deeper: Reading meaning into strings', [1.9, -1.95, 0.3], { tone: 'gold', size: 'xs', alpha: end(19.0) }),
  lab('win', 'outside: looking at the system as an object', [-3.5, 1.7, 0.6], { tone: 'light', size: 'xs', alpha: win(l, 4.4, 5.0, 7.8, 8.3) }),
]);

// ---- coda ------------------------------------------------------------------------------------------------------------------
const codaScene = set('co', () => [
  floor('co-floor'),
  ...one('co-mu', sorts([0, 1.0, 0], 'MU', { from: 0, size: 0.6 })),
  ...shelf('co-sh', -1.6, 1.6, 0.7, { z: -0.05, d: 0.34, from: 0 }),
  ...standingCups('co-stem', [0, -0.75, 0], { from: 0, R: 0.85, shade: [0] }),
], (l, end) => [
  lab('g1', 'GEB · the MIU game: cinema.html#ep01', [0, 2.75, 0.3], { tone: 'gold', size: 'xs', alpha: end(9.4) }),
  lab('g2', 'GEB · meaning and isomorphism: cinema.html#ep02', [0, 2.35, 0.3], { tone: 'gold', size: 'xs', alpha: end(9.8) }),
  lab('g3', 'GEB · figure and ground: cinema.html#ep03', [0, 1.95, 0.3], { tone: 'gold', size: 'xs', alpha: end(10.2) }),
  lab('nx', 'next station: induction', [0, -2.15, 0.3], { tone: 'light', size: 'xs', alpha: end(6.6) }),
]);

export const SETS_B = Object.freeze({ induction: inductionScene, candidates: candidatesScene, fifth: fifthScene, outside: outsideScene, coda: codaScene });
export { TABLE };

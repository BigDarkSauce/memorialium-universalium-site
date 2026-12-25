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
 */
import { codeOf, group3 } from '../../core/geb/incompleteness-cinema.js';
import { checkChain, search } from '../../core/geb/miu.js';
import { makeDive, P, part, indexOf, fail } from '../dive-kit.js';
import { plate, fadeIn, ease, lerp3 } from './ep14-parts.js';

export const ANCHORS = Object.freeze({
  domain: 'Rods, walls and seals',
  anchors: Object.freeze([
    Object.freeze({ noun: 'coil', shares: 'a ribbed rod wound round a core thread' }),
    Object.freeze({ noun: 'wall', shares: 'keeps a city in until it is split from inside' }),
    Object.freeze({ noun: 'wax seal', shares: 'a mark that lets the right letters through a gate' }),
    Object.freeze({ noun: 'magnet', shares: 'parts that pull themselves into place without a hand' }),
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
      { id: 'rib', text: 'the ribosome: a player that needs a separate dictionary', at: [3.2, 2.35, 0.3], tone: 'light', alpha: end(17.0) },
      { id: 'brk', text: 'parts fit by shape and charge, not holes; and the fit is itself a fixed design', at: [0, -2.15, 0.3], tone: 'dim', alpha: end(22.4) },
    ];
  },
};

// ---- scene 2: the city ---------------------------------------------------------------------------------------------------------
const minuteAt = (local) => Math.max(0, Math.min(25, (local - 3.0) * 1.2));
const WALL = 14; const WR = 2.3;
const citySet = {
  layout: (local) => {
    const m = minuteAt(local); const burst = ease((m - 24) / 1.0);
    return [
      ...Array.from({ length: WALL }, (_, k) => { const a = (k / WALL) * Math.PI * 2; if (k === 0) return null; const r = WR + burst * 1.2; return { id: `wall${k}`, kind: 'slab', material: 'stone', channel: 2, pos: [r * Math.cos(a), -0.2, r * Math.sin(a) * 0.55], rot: [0, -(a + Math.PI / 2), 0], size: [1.0, 1.2, 0.3], g: 60 }; }).filter(Boolean),
      { id: 'scroll', kind: 'bar', material: 'chalk', channel: 3, a: lerp3([5.0, -0.4, 0.5], [0.2, -0.4, 0], ease((local - 1.0) / 2.5)), b: lerp3([5.6, -0.4, 0.5], [0.8, -0.4, 0], ease((local - 1.0) / 2.5)), thick: 0.12, g: 60 },
      { id: 'brazier', kind: 'cloud', material: 'fire', body: false, g: 160, points: (j) => [WR + 0.2 + ((j * 0.37) % 1 - 0.5) * 0.3, 0.6 + ((j * 0.53) % 1) * 0.4, 0.1] },
      ...T4.map(([t], k) => ({ id: `shop${k}`, kind: 'slab', material: 'stone', channel: 1, pos: [-1.2 + (k % 3) * 1.2, -0.6, -0.6 + Math.floor(k / 3) * 0.9], size: [0.7, 0.5, 0.5], g: 50 })),
      ...T4.map(([t], k) => ({ id: `lamp${k}`, kind: 'spheres', material: 'gold', channel: 3, radius: 0.13, g: 20, points: [[-1.2 + (k % 3) * 1.2, -0.2, -0.6 + Math.floor(k / 3) * 0.9]], alpha: m >= t ? 1 : 0 })),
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
      { id: 'tc', text: 'the T player against the C player, as in the Dialogue', at: [0, -2.35, 0.3], tone: 'light', alpha: end(28.0) },
    ];
  },
};

// ---- scene 3: the seal gate ------------------------------------------------------------------------------------------------
const SCROLLS = [[STRANDS[0], true], [STRANDS[1], false], [STRANDS[9], false], [STRANDS[2], true]];
const sealSet = {
  layout: (local) => [
    { id: 'gateL', kind: 'bar', material: 'stone', channel: 2, a: [-0.6, -1.6, 0], b: [-0.6, 1.6, 0], thick: 0.18, g: 80, to: 1 },
    { id: 'gateR', kind: 'bar', material: 'stone', channel: 2, a: [0.6, -1.6, 0], b: [0.6, 1.6, 0], thick: 0.18, g: 80, to: 1 },
    { id: 'lintel', kind: 'bar', material: 'stone', channel: 2, a: [-0.9, 1.6, 0], b: [0.9, 1.6, 0], thick: 0.2, g: 60, to: 1 },
    ...SCROLLS.flatMap(([s, marked], k) => {
      const t0 = 3.0 + k * 3.2; const u = ease((local - t0) / 2.4); const cut = restricted(s, marked);
      const x = -4.0 + (cut ? Math.min(u, 0.6) : u) * 8.0; const y = 0.9 - k * 0.7;
      return [
        ...plate(`sc${k}`, s, [x, y, 0.2], { height: 0.2, pad: 0.08, slab: 'chalk', ink: 'iron', to: 1, grains: false, alpha: (cut ? 1 - fadeIn(local, t0 + 1.6, t0 + 2.4) : 1) * fadeIn(local, t0 - 0.6, t0) }),
        { id: `seal${k}`, kind: 'disc', material: 'wax', tint: '#b8322a', channel: 3, pos: [x - 1.1, y, 0.3], radius: 0.16, thick: 0.06, g: 20, to: 1, grains: false, alpha: marked ? fadeIn(local, t0 - 0.6, t0) : 0 },
      ];
    }),
    { id: 'burn', kind: 'cloud', material: 'fire', body: false, g: 200, to: 1, points: (j) => [-0.9 + ((j * 0.37) % 1 - 0.5) * 0.5, -1.4 + ((j * 0.53) % 1) * 0.8, 0.3] },
    ...escalation(8).flatMap((w, k) => plate(`r${k}`, `${k + 1} ${w}`, [-3.5 + k * 1.0, 0.0, 0], { height: 0.22, pad: 0.08, slab: w === 'host' ? 'iron' : 'stone', from: 1 })),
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
    const u = ease((local - 2.0) / 3.0); const wrong = fadeIn(local, 9.0, 10.0);
    return [
      ...HEX.map(([x, y, z, a], k) => ({ id: `tile${k}`, kind: 'slab', material: 'iron', channel: 2, pos: lerp3([x + 2.2 * Math.cos(k * 1.7), y - 1.6 + Math.sin(k), 1.2], [x, y, z], u), rot: [0, 0, a + Math.PI / 2], size: [1.0, 0.18, 0.5], g: 50, to: 1 })),
      ...[0, 1, 2, 3].map((k) => ({ id: `board${k}`, kind: 'bar', material: 'root', channel: 2, a: [1.6 + (k % 2) * 1.6, -1.2 + Math.floor(k / 2) * 1.4, 0], b: [1.6 + (k % 2) * 1.6, 0.0 + Math.floor(k / 2) * 1.4, 0], thick: 0.1, g: 40, to: 1 })),
      { id: 'shelf', kind: 'bar', material: 'root', channel: 2, a: [1.4, 0.1, 0], b: [3.4, 0.1 - 0.9 * wrong, 0], thick: 0.08, g: 40, to: 1 },
      ...plate('sheet', 'step 1 posts\nstep 2 shelf\nstep 3 top', [2.4, 2.0, 0], { height: 0.2, pad: 0.12, slab: 'chalk', ink: 'iron', to: 1 }),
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
      { id: 'lob', text: 'that every implicit Henkin sentence is a theorem is Löb\'s theorem (1955): not shown here', at: [0, 2.75, 0.3], tone: 'dim', alpha: end(25.6) },
    ];
  },
};

const SETS = { rod: rodSet, city: citySet, seal: sealSet, flatpack: flatSet };
const VIEW = (t, pos, look, sp = 9.4) => ({ at: t, pos, look, span: sp });
export const PLAY = Object.freeze({
  id: 'ep14d9',
  title: 'Trojan horses and sentences that succeed',
  scenes: [
    {
      id: 'rod', dur: 28, title: 'A rod that builds itself',
      beats: [
        { at: 0.4, say: 'The tobacco mosaic virus: a rod, like a small cigar, that makes plants ill.' },
        { at: 6.0, say: 'Its parts, separated, assemble again by themselves, slotting onto the thread.' },
        { at: 12.2, say: 'Whatever order they come in, each finds its own place: the same rod.' },
        { at: 17.4, say: 'A ribosome reads a message one way and writes another: a player.' },
        { at: 22.6, say: 'Self-assembly is literal, not a joke; but the fit is still a design.' },
      ],
      camera: [VIEW(0, [0.6, 1.2, 10.0], [0, 0.0, 0], 9.0), VIEW(28, [-0.6, 1.0, 9.6], [0, 0.2, 0], 9.0)],
      shots: [{ at: 0.4, dur: 3.0, lift: 0.8, stagger: 0.5 }],
    },
    {
      id: 'city', dur: 30, title: 'A horse at the gate',
      beats: [
        { at: 0.4, say: 'A phage brings its DNA into the cell like a scroll through a gate.' },
        { at: 5.6, say: 'The cell treats it as its own: transcribes it, and builds what it says.' },
        { at: 11.4, say: 'Minute by minute the workshops switch over to the invader\'s plans.' },
        { at: 17.4, say: 'At twenty-five minutes the walls burst: about two hundred new phages.' },
        { at: 23.4, say: 'A Trojan horse, except the soldiers are built inside the city.' },
      ],
      camera: [VIEW(4, [0, 3.2, 9.4], [0, -0.4, 0], 8.6), VIEW(30, [1.0, 3.6, 9.8], [0, -0.4, 0], 9.6)],
      shots: [{ at: 0.4, dur: 2.6, lift: 0.8, stagger: 0.5 }],
    },
    {
      id: 'seal', dur: 28, title: 'Seals and counterfeits',
      beats: [
        { at: 0.4, say: 'The cell marks its own DNA, like letters bearing the house seal.' },
        { at: 5.6, say: 'An enzyme cuts any DNA whose site lacks the mark.' },
        { at: 10.8, say: 'Recognition again: telling a string\'s kind, as with theorems.' },
        { at: 16.0, say: 'Phages learn to mark themselves; cells change their marks. It escalates.' },
        { at: 21.6, say: 'A phage that gets in says, in effect: I can be reproduced here.' },
      ],
      camera: [VIEW(4, [0, 0.6, 10.2], [0, 0.2, 0], 9.6), VIEW(28, [0.4, 0.6, 10.0], [0, 0.2, 0], 9.6)],
      shots: [{ at: 0.4, dur: 2.6, lift: 0.8, stagger: 0.5 }, { at: 15.8, dur: 2.0, lift: 0.5, stagger: 0.4 }],
    },
    {
      id: 'flatpack', dur: 30, title: 'Sentences that build themselves',
      beats: [
        { at: 0.4, say: 'Some viruses assemble themselves; others carry assembly instructions too.' },
        { at: 5.6, say: 'Logic has both kinds. Gödel\'s G says: I am not a theorem.' },
        { at: 11.0, say: 'Drop one tilde from its uncle: a Henkin sentence, I am a theorem.' },
        { at: 16.4, say: 'It names no derivation, yet it is true: such sentences are theorems.' },
        { at: 21.6, say: 'An explicit one names its derivation, which anyone can check, line by line.' },
        { at: 26.4, say: 'A false claim fails the check; a true one passes.' },
      ],
      camera: [VIEW(0, [0, 0.6, 10.2], [0, 0.3, 0], 9.6), VIEW(30, [0.4, 0.6, 10.4], [0, 0.3, 0], 9.8)],
      shots: [{ at: 0.4, dur: 2.6, lift: 0.8, stagger: 0.5 }, { at: 13.2, dur: 2.2, lift: 0.5, stagger: 0.4 }],
    },
  ],
});

export const CAST = Object.freeze([
  part('self-assembly', 'coil', 'brass', 'rod', 'coat proteins take places fixed by the thread, whatever order they arrive in', 'washers slotting onto a thread into a ribbed rod', 'replication.rod',
    'molecules fit by shape and charge, not holes; self-assembly still has a definite target'),
  part('the Trojan horse', 'wall', 'stone', 'city', 'the cell reads the phage\'s DNA as its own and builds the invaders', 'a walled city that admits a scroll and is split from inside', 'replication.t4',
    'the horse carries only the plan: the city\'s own workshops build the soldiers'),
  part('restriction and methylation', 'wax seal', 'wax', 'seal', 'unmarked foreign DNA is cut; marked DNA passes', 'a gate that burns letters without the house seal', 'replication.restriction',
    'the gatekeeper has no mind: recognition is a molecular fit and can be fooled'),
  part('Henkin sentences', 'magnet', 'iron', 'flatpack', 'a sentence asserting its own provability, or naming its own derivation', 'tiles that gather into a shell, and a flat-pack built from a sheet', 'replication.henkin',
    'that every implicit Henkin sentence is a theorem (Löb) is not shown here'),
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

export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });

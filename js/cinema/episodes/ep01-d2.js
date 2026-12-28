/**
 * Episode 1, deep dive 2: "What no move can change" (plan s1.dv12; docs/rebuild/geb-study/phase3/ch01.md, sections on
 * the count of I, decision procedures and particular strings). It branches from the shadow of MU. Deep dive 1 already
 * shows the converse (every string the count allows is reached); this one shows what it lacks:
 *   dial    a brass three-position dial driven by 1000 random moves never lights 0; of 21 candidate properties only the
 *           count of I mod 3 passes the three checks; the dial stands outside the glass case of strings, and a second case
 *           of statements about strings stands beside it.
 *   sieve   a net dragged through a pond lists theorems and never says no; an iron sieve with a first-letter mesh rejects
 *           UIM but lets MU through (1,009 non-theorems slip through of 3,279 strings); the mesh of threes decides all.
 *   axioms  a gate that tests the first line; pq strings shrink backward to a verdict in at most 4 steps; MIU ancestors
 *           of MUIU grow to 1,268 strings of up to 14 letters within 5 backward steps.
 *   stones  stepping stones: the four sample strings sunk by the weakest test that works; MUI in 3 hops, MIU by two
 *           routes, MUUIU in 8 steps through nine-letter strings.
 * Built with the shared kit (js/cinema/dive-kit.js) and episode 1's parts (ep01-parts.js).
 */
import { makeDive, P, part, indexOf } from '../dive-kit.js';
import { miu, pq } from '../../core/geb/index.js';
import { walk, CANDIDATES, invariantChecks, survivors, allStrings, firstLetter, sieveOfThrees, sieveStats, pqBackward, ancestorLayers } from '../../core/geb/miu-dives-cinema.js';
import { at, lab, set, board, tiles, cloud, trail, win, every } from './ep01-parts.js';
import { phonedAt } from '../books/cmrb/episodes/c04-parts.js';

// ---- standing pieces --------------------------------------------------------------------------------------------------------
const FLOOR_Y = -1.9;
/** A board (ep01-parts) with its own ids: `${id}-face` and `${id}-line${i}`. */
const named = (id, pieces) => { let k = 0; return pieces.map((p) => ({ ...p, id: p.kind === 'text' ? `${id}-line${k++}` : `${id}-face` })); };
/** Two wooden legs behind a board, from its middle down to the floor, splayed back as an easel's: what holds a hanging board up. */
function legs(id, face, { floorY = FLOOR_Y, spread = 0.36, rake = 0.22 } = {}) {
  const { pos, size } = face; const back = pos[2] - size[2] / 2 - 0.035; const t = {};
  for (const k of ['from', 'to', 'alpha']) if (face[k] !== undefined) t[k] = face[k];
  return [-1, 1].map((k) => ({ id: `${id}-leg${k < 0 ? 'L' : 'R'}`, kind: 'bar', material: 'wood', channel: 1, a: [pos[0] + k * size[0] * spread, pos[1], back], b: [pos[0] + k * size[0] * (spread + 0.05), floorY, back - rake], thick: 0.035, g: 16, ...t }));
}
/** A board standing on an easel's legs. */
const easel = (id, pos, lines, o = {}) => { const b = named(id, board(pos, lines, o)); return [...b, ...legs(id, b[0], o)]; };
/** Camera keys with a phone frame per caption ([[t, look, span], ...]), the frame arriving when its subject has appeared. */
const cam = (keys, frames) => phonedAt(keys, frames);

// ---- the numbers ------------------------------------------------------------------------------------------------------
const WALK = walk(7, 1000);
const ZEROS = WALK.filter((s) => miu.countI(s) % 3 === 0).length;
const SURVIVE = survivors();
const SIEVE = sieveStats(7);
const fmt = (n) => n.toLocaleString('en-US');
const PQ = (() => { const out = []; for (let x = 1; x <= 6; x += 1) for (let y = 1; y <= 5; y += 1) { const z = x + y + ((x + y) % 3 === 0 ? 1 : 0); out.push(pq.string(x, y, z)); } return out; })();
const PQ_MAX = Math.max(...PQ.map((s) => pqBackward(s).steps));
const ANC = ancestorLayers('MUIU', 5);
const LONG = 'UIIUMIUUIMUIIUMIUUIMUIIU';
const path = (t) => miu.search(miu.AXIOM, t, { maxLength: 16 });
const MUUIU = path('MUUIU');

// ---- scene 1: the dial outside the case ------------------------------------------------------------------------------------
const DIAL = [1.7, 0.75, 0];
const ANG = [Math.PI / 2, Math.PI / 2 - (2 * Math.PI) / 3, Math.PI / 2 + (2 * Math.PI) / 3]; // positions 0, 1, 2
const stepAt = (l) => Math.max(0, Math.min(WALK.length - 1, Math.floor((l - 4) * 40)));
function dial(l) {
  const v = miu.countI(WALK[stepAt(l)]) % 3; const a = ANG[v]; const r = 0.78;
  const onPos = (k, rr) => [DIAL[0] + rr * Math.cos(ANG[k]), DIAL[1] + rr * Math.sin(ANG[k]), 0.2];
  return [
    { id: 'dial-floor', kind: 'slab', material: 'stone', channel: 1, pos: [0, -2.05, 0], size: [7.6, 0.3, 2.6], g: 260 },
    // the glass case of strings, its strings on a stone shelf inside
    { id: 'dial-case-glass', kind: 'slab', material: 'glass', channel: 2, pos: [-1.75, 0.05, -0.1], size: [2.4, 3.6, 1.0], g: 260 },
    ...['MI', 'MII', 'MIIII', 'MUI', 'MUIU'].map((s, i) => ({ kind: 'text', text: s, pos: [-1.75, 1.3 - i * 0.58, 0.48], height: 0.34, material: 'gold', channel: 3 })),
    // the dial: a brass face, three positions, a pointer; it is held up by an iron post behind it, clear of the second case
    { id: 'dial-meter-face', kind: 'disc', material: 'iron', channel: 2, pos: DIAL, radius: 1.12, thick: 0.18, g: 300 },
    { id: 'dial-meter-back', kind: 'disc', material: 'brass', channel: 2, pos: [DIAL[0], DIAL[1], -0.1], radius: 1.26, thick: 0.12, g: 140 },
    ...[0, 1, 2].map((k) => ({ kind: 'text', text: String(k), pos: onPos(k, 0.8), height: 0.38, material: k === 0 ? 'stone' : 'gold', channel: 3 })),
    { id: 'dial-meter-hand', kind: 'bar', material: 'brass', channel: 2, a: [DIAL[0], DIAL[1], 0.16], b: [DIAL[0] + r * 0.72 * Math.cos(a), DIAL[1] + r * 0.72 * Math.sin(a), 0.16], thick: 0.05, g: 60 },
    { id: 'dial-meter-hub', kind: 'spheres', material: 'brass', channel: 2, points: [[DIAL[0], DIAL[1], 0.16]], radius: 0.1, g: 30 },
    { id: 'dial-meter-post', kind: 'bar', material: 'iron', channel: 1, a: [DIAL[0], FLOOR_Y, -0.66], b: [DIAL[0], DIAL[1], -0.66], thick: 0.06, g: 50 },
    { id: 'dial-meter-arm', kind: 'bar', material: 'iron', channel: 1, a: [DIAL[0], DIAL[1], -0.66], b: [DIAL[0], DIAL[1], -0.16], thick: 0.06, g: 20 },
    // the second case: a statement about strings, held as a string of another system
    ...named('dial-case2', board([1.7, -1.25, 0.1], ['count of I', 'mod 3 is never 0'], { h: 0.24, mat: 'stone', ink: 'chalk', pad: 0.4, g: 160, from: 1 })),
    { id: 'dial-case2-glass', kind: 'slab', material: 'glass', channel: 2, pos: [1.7, -1.25, -0.05], size: [2.6, 1.15, 0.8], g: 140, from: 1, behindGlass: 'the statement is shown inside a clear glass case' },
  ];
}

// ---- scene 2: the net and the sieve -------------------------------------------------------------------------------------------
const LISTED = miu.layers(miu.AXIOM, 3).flat().slice(0, 6);
const SIEVE_AT = [1.6, 0.4, 0];
// The net: a mesh of threads on half a cylinder rising out of the pond.
const NET = (() => {
  const P = (u, v) => [-1.9 + 1.2 * Math.cos(Math.PI * (1 - u)), -1.9 + 1.4 * Math.sin(Math.PI * u) * v, 0.3 + 0.5 * (v - 0.5)];
  const out = [];
  for (let i = 0; i <= 8; i += 1) out.push(Array.from({ length: 6 }, (_, k) => P(i / 8, k / 5)));
  for (let k = 1; k <= 5; k += 1) out.push(Array.from({ length: 13 }, (_, i) => P(i / 12, k / 5)));
  return out;
})();
function sieve(l) {
  const drop = (t0, y0, y1, dur = 1.0) => y0 + (y1 - y0) * Math.min(1, Math.max(0, (l - t0) / dur)) ** 2;
  const shown = Math.max(0, Math.min(LISTED.length, Math.floor((l - 2) / 1.4)));
  const muY = l < 22 ? drop(13.5, 2.3, SIEVE_AT[1] + 0.05, 0.8) : drop(22.5, SIEVE_AT[1] + 0.05, -0.95, 0.7);
  return [
    { id: 'sieve-floor', kind: 'slab', material: 'stone', channel: 1, pos: [1.6, -2.05, 0], size: [3.6, 0.3, 2.6], g: 200 },
    { kind: 'water', material: 'water', channel: 2, pos: [-1.9, -1.9, 0.3], radius: 1.6, g: 360 },
    { kind: 'tubes', material: 'thread', channel: 2, paths: NET, thick: 0.025, g: 300 },
    ...LISTED.map((s, i) => ({ kind: 'text', text: s, pos: [-1.9, -0.25 + i * 0.42, 0.35], height: 0.32, material: 'gold', channel: 3, to: 2, alpha: i < shown ? 1 : 0 })),
    // the iron sieve on its stand, trays below
    { kind: 'bowl', material: 'iron', channel: 2, pos: SIEVE_AT, radius: 0.95, depth: 0.45, g: 260 },
    { kind: 'bar', material: 'iron', channel: 2, a: [SIEVE_AT[0] - 0.85, SIEVE_AT[1] - 0.2, 0], b: [SIEVE_AT[0] - 0.85, -1.9, 0], thick: 0.05, g: 40 },
    { kind: 'bar', material: 'iron', channel: 2, a: [SIEVE_AT[0] + 0.85, SIEVE_AT[1] - 0.2, 0], b: [SIEVE_AT[0] + 0.85, -1.9, 0], thick: 0.05, g: 40 },
    ...named('sieve-yes-tray', board([0.88, -1.5, 0.7], ['yes'], { h: 0.26, mat: 'stone', ink: 'gold', pad: 0.3, g: 80 })),
    ...named('sieve-no-tray', board([2.4, -1.5, 0.7], ['no'], { h: 0.26, mat: 'stone', ink: 'chalk', pad: 0.3, g: 80 })),
    { kind: 'text', text: 'MU', pos: [l < 22 ? -1.9 + 3.5 * Math.min(1, Math.max(0, (l - 13) / 0.5)) : 2.0, muY, 0.9], height: 0.34, material: 'gold', channel: 3, from: 1 },
    { kind: 'text', text: 'UIM', pos: [2.7, drop(14.5, 2.3, -1.0, 0.9), 0.9], height: 0.3, material: 'chalk', channel: 3, from: 1 },
    ...easel('sieve-tally', [0, 2.4, 0], [`${fmt(SIEVE.total)} strings up to 7 letters`, `first letter: ${fmt(SIEVE.maybeNonTheorems)} non-theorems pass`, `threes: ${SIEVE.theorems} yes, 0 wrong`], { h: 0.24, ink: 'gold', pad: 0.4, g: 260, from: 2 }),
  ];
}

// ---- scene 3: the gate and the two directions ---------------------------------------------------------------------------------
function gate(l) {
  const pass = Math.min(1, Math.max(0, (l - 2.5) / 2.5));
  const pqLines = ['--p---q-----', '--p--q----', '--p-q---'];
  return [
    { id: 'axioms-floor', kind: 'slab', material: 'stone', channel: 1, pos: [0, -2.05, 0], size: [7.6, 0.3, 2.6], g: 240 },
    // the gate: two posts and a lintel
    { id: 'axioms-gate-postL', kind: 'bar', material: 'iron', channel: 2, a: [-0.9, -1.9, 0], b: [-0.9, 1.0, 0], thick: 0.09, g: 60, to: 1 },
    { id: 'axioms-gate-postR', kind: 'bar', material: 'iron', channel: 2, a: [0.9, -1.9, 0], b: [0.9, 1.0, 0], thick: 0.09, g: 60, to: 1 },
    { id: 'axioms-gate-lintel', kind: 'bar', material: 'iron', channel: 2, a: [-1.0, 1.0, 0], b: [1.0, 1.0, 0], thick: 0.09, g: 60, to: 1 },
    // the strings walk on the floor: MI through the gate, MU waiting beside it
    ...tiles([-2.8 + 2.8 * pass, FLOOR_Y + 0.25, 0.3], 'MI', { size: 0.5, to: 1 }).map((p, i) => ({ ...p, id: `axioms-mi-tile${i}` })),
    ...tiles([-2.6, FLOOR_Y + 0.21, 0.3], 'MU', { size: 0.42, to: 1, alpha: 1 - win(l, 7.5, 8.5) }).map((p, i) => ({ ...p, id: `axioms-mu-tile${i}` })),
    ...easel('axioms-test', [0, 2.1, 0], ['first line: is it an axiom?', 'MI: yes   ·   MU: no'], { h: 0.26, ink: 'gold', pad: 0.4, g: 200, to: 1 }),
    // backward: pq shrinks to a verdict, MIU spreads; the three pq boards hang on one easel, the ancestor bars on a spindle
    ...pqLines.flatMap((s, i) => named(`axioms-pq${i}`, board([-1.75, 1.3 - i * 0.95, 0], [s], { h: 0.28, mat: i === 2 ? 'iron' : 'stone', ink: 'gold', pad: 0.3, w: 3.0 - i * 0.35, g: 120, from: 1 }))),
    ...legs('axioms-pq', { pos: [-1.75, 1.3, 0], size: [2.6, 0.6, 0.14], from: 1 }, { rake: 0 }),
    ...ANC.map((a, i) => ({ id: `axioms-anc-bar${i}`, kind: 'slab', material: 'iron', channel: 2, pos: [1.75, -1.6 + i * 0.62, 0], size: [0.5 + Math.log10(a.count) * 0.75, 0.42, 0.4], g: 80, from: 1 })),
    { id: 'axioms-anc-spindle', kind: 'bar', material: 'wood', channel: 1, a: [1.75, FLOOR_Y, -0.235], b: [1.75, -1.6 + (ANC.length - 1) * 0.62, -0.235], thick: 0.035, g: 30, from: 1 },
    ...ANC.map((a, i) => ({ kind: 'text', text: `${fmt(a.count)} · ${a.longest}`, pos: [1.75, -1.6 + i * 0.62, 0.3], height: 0.24, material: 'gold', channel: 3, from: 1 })),
  ];
}

// ---- scene 4: stepping stones -----------------------------------------------------------------------------------------------------
const ROUTE = [['MI', [-2.4, -0.2]], ['MII', [-0.9, 0.3]], ['MIIII', [0.6, 0.8]], ['MUI', [2.1, 1.3]], ['MIU', [-2.4, -1.9]]];
const SUNK = [['MU', 'count of I', [-2.5, 1.3]], ['UIM', 'first letter', [-0.9, 1.5]], ['MUUMUU', 'two M', [0.8, 1.6]], ['UIIUM…', 'first letter', [2.5, 1.5]]];
function stones(l) {
  const route = ROUTE.flatMap(([s, [x, z]], i) => [
    { kind: 'spheres', material: 'stone', channel: 1, points: [[x, -1.85, z]], radius: 0.42, g: 60, ...(i === 4 ? { from: 1 } : {}) },
    { kind: 'text', text: s, pos: [x, -1.05, z + 0.1], height: 0.4, material: 'gold', channel: 3, ...(i === 4 ? { from: 1 } : {}) },
  ]);
  const hops = [[0, 1], [1, 2], [2, 3]].map(([a, b]) => trail('light', [[ROUTE[a][1][0], -1.4, ROUTE[a][1][1]], [(ROUTE[a][1][0] + ROUTE[b][1][0]) / 2, -0.9, (ROUTE[a][1][1] + ROUTE[b][1][1]) / 2], [ROUTE[b][1][0], -1.4, ROUTE[b][1][1]]], { g: 120 }));
  const two = [trail('light', [[-2.4, -1.4, -0.2], [-2.5, -0.9, -1.0], [-2.4, -1.4, -1.9]], { g: 120, from: 1 }), trail('light', [[0.6, -1.4, 0.8], [-1.0, -0.5, -0.8], [-2.4, -1.4, -1.9]], { g: 200, from: 1 })];
  const sunk = SUNK.flatMap(([s, , [x, z]]) => [
    { kind: 'spheres', material: 'stone', channel: 1, points: [[x, -2.15, z]], radius: 0.36, g: 40, from: 2 },
    { kind: 'text', text: s, pos: [x, -1.5, z + 0.1], height: 0.32, material: 'chalk', channel: 3, from: 2 },
  ]);
  return [
    { kind: 'water', material: 'water', channel: 2, pos: [0, -1.9, 0.6], radius: 4.4, g: 420 },
    ...route, ...hops, ...two, ...sunk,
    ...easel('stones-note', [0.8, 0.6, -2.0], ['MUUIU: 8 steps,', 'through 9-letter strings'], { h: 0.26, ink: 'gold', pad: 0.4, g: 200, from: 2, alpha: win(l, 22, 23) }),
  ];
}

// ---- the screenplay -------------------------------------------------------------------------------------------------------------
export const PLAY = Object.freeze({
  id: 'ep01d2',
  title: 'What no move can change',
  scenes: [
    {
      id: 'dial', dur: 34, title: 'A dial no move can turn to zero',
      beats: [
        { at: 0.5, say: 'Watch only the count of I, after dividing by three.' },
        { at: 4.6, say: 'MI sets the dial at one. MU would need zero.' },
        { at: 9.0, say: 'Rules I and IV leave the count; rule III takes three away.' },
        { at: 13.6, say: 'Rule II doubles it: one becomes two, two becomes one.' },
        { at: 18.0, say: 'Three checks: true of MI, kept by every rule, false of MU.', concept: 'invariant' },
        { at: 23.0, say: 'Of twenty-one properties tried, only this one passes all three.' },
        { at: 27.6, say: 'The dial is no string: it stands outside the case.' },
        { at: 31.0, say: 'Another system, about strings, could hold it as a theorem.' },
      ],
      camera: cam([at(1, [0, 0.5, 9.6], [0, 0.1, 0], 7.0), at(17, [0.5, 0.5, 9.0], [0.6, 0.3, 0], 7.0), at(34, [0, 0.3, 9.6], [0, -0.1, 0], 7.0)], [[0, [-1.75, 0.1, 0], 3.6], [4.6, [1.7, 0.6, 0], 3.8], [18.0, [0, 0.3, 0], 6.8]]),
      shots: [{ at: 0.3, dur: 2.4, lift: 0.6, stagger: 0.4 }, { at: 26.8, dur: 1.4, lift: 0.3, stagger: 0.3 }],
    },
    {
      id: 'sieve', dur: 32, title: 'A net and a sieve',
      beats: [
        { at: 0.5, say: 'A net drags the pond: it lists theorems, one after another.' },
        { at: 5.4, say: 'It never says no. Drop MU toward it, and you wait forever.' },
        { at: 10.4, say: 'A test must end on every string, with yes or no.', concept: 'decision procedure' },
        { at: 14.6, say: 'The first-letter mesh throws out UIM at once, but MU passes.' },
        { at: 19.4, say: 'The mesh of threes decides every string, and is never wrong.' },
        { at: 24.0, say: 'Listing a set is weaker than deciding it.' },
        { at: 27.6, say: 'Rules define theorems implicitly; a sieve makes that concrete.' },
      ],
      camera: cam([at(1, [-0.4, 0.6, 9.6], [-0.4, 0.2, 0], 7.4), at(14, [0.6, 0.6, 9.2], [0.8, 0.2, 0], 7.4), at(32, [0, 0.9, 9.8], [0, 0.6, 0], 7.4)], [[0, [-2.1, 0.3, 0.3], 4.2], [10.4, [0.2, 0.2, 0.3], 6.6], [19.4, [0, 0.5, 0.2], 6.6]]),
      shots: [{ at: 0.3, dur: 2.4, lift: 0.6, stagger: 0.4 }, { at: 12.6, dur: 0.8, lift: 0.2 }, { at: 19.0, dur: 1.4, lift: 0.3 }],
    },
    {
      id: 'axioms', dur: 32, title: 'A gate before every chain',
      beats: [
        { at: 0.5, say: 'Before any chain starts, its first line must pass a gate.' },
        { at: 5.0, say: 'The axiom test must always end; the theorem test need not.' },
        { at: 9.6, say: 'An undecidable gate would leave every derivation uncheckable.' },
        { at: 14.0, say: 'pq rules only lengthen: run backward, strings shrink to a verdict.' },
        { at: 19.0, say: `Thirty pq strings, each settled in at most ${PQ_MAX} backward steps.` },
        { at: 23.4, say: `MIU rules also shorten: backward from MUIU, ${fmt(ANC.at(-1).count)} ancestors in five steps.` },
        { at: 28.0, say: 'Mixed rules alone do not forbid a test: the count still decides.' },
      ],
      camera: cam([at(1, [0, 0.4, 9.4], [0, 0.0, 0], 7.2), at(14, [0, 0.4, 9.4], [0, 0.0, 0], 7.2), at(32, [0.3, 0.5, 9.8], [0.2, 0.0, 0], 7.2)], [[0, [-0.3, 0.2, 0.2], 5.8], [14.0, [0, 0.2, 0], 7.2]]),
      shots: [{ at: 0.3, dur: 2.2, lift: 0.6, stagger: 0.4 }, { at: 13.6, dur: 1.8, lift: 0.4, stagger: 0.3 }],
    },
    {
      id: 'stones', dur: 32, title: 'Stepping stones',
      beats: [
        { at: 0.5, say: 'Hop by hop: MI, MII, MIIII, MUI. Three steps, none shorter.' },
        { at: 5.6, say: 'Levels one and two hold no MUI, so three is least.' },
        { at: 10.6, say: 'MIU is reached twice: in one hop, or in three through MIIII.' },
        { at: 15.4, say: 'Paths merge, so a search must remember where it has been.' },
        { at: 20.0, say: 'UIM and the long string: wrong first letter. MUUMUU: two M.' },
        { at: 24.6, say: 'MU passes both; only the count of I sinks it.' },
        { at: 28.4, say: 'And MUUIU needs eight steps through longer strings.' },
      ],
      camera: cam([at(1, [0, 2.6, 8.4], [0, -1.0, 0.2], 6.4), at(16, [-0.8, 3.0, 8.0], [-0.6, -1.0, -0.2], 6.4), at(32, [0.4, 3.2, 8.6], [0.2, -0.8, 0.6], 6.4)], [[0, [0, -0.9, -0.2], 7.0]]),
      shots: [{ at: 0.3, dur: 2.4, lift: 0.6, stagger: 0.4 }, { at: 10.2, dur: 1.4, lift: 0.3 }, { at: 19.6, dur: 1.6, lift: 0.3 }],
    },
  ],
});

const SETS = {
  dial: set('dial', dial, (l, end) => [
    lab('mv', `${fmt(stepAt(l))} random moves · 0 lit ${ZEROS} times`, [1.7, 2.3, 0], { tone: 'gold', alpha: end(4.2) }),
    lab('ck', 'true of MI ✓ · kept by every rule ✓ · false of MU ✓', [-0.6, 2.75, 0], { tone: 'light', alpha: end(18.4) }),
    lab('brk', 'the dial rules MU out; reaching every 1 or 2 needs a construction', [0, 3.2, 0], { tone: 'dim', alpha: win(l, 23.4, 24.2, 26.6, 27.4) }),
  ]),
  sieve: set('sieve', sieve, (l, end) => [
    lab('wait', 'MU waits over the net…', [-1.9, 2.3, 0.4], { tone: 'dim', alpha: win(l, 6, 7, 12.6, 13.2) }),
    lab('brk', 'this sieve needs an invariant; some systems have none (Ch. III)', [-1.2, -2.6, 0.8], { tone: 'dim', alpha: end(24.4) }),
  ]),
  axioms: set('axioms', gate, (l, end) => [
    lab('pq', 'pq: backward, shorter each step', [-1.75, -1.6, 0.4], { tone: 'light', alpha: end(14.4) }),
    lab('miu', 'MIU ancestors · longest', [1.75, 1.75, 0.4], { tone: 'light', alpha: end(14.4) }),
    lab('ax', 'axiom ✓', [-1.75, -0.35, 0.4], { tone: 'gold', alpha: end(19.4) }),
    lab('brk', 'no sieve survives rules that can compute anything (Ch. XIII)', [0, 2.75, 0], { tone: 'dim', alpha: end(28.4) }),
  ]),
  stones: set('stones', stones, (l, end) => [
    ...SUNK.map(([s, why, [x, z]], i) => lab(`why${i}`, why, [x, -2.0, z + 0.5], { tone: 'light', size: 'sm', alpha: end(20.4 + (i === 0 ? 4.4 : 0)) })),
    lab('brk', 'stones lie in a plane; strings grow without limit on the way', [0, 0.9, -1.4], { tone: 'dim', alpha: win(l, 15.8, 16.6, 19.2, 19.8) }),
  ]),
};

// ---- cast and proofs ------------------------------------------------------------------------------------------------------------
export const ANCHORS = Object.freeze({ domain: 'The workshop of tests', anchors: Object.freeze([
  Object.freeze({ noun: 'compass', shares: 'a needle that can point only at a few marks' }),
  Object.freeze({ noun: 'net', shares: 'brings things up one by one, never declares one absent' }),
  Object.freeze({ noun: 'gate', shares: 'lets in only what passes a check at the threshold' }),
  Object.freeze({ noun: 'brook', shares: 'crossed by stones, with more than one way over' }),
]) });
export const CAST = Object.freeze([
  part('the count of I modulo 3', 'compass', 'brass', 'dial', 'a quantity every rule keeps off zero', 'a three-position dial whose levers never light 0', 'miu.d2.dial',
    'the dial proves MU unreachable; it cannot show the converse, which needs a construction'),
  part('a decision procedure', 'sieve', 'iron', 'sieve', 'a test that ends on every string with yes or no', 'a sieve whose mesh of threes sorts each grain in one shake', 'miu.d2.sieve',
    'this sieve exists only because of an invariant; some systems admit no sieve at all'),
  part('listing the theorems', 'net', 'thread', 'sieve', 'a procedure that names every theorem in time but never a non-theorem', 'a net dragged through a pond', 'miu.d2.sieve',
    'a real net comes up empty sometimes; the listing never says that something is absent'),
  part('a decidable axiom test', 'gate', 'iron', 'axioms', 'every derivation starts with a line that can be checked', 'a gate at the threshold of a chain', 'miu.d2.gate',
    'a gate checks the first line only; the theorems behind it may still be undecidable'),
  part('derivations as hops', 'pebble', 'stone', 'stones', 'strings joined by one move, routes that merge', 'stepping stones across a brook', 'miu.d2.stones',
    'stones lie in a plane, but strings grow without limit and short targets need long detours'),
]);
const SHORT5 = allStrings(5).filter((s) => miu.derivable(s));
export const PROOFS = Object.freeze({
  'miu.d2.dial': P('1000 random moves from MI never set the count of I to a multiple of three; of 21 candidate properties, only that count passes all three checks (true of MI, kept by every rule on all strings up to 9 letters, false of MU)', () => {
    if (WALK.length !== 1001 || ZEROS) return { ok: false, cases: WALK.length, fault: 'the walk hit zero' };
    for (let k = 1; k < WALK.length; k += 1) if (WALK[k] !== miu.AXIOM && !miu.successors(WALK[k - 1]).some((m) => m.result === WALK[k])) return { ok: false, cases: k, fault: `move ${k}` };
    const pass = CANDIDATES.filter(([, t]) => Object.values(invariantChecks(t)).every(Boolean));
    return pass.length === 1 && pass[0][0] === SURVIVE[0] ? { ok: true, cases: 1000 + CANDIDATES.length } : { ok: false, cases: 1021, fault: `${pass.length} pass` };
  }),
  'miu.d2.sieve': P('over all 3,279 strings up to 7 letters the first-letter sieve never says no to a theorem, and the sieve of threes agrees with a search from MI on every one', () => every(allStrings(7), (s) => {
    const theorem = /^M[IU]*$/.test(s) ? Boolean(miu.search(miu.AXIOM, s, { maxLength: 16 })) : false;
    if (firstLetter(s) === 'no' && theorem) return 'first letter said no to a theorem';
    return (sieveOfThrees(s) === 'yes') === theorem || 'the threes disagree with the search';
  }), { cases: 3279, domain: 'every string over M, I, U of 1 to 7 letters' }),
  'miu.d2.gate': P('30 pq strings settle by backward steps in agreement with the rule x + y = z, each in at most 4 steps; backward from MUIU the ancestors grow longer at each of 5 depths', () => {
    const r = every(PQ, (s) => (pqBackward(s).theorem === pq.isTheorem(s) && pqBackward(s).steps <= 4) || 'backward and forward disagree');
    if (!r.ok) return r;
    const longer = ANC.every((a, i) => i === 0 || a.longest > ANC[i - 1].longest);
    return longer ? { ok: true, cases: PQ.length + ANC.length } : { ok: false, cases: 35, fault: 'ancestors did not grow' };
  }),
  'miu.d2.stones': P('every theorem up to 5 letters has a shortest derivation (among routes through strings of at most 16 letters) whose every hop is a rule and which first appears on that level; MIU has two routes within 3 steps; MUUIU needs 8 steps through a 9-letter string', () => {
    const lv = miu.layers(miu.AXIOM, 11, { maxLength: 16 }); const level = new Map(); lv.forEach((L, k) => L.forEach((s) => level.set(s, k)));
    const r = every(SHORT5, (s) => { const p = path(s); return (p && p.length - 1 === level.get(s) && p.every((x, i) => i === 0 || miu.successors(p[i - 1]).some((m) => m.result === x))) || 'not a shortest chain'; });
    if (!r.ok) return r;
    const ok = MUUIU.length - 1 === 8 && Math.max(...MUUIU.map((x) => x.length)) === 9 && miu.successors('MI').some((m) => m.result === 'MIU') && miu.successors('MIIII').some((m) => m.result === 'MIU');
    return ok ? { ok: true, cases: SHORT5.length + 2 } : { ok: false, cases: SHORT5.length + 2, fault: 'MIU or MUUIU' };
  }, { cases: allStrings(5).filter((s) => miu.derivable(s)).length + 2, domain: 'every theorem of 1 to 5 letters, plus the two named strings MIU and MUUIU' }),
});

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'The MU puzzle, Wikipedia, CC BY-SA 4.0',
  href: 'https://en.wikipedia.org/wiki/MU_puzzle',
  note: `A deep dive of episode 1. Captions are original; the dial, net, sieve, gate and stones are our own pictures; every count is computed (the long sample string is ${LONG}).`,
});

export const makeEpisode = ({ glyph, n } = {}) => makeDive({ glyph, n, play: PLAY, sets: SETS, credit: CREDIT, index: INDEX });

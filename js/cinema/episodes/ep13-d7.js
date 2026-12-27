/**
 * Episode 13, deep dive 7: "The oyster and the pearl" (plan s1.dv3; the Introduction's liar and its account of Gödel's
 * theorem). A brass hourglass turns itself over for ever: the liar has no value, while a Cretan's "every Cretan statement
 * is false" can rest at false once one honest Cretan speaks (every population of one to five checked). Four tablets hold
 * the usual responses. Then a shelf of numbered wax tablets and a brass press that seals, by a fixed rule, the tablets it
 * proves: one tablet, read through the code, says the press never seals it. The press halts there; the statement is true
 * and unsealed. The pearl (the theorem's short statement) sits in an oyster (its proof), and a new press grows a new
 * glowing tablet. Last, one tablet read twice: as arithmetic about a number, and through the code stamp as a fact about a
 * string; without the stamp the second reading is blank. Every verdict is computed below.
 */
import { withModels } from '../dive-kit.js';
import { build } from '../../core/cinema/timeline.js';
import { godel } from '../../core/geb/index.js';
import { makeDive, P, every, at, fade, span, textWidth } from './ep13-kit.js';
import { bar, post, phonedPlay } from './ep13-stand-i.js';

// ---- the liar, loops and the Cretan, exhaustively -------------------------------------------------------------------
/** Sentences that each say "sentence `of` is `value`": the assignments where every sentence is true exactly when it holds. */
const fits = (sents) => { const out = []; for (let m = 0; m < 2 ** sents.length; m += 1) { const v = sents.map((_, i) => Boolean((m >> i) & 1)); if (sents.every((s, i) => v[i] === (v[s.of] === s.value))) out.push(v); } return out; };
export const LIAR = [{ of: 0, value: false }];
export const LOOP = [{ of: 1, value: true }, { of: 0, value: false }];
/**
 * Epimenides among n Cretans: the others' statements have fixed truth values (honest[]), and his says "every Cretan
 * statement is false". It fits a value exactly when that value makes his claim true or false correctly; it can rest at
 * false precisely when some other Cretan is honest.
 */
export function cretan(honest) { const vals = []; for (const v of [true, false]) { const claim = !v && honest.every((h) => !h); if (claim === v) vals.push(v); } return vals; }
const POPULATIONS = (() => { const out = []; for (let n = 1; n <= 5; n += 1) for (let m = 0; m < 2 ** (n - 1); m += 1) out.push(Array.from({ length: n - 1 }, (_, i) => Boolean((m >> i) & 1))); return out; })();

// ---- the press, its tablets and the diagonal tablet ----------------------------------------------------------------
/**
 * Thirty tablets: arithmetic claims "a + b = c" (some true, some false) and, at the end, tablets that say "tablet d is
 * never sealed by press k". Press 0 seals by a fixed rule (it checks sums); press k + 1 is press k with the last diagonal
 * tablet added as an axiom. extension(k) -> { sealed, diagonal, trueUnsealed }.
 */
export const TABLETS = Object.freeze(Array.from({ length: 30 }, (_, i) => { const a = (i * 7) % 11; const b = (i * 5) % 9; const off = i % 4 === 3 ? 1 : 0; return Object.freeze({ id: i, a, b, c: a + b + off }); }));
export function extension(k) {
  const sealed = new Set(TABLETS.filter((t) => t.a + t.b === t.c).map((t) => t.id));
  const diags = [];
  for (let j = 0; j <= k; j += 1) { const d = 30 + j; diags.push(d); if (j < k) sealed.add(d); }
  const d = diags.at(-1); const says = !sealed.has(d);
  return { sealed, diagonal: d, trueUnsealed: says && !sealed.has(d), sound: TABLETS.every((t) => !sealed.has(t.id) || t.a + t.b === t.c) };
}

// ---- one tablet read twice: a number, and through the code a string -------------------------------------------------
export const STRINGS = Object.freeze(['0', 'S0', 'SS0', 'SSS0', 'SSSS0', 'S0=S0', '0=0', 'SS', 'S', '=0', 'SSSSSS0', '0+0', 'S0+S0', 'a', 'Sa', 'S(0)', '00', 'S0S', 'SSSSSSSS0', '(S0)', '~0=0', 'a=a', '0S', 'SSSSSSSSS0']);
/** Is the string a numeral (S…S0)? By the string, and by the number alone: every exponent but the last is S's code, the last is 0's. */
export const isNumeralString = (s) => /^S*0$/.test(s);
export const isNumeralNumber = (n) => { const e = godel.exponents(n); return e.at(-1) === godel.TNT_CODES[0] && e.slice(0, -1).every((x) => x === godel.TNT_CODES.S); };
const SHOWN = 'SS0'; const SHOWN_N = godel.encode([...SHOWN], godel.TNT_CODES);

// ---- sets --------------------------------------------------------------------------------------------------------
const HG = [-2.6, 0.4, 0];
/** The hourglass turns itself over every three seconds, for ever (the liar), as a function of time. */
const flip = (l) => { const k = Math.floor(l / 3); const u = span(l - 3 * k, 2.0, 2.9); return Math.PI * (k + u * u * (3 - 2 * u)); };
const rotZ = ([x, y, z], a, c) => [c[0] + (x - c[0]) * Math.cos(a) - (y - c[1]) * Math.sin(a), c[1] + (x - c[0]) * Math.sin(a) + (y - c[1]) * Math.cos(a), z];
const glass = (id, c, turning) => {
  const at0 = (p) => (turning ? (l) => rotZ(p, flip(l), c) : () => p);
  const capT = [c[0], c[1] + 1.25, c[2]]; const capB = [c[0], c[1] - 1.25, c[2]];
  const bulbs = [[c[0], c[1] + 0.6, c[2]], [c[0], c[1] - 0.6, c[2]]];
  const posts = [-1, 1].map((s) => [[c[0] + 0.72 * s, c[1] - 1.14, c[2]], [c[0] + 0.72 * s, c[1] + 1.14, c[2]]]); // posts end on the caps
  return [
    { id: `${id}b`, kind: 'spheres', material: 'glass', points: bulbs, radius: 0.55, n: 500, live: (l) => ({ points: bulbs.map((p) => at0(p)(l)) }) },
    ...[capT, capB].map((p, i) => ({ id: `${id}c${i}`, kind: 'bar', material: 'brass', a: [p[0] - 0.85, p[1], p[2]], b: [p[0] + 0.85, p[1], p[2]], thick: 0.11, n: 150, live: (l) => ({ a: at0([p[0] - 0.85, p[1], p[2]])(l), b: at0([p[0] + 0.85, p[1], p[2]])(l) }) })),
    ...posts.map(([a, b], i) => ({ id: `${id}p${i}`, kind: 'bar', material: 'brass', a, b, thick: 0.045, n: 120, live: (l) => ({ a: at0(a)(l), b: at0(b)(l) }) })),
    { id: `${id}sand`, kind: 'grains', material: 'sand', n: 450, k: 0.9, pts: (j, g) => (j < 120 ? [c[0] + (g(93) - 0.5) * 0.05, c[1] - 0.5 + j / 120, c[2] + 0.2] : [c[0] + (g(94) - 0.5) * 0.7 * (1 - g(95)), c[1] - 0.95 + 0.35 * g(95), c[2] + (g(96) - 0.5) * 0.4]) },
  ];
};
const sill = { id: 'sill', kind: 'slab', material: 'stone', channel: 1, pos: [0, -1.38, 0], size: [9, 0.3, 1.6], n: 700, k: 0.45 };
// What holds the liar's set up (ep13-stand-i.js): four thin legs under the sill (lowered so the turning glass clears it); the
// turning glass rides on a pivot pin from an upright behind it; the resting glass stands on two short feet; the honest Cretan on a peg.
const SILL_TOP = -1.23;
const sillLegs = [[-4.2, -0.55], [4.2, -0.55], [-4.2, 0.55], [4.2, 0.55]].map(([x, z], k) => post(`liar-sill-leg${k}`, [x, -1.53, z], { channel: 1 }));
const pivot = (id, c) => [bar(`${id}-pin`, [c[0], c[1], c[2] - 0.75], [c[0], c[1], c[2]]),
  bar(`${id}-upright`, [c[0], SILL_TOP, c[2] - 0.75], [c[0], c[1], c[2] - 0.75])];
const feet = (id, c) => [-1, 1].map((s, k) => bar(`${id}-foot${k ? 'R' : 'L'}`, [c[0] + 0.6 * s, c[1] - 1.25 - 0.11, c[2]], [c[0] + 0.6 * s, SILL_TOP, c[2]]));
const liarSet = [sill, ...sillLegs, ...glass('hgA', HG, true), ...pivot('liar-glassA', HG), ...glass('hgB', [2.4, 0.4, 0], false), ...feet('liar-glassB', [2.4, 0.4, 0]),
  { id: 'wA', kind: 'text', text: 'this statement is false', pos: [HG[0], 2.25, 0.3], height: 0.3, font: 'serif', material: 'chalk', channel: 3, n: 500 },
  { id: 'wB', kind: 'text', text: 'every Cretan statement is false', pos: [2.4, 2.25, 0.3], height: 0.3, font: 'serif', material: 'chalk', channel: 3, n: 600 },
  { id: 'honest', kind: 'spheres', material: 'gold', channel: 3, points: [[3.9, -0.8, 0.3]], radius: 0.2, n: 100 },
  bar('liar-honest-peg', [3.9, -1.0, 0.3], [3.9, SILL_TOP, 0.3], { channel: 3 }),
];
const RESP = ['neither', 'both', 'meaningless', 'ill-formed'];
const responseSet = [sill, ...sillLegs, ...glass('hgA', HG, true), ...pivot('liar-glassA', HG),
  ...[0.2, 2.6].flatMap((x, c) => [-0.7, 0.7].map((dx, k) => bar(`liar-resp${c}-rod${k ? 'R' : 'L'}`, [x + dx, 0.9, -0.126], [x + dx, SILL_TOP, -0.126]))),
  ...RESP.flatMap((r, i) => [
    { id: `r${i}`, kind: 'slab', material: 'wax', pos: [0.2 + (i % 2) * 2.4, 1.1 - Math.floor(i / 2) * 1.2, 0], size: [2.1, 0.85, 0.2], n: 260 },
    { id: `r${i}t`, kind: 'text', text: r, pos: [0.2 + (i % 2) * 2.4, 1.1 - Math.floor(i / 2) * 1.2, 0.2], height: 0.34, font: 'serif', material: 'rust', channel: 3, n: 260 },
  ]),
];

const SHELF = (i) => [-4.0 + i * 0.95, -0.6, -0.25 * i];
const NT = 10; const GLOW = 7;
const pressX = (l) => { const u = Math.min(1, span(l, 1.5, 11)); return SHELF(0)[0] + u * (SHELF(GLOW)[0] - SHELF(0)[0]); };
// What holds the shelf scene up (ep13-stand-i.js): four thin legs under the turned shelf, a post at each end of the rail
// standing on the shelf, and a pin that hangs the press from the rail (it rides along with the press).
const SH_C = [0.2, -1.25, -1.1]; const SH_A = Math.atan2(0.25, 0.95);
const onShelf = (u, w) => [SH_C[0] + u * Math.cos(SH_A) + w * Math.sin(SH_A), SH_C[2] - u * Math.sin(SH_A) + w * Math.cos(SH_A)];
const shelfLegs = [[-4.7, -0.32], [4.7, -0.32], [-4.7, 0.32], [4.7, 0.32]].map(([u, w], k) => { const [x, z] = onShelf(u, w); return post(`oyster-shelf-leg${k}`, [x, -1.35, z], { channel: 1 }); });
const RAIL_A = [SHELF(0)[0] - 0.5, 1.55, SHELF(0)[2]]; const RAIL_B = [SHELF(NT - 1)[0] + 0.5, 1.55, SHELF(NT - 1)[2]];
const railZ = (x) => RAIL_A[2] + ((RAIL_B[2] - RAIL_A[2]) * (x - RAIL_A[0])) / (RAIL_B[0] - RAIL_A[0]);
const pressZ = (x) => -0.25 * (x - SHELF(0)[0]) / 0.95 + 0.3;
const pressPin = (x) => ({ a: [x, 1.55, railZ(x) + 0.045], b: [x, 1.55, pressZ(x) - 0.105] });
const shelfSet = (second) => [
  ...shelfLegs, post('oyster-rail-postL', RAIL_A, { floorY: -1.15 }), post('oyster-rail-postR', RAIL_B, { floorY: -1.15 }),
  bar('oyster-press-pin', pressPin(SHELF(0)[0]).a, pressPin(SHELF(0)[0]).b, { live: (l) => pressPin(pressX(l)) }),
  { id: 'shelf', kind: 'slab', material: 'stone', channel: 1, pos: [0.2, -1.25, -1.1], rot: [0, Math.atan2(0.25, 0.95), 0], size: [10.6, 0.2, 1.0], n: 700, k: 0.45 },
  ...Array.from({ length: NT }, (_, i) => { const p = SHELF(i); return [
    { id: `tab${i}`, kind: 'slab', material: 'wax', pos: p, size: [0.75, 1.1, 0.14], n: 140, ...(i === GLOW ? { tint: second ? '#8fa8ff' : '#7f8ff0' } : {}) },
    { id: `num${i}`, kind: 'text', text: String(i === GLOW && second ? 31 : i === GLOW ? 30 : 20 + i), pos: [p[0], p[1] + 0.25, p[2] + 0.16], height: 0.3, material: 'rust', channel: 3, n: 60 },
  ]; }).flat(),
  { id: 'glow', kind: 'grains', material: 'ink', n: 500, k: 1.1, pts: (j, g) => { const p = SHELF(GLOW); return [p[0] + (g(97) - 0.5) * 1.0, p[1] + (g(98) - 0.5) * 1.4, p[2] + 0.12 + g(99) * 0.1]; } },
  { id: 'rail', kind: 'bar', material: 'brass', a: [SHELF(0)[0] - 0.5, 1.55, SHELF(0)[2]], b: [SHELF(NT - 1)[0] + 0.5, 1.55, SHELF(NT - 1)[2]], thick: 0.05, n: 300 },
  { id: 'press', kind: 'gear', material: 'brass', pos: [SHELF(0)[0], 1.3, SHELF(0)[2] + 0.3], radius: 0.45, teeth: 12, thick: 0.2, n: 300, live: (l) => { const x = pressX(l); const z = -0.25 * (x - SHELF(0)[0]) / 0.95; return { pos: [x, 1.3, z + 0.3], angle: -x * 2 }; } },
  { id: 'ram', kind: 'bar', material: 'brass', a: [SHELF(0)[0], 0.85, SHELF(0)[2] + 0.3], b: [SHELF(0)[0], 0.3, SHELF(0)[2] + 0.3], thick: 0.06, n: 120, live: (l) => { const x = pressX(l); const z = -0.25 * (x - SHELF(0)[0]) / 0.95 + 0.3; const dip = l < 11 ? 0.25 * Math.max(0, Math.sin(Math.PI * ((x - SHELF(0)[0]) / 0.95))) : 0.05 * Math.sin(l * 25) * Math.exp(-(l - 11)); return { a: [x, 0.85, z], b: [x, 0.3 - dip, z] }; } },
  ...Array.from({ length: GLOW }, (_, i) => { const p = SHELF(i); const ok = TABLETS[i].a + TABLETS[i].b === TABLETS[i].c; return ok ? { id: `seal${i}`, kind: 'disc', material: 'gold', pos: [p[0], p[1] - 0.25, p[2] + 0.105], radius: 0.18, thick: 0.06, n: 40, win: [1.8 + i * 1.3, 2.4 + i * 1.3] } : null; }).filter(Boolean),
];
const pearlSet = [
  { id: 'shellA', kind: 'bowl', material: 'gold', pos: [0, 0.2, 0], radius: 1.4, depth: 0.5, n: 600 },
  { id: 'shellB', kind: 'disc', material: 'gold', pos: [0, 1.0, -0.9], rot: [-1.0, 0, 0], radius: 1.4, thick: 0.1, n: 500 },
  { id: 'pearl', kind: 'spheres', material: 'glass', channel: 3, points: [[0, 0.5, 0]], radius: 0.42, n: 200 },
  ...[0, 1, 2].map((k) => { const a = (k / 3) * Math.PI * 2 + 0.5; return post(`oyster-shell-leg${k}`, [0.7 * Math.cos(a), -0.233, 0.7 * Math.sin(a)]); }),
  bar('oyster-shell-prop', [0, 0.2, -1.4], [0, 1.26, -1.4]),
  bar('oyster-pearl-pin', [0, 0.08, 0], [0, -0.3, 0], { channel: 3 }),
  { id: 'loop', float: 'a drawn sign for the loop inside the proof, not an object in the room', kind: 'tubes', material: 'thread', paths: [Array.from({ length: 21 }, (_, i) => { const a = (i / 20) * Math.PI * 2; return [3.0 + 0.9 * Math.cos(a), 0.4 + 0.6 * Math.sin(a), 0]; })], thick: 0.04, n: 300 },
];
const readSet = (stamped) => [
  { id: 'tab', kind: 'slab', material: 'wax', pos: [-1.6, 0.3, 0], size: [3.0, 3.4, 0.25], n: 700, tint: '#7f8ff0' },
  ...[-1, 1].map((s, k) => post(`tablets-tab-leg${k ? 'R' : 'L'}`, [-1.6 + 1.02 * s, -1.1, -0.151])),
  { id: 'n', kind: 'text', text: String(SHOWN_N), pos: [-1.6, 0.9, 0.24], height: 0.9, material: 'rust', channel: 3, n: 300 },
  { id: 'arith', kind: 'text', text: '= 2²·3²·5¹', pos: [-1.6, -0.3, 0.24], height: 0.4, material: 'rust', channel: 3, n: 300 },
  ...(stamped ? [
    { id: 'key', kind: 'disc', material: 'iron', pos: [2.0, 1.4, 0], radius: 0.7, thick: 0.2, n: 400 },
    bar('tablets-key-arm', [2.705, 1.4, 0], [3.8, 1.4, 0]), post('tablets-key-post', [3.8, 1.4, 0]),
    { id: 'keyt', kind: 'text', text: 'code', pos: [2.0, 1.4, 0.16], height: 0.34, font: 'serif', material: 'gold', channel: 3, n: 160 },
    { id: 'str', kind: 'text', text: `"${SHOWN}" is a numeral`, pos: [2.0, -0.5, 0.2], height: 0.36, font: 'serif', material: 'gold', channel: 3, n: 500 },
  ] : []),
];

const SETS = { dust: [], 'liar:glass': liarSet, 'liar:resp': responseSet, 'shelf:one': shelfSet(false), 'shelf:pearl': pearlSet, 'shelf:two': shelfSet(true), 'read:plain': readSet(false), 'read:stamp': readSet(true) };

// ---- screenplay ---------------------------------------------------------------------------------------------------
// what a phone shows at each caption: [arrives at, look, span] (js/core/cinema/phone.js; ep07-stand.js phonedPlay)
const PHONE = Object.freeze({
  liar: [[0, [-2.6, 0.5, 0], 4.2], [17.0, [0.3, 0.2, 0], 9.4], [23.0, [1.4, 0.5, 0], 5.0], [27.8, [-1.2, -0.2, 0], 5.0]],
  oyster: [[0, [0.3, 0.1, -1.4], 9.7], [6.8, [2.7, 0, -1.4], 5.0], [22.8, [1.0, 0.6, 0], 6.0], [29.0, [0.3, -0.2, -1.4], 9.7]],
  tablets: [[0, [-1.6, 0.3, 0], 3.8], [6.4, [-0.4, 0.3, 0], 6.8], [12.4, [0.45, 0.3, 0], 7.6]],
});
export const PLAY = Object.freeze(phonedPlay({
  id: 'ep13d7',
  title: 'The oyster and the pearl',
  scenes: [
    {
      id: 'liar', dur: 32, title: 'A glass that never rests',
      beats: [
        { at: 0.6, say: 'Suppose "this statement is false" is true. Then it is false.' },
        { at: 5.8, say: 'Suppose it is false. Then what it says holds: it is true.' },
        { at: 11.0, say: 'The glass turns itself over for ever: a one-step strange loop.' },
        { at: 16.2, say: 'The Cretan\'s claim can rest at false, once one honest Cretan speaks.' },
        { at: 21.6, say: 'Ways out: neither value, both, meaningless, or not well formed.' },
        { at: 27.0, say: 'Gödel kept the loop and changed what the sentence says.' },
      ],
      camera: [at(0, [-1.2, 1.4, 9], [-2.2, 0.5, 0], 6.4), at(14, [0.2, 1.0, 10.6], [0, 0.4, 0], 9.2), at(32, [0.6, 0.8, 10.6], [0.4, 0.3, 0], 9.2)],
      shots: [{ at: 0, key: 'dust', dur: 0 }, { at: 0.4, key: 'liar:glass', dur: 3.6, lift: 0.8, stagger: 0.6 }, { at: 21.2, key: 'liar:resp', dur: 1.8, lift: 0.4, stagger: 0.3 }],
    },
    {
      id: 'oyster', dur: 34, title: 'The press stops',
      beats: [
        { at: 0.4, say: 'Numbered tablets on a shelf; a press seals the ones its rules prove.' },
        { at: 6.0, say: 'One tablet, decoded, says: the press never seals tablet 30.' },
        { at: 11.6, say: 'If it sealed it, a sealed tablet would lie. A truthful press halts.' },
        { at: 16.8, say: 'So the tablet is true and unsealed: provability falls short of truth.' },
        { at: 22.0, say: 'The pearl is that short statement; the oyster is the loop inside its proof.' },
        { at: 28.0, say: 'Seal tablet 30 by fiat: the new press has its own glowing tablet.' },
      ],
      camera: [at(2.5, [0, 1.6, 10.4], [0.2, 0, -1.6], 9.8), at(12, [2.4, 1.2, 8], [2.4, 0, -1.4], 6.8), at(18, [2.0, 1.2, 8.4], [2.2, 0, -1.4], 6.8), at(23, [0, 1.2, 8.6], [0.6, 0.6, 0], 7.6), at(34, [0.6, 1.6, 10.4], [0.4, 0, -1.6], 9.8)],
      shots: [{ at: 0.3, key: 'shelf:one', dur: 3.2, lift: 0.8, stagger: 0.5 }, { at: 21.6, key: 'shelf:pearl', dur: 2.0, lift: 0.5, stagger: 0.4 }, { at: 27.6, key: 'shelf:two', dur: 2.0, lift: 0.4, stagger: 0.3 }],
    },
    {
      id: 'tablets', dur: 28, title: 'One tablet, two readings',
      beats: [
        { at: 0.4, say: 'Arithmetic speaks of numbers, never of statements. Or does it?' },
        { at: 5.6, say: 'This tablet says 180 = 2²·3²·5¹: plain arithmetic.' },
        { at: 11.0, say: 'With the code stamp, the same number names a string: SS0.' },
        { at: 16.2, say: 'Facts about strings become facts about their numbers, exactly.' },
        { at: 21.6, say: 'Conceiving this was the hard part; building it came after.' },
      ],
      camera: [at(2.5, [-0.8, 0.8, 9], [-1.2, 0.4, 0], 6.6), at(12, [0.4, 0.6, 9.6], [0.2, 0.4, 0], 8), at(28, [0.6, 0.8, 9.4], [0.2, 0.3, 0], 8)],
      shots: [{ at: 0.3, key: 'read:plain', dur: 3.2, lift: 0.8, stagger: 0.5 }, { at: 10.8, key: 'read:stamp', dur: 1.8, lift: 0.4, stagger: 0.3 }],
    },
  ],
}, PHONE));

// ---- labels ------------------------------------------------------------------------------------------------------
function labelsAt(scene, local, L) {
  const end = (a, b) => fade(local, a, b, scene.dur - 0.8, scene.dur);
  if (scene.id === 'liar') {
    L('fitL', `liar: values that fit ${fits(LIAR).length} of 2`, [HG[0], -1.9, 0.6], { tone: 'ember', alpha: fade(local, 6.4, 7.2, 21.0, 21.4) });
    L('fitLoop', `"B is true" / "A is false": ${fits(LOOP).length} of 4 fit`, [HG[0], -2.4, 0.6], { tone: 'ember', size: 'sm', alpha: fade(local, 11.4, 12.2, 21.0, 21.4) });
    const rest = POPULATIONS.filter((h) => cretan(h).length === 1 && cretan(h)[0] === false); const honestSome = POPULATIONS.filter((h) => h.some(Boolean));
    L('cretan', `rests at false in ${rest.length} of ${POPULATIONS.length} populations:\nexactly those with an honest Cretan (${honestSome.length})`, [2.4, -1.95, 0.6], { tone: 'gold', alpha: fade(local, 16.6, 17.4, 21.0, 21.4) });
    L('brk', 'sand takes time to turn; the contradiction is all at once', [0, -2.6, 0.6], { tone: 'dim', size: 'sm', alpha: end(27.4, 28.2) });
  }
  if (scene.id === 'oyster') {
    const e = extension(0);
    L('rule', 'the rule: check a + b = c', [SHELF(1)[0], 2.2, SHELF(1)[2]], { tone: 'light', alpha: fade(local, 1.4, 2.2, 6.0, 6.4) });
    L('says', `tablet ${e.diagonal}, decoded: "the press never seals tablet ${e.diagonal}"`, [SHELF(GLOW)[0], 1.0, SHELF(GLOW)[2] + 0.4], { tone: 'thread', alpha: fade(local, 6.4, 7.2, 21.2, 21.6) });
    L('halt', `sealed: ${e.sealed.has(e.diagonal) ? 'yes' : 'no'} · what it says: ${e.trueUnsealed ? 'true' : 'false'}`, [SHELF(GLOW)[0], -1.8, SHELF(GLOW)[2] + 0.4], { tone: 'gold', alpha: fade(local, 12.2, 13.0, 21.2, 21.6) });
    L('pearl', 'every consistent axiom system for number theory\nleaves some statement undecided (our paraphrase)', [0, 2.4, 0], { tone: 'light', alpha: fade(local, 22.4, 23.2, 27.2, 27.6) });
    L('oy', 'the loop lives in the proof', [3.0, -0.6, 0], { tone: 'dim', size: 'sm', alpha: fade(local, 23.6, 24.4, 27.2, 27.6) });
    const ok = Array.from({ length: 20 }, (_, k) => extension(k)).every((x) => x.trueUnsealed && x.sound);
    L('next', `20 presses, each with a new glowing tablet: ${ok ? 'true and unsealed every time' : 'fails'}`, [SHELF(4)[0], 2.2, SHELF(4)[2]], { tone: 'gold', alpha: end(28.6, 29.4) });
    L('brk', 'a real formula cannot hold its own number: Gödel uses a substitution trick (Chapter XIV)', [SHELF(4)[0], -2.4, SHELF(4)[2]], { tone: 'dim', size: 'sm', alpha: end(29.4, 30.2) });
  }
  if (scene.id === 'tablets') {
    L('blank', 'second reading: —', [2.0, 0.6, 0.3], { tone: 'dim', alpha: fade(local, 6.0, 6.8, 10.6, 11.0) });
    const agree = STRINGS.filter((s) => isNumeralString(s) === isNumeralNumber(godel.encode([...s], godel.TNT_CODES))).length;
    L('agree', `"is a numeral", on the string and on its number:\nagree on ${agree} of ${STRINGS.length} strings`, [2.0, -1.35, 0.3], { tone: 'gold', alpha: end(16.6, 17.4) });
  }
}

// ---- cast and proofs ---------------------------------------------------------------------------------------------
const part = (stands, anchor, material, scene, idea, thing, proof, breaks) => Object.freeze({ stands, anchor, material, scene, maps: Object.freeze([Object.freeze({ idea, thing })]), proof, breaks });
export const CAST = Object.freeze([
  part('the liar', 'hall of mirrors', 'brass', 'liar', 'true leads to false and false to true, with no resting value', 'an hourglass that turns itself over each time it runs out', 'oyster.liar',
    'sand takes time to turn; the contradiction is all at once'),
  part('the system\'s proofs', 'rubber stamp', 'brass', 'oyster', 'a fixed rule seals the proved tablets, and one tablet says it is never sealed', 'a press that walks the shelf and halts at one tablet', 'oyster.press',
    'a real formula cannot hold its own number; Gödel reaches it by substitution'),
  part('the theorem and its proof', 'glass', 'glass', 'oyster', 'the short statement hides the loop that proves it', 'a pearl inside an oyster', 'oyster.press',
    'a pearl can be taken out whole; the statement means little without its proof'),
  part('a number read as a statement', 'mirror', 'wax', 'tablets', 'one number reads as arithmetic and, through the code, as a fact about a string', 'a tablet whose inscription shows two faces', 'oyster.code',
    'a mirror shows what is there; the second reading needs the code stamp'),
]);

export const PROOFS = Object.freeze({
  'oyster.liar': P('the liar fits no value, the two-sentence loop fits none, and among all 31 populations of one to five Cretans the claim rests at false exactly when another Cretan is honest', () => {
    if (fits(LIAR).length !== 0 || fits(LOOP).length !== 0) return { ok: false, cases: 6, fault: 'a loop fits' };
    const r = every(POPULATIONS, (h) => { const v = cretan(h); return (h.some(Boolean) ? v.length === 1 && v[0] === false : v.length === 0) || `fits ${v}`; });
    return r.ok ? { ok: true, cases: r.cases + 6 } : r;
  }, { cases: 37, domain: 'the 2 values of the liar, the 4 of the two-sentence loop, and the 31 truth patterns of one to five Cretans' }),
  'oyster.press': P('for 20 successive presses, each seals only true sums, never seals its own diagonal tablet (so what that tablet says is true), and the next press has a new one', () => every(Array.from({ length: 20 }, (_, k) => k), (k) => {
    const e = extension(k); const f = extension(k + 1);
    return (e.sound && e.trueUnsealed && f.sealed.has(e.diagonal) && f.diagonal !== e.diagonal) || 'the press seals its diagonal';
  })),
  'oyster.code': P('for 24 strings, prime-power coding and decoding give the string back, and "is a numeral" tested on the number alone agrees with the test on the string', () => every(STRINGS, (s) => {
    const n = godel.encode([...s], godel.TNT_CODES);
    return (godel.decode(n, godel.TNT_CODES).join('') === s && isNumeralNumber(n) === isNumeralString(s)) || 'disagrees';
  })),
});

const BUILT = build(PLAY);
export const INDEX = Object.freeze(BUILT.scenes.flatMap((s) => s.beats.filter((b) => b.concept).map((b) => Object.freeze({ concept: b.concept, t: Math.round((s.start + b.at) * 100) / 100, scene: s.id }))));
export const CREDIT = Object.freeze({
  text: 'Liar paradox; Gödel\'s incompleteness theorems, Wikipedia, CC BY-SA 4.0',
  href: 'https://en.wikipedia.org/wiki/Liar_paradox',
  note: 'A deep dive of episode 13. Captions are original; the loops, the Cretan populations, the presses and their tablets, and the two readings of a number are computed.',
});

const filmOf = ({ glyph, n } = {}) => makeDive({ glyph, n, play: PLAY, sets: SETS, labelsAt, credit: CREDIT, index: INDEX });
void textWidth;

// Our own models, said in the frame by the kit's model badge (docs/rebuild/geb-study/phase4/audit.md, section 7).
export const MODELS = Object.freeze({
  liar: "our toy Cretan populations",
  oyster: "our toy press, built never to seal tablet 30",
  tablets: "our prime-power code, not the book's codons",
});
export const makeEpisode = (o) => withModels(filmOf(o), MODELS);

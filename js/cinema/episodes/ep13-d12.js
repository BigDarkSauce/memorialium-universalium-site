/**
 * Episode 13, deep dive 12: "The mould, the tray and the mill" (plan s5.dv2, docs/rebuild/geb-study/coverage/s5.json;
 * Chapter XV, sections 6 to 8, in our words). It branches from the diagonal table. A brass mould casts identical keys onto
 * an iron ring, G, G′, G″ (the schema Gω); calipers measure the mould and the reading is cast into a dark lock no key on
 * the ring opens (Gω+1). A tray of digit rows has its diagonal recoloured one up; the new row is slotted in and a new
 * diagonal appears (the book's own worked digits, recomputed). A mill turns only with three gates up (express, represent,
 * recognise by rule); its hammer splits its own beam, and a small lump glows past a critical size. All counts are computed
 * (js/core/geb/incompleteness-cinema.js); the Presburger check is the one episode 13's ninth dive uses.
 */
import { withModels } from '../dive-kit.js';
import { span } from '../../core/cinema/timeline.js';
import { ladderName, ladderSentence, sentenceOf, OMEGA_SYSTEM, isOmegaAxiom, instanceText, instanceNumber, diagonalDigits, differsFromAll, millTable } from '../../core/geb/incompleteness-cinema.js';
import { ADDITION, byRule, bySearch } from './ep13-d9.js';
import { makeDive, indexOf, part, P, fail } from '../dive-kit.js';
import { rod, under, strut, phonedPlay } from './ep13-stand-i.js';

const V = (at, pos, look, s = 7.0) => ({ at, pos, look, span: s });
const up = (local, a, b) => span(local, a, b);
const ease = (u) => u * u * (3 - 2 * u);

// ---- computed ---------------------------------------------------------------------------------------------------------
/** Twenty rows of digits: the book's four worked rows first (π − 3, e − 2, √2 − 1, Euler's γ), then rows of our own. */
const FIRST = ['1415926535', '7182818284', '4142135623', '5772156649'];
export const ROWS = Object.freeze([...FIRST, ...Array.from({ length: 16 }, (_, i) => Array.from({ length: 20 }, (_, j) => String((i * 7 + j * j * 3 + 5 * i * j + 1) % 10)).join(''))].map((r) => [...r.padEnd(20, '0')].map(Number)));
/** Insert the diagonal at the top, k times: the lists L, L+d, L+d+d′ … */
export function rounds(rows, k) { const out = [rows]; for (let i = 0; i < k; i += 1) { const L = out.at(-1); const d = diagonalDigits(L.slice(0, 20)); out.push([[...d, ...L[0].slice(d.length)], ...L]); } return out; }
const R3 = rounds(ROWS, 3);
const dOf = (L) => diagonalDigits(L.slice(0, 20));
const NOT_SCHEMA = Object.freeze([sentenceOf(OMEGA_SYSTEM), sentenceOf('TNT+Gω+Gω+1'), sentenceOf('PA'), 'G', 'G′', 'TNT', ...Array.from({ length: 14 }, (_, k) => `${ladderSentence(k)}x`)]);
const MILL = millTable(); const CYCLE = [...MILL].reverse();

// ---- the mould and the ring --------------------------------------------------------------------------------------------
const RING_C = [0.6, -0.35, 0]; const RING_R = [2.1, 0.55];
const ringAt = (a) => [RING_C[0] + RING_R[0] * Math.cos(a), RING_C[1] + 0.12 * Math.sin(a), RING_C[2] + RING_R[1] * Math.sin(a)];
const RING = Array.from({ length: 49 }, (_, i) => ringAt((i / 48) * Math.PI * 2));
const KEYS = 7; const keyA = (k) => Math.PI * (0.88 - k * 0.127);
const keyIn = (local, k) => ease(up(local, 4.0 + k * 1.1, 5.0 + k * 1.1));
const MOULD = [-1.9, 1.6, 0];
const key = (id, base, drop, alpha) => {
  // a key leaves the mould below its spout and hangs on the ring once it lands; in flight it falls freely
  const top = [base[0], base[1] + 0.04, base[2]]; const p = [top[0] + (MOULD[0] - top[0]) * (1 - drop), top[1] + (MOULD[1] - 0.57 - top[1]) * (1 - drop), top[2] * drop];
  const fall = drop < 1 ? { float: 'a key falling from the spout onto the ring' } : {};
  return [
    { id: `${id}bow`, kind: 'disc', material: 'gold', channel: 2, pos: [p[0], p[1] - 0.14, p[2]], radius: 0.11, thick: 0.04, alpha, g: 30, ...fall },
    { id: `${id}sh`, kind: 'bar', material: 'gold', channel: 2, a: [p[0], p[1] - 0.24, p[2]], b: [p[0], p[1] - 0.72, p[2]], thick: 0.03, alpha, g: 30, ...fall },
    { id: `${id}bit`, kind: 'slab', material: 'gold', channel: 2, pos: [p[0] + 0.07, p[1] - 0.64, p[2]], size: [0.1, 0.12, 0.03], alpha, g: 20, ...fall },
  ];
};

// ---- the tray ----------------------------------------------------------------------------------------------------------
const SHOW = 6; const EM = 0.3 * 0.6; const X0 = -0.85; const ROW_Y = (r) => 1.45 - r * 0.42;
const roundAt = (local) => (local < 12.4 ? 0 : local < 18.4 ? 1 : 2);

// ---- the mill ------------------------------------------------------------------------------------------------------------
const GATE_X = [-1.9, -0.4, 1.1]; const GATE_NAMES = ['express', 'represent', 'by rule'];
const settingAt = (local) => (local < 5.6 ? MILL[MILL.length - 1] : local < 16.4 ? CYCLE[Math.min(7, Math.floor((local - 5.6) / 1.35))] : MILL[0]);
const WHEEL = [-0.4, -1.05, -0.2];

// what a phone shows at each caption: [arrives at, look, span] (js/core/cinema/phone.js; ep07-stand.js phonedPlay)
const PHONE = Object.freeze({
  mould: [[0, [0.2, 0.4, 0], 5.8], [11.9, [0.4, 0.3, 0], 3.8], [22.8, [0.2, 0.4, 0], 5.8]],
  tray: [[0, [0, 0.2, 0], 4.4]],
  mill: [[0, [0.1, 0.3, 0], 6.0]],
});
export const PLAY = Object.freeze(phonedPlay({
  id: 'ep13d12',
  title: 'The mould, the tray and the mill',
  scenes: [
    {
      id: 'mould', dur: 38, title: 'The mould and the lock',
      beats: [
        { at: 0.4, say: 'All the G\'s are made one way, so cast them from one mould.' },
        { at: 5.8, say: 'A schema is a pattern with a slot: Gω casts G, G′, G″…' },
        { at: 11.2, say: 'Their numbers follow one pattern too: 7, 71, 711, 7111.' },
        { at: 16.6, say: 'So OMEGA-AXIOM is a formula, and TNT+Gω has an uncle of its own.' },
        { at: 22.0, say: 'Measure the mould, cast the reading: a lock no ring key opens.' },
        { at: 27.4, say: 'Gω+1 speaks of TNT+Gω, a system the mould never foresaw.' },
        { at: 32.4, say: 'Record Player Omega falls the same way. Then ω+2, ω·2, ω²…' },
      ],
      camera: [V(3, [0, 2.6, 9.2], [-0.2, 0.2, 0], 7.0), V(12, [1.2, 2.8, 7.6], [0.6, -0.5, 0], 6.4), V(24, [0.4, 2.2, 9.0], [0.2, 0.2, 0], 7.0), V(38, [-0.4, 2.4, 9.4], [0, 0.1, 0], 7.2)],
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 22.2, dur: 1.4, lift: 0.4 }, { at: 32.6, dur: 1.2, lift: 0.3 }],
    },
    {
      id: 'tray', dur: 38, title: 'The tray of digits',
      beats: [
        { at: 0.4, say: 'A tray of rows: an explicit list of numbers between 0 and 1.' },
        { at: 5.8, say: 'Recolour the diagonal: each digit one up, 8 and 9 become 1.' },
        { at: 11.2, say: 'The new row d differs from row n at digit n. Slot it in.' },
        { at: 16.6, say: 'The new list has its own diagonal, d′. Any placement fails again.' },
        { at: 22.0, say: 'Explicitness is the downfall, not this particular list.' },
        { at: 27.4, say: 'Reals, programs, sentences: a list, its diagonal, the missing one.' },
        { at: 32.6, say: 'Only G also says of itself that it is missing.' },
      ],
      camera: [V(3, [0, 1.4, 8.8], [0, 0.3, 0], 6.4), V(14, [0, 1.0, 8.2], [0, 0.6, 0], 6.0), V(26, [0, 0.8, 9.2], [0, 0.0, 0], 6.8), V(38, [0, 0.6, 9.6], [0, -0.2, 0], 7.0)],
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 12.4, dur: 1.2, lift: 0.3 }, { at: 18.4, dur: 1.2, lift: 0.3 }],
    },
    {
      id: 'mill', dur: 38, title: 'Three gates and a critical mass',
      beats: [
        { at: 0.4, say: 'Gödel\'s method needs three gates open at once.' },
        { at: 5.6, say: 'Express number statements; represent recursive relations; recognise axioms by rule.' },
        { at: 11.0, say: 'Shut one: a refrigerator, a low-fidelity phonograph, a drawing board.' },
        { at: 16.4, say: 'All three, and consistent: the wheel turns and splits its own beam.' },
        { at: 21.8, say: 'Addition alone passes the rule gate, fails the first: it is complete.' },
        { at: 27.2, say: 'A critical mass: richness itself brings self-reference.' },
        { at: 32.4, say: 'Yet nothing explodes. The system loses no theorem.' },
      ],
      camera: [V(3, [0, 1.0, 10.2], [0, 0.45, 0], 7.4), V(16, [-1.0, 0.4, 9.0], [-0.4, 0.0, 0], 6.8), V(26, [1.2, 0.8, 9.4], [0.6, 0.3, 0], 7.0), V(38, [0, 1.0, 10.2], [0, 0.4, 0], 7.4)],
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 27.4, dur: 1.4, lift: 0.4 }],
    },
  ],
}, PHONE));

const SETS = {
  mould: {
    layout: (local) => {
      const lock = up(local, 22.6, 23.6); const crack = up(local, 32.8, 33.6);
      const out = [
        { id: 'mould', kind: 'slab', material: 'brass', channel: 2, pos: MOULD, size: [1.1, 0.7, 0.6], g: 200 },
        { id: 'spout', kind: 'bar', material: 'brass', channel: 2, a: [MOULD[0], MOULD[1] - 0.35, 0], b: [MOULD[0], MOULD[1] - 0.6, 0], thick: 0.08, g: 40 },
        { id: 'ring', kind: 'tubes', material: 'iron', channel: 1, paths: [RING], thick: 0.05, g: 400 },
        { id: 'post', kind: 'bar', material: 'iron', channel: 1, a: [RING_C[0] - RING_R[0], -0.35, 0], b: [RING_C[0] - RING_R[0], -2.0, 0], thick: 0.05, g: 40 },
        { id: 'post2', kind: 'bar', material: 'iron', channel: 1, a: [RING_C[0] + RING_R[0], -0.35, 0], b: [RING_C[0] + RING_R[0], -2.0, 0], thick: 0.05, g: 40 },
        { id: 'cal1', kind: 'bar', material: 'brass', channel: 3, a: [MOULD[0] - 0.75, MOULD[1] + 0.6, 0.35], b: [MOULD[0] - 0.55, MOULD[1] - 0.45, 0.35], thick: 0.025, from: 1, g: 40 },
        { id: 'cal2', kind: 'bar', material: 'brass', channel: 3, a: [MOULD[0] + 0.75, MOULD[1] + 0.6, 0.35], b: [MOULD[0] + 0.55, MOULD[1] - 0.45, 0.35], thick: 0.025, from: 1, g: 40 },
        { id: 'cal3', kind: 'bar', material: 'brass', channel: 3, a: [MOULD[0] - 0.75, MOULD[1] + 0.6, 0.35], b: [MOULD[0] + 0.75, MOULD[1] + 0.6, 0.35], thick: 0.025, from: 1, g: 40 },
        { id: 'lock', kind: 'slab', material: 'iron', channel: 3, tint: '#3a3f48', pos: [1.9, 1.55, 0.1], size: [1.5, 1.0, 0.4], alpha: lock, from: 1, g: 200 },
        { id: 'lockt', kind: 'text', text: 'Gω+1', font: 'serif', height: 0.34, material: 'gold', channel: 3, pos: [1.9, 1.7, 0.4], alpha: lock, from: 1, g: 300 },
        { id: 'hole', kind: 'slab', material: 'stone', channel: 3, tint: '#0c0c10', pos: [1.9, 1.28, 0.31], size: [0.1, 0.28, 0.02], alpha: lock, from: 1, g: 20 },
        { id: 'player', kind: 'disc', material: 'wax', channel: 2, tint: crack > 0 ? '#5a2a1c' : undefined, pos: [RING_C[0], -1.75, 0.6], radius: 0.65, thick: 0.06, rot: [-Math.PI / 2 + 0.3, 0, crack * 0.3], g: 160 },
        { id: 'omega', kind: 'text', text: 'Ω', font: 'serif', height: 0.3, material: 'gold', channel: 3, pos: [RING_C[0], -1.55, 0.95], alpha: 1 - crack, g: 120 },
        { id: 'shards', kind: 'cloud', material: 'ash', body: false, from: 2, g: 300, k: 0.6, points: (j) => { const a = j * 2.4; const r = 0.5 + 0.6 * ((j * 0.618) % 1); return [RING_C[0] + r * Math.cos(a), -1.9 + 0.1 * ((j * 0.754) % 1), 0.6 + r * Math.sin(a) * 0.6]; } },
        { id: 'pour', kind: 'cloud', material: 'ember', body: false, to: 1, g: 260, k: 1.2, points: (j, count) => { const u = j / count; return [MOULD[0] + 0.04 * Math.sin(j), MOULD[1] - 0.65 - u * 0.5, 0.04 * Math.cos(j)]; } },
      ];
      for (let k = 0; k < KEYS; k += 1) out.push(...key(`k${k}`, ringAt(keyA(k)), keyIn(local, k), keyIn(local, k) > 0 ? 1 : 0));
      // what holds the mould and the lock up (ep13-stand-i.js): thin rods behind them, down to the floor
      const of = (id) => out.find((q) => q.id === id);
      return [...out, ...under('mould-block', of('mould'), { back: true }), ...under('mould-lock', of('lock'), { back: true })];
    },
    labels: (local, end) => {
      const out = [];
      for (let k = 0; k < 4; k += 1) { const p = ringAt(keyA(k)); out.push({ id: `kn${k}`, text: `${ladderName(k)}: ${instanceNumber(k)}`, at: [p[0], p[1] - 1.0 - (k === 0 ? 0.25 : k % 2 ? -0.15 : 0), p[2] + 0.3], tone: 'gold', size: 'xs', alpha: up(local, 11.4 + k * 0.5, 12.0 + k * 0.5) * (1 - up(local, 21.6, 22.2)) }); }
      out.push({ id: 'ring', text: '… G(n), for every n', at: [RING_C[0] + 1.2, 0.25, 0.5], tone: 'light', size: 'xs', alpha: up(local, 6.4, 7.0) * (1 - up(local, 21.6, 22.2)) });
      out.push({ id: 'pat', text: 'N(n+1) = 10·N(n) + 1', at: [0.4, 2.3, 0], tone: 'light', size: 'xs', alpha: up(local, 12.6, 13.2) * (1 - up(local, 16.4, 17.0)) });
      out.push({ id: 'oa', text: `OMEGA-AXIOM: 40 strings, ${40 - NOT_SCHEMA.length} yes`, at: [0.4, 2.3, 0], tone: 'gold', size: 'xs', alpha: up(local, 17.0, 17.6) * (1 - up(local, 21.6, 22.2)) });
      out.push({ id: 'none', text: `no key G…${ladderName(19)} opens it`, at: [1.9, 0.75, 0.4], tone: 'ember', size: 'xs', alpha: up(local, 27.8, 28.4) * (1 - up(local, 32.2, 32.8)) });
      out.push({ id: 'ord', text: 'ω+1 · ω+2 · … · ω·2 · … · ω²', at: [0.4, 2.3, 0], tone: 'light', size: 'xs', alpha: up(local, 33.6, 34.2) * end(0) });
      return out;
    },
  },
  tray: {
    layout: (local) => {
      const r = roundAt(local); const L = R3[r]; const d = dOf(L); const lit = up(local, 6.0, 7.4);
      const out = [
        { id: 'tray', kind: 'slab', material: 'stone', channel: 1, tint: '#5a4030', pos: [0, ROW_Y(2.5), -0.12], size: [3.6, 2.9, 0.12], g: 400 },
        { id: 'rim', kind: 'slab', material: 'stone', channel: 1, tint: '#3e2a1e', pos: [0, ROW_Y(2.5) - 1.5, 0.0], size: [3.8, 0.12, 0.3], g: 100 },
        { id: 'sand', kind: 'cloud', material: 'sand', body: false, g: 600, k: 0.5, points: (j) => [X0 - 0.2 + ((j * 0.618) % 1) * 3.1, ROW_Y(5) - 0.35 + ((j * 0.754) % 1) * 0.15, 0.0] },
        ...under('tray-rim', { id: 'rim', kind: 'slab', channel: 1, pos: [0, ROW_Y(2.5) - 1.5, 0.0], size: [3.8, 0.12, 0.3] }, { spread: 0.46 }),
        { id: 'dnew', kind: 'text', text: `0.${d.slice(0, 6).join('')}…`, font: 'mono', height: 0.3, align: 'left', material: 'gold', channel: 3, pos: [X0, ROW_Y(-1.2), 0.1], alpha: up(local, 9.0, 10.0) * (1 - up(local, 11.6, 12.2)), g: 300 },
      ];
      for (let i = 0; i < SHOW; i += 1) {
        const chars = [...`0.${L[i].slice(0, 6).join('')}…`];
        chars.forEach((ch, c) => {
          const diag = c === i + 2; const show = diag && lit > 0.5 ? String(d[i]) : ch;
          out.push({ id: `r${i}c${c}`, kind: 'text', text: show, font: 'mono', height: 0.3, material: diag && lit > 0 ? 'rust' : i < r ? 'gold' : 'chalk', channel: 3, pos: [X0 + (c + 0.5) * EM * 1.15, ROW_Y(i), 0.02], g: 40 });
        });
      }
      return out;
    },
    labels: (local, end) => {
      const r = roundAt(local); const L = R3[r]; const d = dOf(L);
      const out = [
        { id: 'diff', text: `d differs from all ${L.length} rows`, at: [0, 2.35, 0], tone: 'gold', size: 'xs', alpha: up(local, 7.6, 8.2) * (1 - up(local, 22.0, 22.6)) * (differsFromAll(L.slice(0, 20), d) ? 1 : 0) },
        { id: 'rn', text: ['list L', 'L + d', 'L + d + d′'][r], at: [1.55, ROW_Y(0), 0.2], tone: 'light', size: 'xs', alpha: end(1.0) * (1 - up(local, 26.8, 27.4)) },
      ];
      const COLS = [['reals', 'diagonal d', 'd'], ['programs', 'run on own code', 'a decider'], ['sentences', 'arithmoquining', 'G (and it says so)']];
      COLS.forEach(([a, b, c], i) => out.push({ id: `c${i}`, text: `${a} · ${b} · missing: ${c}`, at: [0, -1.6 - i * 0.3, 0.4], tone: i === 2 ? 'gold' : 'light', size: 'xs', alpha: up(local, 27.6 + i * 0.6, 28.2 + i * 0.6) * end(0) }));
      return out;
    },
  },
  mill: {
    layout: (local) => {
      const s = settingAt(local); const on = [s.express, s.represent, s.recognise]; const all = local >= 16.4;
      const turn = all ? (local - 16.4) * 1.6 : 0; const strike = all ? Math.max(0, Math.sin(turn * 1.5)) : 0; const split = up(local, 18.0, 19.0);
      const lump = 0.1 + 0.2 * up(local, 26.0, 29.0);
      const out = [
        { id: 'house', kind: 'slab', material: 'stone', channel: 1, pos: [-0.4, 1.95, -0.4], size: [4.6, 0.8, 1.0], g: 300 },
        { id: 'race', kind: 'slab', material: 'stone', channel: 1, tint: '#6a6058', pos: [-0.4, 0.75, -0.1], size: [4.6, 0.18, 0.9], g: 200 },
        { id: 'wheel', kind: 'gear', material: 'brass', channel: 2, pos: WHEEL, radius: 0.85, teeth: 12, angle: -turn, thick: 0.24, g: 260 },
        { id: 'axle', kind: 'bar', material: 'iron', channel: 2, a: [WHEEL[0], WHEEL[1], -0.5], b: [WHEEL[0], WHEEL[1], 0.3], thick: 0.06, g: 30 },
        { id: 'beam', kind: 'slab', material: 'stone', channel: 1, tint: '#9a8a76', pos: [2.0, -1.55, 0], size: [1.8, 0.34, 0.5], g: 160 },
        { id: 'slot', kind: 'bar', material: 'iron', channel: 3, a: [2.0, -1.38, 0.28], b: [2.08, -1.72, 0.28], thick: 0.03, alpha: split, g: 30 },
        { id: 'hammer', kind: 'bar', material: 'iron', channel: 2, a: [WHEEL[0] + 0.85, WHEEL[1], 0.2], b: [WHEEL[0] + 2.2, WHEEL[1] + 0.25 - 0.35 * strike, 0.2], thick: 0.07, g: 60 },
        { id: 'lump', kind: 'spheres', material: 'gold', channel: 2, points: [[2.3, 0.1, 0.3]], radius: lump, from: 1, g: 60 },
        { id: 'glow', kind: 'cloud', material: 'fire', body: false, from: 1, g: 300, k: 1.0, points: (j) => { const a = j * 2.399; const r = 0.3 + 0.35 * ((j * 0.618) % 1); return [2.3 + r * Math.cos(a), 0.1 + r * Math.sin(a), 0.3 + 0.2 * Math.sin(j)]; } },
        { id: 'water', kind: 'cloud', material: 'water', body: false, g: 500, k: 0.9, points: (j, count) => { const k = j % 3; const u = (j * 0.618) % 1; return [GATE_X[k] + 0.25 * Math.sin(j), 0.6 - u * 1.2, 0.15]; } },
      ];
      // what holds the mill up (ep13-stand-i.js): thin rods behind the house and the race, short legs under the beam, a crank
      // arm from the wheel's axle to the hammer, and a stand under the lump
      const of = (id) => out.find((q) => q.id === id);
      out.push(...under('mill-house', of('house'), { back: true, spread: 0.43 }), ...under('mill-race', of('race'), { back: true, spread: 0.43 }), ...under('mill-beam', of('beam')),
        strut('mill-hammer-crank', [WHEEL[0] + 0.06, WHEEL[1], 0.2], [WHEEL[0] + 0.85, WHEEL[1], 0.2], { channel: 2 }), rod('mill-lump-stand', [2.3, 0.0, 0.3], of('lump'), { channel: 2 }));
      GATE_X.forEach((x, k) => {
        const y = 1.09 + 0.56 * (on[k] ? 1 : 0); // a shut gate rests on the race, an open one against the house
        out.push({ id: `gate${k}`, kind: 'slab', material: 'iron', channel: 2, pos: [x, y, 0.15], size: [1.3, 0.5, 0.08], g: 80 });
        out.push({ id: `gt${k}`, kind: 'text', text: GATE_NAMES[k], font: 'serif', height: 0.22, material: 'gold', channel: 3, pos: [x, y - 0.03, 0.25], g: 200 });
      });
      return out;
    },
    labels: (local, end) => {
      const s = settingAt(local); const ok = ADDITION.filter((x) => byRule(x) === bySearch(x)).length;
      return [
        { id: 'row', text: s.incomplete ? 'all three, consistent: incomplete' : s.fault, at: [-0.4, 2.6, 0.4], tone: s.incomplete ? 'gold' : 'ember', size: 'xs', alpha: up(local, 5.8, 6.4) * (1 - up(local, 21.4, 22.0)) },
        { id: 'pres', text: `addition only: ${ok} of ${ADDITION.length} decided by rule`, at: [-0.4, 2.6, 0.4], tone: 'gold', size: 'xs', alpha: up(local, 22.2, 22.8) * (1 - up(local, 27.0, 27.6)) },
        { id: 'crit', text: 'critical mass', at: [2.3, 0.75, 0.4], tone: 'ember', size: 'xs', alpha: up(local, 27.8, 28.4) * end(0) },
        { id: 'none', text: 'every theorem kept', at: [-0.4, 2.6, 0.4], tone: 'light', size: 'xs', alpha: up(local, 32.8, 33.4) * end(0) },
      ];
    },
  },
};

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'Axiom schema; Cantor\'s diagonal argument; Presburger arithmetic, Wikipedia, CC BY-SA 4.0',
  href: 'https://en.wikipedia.org/wiki/Cantor%27s_diagonal_argument',
  note: 'A deep dive of episode 13. Told in our own words; the mould, tray and mill are our pictures. The schema numbers use a two-symbol code of our own (G = 7, ′ = 1). The digit rows begin with the four worked rows of the study notes (π, e, √2, γ); the rest are made up and labelled as a list. Every count is computed.',
});

export const PROOFS = Object.freeze({
  'mould.schema': P('the schema\'s instances G, G′, … for n = 0..19 follow one pattern (N(n+1) = 10·N(n) + 1); OMEGA-AXIOM says yes to the 20 ladder sentences and no to 20 other strings, Gω+1 among them', () => {
    let cases = 0;
    for (let n = 0; n < 20; n += 1) { cases += 1; if (instanceNumber(n + 1) !== 10n * instanceNumber(n) + 1n || instanceText(n).length !== n + 1) return fail(cases, `n = ${n}`); }
    for (let k = 0; k < 20; k += 1) { cases += 1; if (!isOmegaAxiom(ladderSentence(k))) return fail(cases, ladderSentence(k)); }
    for (const s of NOT_SCHEMA) { cases += 1; if (isOmegaAxiom(s)) return fail(cases, s); }
    return { ok: true, cases };
  }),
  'tray.diagonal': P('the bumped diagonal of 20 explicit rows differs from each of them; inserted at the top three times, each new list has a new diagonal that again differs from every row; the worked digits are 2253… and then 351…', () => {
    let cases = 0;
    for (const L of R3) { const d = dOf(L); for (let i = 0; i < 20; i += 1) { cases += 1; if (L[i][i] === d[i] || d[i] === 0 || d[i] === 9) return fail(cases, `row ${i}`); } }
    if (dOf(R3[0]).slice(0, 4).join('') !== '2253' || dOf(R3[1]).slice(0, 3).join('') !== '351') return fail(cases, 'worked digits');
    return { ok: true, cases };
  }),
  'mill.gates': P('over all 8 settings of the three gates, only all three open gives an incomplete (consistent) system, and every other setting names what fails first', () => {
    let cases = 0;
    for (const r of MILL) { cases += 1; if (r.incomplete !== (r.express && r.represent && r.recognise) || (!r.incomplete && !r.fault)) return fail(cases, JSON.stringify(r)); }
    return { ok: true, cases };
  }, { cases: 8, domain: 'the 8 open/shut settings of express, represent and recognise by rule' }),
  'mill.presburger': P('addition without multiplication is decided by a rule: for 30 sentences "∃a: m·a + b = c" the rule agrees with a search', () => {
    let cases = 0;
    for (const x of ADDITION) { cases += 1; if (byRule(x) !== bySearch(x)) return fail(cases, JSON.stringify(x)); }
    return { ok: true, cases };
  }),
});

export const ANCHORS = Object.freeze({ domain: 'Foundry and mill', anchors: Object.freeze([
  Object.freeze({ noun: 'mould', shares: 'one hollow shape that casts any number of identical pieces' }),
  Object.freeze({ noun: 'key', shares: 'cut to open one lock and no other' }),
  Object.freeze({ noun: 'sand', shares: 'grains laid in rows that a finger can recolour one by one' }),
  Object.freeze({ noun: 'wheel', shares: 'turns only when the water reaches it through every gate' }),
]) });

export const CAST = Object.freeze([
  part('the schema Gω', 'mould', 'brass', 'mould', 'one finite pattern that yields G, G′, G″ …', 'a mould that casts identical keys onto a ring', 'mould.schema',
    'a real mould does not carry its own measurements in the metal it casts; this one does'),
  part('Gω+1', 'lock', 'iron', 'mould', 'the sentence of TNT+Gω, outside every instance of the schema', 'a lock cast from the mould\'s measurements that no key on the ring opens', 'mould.schema',
    'locks are made to be opened by some key; Gω+1 is opened by no proof in TNT+Gω at all'),
  part('the diagonal list', 'sand', 'sand', 'tray', 'an explicit list and the number its diagonal leaves out', 'rows of sand whose diagonal grains are recoloured', 'tray.diagonal',
    'only prefixes are drawn, and a missing number says nothing about itself'),
  part('the three conditions', 'wheel', 'brass', 'mill', 'express, represent, recognise by rule: all three for Gödel\'s method', 'a wheel that turns only with three sluice gates up', 'mill.gates',
    'a misdesigned mill is only damaged; this hole is a sentence the system writes, and nothing is destroyed'),
  part('a complete weaker system', 'key', 'gold', 'mill', 'addition alone decides every sentence by a rule', 'a simple key that opens every lock of a simpler kind', 'mill.presburger',
    'a key is cut for one lock; Presburger\'s rule decides every sentence of its smaller language'),
]);

const filmOf = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });

// Our own models, said in the frame by the kit's model badge (docs/rebuild/geb-study/phase4/audit.md, section 7).
export const MODELS = Object.freeze({
  mould: "our two-symbol code: G = 7, ′ = 1",
  tray: "our rows after π, e, √2, γ: made up",
});
export const makeEpisode = (o) => withModels(filmOf(o), MODELS);

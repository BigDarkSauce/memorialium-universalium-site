/**
 * Episode 12, deep dive 3: "From one eye to arithmetic" (plan s3.dv11, docs/rebuild/geb-study/coverage/s3.json). It
 * branches from the punched card and goes through Chapter IX's middle: the one invariant that settles the MU-puzzle (a
 * brass wheel of three notches whose zero notch never lights), wrong invariants refuted by a single rule step, and the
 * puzzle seen as a pile of pebbles; the MIU letters cast as numbers in a foundry (31, 311, 31111, 301, 3010, 3010010,
 * 30110), each line both a string step and an arithmetic step; and an abacus with a sliding divider on which each rule is
 * a formula in powers of ten, the Central Proposition. Everything shown is computed (js/core/geb/arith-cinema.js).
 */
import { countI, successors } from '../../core/geb/miu.js';
import { numberOf } from '../../core/geb/godelnum-cinema.js';
import { reachableCounts, CANDIDATES, refute, DERIVATION, lineRule, paramsOf, r1, r2, r3, r4, digitEdit, nonStrings, arithMatches } from '../../core/geb/arith-cinema.js';
import { layers } from '../../core/geb/miu.js';
import { makeDive, indexOf, part, P, fail } from './ep16-kit.js';
import { phonedPlay, rod, ends, pin, under, floated } from './ep12-stand-b.js';

const fadeIn = (local, a, b) => { const u = Math.min(1, Math.max(0, (local - a) / (b - a))); return u * u * (3 - 2 * u); };
const VIEW = (pos, look, span = 8.6) => ({ pos, look, span });

// ---- the wheel ----------------------------------------------------------------------------------------------------------
const WALK = ['MI', 'MII', 'MIIII', 'MIIIIIIII', 'MUIIIII', 'MUUII', 'MII'];
if (!WALK.every((s, i) => i === 0 || successors(WALK[i - 1]).some((x) => x.result === s))) throw new RangeError('the walk is no derivation');
const STEP0 = 4.0; const STEP = 1.6;
const walkAt = (local) => WALK[Math.max(0, Math.min(WALK.length - 1, Math.floor((local - STEP0) / STEP) + 1))];
const W = [-2.2, 0.4, 0]; const NOTCH = (r) => { const a = Math.PI / 2 - (r * Math.PI * 2) / 3; return [W[0] + 1.45 * Math.cos(a), W[1] + 1.45 * Math.sin(a), 0.2]; };
const REACH = reachableCounts(60);
const REFUTED = CANDIDATES.map((c) => ({ c, r: refute(c) }));
const PEB = (k) => { const out = []; let r = 0; let c = 0; for (let i = 0; i < k; i += 1) { if (c >= 5 - r) { r += 1; c = 0; } out.push([2.4 + (c - (4 - r) / 2) * 0.27, -1.75 + r * 0.24, 0.3]); c += 1; } return out; };

// ---- the foundry -----------------------------------------------------------------------------------------------------
const NUMS = DERIVATION.map((s) => String(numberOf(s)));
const RULES = DERIVATION.slice(1).map((s, i) => lineRule(DERIVATION[i], s));
const BAR = (i) => [-3.6 + i * 1.2, -1.2 + (i % 2) * 0.0, 0.4];
const barLen = (i) => 0.35 + NUMS[i].length * 0.17;
const pourAt = (local, i) => fadeIn(local, 3.6 + i * 1.6, 4.8 + i * 1.6);

// ---- the abacus ------------------------------------------------------------------------------------------------------
const ROD_X = (p) => 2.6 - p * 0.62; // place p from the right
const ROD_Y0 = -1.2; const ROD_Y1 = 1.2;
const STEP_AB = 3.6; const AB0 = 4.0;
const abStep = (local) => Math.max(0, Math.min(DERIVATION.length - 1, Math.floor((local - AB0) / STEP_AB)));
const FORMULA = ['10·(10m + 1)', '10^m·(3·10^m + n) + n', 'k·10^(m+1) + n', 'k·10^m + n'];
const FROM = ['10m + 1', '3·10^m + n', 'k·10^(m+3) + 111·10^m + n', 'k·10^(m+2) + n'];
const fmt = (p) => Object.entries(p ?? {}).map(([k, v]) => `${k} = ${v}`).join(', ');
/** Rule 2 used without its condition n < 10^m: take MI as 3·10^0 + 1 (m = 0, n = 1) and the formula gives 4, no MIU-number. */
const BROKEN = r2(0, 1n);

// what a phone shows at each caption: [arrives at, look, span] (js/core/cinema/phone.js; ep07-stand.js phonedPlay)
const PHONE = Object.freeze({
  wheel: [[0, [-0.5, 0.4, 0], 6.8], [21.4, [0.0, 0.4, 0], 7.4]],
  foundry: [[0, [-2.8, 1.0, 0], 4.6], [6.4, [0.0, 0.4, 0], 8.6]],
  abacus: [[0, [0.3, 0.5, 0], 7.2]],
});
export const PLAY = Object.freeze(phonedPlay({
  id: 'ep12d3',
  title: 'From one eye to arithmetic',
  scenes: [
    {
      id: 'wheel', dur: 34, title: 'Three notches',
      beats: [
        { at: 0.4, say: 'A brass wheel with three notches: the I-count divided by three.' },
        { at: 5.0, say: 'Doubling the Is swings the pointer between 1 and 2.' },
        { at: 10.0, say: 'Taking away three Is leaves it where it was. The 0 notch never lights.', concept: 'invariant' },
        { at: 15.6, say: 'Try other wheels: length odd or even, the count of U.' },
        { at: 20.6, say: 'One step of rule 1 breaks each of them. They are not invariants.' },
        { at: 26.0, say: 'The puzzle is a pile of pebbles: double, or take away three.' },
      ],
      camera: [{ at: 3, ...VIEW([0, 0.8, 10.0], [0, 0.1, 0], 9.0) }, { at: 34, ...VIEW([0.6, 1.2, 9.6], [0.2, 0, 0], 9.0) }],
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }, { at: 25.6, dur: 2.0, stagger: 0.4, lift: 0.5 }],
    },
    {
      id: 'foundry', dur: 34, title: 'Letters cast as numbers',
      beats: [
        { at: 0.4, say: 'Melt the letters, cast numbers: M is 3, I is 1, U is 0.' },
        { at: 5.6, say: 'The derivation pours out bar by bar: 31, 311, 31111, 301…' },
        { at: 11.0, say: 'From 301 to 3010: append a 0, or multiply by ten. Both.' },
        { at: 16.6, say: `Below 1000, ${nonStrings(1000)} numbers name no string: their digits are not 0, 1, 3.` },
        { at: 22.2, say: 'Any three digits would do, so long as the code reads back.' },
        { at: 27.6, say: 'Like Descartes\' curves and equations: one object, two notations.' },
      ],
      camera: [{ at: 3, ...VIEW([0, 1.4, 10.2], [0, -0.2, 0], 9.2) }, { at: 34, ...VIEW([0.6, 1.8, 9.8], [0, -0.2, 0], 9.2) }],
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }],
    },
    {
      id: 'abacus', dur: 34, title: 'Rules as powers of ten',
      beats: [
        { at: 0.4, say: 'An abacus: one rod per decimal place, a divider that slides.' },
        { at: 5.2, say: 'First step, rule 2: m = 1, n = 1, so 31 becomes 311.' },
        { at: 10.6, say: 'Rule 3 cuts out 111 at the divider; rule 4 cuts out 00.' },
        { at: 16.2, say: 'Each rule is addition and multiplication by powers of ten.' },
        { at: 21.6, say: 'Break rule 2\'s condition n < 10^m, and the formula gives nonsense.' },
        { at: 27.0, say: 'Any shift, drop or insertion of digits is arithmetic: the Central Proposition.', concept: 'Central Proposition' },
      ],
      camera: [{ at: 3, ...VIEW([0, 0.8, 9.8], [0, 0.1, 0], 9.0) }, { at: 34, ...VIEW([-0.6, 1.2, 9.4], [0, 0.1, 0], 9.0) }],
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }],
    },
  ],
}, PHONE));

const SETS = {
  wheel: {
    layout: (local) => {
      const s = walkAt(local); const r = countI(s) % 3;
      const peb = Math.max(1, Math.min(15, countI(s)));
      return [
        { id: 'base', kind: 'slab', material: 'stone', channel: 1, pos: [0, -1.95, 0], size: [9.0, 0.14, 3.0], g: 400 },
        { id: 'wheel', kind: 'disc', material: 'brass', channel: 2, pos: W, radius: 1.25, thick: 0.18, g: 500 },
        { id: 'notches', kind: 'spheres', material: 'gold', channel: 3, points: [1, 2].map(NOTCH), radius: 0.17, g: 120 },
        { id: 'zero', kind: 'spheres', material: 'stone', channel: 3, points: [NOTCH(0)], radius: 0.17, g: 60 },
        { id: 'pointer', kind: 'bar', material: 'iron', channel: 3, a: [W[0], W[1], 0.25], b: NOTCH(r).map((x, d) => (d === 2 ? 0.25 : W[d] + (x - W[d]) * 0.8)), thick: 0.05, g: 60 },
        { id: 'post', kind: 'bar', material: 'iron', channel: 1, a: [W[0], -1.9, -0.16], b: [W[0], W[1], -0.16], thick: 0.06, g: 60 },
        { id: 'cord', kind: 'tubes', material: 'thread', channel: 1, paths: [[[0.6, 1.9, 0], [4.4, 1.9, 0]]], thick: 0.03, g: 120 },
        { id: 'pebbles', kind: 'spheres', material: 'stone', channel: 3, points: PEB(peb), radius: 0.13, from: 1, g: 200 },
        ...ends('wheel-cord', [0.6, 1.9, 0], [4.4, 1.9, 0], { channel: 1 }, { floorY: -1.88 }),
      ];
    },
    labels: (local, end) => {
      const s = walkAt(local); const r = countI(s) % 3;
      const out = [
        { id: 'str', text: s, at: [2.5, 2.25, 0], tone: 'light', size: 'sm', alpha: end(3.0) * (1 - fadeIn(local, 25.2, 25.6)) },
        { id: 'cnt', text: `I-count ${countI(s)} · notch ${r}`, at: [W[0], W[1] - 1.75, 0.6], tone: 'gold', size: 'xs', alpha: end(4.0) },
        { id: 'z', text: '0: never', at: NOTCH(0).map((x, d) => x + (d === 0 ? 0.95 : 0)), tone: 'ember', size: 'xs', alpha: fadeIn(local, 10.6, 11.2) * end(0) },
      ];
      REFUTED.slice(0, 2).forEach(({ c, r: why }, i) => out.push({ id: `c${i}`, text: `${c.name}: ${why.from} → ${why.to} breaks it`, at: [1.8, 1.2 - i * 0.45, 0], tone: 'ember', size: 'xs', alpha: fadeIn(local, 20.8 + i * 0.6, 21.4 + i * 0.6) * (1 - fadeIn(local, 25.2, 25.6)) }));
      out.push({ id: 'reach', text: `reachable I-counts to 60: ${REACH.length}, all ${REACH.every((x) => x % 3) ? 'no multiple of 3' : 'mixed'}`, at: [1.8, 1.5, 0], tone: 'gold', size: 'xs', alpha: fadeIn(local, 26.4, 27.0) * end(0) });
      out.push({ id: 'peb', text: `${Math.min(15, countI(walkAt(local)))} pebbles`, at: [2.4, 0.6, 0], tone: 'light', size: 'xs', alpha: fadeIn(local, 27.0, 27.6) * end(0) });
      return out;
    },
  },
  foundry: {
    layout: (local) => {
      const out = [
        { id: 'floor', kind: 'slab', material: 'stone', channel: 1, pos: [0, -1.85, 0], size: [9.6, 0.2, 2.6], g: 500 },
        { id: 'crucible', kind: 'bowl', material: 'iron', channel: 1, pos: [-3.4, 1.4, -0.2], radius: 0.65, depth: 0.5, g: 200 },
        rod('foundry-crucible-pin', [-3.4, 1.4 - 0.5 + 0.004, -0.2], { channel: 1 }, { floorY: -1.75 }),
        { id: 'letters', kind: 'text', text: 'M I U', font: 'serif', material: 'wax', channel: 3, pos: [-3.4, 2.05, -0.2], height: 0.5, alpha: 1 - fadeIn(local, 3.0, 5.0), g: 360 },
        { id: 'code', kind: 'text', text: '3 1 0', font: 'mono', material: 'gold', channel: 3, pos: [-3.4, 2.05, -0.2], height: 0.5, alpha: fadeIn(local, 3.4, 5.2), grains: false },
        // a parabola in chalk and its equation (Descartes)
        floated({ id: 'curve', kind: 'tubes', material: 'chalk', channel: 1, paths: [Array.from({ length: 21 }, (_, i) => { const x = (i - 10) / 10; return [2.6 + x * 1.3, 0.6 + x * x * 1.2, -0.4]; })], thick: 0.03, alpha: fadeIn(local, 27.6, 28.6), g: 150 }, 'a chalk curve drawn beside its equation: a diagram of the parabola, not a thing'),
        { id: 'eq', kind: 'text', text: 'y = x²', font: 'serif', material: 'chalk', channel: 1, pos: [2.6, 2.1, -0.4], height: 0.36, alpha: fadeIn(local, 28.0, 29.0), grains: false },
      ];
      NUMS.forEach((num, i) => {
        const u = pourAt(local, i); const p = BAR(i); const L = barLen(i);
        const bar = { id: `bar${i}`, kind: 'slab', material: 'gold', channel: 1, pos: [p[0], p[1] - 0.3 + 0.3 * u, p[2]], size: [L > 1.15 ? 1.15 : L, 0.32, 0.5], alpha: u, g: 90 };
        out.push(bar, ...under(`foundry-bar${i}`, bar, { spread: 0.36, floorY: -1.75 }));
        out.push({ id: `num${i}`, kind: 'text', text: num, font: 'mono', material: 'gold', channel: 1, pos: [p[0], -1.62, p[2] + 0.62], rot: [-0.6, 0, 0], height: Math.min(0.24, 1.0 / num.length / 0.6), alpha: u, grains: false });
      });
      return out;
    },
    labels: (local, end) => {
      const out = DERIVATION.map((s, i) => ({ id: `s${i}`, text: s, at: [BAR(i)[0], BAR(i)[1] + 0.55, BAR(i)[2]], tone: 'light', size: 'xs', alpha: pourAt(local, i) * end(0) }));
      RULES.forEach((r, i) => out.push({ id: `r${i}`, text: `rule ${r}`, at: [(BAR(i)[0] + BAR(i + 1)[0]) / 2, BAR(i)[1] + 1.05, 0.4], tone: 'gold', size: 'xs', alpha: pourAt(local, i + 1) * end(0) }));
      out.push({ id: 'x10', text: '301 → 3010: append 0 = ×10', at: [BAR(4)[0], BAR(4)[1] + 1.5, 0.4], tone: 'gold', size: 'xs', alpha: fadeIn(local, 11.2, 11.8) * (1 - fadeIn(local, 16.2, 16.6)) });
      out.push({ id: 'both', text: `every line checked as a string and as arithmetic: ${DERIVATION.every(arithMatches) ? 'agree' : 'disagree'}`, at: [0, 2.3, 0], tone: 'light', size: 'xs', alpha: fadeIn(local, 22.4, 23.0) * end(0) });
      return out;
    },
  },
  abacus: {
    layout: (local) => {
      const k = abStep(local); const num = String(numberOf(DERIVATION[k]));
      const r = k ? RULES[k - 1] : null; const pr = k ? paramsOf(r, DERIVATION[k - 1], DERIVATION[k]) : null;
      const div = pr && pr.m !== undefined && typeof pr.m === 'number' ? pr.m : 0;
      const out = [
        { id: 'frame-t', kind: 'bar', material: 'root', channel: 1, a: [ROD_X(-0.6), ROD_Y1 + 0.15, 0], b: [ROD_X(7.6), ROD_Y1 + 0.15, 0], thick: 0.09, g: 120 },
        { id: 'frame-b', kind: 'bar', material: 'root', channel: 1, a: [ROD_X(-0.6), ROD_Y0 - 0.15, 0], b: [ROD_X(7.6), ROD_Y0 - 0.15, 0], thick: 0.09, g: 120 },
        ...ends('abacus-frame', [ROD_X(-0.6) + 0.04, ROD_Y1 + 0.15, 0], [ROD_X(7.6) - 0.04, ROD_Y1 + 0.15, 0], { channel: 1 }),
        { id: 'slate', kind: 'slab', material: 'stone', channel: 1, pos: [0.2, 2.25, -0.3], size: [6.6, 0.85, 0.12], g: 300 },
        { id: 'slate-t', kind: 'text', text: r ? `${FROM[r - 1]}  →  ${FORMULA[r - 1]}` : 'axiom: 31', font: 'mono', material: 'chalk', channel: 1, pos: [0.2, 2.25, -0.18], height: 0.24, grains: false },
      ];
      const rods = []; for (let p = 0; p < 8; p += 1) rods.push([[ROD_X(p), ROD_Y0 - 0.07, 0], [ROD_X(p), ROD_Y1 + 0.07, 0]]);
      out.push({ id: 'rods', kind: 'tubes', material: 'thread', channel: 2, paths: rods, thick: 0.025, straight: true, g: 320 });
      const beads = [];
      [...num].reverse().forEach((d, p) => { for (let b = 0; b < Number(d); b += 1) beads.push([ROD_X(p), ROD_Y0 + 0.12 + b * 0.3, 0]); });
      out.push({ id: 'beads', kind: 'spheres', material: 'glass', channel: 3, points: beads.length ? beads : [[ROD_X(0), ROD_Y0 + 0.12, 0]], radius: 0.14, g: 200 });
      out.push({ id: 'divider', kind: 'bar', material: 'brass', channel: 3, a: [ROD_X(div) + 0.31, ROD_Y0 - 0.3, 0.15], b: [ROD_X(div) + 0.31, ROD_Y1 + 0.3, 0.15], thick: 0.04, g: 60 });
      return out;
    },
    labels: (local, end) => {
      const k = abStep(local); const r = k ? RULES[k - 1] : null; const pr = k ? paramsOf(r, DERIVATION[k - 1], DERIVATION[k]) : null;
      const out = [
        { id: 'n', text: k ? `${numberOf(DERIVATION[k - 1])} → ${numberOf(DERIVATION[k])} by rule ${r}` : '31', at: [0.4, -1.85, 0.4], tone: 'gold', size: 'sm', alpha: end(1.0) },
        { id: 'p', text: k ? fmt(pr) : '', at: [0.4, 1.6, 0.4], tone: 'light', size: 'xs', alpha: end(4.2) },
        { id: 'bad', text: `m = 0, n = 1 (n not < 1): ${BROKEN[0]} → ${BROKEN[1]}, no string`, at: [0.2, 2.95, -0.3], tone: 'ember', size: 'xs', alpha: fadeIn(local, 21.8, 22.4) * (1 - fadeIn(local, 26.8, 27.2)) },
        { id: 'cp', text: `50 digit edits tried: all equal their power-of-ten formula`, at: [0.2, 2.95, -0.3], tone: 'gold', size: 'xs', alpha: fadeIn(local, 27.2, 27.8) * end(0) },
      ];
      return out;
    },
  },
};

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'MU puzzle; Gödel numbering; Analytic geometry, Wikipedia, CC BY-SA 4.0',
  href: 'https://en.wikipedia.org/wiki/MU_puzzle',
  note: 'A deep dive of episode 12. Captions are original; every count, refutation, cast number, rule parameter and digit edit is computed.',
});

// fifty digit edits from a fixed list of numbers, places and digits (insert, delete, set)
const EDITS = Array.from({ length: 50 }, (_, i) => { const n = BigInt([31, 311, 3010, 30110, 3010010, 311311, 31111, 301][i % 8]) * BigInt(1 + (i % 3)); const len = String(n).length; return { n, edit: { op: ['insert', 'delete', 'set'][i % 3], at: 1 + (i * 7) % (len - 1 || 1), d: (i * 3) % 10 } }; });
const THEOREMS = layers('MI', 6, { maxLength: 14 }).flat();
export const PROOFS = Object.freeze({
  'godelnum.wheel': P('on every MIU theorem within five steps, every rule keeps the I-count off the 0 notch; length parity and U-count are each broken by one step of rule 1; and every count to 60 the rules reach is no multiple of 3', () => {
    let cases = 0;
    for (const s of THEOREMS) { cases += 1; if (countI(s) % 3 === 0) return fail(cases, s); for (const { result } of successors(s)) if (countI(result) % 3 === 0) return fail(cases, `${s} -> ${result}`); }
    for (const { c, r } of REFUTED.slice(0, 2)) { cases += 1; if (!r || c.f(r.from) === c.f(r.to)) return fail(cases, c.name); }
    cases += 1; if (REFUTED[2].r) return fail(cases, 'the true invariant was broken');
    cases += 1; if (!REACH.every((x) => x % 3) || REACH.length !== 40) return fail(cases, 'the reachable counts');
    return { ok: true, cases };
  }),
  'godelnum.pebbles': P('every pile of 1 to 60 pebbles is reachable from one by doubling and taking away three exactly when it is no multiple of three', () => {
    let cases = 0; const R = new Set(REACH);
    for (let k = 1; k <= 60; k += 1) { cases += 1; if (R.has(k) !== (k % 3 !== 0)) return fail(cases, `${k}`); }
    return { ok: true, cases };
  }, { cases: 60, domain: 'piles of 1 to 60' }),
  'godelnum.foundry': P('for every MIU theorem within five steps, the numbers its rules make equal the numbers the arithmetic rules make from its number; the seven cast lines follow by rules 2, 2, 3, 1, 2, 4', () => {
    let cases = 0;
    for (const s of THEOREMS) { cases += 1; if (!arithMatches(s)) return fail(cases, s); }
    cases += 1; if (RULES.join() !== '2,2,3,1,2,4') return fail(cases, RULES.join());
    return { ok: true, cases };
  }),
  'godelnum.central': P('each step of the derivation equals its rule\'s power-of-ten formula with the parameters read off, and fifty digit insertions, deletions and replacements equal their arithmetic twins', () => {
    let cases = 0;
    for (let i = 1; i < DERIVATION.length; i += 1) {
      const r = RULES[i - 1]; const p = paramsOf(r, DERIVATION[i - 1], DERIVATION[i]); cases += 1;
      const [from, to] = r === 1 ? r1(p.m) : r === 2 ? r2(p.m, p.n) : r === 3 ? r3(p.k, p.m, p.n) : r4(p.k, p.m, p.n);
      if (from !== numberOf(DERIVATION[i - 1]) || to !== numberOf(DERIVATION[i])) return fail(cases, `step ${i}`);
    }
    for (const { n, edit } of EDITS) { cases += 1; const e = digitEdit(n, edit); if (e.byString !== e.byArithmetic) return fail(cases, `${n} ${JSON.stringify(edit)}`); }
    return { ok: true, cases };
  }, { cases: 56, domain: 'the six steps of the derivation and fifty digit edits' }),
});

export const CAST = Object.freeze([
  part('an invariant', 'lock', 'brass', 'wheel', 'the I-count modulo three never becomes 0 under any rule', 'a lock wheel of three notches whose 0 notch no key ever reaches', 'godelnum.wheel',
    'a lock can be forced; this invariant has to be discovered, and no recipe finds one'),
  part('a puzzle about numbers in disguise', 'ore', 'stone', 'wheel', 'the MU-puzzle is about which counts doubling and minus three can reach', 'a pile of pebbles grown by doubling and shrunk by threes', 'godelnum.pebbles',
    'pebbles are things you could rearrange; the puzzle allows only the two moves'),
  part('strings cast as numbers', 'movable type', 'gold', 'foundry', 'each line of the derivation is a number, each rule an arithmetic step', 'gold bars cast from melted letters, each stamped with its number', 'godelnum.foundry',
    'weight only stands in for value; both notations stay, and neither is the real one'),
  part('rules as powers of ten', 'cord', 'thread', 'abacus', 'shifting, cutting and inserting digits is adding and multiplying by powers of ten', 'an abacus whose rods are cords and whose beads are digits', 'godelnum.central',
    'beads allow any digit from 0 to 9; MIU numbers use only 0, 1 and 3'),
]);

export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: SETS, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });

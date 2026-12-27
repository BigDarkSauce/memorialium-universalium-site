/**
 * Episode 12, deep dive 5: "Keys, locks and proof-pairs" (plan s4.dv22, docs/rebuild/geb-study/coverage/s4.json). It
 * branches from the key and opens Chapter XIV: the two ideas Gödel fused (strings that speak of strings, and the
 * diagonal focus); MIU proof-pairs checked tooth by tooth (3131131111301 opens the lock of 301; 31311311130 jams at its
 * third tooth, 311 to 3111); the chapter's two TNT keys, lines parted by the codon 611; the bounded check against the
 * unbounded search, a ring of keys walking a road; and what changes when ∃ is cast in front. Every check, count and
 * line is computed (js/core/geb/proofpair-cinema.js, godelnum-cinema.js).
 */
import { isProofPair, searchPartner, linesOf, numberOf, stringOf, arith } from '../../core/geb/godelnum-cinema.js';
import { TNT_EXAMPLES, checkTNT, splitLines, miuLineChecks, miuStrings, theoremBySearch, theoremByInvariant } from '../../core/geb/proofpair-cinema.js';
import { makeDive, indexOf, part, P, fail } from './ep16-kit.js';
import { stood, holdUp, under, rod, pin, bounds, strut, phonedPlay } from './ep12-stand-c.js';

const fadeIn = (local, a, b) => { const u = Math.min(1, Math.max(0, (local - a) / (b - a))); return u * u * (3 - 2 * u); };
const VIEW = (pos, look, span = 8.6) => ({ pos, look, span });

// ---- keys ---------------------------------------------------------------------------------------------------------------
const GOOD = 3131131111301n; const BAD = 31311311130n;
const GOOD_LINES = miuLineChecks(GOOD); const BAD_LINES = miuLineChecks(BAD);
const PAIR = isProofPair(GOOD, 301n); const UNPAIR = isProofPair(BAD, 30n);
const MILLION = 1000000n;
let FITS_301 = 0; for (let x = 0n; x < MILLION; x += 1n) if (isProofPair(x, 301n).ok) FITS_301 += 1;
const fits301 = () => FITS_301;
const SHORTEST = searchPartner(301n, 6).found;
function key(id, lines, y, x0, { ch = 2, slide = 0, bad = -1 } = {}) {
  const x = x0 + slide; const out = [
    { id: `${id}-key-bow`, kind: 'disc', material: 'iron', channel: ch, pos: [x - 0.45, y, 0], radius: 0.34, thick: 0.08, g: 100 },
    { id: `${id}-key-shaft`, kind: 'bar', material: 'iron', channel: ch, a: [x - 0.12, y, 0], b: [x + 0.55 * lines.length + 0.3, y, 0], thick: 0.06, g: 120 },
  ];
  lines.forEach((l, i) => { const h = 0.12 + String(l.line).length * 0.07; out.push({ id: `${id}-key-t${i}`, kind: 'bar', material: i === bad ? 'rust' : 'iron', channel: ch, a: [x + 0.35 + i * 0.55, y, 0], b: [x + 0.35 + i * 0.55, y - h, 0], thick: 0.07, g: 40 }); });
  return out;
}
const toothAt = (x0, i, y) => [x0 + 0.35 + i * 0.55, y - 0.85, 0.3];

// ---- TNT keys with 611 separators ---------------------------------------------------------------------------------------
const T = TNT_EXAMPLES.map((e) => ({ ...e, check: checkTNT(e.m, e.n) }));
const codonBeads = (m, y, x0) => { const out = { iron: [], glass: [], gold: [] }; let x = x0; m.split(',').forEach((c) => { const sep = c === '611'; for (let k = 0; k < 3; k += 1) { (sep ? out.iron : out.glass).push([x, y, 0.1]); x += 0.11; } x += 0.07; }); return { ...out, end: x }; };

// ---- the road of keys ---------------------------------------------------------------------------------------------------
const DEPTHS = [1, 2, 3, 4, 5, 6, 7].map((d) => ({ d, tried: searchPartner(30n, d).tried, found: searchPartner(30n, d).found }));
const roadDepth = (local) => Math.max(1, Math.min(7, Math.floor((local - 12.0) / 2.0) + 1));
const ROAD = (u) => [-3.4 + u * 7.6, -1.7, -0.6 - u * 3.4];

// ---- ∃ cast in front ----------------------------------------------------------------------------------------------------
const STRINGS = miuStrings(6);
const SPLIT = { found: STRINGS.filter((s) => theoremBySearch(s)).length, none: STRINGS.filter((s) => !theoremByInvariant(s)).length };

export const RAW = Object.freeze({
  id: 'ep12d5',
  title: 'Keys, locks and proof-pairs',
  scenes: [
    {
      id: 'lens', dur: 30, title: 'Two ideas fused',
      beats: [
        { at: 0.4, say: 'A lens and a mirror burn a picture of the lens onto a card.' },
        { at: 5.6, say: 'Idea one: TNT strings can speak of TNT strings, through Gödel numbering.' },
        { at: 11.0, say: 'Idea two: focus that power into one string, by Cantor\'s diagonal trick.' },
        { at: 16.4, say: 'The author calls the first the deeper: it is about meaning itself.' },
        { at: 21.4, say: 'Gödel\'s 1931 paper used the system of Principia Mathematica, not TNT.' },
        { at: 26.0, say: 'This version trades rigour for intuition, and says what it assumes.' },
      ],
      camera: [{ at: 3, ...VIEW([0, 0.8, 9.4], [0, 0.1, 0], 8.6) }, { at: 30, ...VIEW([0.8, 1.2, 9.0], [0, 0.1, 0], 8.6) }],
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }],
    },
    {
      id: 'miukeys', dur: 34, title: 'Two MIU keys',
      beats: [
        { at: 0.4, say: 'A proof-pair: m codes a derivation, and its last line is n.', concept: 'proof-pair' },
        { at: 5.6, say: 'Key one, 3131131111301: teeth 31, 311, 31111, 301. Each follows.' },
        { at: 11.2, say: 'It turns in the lock of 301: MUI is a theorem.' },
        { at: 16.4, say: 'Key two, 31311311130: its third tooth, 311 to 3111, is no rule.' },
        { at: 22.0, say: 'A bad key says nothing about other keys. The count of I does.' },
        { at: 27.6, say: 'Check the axiom, then each line against the rules: no search, a bounded task.' },
      ],
      camera: [{ at: 3, ...VIEW([0, 0.4, 9.6], [0.2, 0, 0], 9.0) }, { at: 34, ...VIEW([0.6, 0.8, 9.2], [0.2, 0, 0], 9.0) }],
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }],
    },
    {
      id: 'tntkeys', dur: 26, title: 'TNT keys and 611',
      beats: [
        { at: 0.4, say: 'TNT lines need a separator: the codon 611, a punctuation mark.' },
        { at: 5.4, say: 'Key one decodes to ∀a:~Sa=0, then ~S0=0. Both lines are lawful.' },
        { at: 11.0, say: 'But its last line is not n, which says S0=0. No pair.' },
        { at: 16.4, say: 'Key two: ∀a:~Sa=0, then ~∃a:Sa=0, by interchange. Its last line is n.' },
        { at: 21.6, say: 'The printed numbers are folded here; written out, they run long.' },
      ],
      camera: [{ at: 3, ...VIEW([0, 0.6, 9.8], [0, 0.1, 0], 9.2) }, { at: 26, ...VIEW([-0.6, 0.9, 9.4], [0, 0.1, 0], 9.2) }],
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }],
    },
    {
      id: 'ring', dur: 30, title: 'One key, or a road of keys',
      beats: [
        { at: 0.4, say: 'Is m a proof of n? Try the one key: the work is bounded.' },
        { at: 5.6, say: 'So proof-pairs are primitive recursive, and TNT can represent them.' },
        { at: 11.0, say: 'Is n a theorem at all? Walk a ring of keys down a road.' },
        { at: 16.4, say: 'For 30, the keys tried pile up; none ever fits.' },
        { at: 21.8, say: 'If a key exists, the walk ends. The road cannot say none exists.' },
      ],
      camera: [{ at: 3, ...VIEW([1.2, 2.0, 9.4], [0.4, -0.6, -1.4], 9.0) }, { at: 30, ...VIEW([2.6, 2.8, 8.6], [0.8, -0.8, -2.0], 9.0) }],
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }],
    },
    {
      id: 'exists', dur: 26, title: 'There exists a key',
      beats: [
        { at: 0.4, say: 'Cast ∃ in front of the proof-pair formula: n is a theorem-number.' },
        { at: 5.4, say: 'The sign still says it. But no bounded check seals it.' },
        { at: 10.8, say: `In MIU, search finds ${SPLIT.found} short theorems; the I-count rules out ${SPLIT.none}.` },
        { at: 16.4, say: 'MIU happens to have a test for the other side. TNT has none.' },
        { at: 21.0, say: 'G will be built on this side: theorem-numbers, not proof-pairs.' },
      ],
      camera: [{ at: 3, ...VIEW([0, 0.8, 8.6], [0, 0.3, 0], 7.6) }, { at: 26, ...VIEW([0.6, 1.2, 8.2], [0, 0.3, 0], 7.6) }],
      shots: [{ at: 0.4, dur: 3.0, stagger: 0.6, lift: 0.8 }],
    },
  ],
});

const SETS = {
  lens: {
    layout: () => [
      { id: 'table', kind: 'slab', material: 'stone', channel: 1, pos: [0, -1.7, 0], size: [8.4, 0.2, 2.4], g: 400 },
      { id: 'mirror', kind: 'slab', material: 'glass', tint: '#d0d8e2', channel: 2, pos: [-3.0, 0.1, -0.4], size: [0.06, 2.4, 1.6], rot: [0, 0.35, 0], g: 200 },
      { id: 'lens', kind: 'lens', material: 'glass', channel: 2, pos: [-0.6, 0.2, 0], radius: 0.7, thick: 0.22, rot: [0, Math.PI / 2, 0], g: 200 },
      { id: 'ring', kind: 'tubes', material: 'brass', channel: 3, paths: [Array.from({ length: 33 }, (_, i) => { const a = (i / 32) * Math.PI * 2; return [-0.6, 0.2 + 0.72 * Math.sin(a), 0.72 * Math.cos(a)]; })], thick: 0.04, g: 160 },
      { id: 'stem', kind: 'bar', material: 'brass', channel: 3, a: [-0.6, -1.6, 0], b: [-0.6, -0.52, 0], thick: 0.04, g: 60 },
      { id: 'card', kind: 'slab', material: 'chalk', channel: 3, pos: [1.6, 0.2, 0], size: [0.04, 1.6, 1.4], g: 160 },
      { id: 'image', kind: 'cloud', material: 'light', body: false, g: 300, points: (j, count) => { const a = (j / count) * Math.PI * 2; const r = 0.32 + 0.02 * Math.sin(j); return [1.64, 0.2 + r * Math.sin(a), r * Math.cos(a)]; } },
      { id: 'beam', kind: 'cloud', material: 'light', body: false, g: 260, points: (j, count) => { const u = j / count; return [-3.0 + u * 4.6, 0.2 + 0.25 * Math.sin(j * 1.7) * (1 - u), 0.25 * Math.cos(j * 1.3) * (1 - u)]; } },
      { id: 'book-a', kind: 'slab', material: 'chalk', tint: '#8e7a56', channel: 1, pos: [2.9, -1.35, 0.2], size: [0.9, 0.5, 0.7], g: 80 },
      { id: 'book-b', kind: 'slab', material: 'chalk', tint: '#6f7f6a', channel: 1, pos: [3.9, -1.35, 0.2], size: [0.9, 0.5, 0.7], g: 80 },
    ],
    labels: (local, end) => [
      { id: 'i1', text: '1. strings that name strings: Gödel numbering', at: [0, 2.3, 0], tone: 'gold', size: 'xs', alpha: fadeIn(local, 5.8, 6.4) * end(0) },
      { id: 'i2', text: '2. one string that speaks of itself: the diagonal', at: [0, 1.9, 0], tone: 'gold', size: 'xs', alpha: fadeIn(local, 11.2, 11.8) * end(0) },
      { id: 'pm', text: '1931: Principia\'s system', at: [2.9, -0.8, 0.4], tone: 'light', size: 'xs', alpha: fadeIn(local, 21.6, 22.2) * end(0) },
      { id: 'tnt', text: 'here: TNT', at: [3.9, -0.5, 0.4], tone: 'light', size: 'xs', alpha: fadeIn(local, 22.0, 22.6) * end(0) },
      { id: 'as', text: 'assumed: what BlooP tests, TNT represents', at: [0, -2.2, 1.0], tone: 'ember', size: 'xs', alpha: fadeIn(local, 26.2, 26.8) * end(0) },
    ],
  },
  miukeys: {
    layout: (local) => {
      const turn = fadeIn(local, 11.2, 12.6);
      return [
        { id: 'lock', kind: 'slab', material: 'stone', channel: 1, pos: [3.6, 0.6, -0.1], size: [1.2, 1.3, 0.9], g: 260 },
        { id: 'tumbler', kind: 'gear', material: 'brass', channel: 3, pos: [3.6, 0.6, 0.42], radius: 0.38, teeth: 6, angle: turn * Math.PI / 2, thick: 0.06, g: 120 },
        { id: 'floor', kind: 'slab', material: 'stone', channel: 1, pos: [0, -1.85, 0], size: [9.0, 0.16, 2.0], g: 300 },
        ...key('good', GOOD_LINES, 0.9, -2.6, { slide: 1.4 * fadeIn(local, 10.0, 11.2) }),
        ...key('bad', BAD_LINES, -0.7, -2.6, { ch: 3, bad: BAD_LINES.findIndex((l) => !l.ok) }),
      ];
    },
    labels: (local, end) => {
      const slide = 1.4 * fadeIn(local, 10.0, 11.2); const out = [];
      GOOD_LINES.forEach((l, i) => out.push({ id: `g${i}`, text: `${l.line} ${stringOf(l.line)}`, at: toothAt(-2.6 + slide, i, 0.9 + 0.35 - (i % 2 ? 0 : 0.32)), tone: 'gold', size: 'xs', alpha: fadeIn(local, 5.8 + i * 0.6, 6.2 + i * 0.6) * (1 - fadeIn(local, 15.8, 16.2)) }));
      BAD_LINES.forEach((l, i) => out.push({ id: `b${i}`, text: `${l.line}${l.ok ? '' : ': no rule'}`, at: toothAt(-2.6, i, -0.7 + 0.35 - (i % 2 ? 0 : 0.32)), tone: l.ok ? 'light' : 'ember', size: 'xs', alpha: fadeIn(local, 16.6 + i * 0.5, 17.0 + i * 0.5) * end(0) }));
      out.push({ id: 'turn', text: `opens 301: ${PAIR.ok ? 'yes' : 'no'}, in ${PAIR.checks} checks`, at: [3.6, 1.65, 0], tone: 'gold', size: 'xs', alpha: fadeIn(local, 11.6, 12.2) * end(0) });
      out.push({ id: 'jam', text: `opens 30: no, after ${UNPAIR.checks} checks`, at: [0.6, -1.9, 0.6], tone: 'ember', size: 'xs', alpha: fadeIn(local, 18.6, 19.2) * end(0) });
      out.push({ id: 'none', text: `below a million, keys for 301: ${fits301()} · shortest has ${String(SHORTEST).length} digits`, at: [0, 2.3, 0], tone: 'light', size: 'xs', alpha: fadeIn(local, 27.8, 28.4) * end(0) });
      return out;
    },
  },
  tntkeys: {
    layout: (local) => {
      const a = codonBeads(T[0].m, 0.9, -3.6); const b = codonBeads(T[1].m, -0.6, -3.6);
      return [
        { id: 'floor', kind: 'slab', material: 'stone', channel: 1, pos: [0, -1.85, 0], size: [9.0, 0.16, 2.0], g: 300 },
        { id: 'shaft-a', kind: 'bar', material: 'iron', channel: 1, a: [-3.8, 0.9, -0.05], b: [a.end, 0.9, -0.05], thick: 0.03, g: 120 },
        { id: 'shaft-b', kind: 'bar', material: 'iron', channel: 1, a: [-3.8, -0.6, -0.05], b: [b.end, -0.6, -0.05], thick: 0.03, g: 120 },
        { id: 'sep', kind: 'spheres', material: 'stone', channel: 2, points: [...a.iron, ...b.iron], radius: 0.055, g: 80 },
        { id: 'beads', kind: 'spheres', material: 'glass', channel: 2, points: [...a.glass, ...b.glass], radius: 0.045, g: 300 },
        { id: 'ok', kind: 'spheres', material: 'gold', channel: 2, points: [[b.end + 0.3, -0.6, 0.1]], radius: 0.15, alpha: fadeIn(local, 17.0, 18.0), g: 60 },
      ];
    },
    labels: (local, end) => {
      const out = [];
      T.forEach((t, k) => {
        const y = k ? -0.6 : 0.9;
        t.check.steps.forEach((s, i) => out.push({ id: `l${k}${i}`, text: `${s.line} (${s.why})`, at: [-2.0 + i * 3.0, y + 0.42, 0], tone: 'light', size: 'xs', alpha: fadeIn(local, (k ? 16.6 : 5.6) + i * 0.8, (k ? 17.0 : 6.0) + i * 0.8) * end(0) }));
        out.push({ id: `n${k}`, text: `n = ${splitLines(t.n)[0]} · ${t.check.ok ? 'a proof-pair' : 'last line differs'}`, at: [0, y - 0.45, 0.3], tone: t.check.ok ? 'gold' : 'ember', size: 'xs', alpha: fadeIn(local, k ? 18.0 : 11.2, k ? 18.6 : 11.8) * end(0) });
      });
      out.push({ id: 'sep', text: '611: between lines', at: [-0.6, 1.75, 0], tone: 'light', size: 'xs', alpha: end(1.0) });
      return out;
    },
  },
  ring: {
    layout: (local) => {
      const d = roadDepth(local); const n = Math.min(30, 4 + d * 4);
      const slabs = Array.from({ length: 9 }, (_, i) => ({ id: `road${i}`, kind: 'slab', material: 'stone', channel: 1, pos: ROAD(i / 8), size: [1.0, 0.12, 0.9], rot: [0, -0.42, 0], g: 60 }));
      const keys = Array.from({ length: n }, (_, i) => { const u = ((i / 30) + local * 0.012) % 1; const p = ROAD(u); return [p[0], p[1] + 0.24, p[2]]; });
      return [
        ...slabs,
        { id: 'one', kind: 'bar', material: 'iron', channel: 2, a: [-3.4, 1.0, 0.8], b: [-2.2, 1.0, 0.8], thick: 0.05, g: 80 },
        { id: 'one-bow', kind: 'disc', material: 'iron', channel: 2, pos: [-3.65, 1.0, 0.8], radius: 0.25, thick: 0.06, g: 60 },
        { id: 'one-lock', kind: 'slab', material: 'stone', channel: 1, pos: [-1.7, 1.0, 0.8], size: [0.7, 0.8, 0.6], g: 100 },
        { id: 'ring-keys', kind: 'spheres', material: 'brass', channel: 2, points: keys, radius: 0.1, alpha: fadeIn(local, 11.0, 12.0), g: 200 },
        { id: 'loop', kind: 'tubes', material: 'thread', channel: 2, paths: [Array.from({ length: 25 }, (_, i) => { const a = (i / 24) * Math.PI * 2; return [2.6 + 0.6 * Math.cos(a), 1.4 + 0.6 * Math.sin(a), -2.6]; })], thick: 0.03, alpha: fadeIn(local, 11.0, 12.0), g: 120 },
      ];
    },
    labels: (local, end) => {
      const d = DEPTHS[roadDepth(local) - 1];
      return [
        { id: 'b', text: `one key: ${PAIR.checks} checks, decided`, at: [-2.6, 1.7, 0.8], tone: 'gold', size: 'xs', alpha: end(1.0) },
        { id: 'r', text: `depth ${d.d}: ${d.tried} numbers tried · a key for 30: ${d.found ? 'found' : 'none yet'}`, at: [2.6, 2.3, -2.6], tone: 'ember', size: 'xs', alpha: fadeIn(local, 12.0, 12.6) * end(0) },
      ];
    },
  },
  exists: {
    layout: (local) => [
      { id: 'ground', kind: 'slab', material: 'stone', channel: 1, pos: [0, -1.9, 0], size: [7.0, 0.14, 2.6], g: 300 },
      { id: 'post-l', kind: 'bar', material: 'stone', channel: 1, a: [-1.4, -1.83, 0], b: [-1.4, 1.2, 0], thick: 0.16, g: 120 },
      { id: 'post-r', kind: 'bar', material: 'stone', channel: 1, a: [1.4, -1.83, 0], b: [1.4, 1.2, 0], thick: 0.16, g: 120 },
      { id: 'plate', kind: 'disc', material: 'iron', channel: 2, pos: [0, 1.55, 0.05], radius: 0.6, thick: 0.08, g: 200 },
      { id: 'sign', kind: 'text', text: 'n', font: 'serif', material: 'chalk', channel: 2, pos: [0.3, 1.55, 0.14], height: 0.5, g: 120 },
      { id: 'E', kind: 'text', text: '∃m', font: 'serif', material: 'gold', channel: 2, pos: [-0.3, 1.55, 0.14], height: 0.42, alpha: fadeIn(local, 1.0, 2.0), grains: false },
      { id: 'seal', kind: 'bar', material: 'iron', channel: 2, a: [-1.3, -0.2, 0.1], b: [1.3, -0.2, 0.1], thick: 0.05, alpha: 1 - fadeIn(local, 5.6, 7.0), g: 80 },
      { id: 'invariant', kind: 'gear', material: 'brass', channel: 2, pos: [2.8, -0.4, 0.2], radius: 0.5, teeth: 3, angle: local * 0.4, thick: 0.1, alpha: fadeIn(local, 10.8, 11.6) * (1 - fadeIn(local, 16.4, 17.4) * 0.8), g: 120 },
    ],
    labels: (local, end) => [
      { id: 'th', text: 'n is a theorem-number', at: [0, 2.35, 0], tone: 'gold', size: 'xs', alpha: fadeIn(local, 1.4, 2.0) * end(0) },
      { id: 'key', text: 'no bounded key', at: [0, -0.55, 0.4], tone: 'ember', size: 'xs', alpha: fadeIn(local, 6.4, 7.0) * end(0) },
      { id: 'miu', text: `strings to length 6: ${STRINGS.length} · found ${SPLIT.found} · ruled out ${SPLIT.none}`, at: [0, -2.3, 1.0], tone: 'light', size: 'xs', alpha: fadeIn(local, 11.0, 11.6) * end(0) },
      { id: 'inv', text: 'MIU\'s test: I-count mod 3', at: [2.8, 0.35, 0.2], tone: 'gold', size: 'xs', alpha: fadeIn(local, 11.4, 12.0) * (1 - fadeIn(local, 16.4, 17.0)) },
      { id: 'tnt', text: 'TNT: no such test', at: [2.8, 0.35, 0.2], tone: 'ember', size: 'xs', alpha: fadeIn(local, 17.0, 17.6) * end(0) },
    ],
  },
};

// What holds it all up (ep12-stand-c.js): thin iron rods on the channel and timing of what they hold. The keys' rods stand
// just behind them (z -0.09), clear of the other key's teeth; each key's parts share its name (good-key, bad-key).
const TABLE_TOP = -1.6; const GROUND_TOP = -1.83;
const keyRods = (ps, name, dx) => {
  const bow = ps.find((p) => p.id === `${name}-key-bow`); const shaft = ps.find((p) => p.id === `${name}-key-shaft`);
  return [rod(`${name}-key-rodbow`, [bow.pos[0] + dx, bow.pos[1], -0.09], bow), rod(`${name}-key-rodend`, [shaft.b[0] - 0.1 - 2 * dx, shaft.b[1], -0.09], shaft)];
};
const STOOD = {
  lens: stood(SETS.lens, (ps) => holdUp(ps, {
    mirror: (p) => [-1, 1].map((s, k) => rod(`lens-mirror-leg${k}`, [p.pos[0] + s * 0.6 * Math.sin(0.35), bounds(p).lo[1] + 0.004, p.pos[2] + s * 0.6 * Math.cos(0.35)], p, { floorY: TABLE_TOP })),
    card: (p) => [-0.5, 0.5].map((z, k) => rod(`lens-card-leg${k}`, [p.pos[0], p.pos[1] - p.size[1] / 2 + 0.004, z], p, { floorY: TABLE_TOP })),
  })),
  miukeys: stood(SETS.miukeys, (ps) => [...holdUp(ps, { lock: (p) => under('miukeys-lock', p) }), ...keyRods(ps, 'good', 0), ...keyRods(ps, 'bad', 0.2)]),
  tntkeys: stood(SETS.tntkeys, (ps) => holdUp(ps, {
    'shaft-a': (p) => [rod('tntkeys-shafta-rod0', [-3.7, 0.9, -0.11], p), rod('tntkeys-shafta-rod1', [p.b[0] - 0.1, 0.9, -0.11], p)],
    'shaft-b': (p) => [rod('tntkeys-shaftb-rod0', [-3.5, -0.6, -0.11], p), rod('tntkeys-shaftb-rod1', [p.b[0] - 0.3, -0.6, -0.11], p)],
    ok: (p) => pin('tntkeys-ok', p),
  })),
  ring: stood(SETS.ring, (ps) => holdUp(ps, {
    ...Object.fromEntries(Array.from({ length: 9 }, (_, i) => [`road${i}`, (p) => pin(`ring-road${i}`, p)])),
    one: (p) => [rod('ring-one-post', [-2.8, 1.0 - 0.05, 0.8], p)],
    'one-bow': (p) => [rod('ring-onebow-post', [-3.65, 1.0, 0.86], p)],
    'one-lock': (p) => under('ring-onelock', p),
    loop: (p) => [rod('ring-loop-post', [2.6, 0.8 - 0.04, -2.6], p)],
  })),
  exists: stood(SETS.exists, (ps) => holdUp(ps, {
    plate: (p) => [strut('exists-lintel', [-1.25, 1.2, -0.06], [1.25, 1.2, -0.06], p)],
    invariant: (p) => pin('exists-invariant', p, { floorY: GROUND_TOP }),
  })),
};

// what a phone shows at each caption: [arrives at, look, span] (js/core/cinema/phone.js; ep07-stand.js phonedPlay)
const PHONE = Object.freeze({
  lens: [[0, [-0.4, 0.6, 0], 5.8], [21.4, [1.6, 0.2, 0], 5.6]],
  miukeys: [[0, [0.4, 0.2, 0], 7.8], [5.6, [-0.75, 0.6, 0], 5.5], [11.2, [1.0, 0.6, 0], 6.6], [16.4, [-0.2, -0.2, 0], 6.5]],
  tntkeys: [[0, [0.2, 0.2, 0], 8.6]],
  ring: [[0, [-2.6, 1.0, 0.8], 3.6], [11.0, [-0.3, -0.5, -1.6], 9.6]],
  exists: [[0, [0.01, 1.31, -0.01], 7.6], [6.2, [-0.03, 0.06, 0.28], 7.6]],
});
export const PLAY = Object.freeze(phonedPlay(RAW, PHONE));

export const INDEX = indexOf(PLAY);
export const CREDIT = Object.freeze({
  text: 'Gödel\'s incompleteness theorems; Primitive recursive function; Gödel numbering, Wikipedia, CC BY-SA 4.0',
  href: 'https://en.wikipedia.org/wiki/G%C3%B6del%27s_incompleteness_theorems',
  note: 'A deep dive of episode 12. Captions are original; every line, check, count and search is computed. The TNT numbers are folded into codons as the chapter prints them.',
});

/** A hundred alleged pairs: walks from 31 by the arithmetic rules (choice fixed by i), every third one spoiled at its end. */
const PAIRS100 = Array.from({ length: 100 }, (_, i) => {
  const lines = [31n]; let x = 31n;
  for (let k = 0; k < 1 + (i % 5); k += 1) { const next = arith(x).filter((r) => String(r.result).length <= 10); if (!next.length) break; x = next[(i + k) % next.length].result; lines.push(x); }
  const spoiled = i % 3 === 2; const m = BigInt([...lines, ...(spoiled ? [x * 10n + 1n] : [])].map(String).join(''));
  return { m, n: spoiled ? x * 10n + 1n : x };
});
export const PROOFS = Object.freeze({
  'godelnum.selfread': P('every MIU string of one to seven letters starting with M gets its own number and decodes back to itself: strings can be named by numbers without loss', () => {
    let cases = 0; const seen = new Set();
    for (const s of miuStrings(7)) { cases += 1; const n = numberOf(s); if (seen.has(n) || stringOf(n) !== s) return fail(cases, s); seen.add(n); }
    return { ok: true, cases };
  }, { cases: 127, domain: 'every string M[IU]* of 1 to 7 letters (1 + 2 + ... + 64)' }),
  'godelnum.miukeys': P('3131131111301 and 301 form a proof-pair; 31311311130 and 30 do not, failing at 311 to 3111; and no number below a million forms a proof-pair with 301', () => {
    let cases = 0;
    cases += 1; if (!PAIR.ok || !GOOD_LINES.every((l) => l.ok)) return fail(cases, 'the good key');
    cases += 1; if (UNPAIR.ok || BAD_LINES.findIndex((l) => !l.ok) !== 2) return fail(cases, 'the bad key');
    for (let x = 0n; x < MILLION; x += 1000n) { for (let y = x; y < x + 1000n; y += 1n) if (isProofPair(y, 301n).ok) return fail(cases, `${y}`); cases += 1; }
    return { ok: true, cases };
  }),
  'godelnum.tntkeys': P('the chapter\'s two alleged TNT proof-pairs, decoded at each 611: the first derives ~S0=0 lawfully but ends on the wrong line; the second derives ~∃a:Sa=0 by interchange and ends on n', () => {
    let cases = 0;
    cases += 1; if (T[0].check.ok || !T[0].check.steps.every((s) => s.why) || !/last line/.test(T[0].check.fault)) return fail(cases, 'the first key');
    cases += 1; if (!T[1].check.ok || T[1].check.steps[1].why !== 'interchange') return fail(cases, 'the second key');
    return { ok: true, cases };
  }, { cases: 2, domain: 'the two printed examples' }),
  'godelnum.bounded': P('the proof-pair check on 100 alleged pairs always ends within lines × (rules + 1) + 2 checks, while the search for a key to 30 tries ever more numbers at each depth to 7 and finds none', () => {
    let cases = 0;
    for (const { m, n } of PAIRS100) { cases += 1; const r = isProofPair(m, n); const bound = linesOf(m).length * 6 + 2; if (r.checks > bound) return fail(cases, `${m}: ${r.checks} > ${bound}`); }
    for (let i = 1; i < DEPTHS.length; i += 1) { cases += 1; if (DEPTHS[i].found || !(DEPTHS[i].tried > DEPTHS[i - 1].tried)) return fail(cases, `depth ${i + 1}`); }
    return { ok: true, cases };
  }),
  'godelnum.exists': P('for every MIU string of one to six letters, search within fourteen steps finds exactly the strings the count-of-I test allows: in MIU both sides are settled; in TNT only the search side is', () => {
    let cases = 0;
    for (const s of STRINGS) { cases += 1; if (theoremBySearch(s) !== theoremByInvariant(s)) return fail(cases, s); }
    return { ok: true, cases };
  }, { cases: 63, domain: 'every string M[IU]* of 1 to 6 letters' }),
});

export const CAST = Object.freeze([
  part('strings that speak of strings', 'prism', 'glass', 'lens', 'by numbering, TNT strings can be read as statements about TNT strings', 'a lens that burns its own picture onto a card', 'godelnum.selfread',
    'a lens copies by light; a numbering is a chosen code, and meaning comes from reading it'),
  part('a proof-pair', 'key', 'iron', 'miukeys', 'a proof-number fits its theorem-number when every line follows and the last is n', 'a key whose teeth are the derivation\'s lines, turning in the lock of n', 'godelnum.miukeys',
    'a bad key says nothing about other keys; only an invariant rules a lock out'),
  part('a separator between lines', 'lock', 'stone', 'tntkeys', 'TNT proof-numbers part their lines with the codon 611', 'stone beads standing between groups of teeth', 'godelnum.tntkeys',
    'the numbers are shown folded into codons; written out they are far too long to see'),
  part('the unbounded search', 'cord', 'thread', 'ring', 'asking whether any key fits means trying keys without end', 'a ring of keys on a cord walking an endless road', 'godelnum.bounded',
    'if a key exists the walk ends; the road can never say that none exists'),
  part('there exists a proof', 'movable type', 'gold', 'exists', 'a quantifier in front turns a checkable relation into a claim with no bounded check', 'a ∃ cast in gold in front of the gate\'s sign', 'godelnum.exists',
    'MIU happens to have a test for its nontheorems; TNT has none, which the chapter will use'),
]);

export const makeEpisode = ({ glyph, n } = {}) => makeDive({ play: PLAY, sets: STOOD, credit: CREDIT, index: INDEX, ...(glyph ? { glyph } : {}), ...(n ? { n } : {}) });
